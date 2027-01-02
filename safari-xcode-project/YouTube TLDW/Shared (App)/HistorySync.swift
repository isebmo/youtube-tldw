//
//  HistorySync.swift
//  Shared (App)
//
//  Syncs the summary history across the user's devices through CloudKit
//  (private database, custom zone, one record per summary).
//
//  The web UI stays the source of truth for display: it hands every local
//  change to `enqueue(saves:deletes:)` and receives remote changes through
//  `onRemoteChanges`. Local changes are persisted in a pending queue first, so
//  nothing is lost while offline or signed out of iCloud: the queue is flushed
//  on the next sync.
//
//  Transcripts travel apart from the summaries, as an asset on the same record:
//  they are too big for the queue, and a transcript that can't be sent must
//  never hold a summary back.
//

import Foundation
import CloudKit

/// The transcripts on this device, one file per summary. The web UI also keeps
/// them, but drops the oldest when its storage (about 5 MB) is full.
@MainActor
enum TranscriptStore {
    private static let directory: URL = {
        let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let url = support.appendingPathComponent("Transcripts", isDirectory: true)
        try? FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)
        return url
    }()

    static func file(_ id: String) -> URL {
        let safe = id.addingPercentEncoding(withAllowedCharacters: .alphanumerics.union(CharacterSet(charactersIn: "_-"))) ?? "_"
        return directory.appendingPathComponent(safe + ".txt")
    }

    static func read(_ id: String) -> String? {
        guard let text = try? String(contentsOf: file(id), encoding: .utf8), !text.isEmpty else { return nil }
        return text
    }

    @discardableResult
    static func write(_ text: String, id: String) -> Bool {
        do {
            try text.write(to: file(id), atomically: true, encoding: .utf8)
            return true
        } catch {
            NSLog("[TranscriptStore] write failed: %@", String(describing: error))
            return false
        }
    }

    static func remove(_ id: String) {
        try? FileManager.default.removeItem(at: file(id))
    }
}

@MainActor
final class HistorySync {
    static let shared = HistorySync()

    static let containerID = "iCloud.com.mouret.youtube-tldw"
    private let recordType = "Summary"
    private let zoneID = CKRecordZone.ID(zoneName: "History", ownerName: CKCurrentUserDefaultName)
    private let fields = ["videoId", "url", "title", "author", "summary", "model"]
    private let transcriptField = "transcript"

    private let defaults = UserDefaults.standard
    private let tokenKey = "tldw.historySync.changeToken"
    private let zoneReadyKey = "tldw.historySync.zoneReady"
    private let pendingSavesKey = "tldw.historySync.pendingSaves"
    private let pendingDeletesKey = "tldw.historySync.pendingDeletes"
    /// Ids only: the text is in `TranscriptStore`.
    private let pendingTranscriptsKey = "tldw.historySync.pendingTranscripts"

    /// Called with `{"upserts": [entry], "deletions": [id]}` when the cloud
    /// has changes this device hasn't seen.
    var onRemoteChanges: (([String: Any]) -> Void)?

    private lazy var database = CKContainer(identifier: Self.containerID).privateCloudDatabase
    private var isSyncing = false
    private var syncAgain = false

    // MARK: Local changes

    /// `saves` are whole entries, with their transcript if they have one.
    /// `transcripts` (`{id, transcript}`) belong to summaries already synced.
    func enqueue(saves: [[String: Any]], deletes: [String], transcripts: [[String: Any]] = []) {
        var pendingSaves = defaults.dictionary(forKey: pendingSavesKey) as? [String: [String: Any]] ?? [:]
        var pendingDeletes = Set(defaults.stringArray(forKey: pendingDeletesKey) ?? [])
        var pendingTranscripts = Set(defaults.stringArray(forKey: pendingTranscriptsKey) ?? [])
        for entry in saves + transcripts {
            guard let id = entry["id"] as? String, Self.isValidRecordName(id),
                  let text = entry[transcriptField] as? String, !text.isEmpty,
                  TranscriptStore.read(id) != text else { continue }
            if TranscriptStore.write(text, id: id) { pendingTranscripts.insert(id) }
        }
        for entry in saves {
            guard let id = entry["id"] as? String, Self.isValidRecordName(id) else { continue }
            pendingSaves[id] = sanitized(entry)
            pendingDeletes.remove(id)
        }
        for id in deletes where Self.isValidRecordName(id) {
            pendingSaves.removeValue(forKey: id)
            pendingDeletes.insert(id)
            pendingTranscripts.remove(id)
            TranscriptStore.remove(id)
        }
        defaults.set(pendingSaves, forKey: pendingSavesKey)
        defaults.set(Array(pendingDeletes), forKey: pendingDeletesKey)
        defaults.set(Array(pendingTranscripts), forKey: pendingTranscriptsKey)
        sync()
    }

