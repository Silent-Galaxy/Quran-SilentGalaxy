import { PLAYBACK_RATES } from '../model/ConfigModel.js';
import { STORAGE_KEYS } from '../model/StorageModel.js';
import { showToast } from '../view/DomHelpers.js';

export class PlayerController {
    constructor({ stateModel, apiModel, audioModel, playerView, surahView, statsView, lang, surahController }) {
        this.state = stateModel;
        this.api = apiModel;
        this.audio = audioModel;
        this.playerView = playerView;
        this.surahView = surahView;
        this.statsView = statsView;
        this.lang = lang;
        this.surahController = surahController;
        this.bulkDownloadToken = 0;
    }

    init() {
        const st = this.state.get();
        this.playerView.setPlayMode(st.playMode);
        this.playerView.setQariLabel(st.qari);
        this.playerView.setPlaybackRate(st.playbackRate);
        this.playerView.setAutoScroll(st.autoScroll);
        this.audio.setVolume(st.volume);
        this.audio.setPlaybackRate(st.playbackRate);
        this.playerView.updateVolumeUI(st.volume, this.audio.isMuted());
    }

    async playStartupBismillah() {
        const st = this.state.get();
        if (!st.playBismillahOnStart || !this.api) return;
        try {
            const url = await this.api.fetchBismillahAudio(st.qari);
            if (!this.state.get().playBismillahOnStart || this.audio.hasSource()) return;
            const status = await this.audio.playBismillah(url, st.volume, st.playbackRate);
            if (status === 'blocked') {
                showToast(this.lang.t('toastBismillahPrompt'), 'info', 4000);
                const resumeOnce = () => {
                    const cur = this.state.get();
                    if (cur.playBismillahOnStart && !this.audio.hasSource()) {
                        this.audio.playBismillah(url, cur.volume, cur.playbackRate);
                    }
                };
                document.addEventListener('pointerdown', resumeOnce, { once: true });
            }
        } catch {
            /* عدم اختلال در بارگذاری اصلی در صورت خطای شبکه */
        }
    }

    async playAyahByIndex(index) {
        const st = this.state.get();
        if (index < 0 || index >= st.currentAyahsData.length) return;

        const ayah = st.currentAyahsData[index];
        this.state.setState({ currentAyahIndex: index });
        this.surahView.highlightAyah(index, st.autoScroll);
        this.playerView.setCurrentAyahLabel(ayah.numberInSurah);

        const ok = await this.audio.playUrl(ayah.audio, st.volume, st.playbackRate);
        this.playerView.setPlayingState(ok);
        if (!ok) return;

        const nextAyah = st.currentAyahsData[index + 1];
        if (nextAyah?.audio) this.audio.preload(nextAyah.audio);

        this.state.saveBookmark(st.currentSurah, ayah.numberInSurah);
        this.surahView.updateLastReadBadge(this.state.get().lastReadBookmark, st.surahsMeta);

        const readCount = this.state.incrementAyahsRead();
        this.statsView.updateReadCount(readCount);
        const bytes = this.state.addNetworkBytes(120 * 1024);
        this.statsView.updateNetworkBytes(bytes);
    }

    async togglePlayPause() {
        if (this.audio.isPaused()) {
            if (!this.audio.hasSource()) {
                await this.playAyahByIndex(this.state.get().currentAyahIndex);
            } else {
                const ok = await this.audio.resume();
                this.playerView.setPlayingState(ok);
            }
        } else {
            this.audio.pause();
            this.playerView.setPlayingState(false);
        }
    }

    stop() {
        this.audio.stop();
        this.playerView.setPlayingState(false);
    }

    async playNext() {
        const st = this.state.get();
        if (st.currentAyahIndex < st.currentAyahsData.length - 1) {
            await this.playAyahByIndex(st.currentAyahIndex + 1);
            return;
        }
        if (st.playMode === 'khatm' && st.currentSurah < 114) {
            const loaded = await this.surahController.loadSurah(st.currentSurah + 1, 0);
            if (loaded) await this.playAyahByIndex(0);
        } else {
            this.stop();
        }
    }

    async playPrev() {
        const idx = this.state.get().currentAyahIndex;
        if (idx > 0) await this.playAyahByIndex(idx - 1);
    }

    handleAudioEnded() {
        const mode = this.state.get().playMode;
        if (mode === 'single') {
            this.stop();
        } else {
            this.playNext();
        }
    }

    handleAudioError() {
        this.playerView.setPlayingState(false);
        showToast(this.lang.t('toastAudioError'), 'error');
    }

    setPlayMode(mode) {
        this.state.setPreference('playMode', STORAGE_KEYS.PLAY_MODE, mode);
        this.playerView.setPlayMode(mode);
    }

    cyclePlaybackRate() {
        const current = this.state.get().playbackRate;
        const idx = PLAYBACK_RATES.indexOf(current);
        const nextRate = PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length];
        this.state.setPreference('playbackRate', STORAGE_KEYS.PLAYBACK_RATE, nextRate);
        this.audio.setPlaybackRate(nextRate);
        this.playerView.setPlaybackRate(nextRate);
        showToast(this.lang.t('toastRateChanged', { rate: nextRate }), 'info', 1800);
    }

    setVolume(val) {
        const vol = Math.min(1, Math.max(0, Number(val) || 0));
        this.state.setPreference('volume', STORAGE_KEYS.VOLUME, vol);
        this.audio.setVolume(vol);
        this.playerView.updateVolumeUI(vol, this.audio.isMuted());
    }

    toggleMute() {
        const isMuted = this.audio.toggleMute();
        this.playerView.updateVolumeUI(this.audio.getVolume(), isMuted);
    }

    toggleAutoScroll() {
        const next = !this.state.get().autoScroll;
        this.state.setPreference('autoScroll', STORAGE_KEYS.AUTO_SCROLL, next);
        this.playerView.setAutoScroll(next);
    }

    downloadAyahAudio(url, fileName) {
        if (!url) return;
        const a = document.createElement('a');
        a.href = url;
        a.download = `${fileName}.mp3`;
        a.target = '_blank';
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
    }

    async downloadFullSurahAudio() {
        const st = this.state.get();
        const ayahs = st.currentAyahsData;
        if (!ayahs.length) return;

        const token = ++this.bulkDownloadToken;
        showToast(this.lang.t('toastBulkDownloadStart', {
            count: this.lang.formatNumber(ayahs.length),
            surah: this.lang.formatNumber(st.currentSurah)
        }), 'info', 4000);

        for (const item of ayahs) {
            if (token !== this.bulkDownloadToken) break;
            this.downloadAyahAudio(item.audio, `Surah_${st.currentSurah}_Ayah_${item.numberInSurah}`);
            await new Promise((r) => setTimeout(r, 650));
        }
    }
}