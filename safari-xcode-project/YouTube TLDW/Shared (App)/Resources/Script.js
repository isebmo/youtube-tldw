// ----- i18n ----------------------------------------------------------------
const I18N_DICT = {
    en: {
        "home.title": "Summarize a YouTube video",
        "home.sub": "Paste a link or share a video from the YouTube app.",
        "home.summarize": "Summarize",
        "loading.transcript": "Fetching transcript…",
        "loading.summarizing": "Generating summary with {service}…",
        "history.title": "History",
        "history.clearAll": "Clear all",
        "history.empty": "No summaries yet.",
        "history.confirmClear": "Clear all history?",
        "history.open": "Open",
        "history.copy": "Copy",
        "history.share": "Share",
        "history.delete": "Delete",
        "history.defaultTitle": "Video",
        "settings.title": "Settings",
        "settings.language": "Language",
        "settings.languageAuto": "Automatic (system)",
        "settings.aiService": "AI service",
        "settings.serviceApple": "Apple Intelligence (on device)",
        "settings.appleHint": "Runs on your device — no API key needed.",
        "settings.appleUnavailable": "not available on this device",
        "settings.apiKey": "API key",
        "settings.geminiModel": "Gemini model",
        "settings.geminiHint": "Leave empty to use the default (gemini-3.5-flash-lite). See ai.google.dev/gemini-api/docs/models for available IDs.",
        "settings.openrouterModel": "OpenRouter model",
        "settings.openrouterHint": "Leave empty to use the default. See openrouter.ai/models for available IDs.",
        "settings.customInstructions": "Custom instructions (optional)",
        "settings.customInstructionsPlaceholder": "E.g. Reply in English, add a “key points” section…",
        "settings.save": "Save",
        "settings.saved": "Saved.",
        "settings.upgradeBtn": "Upgrade to Premium",
        "settings.restoreBtn": "Restore purchase",
        "settings.apiKeyMissing": "Set your API key in Settings.",
        "trial.premium": "Premium · unlimited access",
        "trial.active": "Free trial · {days} day{plural} left",
        "trial.expired": "Trial expired · Premium required",
        "trial.upgradePriced": "Upgrade to Premium · {price}",
        "paywall.expiredTitle": "Free trial ended",
        "paywall.expiredSub": "To keep summarizing videos and asking questions, unlock Recapito Premium.",
        "paywall.upgradeTitle": "Upgrade to Premium",
        "paywall.upgradeSub": "Unlimited summaries, one-time purchase.",
        "paywall.buy": "Buy Premium",
        "paywall.buyPriced": "Buy Premium · {price}",
        "paywall.restore": "Restore purchases",
        "paywall.purchasing": "Purchasing…",
        "toast.premiumActivated": "Premium activated. Thank you!",
        "toast.purchaseCanceled": "Purchase canceled.",
        "toast.purchaseUnavailable": "Purchase unavailable: the App Store did not return the product. Try again later.",
        "toast.purchasePending": "Purchase pending approval.",
        "toast.purchaseFailed": "Purchase failed. Please try again.",
        "toast.purchaseRestored": "Purchase restored.",
        "toast.noPurchase": "No purchase found.",
        "toast.summaryCopied": "Summary copied.",
        "toast.transcriptCopied": "Transcript copied.",
        "toast.transcriptReady": "Transcript ready: press again to copy it.",
        "toast.historyFull": "Storage full: this answer won't be kept in the history.",
        "result.copy": "Copy",
        "result.copyTranscript": "Copy transcript",
        "copy.source": "Source: {url}",
        "result.share": "Share",
        "result.viewYT": "View on YouTube",
        "result.ask": "Ask a question",
        "qa.title": "Questions",
        "qa.placeholder": "Your question…",
        "qa.send": "Send",
        "qa.thinking": "Looking for the answer…",
        "about.versionPrefix": "Recapito — version",
        "about.sharedKey": "The Safari extension uses the same API key.",
        "tab.home": "Home",
        "tab.history": "History",
        "tab.settings": "Settings",
        "error.prefix": "Error: {msg}",
        "error.apiKeyMissing": "API key missing. Go to Settings.",
        "error.unsupportedService": "Unsupported AI service: {service}",
        "error.noSummary": "{service} returned no summary.",
        "error.noAnswer": "{service} returned no answer.",
        "error.invalidYTLink": "Invalid YouTube link.",
        "error.cantLoadYT": "Could not load the YouTube page.",
        "error.cantFindKey": "Could not find the InnerTube key.",
        "error.innertubeStatus": "InnerTube API returned {status}",
        "error.noCaptions": "This video has no captions.",
        "error.rateLimited": "YouTube is temporarily limiting requests from your network (HTTP 429). Wait a few minutes or switch networks, then try again.",
        "error.videoUnavailable": "Video unavailable."
    },
    fr: {
        "home.title": "Résumer une vidéo YouTube",
        "home.sub": "Colle un lien ou partage une vidéo depuis l'app YouTube.",
        "home.summarize": "Résumer",
        "loading.transcript": "Récupération du transcript…",
        "loading.summarizing": "Génération du résumé avec {service}…",
        "history.title": "Historique",
        "history.clearAll": "Tout effacer",
        "history.empty": "Aucun résumé pour l'instant.",
        "history.confirmClear": "Effacer tout l'historique ?",
        "history.open": "Ouvrir",
        "history.copy": "Copier",
        "history.share": "Partager",
        "history.delete": "Supprimer",
        "history.defaultTitle": "Vidéo",
        "settings.title": "Réglages",
        "settings.language": "Langue",
        "settings.languageAuto": "Automatique (système)",
        "settings.aiService": "Service d'IA",
        "settings.serviceApple": "Apple Intelligence (sur l'appareil)",
        "settings.appleHint": "Fonctionne sur votre appareil — aucune clé API requise.",
        "settings.appleUnavailable": "indisponible sur cet appareil",
        "settings.apiKey": "Clé API",
        "settings.geminiModel": "Modèle Gemini",
        "settings.geminiHint": "Laisse vide pour utiliser le modèle par défaut (gemini-3.5-flash-lite). Voir ai.google.dev/gemini-api/docs/models pour les identifiants disponibles.",
        "settings.openrouterModel": "Modèle OpenRouter",
        "settings.openrouterHint": "Laisse vide pour utiliser le modèle par défaut. Voir openrouter.ai/models pour les identifiants disponibles.",
        "settings.customInstructions": "Instructions personnalisées (optionnel)",
        "settings.customInstructionsPlaceholder": "Ex. Réponds en français, ajoute une section « points clés »…",
        "settings.save": "Enregistrer",
        "settings.saved": "Enregistré.",
        "settings.upgradeBtn": "Passer à Premium",
        "settings.restoreBtn": "Restaurer l'achat",
        "settings.apiKeyMissing": "Configure ta clé API dans Réglages.",
        "trial.premium": "Premium · accès illimité",
        "trial.active": "Essai gratuit · {days} jour{plural} restant{plural}",
        "trial.expired": "Essai expiré · Premium requis",
        "trial.upgradePriced": "Passer à Premium · {price}",
        "paywall.expiredTitle": "Essai gratuit terminé",
        "paywall.expiredSub": "Pour continuer à résumer des vidéos et à poser des questions, débloque Recapito Premium.",
        "paywall.upgradeTitle": "Passer à Premium",
        "paywall.upgradeSub": "Résumés illimités, achat unique.",
        "paywall.buy": "Acheter Premium",
        "paywall.buyPriced": "Acheter Premium · {price}",
        "paywall.restore": "Restaurer les achats",
        "paywall.purchasing": "Achat en cours…",
        "toast.premiumActivated": "Premium activé. Merci !",
        "toast.purchaseCanceled": "Achat annulé.",
        "toast.purchaseUnavailable": "Achat indisponible : l'App Store n'a pas renvoyé le produit. Réessaie plus tard.",
        "toast.purchasePending": "Achat en attente d'approbation.",
        "toast.purchaseFailed": "L'achat a échoué. Réessaie.",
        "toast.purchaseRestored": "Achat restauré.",
        "toast.noPurchase": "Aucun achat trouvé.",
        "toast.summaryCopied": "Résumé copié.",
        "toast.transcriptCopied": "Transcription copiée.",
        "toast.transcriptReady": "Transcription prête : appuie de nouveau pour la copier.",
        "toast.historyFull": "Mémoire pleine : cette réponse ne sera pas gardée dans l'historique.",
        "result.copy": "Copier",
        "result.copyTranscript": "Copier la transcription",
        "copy.source": "Source : {url}",
        "result.share": "Partager",
        "result.viewYT": "Voir sur YouTube",
        "result.ask": "Poser une question",
        "qa.title": "Questions",
        "qa.placeholder": "Ta question…",
        "qa.send": "Envoyer",
        "qa.thinking": "Recherche de la réponse…",
        "about.versionPrefix": "Recapito — version",
        "about.sharedKey": "L'extension Safari utilise la même clé API.",
        "tab.home": "Accueil",
        "tab.history": "Historique",
        "tab.settings": "Réglages",
        "error.prefix": "Erreur : {msg}",
        "error.apiKeyMissing": "Clé API manquante. Va dans Réglages.",
        "error.unsupportedService": "Service d'IA non pris en charge : {service}",
        "error.noSummary": "Aucun résumé renvoyé par {service}.",
        "error.noAnswer": "Aucune réponse renvoyée par {service}.",
        "error.invalidYTLink": "Lien YouTube invalide.",
        "error.cantLoadYT": "Impossible de charger la page YouTube.",
        "error.cantFindKey": "Impossible de trouver la clé InnerTube.",
        "error.innertubeStatus": "L'API InnerTube a renvoyé {status}",
        "error.noCaptions": "Cette vidéo n'a pas de sous-titres.",
        "error.rateLimited": "YouTube limite temporairement les requêtes depuis votre réseau (HTTP 429). Patientez quelques minutes ou changez de réseau, puis réessayez.",
        "error.videoUnavailable": "Vidéo indisponible."
    }
};

