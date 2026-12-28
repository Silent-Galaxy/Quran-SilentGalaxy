export class AudioEngineModel {
    constructor(audioElement, handlers = {}) {
        this.audio = audioElement;
        this.handlers = handlers;
        this.preloader = typeof Audio !== 'undefined' ? new Audio() : null;
        this.startupAudio = null;
        this.bindEvents();
    }

    bindEvents() {
        if (!this.audio) return;
        this.audio.addEventListener('ended', () => {
            this.handlers.onEnded?.();
        });
        this.audio.addEventListener('error', () => {
            this.handlers.onError?.();
        });
        this.audio.addEventListener('timeupdate', () => {
            this.handlers.onProgress?.(this.audio.currentTime || 0, this.audio.duration || 0);
        });
    }

    isPaused() {
        return this.audio ? this.audio.paused : true;
    }

    hasSource() {
        return Boolean(this.audio && this.audio.src);
    }

    setVolume(vol) {
        if (!this.audio) return;
        const clamped = Math.min(1, Math.max(0, Number(vol) || 0));
        this.audio.volume = clamped;
        this.audio.muted = clamped === 0;
    }

    toggleMute() {
        if (!this.audio) return false;
        this.audio.muted = !this.audio.muted;
        return this.audio.muted;
    }

    isMuted() {
        return this.audio ? this.audio.muted : false;
    }

    getVolume() {
        return this.audio ? this.audio.volume : 1;
    }

    setPlaybackRate(rate) {
        if (!this.audio) return;
        this.audio.playbackRate = Number(rate) || 1;
    }

    async playUrl(url, volume = 1, rate = 1) {
        if (!this.audio || !url) return false;
        this.stopBismillah();
        this.audio.src = url;
        this.setVolume(volume);
        this.setPlaybackRate(rate);
        return this.resume();
    }

    async resume() {
        if (!this.audio) return false;
        try {
            await this.audio.play();
            return true;
        } catch (err) {
            if (err?.name !== 'AbortError') {
                this.handlers.onError?.();
            }
            return false;
        }
    }

    pause() {
        if (this.audio) this.audio.pause();
    }

    stop() {
        if (!this.audio) return;
        this.audio.pause();
        this.audio.currentTime = 0;
    }

    clearSource() {
        this.stopBismillah();
        if (!this.audio) return;
        this.audio.pause();
        this.audio.currentTime = 0;
        this.audio.removeAttribute('src');
        this.audio.load?.();
    }

    seekRatio(ratio) {
        if (!this.audio || !Number.isFinite(this.audio.duration) || this.audio.duration <= 0) return;
        const clamped = Math.min(1, Math.max(0, Number(ratio) || 0));
        this.audio.currentTime = clamped * this.audio.duration;
    }

    preload(url) {
        if (!this.preloader || !url) return;
        this.preloader.preload = 'auto';
        this.preloader.src = url;
    }

    isBismillahPlaying() {
        return Boolean(this.startupAudio && !this.startupAudio.paused && !this.startupAudio.ended);
    }

    async playBismillah(url, volume = 1, rate = 1, onEnded = null) {
        if (typeof Audio === 'undefined' || !url) return 'error';
        this.stopBismillah();
        const audio = new Audio(url);
        audio.volume = Math.min(1, Math.max(0, Number(volume) || 0));
        audio.muted = audio.volume === 0;
        audio.playbackRate = Number(rate) || 1;
        this.startupAudio = audio;
        audio.addEventListener('ended', () => {
            if (this.startupAudio === audio) {
                this.startupAudio = null;
                onEnded?.();
            }
        });
        try {
            await audio.play();
            return 'playing';
        } catch (err) {
            if (this.startupAudio === audio) this.startupAudio = null;
            return err?.name === 'NotAllowedError' ? 'blocked' : 'error';
        }
    }

    stopBismillah() {
        if (!this.startupAudio) return;
        this.startupAudio.pause();
        this.startupAudio.currentTime = 0;
        this.startupAudio = null;
    }
}