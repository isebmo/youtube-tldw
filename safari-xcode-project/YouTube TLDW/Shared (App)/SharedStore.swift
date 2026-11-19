//
//  SharedStore.swift
//  Shared (App) — also compiled into the Safari extension targets.
//
//  What the app and its Safari extension share through the App Group:
//
//  • Settings: the AI service, models and custom prompt live in the app's
//    `tldw.settings` dictionary. `settingsUpdatedAt` stamps the last change of
//    those keys so each side can tell whose copy is newer (last write wins).
//    The API keys are not here: they are in the iCloud-synced Keychain.
//
//  • History: `history.json` mirrors the app's history (without transcripts).
//    Only the app writes it. Summaries made in Safari go to `inbox.json`; the
//    app imports them into its history when it comes to the foreground, which
//    also sends them to CloudKit (the extension has no iCloud access). Until
//    then the extension sees them by merging the inbox into the history.
//

import Foundation

nonisolated enum SharedStore {
    static let groupID = "group.com.mouret.youtube-tldw"
    static let settingsKey = "tldw.settings"
    static let settingsUpdatedAtKey = "settingsUpdatedAt"
    /// Settings that mean the same thing in the app and in the extension.
    static let sharedSettingKeys = ["aiService", "userPrompt", "geminiModel", "openrouterModel"]

    private static let historyMax = 200
    private static let inboxMax = 50

    private static var defaults: UserDefaults? { UserDefaults(suiteName: groupID) }

    private static var container: URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: groupID)
    }

    // MARK: Settings

    /// The shared settings plus `settingsUpdatedAt` (0 when never stamped).
    static func sharedSettings() -> [String: Any] {
        let all = defaults?.dictionary(forKey: settingsKey) ?? [:]
        var out: [String: Any] = [:]
        for key in sharedSettingKeys {
            if let value = all[key] as? String { out[key] = value }
        }
        out[settingsUpdatedAtKey] = (all[settingsUpdatedAtKey] as? NSNumber)?.doubleValue ?? 0
        return out
    }

    /// Replaces the whole settings dictionary (app side). The timestamp moves
    /// only when a shared key actually changed, so saving the interface
    /// language doesn't override a newer service picked in Safari.
    static func saveAllSettings(_ values: [String: Any]) {
        let current = defaults?.dictionary(forKey: settingsKey) ?? [:]
        var next = values
        next[settingsUpdatedAtKey] = sharedKeysDiffer(current, values)
            ? Date().timeIntervalSince1970 * 1000
            : current[settingsUpdatedAtKey] ?? 0
        defaults?.set(next, forKey: settingsKey)
    }

    /// Merges the shared keys into the settings dictionary (extension side),
    /// keeping the app-only ones (interface language…).
    static func updateSharedSettings(_ values: [String: Any], updatedAt: Double) {
        var next = defaults?.dictionary(forKey: settingsKey) ?? [:]
        for key in sharedSettingKeys {
            if let value = values[key] as? String { next[key] = value }
        }
        next[settingsUpdatedAtKey] = updatedAt
        defaults?.set(next, forKey: settingsKey)
    }

    private static func sharedKeysDiffer(_ a: [String: Any], _ b: [String: Any]) -> Bool {
        sharedSettingKeys.contains { (a[$0] as? String ?? "") != (b[$0] as? String ?? "") }
    }

    // MARK: History

    /// Newest first, one entry per video: the app's mirror with the
    /// summaries made in Safari that it hasn't imported yet.
    static func history() -> [[String: Any]] {
        normalized(readList("inbox.json").map(stripped) + readList("history.json"), max: historyMax)
    }

    static func historyEntry(videoId: String) -> [String: Any]? {
        history().first { $0["videoId"] as? String == videoId }
    }

    /// App side: mirrors the app's history.
    static func replaceHistory(_ entries: [[String: Any]]) {
        writeList("history.json", normalized(entries.map(stripped), max: historyMax))
    }

    /// Extension side: a summary made in Safari, kept with its transcript so
    /// the app can answer questions about it.
    static func addFromExtension(_ entry: [String: Any]) {
        coordinate("inbox.json") { url in
            var inbox = Self.read(url)
            let id = entry["id"] as? String
            inbox.removeAll { $0["id"] as? String == id }
            inbox.insert(entry, at: 0)
            Self.write(Array(inbox.prefix(inboxMax)), to: url)
        }
    }

    /// App side: hands over the summaries made in Safari and empties the inbox.
    static func takeInbox() -> [[String: Any]] {
        var taken: [[String: Any]] = []
        coordinate("inbox.json") { url in
            taken = Self.read(url)
            if !taken.isEmpty { Self.write([], to: url) }
        }
        return taken
    }

    // MARK: Helpers

    private static let historyFields = ["id", "videoId", "url", "title", "author", "summary", "model"]

    private static func stripped(_ entry: [String: Any]) -> [String: Any] {
        var out: [String: Any] = [:]
        for key in historyFields {
            if let value = entry[key] as? String { out[key] = value }
        }
        if let createdAt = entry["createdAt"] as? NSNumber { out["createdAt"] = createdAt.doubleValue }
        return out
    }

    /// Same rules as the app's History: newest first, one per video, capped.
    private static func normalized(_ entries: [[String: Any]], max: Int) -> [[String: Any]] {
        let sorted = entries.sorted {
            (($0["createdAt"] as? NSNumber)?.doubleValue ?? 0) > (($1["createdAt"] as? NSNumber)?.doubleValue ?? 0)
        }
        var seenVideos = Set<String>()
        var seenIDs = Set<String>()
        var out: [[String: Any]] = []
        for entry in sorted {
            guard let id = entry["id"] as? String, !seenIDs.contains(id) else { continue }
            if let videoId = entry["videoId"] as? String {
                if seenVideos.contains(videoId) { continue }
                seenVideos.insert(videoId)
            }
            seenIDs.insert(id)
            out.append(entry)
            if out.count >= max { break }
        }
        return out
    }

    private static func readList(_ name: String) -> [[String: Any]] {
        var list: [[String: Any]] = []
        coordinate(name, writing: false) { list = Self.read($0) }
        return list
    }

    private static func writeList(_ name: String, _ list: [[String: Any]]) {
        coordinate(name) { Self.write(list, to: $0) }
    }

    /// The app and the extension run in separate processes: serialize file
    /// access between them.
    private static func coordinate(_ name: String, writing: Bool = true, _ body: (URL) -> Void) {
        guard let url = container?.appendingPathComponent(name) else { return }
        let coordinator = NSFileCoordinator()
        var error: NSError?
        if writing {
            coordinator.coordinate(writingItemAt: url, options: [], error: &error, byAccessor: body)
        } else {
            coordinator.coordinate(readingItemAt: url, options: [], error: &error, byAccessor: body)
        }
        if let error = error { NSLog("[SharedStore] %@: %@", name, String(describing: error)) }
    }

    private static func read(_ url: URL) -> [[String: Any]] {
        guard let data = try? Data(contentsOf: url),
              let list = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] else { return [] }
        return list
    }

    private static func write(_ list: [[String: Any]], to url: URL) {
        guard let data = try? JSONSerialization.data(withJSONObject: list) else { return }
        try? data.write(to: url, options: .atomic)
    }
}