const I18N = {
    locale: 'en',
    resolveLocale(stored) {
        if (stored && stored !== 'auto' && I18N_DICT[stored]) return stored;
        const sys = (navigator.language || 'en').slice(0, 2).toLowerCase();
        return I18N_DICT[sys] ? sys : 'en';
    },
    setLocale(stored) {
        this.locale = this.resolveLocale(stored);
        document.documentElement.lang = this.locale;
    },
    t(key, vars) {
        const dict = I18N_DICT[this.locale] || I18N_DICT.en;
        let str = dict[key] || I18N_DICT.en[key] || key;
        if (vars) {
            for (const k in vars) {
                // Function replacement: keeps '$&'-style patterns in values literal.
                str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), () => vars[k]);
            }
        }
        return str;
    },
    hydrate(root) {
        (root || document).querySelectorAll('[data-i18n]').forEach(el => {
            el.textContent = this.t(el.dataset.i18n);
        });
        (root || document).querySelectorAll('[data-i18n-attr-placeholder]').forEach(el => {
            el.placeholder = this.t(el.dataset.i18nAttrPlaceholder);
        });
    }
};

const t = (key, vars) => I18N.t(key, vars);

// ----- IAP / Trial bridges -------------------------------------------------
const Entitlement = {
    cache: null,
    async refresh() {
        try {
            this.cache = await window.webkit.messageHandlers.refreshEntitlement.postMessage({});
        } catch (e) {
            this.cache = { premium: true, trialDaysRemaining: 0, trialActive: false };
        }
        return this.cache;
    },
    async get() { return this.cache || await this.refresh(); },
    canSummarize(ent) { return !!(ent && (ent.premium || ent.trialActive)); }
};

function purchaseFailureToast(res) {
    const key = {
        unavailable: 'toast.purchaseUnavailable',
        pending: 'toast.purchasePending',
        failed: 'toast.purchaseFailed'
    }[res && res.status] || 'toast.purchaseCanceled';
    return t(key);
}

async function purchasePremium() {
    try { return await window.webkit.messageHandlers.purchasePremium.postMessage({}); }
    catch (e) { return { success: false }; }
}
async function restorePurchases() {
    try { return await window.webkit.messageHandlers.restorePurchases.postMessage({}); }
    catch (e) { return { success: false }; }
}

async function nativeFetch(url, options = {}) {
    const reply = await window.webkit.messageHandlers.nativeFetch.postMessage({
        url,
        method: options.method || 'GET',
        headers: options.headers || {},
        body: options.body || null
    });
    return {
        ok: reply.status >= 200 && reply.status < 300,
        status: reply.status,
        text: () => Promise.resolve(reply.body),
        json: () => {
            try { return Promise.resolve(JSON.parse(reply.body)); }
            catch (e) { return Promise.reject(new Error('Invalid JSON: ' + reply.body.slice(0, 200))); }
        },
        headers: reply.headers
    };
}

function videoUrl(entry) {
    return entry.videoId ? `https://www.youtube.com/watch?v=${entry.videoId}` : entry.url || '';
}

// What gets copied always says which video it comes from.
function withSource(entry, text) {
    const url = videoUrl(entry);
    const header = [
        [entry.title, entry.author].filter(Boolean).join(' — '),
        url && t('copy.source', { url })
    ].filter(Boolean).join('\n');
    return header ? `${header}\n\n${text}` : text;
}

function shareText(entry) {
    const title = entry.title ? `${entry.title}\n\n` : '';
    return `${title}${entry.summary || ''}`.trim();
}

async function shareSummary(entry, button) {
    if (!entry || !entry.summary) return;
    const r = button ? button.getBoundingClientRect() : null;
    const payload = {
        text: shareText(entry),
        url: entry.url || '',
        rect: r ? { x: r.left, y: r.top, width: r.width, height: r.height } : null
    };
    try {
        await window.webkit.messageHandlers.shareSummary.postMessage(payload);
    } catch (e) {
        // Fallback outside the native app (e.g. plain browser preview).
        if (navigator.share) {
            try { await navigator.share({ title: entry.title || '', text: payload.text, url: payload.url || undefined }); } catch (_) {}
        }
    }
}

function openExternal(url) {
    try { window.webkit.messageHandlers.openExternal.postMessage(url); }
    catch (e) { window.open(url, '_blank'); }
}

const KEY_SERVICES = ['gemini', 'openai', 'openrouter'];

const Settings = {
    KEY: 'tldw.settings',
    // `apiKeys` holds one key per AI service; `apiKey` is the selected
    // service's, derived on load/save.
    defaults: { aiService: 'gemini', apiKeys: {}, userPrompt: '', openrouterModel: '', geminiModel: '', locale: 'auto' },
    cache: null,
    load() {
        if (this.cache) return this.cache;
        const native = (typeof window !== 'undefined') ? window.__INITIAL_SETTINGS__ : null;
        let s;
        if (native && Object.keys(native).length > 0) {
            s = Object.assign({}, this.defaults, native);
        } else {
            try { s = Object.assign({}, this.defaults, JSON.parse(localStorage.getItem(this.KEY) || '{}')); }
            catch (e) { s = { ...this.defaults }; }
        }
        s.apiKeys = Object.assign({}, s.apiKeys || {});
        // Legacy single key (browser preview / pre-Keychain storage).
        if (s.apiKey && !Object.keys(s.apiKeys).length && KEY_SERVICES.includes(s.aiService)) {
            s.apiKeys[s.aiService] = s.apiKey;
        }
        this.cache = this._derive(s);
        return this.cache;
    },
    _derive(s) {
        s.apiKey = s.apiKeys[s.aiService] || '';
        return s;
    },
    _persistLocal(s) {
        // Keys stay in the Keychain, not in the WebView's storage.
        const { apiKey, apiKeys, ...rest } = s;
        localStorage.setItem(this.KEY, JSON.stringify(rest));
    },
    // `values.apiKeys` carries only the keys the user edited: they go to the
    // iCloud-synced Keychain, so saving another setting never writes back a
    // stale (or not-yet-synced, empty) key over the one on the other devices.
    save(values) {
        const current = this.load();
        const edited = values.apiKeys || null;
        const merged = Object.assign({}, current, values);
        merged.apiKeys = Object.assign({}, current.apiKeys, edited || {});
        this.cache = this._derive(merged);
        this._persistLocal(merged);
        const { apiKey, apiKeys, ...payload } = merged;
        if (edited && Object.keys(edited).length) payload.apiKeys = edited;
        try { window.webkit.messageHandlers.saveSettings.postMessage(payload); } catch (e) {}
        return this.cache;
    },
    // Called by the native side when the app comes back to the foreground:
    // picks up keys that reached this device through iCloud Keychain.
    applyKeychainKeys(keys) {
        const s = this.load();
        const form = document.getElementById('settings-form');
        for (const service of KEY_SERVICES) {
            const key = keys && keys[service];
            if (!key || key === s.apiKeys[service]) continue;
            const previous = s.apiKeys[service] || '';
            s.apiKeys[service] = key;
            if (typeof App !== 'undefined') App.onKeychainKeyArrived(service, previous, key);
        }
        this._derive(s);
    }
};
window.__tldwApplyKeychainKeys = (keys) => Settings.applyKeychainKeys(keys);

