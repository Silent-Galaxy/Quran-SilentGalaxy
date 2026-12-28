import { buildSpokenTranslationUrl, PLAYBACK_RATES } from '../model/ConfigModel.js';
import { STORAGE_KEYS } from '../model/StorageModel.js';
import { downloadAudioBatch, showToast, triggerFileDownload } from '../view/DomHelpers.js';
import { BismillahManager } from './BismillahManager.js';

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
        this.playbackPhase = 'arabic';
        this.bismillah = new BismillahManager({ state: stateModel, api: apiModel, audio: audioModel, lang, onStartAyah: () => this.playAyahByIndex(this.state.get().currentAyahIndex) });
    }

    init() {
        const st = this.state.get();
        this.playerView.setPlayMode(st.playMode);
        this.playerView.setQariLabel(st.qari);
        this.playerView.setPlaybackRate(st.playbackRate);
        this.playerView.setAutoScroll(st.autoScroll);
        this.audio.setVolume(st.volume); this.audio.setPlaybackRate(st.playbackRate);
        this.playerView.updateVolumeUI(st.volume, this.audio.isMuted());
    }

    playStartupBismillah() { return this.bismillah.playOnStartup(); }

    getSpokenUrl(st, ayah) {
        if (!ayah || !st.spokenTranslation || st.spokenTranslation === 'none') return '';
        if (st.qari === 'fa.hedayatfarfooladvand') return '';
        return buildSpokenTranslationUrl(st.spokenTranslation, st.currentSurah, ayah.numberInSurah);
    }

    async playAyahByIndex(index) {
        this.bismillah.clearPendingResume();
        const st = this.state.get();
        if (index < 0 || index >= st.currentAyahsData.length) return;
        if (index === 0 && !this.audio.hasSource() && this.bismillah.needsAtStart(st)) {
            this.playerView.setPlayingState(true);
            await this.bismillah.recite(true);
            return;
        }
        this.bismillah.markHandled();
        this.playbackPhase = 'arabic';
        const ayah = st.currentAyahsData[index];
        this.state.setState({ currentAyahIndex: index });
        this.surahView.highlightAyah(index, st.autoScroll);
        this.playerView.setCurrentAyahLabel(ayah.numberInSurah);
        this.playerView.setQariLabel?.(st.qari);
        this.playerView.updateProgress?.(0, 0);
        const ok = await this.audio.playUrl(ayah.audio, st.volume, st.playbackRate);
        this.playerView.setPlayingState(ok);
        if (!ok) return;
        const preloadUrl = this.getSpokenUrl(st, ayah) || st.currentAyahsData[index + 1]?.audio;
        if (preloadUrl) this.audio.preload(preloadUrl);
        this.state.saveBookmark(st.currentSurah, ayah.numberInSurah);
        this.surahView.updateLastReadBadge(this.state.get().lastReadBookmark, st.surahsMeta);
        this.statsView.updateReadCount(this.state.incrementAyahsRead());
        this.statsView.updateNetworkBytes(this.state.addNetworkBytes(120 * 1024));
    }

    async togglePlayPause() {
        this.bismillah.clearPendingResume();
        if (this.bismillah.isPlaying()) {
            if (this.bismillah.isWaitingThenStart()) { this.stop(); return; }
            this.bismillah.setWaitingThenStart(true);
            this.playerView.setPlayingState(true);
            return;
        }
        if (this.audio.isPaused()) {
            const st = this.state.get();
            if (!this.audio.hasSource() && this.bismillah.needsAtStart(st)) {
                this.playerView.setPlayingState(true);
                await this.bismillah.recite(true);
            } else if (!this.audio.hasSource()) {
                await this.playAyahByIndex(st.currentAyahIndex);
            } else {
                this.playerView.setPlayingState(await this.audio.resume());
            }
        } else {
            this.audio.pause();
            this.playerView.setPlayingState(false);
        }
    }

    stop() {
        this.bismillah.cancel();
        this.playbackPhase = 'arabic';
        this.audio.stop();
        this.playerView.setQariLabel?.(this.state.get().qari);
        this.playerView.setPlayingState(false);
        this.playerView.updateProgress?.(0, 0);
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

    async playPrev() { const idx = this.state.get().currentAyahIndex; if (idx > 0) await this.playAyahByIndex(idx - 1); }

    async applyAudioSettingsChange(restartIfPlaying = false) {
        this.bismillah.cancel();
        this.playbackPhase = 'arabic';
        const st = this.state.get();
        this.playerView.setQariLabel?.(st.qari);
        if (restartIfPlaying && st.currentAyahsData.length > 0) return this.playAyahByIndex(st.currentAyahIndex);
        this.audio.clearSource?.();
        this.playerView.setPlayingState(false);
        this.playerView.updateProgress?.(0, 0);
        const ayah = st.currentAyahsData[st.currentAyahIndex];
        if (ayah?.audio) this.audio.preload?.(ayah.audio);
    }

    onAudioModeUpdated() {
        const st = this.state.get();
        const url = this.getSpokenUrl(st, st.currentAyahsData[st.currentAyahIndex]);
        if (this.playbackPhase === 'translation' && !url) { this.finishCurrentAyah(); return; }
        if (url && this.playbackPhase === 'arabic') this.audio.preload?.(url);
    }

    handleAudioEnded() {
        const st = this.state.get();
        const spokenUrl = this.playbackPhase === 'arabic' ? this.getSpokenUrl(st, st.currentAyahsData[st.currentAyahIndex]) : '';
        if (spokenUrl) return this.playSpokenTranslation(st, spokenUrl);
        this.finishCurrentAyah();
    }

    async playSpokenTranslation(st, url) {
        this.playbackPhase = 'translation';
        this.playerView.setSpokenTransLabel?.(st.spokenTranslation);
        this.playerView.updateProgress?.(0, 0);
        const nextAyah = st.currentAyahsData[st.currentAyahIndex + 1];
        if (nextAyah?.audio) this.audio.preload?.(nextAyah.audio);
        const ok = await this.audio.playUrl(url, st.volume, st.playbackRate);
        if (!ok && this.playbackPhase === 'translation') this.finishCurrentAyah();
    }

    finishCurrentAyah() {
        this.playbackPhase = 'arabic';
        this.playerView.setQariLabel?.(this.state.get().qari);
        this.state.get().playMode === 'single' ? this.stop() : this.playNext();
    }

    handleAudioError() {
        if (this.playbackPhase === 'translation') { this.finishCurrentAyah(); return; }
        this.playerView.setPlayingState(false);
        showToast(this.lang.t('toastAudioError'), 'error');
    }

    handleAudioProgress(cur, dur) { this.playerView.updateProgress?.(cur, dur); }
    seekToRatio(ratio) { this.audio.seekRatio?.(ratio); }
    setPlayMode(mode) { this.state.setPreference('playMode', STORAGE_KEYS.PLAY_MODE, mode); this.playerView.setPlayMode(mode); }

    cyclePlaybackRate() {
        const nextRate = PLAYBACK_RATES[(PLAYBACK_RATES.indexOf(this.state.get().playbackRate) + 1) % PLAYBACK_RATES.length];
        this.state.setPreference('playbackRate', STORAGE_KEYS.PLAYBACK_RATE, nextRate);
        this.audio.setPlaybackRate(nextRate); this.playerView.setPlaybackRate(nextRate);
        showToast(this.lang.t('toastRateChanged', { rate: nextRate }), 'info', 1800);
    }
    setVolume(val) {
        const vol = Math.min(1, Math.max(0, Number(val) || 0));
        this.state.setPreference('volume', STORAGE_KEYS.VOLUME, vol);
        this.audio.setVolume(vol); this.playerView.updateVolumeUI(vol, this.audio.isMuted());
    }

    toggleMute() { this.playerView.updateVolumeUI(this.audio.getVolume(), this.audio.toggleMute()); }
    toggleAutoScroll() { const n = !this.state.get().autoScroll; this.state.setPreference('autoScroll', STORAGE_KEYS.AUTO_SCROLL, n); this.playerView.setAutoScroll(n); }
    downloadAyahAudio(url, fileName) { triggerFileDownload(url, fileName); }

    async downloadFullSurahAudio() {
        const st = this.state.get();
        if (!st.currentAyahsData.length) return;
        const token = ++this.bulkDownloadToken;
        showToast(this.lang.t('toastBulkDownloadStart', { count: this.lang.formatNumber(st.currentAyahsData.length), surah: this.lang.formatNumber(st.currentSurah) }), 'info', 4000);
        await downloadAudioBatch(st.currentAyahsData, (item) => `Surah_${st.currentSurah}_Ayah_${item.numberInSurah}`, () => token !== this.bulkDownloadToken);
    }
}