import { DEFAULT_MARK_COLORS, DEFAULT_PREFERENCES } from './ConfigModel.js';
import { STORAGE_KEYS } from './StorageModel.js';

export class AppStateModel {
    constructor(storage) {
        this.storage = storage;
        this.listeners = new Set();
        this.state = this.hydrateState();
    }

    hydrateState() {
        const d = DEFAULT_PREFERENCES;
        const savedTrans = this.storage.getJson(STORAGE_KEYS.SELECTED_TRANS, d.selectedTranslations);
        const validTrans = Array.isArray(savedTrans) && savedTrans.length > 0 ? savedTrans : [...d.selectedTranslations];

        const rawSurah = this.storage.getNumber(STORAGE_KEYS.LAST_SURAH, d.currentSurah);
        const safeSurah = rawSurah >= 1 && rawSurah <= 114 ? Math.trunc(rawSurah) : d.currentSurah;
        const showMarksSidebars = this.storage.getBoolean(STORAGE_KEYS.MARKS_SIDEBARS, d.showMarksSidebars);
        const showMarksLegend = showMarksSidebars ? false : this.storage.getBoolean(STORAGE_KEYS.MARKS_LEGEND, d.showMarksLegend);

        return {
            currentSurah: safeSurah,
            currentAyahIndex: 0,
            surahRevelationFilter: 'all',
            surahsMeta: [],
            currentAyahsData: [],
            currentSurahMeta: null,
            playMode: this.storage.get(STORAGE_KEYS.PLAY_MODE, d.playMode),
            qari: this.storage.get(STORAGE_KEYS.QARI, d.qari),
            theme: this.storage.get(STORAGE_KEYS.THEME, d.theme),
            uiLang: this.storage.get(STORAGE_KEYS.UI_LANG, d.uiLang),
            showTranslation: this.storage.getBoolean(STORAGE_KEYS.SHOW_TRANS, d.showTranslation),
            selectedTranslations: validTrans,
            arabicFont: this.storage.get(STORAGE_KEYS.AR_FONT, d.arabicFont),
            transFont: this.storage.get(STORAGE_KEYS.TRANS_FONT, d.transFont),
            arabicSize: this.storage.getNumber(STORAGE_KEYS.AR_SIZE, d.arabicSize),
            transSize: this.storage.getNumber(STORAGE_KEYS.TRANS_SIZE, d.transSize),
            volume: this.storage.getNumber(STORAGE_KEYS.VOLUME, d.volume),
            playbackRate: this.storage.getNumber(STORAGE_KEYS.PLAYBACK_RATE, d.playbackRate),
            brightness: this.storage.getNumber(STORAGE_KEYS.BRIGHTNESS, d.brightness),
            autoScroll: this.storage.getBoolean(STORAGE_KEYS.AUTO_SCROLL, d.autoScroll),
            playBismillahOnStart: this.storage.getBoolean(STORAGE_KEYS.PLAY_BISMILLAH, d.playBismillahOnStart),
            resumeOnStart: this.storage.getBoolean(STORAGE_KEYS.RESUME_ON_START, d.resumeOnStart),
            trackLastRead: this.storage.getBoolean(STORAGE_KEYS.TRACK_LAST_READ, d.trackLastRead),
            marksMode: this.storage.get(STORAGE_KEYS.MARKS_MODE, d.marksMode),
            marksScale: this.storage.getNumber(STORAGE_KEYS.MARKS_SCALE, d.marksScale),
            marksGlow: this.storage.getBoolean(STORAGE_KEYS.MARKS_GLOW, d.marksGlow),
            showMarksLegend,
            showMarksSidebars,
            markColors: { ...DEFAULT_MARK_COLORS, ...this.storage.getJson(STORAGE_KEYS.MARK_COLORS, d.markColors) },
            showTopScrollBar: this.storage.getBoolean(STORAGE_KEYS.TOP_SCROLL_BAR, d.showTopScrollBar),
            showTooltips: this.storage.getBoolean(STORAGE_KEYS.SHOW_TOOLTIPS, d.showTooltips),
            spokenTranslation: this.storage.get(STORAGE_KEYS.SPOKEN_TRANS, d.spokenTranslation),
            totalAyahsRead: this.storage.getNumber(STORAGE_KEYS.READ_COUNT, 0),
            downloadedBytes: this.storage.getNumber(STORAGE_KEYS.NETWORK_BYTES, 0),
            appUsageSeconds: 0,
            lastReadBookmark: this.storage.getJson(STORAGE_KEYS.BOOKMARK, { surah: 1, ayah: 1 })
        };
    }

