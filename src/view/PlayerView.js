import { AVAILABLE_QARIS, SPOKEN_TRANSLATIONS } from '../model/ConfigModel.js';
import { byId } from './DomHelpers.js';

export class PlayerView {
    constructor(languageManager) {
        this.lang = languageManager;
    }

    setPlayMode(mode) {
        ['single', 'surah', 'khatm'].forEach((m) => {
            const btn = byId(`mode-${m}`);
            if (btn) btn.classList.toggle('active', m === mode);
        });
    }

    setPlayingState(isPlaying) {
        const btn = byId('play-pause-btn');
        if (!btn) return;
        const tipText = this.lang.t(isPlaying ? 'pauseTitle' : 'playTitle');
        btn.classList.toggle('is-playing', Boolean(isPlaying));
        if (btn.dataset) btn.dataset.tooltip = tipText;
        btn.setAttribute?.('aria-label', tipText);
        btn.innerHTML = isPlaying
            ? '<i class="fa-solid fa-pause"></i>'
            : '<i class="fa-solid fa-play"></i>';
    }

    setCurrentAyahLabel(ayahNumber) {
        const label = byId('current-playing-ayah');
        if (!label) return;
        label.textContent = `${this.lang.t('ayahSingular')} ${this.lang.formatNumber(ayahNumber)}`;
    }

    setQariLabel(qariId) {
        const label = byId('current-qari-name');
        if (!label) return;
        const found = AVAILABLE_QARIS.find((q) => q.id === qariId);
        label.textContent = found ? found.short : qariId;
    }

    setSpokenTransLabel(transId) {
        const label = byId('current-qari-name');
        if (!label) return;
        const found = SPOKEN_TRANSLATIONS.find((t) => t.id === transId);
        if (found?.playingKey) label.textContent = this.lang.t(found.playingKey);
    }

    setPlaybackRate(rate) {
        const btn = byId('playback-rate-btn');
        if (!btn) return;
        btn.textContent = `${rate}x`;
    }

    setAutoScroll(enabled) {
        const btn = byId('auto-scroll-btn');
        if (btn) btn.classList.toggle('active', Boolean(enabled));
    }

    updateVolumeUI(volume, isMuted) {
        const slider = byId('volume-slider');
        const percentLabel = byId('volume-percent');
        const muteBtn = byId('mute-btn');

        if (slider && !isMuted) {
            slider.value = String(volume);
        }

        const effectiveVol = isMuted ? 0 : volume;
        if (percentLabel) {
            percentLabel.textContent = this.lang.formatPercent(effectiveVol);
        }

        if (muteBtn) {
            if (effectiveVol === 0) {
                muteBtn.innerHTML = '<i class="fa-solid fa-volume-xmark" style="color:#ef4444"></i>';
            } else if (effectiveVol < 0.5) {
                muteBtn.innerHTML = '<i class="fa-solid fa-volume-low"></i>';
            } else {
                muteBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
            }
        }
    }

    updateProgress(currentTime, duration) {
        const fill = byId('player-progress-fill');
        if (!fill) return;
        const pct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
        fill.style.width = `${pct.toFixed(2)}%`;
    }
}