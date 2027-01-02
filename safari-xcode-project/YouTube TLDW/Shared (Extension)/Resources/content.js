// ----- Errors ----------------------------------------------------------------
// Network failures surface as a bare "Load failed" (Safari) / "Failed to fetch"
// (Chrome): every fetch goes through ytsFetch so the error names the step and
// host, and carries details for the copyable report shown to the user.
function ytsRedact(text) {
    return String(text)
        .replace(/([?&]key=)[^&\s"]+/g, '$1***')
        .replace(/(Bearer\s+)\S+/g, '$1***');
}

async function ytsFetch(step, url, options = {}) {
    const base = { step, method: options.method || 'GET', url: ytsRedact(url) };
    let response;
    try {
        response = await fetch(url, options);
    } catch (e) {
        const err = new Error(chrome.i18n.getMessage('errNetwork', [new URL(url, location.href).host]));
        err.details = { ...base, cause: `${e.name}: ${e.message}` };
        throw err;
    }
    if (!response.ok) {
        // 429 = YouTube's anti-bot rate limit on this network, not a bug.
        const message = response.status === 429
            ? chrome.i18n.getMessage('errRateLimited', [new URL(url, location.href).host])
            : '';
        const err = new Error(message || `${step}: HTTP ${response.status}`);
        err.details = { ...base, status: response.status };
        throw err;
    }
    return response;
}

// Rejects when `promise` hasn't settled after `ms`: a background that never
// answers (e.g. a tab still running the content script of a previous version
// after an update) must end in an error, not an endless spinner.
function ytsWithTimeout(promise, ms, messageKey) {
    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => {
            const err = new Error(chrome.i18n.getMessage(messageKey));
            err.details = { cause: `no reply after ${ms} ms` };
            reject(err);
        }, ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Rebuilds an Error from a background `{ error, details }` reply.
function ytsRemoteError(response) {
    const err = new Error(response.error);
    err.details = response.details;
    return err;
}

function ytsErrorReport(error, action) {
    const details = { ...(error?.details || {}) };
    const stack = details.stack || error?.stack;
    delete details.stack;
    const lines = [
        `Recapito ${chrome.runtime.getManifest().version} — error report`,
        `Date: ${new Date().toISOString()}`,
        `Action: ${action}`,
        `Page: ${location.href}`,
        `Online: ${navigator.onLine}`,
        `User agent: ${navigator.userAgent}`,
        '',
        `Message: ${error?.message || String(error)}`
    ];
    for (const [key, value] of Object.entries(details)) {
        if (value !== undefined && value !== null && value !== '') lines.push(`${key}: ${value}`);
    }
    if (stack) lines.push('', 'Stack:', stack);
    return ytsRedact(lines.join('\n'));
}

async function ytsCopyText(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch (e) {
        // Clipboard API refused (permissions / focus): legacy fallback.
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
    }
}

class TranscriptFetcher {
    // InnerTube API settings (from youtube-transcript-api Python library)
    static INNERTUBE_API_URL = "https://www.youtube.com/youtubei/v1/player";
    static INNERTUBE_CONTEXT = {
        client: {
            clientName: "ANDROID",
            clientVersion: "20.10.38"
        }
    };

    static _extractVideoId() {
        const urlParams = new URLSearchParams(window.location.search);
        const videoId = urlParams.get('v');
        if (!videoId) {
            throw new Error("Could not extract video ID from URL.");
        }
        return videoId;
    }

    static async _fetchInnertubeApiKey(html) {
        const match = html.match(/"INNERTUBE_API_KEY":\s*"([a-zA-Z0-9_-]+)"/);
        if (match && match[1]) {
            return match[1];
        }
        throw new Error("Could not find InnerTube API key.");
    }

    static async _fetchInnertubeData(videoId, apiKey) {
        const response = await ytsFetch('InnerTube player API', `${this.INNERTUBE_API_URL}?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                context: this.INNERTUBE_CONTEXT,
                videoId: videoId
            })
        });

        return response.json();
    }

    static _decodeHtmlEntities(text) {
        const doc = new DOMParser().parseFromString(text, 'text/html');
        return doc.body.textContent || '';
    }

    static _formatTimestamp(seconds) {
        const total = Math.floor(parseFloat(seconds));
        const h = Math.floor(total / 3600);
        const m = Math.floor((total % 3600) / 60);
        const s = total % 60;
        if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        return `${m}:${String(s).padStart(2, '0')}`;
    }

    static toPlainText(segments) {
        return segments.map(s => s.text).join(' ');
    }

    // How a transcript is kept: one "[1:02] text" line per caption. The ones
    // kept before that are plain text, without timestamps.
    static toTimedText(segments) {
        return segments.map(s => (s.timestamp ? `[${s.timestamp}] ` : '') + s.text.replace(/\s+/g, ' ').trim()).join('\n');
    }

    static fromTimedText(text) {
        const lines = text.split('\n').map(line => line.match(/^\[((?:\d+:)?\d+:\d\d)\] ?(.*)$/));
        if (!lines.every(Boolean)) return [{ text, start: 0, timestamp: '' }];
        return lines.map(([, timestamp, text]) => ({ text, start: this._parseTimestamp(timestamp), timestamp }));
    }

    // Timestamps in the transcript panel are display strings ("1:02:03").
    static _parseTimestamp(ts) {
        return String(ts || '0').split(':').reduce((acc, part) => acc * 60 + (Number(part) || 0), 0);
    }

    // Protobuf the "Show transcript" panel sends: { 149: { 1: videoId, 3: 1 } }.
    static _transcriptPanelParams(videoId) {
        const bytes = [0xaa, 0x09, videoId.length + 4, 0x0a, videoId.length,
            ...Array.from(videoId, c => c.charCodeAt(0)), 0x18, 0x01];
        return btoa(String.fromCharCode(...bytes));
    }

    // ytInitialPlayerResponse embedded in the watch page (brace-matched JSON).
    static _initialPlayerResponse(html) {
        const marker = html.indexOf('ytInitialPlayerResponse = {');
        if (marker === -1) return null;
        const begin = html.indexOf('{', marker);
        let depth = 0, inString = false, escaped = false;
        for (let i = begin; i < html.length; i++) {
            const c = html[i];
            if (inString) {
                if (escaped) escaped = false;
                else if (c === '\\') escaped = true;
                else if (c === '"') inString = false;
            } else if (c === '"') inString = true;
            else if (c === '{') depth++;
            else if (c === '}' && --depth === 0) {
                try { return JSON.parse(html.slice(begin, i + 1)); } catch (e) { return null; }
            }
        }
        return null;
    }

    // Spoken language of the video, null when unknown: default audio track
    // ("fr-FR.4"), else the track translations are made from, else the
    // auto-generated (ASR) track. ASR labels can be wrong on dubbed videos,
    // hence last.
    static _originalLanguage(tracklist) {
        const baseLang = (code) => (code || '').split(/[-.]/)[0].toLowerCase() || null;
        const tracks = tracklist?.captionTracks || [];
        const audioId = tracklist?.audioTracks?.[tracklist.defaultAudioTrackIndex || 0]?.audioTrackId;
        if (audioId) return baseLang(audioId);
        const sourceIndex = tracklist?.defaultTranslationSourceTrackIndices?.[0];
        if (tracks[sourceIndex]) return baseLang(tracks[sourceIndex].languageCode);
        const asr = tracks.find(t => t.kind === 'asr');
        return asr ? baseLang(asr.languageCode) : null;
    }

    // Fallback: caption track (/api/timedtext). Rate limited per IP (HTTP 429).
    static async _fetchCaptionTrack(innertubeData, originalLang) {
        const playabilityStatus = innertubeData.playabilityStatus?.status;
        if (playabilityStatus && playabilityStatus !== "OK") {
            const reason = innertubeData.playabilityStatus?.reason || "Video unavailable";
            throw new Error(reason);
        }

        const captions = innertubeData.captions?.playerCaptionsTracklistRenderer?.captionTracks;
        if (!captions || captions.length === 0) {
            throw new Error("No captions found for this video.");
        }

        // Prefer the video's original language, then the UI language, then
        // English; within a language, human captions over auto-generated ones.
        const baseLang = (code) => (code || '').split('-')[0].toLowerCase();
        const pickTrack = (lang) => lang && (
            captions.find(c => baseLang(c.languageCode) === lang && c.kind !== 'asr') ||
            captions.find(c => baseLang(c.languageCode) === lang));
        const track = pickTrack(originalLang) ||
            pickTrack(baseLang(chrome.i18n.getUILanguage())) ||
            pickTrack('en') ||
            captions[0];
        // Remove fmt=srv3 if present (as done in Python library)
        const transcriptUrl = track.baseUrl.replace("&fmt=srv3", "");

        const transcriptXml = await ytsFetch('Caption track', transcriptUrl).then(res => res.text());
        const xmlDoc = new DOMParser().parseFromString(transcriptXml, "text/xml");
        const textNodes = xmlDoc.getElementsByTagName("text");

        const segments = [];
        for (let i = 0; i < textNodes.length; i++) {
            const node = textNodes[i];
            const start = parseFloat(node.getAttribute('start') || '0');
            segments.push({
                text: this._decodeHtmlEntities(node.textContent),
                start: start,
                timestamp: this._formatTimestamp(start)
            });
        }
        if (segments.length === 0) throw new Error("Caption track: empty response");
        return segments;
    }

    // Primary source: the transcript panel YouTube shows under the description
    // (/youtubei/v1/get_panel). `hl` picks the language: with the original one
    // we get the creator's own captions (or the ASR track), not a translation.
    // Still answers when /api/timedtext is rate limited (HTTP 429).
    static async _fetchTranscriptPanel(videoId, videoPageHtml, originalLang) {
        const clientVersion = videoPageHtml.match(/"INNERTUBE_CLIENT_VERSION":\s*"([^"]+)"/)?.[1] || '2.20261125.00.00';
        const response = await ytsFetch('Transcript panel', 'https://www.youtube.com/youtubei/v1/get_panel?prettyPrint=false', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                context: { client: { clientName: 'WEB', clientVersion, hl: originalLang || chrome.i18n.getUILanguage() } },
                panelId: 'PAmodern_transcript_view',
                params: this._transcriptPanelParams(videoId)
            })
        });
        const data = await response.json();

        const segments = [];
        const walk = (node) => {
            if (!node || typeof node !== 'object') return;
            const seg = node.transcriptSegmentViewModel;
            if (seg) {
                const start = this._parseTimestamp(seg.timestamp);
                segments.push({ text: seg.simpleText || '', start, timestamp: this._formatTimestamp(start) });
                return;
            }
            for (const value of Object.values(node)) walk(value);
        };
        walk(data.content);
        if (segments.length === 0) throw new Error("No captions found for this video.");
        return segments;
    }

    static async getTranscript() {
        const videoId = this._extractVideoId();
        const videoPageHtml = await ytsFetch('YouTube watch page', window.location.href).then(res => res.text());

        // Player data tells the original language and lists the caption tracks.
        let innertubeData = null, playerError = null;
        try {
            const apiKey = await this._fetchInnertubeApiKey(videoPageHtml);
            innertubeData = await this._fetchInnertubeData(videoId, apiKey);
        } catch (e) {
            playerError = e;
        }
        const tracklist = innertubeData?.captions?.playerCaptionsTracklistRenderer ||
            this._initialPlayerResponse(videoPageHtml)?.captions?.playerCaptionsTracklistRenderer;
        const originalLang = this._originalLanguage(tracklist);

        try {
            return await this._fetchTranscriptPanel(videoId, videoPageHtml, originalLang);
        } catch (panelError) {
            try {
                if (!innertubeData) throw playerError;
                return await this._fetchCaptionTrack(innertubeData, originalLang);
            } catch (error) {
                console.error("Error fetching transcript:", panelError, error);
                error.details = { ...(error.details || {}), transcriptPanel: panelError.message };
                throw error;
            }
        }
    }
}


const isMobileYouTube = () => {
    return window.location.hostname === 'm.youtube.com';
};

class YouTubeSummarizerUI {
    constructor() {
        this.sidebarId = 'yt-summarizer-sidebar';
        this.headerBtnContainerId = 'yts-header-integration';
        this.cachedTranscript = null;
        this.cachedSummary = null;
        this.qaHistory = [];
        // Id of this video's entry in the history shared with the app.
        this.savedEntryId = null;
        this.init();
    }

    init() {
        this.injectSidebar();
        this.observeNavigation();
        this.injectHeaderButtons();
    }

    observeNavigation() {
        let lastUrl = location.href;
        new MutationObserver(() => {
            const url = location.href;
            if (url !== lastUrl) {
                lastUrl = url;
                this.onUrlChange();
            }
            // Check if header buttons were removed by YT's SPA navigation
            if (this.isVideoPage() && !document.getElementById(this.headerBtnContainerId)) {
                this.injectHeaderButtons();
            }
        }).observe(document.body, { subtree: true, childList: true });
    }

    onUrlChange() {
        if (this.isVideoPage()) {
            this.injectHeaderButtons();
            this.resetSidebarContent();
            this.showSavedSummary();
        } else {
            this.closeSidebar();
            this.removeHeaderButtons();
        }
    }

    isVideoPage() {
        return window.location.pathname === '/watch' && new URLSearchParams(window.location.search).has('v');
    }

    _setHTMLSafe(element, htmlString) {
        const doc = new DOMParser().parseFromString(htmlString, 'text/html');
        element.replaceChildren(...Array.from(doc.body.childNodes));
    }

    injectSidebar() {
        if (document.getElementById(this.sidebarId)) return;

        const sidebar = document.createElement('div');
        sidebar.id = this.sidebarId;
        const logoUrl = chrome.runtime.getURL('logo.png');
        const t = (k) => chrome.i18n.getMessage(k) || k;
        this._setHTMLSafe(sidebar, `
            <div id="yt-summarizer-panel-header">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${logoUrl}" style="width:24px; height:24px; border-radius:4px; object-fit:cover;">
                    <span id="yt-summarizer-panel-title">${t('panelTitle')}</span>
                </div>
                <div id="yt-summarizer-panel-actions">
                    <button id="yts-history-btn" class="panel-action-btn" title="${t('historyTitle')}">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>
                    </button>
                    <button id="yts-copy-btn" class="panel-action-btn" title="${t('copyToClipboardTitle')}">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                    </button>
                    <button id="yts-export-btn" class="panel-action-btn" title="${t('exportMarkdownTitle')}">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
                    </button>
                    <button id="yts-close-sidebar" class="panel-action-btn" title="${t('closeTitle')}">
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
                    </button>
                </div>
            </div>
            <div id="yt-summarizer-panel-content">
                <div id="yts-display-area">
                    <div class="yts-loading-container" style="display:none;">
                        <div class="yts-spinner"></div>
                        <div class="yts-loading-text">${t('thinking')}</div>
                    </div>
                    <div id="yts-text-content">${t('welcomeMessage')}</div>
                </div>
            </div>
            <div id="yt-summarizer-panel-footer">
                <div id="yts-qa-input-container">
                    <input type="text" id="yts-question-input" placeholder="${t('askPlaceholder')}" />
                    <button id="yts-ask-btn" class="yts-ask-btn" title="${t('askTitle')}">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                    </button>
                </div>
                <button id="yts-summarize-btn" class="yts-primary-btn">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14h-4v-2h4v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                    ${t('summarize')}
                </button>
                <button id="yts-transcript-btn" class="yts-secondary-btn">${t('showTranscript')}</button>
            </div>
            <div id="yts-toast">${t('copiedToast')}</div>
        `);

        document.body.appendChild(sidebar);

        // Events
        document.getElementById('yts-close-sidebar').addEventListener('click', () => this.closeSidebar());
        document.getElementById('yts-history-btn').addEventListener('click', () => this.showHistory());
        document.getElementById('yts-copy-btn').addEventListener('click', () => this.copyToClipboard());
        document.getElementById('yts-export-btn').addEventListener('click', (e) => this.exportToMarkdown(e));
        document.getElementById('yts-transcript-btn').addEventListener('click', () => this.handleShowTranscript());
        document.getElementById('yts-summarize-btn').addEventListener('click', () => this.handleSummarize());
        document.getElementById('yts-ask-btn').addEventListener('click', () => this.handleAskQuestion());
        document.getElementById('yts-question-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.handleAskQuestion();
        });
    }

    injectHeaderButtons() {
        if (!this.isVideoPage()) return;
        if (document.getElementById(this.headerBtnContainerId)) return;

        if (isMobileYouTube()) {
            const fab = document.createElement('div');
            fab.id = this.headerBtnContainerId;
            fab.className = 'yts-mobile-fab';
            const logoUrl = chrome.runtime.getURL('logo.png');
            const fabImg = document.createElement('img');
            fabImg.src = logoUrl;
            fabImg.style.width = '24px';
            fabImg.style.height = '24px';
            fabImg.style.borderRadius = '4px';
            fab.replaceChildren(fabImg);
            fab.addEventListener('click', () => this.openSidebar());
            document.body.appendChild(fab);
            return;
        }

        // Desktop path
        const target = document.querySelector('#buttons.ytd-masthead');
        if (!target) return;

        const container = document.createElement('div');
        container.id = this.headerBtnContainerId;
        container.className = 'yts-header-integration';
        const logoUrl = chrome.runtime.getURL('logo.png');
        const t = (k) => chrome.i18n.getMessage(k) || k;
        this._setHTMLSafe(container, `
            <button class="yts-pill-btn" title="${t('summarizeVideoTitle')}">
                <img src="${logoUrl}">
                ${t('summarize')}
            </button>
        `);

        // Insert before notifications
        target.parentNode.insertBefore(container, target);

        container.addEventListener('click', () => {
            this.openSidebar();
        });
    }

    // Every message here is answered right away by the background (AI work
    // runs as a polled job), so a reply that takes 30 s means it never comes.
    async _sendMessage(message) {
        const send = () => ytsWithTimeout(chrome.runtime.sendMessage(message), 30000, 'errExtensionNoReply');
        try {
            return await send();
        } catch (error) {
            if (error.message?.includes('Receiving end does not exist')) {
                await new Promise(r => setTimeout(r, 500));
                return await send();
            }
            throw error;
        }
    }

    // Runs a summarize/askQuestion request as a background job and polls until it
    // finishes; a single long-lived message would be dropped when Safari stops the
    // service worker during a slow Apple Intelligence run.
    async _runAIJob(message) {
        const noReply = () => new Error(chrome.i18n.getMessage('errJobInterrupted'));
        // Gemini gives up after 2 min in the background; on-device Apple
        // Intelligence can legitimately take several minutes on a long video.
        const deadline = Date.now() + (message.aiService === 'apple' ? 10 : 3) * 60000;
        const start = await this._sendMessage({ action: 'startJob', job: message });
        if (!start || !start.jobId) throw noReply();
        for (;;) {
            if (Date.now() > deadline) {
                const err = new Error(chrome.i18n.getMessage('errAITimeout'));
                err.details = { aiService: message.aiService, cause: 'job deadline exceeded' };
                throw err;
            }
            await new Promise(r => setTimeout(r, 1000));
            const poll = await this._sendMessage({ action: 'pollJob', jobId: start.jobId });
            if (!poll) throw noReply();
            if (poll.done) return poll.result;
        }
    }

    removeHeaderButtons() {
        const el = document.getElementById(this.headerBtnContainerId);
        if (el) el.remove();
    }

    toggleSidebar() {
        const sidebar = document.getElementById(this.sidebarId);
        sidebar.classList.toggle('open');
    }

    openSidebar() {
        const sidebar = document.getElementById(this.sidebarId);
        sidebar.classList.add('open');
        this.showSavedSummary();
    }

    currentVideoId() {
        return this.isVideoPage() ? new URLSearchParams(window.location.search).get('v') : null;
    }

    // ----- History (shared with the Recapito app) -----

    _formatDate(ms) {
        try { return new Date(ms).toLocaleDateString(chrome.i18n.getUILanguage(), { day: 'numeric', month: 'short', year: 'numeric' }); }
        catch (e) { return ''; }
    }

    // A video already summarized (here, in the app or on another device) opens
    // on its saved summary; "Summarize" still makes a fresh one.
    async showSavedSummary() {
        const videoId = this.currentVideoId();
        if (!videoId || this.cachedSummary || this.qaHistory.length) return;
        const res = await this._sendMessage({ action: 'historyGet', videoId }).catch(() => null);
        const entry = res && res.entry;
        if (!entry || !(entry.summary || entry.qa?.length)) return;
        // The user moved on, or started something, while we were waiting.
        if (this.currentVideoId() !== videoId || this.cachedSummary || this.qaHistory.length) return;
        if (document.querySelector('.yts-loading-container')?.style.display === 'flex') return;
        this.savedEntryId = entry.id;
        this.qaHistory = entry.qa || [];
        this.renderSummary(entry.summary, entry.model, entry.summary && chrome.i18n.getMessage('savedSummary', [this._formatDate(entry.createdAt)]));
    }

    // The transcript kept with the saved summary, else YouTube's. Transcripts
    // kept without timestamps are enough for the AI, not for display.
    async loadTranscript({ timestamps }) {
        const videoId = this.currentVideoId();
        const keep = (segments) => {
            if (this.currentVideoId() === videoId) this.cachedTranscript = segments;
            return segments;
        };
        let known = this.cachedTranscript;
        if (!known && this.savedEntryId) {
            const res = await this._sendMessage({ action: 'historyTranscript', id: this.savedEntryId }).catch(() => null);
            if (res && res.transcript) known = keep(TranscriptFetcher.fromTimedText(res.transcript));
        }
        if (known && (known[0].timestamp || !timestamps)) return known;
        try {
            return keep(await TranscriptFetcher.getTranscript());
        } catch (error) {
            if (known) return known;
            throw error;
        }
    }

    renderSummary(summary, model, note) {
        this.cachedSummary = summary || null;
        const container = document.getElementById('yts-text-content');
        const modelBadge = model ? `<div class="yts-model-badge">${chrome.i18n.getMessage('modelPrefix', [model])}</div>` : '';
        this._setHTMLSafe(container, modelBadge + this.renderMarkdown(summary));
        if (note) {
            const el = document.createElement('div');
            el.className = 'yts-saved-note';
            el.textContent = note;
            container.prepend(el);
        }
        for (const { question, answer } of this.qaHistory) {
            this.appendQABubble('question', question);
            this.replaceQABubble(this.appendQABubble('answer', ''), 'answer', answer);
        }
        // Each bubble scrolls to itself: start from the summary.
        if (this.qaHistory.length) document.getElementById('yt-summarizer-panel-content').scrollTop = 0;
    }

    async showHistory() {
        const container = document.getElementById('yts-text-content');
        const res = await this._sendMessage({ action: 'historyList' }).catch(() => null);
        const entries = (res && res.entries) || [];
        const wrapper = document.createElement('div');
        wrapper.className = 'yts-history';
        const heading = document.createElement('h3');
        heading.textContent = chrome.i18n.getMessage('historyTitle');
        wrapper.appendChild(heading);
        if (!entries.length) {
            const empty = document.createElement('p');
            empty.className = 'yts-history-empty';
            empty.textContent = chrome.i18n.getMessage('historyEmpty');
            wrapper.appendChild(empty);
        }
        for (const entry of entries) {
            const item = document.createElement('a');
            item.className = 'yts-history-item';
            item.href = entry.url || (entry.videoId ? `https://www.youtube.com/watch?v=${encodeURIComponent(entry.videoId)}` : '#');
            const title = document.createElement('div');
            title.className = 'yts-history-title';
            title.textContent = entry.title || entry.url || '';
            const meta = document.createElement('div');
            meta.className = 'yts-history-meta';
            meta.textContent = [entry.author, this._formatDate(entry.createdAt)].filter(Boolean).join(' · ');
            item.append(title, meta);
            item.addEventListener('click', (e) => {
                // Same video: show its summary without reloading the page.
                if (entry.videoId && entry.videoId === this.currentVideoId()) {
                    e.preventDefault();
                    this.cachedSummary = null;
                    this.qaHistory = [];
                    this.showSavedSummary();
                }
            });
            wrapper.appendChild(item);
        }
        this.cachedSummary = null;
        container.replaceChildren(wrapper);
    }

    // The video on the page, as the history describes it. Taken before asking
    // the AI: the user may be on another video when the answer comes.
    videoInfo() {
        const videoId = this.currentVideoId();
        const author = document.querySelector('#owner ytd-channel-name a, ytd-video-owner-renderer ytd-channel-name a, .slim-owner-channel-name, span[itemprop="author"] link[itemprop="name"]');
        return {
            videoId,
            url: `https://www.youtube.com/watch?v=${videoId}`,
            title: this.getVideoMetadata().title,
            author: (author?.textContent || author?.getAttribute('content') || '').trim()
        };
    }

    // `content`: summary and model, or only questions (`qa`).
    saveToHistory(video, segments, content) {
        if (!video.videoId) return;
        const now = Date.now();
        const entry = { id: 't_' + now, createdAt: now, ...video, ...content, transcript: TranscriptFetcher.toTimedText(segments) };
        if (this.currentVideoId() === video.videoId) this.savedEntryId = entry.id;
        this._saveHistory({ action: 'historyAdd', entry });
    }

    // Adds a question to the saved summary, or keeps it on its own.
    saveQuestion(video, segments, entryId, qa) {
        if (!entryId) return this.saveToHistory(video, segments, { qa: [qa] });
        this._saveHistory({
            action: 'historyAddDetails',
            details: { id: entryId, videoId: video.videoId, qa: [qa], transcript: TranscriptFetcher.toTimedText(segments) }
        });
    }

    _saveHistory(message) {
        this._sendMessage(message)
            .then(res => { if (res && res.error) console.warn('History save failed:', res.error); })
            .catch(e => console.warn('History save failed:', e?.message));
    }

    closeSidebar() {
        const sidebar = document.getElementById(this.sidebarId);
        sidebar.classList.remove('open');
    }

    resetSidebarContent() {
        const textArea = document.getElementById('yts-text-content');
        if (textArea) textArea.textContent = chrome.i18n.getMessage('welcomeMessage');
        this.cachedTranscript = null;
        this.cachedSummary = null;
        this.qaHistory = [];
        this.savedEntryId = null;
        this.setLoading(false);
    }

    setLoading(isLoading, text = chrome.i18n.getMessage('thinking')) {
        const loader = document.querySelector('.yts-loading-container');
        const textContent = document.getElementById('yts-text-content');
        const loaderText = document.querySelector('.yts-loading-text');

        if (isLoading) {
            loader.style.display = 'flex';
            textContent.style.display = 'none';
            if (loaderText) loaderText.textContent = text;
        } else {
            loader.style.display = 'none';
            textContent.style.display = 'block';
        }
    }

    async handleShowTranscript() {
        this.setLoading(true, chrome.i18n.getMessage('fetchingTranscript'));
        try {
            const segments = await this.loadTranscript({ timestamps: true });
            const container = document.getElementById('yts-text-content');
            container.replaceChildren();
            const transcriptContent = document.createElement('div');
            transcriptContent.className = 'yts-transcript-content';
            segments.forEach(seg => {
                const line = document.createElement('div');
                line.className = 'yts-transcript-line';
                const ts = document.createElement('span');
                ts.className = 'yts-transcript-timestamp';
                ts.textContent = seg.timestamp;
                ts.addEventListener('click', () => {
                    const video = document.querySelector('video');
                    if (video) video.currentTime = seg.start;
                });
                const text = document.createElement('span');
                text.className = 'yts-transcript-text';
                text.textContent = seg.text;
                if (seg.timestamp) line.appendChild(ts);
                line.appendChild(text);
                transcriptContent.appendChild(line);
            });
            container.appendChild(transcriptContent);
        } catch (error) {
            this.renderError(document.getElementById('yts-text-content'), 'errorPrefix', error, 'showTranscript');
        } finally {
            this.setLoading(false);
        }
    }

    async _loadSettings() {
        // Pick up settings changed in the app.
        await this._sendMessage({ action: 'syncSettings' }).catch(() => {});
        const stored = await chrome.storage.sync.get({ userPrompt: '', aiService: 'gemini', apiKey: '', lang: '' });
        // One Keychain key per AI service (synced across devices by iCloud).
        const keychainKey = stored.aiService === 'apple' ? '' :
            await this._sendMessage({ action: "getApiKey", service: stored.aiService })
                .then(res => res?.apiKey || '')
                .catch(e => {
                    console.warn('Keychain read failed:', e?.message);
                    return '';
                });
        // Fall back to the legacy storage.sync key for users who haven't opened
        // the options page since the Keychain migration shipped.
        return {
            apiKey: keychainKey || stored.apiKey,
            userPrompt: stored.userPrompt,
            aiService: stored.aiService,
            lang: stored.lang
        };
    }

    async handleSummarize() {
        this.setLoading(true, chrome.i18n.getMessage('aiAnalyzing'));
        try {
            const settings = await this._loadSettings();
            if (settings.aiService !== 'apple' && !settings.apiKey) {
                const wrapper = document.createElement('div');
                wrapper.style.textAlign = 'center';
                wrapper.style.padding = '20px';
                const msg = document.createElement('p');
                msg.textContent = chrome.i18n.getMessage('apiKeyNotSet');
                const btn = document.createElement('button');
                btn.id = 'yts-open-opts';
                btn.className = 'yts-secondary-btn';
                btn.style.marginTop = '10px';
                btn.textContent = chrome.i18n.getMessage('openOptions');
                btn.addEventListener('click', () => {
                    chrome.runtime.sendMessage({ action: "openOptions" });
                });
                wrapper.appendChild(msg);
                wrapper.appendChild(btn);
                document.getElementById('yts-text-content').replaceChildren(wrapper);
                return;
            }

            const video = this.videoInfo();
            const qa = this.qaHistory;
            const segments = await this.loadTranscript({ timestamps: true });
            const response = await this._runAIJob({
                action: "summarize",
                transcript: TranscriptFetcher.toPlainText(segments),
                aiService: settings.aiService,
                apiKey: settings.apiKey,
                userPrompt: settings.userPrompt,
                lang: settings.lang
            });

            if (response.error) throw ytsRemoteError(response);
            if (this.currentVideoId() === video.videoId) this.renderSummary(response.summary, response.model);
            this.saveToHistory(video, segments, { summary: response.summary, model: response.model || '', qa });
        } catch (error) {
            this.renderError(document.getElementById('yts-text-content'), 'errorPrefix', error, 'summarize');
        } finally {
            this.setLoading(false);
        }
    }

    async handleAskQuestion() {
        const input = document.getElementById('yts-question-input');
        const question = input.value.trim();
        if (!question) return;

        input.value = '';

        const video = this.videoInfo();
        const qaHistory = this.qaHistory;
        let entryId = this.savedEntryId;
        let segments = this.cachedTranscript;
        if (!segments) {
            this.setLoading(true, chrome.i18n.getMessage('fetchingTranscript'));
            try {
                segments = await this.loadTranscript({ timestamps: false });
            } catch (error) {
                this.renderError(document.getElementById('yts-text-content'), 'transcriptErrorPrefix', error, 'askQuestion (transcript)');
                this.setLoading(false);
                return;
            }
            this.setLoading(false);
        }

        this.appendQABubble('question', question);
        const loadingId = this.appendQABubble('loading', chrome.i18n.getMessage('thinking'));

        try {
            const settings = await this._loadSettings();
            if (settings.aiService !== 'apple' && !settings.apiKey) {
                this.replaceQABubble(loadingId, 'answer', chrome.i18n.getMessage('apiKeyNotSetLong'));
                return;
            }

            const response = await this._runAIJob({
                action: "askQuestion",
                transcript: TranscriptFetcher.toPlainText(segments),
                question: question,
                qaHistory: qaHistory.slice(-10).map(({ question, answer }) => ({ question, answer })),
                aiService: settings.aiService,
                apiKey: settings.apiKey,
                userPrompt: settings.userPrompt,
                lang: settings.lang
            });

            if (response.error) throw ytsRemoteError(response);
            const qa = { question, answer: response.answer, at: Date.now() };
            qaHistory.push(qa);
            // A summary may have been saved while we waited.
            if (this.currentVideoId() === video.videoId) entryId = this.savedEntryId;
            this.saveQuestion(video, segments, entryId, qa);
            this.replaceQABubble(loadingId, 'answer', response.answer, response.model);
        } catch (error) {
            this.showQAError(loadingId, error);
        }
    }

    // Shows a readable message plus a "Copy error" button and a collapsible
    // technical report, so users can send us something we can debug.
    renderError(container, prefixKey, error, action) {
        const report = ytsErrorReport(error, action);
        console.error('[Recapito]', report);

        const box = document.createElement('div');
        box.className = 'yts-error';
        const message = document.createElement('p');
        message.className = 'yts-error-message';
        message.textContent = chrome.i18n.getMessage(prefixKey, [error?.message || String(error)]);

        const copyBtn = document.createElement('button');
        copyBtn.className = 'yts-secondary-btn yts-error-copy';
        copyBtn.textContent = chrome.i18n.getMessage('copyError');
        copyBtn.addEventListener('click', async () => {
            await ytsCopyText(report);
            copyBtn.textContent = chrome.i18n.getMessage('errorCopied');
            setTimeout(() => { copyBtn.textContent = chrome.i18n.getMessage('copyError'); }, 2000);
        });

        const details = document.createElement('details');
        details.className = 'yts-error-details';
        const summary = document.createElement('summary');
        summary.textContent = chrome.i18n.getMessage('errorDetails');
        const pre = document.createElement('pre');
        pre.textContent = report;
        details.append(summary, pre);

        box.append(message, copyBtn, details);
        container.replaceChildren(box);
    }

    showQAError(id, error) {
        const bubble = document.getElementById(id);
        if (!bubble) return;
        bubble.className = 'yts-qa-bubble yts-qa-answer';
        this.renderError(bubble, 'errorPrefix', error, 'askQuestion');
    }

    appendQABubble(type, content) {
        const container = document.getElementById('yts-text-content');

        if (!container.querySelector('.yts-qa-separator')) {
            const sep = document.createElement('hr');
            sep.className = 'yts-qa-separator';
            container.appendChild(sep);
        }

        const bubble = document.createElement('div');
        const id = 'yts-qa-' + (this.qaBubbleCount = (this.qaBubbleCount || 0) + 1);
        bubble.id = id;
        bubble.className = `yts-qa-bubble yts-qa-${type}`;

        if (type === 'question') {
            bubble.textContent = content;
        } else if (type === 'loading') {
            const spinner = document.createElement('div');
            spinner.className = 'yts-qa-spinner';
            bubble.appendChild(spinner);
            bubble.appendChild(document.createTextNode(' ' + content));
        }

        container.appendChild(bubble);
        document.getElementById('yt-summarizer-panel-content').scrollTop =
            document.getElementById('yt-summarizer-panel-content').scrollHeight;
        return id;
    }

    replaceQABubble(id, type, content, model) {
        const bubble = document.getElementById(id);
        if (!bubble) return;
        bubble.className = `yts-qa-bubble yts-qa-${type}`;
        const modelBadge = model ? `<div class="yts-model-badge" style="margin-bottom:8px;">${chrome.i18n.getMessage('modelPrefix', [model])}</div>` : '';
        this._setHTMLSafe(bubble, modelBadge + this.renderMarkdown(content));
        document.getElementById('yt-summarizer-panel-content').scrollTop =
            document.getElementById('yt-summarizer-panel-content').scrollHeight;
    }

    renderMarkdown(text) {
        if (!text) return '';

        // Escape HTML to prevent XSS
        let html = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // Horizontal rules
        html = html.replace(/^---$/gm, '<hr class="yts-md-hr">');

        // Headers (h1 to h4)
        html = html.replace(/^#### (.+)$/gm, '<h5 class="yts-md-h5">$1</h5>');
        html = html.replace(/^### (.+)$/gm, '<h4 class="yts-md-h4">$1</h4>');
        html = html.replace(/^## (.+)$/gm, '<h3 class="yts-md-h3">$1</h3>');
        html = html.replace(/^# (.+)$/gm, '<h2 class="yts-md-h2">$1</h2>');

        // Unordered lists — process BEFORE bold/italic so `* item` is not parsed as emphasis
        // Nested (indented) items first, then top-level
        html = html.replace(/^[ \t]+[\-\*] (.+)$/gm, '<uli2>$1</uli2>');
        html = html.replace(/^[\-\*] (.+)$/gm, '<uli>$1</uli>');

        // Numbered lists
        html = html.replace(/^[ \t]+\d+\. (.+)$/gm, '<oli2>$1</oli2>');
        html = html.replace(/^\d+\. (.+)$/gm, '<oli>$1</oli>');

        // Bold and italic
        html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
        html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

        // Wrap nested items in sub-lists
        html = html.replace(/((?:<uli2>[\s\S]*?<\/uli2>\n?)+)/g, '<ul class="yts-md-ul yts-md-ul-nested">$1</ul>');
        html = html.replace(/((?:<oli2>[\s\S]*?<\/oli2>\n?)+)/g, '<ol class="yts-md-ol yts-md-ol-nested">$1</ol>');

        // Wrap top-level items in lists
        html = html.replace(/((?:<uli>[\s\S]*?<\/uli>\n?)+)/g, '<ul class="yts-md-ul">$1</ul>');
        html = html.replace(/((?:<oli>[\s\S]*?<\/oli>\n?)+)/g, '<ol class="yts-md-ol">$1</ol>');

        // Convert temp tags to li
        html = html.replace(/<(\/?)[uo]li2?>/g, '<$1li>');

        // Inline code
        html = html.replace(/`([^`]+)`/g, '<code class="yts-md-code">$1</code>');

        // Line breaks for paragraphs
        html = html.replace(/\n\n/g, '</p><p class="yts-md-p">');
        html = '<p class="yts-md-p">' + html + '</p>';

        // Clean up paragraphs wrapping block elements
        html = html.replace(/<p class="yts-md-p"><\/p>/g, '');
        html = html.replace(/<p class="yts-md-p">\s*(<(?:h[2-5]|ul|ol|hr)[^>]*>)/g, '$1');
        html = html.replace(/(<\/(?:h[2-5]|ul|ol|hr)>)\s*<\/p>/g, '$1');

        // Clean stray newlines
        html = html.replace(/\n/g, '');

        return '<div class="yts-markdown-content">' + html + '</div>';
    }

    copyToClipboard() {
        let content;
        const transcriptEl = document.querySelector('.yts-transcript-content');
        if (transcriptEl && Array.isArray(this.cachedTranscript)) {
            content = TranscriptFetcher.toTimedText(this.cachedTranscript);
        } else {
            content = document.getElementById('yts-text-content').textContent;
        }
        const welcome = chrome.i18n.getMessage('welcomeMessage') || 'welcomeMessage';
        if (!content || content.trim() === welcome) return;

        navigator.clipboard.writeText(content).then(() => {
            this.showToast(chrome.i18n.getMessage('copiedToast'));
        });
    }

    showToast(message) {
        const toast = document.getElementById('yts-toast');
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
    }

    getVideoMetadata() {
        const title = document.querySelector('meta[property="og:title"]')?.content
            || document.title.replace(' - YouTube', '').trim()
            || chrome.i18n.getMessage('untitledVideo');
        const url = window.location.href;
        const date = document.querySelector('meta[itemprop="datePublished"]')?.content
            || new Date().toISOString().split('T')[0];
        return { title, url, date };
    }

    sanitizeFilename(name) {
        return name.replace(/[<>:"/\\|?*]/g, '').replace(/\s+/g, '_').substring(0, 100);
    }

    buildMarkdownExport() {
        const { title, url, date } = this.getVideoMetadata();
        const escapedTitle = title.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
        let md = `---\ntitle: "${escapedTitle}"\ndate: ${date}\nurl: ${url}\n---\n`;

        if (this.cachedSummary) {
            md += `\n## Summary\n\n${this.cachedSummary}\n`;
        }

        if (this.qaHistory.length > 0) {
            md += `\n## Questions & Answers\n`;
            for (const qa of this.qaHistory) {
                md += `\n**Q: ${qa.question}**\n\n${qa.answer}\n`;
            }
        }

        if ((this.cachedSummary || this.qaHistory.length > 0) && this.cachedTranscript) {
            md += `\n---\n`;
        }

        if (this.cachedTranscript) {
            md += `\n## Transcript\n\n`;
            md += TranscriptFetcher.toTimedText(this.cachedTranscript);
            md += '\n';
        }

        return md;
    }

    async downloadFile(filename, content) {
        const file = new File([content], filename, { type: 'text/markdown;charset=utf-8' });

        // iOS Safari: blob download doesn't work in extensions, use Web Share API
        if (navigator.share && isMobileYouTube()) {
            try {
                await navigator.share({ files: [file] });
                return;
            } catch (e) {
                if (e.name === 'AbortError') return; // user cancelled
                // Fall through to blob download
            }
        }

        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    async exportToMarkdown(event) {
        if (!this.cachedSummary && !this.cachedTranscript && this.qaHistory.length === 0) {
            this.showToast(chrome.i18n.getMessage('nothingToExport'));
            return;
        }

        const markdown = this.buildMarkdownExport();
        const { title } = this.getVideoMetadata();
        const filename = this.sanitizeFilename(title) + '.md';

        if (event.shiftKey) {
            navigator.clipboard.writeText(markdown).then(() => {
                this.showToast(chrome.i18n.getMessage('markdownCopied'));
            });
        } else {
            await this.downloadFile(filename, markdown);
            this.showToast(chrome.i18n.getMessage('markdownExported'));
        }
    }
}

// Start the UI
new YouTubeSummarizerUI();
