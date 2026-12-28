import { byId, closeAllPopups, showToast, togglePopup } from '../view/DomHelpers.js';

export class AppController {
    constructor({ stateModel, lang, surahController, playerController, settingsController, drawerView, statsView }) {
        this.state = stateModel;
        this.lang = lang;
        this.surahCtrl = surahController;
        this.playerCtrl = playerController;
        this.settingsCtrl = settingsController;
        this.drawerView = drawerView;
        this.statsView = statsView;
        this.usageTimer = null;
    }

    async bootstrap() {
        this.lang.applyDocumentLocale();
        this.settingsCtrl.init();
        this.statsView.renderShell();
        this.statsView.updateAll(this.state.get(), 0);
        this.playerCtrl.init();
        this.bindGlobalEvents();
        this.startUsageTracker();

        this.playerCtrl.playStartupBismillah();
        await this.surahCtrl.loadSurahsMeta();
        await this.surahCtrl.loadSurah(this.state.get().currentSurah, 0);
        this.playerCtrl.playerView.setCurrentAyahLabel(
            this.state.get().currentAyahsData[0]?.numberInSurah || 1
        );
    }

    startUsageTracker() {
        if (this.usageTimer) clearInterval(this.usageTimer);
        this.usageTimer = setInterval(() => {
            const nextSec = this.state.get().appUsageSeconds + 1;
            this.state.setState({ appUsageSeconds: nextSec });
            this.statsView.updateTime(nextSec);
        }, 1000);
    }

    destroy() {
        if (this.usageTimer) {
            clearInterval(this.usageTimer);
            this.usageTimer = null;
        }
    }

    openPopup(id) {
        const isOpen = togglePopup(id);
        if (id === 'surah-drawer' && isOpen) {
            const searchInput = byId('surah-search');
            this.surahCtrl.filterSurahs(searchInput?.value || '');
            this.drawerView.scrollToActiveSurah();
            setTimeout(() => searchInput?.focus(), 140);
        }
    }

    bindGlobalEvents() {
        byId('drawer-open-btn')?.addEventListener('click', () => this.openPopup('surah-drawer'));
        byId('stats-open-btn')?.addEventListener('click', () => this.openPopup('stats-modal'));
        byId('settings-open-btn')?.addEventListener('click', () => this.openPopup('settings-modal'));

        ['surah-drawer', 'settings-modal', 'stats-modal'].forEach((id) => {
            byId(id)?.addEventListener('click', (e) => {
                if (e.target.id === id) togglePopup(id, false);
            });
        });

        byId('prev-surah-btn')?.addEventListener('click', () => this.surahCtrl.navigateSurah(-1));
        byId('next-surah-btn')?.addEventListener('click', () => this.surahCtrl.navigateSurah(1));
        byId('last-read-badge')?.addEventListener('click', () => this.surahCtrl.resumeLastRead());

        this.bindAyahListEvents();
        this.bindPlayerEvents();
        this.bindDrawerEvents();
        this.bindSettingsEvents();
        this.bindStatsEvents();
        this.bindKeyboardShortcuts();
    }

