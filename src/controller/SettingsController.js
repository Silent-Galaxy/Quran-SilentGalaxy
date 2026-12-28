import { DEFAULT_MARK_COLORS, DEFAULT_PREFERENCES } from '../model/ConfigModel.js';
import { STORAGE_KEYS } from '../model/StorageModel.js';
import { showToast } from '../view/DomHelpers.js';

export class SettingsController {
    constructor({ stateModel, audioModel, settingsView, surahView, playerView, drawerView, statsView, lang, surahController }) {
        this.state = stateModel;
        this.audio = audioModel;
        this.settingsView = settingsView;
        this.surahView = surahView;
        this.playerView = playerView;
        this.drawerView = drawerView;
        this.statsView = statsView;
        this.lang = lang;
        this.surahController = surahController;
    }

    init() {
        this.settingsView.renderShell();
        this.settingsView.syncInputs(this.state.get());
    }

    refreshLocalizedViews() {
        const st = this.state.get();
        this.lang.applyDocumentLocale();
        this.settingsView.renderShell();
        this.settingsView.syncInputs(st);
        this.statsView.renderShell();
        this.statsView.updateAll(st, this.surahController.api.getCacheCount());
        this.drawerView.renderSurahList(st.surahsMeta, st.currentSurah);
        this.surahController.renderCurrentSurah();
        this.playerView.setQariLabel(st.qari);
        this.playerView.setCurrentAyahLabel(st.currentAyahsData[st.currentAyahIndex]?.numberInSurah || 1);
        this.playerView.updateVolumeUI(st.volume, false);
    }

    setUiLanguage(langCode) {
        if (!this.lang.setLocale(langCode)) return;
        this.state.setPreference('uiLang', STORAGE_KEYS.UI_LANG, langCode);
        this.refreshLocalizedViews();
    }

    setSettingsTab(tabId) {
        this.settingsView.setActiveTab(tabId);
    }

    filterTranslations(query) {
        this.settingsView.setTranslationQuery(query, this.state.get().selectedTranslations);
    }

    setTranslationLangFilter(langCode) {
        this.settingsView.setTranslationLangFilter(langCode, this.state.get().selectedTranslations);
    }

    resetDefaultTranslation() {
        const st = this.state.get();
        const def = [...DEFAULT_PREFERENCES.selectedTranslations];
        if (st.selectedTranslations.length === 1 && st.selectedTranslations[0] === def[0]) return;
        this.state.setPreference('selectedTranslations', STORAGE_KEYS.SELECTED_TRANS, def, true);
        this.settingsView.renderTranslationCheckboxes(def);
        this.surahController.loadSurah(st.currentSurah, st.currentAyahIndex);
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
        this.surahController.loadSurah(st.currentSurah, st.currentAyahIndex);
    }

    toggleTranslationVisibility(show) {
        this.state.setPreference('showTranslation', STORAGE_KEYS.SHOW_TRANS, show);
        this.surahView.setTranslationVisibility(show);
        this.settingsView.setTranslationSectionDisabled(!show);
    }

    setPlayBismillah(enabled) {
        this.state.setPreference('playBismillahOnStart', STORAGE_KEYS.PLAY_BISMILLAH, Boolean(enabled));
        if (!enabled) this.audio?.stopBismillah();
    }

    setResumeOnStart(enabled) {
        this.state.setPreference('resumeOnStart', STORAGE_KEYS.RESUME_ON_START, Boolean(enabled));
    }

    setTrackLastRead(enabled) {
        this.state.setPreference('trackLastRead', STORAGE_KEYS.TRACK_LAST_READ, Boolean(enabled));
    }

    setAutoScroll(enabled) {
        const val = Boolean(enabled);
        this.state.setPreference('autoScroll', STORAGE_KEYS.AUTO_SCROLL, val);
        this.playerView.setAutoScroll(val);
        this.settingsView.syncAutoScroll(val);
    }