// The App Group holds the settings shared with the Safari extension (service,
// models, custom prompt). The app's own saves go there synchronously, so a
// differing value there was set in Safari: adopt it.
const SHARED_SETTING_KEYS = ['aiService', 'userPrompt', 'geminiModel', 'openrouterModel'];
Settings.applyShared = function (shared) {
    if (!shared) return;
    const s = this.load();
    let changed = false;
    for (const key of SHARED_SETTING_KEYS) {
        if (typeof shared[key] !== 'string' || shared[key] === s[key]) continue;
        s[key] = shared[key];
        changed = true;
    }
    if (!changed) return;
    this._derive(s);
    this._persistLocal(s);
    if (typeof App !== 'undefined') App.loadSettingsForm();
};
window.__tldwApplySharedSettings = (shared) => Settings.applyShared(shared);

// Questions are only ever added, on any device: keep them all, once. Same rule
// as mergedQuestions in SharedStore.swift.
function mergeQA(a, b) {
    const all = new Map();
    for (const qa of [...(a || []), ...(b || [])]) {
        const key = JSON.stringify([qa.question, qa.answer]);
        if (!all.has(key)) all.set(key, { question: qa.question, answer: qa.answer, at: qa.at || 0 });
    }
    return [...all.values()].sort((x, y) => x.at - y.at);
}

// Completes an entry with what another copy of it knows. Returns true if it
// learned something.
function absorb(entry, other) {
    let learned = false;
    if (!entry.transcript && other.transcript) {
        entry.transcript = other.transcript;
        learned = true;
    }
    const qa = mergeQA(entry.qa, other.qa);
    if (qa.length > (entry.qa || []).length) {
        entry.qa = qa;
        learned = true;
    }
    return learned;
}

// Every local change is mirrored to CloudKit by the native side (which queues
// it while offline); changes made on the other devices come back through
// window.__tldwApplyCloudHistory.
const CloudHistory = {
    SEEDED_KEY: 'tldw.history.cloudSeeded',
    DETAILS_SEEDED_KEY: 'tldw.history.detailsSeeded',
    send(saves, deletes) {
        if (!saves.length && !deletes.length) return;
        try { window.webkit.messageHandlers.historyChanged.postMessage({ saves, deletes }); } catch (e) {}
    },
    // Transcripts and questions of summaries that are already synced.
    sendDetails(entries) {
        const details = entries.filter(e => e.transcript || e.qa?.length)
            .map(({ id, transcript, qa }) => ({ id, ...(transcript && { transcript }), ...(qa && { qa }) }));
        if (!details.length) return;
        try { window.webkit.messageHandlers.historyChanged.postMessage({ details }); } catch (e) {}
    },
    // The transcript kept by the native side, on this device or in iCloud.
    async transcript(id) {
        try { return await window.webkit.messageHandlers.loadTranscript.postMessage(id) || ''; }
        catch (e) { return ''; }
    },
    // The Safari extension reads the history from the App Group: keep a copy
    // there (the native side shares transcripts and questions separately).
    mirror() {
        const light = History.list().map(({ transcript, qa, ...e }) => e);
        try { window.webkit.messageHandlers.historyMirror.postMessage(light); } catch (e) {}
    },
    // First launch with sync: upload the history built before it existed.
    seedOnce() {
        if (!localStorage.getItem(this.SEEDED_KEY)) {
            this.send(History.list(), []);
            localStorage.setItem(this.SEEDED_KEY, '1');
        }
        // Same for transcripts and questions, which weren't synced at first.
        if (!localStorage.getItem(this.DETAILS_SEEDED_KEY)) {
            this.sendDetails(History.list());
            // Storage full: sent again next time, the native side skips known ones.
            try { localStorage.setItem(this.DETAILS_SEEDED_KEY, '1'); } catch (e) {}
        }
    }
};

const History = {
    KEY: 'tldw.history',
    MAX: 200,
    list() {
        try { return JSON.parse(localStorage.getItem(this.KEY) || '[]'); }
        catch (e) { return []; }
    },
    // Newest first, one entry per video (a summary wins over questions asked
    // without one), capped. Returns the ids dropped, and the entries that took
    // over the transcript or the questions of a dropped one.
    _store(all) {
        const newest = (a, b) => (b.createdAt || 0) - (a.createdAt || 0);
        const byVideo = new Map();
        const dropped = [];
        const enriched = new Set();
        const unique = [];
        for (const e of all.sort((a, b) => !!b.summary - !!a.summary || newest(a, b))) {
            const winner = e.videoId && byVideo.get(e.videoId);
            if (winner) {
                if (absorb(winner, e)) enriched.add(winner);
                dropped.push(e.id);
                continue;
            }
            if (e.videoId) byVideo.set(e.videoId, e);
            unique.push(e);
        }
        unique.sort(newest);
        const kept = unique.slice(0, this.MAX);
        dropped.push(...unique.slice(this.MAX).map(e => e.id));
        this._write(kept);
        return { dropped, enriched: kept.filter(e => enriched.has(e)) };
    },
    // The WebView gives us about 5 MB. When it is full, let go of the oldest
    // transcripts (the native side has them too) rather than lose a summary.
    _write(entries) {
        const all = entries.slice();
        for (let i = all.length - 1; ; i--) {
            try {
                localStorage.setItem(this.KEY, JSON.stringify(all));
                return;
            } catch (e) {
                while (i >= 0 && !all[i].transcript) i--;
                if (i < 0) throw e;
                const { transcript, ...light } = all[i];
                all[i] = light;
            }
        }
    },
    // The entry may have been replaced by a newer summary of the same video.
    find({ id, videoId }, all = this.list()) {
        return all.find(e => e.id === id) || all.find(e => videoId && e.videoId === videoId);
    },
    // Changes the transcript or the questions. Returns the entry, if it exists.
    update(target, change) {
        const all = this.list();
        const entry = this.find(target, all);
        if (!entry) return null;
        change(entry);
        this._write(all);
        return entry;
    },
    add(entry) {
        const { dropped } = this._store([entry, ...this.list().filter(e => e.id !== entry.id)]);
        CloudHistory.send([entry], dropped);
        CloudHistory.mirror();
    },
    remove(id) {
        localStorage.setItem(this.KEY, JSON.stringify(this.list().filter(e => e.id !== id)));
        CloudHistory.send([], [id]);
        CloudHistory.mirror();
    },
    clear() {
        const ids = this.list().map(e => e.id);
        localStorage.removeItem(this.KEY);
        CloudHistory.send([], ids);
        CloudHistory.mirror();
    },
    // Summaries made in the Safari extension, and questions asked there about
    // existing ones. Returns true once stored, so the native side knows it can
    // drop them.
    importFromExtension(entries) {
        const local = this.list();
        const known = new Set(local.map(e => e.id));
        const valid = (entries || []).filter(e => e && e.id);
        if (!valid.length) return true;
        const isNew = (e) => !e.detailsOnly && !known.has(e.id);
        const fresh = valid.filter(e => isNew(e) && (e.summary || e.qa?.length));
        if (fresh.length) {
            const { dropped, enriched } = this._store([...fresh, ...local]);
            CloudHistory.send(fresh.filter(e => !dropped.includes(e.id)), dropped);
            CloudHistory.sendDetails(enriched);
        }
        for (const details of valid.filter(e => !isNew(e))) {
            const entry = this.update(details, e => absorb(e, details));
            if (entry) CloudHistory.sendDetails([entry]);
        }
        CloudHistory.mirror();
        if (typeof App !== 'undefined') App.refreshHistory();
        return true;
    },
    get(id) { return this.list().find(e => e.id === id); },
    // Merges changes made on another device.
    applyRemote(changes) {
        const deletions = new Set((changes && changes.deletions) || []);
        const local = this.list();
        const byId = new Map(local.filter(e => !deletions.has(e.id)).map(e => [e.id, e]));
        for (const u of (changes && changes.upserts) || []) {
            if (!u || !u.id) continue;
            const known = byId.get(u.id);
            const entry = { ...known, ...u };
            if (known) absorb(entry, known);
            byId.set(u.id, entry);
        }
        const all = [...byId.values()];
        const inherited = [];
        // Summarized again on another device: it deleted the entry it replaced.
        for (const old of local.filter(e => e.videoId && deletions.has(e.id))) {
            const newer = all.find(e => e.videoId === old.videoId);
            if (newer && absorb(newer, old)) inherited.push(newer);
        }
        const { dropped, enriched } = this._store(all);
        // Two devices summarized the same video: converge on the newest.
        CloudHistory.send([], dropped);
        CloudHistory.sendDetails([...new Set([...inherited.filter(e => !dropped.includes(e.id)), ...enriched])]);
        CloudHistory.mirror();
        if (typeof App !== 'undefined') App.refreshHistory();
    }
};
window.__tldwApplyCloudHistory = (changes) => History.applyRemote(changes);
window.__tldwImportExtensionHistory = (entries) => History.importFromExtension(entries);

