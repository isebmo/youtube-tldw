#!/usr/bin/env swift
// Publie le texte « À tester » (What to Test) d'un build TestFlight.
//
// altool n'envoie que le binaire : ce texte se pose ensuite via l'API App Store
// Connect (betaBuildLocalizations.whatsNew), sur chaque build (toutes plateformes)
// portant le numéro donné.
//
// Usage :
//   scripts/testflight-whats-new.swift --build 47                    # texte généré depuis git
//   scripts/testflight-whats-new.swift --build 47 --notes notes.txt  # texte écrit à la main
//   scripts/testflight-whats-new.swift --build 47 --dry-run          # affiche le texte, n'envoie rien
//   scripts/testflight-whats-new.swift --build 47 --print            # texte seul sur stdout
//   options : --bundle-id ID (répétable), --expect N (builds attendus), --wait S (attente max)
//
// Texte généré : sujets des commits feat/fix depuis le build TestFlight précédent,
// hors scopes sans effet sur l'app (site, docs…). Les bornes (`buildBoundary`) sont
// les commits de bump de build, les tags v<version>-<build>, ou les commits où le
// numéro de build du fichier projet change. Build déjà commité/tagué : de la borne
// précédente à la sienne ; sinon (cas du script de déploiement) : de la dernière
// borne à HEAD.
//
// Prérequis : ASC_KEY_ID, ASC_ISSUER_ID, ~/.appstoreconnect/private_keys/AuthKey_<KEY_ID>.p8.
// Aucune dépendance : le jeton JWT (ES256) est signé avec CryptoKit.
//
// Même fichier dans chaque projet qui publie sur TestFlight : seule la section
// « Configuration du projet » diffère.

import CryptoKit
import Foundation

// MARK: - Configuration du projet

// App iOS (extension Safari embarquée) ; les extensions Chrome/Firefox ne passent pas par TestFlight.
let defaultBundleIDs = ["com.mouret.youtube-tldw"]
// Scopes de commits invisibles pour les testeurs.
let ignoredScopes: Set<String> = ["site", "website", "docs", "release", "ci", "scripts", "test", "tests", "backlog", "chrome", "firefox", "store", "marketing"]
// Bornes du changelog : commits où le numéro de build du projet Xcode change (bump agvtool commité à la main).
let buildBoundary = BuildBoundary.buildNumberFile(path: "safari-xcode-project/YouTube TLDW/YouTube TLDW.xcodeproj/project.pbxproj", pattern: #"CURRENT_PROJECT_VERSION = (\d+);"#)
// Majuscule initiale aussi après « Correction : ».
let capitalizeFixes = true
// Commits retenus : conventionnels feat/fix, ou tous (pour un dépôt sans Conventional Commits).
let commitStyle = CommitStyle.conventional
// Scopes retenus (nil : tous sauf `ignoredScopes`) ; un commit sans scope est toujours retenu.
let onlyScopes: Set<String>? = nil

// MARK: - Constantes

let api = "https://api.appstoreconnect.apple.com/v1"
let root = URL(fileURLWithPath: CommandLine.arguments[0]).standardizedFileURL
    .deletingLastPathComponent().deletingLastPathComponent()
let maxLength = 4000  // limite ASC du champ whatsNew

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}

// MARK: - Arguments

func integer(_ text: String, flag: String) -> Int {
    guard let number = Int(text) else { fail("\(flag) : entier attendu") }
    return number
}

struct Options {
    var build = ""
    var notesFile: String?
    var bundleIDs: [String] = []
    var expect = 0
    var wait = 0
    var dryRun = false
    var printOnly = false
}

func parseOptions() -> Options {
    var options = Options()
    var args = CommandLine.arguments.dropFirst()
    func value(_ flag: String) -> String {
        guard let next = args.popFirst() else { fail("\(flag) : valeur manquante") }
        return next
    }
    while let arg = args.popFirst() {
        switch arg {
        case "--build": options.build = value(arg)
        case "--notes": options.notesFile = value(arg)
        case "--bundle-id": options.bundleIDs.append(value(arg))
        case "--expect": options.expect = integer(value(arg), flag: arg)
        case "--wait": options.wait = integer(value(arg), flag: arg)
        case "--dry-run": options.dryRun = true
        case "--print": options.printOnly = true
        case "-h", "--help":
            print("Usage : testflight-whats-new.swift --build N [--notes FICHIER] [--bundle-id ID]… [--expect N] [--wait S] [--dry-run] [--print]")
            exit(0)
        default: fail("Option inconnue : \(arg)")
        }
    }
    guard Int(options.build) != nil else { fail("--build N requis (numéro de build)") }
    if options.bundleIDs.isEmpty { options.bundleIDs = defaultBundleIDs }
    return options
}

