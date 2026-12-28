import { AVAILABLE_QARIS, DEFAULT_MARK_COLORS, DEFAULT_PREFERENCES, MARKS_MODES } from '../model/ConfigModel.js';
import { STORAGE_KEYS } from '../model/StorageModel.js';
import { showToast } from '../view/DomHelpers.js';

export class SettingsController {
    constructor(deps) {
        Object.assign(this, {
            state: deps.stateModel, audio: deps.audioModel, settingsView: deps.settingsView,
            surahView: deps.surahView, playerView: deps.playerView, drawerView: deps.drawerView,
            statsView: deps.statsView, lang: deps.lang, surahController: deps.surahController,
            playerController: deps.playerController, statusBarView: deps.statusBarView, helpView: deps.helpView, marksRailView: deps.marksRailView
        });
    }

    refreshStatus() { this.statusBarView?.render(this.state.get()); }

    init() {
        this.settingsView.renderShell();
        this.settingsView.syncInputs(this.state.get());
        this.marksRailView?.render(this.state.get().showMarksSidebars);
        this.refreshStatus();
    }

    refreshLocalizedViews() {
        const st = this.state.get();
        this.lang.applyDocumentLocale();
        this.settingsView.renderShell();
        this.settingsView.syncInputs(st);
        this.statsView.renderShell();
        this.helpView?.renderShell();
        this.statsView.updateAll(st, this.surahController.api.getCacheCount());
        this.drawerView.renderSurahList(st.surahsMeta, st.currentSurah);
        this.surahController.renderCurrentSurah();
        this.playerView.setQariLabel(st.qari);
        this.playerView.setCurrentAyahLabel(st.currentAyahsData[st.currentAyahIndex]?.numberInSurah || 1);
        this.playerView.updateVolumeUI(st.volume, false);
        this.marksRailView?.render(st.showMarksSidebars);
        this.refreshStatus();
    }

    setUiLanguage(langCode) { if (this.lang.setLocale(langCode)) { this.state.setPreference('uiLang', STORAGE_KEYS.UI_LANG, langCode); this.refreshLocalizedViews(); } }
    setSettingsTab(tabId) { this.settingsView.setActiveTab(tabId); }
    filterTranslations(query) { this.settingsView.setTranslationQuery(query, this.state.get().selectedTranslations); }
    setTranslationLangFilter(langCode) { this.settingsView.setTranslationLangFilter(langCode, this.state.get().selectedTranslations); }

    resetDefaultTranslation() {
        const st = this.state.get();
        const def = [...DEFAULT_PREFERENCES.selectedTranslations];
        if (st.selectedTranslations.length === 1 && st.selectedTranslations[0] === def[0]) return;
        this.state.setPreference('selectedTranslations', STORAGE_KEYS.SELECTED_TRANS, def, true);
        this.settingsView.renderTranslationCheckboxes(def);
        this.surahController.loadSurah(st.currentSurah, st.currentAyahIndex, { preserveBookmark: true });
        this.refreshStatus();
    }

    toggleTranslation(id, isChecked) {
        const st = this.state.get();
        let next = [...st.selectedTranslations];

        if (isChecked) {
            if (!next.includes(id)) next.push(id);
        } else {
            if (next.length <= 1) {
                showToast(this.lang.t('toastMinTranslation'), 'error');
                this.settingsView.renderTranslationCheckboxes(st.selectedTranslations);
                return;
            }
            next = next.filter((item) => item !== id);
        }

        this.state.setPreference('selectedTranslations', STORAGE_KEYS.SELECTED_TRANS, next, true);
        this.settingsView.renderTranslationCheckboxes(next);
        this.surahController.loadSurah(st.currentSurah, st.currentAyahIndex, { preserveBookmark: true });
        this.refreshStatus();
    }

    toggleTranslationVisibility(show) {
        this.state.setPreference('showTranslation', STORAGE_KEYS.SHOW_TRANS, Boolean(show));
        this.surahView.setTranslationVisibility(Boolean(show));
        this.settingsView.setTranslationSectionDisabled(!show);
        const tog = typeof document !== 'undefined' ? document.getElementById('trans-toggle') : null;
        if (tog) tog.checked = Boolean(show);
        this.refreshStatus();
    }