    setMarksMode(mode) {
        this.state.setPreference('marksMode', STORAGE_KEYS.MARKS_MODE, mode);
        const st = this.state.get();
        this.settingsView.applyQuranMarks(st);
        this.surahView.renderMarksLegend(st.showMarksLegend, mode);
    }

    setMarksScale(scale) {
        this.state.setPreference('marksScale', STORAGE_KEYS.MARKS_SCALE, Number(scale) || 1.1);
        this.settingsView.applyQuranMarks(this.state.get());
    }

    setMarksGlow(enabled) {
        this.state.setPreference('marksGlow', STORAGE_KEYS.MARKS_GLOW, Boolean(enabled));
        this.settingsView.applyQuranMarks(this.state.get());
    }

    setMarksLegend(enabled) {
        const val = Boolean(enabled);
        this.state.setPreference('showMarksLegend', STORAGE_KEYS.MARKS_LEGEND, val);
        this.surahView.renderMarksLegend(val, this.state.get().marksMode);
        const toggle = document.getElementById('marks-legend-toggle');
        if (toggle) toggle.checked = val;
    }

    setMarkColor(key, hex) {
        const next = { ...this.state.get().markColors, [key]: hex };
        this.state.setPreference('markColors', STORAGE_KEYS.MARK_COLORS, next, true);
        this.settingsView.applyQuranMarks(this.state.get());
    }

    resetMarkColors() {
        this.state.setPreference('markColors', STORAGE_KEYS.MARK_COLORS, { ...DEFAULT_MARK_COLORS }, true);
        this.settingsView.applyQuranMarks(this.state.get());
    }

    setArabicFont(f) { this.state.setPreference('arabicFont', STORAGE_KEYS.AR_FONT, f); this.settingsView.applyTypography(this.state.get()); }
    setTransFont(f) { this.state.setPreference('transFont', STORAGE_KEYS.TRANS_FONT, f); this.settingsView.applyTypography(this.state.get()); }
    setFontSize(type, size) {
        this.state.setPreference(type === 'ar' ? 'arabicSize' : 'transSize', type === 'ar' ? STORAGE_KEYS.AR_SIZE : STORAGE_KEYS.TRANS_SIZE, Number(size));
        this.settingsView.applyTypography(this.state.get());
    }
    setQari(qariId) {
        const st = this.state.get();
        this.audio?.stopBismillah();
        this.state.setPreference('qari', STORAGE_KEYS.QARI, qariId);
        this.playerView.setQariLabel(qariId);
        this.surahController.loadSurah(st.currentSurah, st.currentAyahIndex);
    }
    setBrightness(val) { const n = Number(val); this.state.setPreference('brightness', STORAGE_KEYS.BRIGHTNESS, n); this.settingsView.applyBrightness(n); }
    setSpokenTranslation(transId) {
        this.state.setPreference('spokenTranslation', STORAGE_KEYS.SPOKEN_TRANS, transId || 'none');
    }
    setTheme(t) { this.state.setPreference('theme', STORAGE_KEYS.THEME, t); this.settingsView.applyTheme(t); }
    setTopScrollBar(enabled) {
        this.state.setPreference('showTopScrollBar', STORAGE_KEYS.TOP_SCROLL_BAR, Boolean(enabled));
        this.settingsView.applyUiControls(this.state.get());
    }
    setTooltips(enabled) {
        this.state.setPreference('showTooltips', STORAGE_KEYS.SHOW_TOOLTIPS, Boolean(enabled));
        this.settingsView.applyUiControls(this.state.get());
    }

    resetFactory(playerController) {
        this.state.resetFactoryPreferences();
        const st = this.state.get();
        this.settingsView.syncInputs(st);
        this.surahView.setTranslationVisibility(st.showTranslation);
        this.surahView.renderMarksLegend(st.showMarksLegend, st.marksMode);
        playerController.init();
        this.surahController.loadSurah(st.currentSurah, st.currentAyahIndex);
        showToast(this.lang.t('toastResetDone'), 'success');
    }
}