// MARK: - Changelog

enum BuildBoundary {
    /// Commits de bump de build (regex ERE pour `git log --grep`) ; le numéro suit « build ».
    case bumpCommit(grep: String)
    /// Tags `<prefix>-<build>` (ex. `v*` → v1.0.1-56).
    case tag(match: String)
    /// Commits où le numéro de build lu dans `path` (plus grande capture de `pattern`)
    /// prend sa valeur : borne fiable même sans commit ni tag de release dédié.
    case buildNumberFile(path: String, pattern: String)
}

enum CommitStyle {
    /// Sujets `feat(scope): …` / `fix(scope): …` seulement.
    case conventional
    /// Tous les sujets tels quels (coupés avant « — »), sauf ceux qui correspondent à `excluding` (regex).
    case all(excluding: String)
}

/// Sortie de git, ou nil s'il échoue.
func gitOutput(_ args: [String]) -> String? {
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/usr/bin/git")
    process.arguments = ["-C", root.path] + args
    let pipe = Pipe()
    process.standardOutput = pipe
    process.standardError = FileHandle.nullDevice
    do { try process.run() } catch { fail("git : \(error)") }
    let data = pipe.fileHandleForReading.readDataToEndOfFile()
    process.waitUntilExit()
    guard process.terminationStatus == 0 else { return nil }
    return String(decoding: data, as: UTF8.self).trimmingCharacters(in: .whitespacesAndNewlines)
}

func git(_ args: String...) -> String {
    guard let output = gitOutput(args) else { fail("git \(args.joined(separator: " ")) a échoué") }
    return output
}

