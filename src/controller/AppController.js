import { byId, closeAllPopups, initTooltips, showToast, togglePopup } from '../view/DomHelpers.js';

export class AppController {
    constructor({ stateModel, lang, surahController, playerController, settingsController, drawerView, statsView, helpView, marksRailView }) {
        Object.assign(this, {
            state: stateModel, lang, surahCtrl: surahController, playerCtrl: playerController,
            settingsCtrl: settingsController, drawerView, statsView, helpView, marksRailView, usageTimer: null
        });
    }

    async bootstrap() {
        this.lang.applyDocumentLocale();
        this.helpView?.renderShell?.();
        this.settingsCtrl.init();
        this.statsView.renderShell(); this.statsView.updateAll(this.state.get(), 0);
        this.playerCtrl.init(); this.bindGlobalEvents();
        this.startUsageTracker();

        const st = this.state.get();
        const startSurah = (st.resumeOnStart && st.lastReadBookmark?.surah) || st.currentSurah;
        const startIdx = st.resumeOnStart ? Math.max(0, (st.lastReadBookmark?.ayah || 1) - 1) : 0;
        if (st.resumeOnStart) this.state.setState({ currentSurah: startSurah, currentAyahIndex: startIdx });
        this.playerCtrl.playStartupBismillah();
        await this.surahCtrl.loadSurahsMeta();
        await this.surahCtrl.loadSurah(startSurah, startIdx, { preserveBookmark: true, scrollOnLoad: st.resumeOnStart && startIdx > 0 });
        const cur = this.state.get();
        this.playerCtrl.playerView.setCurrentAyahLabel(cur.currentAyahsData[cur.currentAyahIndex]?.numberInSurah || 1);
    }

    startUsageTracker() {
        this.destroy();
        this.usageTimer = setInterval(() => { const s = this.state.get().appUsageSeconds + 1; this.state.setState({ appUsageSeconds: s }); this.statsView.updateTime(s); }, 1000);
    }

    destroy() { clearInterval(this.usageTimer); this.usageTimer = null; }

    bindClicks(map) { Object.entries(map).forEach(([id, fn]) => byId(id)?.addEventListener('click', fn)); }

    openPopup(id) {
        if (!togglePopup(id) || id !== 'surah-drawer') return;
        const searchInput = byId('surah-search');
        this.surahCtrl.filterSurahs(searchInput?.value || '');
        this.drawerView.scrollToActiveSurah();
        setTimeout(() => searchInput?.focus(), 140);
    }

    bindGlobalEvents() {
        this.bindClicks({
            'drawer-open-btn': () => this.openPopup('surah-drawer'),
            'stats-open-btn': () => this.openPopup('stats-modal'),
            'settings-open-btn': () => this.openPopup('settings-modal'),
            'marks-sidebars-btn': () => this.settingsCtrl.toggleMarksSidebars(),
            'help-open-btn': () => this.openPopup('help-modal'),
            'prev-surah-btn': () => this.surahCtrl.navigateSurah(-1), 'next-surah-btn': () => this.surahCtrl.navigateSurah(1),
            'scroll-top-btn': () => this.surahCtrl.surahView.scrollPageTo('top'), 'scroll-bottom-btn': () => this.surahCtrl.surahView.scrollPageTo('bottom'),
            'scroll-ayah-btn': () => this.surahCtrl.surahView.highlightAyah(this.state.get().currentAyahIndex, true),
            'last-read-badge': async () => { await this.surahCtrl.resumeLastRead(); const s = this.state.get(); this.playerCtrl.playerView.setCurrentAyahLabel(s.currentAyahsData[s.currentAyahIndex]?.numberInSurah || 1); }
        });
        ['surah-drawer', 'stats-modal', 'help-modal'].forEach((id) => byId(id)?.addEventListener('click', (e) => { if (e.target?.id === id) togglePopup(id, false); }));
        byId('settings-modal')?.addEventListener('click', (e) => {
            const t = e.target;
            if (t?.id === 'settings-modal' || t?.closest?.('#close-settings-btn, #close-settings-x-btn')) return togglePopup('settings-modal', false);
            const audioBtn = t?.closest?.('[data-audio-mode]');
            if (audioBtn) { e.preventDefault(); e.stopPropagation(); this.settingsCtrl.setAudioMode(audioBtn.getAttribute('data-audio-mode')); }
        });
        byId('marks-legend-bar')?.addEventListener('click', (e) => { if (e.target.closest('#close-marks-legend-btn')) this.settingsCtrl.setMarksLegend(false); });
        byId('marks-sidebars')?.addEventListener('click', (e) => {
            const closeBtn = e.target?.closest?.('[data-close-rail]');
            if (closeBtn) { if (this.marksRailView?.hideRail(closeBtn.dataset.closeRail) === false) this.settingsCtrl.setMarksSidebars(false); return; }
            const foldEl = e.target?.closest?.('[data-fold-rail], .marks-rail.is-folded');
            const rid = foldEl?.dataset?.foldRail || foldEl?.dataset?.railId;
            if (rid) this.marksRailView?.foldRail(rid);
        });
        byId('active-status-bar')?.addEventListener('click', (e) => {
            const act = e.target?.closest?.('[data-status-action]')?.dataset.statusAction;
            if (act === 'cycle-audio') this.settingsCtrl.cycleAudioMode();
            else if (act === 'toggle-trans') this.settingsCtrl.toggleTranslationVisibility(!this.state.get().showTranslation);
            else if (act === 'cycle-marks') this.settingsCtrl.cycleMarksMode();
            else if (act === 'toggle-sidebars') this.settingsCtrl.toggleMarksSidebars();
            else if (act === 'open-reading') { this.settingsCtrl.setSettingsTab('reading'); this.openPopup('settings-modal'); }
        });
        this.surahCtrl.surahView.initScrollTracker();
        initTooltips();
        this.bindAyahListEvents();
        this.bindPlayerEvents();
        this.bindDrawerEvents();
        this.bindSettingsEvents();
        this.bindStatsEvents();
        this.bindHelpEvents();
        this.bindKeyboardShortcuts();
    }