    setPlayBismillah(enabled) { this.state.setPreference('playBismillahOnStart', STORAGE_KEYS.PLAY_BISMILLAH, Boolean(enabled)); if (!enabled) this.audio?.stopBismillah(); }
    setResumeOnStart(enabled) { this.state.setPreference('resumeOnStart', STORAGE_KEYS.RESUME_ON_START, Boolean(enabled)); this.refreshStatus(); }
    setTrackLastRead(enabled) { this.state.setPreference('trackLastRead', STORAGE_KEYS.TRACK_LAST_READ, Boolean(enabled)); this.refreshStatus(); }
    setAutoScroll(enabled) { const v = Boolean(enabled); this.state.setPreference('autoScroll', STORAGE_KEYS.AUTO_SCROLL, v); this.playerView.setAutoScroll(v); this.settingsView.syncAutoScroll(v); }

    setMarksMode(mode) {
        this.state.setPreference('marksMode', STORAGE_KEYS.MARKS_MODE, mode);
        const st = this.state.get();
        this.settingsView.applyQuranMarks(st);
        this.surahView.renderMarksLegend(st.showMarksLegend, mode);
        this.refreshStatus();
    }
    cycleMarksMode() { this.setMarksMode(MARKS_MODES[(MARKS_MODES.indexOf(this.state.get().marksMode) + 1) % MARKS_MODES.length]); }
    setMarksScale(scale) { this.state.setPreference('marksScale', STORAGE_KEYS.MARKS_SCALE, Number(scale) || 1.1); this.settingsView.applyQuranMarks(this.state.get()); }
    setMarksGlow(enabled) { this.state.setPreference('marksGlow', STORAGE_KEYS.MARKS_GLOW, Boolean(enabled)); this.settingsView.applyQuranMarks(this.state.get()); }
    setMarksGuideModel(model, silent = false) {
        const mode = model === 'sidebars' || model === 'banner' ? model : 'off';
        const showSidebars = mode === 'sidebars';
        const showLegend = mode === 'banner';
        this.state.setPreference('showMarksSidebars', STORAGE_KEYS.MARKS_SIDEBARS, showSidebars);
        this.state.setPreference('showMarksLegend', STORAGE_KEYS.MARKS_LEGEND, showLegend);
        if (showSidebars) this.marksRailView?.resetHidden?.();
        this.marksRailView?.render(showSidebars);
        this.surahView.renderMarksLegend(showLegend, this.state.get().marksMode);
        this.settingsView.syncMarksGuideModel?.(this.state.get());
        this.refreshStatus();
        if (!silent) {
            const k = mode === 'sidebars' ? 'marksGuideSidebars' : mode === 'banner' ? 'marksGuideBanner' : 'marksGuideOff';
            showToast(`${this.lang.t('marksGuideLabel')} ${this.lang.t(k)}`, 'info', 1800);
        }
    }
    setMarksLegend(enabled) { this.setMarksGuideModel(enabled ? 'banner' : (this.state.get().showMarksSidebars ? 'sidebars' : 'off')); }
    setMarksSidebars(enabled) { this.setMarksGuideModel(enabled ? 'sidebars' : (this.state.get().showMarksLegend ? 'banner' : 'off')); }
    toggleMarksSidebars() { this.setMarksGuideModel(this.state.get().showMarksSidebars ? 'off' : 'sidebars'); }
    setMarkColor(key, hex) { this.state.setPreference('markColors', STORAGE_KEYS.MARK_COLORS, { ...this.state.get().markColors, [key]: hex }, true); this.settingsView.applyQuranMarks(this.state.get()); }
    resetMarkColors() { this.state.setPreference('markColors', STORAGE_KEYS.MARK_COLORS, { ...DEFAULT_MARK_COLORS }, true); this.settingsView.applyQuranMarks(this.state.get()); }
    setArabicFont(f) { this.state.setPreference('arabicFont', STORAGE_KEYS.AR_FONT, f); this.settingsView.applyTypography(this.state.get()); }
    setTransFont(f) { this.state.setPreference('transFont', STORAGE_KEYS.TRANS_FONT, f); this.settingsView.applyTypography(this.state.get()); }
    setFontSize(type, size) { this.state.setPreference(type === 'ar' ? 'arabicSize' : 'transSize', type === 'ar' ? STORAGE_KEYS.AR_SIZE : STORAGE_KEYS.TRANS_SIZE, Number(size)); this.settingsView.applyTypography(this.state.get()); }
    setBrightness(val) { const n = Number(val); this.state.setPreference('brightness', STORAGE_KEYS.BRIGHTNESS, n); this.settingsView.applyBrightness(n); }
    setTheme(t) { this.state.setPreference('theme', STORAGE_KEYS.THEME, t); this.settingsView.applyTheme(t); }
    setTopScrollBar(enabled) { this.state.setPreference('showTopScrollBar', STORAGE_KEYS.TOP_SCROLL_BAR, Boolean(enabled)); this.settingsView.applyUiControls(this.state.get()); }
    setTooltips(enabled) { this.state.setPreference('showTooltips', STORAGE_KEYS.SHOW_TOOLTIPS, Boolean(enabled)); this.settingsView.applyUiControls(this.state.get()); }