/// (numéro, sha) des commits de bump atteignables depuis `rev`, du plus récent au plus ancien.
func bumpCommits(grep: String, from rev: String = "HEAD") -> [(build: Int, sha: String)] {
    git("log", "--format=%H %s", "-E", "--grep", grep, rev)
        .split(separator: "\n")
        .compactMap { line in
            let parts = line.split(separator: " ", maxSplits: 1)
            guard parts.count == 2, let match = String(parts[1]).firstMatch(of: #/build (\d+)/#),
                  let number = Int(match.1) else { return nil }
            return (number, String(parts[0]))
        }
}

/// Numéro de build lu dans `path` au commit `rev` (nil si absent).
func buildNumber(at rev: String, path: String, pattern: Regex<AnyRegexOutput>) -> Int? {
    guard let content = gitOutput(["show", "\(rev):\(path)"]) else { return nil }
    return content.matches(of: pattern).compactMap { match in
        match.output.count > 1 ? match.output[1].substring.flatMap { Int($0) } : nil
    }.max()
}

/// Plage git des commits de ce build.
func commitRange(build: Int) -> String {
    switch buildBoundary {
    case .bumpCommit(let grep):
        let head = bumpCommits(grep: grep).first { $0.build == build }?.sha ?? "HEAD"
        let previous = bumpCommits(grep: grep, from: head).first { $0.build < build }?.sha
        return previous.map { "\($0)..\(head)" } ?? head
    case .tag(let match):
        let tags = git("tag", "--list", "\(match)-\(build)").split(separator: "\n").map(String.init)
        let head = tags.first ?? "HEAD"
        // Build tagué : depuis le tag précédent. Pas encore tagué : depuis le dernier tag
        // atteignable depuis HEAD (HEAD compris, ex. juste après une release).
        let since = tags.isEmpty ? "HEAD" : "\(head)^"
        let previous = gitOutput(["describe", "--tags", "--abbrev=0", "--match", match, since])
        return previous.map { "\($0)..\(head)" } ?? head
    case .buildNumberFile(let path, let pattern):
        guard let regex = try? Regex(pattern) else { fail("Regex invalide : \(pattern)") }
        // Commits qui touchent le fichier, du plus récent au plus ancien, avec leur numéro.
        let values = git("log", "--format=%H", "--", path).split(separator: "\n").lazy.compactMap { sha in
            buildNumber(at: String(sha), path: path, pattern: regex).map { (sha: String(sha), build: $0) }
        }
        var iterator = values.makeIterator()
        var current = iterator.next()
        // Commit où le numéro devient `build` (le plus ancien de la série), sinon HEAD.
        var head = "HEAD"
        while let entry = current, entry.build >= build {
            if entry.build == build { head = entry.sha }
            current = iterator.next()
        }
        // Commit où le numéro est devenu celui du build précédent.
        guard let previousBuild = current?.build else { return head }
        var previous = current!.sha
        while let entry = current, entry.build == previousBuild {
            previous = entry.sha
            current = iterator.next()
        }
        return "\(previous)..\(head)"
    }
}

func generateNotes(build: Int) -> String {
    let conventional = #/^(feat|fix)(?:\(([^)]*)\))?!?:\s*(.+)$/#
    var lines: [String] = []
    for subject in git("log", "--no-merges", "--format=%s", commitRange(build: build)).split(separator: "\n") {
        if case .all(let excluding) = commitStyle {
            guard let skip = try? Regex(excluding) else { fail("Regex invalide : \(excluding)") }
            let text = String(subject)
            if text.firstMatch(of: skip) == nil, !text.isEmpty {
                // Sujet tel quel (déjà rédigé), sans le détail après « — ».
                let summary = text.components(separatedBy: " — ").first ?? text
                lines.append(summary.trimmingCharacters(in: .whitespaces))
            }
            continue
        }
        guard let match = String(subject).firstMatch(of: conventional) else { continue }
        let scopes = Set((match.2.map(String.init) ?? "").split(separator: ",")
            .map { $0.trimmingCharacters(in: .whitespaces).lowercased() }.filter { !$0.isEmpty })
        guard scopes.isDisjoint(with: ignoredScopes) else { continue }
        if let onlyScopes, !scopes.isEmpty, scopes.isDisjoint(with: onlyScopes) { continue }
        let text = String(match.3)
        let capitalized = text.prefix(1).uppercased() + text.dropFirst()
        if match.1 == "fix" {
            lines.append("Correction : " + (capitalizeFixes ? capitalized : text))
        } else {
            lines.append(capitalized)
        }
    }
    if lines.isEmpty { return "Corrections et améliorations diverses." }
    // git log liste du plus récent au plus ancien : ordre chronologique.
    return "Nouveautés de ce build :\n" + lines.reversed().map { "• \($0)" }.joined(separator: "\n")
}

// MARK: - API App Store Connect

func base64URL(_ data: Data) -> String {
    data.base64EncodedString()
        .replacingOccurrences(of: "+", with: "-")
        .replacingOccurrences(of: "/", with: "_")
        .replacingOccurrences(of: "=", with: "")
}

/// Jeton JWT ES256 (20 min) signé avec la clé API .p8.
func makeToken() -> String {
    let env = ProcessInfo.processInfo.environment
    guard let keyID = env["ASC_KEY_ID"], !keyID.isEmpty,
          let issuer = env["ASC_ISSUER_ID"], !issuer.isEmpty else {
        fail("ASC_KEY_ID / ASC_ISSUER_ID manquants")
    }
    let keyURL = FileManager.default.homeDirectoryForCurrentUser
        .appendingPathComponent(".appstoreconnect/private_keys/AuthKey_\(keyID).p8")
    let pem: String
    let key: P256.Signing.PrivateKey
    do {
        pem = try String(contentsOf: keyURL, encoding: .utf8)
        key = try P256.Signing.PrivateKey(pemRepresentation: pem)
    } catch {
        fail("Clé \(keyURL.path) illisible : \(error)")
    }
    let now = Int(Date().timeIntervalSince1970)
    let header = #"{"alg":"ES256","kid":"\#(keyID)","typ":"JWT"}"#
    let payload = #"{"iss":"\#(issuer)","iat":\#(now),"exp":\#(now + 1200),"aud":"appstoreconnect-v1"}"#
    let signingInput = base64URL(Data(header.utf8)) + "." + base64URL(Data(payload.utf8))
    guard let signature = try? key.signature(for: Data(signingInput.utf8)) else { fail("Signature JWT impossible") }
    // JWS ES256 : r || s bruts (64 octets), pas le DER.
    return signingInput + "." + base64URL(signature.rawRepresentation)
}

let token = makeToken()

/// Réponse d'un appel : JSON, ou erreur passagère (réseau, 429, 5xx : l'API d'ASC en renvoie
/// souvent juste après un envoi), ou erreur définitive (message complet).
enum CallResult {
    case ok([String: Any])
    case transient(String)
    case failure(String)
}

func attempt(_ method: String, _ path: String, body: [String: Any]?) async -> CallResult {
    guard let url = URL(string: path.hasPrefix("http") ? path : api + path) else { fail("URL invalide : \(path)") }
    var request = URLRequest(url: url, timeoutInterval: 60)
    request.httpMethod = method
    request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    if let body { request.httpBody = try? JSONSerialization.data(withJSONObject: body) }
    let data: Data
    let response: URLResponse
    do {
        (data, response) = try await URLSession.shared.data(for: request)
    } catch {
        return .transient("ASC \(method) \(path) → \(error.localizedDescription)")
    }
    let status = (response as? HTTPURLResponse)?.statusCode ?? 0
    guard (200..<300).contains(status) else {
        let text = String(decoding: data, as: UTF8.self).split(whereSeparator: \.isWhitespace).joined(separator: " ")
        let message = "ASC \(method) \(path) → \(status) : \(text)"
        return status == 429 || status >= 500 ? .transient(message) : .failure(message)
    }
    guard !data.isEmpty else { return .ok([:]) }
    return .ok((try? JSONSerialization.jsonObject(with: data)) as? [String: Any] ?? [:])
}

/// Appel avec quelques nouvelles tentatives sur erreur passagère (10 s, 30 s, 60 s), puis échec.
func call(_ method: String, _ path: String, body: [String: Any]? = nil) async -> [String: Any] {
    for delay in [10, 30, 60, 0] {
        switch await attempt(method, path, body: body) {
        case .ok(let json): return json
        case .failure(let message): fail(message)
        case .transient(let message):
            guard delay > 0 else { fail(message) }
            print("  … erreur passagère d'ASC, nouvel essai dans \(delay) s (\(message.prefix(160)))")
            try? await Task.sleep(for: .seconds(delay))
        }
    }
    fail("inatteignable")
}

/// Appel sans échec sur erreur passagère (nil) : pour l'attente, qui réessaie de toute façon.
func poll(_ path: String) async -> [String: Any]? {
    switch await attempt("GET", path, body: nil) {
    case .ok(let json): return json
    case .failure(let message): fail(message)
    case .transient(let message):
        print("  … erreur passagère d'ASC (\(message.prefix(160)))")
        return nil
    }
}

struct ASCBuild {
    let id: String
    let platform: String
    let state: String
}

/// Builds de ce numéro visibles dans l'API (nil : ASC injoignable pour l'instant).
func builds(appID: String, build: String) async -> [ASCBuild]? {
    guard let res = await poll("/builds?filter[app]=\(appID)&filter[version]=\(build)&include=preReleaseVersion&limit=10")
    else { return nil }
    var platforms: [String: String] = [:]
    for item in res["included"] as? [[String: Any]] ?? [] where item["type"] as? String == "preReleaseVersions" {
        if let id = item["id"] as? String {
            platforms[id] = (item["attributes"] as? [String: Any])?["platform"] as? String
        }
    }
    return (res["data"] as? [[String: Any]] ?? []).compactMap { build in
        guard let id = build["id"] as? String else { return nil }
        let relationships = build["relationships"] as? [String: Any]
        let pre = ((relationships?["preReleaseVersion"] as? [String: Any])?["data"] as? [String: Any])?["id"] as? String
        let state = (build["attributes"] as? [String: Any])?["processingState"] as? String
        return ASCBuild(id: id, platform: pre.flatMap { platforms[$0] } ?? "?", state: state ?? "?")
    }
}

/// États des envois de ce numéro (buildUploads) : un build n'apparaît dans /builds qu'après
/// le traitement d'Apple. Permet de distinguer « encore en traitement » d'« envoi refusé ».
func uploadStates(appID: String, build: String) async -> [(platform: String, state: String, errors: [String])] {
    guard let res = await poll("/apps/\(appID)/buildUploads?sort=-uploadedDate&limit=20") else { return [] }
    return (res["data"] as? [[String: Any]] ?? []).compactMap { upload in
        guard let attributes = upload["attributes"] as? [String: Any],
              attributes["cfBundleVersion"] as? String == build else { return nil }
        let state = attributes["state"] as? [String: Any]
        let errors = (state?["errors"] as? [[String: Any]] ?? []).map {
            ($0["description"] as? String) ?? ($0["code"] as? String) ?? "?"
        }
        return (attributes["platform"] as? String ?? "?", state?["state"] as? String ?? "?", errors)
    }
}

func setWhatsNew(buildID: String, locale: String, notes: String) async -> String {
    let existing = await call("GET", "/builds/\(buildID)/betaBuildLocalizations")["data"] as? [[String: Any]] ?? []
    let match = existing.first { ($0["attributes"] as? [String: Any])?["locale"] as? String == locale }
    if let id = match?["id"] as? String {
        _ = await call("PATCH", "/betaBuildLocalizations/\(id)", body: ["data": [
            "type": "betaBuildLocalizations", "id": id,
            "attributes": ["whatsNew": notes],
        ]])
        return "mis à jour"
    }
    _ = await call("POST", "/betaBuildLocalizations", body: ["data": [
        "type": "betaBuildLocalizations",
        "attributes": ["locale": locale, "whatsNew": notes],
        "relationships": ["build": ["data": ["type": "builds", "id": buildID]]],
    ]])
    return "créé"
}

// MARK: - Main

let options = parseOptions()

var notes: String
if let file = options.notesFile {
    guard let text = try? String(contentsOfFile: file, encoding: .utf8) else { fail("Notes illisibles : \(file)") }
    notes = text.trimmingCharacters(in: .whitespacesAndNewlines)
} else {
    notes = generateNotes(build: Int(options.build)!)
}
if notes.count > maxLength { notes = String(notes.prefix(maxLength - 1)) + "…" }
if options.printOnly {
    print(notes)
    exit(0)
}
print("── Texte « À tester » ──\n\(notes)\n────────────────────────")

var apps: [(bundleID: String, appID: String, locale: String)] = []
for bundleID in options.bundleIDs {
    let data = await call("GET", "/apps?filter[bundleId]=\(bundleID)")["data"] as? [[String: Any]] ?? []
    guard let app = data.first(where: { ($0["attributes"] as? [String: Any])?["bundleId"] as? String == bundleID }),
          let appID = app["id"] as? String else {
        print("  ⚠ aucune app ASC pour \(bundleID), ignorée")
        continue
    }
    let locale = (app["attributes"] as? [String: Any])?["primaryLocale"] as? String ?? "fr-FR"
    apps.append((bundleID, appID, locale))
}

// Un build fraîchement uploadé met quelques minutes à apparaître dans l'API.
let expected = max(options.expect, 1)
let deadline = Date().addingTimeInterval(TimeInterval(options.wait))
var found: [(bundleID: String, locale: String, build: ASCBuild)] = []
var lastUploads = ""
while true {
    found = []
    for app in apps {
        for build in await builds(appID: app.appID, build: options.build) ?? [] {
            found.append((app.bundleID, app.locale, build))
        }
    }
    if found.count >= expected { break }
    // Pas encore là : dire où en sont les envois, et s'arrêter si Apple en a refusé un.
    var summary: [String] = []
    for app in apps {
        for upload in await uploadStates(appID: app.appID, build: options.build) {
            summary.append("\(upload.platform) \(upload.state)")
            if upload.state == "FAILED" {
                fail("Envoi \(upload.platform) du build \(options.build) refusé par Apple : \(upload.errors.joined(separator: " ; "))")
            }
        }
    }
    let uploads = summary.isEmpty ? "aucun envoi connu d'ASC" : "envois : " + summary.joined(separator: ", ")
    if Date() >= deadline {
        lastUploads = uploads
        break
    }
    print("  … \(found.count)/\(expected) build(s) \(options.build) visibles (\(uploads)), nouvel essai dans 30 s")
    try? await Task.sleep(for: .seconds(30))
}

if found.isEmpty {
    fail("Aucun build \(options.build) visible sur App Store Connect (\(lastUploads)) ; relancer avec --wait 1800 plus tard")
}
if options.expect > 0, found.count < options.expect {
    print("  ⚠ seulement \(found.count)/\(options.expect) build(s) visibles, publication sur ceux-là")
}

for entry in found {
    let label = "\(entry.bundleID) \(entry.build.platform) (\(entry.build.state), \(entry.locale))"
    if options.dryRun {
        print("  [dry-run] \(label)")
        continue
    }
    print("  ✓ \(label) : \(await setWhatsNew(buildID: entry.build.id, locale: entry.locale, notes: notes))")
}