    /// The transcript of a summary, from this device or else from iCloud
    /// (nil when neither has it: the web UI then asks YouTube).
    func transcript(id: String) async -> String? {
        if let text = TranscriptStore.read(id) { return text }
        guard #available(iOS 16.0, macOS 13.0, *), Self.isValidRecordName(id) else { return nil }
        // Someone is waiting: give up quickly when iCloud doesn't answer.
        let configuration = CKOperation.Configuration()
        configuration.qualityOfService = .userInitiated
        configuration.timeoutIntervalForRequest = 10
        configuration.timeoutIntervalForResource = 20
        let recordID = CKRecord.ID(recordName: id, zoneID: zoneID)
        do {
            let found = try await database.configuredWith(configuration: configuration) { database in
                try await database.records(for: [recordID], desiredKeys: [transcriptField])
            }
            guard let record = try found[recordID]?.get() else { return nil }
            keepTranscript(of: record)
        } catch {
            NSLog("[HistorySync] transcript %@ not in iCloud: %@", id, String(describing: error))
        }
        return TranscriptStore.read(id)
    }

    // MARK: Sync

    /// Pushes pending local changes, then pulls remote ones. Calls made while a
    /// sync is running are coalesced into one more pass.
    func sync() {
        guard #available(iOS 16.0, macOS 13.0, *) else { return }
        if isSyncing { syncAgain = true; return }
        isSyncing = true
        Task {
            repeat {
                syncAgain = false
                do {
                    try await ensureZone()
                    try await push()
                    await pushTranscripts()
                    let changes = try await pull()
                    let upserts = changes["upserts"] as? [Any] ?? []
                    let deletions = changes["deletions"] as? [Any] ?? []
                    if !upserts.isEmpty || !deletions.isEmpty {
                        onRemoteChanges?(changes)
                    }
                } catch {
                    // Not signed into iCloud, offline, quota… The queue is kept
                    // and retried on the next sync.
                    NSLog("[HistorySync] sync failed: %@", String(describing: error))
                }
            } while syncAgain
            isSyncing = false
        }
    }

    private func ensureZone() async throws {
        if defaults.bool(forKey: zoneReadyKey) { return }
        _ = try await database.modifyRecordZones(saving: [CKRecordZone(zoneID: zoneID)], deleting: [])
        defaults.set(true, forKey: zoneReadyKey)
    }

