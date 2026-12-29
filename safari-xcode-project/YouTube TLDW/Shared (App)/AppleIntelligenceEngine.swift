//
//  AppleIntelligenceEngine.swift
//  Recapito
//
//  On-device summarization via Apple Intelligence (Foundation Models).
//  Shared by the container app and the Safari extension targets.
//
//  The model has a 4,096-token context window (instructions + prompt + output),
//  so long transcripts are summarized map-reduce style: each segment is
//  summarized on its own, then the partial summaries are merged.
//

import Foundation
import NaturalLanguage

#if canImport(FoundationModels)
import FoundationModels
#endif

enum AppleIntelligence {

    /// Display name reported back to the web UI (shown as "Model: …").
    static let modelName = "Apple Intelligence"

    // ~3.5 characters per token in Latin scripts. We keep each request's input
    // well under the 4,096-token window to leave room for instructions and the
    // generated output.
    private static let segmentCharBudget = 7_000   // ≈ 2,000 input tokens

    // MARK: - Availability

    /// Whether the on-device model can be used right now. Safe to call on any OS;
    /// returns `false` with a machine-readable reason on pre-26 systems.
    static func availabilityInfo() -> (available: Bool, reason: String?) {
        if #available(iOS 26.0, macOS 26.0, *) {
            switch SystemLanguageModel.default.availability {
            case .available:
                return (true, nil)
            case .unavailable(let reason):
                return (false, reasonString(reason))
            @unknown default:
                return (false, "unknown")
            }
        }
        return (false, "osTooOld")
    }

    @available(iOS 26.0, macOS 26.0, *)
    private static func reasonString(
        _ reason: SystemLanguageModel.Availability.UnavailableReason
    ) -> String {
        switch reason {
        case .deviceNotEligible: return "deviceNotEligible"
        case .appleIntelligenceNotEnabled: return "appleIntelligenceNotEnabled"
        case .modelNotReady: return "modelNotReady"
        @unknown default: return "unknown"
        }
    }

    // MARK: - Public API

    @available(iOS 26.0, macOS 26.0, *)
    static func summarize(transcript: String, userPrompt: String?, lang: String?) async throws -> String {
        let segments = chunk(transcript, maxChars: segmentCharBudget)

        if segments.count <= 1 {
            let prompt = "Transcript:\n\(segments.first ?? transcript)"
            return try await respondWithFallback(
                instructions: summaryInstructions(userPrompt: userPrompt, lang: lang),
                prompt: prompt,
                maxTokens: 900
            )
        }

        // The same language directive on every step: without it the per-segment
        // summaries come back in the transcript's language and drag the merged
        // summary along with them, ignoring the user's choice.
        let respondIn = languageDirective(lang, fallback: "Respond in the same language as the transcript.")

        // Map: summarize each segment independently.
        var partials: [String] = []
        partials.reserveCapacity(segments.count)
        for segment in segments {
            let partial = try await respondWithFallback(
                instructions: "Summarize this portion of a YouTube video transcript as concise markdown bullet points covering every key point. \(respondIn) Output only the bullets, no preamble.",
                prompt: "Transcript portion:\n\(segment)",
                maxTokens: 500
            )
            partials.append(partial)
        }

        // Reduce: merge the partial summaries into one structured summary.
        // Without a length, the summary of a long video runs into maxTokens and
        // stops mid-sentence, before the end of the video.
        let joined = partials.enumerated()
            .map { "Part \($0.offset + 1):\n\($0.element)" }
            .joined(separator: "\n\n")
        return try await respondWithFallback(
            instructions: summaryInstructions(userPrompt: userPrompt, lang: lang),
            prompt: "Below are partial summaries of one YouTube video, in order. Produce ONE unified, structured markdown summary of the whole video. Do not mention that the input was split, and do not keep \"Part N\" labels; organize by topic instead. Cover the whole video evenly, from the first part to the last, in at most 350 words.\n\n\(joined)",
            maxTokens: 900
        )
    }

    @available(iOS 26.0, macOS 26.0, *)
    static func answer(question: String, transcript: String, qaHistory: [[String: String]], userPrompt: String?, lang: String?) async throws -> String {
        let earlier = earlierTurns(qaHistory)
        let respondIn = languageDirective(lang ?? "", fallback: languageDirective(language(of: question), fallback: "Respond in the language of the question."))

        var source = "the transcript of the video"
        var context = transcript
        for _ in 0..<3 {
            if context.count <= segmentCharBudget {
                do {
                    return try await answer(question, earlier: earlier, from: context, source: source, userPrompt: userPrompt, respondIn: respondIn)
                } catch is CancellationError {
                    throw CancellationError()
                } catch {
                    // Most likely over the context window all the same (scripts
                    // that take more tokens per character): condense it.
                }
            }
            // Too long for one request: read every segment, not just the start
            // of the video, and answer from what each one says on the question.
            // Very long videos: the notes are condensed the same way.
            context = try await notes(on: question, earlier: earlier, from: context)
            source = "notes taken while watching the whole video, in order"
            if context.isEmpty { context = "(The video says nothing about this question.)" }
        }
        return try await answer(question, earlier: earlier, from: String(context.prefix(segmentCharBudget / 2)), source: source, userPrompt: userPrompt, respondIn: respondIn)
    }

    @available(iOS 26.0, macOS 26.0, *)
    private static func answer(_ question: String, earlier: String, from context: String, source: String, userPrompt: String?, respondIn: String) async throws -> String {
        // No "if the answer isn't there, say so": the on-device model then says
        // so even with the answer in front of it. Without it, it still does
        // when the answer is really missing.
        var instructions = "You answer questions about a YouTube video from \(source). These are facts stated in the video: use them, and only them. Answer in markdown, directly, without mentioning the transcript or the notes."
        instructions += " " + respondIn
        if let userPrompt, !userPrompt.isEmpty {
            instructions += "\n\(userPrompt)"
        }
        // The question is repeated last with the language: notes in another
        // language would otherwise drag the answer along with them.
        let prompt = "Question: \(question)\(earlier)\n\nFrom \(source):\n\(context)\n\n\(respondIn) Answer this question: \(question)"
        return try await generate(instructions: instructions, prompt: prompt, maxTokens: 700, sampling: .greedy)
    }

    /// What each segment of `text` says about the question, in order. Empty
    /// when nothing in it helps.
    @available(iOS 26.0, macOS 26.0, *)
    private static func notes(on question: String, earlier: String, from text: String) async throws -> String {
        let instructions = "You take notes from a YouTube video to help answer a question about it. List as short bullet points what the text says that helps answer the question, with names and figures. Write only facts, never comments about the text. If nothing in it helps, reply only NONE."
        var notes: [String] = []
        var hasRead = false
        var failures = 0
        var segments = chunk(text, maxChars: segmentCharBudget)
        while !segments.isEmpty {
            let segment = segments.removeFirst()
            do {
                let note = try await generate(
                    instructions: instructions,
                    prompt: "Question: \(question)\(earlier)\n\nText:\n\(segment)",
                    maxTokens: 300,
                    sampling: .greedy
                ).trimmingCharacters(in: .whitespacesAndNewlines)
                hasRead = true
                let isEmpty = note.trimmingCharacters(in: CharacterSet(charactersIn: "-•*. ")).uppercased() == "NONE"
                if !note.isEmpty, !isEmpty { notes.append(note) }
            } catch is CancellationError {
                throw CancellationError()
            } catch {
                // Over the context window, or a passage the model refuses: read
                // it again in halves, then do without it, as the rest of the
                // video may hold the answer. Give up if nothing gets through.
                failures += 1
                if !hasRead, failures >= 7 { throw error }
                if segment.count > segmentCharBudget / 4 {
                    segments.insert(contentsOf: chunk(segment, maxChars: segment.count / 2 + 1), at: 0)
                } else if !hasRead, segments.isEmpty {
                    throw error
                }
            }
        }
        return notes.joined(separator: "\n")
    }

    /// Language the question is written in; the device's when it is too short
    /// to tell.
    private static func language(of question: String) -> String? {
        let recognizer = NLLanguageRecognizer()
        recognizer.processString(question)
        if let (language, confidence) = recognizer.languageHypotheses(withMaximum: 1).first, confidence > 0.6 {
            return language.rawValue
        }
        return Locale.preferredLanguages.first
    }

    /// The last turns of the conversation, cut short: they only give the
    /// context of a follow-up question and must leave room for the video.
    private static func earlierTurns(_ qaHistory: [[String: String]]) -> String {
        let turns = qaHistory.suffix(3).compactMap { turn -> String? in
            guard let q = turn["question"], let a = turn["answer"] else { return nil }
            return "Q: \(q.prefix(300))\nA: \(a.prefix(400))"
        }
        return turns.isEmpty ? "" : "\n\nEarlier in this conversation:\n" + turns.joined(separator: "\n")
    }

    // MARK: - Generation helpers

    /// Turns a stored locale ("en", "fr", "auto", "") into an explicit directive.
    /// The model follows a language *name* far more reliably than a bare code.
    private static func languageDirective(_ lang: String?, fallback: String) -> String {
        guard let lang, !lang.isEmpty, lang != "auto" else { return fallback }
        let code = String(lang.prefix(2))
        let name = Locale(identifier: "en_US").localizedString(forLanguageCode: code) ?? code
        return "Respond in \(name)."
    }

    @available(iOS 26.0, macOS 26.0, *)
    private static func summaryInstructions(userPrompt: String?, lang: String?) -> String {
        var instructions = "Summarize the YouTube video transcript precisely and in a structured way, formatted in markdown, so a reader can understand all points without watching. Output only the summary, with no introductory sentence."
        instructions += " " + languageDirective(lang, fallback: "Respond in the same language as the transcript.")
        if let userPrompt, !userPrompt.isEmpty {
            instructions += "\n\nAdditional instructions:\n\(userPrompt)"
        }
        return instructions
    }

    @available(iOS 26.0, macOS 26.0, *)
    private static func generate(instructions: String, prompt: String, maxTokens: Int, sampling: GenerationOptions.SamplingMode? = nil) async throws -> String {
        // Guardrails meant for transforming existing content: with the default
        // ones, a talk that mentions a sensitive subject is refused outright.
        let model = SystemLanguageModel(guardrails: .permissiveContentTransformations)
        let session = LanguageModelSession(model: model, instructions: instructions)
        let options = GenerationOptions(samplingMode: sampling, maximumResponseTokens: maxTokens)
        return try await session.respond(to: prompt, options: options).content
    }

    /// Runs a single generation. On failure (e.g. context window exceeded) it
    /// retries once with a hard-truncated prompt before giving up.
    @available(iOS 26.0, macOS 26.0, *)
    private static func respondWithFallback(instructions: String, prompt: String, maxTokens: Int) async throws -> String {
        do {
            return try await generate(instructions: instructions, prompt: prompt, maxTokens: maxTokens)
        } catch {
            // Most likely the context window was exceeded — retry with a fresh
            // session and a shorter prompt.
            return try await generate(instructions: instructions, prompt: String(prompt.prefix(segmentCharBudget / 2)), maxTokens: maxTokens)
        }
    }

    // MARK: - Chunking

    /// Splits text into chunks no larger than `maxChars`, preferring to break on
    /// paragraph then sentence then whitespace boundaries near the limit.
    static func chunk(_ text: String, maxChars: Int) -> [String] {
        guard text.count > maxChars else { return text.isEmpty ? [] : [text] }
        var chunks: [String] = []
        var remaining = Substring(text)
        while remaining.count > maxChars {
            let window = remaining.prefix(maxChars)
            // Find a reasonable break point in the back third of the window.
            let minIndex = window.index(window.startIndex, offsetBy: maxChars * 2 / 3)
            let breakIndex = window.range(of: "\n", options: .backwards, range: minIndex..<window.endIndex)?.lowerBound
                ?? window.range(of: ". ", options: .backwards, range: minIndex..<window.endIndex)?.upperBound
                ?? window.range(of: " ", options: .backwards, range: minIndex..<window.endIndex)?.lowerBound
                ?? window.endIndex
            chunks.append(String(remaining[remaining.startIndex..<breakIndex]).trimmingCharacters(in: .whitespacesAndNewlines))
            remaining = remaining[breakIndex...]
        }
        let tail = remaining.trimmingCharacters(in: .whitespacesAndNewlines)
        if !tail.isEmpty { chunks.append(tail) }
        return chunks
    }
}
