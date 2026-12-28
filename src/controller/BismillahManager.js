import { showToast } from '../view/DomHelpers.js';

export class BismillahManager {
    constructor({ state, api, audio, lang, onStartAyah }) {
        this.state = state;
        this.api = api;
        this.audio = audio;
        this.lang = lang;
        this.onStartAyah = onStartAyah;
        this.token = 0;
        this.handled = false;
        this.waitingThenStart = false;
        this.pendingResumeFn = null;
    }

    isPlaying() {
        return this.audio.isBismillahPlaying();
    }

    isWaitingThenStart() {
        return this.waitingThenStart;
    }

    setWaitingThenStart(val) {
        this.waitingThenStart = Boolean(val);
    }

    needsAtStart(st) {
        return Boolean(
            st.playBismillahOnStart && !this.handled
            && st.currentAyahIndex === 0 && st.currentSurah !== 1 && st.currentSurah !== 9
        );
    }

    clearPendingResume() {
        if (!this.pendingResumeFn || typeof document === 'undefined') return;
        document.removeEventListener('pointerdown', this.pendingResumeFn);
        this.pendingResumeFn = null;
    }

    markHandled() {
        this.token += 1;
        this.clearPendingResume();
        this.waitingThenStart = false;
        this.handled = true;
    }

    cancel() {
        this.token += 1;
        this.clearPendingResume();
        this.waitingThenStart = false;
        this.audio.stopBismillah();
    }

    onFinished() {
        if (!this.waitingThenStart) return;
        this.waitingThenStart = false;
        this.onStartAyah?.();
    }

    async tryPlayAudio(token) {
        const url = await this.api.fetchBismillahAudio(this.state.get().qari);
        const cur = this.state.get();
        if (token !== this.token || !cur.playBismillahOnStart || this.audio.hasSource()) return 'cancelled';
        const status = await this.audio.playBismillah(url, cur.volume, cur.playbackRate, () => this.onFinished());
        if (token !== this.token) { this.audio.stopBismillah(); return 'cancelled'; }
        return status;
    }

    async recite(andStartAyah = false) {
        const token = ++this.token;
        this.waitingThenStart = andStartAyah;
        this.handled = true;
        try {
            const status = await this.tryPlayAudio(token);
            if (status === 'playing' || status === 'cancelled') return status === 'playing';
        } catch { /* خطای شبکه در بارگذاری صوت */ }
        this.waitingThenStart = false;
        if (andStartAyah && token === this.token) await this.onStartAyah?.();
        return false;
    }

    async playOnStartup() {
        const st = this.state.get();
        if (!st.playBismillahOnStart || !this.api || this.handled || st.currentSurah === 9) return;
        const token = ++this.token;
        try {
            const status = await this.tryPlayAudio(token);
            if (status === 'playing') { this.handled = true; return; }
            if (status === 'blocked' && typeof document !== 'undefined') {
                showToast(this.lang.t('toastBismillahPrompt'), 'info', 4000);
                this.pendingResumeFn = (e) => {
                    this.pendingResumeFn = null;
                    if (e?.target?.closest?.('.bottom-player, [data-action="play-ayah"]')) return;
                    const s = this.state.get();
                    if (s.playBismillahOnStart && !this.audio.hasSource() && !this.handled && s.currentSurah !== 9) {
                        this.recite(false);
                    }
                };
                document.addEventListener('pointerdown', this.pendingResumeFn, { once: true });
            }
        } catch { /* عدم اختلال در بارگذاری اولیه */ }
    }
}