    private func push() async throws {
        let pendingSaves = defaults.dictionary(forKey: pendingSavesKey) as? [String: [String: Any]] ?? [:]
        let pendingDeletes = defaults.stringArray(forKey: pendingDeletesKey) ?? []
        if pendingSaves.isEmpty && pendingDeletes.isEmpty { return }

        let records = pendingSaves.map { makeRecord(id: $0.key, entry: $0.value) }
        let deleteIDs = pendingDeletes.map { CKRecord.ID(recordName: $0, zoneID: zoneID) }

        var savedNames: [String] = []
        var deletedNames: [String] = []
        // CloudKit caps a modify operation at 400 items.
        for chunk in stride(from: 0, to: records.count, by: 200).map({ Array(records[$0..<min($0 + 200, records.count)]) }) {
            let (results, _) = try await modify(saving: chunk, deleting: [])
            for (id, result) in results {
                switch result {
                case .success: savedNames.append(id.recordName)
                case .failure(let error): NSLog("[HistorySync] save %@ failed: %@", id.recordName, String(describing: error))
                }
            }
        }
        for chunk in stride(from: 0, to: deleteIDs.count, by: 200).map({ Array(deleteIDs[$0..<min($0 + 200, deleteIDs.count)]) }) {
            let (_, results) = try await modify(saving: [], deleting: chunk)
            for (id, result) in results {
                switch result {
                case .success:
                    deletedNames.append(id.recordName)
                case .failure(let error as CKError) where error.code == .unknownItem:
                    deletedNames.append(id.recordName)
                case .failure(let error):
                    NSLog("[HistorySync] delete %@ failed: %@", id.recordName, String(describing: error))
                }
            }
        }

        // Re-read: the web UI may have queued more changes while we awaited.
        var saves = defaults.dictionary(forKey: pendingSavesKey) as? [String: [String: Any]] ?? [:]
        for name in savedNames {
            // Keep it queued if it was edited again during the upload.
            if let sent = pendingSaves[name], let now = saves[name], NSDictionary(dictionary: sent).isEqual(to: now) {
                saves.removeValue(forKey: name)
            }
        }
        let deletes = Set(defaults.stringArray(forKey: pendingDeletesKey) ?? []).subtracting(deletedNames)
        defaults.set(saves, forKey: pendingSavesKey)
        defaults.set(Array(deletes), forKey: pendingDeletesKey)
    }

    /// Adds the waiting transcripts to their records. Only to records that
    /// exist: a summary deleted on another device must not come back.
    private func pushTranscripts() async {
        let unsaved = defaults.dictionary(forKey: pendingSavesKey) ?? [:]
        let ids = (defaults.stringArray(forKey: pendingTranscriptsKey) ?? []).filter { unsaved[$0] == nil }
        for start in stride(from: 0, to: ids.count, by: 50) {
            let chunk = ids[start..<min(start + 50, ids.count)]
            var done: Set<String> = []
            do {
                let found = try await database.records(
                    for: chunk.map { CKRecord.ID(recordName: $0, zoneID: zoneID) }, desiredKeys: [])
                var records: [CKRecord] = []
                for (id, result) in found {
                    switch result {
                    case .success(let record):
                        // Deleted here while we awaited: nothing left to send.
                        guard TranscriptStore.read(id.recordName) != nil else { done.insert(id.recordName); continue }
                        record[transcriptField] = CKAsset(fileURL: TranscriptStore.file(id.recordName))
                        records.append(record)
                    case .failure(let error as CKError) where error.code == .unknownItem:
                        done.insert(id.recordName)
                    case .failure(let error):
                        NSLog("[HistorySync] transcript %@: %@", id.recordName, String(describing: error))
                    }
                }
                if !records.isEmpty {
                    let (results, _) = try await database.modifyRecords(
                        saving: records, deleting: [], savePolicy: .ifServerRecordUnchanged, atomically: false)
                    for (id, result) in results {
                        switch result {
                        case .success: done.insert(id.recordName)
                        case .failure(let error): NSLog("[HistorySync] transcript %@ not saved: %@", id.recordName, String(describing: error))
                        }
                    }
                }
            } catch {
                NSLog("[HistorySync] transcripts not sent: %@", String(describing: error))
            }
            // Re-read: more may have been queued while we awaited.
            let pending = Set(defaults.stringArray(forKey: pendingTranscriptsKey) ?? [])
            defaults.set(Array(pending.subtracting(done)), forKey: pendingTranscriptsKey)
        }
    }

    private func modify(saving: [CKRecord], deleting: [CKRecord.ID]) async throws
        -> ([CKRecord.ID: Result<CKRecord, Error>], [CKRecord.ID: Result<Void, Error>]) {
        do {
            return try await database.modifyRecords(saving: saving, deleting: deleting,
                                                    savePolicy: .allKeys, atomically: false)
        } catch let error as CKError where error.code == .zoneNotFound || error.code == .userDeletedZone {
            // The zone was removed (e.g. the user wiped iCloud data): recreate it.
            defaults.set(false, forKey: zoneReadyKey)
            try await ensureZone()
            return try await database.modifyRecords(saving: saving, deleting: deleting,
                                                    savePolicy: .allKeys, atomically: false)
        }
    }

