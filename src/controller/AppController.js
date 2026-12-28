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
        this.destroy();
        this.usageTimer = setInterval(() => {
            const nextSec = this.state.get().appUsageSeconds + 1;
            this.state.setState({ appUsageSeconds: nextSec });
            this.statsView.updateTime(nextSec);
        }, 1000);
    }

    destroy() {
        if (!this.usageTimer) return;
        clearInterval(this.usageTimer);
        this.usageTimer = null;
    }

    bindClicks(map) {
        Object.entries(map).forEach(([id, fn]) => byId(id)?.addEventListener('click', fn));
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
        this.bindClicks({
            'drawer-open-btn': () => this.openPopup('surah-drawer'),
            'stats-open-btn': () => this.openPopup('stats-modal'),
            'settings-open-btn': () => this.openPopup('settings-modal'),
            'prev-surah-btn': () => this.surahCtrl.navigateSurah(-1),
            'next-surah-btn': () => this.surahCtrl.navigateSurah(1),
            'last-read-badge': () => this.surahCtrl.resumeLastRead()
        });
        ['surah-drawer', 'settings-modal', 'stats-modal'].forEach((id) => {
            byId(id)?.addEventListener('click', (e) => { if (e.target.id === id) togglePopup(id, false); });
        });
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
            const { action } = btn.dataset;
            if (action === 'play-ayah') return this.playerCtrl.playAyahByIndex(index);
            if (action === 'copy-ayah') return this.surahCtrl.copyAyah(index);
            const st = this.state.get();
            const ayah = action === 'download-ayah' && st.currentAyahsData[index];
            if (ayah) this.playerCtrl.downloadAyahAudio(ayah.audio, `Surah_${st.currentSurah}_Ayah_${ayah.numberInSurah}`);
        });
    }

    bindPlayerEvents() {
        ['single', 'surah', 'khatm'].forEach((m) => byId(`mode-${m}`)?.addEventListener('click', () => this.playerCtrl.setPlayMode(m)));
        this.bindClicks({
            'playback-rate-btn': () => this.playerCtrl.cyclePlaybackRate(),
            'mute-btn': () => this.playerCtrl.toggleMute(),
            'stop-audio-btn': () => this.playerCtrl.stop(),
            'play-pause-btn': () => this.playerCtrl.togglePlayPause(),
            'prev-ayah-btn': () => this.playerCtrl.playPrev(),
            'next-ayah-btn': () => this.playerCtrl.playNext(),
            'download-surah-btn': () => this.playerCtrl.downloadFullSurahAudio(),
            'auto-scroll-btn': () => this.playerCtrl.toggleAutoScroll()
        });
        byId('volume-slider')?.addEventListener('input', (e) => this.playerCtrl.setVolume(e.target.value));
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
        document.querySelector('#surah-drawer .drawer-filter-chips')?.addEventListener('click', (e) => {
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
        const onChange = {
            'ui-lang-select': (t) => this.settingsCtrl.setUiLanguage(t.value),
            'trans-toggle': (t) => this.settingsCtrl.toggleTranslationVisibility(t.checked),
            'arabic-font-select': (t) => this.settingsCtrl.setArabicFont(t.value),
            'trans-font-select': (t) => this.settingsCtrl.setTransFont(t.value),
            'qari-select': (t) => this.settingsCtrl.setQari(t.value),
            'bismillah-toggle': (t) => this.settingsCtrl.setPlayBismillah(t.checked)
        };
        const onInput = {
            'ar-size-slider': (t) => this.settingsCtrl.setFontSize('ar', t.value),
            'trans-size-slider': (t) => this.settingsCtrl.setFontSize('trans', t.value),
            'brightness-slider': (t) => this.settingsCtrl.setBrightness(t.value),
            'trans-search-input': (t) => this.settingsCtrl.filterTranslations(t.value)
        };
        body.addEventListener('change', ({ target: t }) => (t.closest('#translations-checkbox-list') && t.type === 'checkbox'
            ? this.settingsCtrl.toggleTranslation(t.value, t.checked) : onChange[t.id]?.(t)));
        body.addEventListener('input', ({ target: t }) => onInput[t.id]?.(t));
        body.addEventListener('click', (e) => this.handleSettingsClick(e));
    }

    handleSettingsClick(e) {
        const tab = e.target.closest('[data-settings-tab]');
        if (tab) return this.settingsCtrl.setSettingsTab(tab.dataset.settingsTab);
        const chip = e.target.closest('[data-trans-lang]');
        if (chip) return this.settingsCtrl.setTranslationLangFilter(chip.dataset.transLang);
        if (e.target.closest('#clear-trans-search')) {
            const el = byId('trans-search-input');
            if (el) { el.value = ''; el.focus(); }
            return this.settingsCtrl.filterTranslations('');
        }
        if (e.target.closest('#reset-trans-default-btn')) return this.settingsCtrl.resetDefaultTranslation();
        const swatch = e.target.closest('.swatch[data-theme-value]');
        if (swatch) return this.settingsCtrl.setTheme(swatch.dataset.themeValue);
        if (e.target.closest('#reset-factory-btn')) return this.settingsCtrl.resetFactory(this.playerCtrl);
        if (e.target.closest('#close-settings-btn, #close-settings-x-btn')) togglePopup('settings-modal', false);
    }

    bindStatsEvents() {
        byId('stats-modal-body')?.addEventListener('click', ({ target }) => {
            if (target.id === 'close-stats-btn') return togglePopup('stats-modal', false);
            if (target.id !== 'reset-stats-btn') return;
            this.state.resetStats();
            this.statsView.updateAll(this.state.get(), this.surahCtrl.api.getCacheCount());
            showToast(this.lang.t('toastStatsReset'), 'info');
        });
    }

    bindKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') return closeAllPopups();
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;
            if (e.code === 'Space') { e.preventDefault(); return this.playerCtrl.togglePlayPause(); }
            const isRtl = document.documentElement.dir === 'rtl';
            if (e.key === 'ArrowRight') isRtl ? this.playerCtrl.playPrev() : this.playerCtrl.playNext();
            else if (e.key === 'ArrowLeft') isRtl ? this.playerCtrl.playNext() : this.playerCtrl.playPrev();
        });
    }
}