    async setAudioMode(mode) {
        const st = this.state.get();
        const wasPlaying = Boolean(this.audio && !this.audio.isPaused());
        const target = mode || 'none';
        const modeKey = target === 'fa.fooladvand' ? 'audioModeFooladvand' : target === 'fa.makarem' ? 'audioModeMakarem' : 'audioModeArabicOnly';
        const switchedQari = st.qari === 'fa.hedayatfarfooladvand';
        this.state.setPreference('spokenTranslation', STORAGE_KEYS.SPOKEN_TRANS, target);
        if (switchedQari) {
            this.state.setPreference('qari', STORAGE_KEYS.QARI, DEFAULT_PREFERENCES.qari);
            this.playerView.setQariLabel?.(DEFAULT_PREFERENCES.qari);
        }
        this.settingsView.syncAudioMode?.(this.state.get());
        this.refreshStatus();
        try {
            if (switchedQari) {
                const qShort = AVAILABLE_QARIS.find((q) => q.id === DEFAULT_PREFERENCES.qari)?.short || DEFAULT_PREFERENCES.qari;
                showToast(this.lang.t('audioSwitchedAuto', { mode: this.lang.t(modeKey), qari: qShort }), 'info', 3000);
                await this.surahController.loadSurah(st.currentSurah, st.currentAyahIndex, { preserveBookmark: true });
                await this.playerController?.applyAudioSettingsChange?.(wasPlaying);
            } else {
                this.playerController?.onAudioModeUpdated?.();
                showToast(this.lang.t(modeKey), 'info', 2000);
            }
        } catch { /* حفظ وضعیت انتخاب‌شده در صورت خطای شبکه */ }
    }

    cycleAudioMode() {
        const st = this.state.get();
        const order = ['none', 'fa.fooladvand', 'fa.makarem'];
        const cur = st.qari === 'fa.hedayatfarfooladvand' ? 'fa.fooladvand' : (st.spokenTranslation || 'none');
        return this.setAudioMode(order[(order.indexOf(cur) + 1) % order.length]);
    }

    setSpokenTranslation(transId) { return this.setAudioMode(transId || 'none'); }

    async setQari(qariId) {
        const st = this.state.get();
        const wasPlaying = Boolean(this.audio && !this.audio.isPaused());
        this.state.setPreference('qari', STORAGE_KEYS.QARI, qariId);
        if (qariId === 'fa.hedayatfarfooladvand') this.state.setPreference('spokenTranslation', STORAGE_KEYS.SPOKEN_TRANS, 'none');
        this.playerView.setQariLabel?.(qariId);
        this.settingsView.syncAudioMode?.(this.state.get());
        this.refreshStatus();
        await this.surahController.loadSurah(st.currentSurah, st.currentAyahIndex, { preserveBookmark: true });
        await this.playerController?.applyAudioSettingsChange?.(wasPlaying);
    }

    async resetFactory(playerController) {
        const pc = playerController || this.playerController;
        pc?.stop?.();
        pc?.audio?.clearSource?.();
        this.state.resetFactoryPreferences();
        const st = this.state.get();
        this.settingsView.syncInputs(st);
        this.surahView.setTranslationVisibility(st.showTranslation);
        this.surahView.renderMarksLegend(st.showMarksLegend, st.marksMode);
        this.marksRailView?.resetHidden?.();
        this.marksRailView?.render(st.showMarksSidebars);
        pc?.init?.();
        this.refreshStatus();
        await this.surahController.loadSurah(st.currentSurah, st.currentAyahIndex, { preserveBookmark: true });
        await pc?.applyAudioSettingsChange?.(false);
        showToast(this.lang.t('toastResetDone'), 'success');
    }
}