    @available(iOS 16.0, macOS 13.0, *)
    private func pull() async throws -> [String: Any] {
        var token = loadToken()
        var upserts: [String: [String: Any]] = [:]
        var deletions: Set<String> = []

        while true {
            let changes: (modificationResultsByID: [CKRecord.ID: Result<CKDatabase.RecordZoneChange.Modification, Error>],
                          deletions: [CKDatabase.RecordZoneChange.Deletion],
                          changeToken: CKServerChangeToken,
                          moreComing: Bool)
            do {
                changes = try await database.recordZoneChanges(inZoneWith: zoneID, since: token)
            } catch let error as CKError where error.code == .changeTokenExpired {
                token = nil
                saveToken(nil)
                continue
            } catch let error as CKError where error.code == .zoneNotFound || error.code == .userDeletedZone {
                defaults.set(false, forKey: zoneReadyKey)
                saveToken(nil)
                throw error
            }

            for (id, result) in changes.modificationResultsByID {
                if case .success(let modification) = result {
                    upserts[id.recordName] = entry(from: modification.record)
                    keepTranscript(of: modification.record)
                    deletions.remove(id.recordName)
                }
            }
            for deletion in changes.deletions {
                upserts.removeValue(forKey: deletion.recordID.recordName)
                deletions.insert(deletion.recordID.recordName)
                TranscriptStore.remove(deletion.recordID.recordName)
            }
            token = changes.changeToken
            if !changes.moreComing { break }
        }
        saveToken(token)
        return ["upserts": Array(upserts.values), "deletions": Array(deletions)]
    }

    // MARK: Records

    private func makeRecord(id: String, entry: [String: Any]) -> CKRecord {
        let record = CKRecord(recordType: recordType, recordID: CKRecord.ID(recordName: id, zoneID: zoneID))
        for key in fields {
            if let value = entry[key] as? String { record[key] = value as NSString }
        }
        if let createdAt = entry["createdAt"] as? Double { record["createdAt"] = createdAt as NSNumber }
        return record
    }

    private func entry(from record: CKRecord) -> [String: Any] {
        var entry: [String: Any] = ["id": record.recordID.recordName]
        for key in fields {
            if let value = record[key] as? String { entry[key] = value }
        }
        if let createdAt = record["createdAt"] as? Double { entry["createdAt"] = createdAt }
        return entry
    }

    /// The asset is a temporary file: copy it while it is there.
    private func keepTranscript(of record: CKRecord) {
        guard let file = (record[transcriptField] as? CKAsset)?.fileURL,
              let text = try? String(contentsOf: file, encoding: .utf8), !text.isEmpty else { return }
        TranscriptStore.write(text, id: record.recordID.recordName)
    }

    /// Keeps only what goes in the queue. Questions stay on the device, and
    /// transcripts have their own (see `pushTranscripts`).
    private func sanitized(_ entry: [String: Any]) -> [String: Any] {
        var out: [String: Any] = [:]
        for key in fields {
            if let value = entry[key] as? String { out[key] = value }
        }
        if let createdAt = entry["createdAt"] as? NSNumber { out["createdAt"] = createdAt.doubleValue }
        return out
    }

    private static func isValidRecordName(_ name: String) -> Bool {
        return !name.isEmpty && name.utf8.count < 255 && !name.hasPrefix("_") && name.allSatisfy { $0.isASCII }
    }

    private func loadToken() -> CKServerChangeToken? {
        guard let data = defaults.data(forKey: tokenKey) else { return nil }
        return try? NSKeyedUnarchiver.unarchivedObject(ofClass: CKServerChangeToken.self, from: data)
    }

    private func saveToken(_ token: CKServerChangeToken?) {
        guard let token = token,
              let data = try? NSKeyedArchiver.archivedData(withRootObject: token, requiringSecureCoding: true) else {
            defaults.removeObject(forKey: tokenKey)
            return
        }
        defaults.set(data, forKey: tokenKey)
    }
}