class TranscriptFetcher {
    static INNERTUBE_API_URL = 'https://www.youtube.com/youtubei/v1/player';
    static INNERTUBE_CONTEXT = { client: { clientName: 'ANDROID', clientVersion: '20.10.38' } };

    static extractVideoId(url) {
        try {
            const u = new URL(url);
            if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('/')[0];
            const v = u.searchParams.get('v');
            if (v) return v;
            const m = u.pathname.match(/\/(shorts|embed|live)\/([^/?#]+)/);
            if (m) return m[2];
        } catch (e) {}
        throw new Error(t('error.invalidYTLink'));
    }

    static async _fetchInnertubeApiKey(html) {
        const m = html.match(/"INNERTUBE_API_KEY":\s*"([a-zA-Z0-9_-]+)"/);
        if (m && m[1]) return m[1];
        throw new Error(t('error.cantFindKey'));
    }

    static async _fetchInnertubeData(videoId, apiKey) {
        const res = await nativeFetch(`${this.INNERTUBE_API_URL}?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ context: this.INNERTUBE_CONTEXT, videoId })
        });
        if (!res.ok) throw new Error(t('error.innertubeStatus', { status: res.status }));
        return res.json();
    }

    static decodeHtmlEntities(text) {
        const ta = document.createElement('textarea');
        ta.innerHTML = text;
        return ta.value;
    }

    static formatTimestamp(seconds) {
        const t = Math.floor(parseFloat(seconds));
        const h = Math.floor(t / 3600);
        const m = Math.floor((t % 3600) / 60);
        const s = t % 60;
        if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        return `${m}:${String(s).padStart(2, '0')}`;
    }

    static toPlainText(segments) { return segments.map(s => s.text).join(' '); }

    // How a transcript is kept: one "[1:02] text" line per caption. The ones
    // kept before that are plain text, without timestamps.
    static toTimedText(segments) {
        return segments.map(s => (s.timestamp ? `[${s.timestamp}] ` : '') + s.text.replace(/\s+/g, ' ').trim()).join('\n');
    }

    static fromTimedText(text) {
        const lines = text.split('\n').map(line => line.match(/^\[((?:\d+:)?\d+:\d\d)\] ?(.*)$/));
        if (!lines.every(Boolean)) return [{ text, start: 0, timestamp: '' }];
        return lines.map(([, timestamp, text]) => ({ text, start: this.parseTimestamp(timestamp), timestamp }));
    }

    // The text alone, for the AI and for copying.
    static plain(transcript) { return this.toPlainText(this.fromTimedText(transcript)); }

    // Timestamps in the transcript panel are display strings ("1:02:03").
    static parseTimestamp(ts) {
        return String(ts || '0').split(':').reduce((acc, part) => acc * 60 + (Number(part) || 0), 0);
    }

    // Protobuf the "Show transcript" panel sends: { 149: { 1: videoId, 3: 1 } }.
    static transcriptPanelParams(videoId) {
        const bytes = [0xaa, 0x09, videoId.length + 4, 0x0a, videoId.length,
            ...Array.from(videoId, c => c.charCodeAt(0)), 0x18, 0x01];
        return btoa(String.fromCharCode(...bytes));
    }

    // Spoken language of the video, null when unknown: default audio track
    // ("fr-FR.4"), else the track translations are made from, else the
    // auto-generated (ASR) track. ASR labels can be wrong on dubbed videos,
    // hence last.
    static originalLanguage(tracklist) {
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
    static async fetchCaptionTrack(data, originalLang) {
        const status = data.playabilityStatus?.status;
        if (status && status !== 'OK') {
            throw new Error(data.playabilityStatus?.reason || t('error.videoUnavailable'));
        }

        const captions = data.captions?.playerCaptionsTracklistRenderer?.captionTracks;
        if (!captions || captions.length === 0) throw new Error(t('error.noCaptions'));

        // Prefer the video's original language, then the app language, then
        // English; within a language, human captions over auto-generated ones.
        const baseLang = (code) => (code || '').split('-')[0].toLowerCase();
        const pickTrack = (lang) => lang && (
            captions.find(c => baseLang(c.languageCode) === lang && c.kind !== 'asr') ||
            captions.find(c => baseLang(c.languageCode) === lang));
        const track = pickTrack(originalLang) || pickTrack(I18N.locale) || pickTrack('en') || captions[0];
        const transcriptUrl = track.baseUrl.replace('&fmt=srv3', '');
        const xmlRes = await nativeFetch(transcriptUrl);
        if (!xmlRes.ok) throw new Error(`Caption track: HTTP ${xmlRes.status}`);
        const xmlText = await xmlRes.text();

        const parser = new DOMParser();
        const xml = parser.parseFromString(xmlText, 'text/xml');
        const nodes = xml.getElementsByTagName('text');
        const segments = [];
        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            const start = parseFloat(n.getAttribute('start') || '0');
            segments.push({
                text: this.decodeHtmlEntities(n.textContent),
                start,
                timestamp: this.formatTimestamp(start)
            });
        }
        if (segments.length === 0) throw new Error('Caption track: empty response');
        return segments;
    }

    // Primary source: the transcript panel YouTube shows under the description
    // (/youtubei/v1/get_panel). `hl` picks the language: with the original one
    // we get the creator's own captions (or the ASR track), not a translation.
    // Still answers when /api/timedtext is rate limited (HTTP 429).
    static async fetchTranscriptPanel(videoId, pageHtml, originalLang) {
        const clientVersion = pageHtml.match(/"INNERTUBE_CLIENT_VERSION":\s*"([^"]+)"/)?.[1] || '2.20261125.00.00';
        const res = await nativeFetch('https://www.youtube.com/youtubei/v1/get_panel?prettyPrint=false', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                context: { client: { clientName: 'WEB', clientVersion, hl: originalLang || I18N.locale } },
                panelId: 'PAmodern_transcript_view',
                params: this.transcriptPanelParams(videoId)
            })
        });
        if (!res.ok) throw new Error(`Transcript panel: HTTP ${res.status}`);
        const data = await res.json();

        const segments = [];
        const walk = (node) => {
            if (!node || typeof node !== 'object') return;
            const seg = node.transcriptSegmentViewModel;
            if (seg) {
                const start = this.parseTimestamp(seg.timestamp);
                segments.push({ text: seg.simpleText || '', start, timestamp: this.formatTimestamp(start) });
                return;
            }
            for (const value of Object.values(node)) walk(value);
        };
        walk(data.content);
        if (segments.length === 0) throw new Error(t('error.noCaptions'));
        return segments;
    }

    static async getTranscript(videoUrl) {
        const videoId = this.extractVideoId(videoUrl);

        const pageRes = await nativeFetch(`https://www.youtube.com/watch?v=${videoId}`);
        if (!pageRes.ok) throw new Error(t('error.cantLoadYT'));
        const pageHtml = await pageRes.text();

        // Player data gives title/author, the original language and the caption tracks.
        let data = null, playerError = null;
        try {
            data = await this._fetchInnertubeData(videoId, await this._fetchInnertubeApiKey(pageHtml));
        } catch (e) {
            playerError = e;
        }
        const originalLang = this.originalLanguage(data?.captions?.playerCaptionsTracklistRenderer);

        let segments;
        try {
            segments = await this.fetchTranscriptPanel(videoId, pageHtml, originalLang);
        } catch (panelError) {
            try {
                if (!data) throw playerError;
                segments = await this.fetchCaptionTrack(data, originalLang);
            } catch (error) {
                console.error('Error fetching transcript:', panelError, error);
                if (/HTTP 429/.test(error.message)) throw new Error(t('error.rateLimited'));
                throw error;
            }
        }

        const meta = (name) => {
            const m = pageHtml.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`));
            return m ? this.decodeHtmlEntities(m[1]) : '';
        };
        const title = data?.videoDetails?.title || meta('og:title') || meta('title') || `Video ${videoId}`;
        const author = data?.videoDetails?.author || '';
        return { videoId, title, author, segments };
    }
}

// The transcript comes in the video's original language; the summary is
// written in the app's language whatever the video's.
function summaryLanguageDirective(lang) {
    const code = (lang || 'en').split('-')[0];
    let name = code;
    try { name = new Intl.DisplayNames(['en'], { type: 'language' }).of(code) || code; } catch (e) {}
    return `Write the summary in ${name}, whatever the language of the transcript.`;
}

const FIXED_PROMPT = `Please summarize the transcription of the YouTube video. Be precise and structured; the summary should allow the reader to avoid watching the video while still understanding all the points and details discussed. Give me the summary without any other sentence, the summary must be formatted in markdown.

Transcript:
{{transcript}}`;

// On-device Apple Intelligence: summarization runs natively, no API key.
async function summarizeApple(transcript, settings) {
    const reply = await window.webkit.messageHandlers.aiSummarize.postMessage({
        transcript,
        userPrompt: settings.userPrompt || '',
        lang: settings.locale || ''
    });
    if (!reply || !reply.summary) throw new Error(t('error.noSummary', { service: 'Apple Intelligence' }));
    return { summary: reply.summary, model: reply.model || 'Apple Intelligence' };
}

async function summarize(transcript, settings) {
    if (settings.aiService === 'apple') return summarizeApple(transcript, settings);
    if (!settings.apiKey) throw new Error(t('error.apiKeyMissing'));
    let prompt = FIXED_PROMPT.replace('{{transcript}}', transcript);
    prompt += "\n\n" + summaryLanguageDirective(I18N.locale);
    if (settings.userPrompt) prompt += "\n\nAdditional instructions:\n" + settings.userPrompt;

    const { text, model } = await callAI([{ role: 'user', text: prompt }], settings);
    if (!text) throw new Error(t('error.noSummary', { service: serviceLabel(settings.aiService) }));
    return { summary: text, model };
}

const QA_PROMPT = `You are a helpful assistant answering questions about a YouTube video based on its transcript. Answer the user's question precisely, using only information from the transcript. If the answer is not in the transcript, say so. Answer in the language of the question. Format your answer in markdown.

Transcript:
{{transcript}}`;

// `qa` holds the previous questions and answers, oldest first.
async function askQuestion(transcript, question, qa, settings) {
    const turns = qa.slice(-10).map(({ question, answer }) => ({ question, answer }));
    let answer;
    if (settings.aiService === 'apple') {
        const reply = await window.webkit.messageHandlers.aiAsk.postMessage({
            transcript,
            question,
            qaHistory: turns,
            userPrompt: settings.userPrompt || '',
            lang: settings.locale || ''
        });
        answer = reply && reply.answer;
    } else {
        if (!settings.apiKey) throw new Error(t('error.apiKeyMissing'));
        let context = QA_PROMPT.replace('{{transcript}}', () => transcript);
        if (settings.userPrompt) context += "\n\nAdditional instructions:\n" + settings.userPrompt;
        const messages = turns.flatMap(turn => [
            { role: 'user', text: turn.question },
            { role: 'assistant', text: turn.answer }
        ]);
        messages.push({ role: 'user', text: question });
        messages[0].text = context + "\n\nQuestion: " + messages[0].text;
        answer = (await callAI(messages, settings)).text;
    }
    if (!answer) throw new Error(t('error.noAnswer', { service: serviceLabel(settings.aiService) }));
    return answer;
}

function serviceLabel(service) {
    return { openai: 'OpenAI', openrouter: 'OpenRouter', apple: 'Apple Intelligence' }[service] || 'Gemini';
}

// `messages`: [{ role: 'user' | 'assistant', text }]. Returns { text, model }.
async function callAI(messages, settings) {
    if (settings.aiService === 'gemini') return callGemini(settings.apiKey, messages, settings.geminiModel);
    if (settings.aiService === 'openai' || settings.aiService === 'openrouter') {
        return callOpenAICompatible(settings.aiService, settings.apiKey, messages, settings.openrouterModel);
    }
    throw new Error(t('error.unsupportedService', { service: settings.aiService }));
}

// The Gemini model is a setting so a renamed/retired model can be fixed without
// shipping a new build; empty means the default.
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

async function callGemini(apiKey, messages, geminiModel) {
    const model = (geminiModel || '').trim().replace(/^models\//, '') || DEFAULT_GEMINI_MODEL;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${apiKey}`;
    const res = await nativeFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }))
        })
    });
    if (!res.ok) {
        let msg = `Gemini ${res.status}`;
        try { const j = await res.json(); msg = j.error?.message || msg; } catch (e) {}
        throw new Error(msg);
    }
    const data = await res.json();
    return { text: data.candidates?.[0]?.content?.parts?.[0]?.text, model };
}