    bindAyahListEvents() {
        byId('ayahs-container')?.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const index = Number(btn.dataset.index);
            const action = btn.dataset.action;
            if (action === 'play-ayah') this.playerCtrl.playAyahByIndex(index);
            else if (action === 'copy-ayah') this.surahCtrl.copyAyah(index);
            else if (action === 'download-ayah') {
                const st = this.state.get();
                const ayah = st.currentAyahsData[index];
                if (ayah) this.playerCtrl.downloadAyahAudio(ayah.audio, `Surah_${st.currentSurah}_Ayah_${ayah.numberInSurah}`);
            }
        });
    }

    bindPlayerEvents() {
        ['single', 'surah', 'khatm'].forEach((mode) => {
            byId(`mode-${mode}`)?.addEventListener('click', () => this.playerCtrl.setPlayMode(mode));
        });
        byId('playback-rate-btn')?.addEventListener('click', () => this.playerCtrl.cyclePlaybackRate());
        byId('mute-btn')?.addEventListener('click', () => this.playerCtrl.toggleMute());
        byId('volume-slider')?.addEventListener('input', (e) => this.playerCtrl.setVolume(e.target.value));
        byId('stop-audio-btn')?.addEventListener('click', () => this.playerCtrl.stop());
        byId('play-pause-btn')?.addEventListener('click', () => this.playerCtrl.togglePlayPause());
        byId('prev-ayah-btn')?.addEventListener('click', () => this.playerCtrl.playPrev());
        byId('next-ayah-btn')?.addEventListener('click', () => this.playerCtrl.playNext());
        byId('download-surah-btn')?.addEventListener('click', () => this.playerCtrl.downloadFullSurahAudio());
        byId('auto-scroll-btn')?.addEventListener('click', () => this.playerCtrl.toggleAutoScroll());
    }

    bindDrawerEvents() {
        const searchEl = byId('surah-search');
        searchEl?.addEventListener('input', (e) => this.surahCtrl.filterSurahs(e.target.value));
        byId('close-drawer-btn')?.addEventListener('click', () => togglePopup('surah-drawer', false));
        byId('clear-surah-search')?.addEventListener('click', () => {
            if (searchEl) searchEl.value = '';
            this.surahCtrl.filterSurahs('');
            searchEl?.focus();
        });
        document.querySelector('.drawer-filter-chips')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.drawer-filter-btn[data-revelation-filter]');
            if (btn) this.surahCtrl.setRevelationFilter(btn.dataset.revelationFilter, searchEl?.value || '');
        });
        byId('surah-list-container')?.addEventListener('click', (e) => {
            const item = e.target.closest('[data-surah-number]');
            if (!item) return;
            this.surahCtrl.loadSurah(Number(item.dataset.surahNumber), 0);
            togglePopup('surah-drawer', false);
        });
    }

    bindSettingsEvents() {
        const body = byId('settings-modal-body');
        if (!body) return;

        body.addEventListener('change', (e) => {
            const t = e.target;
            if (t.id === 'ui-lang-select') this.settingsCtrl.setUiLanguage(t.value);
            else if (t.id === 'trans-toggle') this.settingsCtrl.toggleTranslationVisibility(t.checked);
            else if (t.id === 'arabic-font-select') this.settingsCtrl.setArabicFont(t.value);
            else if (t.id === 'trans-font-select') this.settingsCtrl.setTransFont(t.value);
            else if (t.id === 'qari-select') this.settingsCtrl.setQari(t.value);
            else if (t.id === 'bismillah-toggle') this.settingsCtrl.setPlayBismillah(t.checked);
            else if (t.closest('#translations-checkbox-list') && t.type === 'checkbox') {
                this.settingsCtrl.toggleTranslation(t.value, t.checked);
            }
        });

        body.addEventListener('input', (e) => {
            const t = e.target;
            if (t.id === 'ar-size-slider') this.settingsCtrl.setFontSize('ar', t.value);
            else if (t.id === 'trans-size-slider') this.settingsCtrl.setFontSize('trans', t.value);
            else if (t.id === 'brightness-slider') this.settingsCtrl.setBrightness(t.value);
        });

        body.addEventListener('click', (e) => {
            const swatch = e.target.closest('.swatch[data-theme-value]');
            if (swatch) return this.settingsCtrl.setTheme(swatch.dataset.themeValue);
            if (e.target.id === 'reset-factory-btn') return this.settingsCtrl.resetFactory(this.playerCtrl);
            if (e.target.id === 'close-settings-btn') return togglePopup('settings-modal', false);
        });
    }

    bindStatsEvents() {
        byId('stats-modal-body')?.addEventListener('click', (e) => {
            if (e.target.id === 'reset-stats-btn') {
                this.state.resetStats();
                this.statsView.updateAll(this.state.get(), this.surahCtrl.api.getCacheCount());
                showToast(this.lang.t('toastStatsReset'), 'info');
            } else if (e.target.id === 'close-stats-btn') {
                togglePopup('stats-modal', false);
            }
        });
    }

    bindKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') return closeAllPopups();

            const tag = e.target?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (e.code === 'Space') {
                e.preventDefault();
                this.playerCtrl.togglePlayPause();
            } else if (e.key === 'ArrowRight') {
                document.documentElement.dir === 'rtl' ? this.playerCtrl.playPrev() : this.playerCtrl.playNext();
            } else if (e.key === 'ArrowLeft') {
                document.documentElement.dir === 'rtl' ? this.playerCtrl.playNext() : this.playerCtrl.playPrev();
            }
        });
    }
}