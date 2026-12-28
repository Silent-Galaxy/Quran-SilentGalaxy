export const STORAGE_KEYS = {
    LAST_SURAH: 'last-surah',
    PLAY_MODE: 'play-mode',
    QARI: 'qari',
    THEME: 'app-theme',
    UI_LANG: 'ui-lang',
    SHOW_TRANS: 'show-trans',
    SELECTED_TRANS: 'selected-trans',
    AR_FONT: 'ar-font',
    TRANS_FONT: 'trans-font',
    AR_SIZE: 'ar-size',
    TRANS_SIZE: 'trans-size',
    VOLUME: 'audio-volume',
    PLAYBACK_RATE: 'audio-rate',
    BRIGHTNESS: 'screen-brightness',
    AUTO_SCROLL: 'auto-scroll',
    PLAY_BISMILLAH: 'play-bismillah',
    RESUME_ON_START: 'resume-on-start',
    TRACK_LAST_READ: 'track-last-read',
    MARKS_MODE: 'marks-mode',
    MARKS_SCALE: 'marks-scale',
    MARKS_GLOW: 'marks-glow',
    MARKS_LEGEND: 'marks-legend',
    MARKS_SIDEBARS: 'marks-sidebars',
    MARK_COLORS: 'mark-colors',
    TOP_SCROLL_BAR: 'show-top-scroll',
    SHOW_TOOLTIPS: 'show-tooltips',
    SPOKEN_TRANS: 'spoken-trans',
    READ_COUNT: 'read-ayahs-count',
    NETWORK_BYTES: 'used-network-bytes',
    BOOKMARK: 'last-bookmark'
};

export class StorageModel {
    constructor(adapter = null) {
        this.storage = adapter || (typeof localStorage !== 'undefined' ? localStorage : null);
    }

    get(key, fallback = null) {
        if (!this.storage) return fallback;
        try {
            const val = this.storage.getItem(key);
            return val !== null ? val : fallback;
        } catch {
            return fallback;
        }
    }

    set(key, value) {
        if (!this.storage) return;
        try {
            this.storage.setItem(key, String(value));
        } catch {
            /* محدودیت فضای ذخیره‌سازی یا حالت خصوصی مرورگر */
        }
    }

    getNumber(key, fallback) {
        const raw = this.get(key, null);
        if (raw === null) return fallback;
        const parsed = Number(raw);
        return Number.isFinite(parsed) ? parsed : fallback;
    }

    getBoolean(key, fallback) {
        const raw = this.get(key, null);
        if (raw === null) return fallback;
        return raw !== 'false';
    }

    getJson(key, fallback) {
        const raw = this.get(key, null);
        if (raw === null) return fallback;
        try {
            return JSON.parse(raw);
        } catch {
            return fallback;
        }
    }

    setJson(key, value) {
        this.set(key, JSON.stringify(value));
    }
}