async function callOpenAICompatible(service, apiKey, messages, openrouterModel) {
    let url, model;
    if (service === 'openai') {
        url = 'https://api.openai.com/v1/chat/completions';
        model = 'gpt-5-mini';
    } else {
        url = 'https://openrouter.ai/api/v1/chat/completions';
        model = (openrouterModel || '').trim() || 'google/gemini-2.5-flash';
    }
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
    };
    if (service === 'openrouter') {
        headers['HTTP-Referer'] = 'https://github.com/sebastienmouret/firefox-ext-yt';
        headers['X-Title'] = 'Recapito';
    }
    const res = await nativeFetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model, messages: messages.map(m => ({ role: m.role, content: m.text })) })
    });
    if (!res.ok) {
        let msg = `${service} ${res.status}`;
        try { const j = await res.json(); msg = j.error?.message || msg; } catch (e) {}
        throw new Error(msg);
    }
    const data = await res.json();
    return { text: data.choices?.[0]?.message?.content, model };
}

function renderMarkdown(text) {
    if (!text) return '';
    let html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // Set code blocks aside: nothing in them is markdown.
    const code = [];
    html = html.replace(/^[ \t]*```[^\n]*\n([\s\S]*?)\n?[ \t]*```[ \t]*$/gm, (_, body) => `\n\n\u0000${code.push(body) - 1}\u0000\n\n`);
    html = html.replace(/^---$/gm, '<hr>');
    html = html.replace(/^#### (.+)$/gm, '<h5>$1</h5>');
    html = html.replace(/^### (.+)$/gm, '<h4>$1</h4>');
    html = html.replace(/^## (.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^# (.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^[ \t]+[\-\*] (.+)$/gm, '<uli2>$1</uli2>');
    html = html.replace(/^[\-\*] (.+)$/gm, '<uli>$1</uli>');
    html = html.replace(/^[ \t]+\d+\. (.+)$/gm, '<oli2>$1</oli2>');
    html = html.replace(/^\d+\. (.+)$/gm, '<oli>$1</oli>');
    html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    html = html.replace(/((?:<uli2>[\s\S]*?<\/uli2>\n?)+)/g, '<ul>$1</ul>');
    html = html.replace(/((?:<oli2>[\s\S]*?<\/oli2>\n?)+)/g, '<ol>$1</ol>');
    html = html.replace(/((?:<uli>[\s\S]*?<\/uli>\n?)+)/g, '<ul>$1</ul>');
    html = html.replace(/((?:<oli>[\s\S]*?<\/oli>\n?)+)/g, '<ol>$1</ol>');
    html = html.replace(/<(\/?)[uo]li2?>/g, '<$1li>');
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    html = html.replace(/\n\n/g, '</p><p>');
    html = '<p>' + html + '</p>';
    html = html.replace(/<p><\/p>/g, '');
    html = html.replace(/<p>\s*(<(?:h[2-5]|ul|ol|hr)[^>]*>)/g, '$1');
    html = html.replace(/(<\/(?:h[2-5]|ul|ol|hr)>)\s*<\/p>/g, '$1');
    // Line breaks matter inside a paragraph, not around the blocks.
    html = html.replace(/\s*(<\/?(?:h[2-5]|ul|ol|li|hr|p)>)\s*/g, '$1').replace(/\n/g, '<br>');
    return html.replace(/(?:<p>)?\u0000(\d+)\u0000(?:<\/p>)?/g, (_, i) => `<pre><code>${code[i]}</code></pre>`);
}

const App = {
    el(id) { return document.getElementById(id); },

    init() {
        I18N.setLocale(Settings.load().locale);
        I18N.hydrate();
        this.bindNav();
        this.bindHome();
        this.bindQuestions();
        this.bindSettings();
        this.bindHistory();
        this.bindUpgrade();
        this.loadSettingsForm();
        CloudHistory.seedOnce();
        CloudHistory.mirror();
        this.refreshHistoryList();

        window.handleDeepLink = (urlString) => this.handleDeepLink(urlString);

        // Hydrate entitlement and refresh the trial badge in Settings.
        Entitlement.refresh().then((ent) => this.renderTrialBadge(ent));
    },

    bindUpgrade() {
        const upgradeBtn = this.el('upgrade-btn');
        const restoreBtn = this.el('restore-btn');
        if (upgradeBtn) {
            upgradeBtn.addEventListener('click', async () => {
                upgradeBtn.disabled = true;
                upgradeBtn.textContent = t('paywall.purchasing');
                const res = await purchasePremium();
                Entitlement.cache = res;
                this.renderTrialBadge(res || {});
                upgradeBtn.disabled = false;
                if (res && res.premium) {
                    this.showToast(t('toast.premiumActivated'));
                } else if (res && res.success === false) {
                    this.showToast(purchaseFailureToast(res));
                }
            });
        }
        if (restoreBtn) {
            restoreBtn.addEventListener('click', async () => {
                const res = await restorePurchases();
                Entitlement.cache = res;
                this.renderTrialBadge(res || {});
                this.showToast(res && res.premium ? t('toast.purchaseRestored') : t('toast.noPurchase'));
            });
        }
    },

    renderTrialBadge(ent) {
        const status = this.el('trial-status');
        const upgradeRow = this.el('upgrade-row');
        const upgradeBtn = this.el('upgrade-btn');
        if (!status) return;
        if (ent.premium) {
            status.textContent = t('trial.premium');
            status.className = "trial-status trial-premium";
            if (upgradeRow) upgradeRow.hidden = true;
        } else if (ent.trialActive) {
            const days = ent.trialDaysRemaining;
            status.textContent = t('trial.active', { days, plural: days > 1 ? 's' : '' });
            status.className = "trial-status trial-active";
            if (upgradeRow) upgradeRow.hidden = false;
        } else {
            status.textContent = t('trial.expired');
            status.className = "trial-status trial-expired";
            if (upgradeRow) upgradeRow.hidden = false;
        }
        if (upgradeBtn) {
            upgradeBtn.textContent = ent.price ? t('trial.upgradePriced', { price: ent.price }) : t('settings.upgradeBtn');
        }
    },

    showPaywall(ent) {
        this.currentEntry = null;
        this.el('result-area').hidden = false;
        this.el('result-meta').innerHTML = '';
        this.el('result-actions').innerHTML = '';
        this.el('qa-area').hidden = true;
        this.renderPaywall(this.el('result-body'), ent, () => { this.el('result-area').hidden = true; });
    },

    renderPaywall(container, ent, onUnlocked) {
        const expired = ent && !ent.premium && !ent.trialActive;
        const price = (ent && ent.price) || "";
        const buyLabel = price ? t('paywall.buyPriced', { price }) : t('paywall.buy');
        const html = `
            <div class="paywall">
                <div class="paywall-badge">${expired ? "⏱" : "✨"}</div>
                <h2 class="paywall-title">${expired ? t('paywall.expiredTitle') : t('paywall.upgradeTitle')}</h2>
                <p class="paywall-sub">${expired ? t('paywall.expiredSub') : t('paywall.upgradeSub')}</p>
                <button class="paywall-buy primary-btn">${buyLabel}</button>
                <button class="paywall-restore ghost-btn">${t('paywall.restore')}</button>
            </div>
        `;
        container.innerHTML = html;
        const btn = container.querySelector('.paywall-buy');
        btn.addEventListener('click', async () => {
            btn.disabled = true;
            btn.textContent = t('paywall.purchasing');
            const res = await purchasePremium();
            this.renderTrialBadge(res || {});
            if (res && res.premium) {
                Entitlement.cache = res;
                this.showToast(t('toast.premiumActivated'));
                onUnlocked();
            } else if (res && res.success === false) {
                this.showToast(purchaseFailureToast(res));
                btn.disabled = false;
                btn.textContent = buyLabel;
            }
        });
        container.querySelector('.paywall-restore').addEventListener('click', async () => {
            const res = await restorePurchases();
            this.renderTrialBadge(res || {});
            if (res && res.premium) {
                Entitlement.cache = res;
                this.showToast(t('toast.purchaseRestored'));
                onUnlocked();
            } else {
                this.showToast(t('toast.noPurchase'));
            }
        });
    },

    showToast(msg) {
        const t = this.el('toast');
        t.textContent = msg;
        t.classList.add('show');
        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
    },

    showView(name) {
        document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.dataset.view === name));
        document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
        if (name === 'history') this.refreshHistoryList();
    },

    bindNav() {
        document.querySelectorAll('.tab').forEach(btn => {
            btn.addEventListener('click', () => this.showView(btn.dataset.tab));
        });
    },

    bindHome() {
        this.el('url-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const url = this.el('url-input').value.trim();
            if (!url) return;
            this.summarizeFromUrl(url);
        });
    },

    async handleDeepLink(urlString) {
        let target = urlString;
        try {
            const u = new URL(urlString);
            const isUniversalLink = u.protocol === 'https:' && u.hostname === 'tldw.mouret.pro';
            if (u.protocol === 'tldw:' || isUniversalLink) {
                const inner = u.searchParams.get('url');
                if (inner) target = decodeURIComponent(inner);
            }
        } catch (e) {}
        this.el('url-input').value = target;
        this.showView('home');
        await this.summarizeFromUrl(target);
    },

    async summarizeFromUrl(url) {
        const ent = await Entitlement.get();
        if (!Entitlement.canSummarize(ent)) {
            this.showPaywall(ent);
            return;
        }
        const settings = Settings.load();
        if (settings.aiService !== 'apple' && !settings.apiKey) {
            this.showToast(t('settings.apiKeyMissing'));
            this.showView('settings');
            return;
        }

        this.hideError();
        this.el('result-area').hidden = true;
        const loadingEl = this.el('loading-area');
        const loadingText = this.el('loading-text');
        loadingEl.hidden = false;
        loadingText.textContent = t('loading.transcript');

        let entry = { id: 't_' + Date.now(), createdAt: Date.now(), url };

        try {
            const tr = await TranscriptFetcher.getTranscript(url);
            entry.videoId = tr.videoId;
            entry.title = tr.title;
            entry.author = tr.author;
            entry.transcript = TranscriptFetcher.toTimedText(tr.segments);

            loadingText.textContent = t('loading.summarizing', { service: serviceLabel(settings.aiService) });
            const r = await summarize(TranscriptFetcher.plain(entry.transcript), settings);
            entry.summary = r.summary;
            entry.model = r.model;

            History.add(entry);
            loadingEl.hidden = true;
            this.renderResult(entry);
        } catch (err) {
            loadingEl.hidden = true;
            this.showError(err.message || String(err));
        }
    },

    renderResult(entry) {
        if (!this.isOnScreen(entry)) this.el('qa-input').value = '';
        this.currentEntry = entry;
        this.el('result-area').hidden = false;

        this.el('result-meta').innerHTML = `
            <div class="video-title" title="${escapeAttr(entry.title)}">${escapeText(entry.title)}</div>
            ${entry.model ? `<span class="badge">${escapeText(entry.model)}</span>` : ''}
        `;

        this.el('result-actions').innerHTML = `
            <button class="icon-btn" id="copy-summary"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg>${t('result.copy')}</button>
            <button class="icon-btn" id="copy-transcript"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/></svg>${t('result.copyTranscript')}</button>
            <button class="icon-btn" id="share-summary"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>${t('result.share')}</button>
            <button class="icon-btn" id="open-yt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3h7v7"/><path d="M21 3l-9 9"/><path d="M21 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h5"/></svg>${t('result.viewYT')}</button>
            <button class="icon-btn" id="ask-video"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 12a8 8 0 01-8 8H4l2-3.5A8 8 0 1121 12z"/></svg>${t('result.ask')}</button>
        `;
        // Questions asked in Safari without a summary.
        this.el('copy-summary').hidden = this.el('share-summary').hidden = !entry.summary;
        this.el('copy-summary').addEventListener('click', () => this.copySummary(entry));
        this.el('copy-transcript').addEventListener('click', (ev) => this.copyTranscript(entry, ev.currentTarget));
        this.el('share-summary').addEventListener('click', (ev) => shareSummary(entry, ev.currentTarget));
        this.el('open-yt').addEventListener('click', () => openExternal(entry.url));
        this.el('ask-video').addEventListener('click', () => this.el('qa-input').focus());

        this.el('result-body').innerHTML = renderMarkdown(entry.summary);
        this.el('qa-area').hidden = false;
        this.renderThread();
        this.el('result-area').scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    // Missing for a summary made on another device. YouTube is the last resort:
    // it may refuse, and the video may be gone.
    async ensureTranscript(entry) {
        if (entry.transcript) return entry.transcript;
        const synced = await CloudHistory.transcript(entry.id);
        const transcript = synced || TranscriptFetcher.toTimedText((await TranscriptFetcher.getTranscript(videoUrl(entry))).segments);
        this.updateEntry(entry, e => { e.transcript = transcript; });
        return transcript;
    },

    copySummary(entry) {
        navigator.clipboard.writeText(withSource(entry, entry.summary)).then(() => this.showToast(t('toast.summaryCopied')));
    },

    async copyTranscript(entry, button) {
        button.disabled = true;
        if (!entry.transcript) this.showToast(t('loading.transcript'));
        try {
            const transcript = this.ensureTranscript(entry);
            // WebKit refuses a clipboard write that starts long after the click:
            // start it now and let it wait for the transcript.
            const blob = transcript.then(text => new Blob([withSource(entry, TranscriptFetcher.plain(text))], { type: 'text/plain' }));
            await Promise.all([transcript, navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])]);
            this.showToast(t('toast.transcriptCopied'));
        } catch (err) {
            // Something else was copied while we waited: WebKit won't replace it.
            const refused = err.name === 'NotAllowedError' && entry.transcript;
            this.showToast(refused ? t('toast.transcriptReady') : t('error.prefix', { msg: err.message || String(err) }));
        } finally {
            button.disabled = false;
        }
    },

    // ----- Questions about the video on screen -----
    // The entry on screen, and by video the question waiting for its answer
    // ({ question, status }) or the one that failed ({ question, error }):
    // opening another summary meanwhile doesn't mix the conversations, and
    // summarizing the video again doesn't lose the one under way.
    currentEntry: null,
    openQuestions: {},

    threadKey(entry) { return entry.videoId || entry.id; },
    isOnScreen(entry) { return !!this.currentEntry && this.threadKey(this.currentEntry) === this.threadKey(entry); },

    bindQuestions() {
        this.el('qa-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendQuestion();
        });
    },

    isWaiting(entry) {
        const open = this.openQuestions[this.threadKey(entry)];
        return !!open && !open.error;
    },

    async sendQuestion() {
        const input = this.el('qa-input');
        const question = input.value.trim();
        const entry = this.currentEntry;
        if (!entry || !question) return;
        const ent = await Entitlement.get();
        if (this.isWaiting(entry)) return;
        if (!Entitlement.canSummarize(ent)) {
            this.renderPaywall(this.el('qa-thread'), ent, () => this.renderThread());
            this.el('qa-thread').scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        const settings = Settings.load();
        if (settings.aiService !== 'apple' && !settings.apiKey) {
            this.showToast(t('settings.apiKeyMissing'));
            this.showView('settings');
            return;
        }

        input.value = '';
        // On iPhone, put the keyboard away to leave room for the answer.
        if (window.platform === 'ios') input.blur();
        const open = { question, status: t('qa.thinking') };
        this.openQuestions[this.threadKey(entry)] = open;
        this.renderThread();
        this.scrollToLastQuestion();
        try {
            if (!entry.transcript) {
                open.status = t('loading.transcript');
                this.updateThread(entry);
                await this.ensureTranscript(entry);
                open.status = t('qa.thinking');
                this.updateThread(entry);
            }
            const answer = await askQuestion(TranscriptFetcher.plain(entry.transcript), question, entry.qa || [], settings);
            delete this.openQuestions[this.threadKey(entry)];
            const qa = [{ question, answer, at: Date.now() }];
            this.updateEntry(entry, e => { e.qa = mergeQA(e.qa, qa); });
        } catch (err) {
            open.error = t('error.prefix', { msg: err.message || String(err) });
            // Give the question back, ready to be sent again.
            if (this.isOnScreen(entry) && !input.value) input.value = question;
        }
        this.updateThread(entry);
    },

    updateEntry(entry, change) {
        change(entry);
        // Reopened or summarized again meanwhile: same video, another object.
        if (this.currentEntry !== entry && this.isOnScreen(entry)) change(this.currentEntry);
        try {
            const saved = History.update(entry, change);
            if (saved) CloudHistory.sendDetails([saved]);
        } catch (e) {
            // Storage full: the answer is on screen, only the history lacks it.
            console.error('History not saved:', e);
            this.showToast(t('toast.historyFull'));
        }
    },

    renderThread() {
        if (!this.currentEntry) return;
        const questionHTML = (q) => `<div class="qa-question">${escapeText(q)}</div>`;
        let html = (this.currentEntry.qa || []).map(({ question, answer }) =>
            `${questionHTML(question)}<div class="qa-answer result-body">${renderMarkdown(answer)}</div>`).join('');
        const open = this.openQuestions[this.threadKey(this.currentEntry)];
        if (open) {
            html += questionHTML(open.question) + (open.error
                ? `<div class="error-area">${escapeText(open.error)}</div>`
                : `<div class="qa-answer qa-waiting"><span class="spinner"></span>${escapeText(open.status)}</div>`);
        }
        this.el('qa-thread').innerHTML = html;
        this.el('qa-send').disabled = this.isWaiting(this.currentEntry);
    },

    lastQuestion() { return [...document.querySelectorAll('.qa-question')].pop(); },

    // The status or the answer changed: follow it, unless the reader has
    // scrolled away from the question or opened something else.
    updateThread(entry) {
        if (!this.isOnScreen(entry)) return;
        const r = this.lastQuestion()?.getBoundingClientRect();
        const watching = r && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
        this.renderThread();
        if (watching) this.scrollToLastQuestion();
    },

    scrollToLastQuestion() {
        this.lastQuestion()?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    showError(msg) {
        const e = this.el('error-area');
        e.textContent = t('error.prefix', { msg });
        e.hidden = false;
    },
    hideError() { this.el('error-area').hidden = true; },

    bindSettings() {
        const form = this.el('settings-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = new FormData(e.target);
            const newLocale = data.get('locale') || 'auto';
            const values = {
                locale: newLocale,
                aiService: data.get('aiService'),
                userPrompt: (data.get('userPrompt') || '').trim(),
                openrouterModel: (data.get('openrouterModel') || '').trim(),
                geminiModel: (data.get('geminiModel') || '').trim()
            };
            // Only edited keys go back to the (iCloud-synced) Keychain.
            this.stashApiKeyDraft();
            const saved = Settings.load().apiKeys;
            const apiKeys = {};
            for (const [service, key] of Object.entries(this.apiKeyDrafts)) {
                if (key !== (saved[service] || '')) apiKeys[service] = key;
            }
            if (Object.keys(apiKeys).length) values.apiKeys = apiKeys;
            Settings.save(values);
            this.apiKeyDrafts = {};
            I18N.setLocale(newLocale);
            I18N.hydrate();
            const status = this.el('settings-status');
            status.textContent = t('settings.saved');
            setTimeout(() => { status.textContent = ''; }, 1800);
            Entitlement.get().then((ent) => this.renderTrialBadge(ent || {}));
            this.refreshHistoryList();
        });
        form.aiService.addEventListener('change', (e) => {
            this.toggleServiceFields(e.target.value);
        });
    },

    // One key per service shares the single field: remember what was typed
    // for each service while the user switches between them before saving.
    apiKeyDrafts: {},
    keyFieldService: null,
    stashApiKeyDraft() {
        const form = this.el('settings-form');
        if (this.keyFieldService) this.apiKeyDrafts[this.keyFieldService] = form.apiKey.value.trim();
    },
    showApiKeyFor(service) {
        const form = this.el('settings-form');
        this.stashApiKeyDraft();
        this.keyFieldService = KEY_SERVICES.includes(service) ? service : null;
        if (!this.keyFieldService) return;
        form.apiKey.value = service in this.apiKeyDrafts
            ? this.apiKeyDrafts[service]
            : (Settings.load().apiKeys[service] || '');
    },
    onKeychainKeyArrived(service, previous, key) {
        // Don't clobber something the user is typing.
        if (service in this.apiKeyDrafts && this.apiKeyDrafts[service] !== previous) return;
        delete this.apiKeyDrafts[service];
        const form = this.el('settings-form');
        if (this.keyFieldService === service && form.apiKey.value.trim() === previous) form.apiKey.value = key;
    },

    toggleServiceFields(service) {
        const orField = this.el('openrouter-model-field');
        if (orField) orField.hidden = service !== 'openrouter';
        const geminiField = this.el('gemini-model-field');
        if (geminiField) geminiField.hidden = service !== 'gemini';
        // Apple Intelligence runs on-device — no API key field.
        const keyField = this.el('apiKey-field');
        if (keyField) keyField.hidden = service === 'apple';
        this.showApiKeyFor(service);
    },

    loadSettingsForm() {
        const s = Settings.load();
        const form = this.el('settings-form');
        if (form.locale) form.locale.value = s.locale || 'auto';
        form.aiService.value = s.aiService;
        this.apiKeyDrafts = {};
        this.keyFieldService = null;
        form.userPrompt.value = s.userPrompt;
        if (form.openrouterModel) form.openrouterModel.value = s.openrouterModel || '';
        if (form.geminiModel) form.geminiModel.value = s.geminiModel || '';
        this.toggleServiceFields(s.aiService);
        this.probeAppleIntelligence(form, s);
    },

    async probeAppleIntelligence(form, s) {
        let available = false;
        try {
            const r = await window.webkit.messageHandlers.aiAvailability.postMessage({});
            available = !!(r && r.available);
            if (r && r.apiKeys) Settings.applyKeychainKeys(r.apiKeys);
        } catch (e) { /* handler missing on older OS */ }

        const appleOpt = form.aiService.querySelector('option[value="apple"]');
        if (!available) {
            if (appleOpt) {
                appleOpt.disabled = true;
                appleOpt.textContent = t('settings.serviceApple') + ' — ' + t('settings.appleUnavailable');
            }
            if (form.aiService.value === 'apple') {
                form.aiService.value = 'gemini';
                Settings.save({ aiService: 'gemini' });
            }
        } else if (s.aiService === 'gemini' && !Settings.load().apiKey) {
            // New / unconfigured user on a capable device → default to on-device.
            form.aiService.value = 'apple';
            Settings.save({ aiService: 'apple' });
        }
        this.toggleServiceFields(form.aiService.value);
    },

    bindHistory() {
        this.el('clear-history-btn').addEventListener('click', () => {
            if (confirm(t('history.confirmClear'))) {
                History.clear();
                this.refreshHistoryList();
            }
        });

        this.el('history-list').addEventListener('click', (ev) => {
            const btn = ev.target.closest('button[data-action]');
            if (!btn) return;
            const id = btn.dataset.id;
            const entry = History.get(id);
            if (!entry) return;
            if (btn.dataset.action === 'open') {
                this.renderResult(entry);
                this.showView('home');
            } else if (btn.dataset.action === 'copy') {
                this.copySummary(entry);
            } else if (btn.dataset.action === 'share') {
                shareSummary(entry, btn);
            } else if (btn.dataset.action === 'delete') {
                History.remove(id);
                this.refreshHistoryList();
            }
        });
    },

    // The history changed elsewhere (Safari, another device): the summary on
    // screen may have new questions.
    refreshHistory() {
        this.refreshHistoryList();
        const saved = this.currentEntry && History.find(this.currentEntry);
        if (saved && absorb(this.currentEntry, saved)) this.renderThread();
    },

    refreshHistoryList() {
        const list = this.el('history-list');
        const empty = this.el('history-empty');
        const items = History.list();
        list.innerHTML = '';
        if (items.length === 0) {
            empty.classList.add('visible');
            return;
        }
        empty.classList.remove('visible');
        const dateLocale = I18N.locale === 'fr' ? 'fr-FR' : 'en-US';
        items.forEach(entry => {
            const li = document.createElement('li');
            li.className = 'history-item';
            const date = new Date(entry.createdAt).toLocaleDateString(dateLocale, { day: '2-digit', month: 'short', year: 'numeric' });
            const preview = (entry.summary || entry.qa?.[0]?.question || '').slice(0, 200).replace(/[#*`>\-\n]+/g, ' ').trim();
            li.innerHTML = `
                <div class="title">${escapeText(entry.title || t('history.defaultTitle'))}</div>
                <div class="meta">
                    <span>${date}</span>
                    ${entry.author ? `<span>· ${escapeText(entry.author)}</span>` : ''}
                </div>
                <div class="preview">${escapeText(preview)}</div>
                <div class="history-actions">
                    <button class="icon-btn" data-action="open" data-id="${entry.id}">${t('history.open')}</button>
                    ${entry.summary ? `<button class="icon-btn" data-action="copy" data-id="${entry.id}">${t('history.copy')}</button>
                    <button class="icon-btn" data-action="share" data-id="${entry.id}">${t('history.share')}</button>` : ''}
                    <button class="icon-btn" data-action="delete" data-id="${entry.id}">${t('history.delete')}</button>
                </div>
            `;
            list.appendChild(li);
        });
    }
};

function escapeText(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(s) { return escapeText(s).replace(/"/g, '&quot;'); }

window.addEventListener('DOMContentLoaded', () => App.init());