    bindAyahListEvents() {
        byId('ayahs-container')?.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const idx = Number(btn.dataset.index);
            const act = btn.dataset.action;
            if (act === 'play-ayah') return this.playerCtrl.playAyahByIndex(idx);
            if (act === 'copy-ayah') return this.surahCtrl.copyAyah(idx);
            const st = this.state.get();
            const ayah = act === 'download-ayah' && st.currentAyahsData[idx];
            if (ayah) this.playerCtrl.downloadAyahAudio(ayah.audio, `Surah_${st.currentSurah}_Ayah_${ayah.numberInSurah}`);
        });
    }

    bindPlayerEvents() {
        ['single', 'surah', 'khatm'].forEach((m) => byId(`mode-${m}`)?.addEventListener('click', () => this.playerCtrl.setPlayMode(m)));
        this.bindClicks({
            'playback-rate-btn': () => this.playerCtrl.cyclePlaybackRate(), 'mute-btn': () => this.playerCtrl.toggleMute(),
            'stop-audio-btn': () => this.playerCtrl.stop(), 'play-pause-btn': () => this.playerCtrl.togglePlayPause(),
            'prev-ayah-btn': () => this.playerCtrl.playPrev(), 'next-ayah-btn': () => this.playerCtrl.playNext(),
            'download-surah-btn': () => this.playerCtrl.downloadFullSurahAudio(),
            'auto-scroll-btn': () => this.settingsCtrl.setAutoScroll(!this.state.get().autoScroll)
        });
        byId('volume-slider')?.addEventListener('input', (e) => this.playerCtrl.setVolume(e.target.value));
        byId('player-progress-track')?.addEventListener('click', (e) => { const r = e.currentTarget.getBoundingClientRect(); if (r.width > 0) this.playerCtrl.seekToRatio((e.clientX - r.left) / r.width); });
    }

    bindDrawerEvents() {
        const searchEl = byId('surah-search');
        searchEl?.addEventListener('input', (e) => this.surahCtrl.filterSurahs(e.target.value));
        this.bindClicks({ 'close-drawer-btn': () => togglePopup('surah-drawer', false), 'clear-surah-search': () => { if (searchEl) searchEl.value = ''; this.surahCtrl.filterSurahs(''); searchEl?.focus(); } });
        document.querySelector('#surah-drawer .drawer-filter-chips')?.addEventListener('click', (e) => { const btn = e.target.closest('.drawer-filter-btn[data-revelation-filter]'); if (btn) this.surahCtrl.setRevelationFilter(btn.dataset.revelationFilter, searchEl?.value || ''); });
        byId('surah-list-container')?.addEventListener('click', (e) => { const item = e.target.closest('[data-surah-number]'); if (item) { this.surahCtrl.loadSurah(Number(item.dataset.surahNumber), 0); togglePopup('surah-drawer', false); } });
    }

    bindSettingsEvents() {
        const body = byId('settings-modal-body');
        if (!body) return;
        const onChange = {
            'ui-lang-select': (t) => this.settingsCtrl.setUiLanguage(t.value), 'trans-toggle': (t) => this.settingsCtrl.toggleTranslationVisibility(t.checked),
            'arabic-font-select': (t) => this.settingsCtrl.setArabicFont(t.value), 'trans-font-select': (t) => this.settingsCtrl.setTransFont(t.value),
            'qari-select': (t) => this.settingsCtrl.setQari(t.value), 'bismillah-toggle': (t) => this.settingsCtrl.setPlayBismillah(t.checked),
            'resume-on-start-toggle': (t) => this.settingsCtrl.setResumeOnStart(t.checked), 'track-reading-toggle': (t) => this.settingsCtrl.setTrackLastRead(t.checked),
            'auto-scroll-toggle': (t) => this.settingsCtrl.setAutoScroll(t.checked), 'marks-glow-toggle': (t) => this.settingsCtrl.setMarksGlow(t.checked),
            'top-scroll-toggle': (t) => this.settingsCtrl.setTopScrollBar(t.checked), 'tooltips-toggle': (t) => this.settingsCtrl.setTooltips(t.checked)
        };
        const onInput = {
            'ar-size-slider': (t) => this.settingsCtrl.setFontSize('ar', t.value), 'trans-size-slider': (t) => this.settingsCtrl.setFontSize('trans', t.value),
            'brightness-slider': (t) => this.settingsCtrl.setBrightness(t.value), 'trans-search-input': (t) => this.settingsCtrl.filterTranslations(t.value),
            'marks-scale-slider': (t) => this.settingsCtrl.setMarksScale(t.value)
        };
        body.addEventListener('change', ({ target: t }) => (t.closest('#translations-checkbox-list') && t.type === 'checkbox'
            ? this.settingsCtrl.toggleTranslation(t.value, t.checked) : onChange[t.id]?.(t)));
        body.addEventListener('input', ({ target: t }) => (t.dataset.markColor ? this.settingsCtrl.setMarkColor(t.dataset.markColor, t.value) : onInput[t.id]?.(t)));
        body.addEventListener('click', (e) => this.handleSettingsClick(e));
    }

    handleSettingsClick(e) {
        const el = e.target;
        if (!el?.closest) return;
        const tab = el.closest('[data-settings-tab]');
        if (tab) return this.settingsCtrl.setSettingsTab(tab.dataset.settingsTab);
        const chip = el.closest('[data-trans-lang]');
        if (chip) return this.settingsCtrl.setTranslationLangFilter(chip.dataset.transLang);
        const markMode = el.closest('[data-marks-mode]');
        if (markMode) return this.settingsCtrl.setMarksMode(markMode.dataset.marksMode);
        const guideModel = el.closest('[data-marks-guide]');
        if (guideModel) return this.settingsCtrl.setMarksGuideModel(guideModel.dataset.marksGuide);
        if (el.closest('#clear-trans-search')) { const inp = byId('trans-search-input'); if (inp) { inp.value = ''; inp.focus(); } return this.settingsCtrl.filterTranslations(''); }
        if (el.closest('#reset-trans-default-btn')) return this.settingsCtrl.resetDefaultTranslation();
        if (el.closest('#reset-mark-colors-btn')) return this.settingsCtrl.resetMarkColors();
        const swatch = el.closest('.swatch[data-theme-value]');
        if (swatch) return this.settingsCtrl.setTheme(swatch.dataset.themeValue);
        if (el.closest('#reset-factory-btn')) return this.settingsCtrl.resetFactory(this.playerCtrl);
        if (el.closest('#close-settings-btn, #close-settings-x-btn')) togglePopup('settings-modal', false);
    }

    bindStatsEvents() {
        byId('stats-modal-body')?.addEventListener('click', ({ target }) => {
            if (target?.closest?.('#close-stats-btn')) return togglePopup('stats-modal', false);
            if (!target?.closest?.('#reset-stats-btn')) return;
            this.state.resetStats();
            this.statsView.updateAll(this.state.get(), this.surahCtrl.api.getCacheCount());
            showToast(this.lang.t('toastStatsReset'), 'info');
        });
    }
    bindHelpEvents() {
        byId('help-modal-body')?.addEventListener('click', ({ target: t }) => {
            if (t?.closest?.('#close-help-btn, #close-help-x-btn')) return togglePopup('help-modal', false);
            const tab = t?.closest?.('[data-help-tab]');
            if (tab) return this.helpView?.setActiveTab(tab.dataset.helpTab);
            if (t?.closest?.('#help-toggle-rails-btn')) this.settingsCtrl.toggleMarksSidebars();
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