    get() {
        return this.state;
    }

    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    setState(patch) {
        this.state = { ...this.state, ...patch };
        this.listeners.forEach((fn) => fn(this.state, patch));
    }

    setPreference(key, storageKey, value, isJson = false) {
        this.setState({ [key]: value });
        if (isJson) {
            this.storage.setJson(storageKey, value);
        } else {
            this.storage.set(storageKey, value);
        }
    }

    saveBookmark(surah, ayah, force = false) {
        if (!force && !this.state.trackLastRead) return;
        const bookmark = { surah, ayah };
        this.setPreference('lastReadBookmark', STORAGE_KEYS.BOOKMARK, bookmark, true);
    }

    incrementAyahsRead() {
        const nextCount = this.state.totalAyahsRead + 1;
        this.setPreference('totalAyahsRead', STORAGE_KEYS.READ_COUNT, nextCount);
        return nextCount;
    }

    addNetworkBytes(bytes) {
        const nextBytes = this.state.downloadedBytes + Math.max(0, Number(bytes) || 0);
        this.setPreference('downloadedBytes', STORAGE_KEYS.NETWORK_BYTES, nextBytes);
        return nextBytes;
    }

    resetStats() {
        this.setState({ totalAyahsRead: 0, downloadedBytes: 0, appUsageSeconds: 0 });
        this.storage.set(STORAGE_KEYS.READ_COUNT, 0);
        this.storage.set(STORAGE_KEYS.NETWORK_BYTES, 0);
    }

    resetFactoryPreferences() {
        const d = DEFAULT_PREFERENCES;
        this.setPreference('theme', STORAGE_KEYS.THEME, d.theme);
        this.setPreference('brightness', STORAGE_KEYS.BRIGHTNESS, d.brightness);
        this.setPreference('arabicFont', STORAGE_KEYS.AR_FONT, d.arabicFont);
        this.setPreference('transFont', STORAGE_KEYS.TRANS_FONT, d.transFont);
        this.setPreference('arabicSize', STORAGE_KEYS.AR_SIZE, d.arabicSize);
        this.setPreference('transSize', STORAGE_KEYS.TRANS_SIZE, d.transSize);
        this.setPreference('selectedTranslations', STORAGE_KEYS.SELECTED_TRANS, [...d.selectedTranslations], true);
        this.setPreference('showTranslation', STORAGE_KEYS.SHOW_TRANS, d.showTranslation);
        this.setPreference('qari', STORAGE_KEYS.QARI, d.qari);
        this.setPreference('volume', STORAGE_KEYS.VOLUME, d.volume);
        this.setPreference('playbackRate', STORAGE_KEYS.PLAYBACK_RATE, d.playbackRate);
        this.setPreference('playMode', STORAGE_KEYS.PLAY_MODE, d.playMode);
        this.setPreference('autoScroll', STORAGE_KEYS.AUTO_SCROLL, d.autoScroll);
        this.setPreference('playBismillahOnStart', STORAGE_KEYS.PLAY_BISMILLAH, d.playBismillahOnStart);
        this.setPreference('resumeOnStart', STORAGE_KEYS.RESUME_ON_START, d.resumeOnStart);
        this.setPreference('trackLastRead', STORAGE_KEYS.TRACK_LAST_READ, d.trackLastRead);
        this.setPreference('marksMode', STORAGE_KEYS.MARKS_MODE, d.marksMode);
        this.setPreference('marksScale', STORAGE_KEYS.MARKS_SCALE, d.marksScale);
        this.setPreference('marksGlow', STORAGE_KEYS.MARKS_GLOW, d.marksGlow);
        this.setPreference('showMarksLegend', STORAGE_KEYS.MARKS_LEGEND, d.showMarksLegend);
        this.setPreference('showMarksSidebars', STORAGE_KEYS.MARKS_SIDEBARS, d.showMarksSidebars);
        this.setPreference('markColors', STORAGE_KEYS.MARK_COLORS, { ...DEFAULT_MARK_COLORS }, true);
        this.setPreference('showTopScrollBar', STORAGE_KEYS.TOP_SCROLL_BAR, d.showTopScrollBar);
        this.setPreference('showTooltips', STORAGE_KEYS.SHOW_TOOLTIPS, d.showTooltips);
        this.setPreference('spokenTranslation', STORAGE_KEYS.SPOKEN_TRANS, d.spokenTranslation);
    }
}