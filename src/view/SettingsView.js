import { ARABIC_FONTS, AVAILABLE_QARIS, AVAILABLE_TRANSLATIONS, DEFAULT_PREFERENCES, QARI_GROUPS, THEME_SWATCHES, TRANS_FONTS } from '../model/ConfigModel.js';
import { escapeHtml, formatArabicWithColoredSymbols, normalizeSearchText } from '../model/TajweedParserModel.js';
import { byId } from './DomHelpers.js';
import { buildSettingsShellHtml } from './SettingsTemplate.js';

export class SettingsView {
    constructor(languageManager) {
        this.lang = languageManager;
        this.activeTab = 'reading';
        this.transQuery = '';
        this.transLangFilter = 'all';
    }

    buildQariOptionsHtml() {
        return QARI_GROUPS.map((grp) => `<optgroup label="${escapeHtml(this.lang.t(grp.labelKey))}">${AVAILABLE_QARIS.filter((q) => q.group === grp.id).map((q) => `<option value="${escapeHtml(q.id)}">${escapeHtml(q.label)}</option>`).join('')}</optgroup>`).join('');
    }

    renderShell() {
        const container = byId('settings-modal-body');
        if (!container) return;
        const t = (k) => escapeHtml(this.lang.t(k));
        const mapOpts = (list, v, k) => list.map((x) => `<option value="${escapeHtml(x[v])}">${escapeHtml(x[k])}</option>`).join('');
        const swatchesHtml = THEME_SWATCHES.map((s) => `<div class="swatch" data-theme-value="${escapeHtml(s.id)}" style="background:${s.color};" title="${escapeHtml(s.title)}"></div>`).join('');
        const previewArabicHtml = formatArabicWithColoredSymbols(`${this.lang.t('previewArabicSample')} \u06D6 \u06D7 \u06D8 \u06D9 \u06DA \u06E9`, (k) => this.lang.t(k));
        container.innerHTML = buildSettingsShellHtml(t, {
            localeOptions: mapOpts(this.lang.getAvailableLocales(), 'code', 'name'),
            arFontOpts: mapOpts(ARABIC_FONTS, 'value', 'label'),
            trFontOpts: mapOpts(TRANS_FONTS, 'value', 'label'),
            qariOpts: this.buildQariOptionsHtml(),
            
            swatchesHtml,
            activeTab: this.activeTab,
            transQuery: escapeHtml(this.transQuery),
            transLangFilter: this.transLangFilter,
            previewArabicHtml,
            previewTextDir: escapeHtml(this.lang.getLocaleMeta().dir)
        });
    }

    setActiveTab(tabId) {
        this.activeTab = tabId || 'reading';
        document.querySelectorAll('#settings-modal-body [data-settings-tab]').forEach((btn) => {
            const active = btn.dataset.settingsTab === this.activeTab;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('#settings-modal-body [data-settings-panel]').forEach((panel) => {
            panel.classList.toggle('active', panel.dataset.settingsPanel === this.activeTab);
        });
    }

    setTranslationQuery(query, selected) {
        this.transQuery = String(query || '');
        byId('clear-trans-search')?.classList.toggle('visible', Boolean(this.transQuery.trim()));
        this.renderTranslationCheckboxes(selected);
    }

    setTranslationLangFilter(langCode, selected) {
        this.transLangFilter = langCode || 'all';
        document.querySelectorAll('#settings-modal-body [data-trans-lang]').forEach((b) => b.classList.toggle('active', b.dataset.transLang === this.transLangFilter));
        this.renderTranslationCheckboxes(selected);
    }

    setTranslationSectionDisabled(disabled) { byId('trans-section-body')?.classList.toggle('is-disabled', Boolean(disabled)); }

    renderTranslationCheckboxes(selectedTranslations) {
        if (byId('trans-active-badge')) byId('trans-active-badge').textContent = this.lang.t('activeTransCount', { count: this.lang.formatNumber(selectedTranslations.length) });
        if (byId('reset-trans-default-btn')) byId('reset-trans-default-btn').disabled = selectedTranslations.length === 1 && selectedTranslations[0] === DEFAULT_PREFERENCES.selectedTranslations[0];

        const container = byId('translations-checkbox-list');
        if (!container) return;

        const normQuery = normalizeSearchText(this.transQuery);
        const items = Object.entries(AVAILABLE_TRANSLATIONS).filter(([id, meta]) => {
            if (this.transLangFilter !== 'all' && meta.lang !== this.transLangFilter) return false;
            return !normQuery || normalizeSearchText(`${meta.name} ${id}`).includes(normQuery);
        });

        if (!items.length) {
            container.innerHTML = `<p class="setting-hint trans-empty-state">${escapeHtml(this.lang.t('noTranslationMatch'))}</p>`;
            return;
        }

        const fragment = document.createDocumentFragment();
        items.forEach(([id, meta]) => {
            const isChecked = selectedTranslations.includes(id);
            const label = document.createElement('label');
            label.className = `trans-check-card ${isChecked ? 'checked' : ''}`;
            label.innerHTML = `
                <input type="checkbox" value="${escapeHtml(id)}" ${isChecked ? 'checked' : ''}>
                <span class="trans-card-name">${escapeHtml(meta.name)}</span>
                <span class="trans-lang-pill">${escapeHtml(meta.lang.toUpperCase())}</span>
            `;
            fragment.appendChild(label);
        });
        container.replaceChildren(fragment);
    }

    syncInputs(state) {
        const vals = {
            'ui-lang-select': state.uiLang, 'qari-select': state.qari,
            'arabic-font-select': state.arabicFont, 'trans-font-select': state.transFont,
            'ar-size-slider': state.arabicSize, 'trans-size-slider': state.transSize,
            'brightness-slider': state.brightness, 'marks-scale-slider': state.marksScale
        };
        const checks = {
            'trans-toggle': state.showTranslation, 'bismillah-toggle': state.playBismillahOnStart,
            'resume-on-start-toggle': state.resumeOnStart, 'track-reading-toggle': state.trackLastRead,
            'auto-scroll-toggle': state.autoScroll, 'marks-glow-toggle': state.marksGlow,
            'top-scroll-toggle': state.showTopScrollBar, 'tooltips-toggle': state.showTooltips
        };
        Object.entries(vals).forEach(([id, v]) => { const el = byId(id); if (el) el.value = String(v); });
        Object.entries(checks).forEach(([id, v]) => { const el = byId(id); if (el) el.checked = Boolean(v); });
        this.setTranslationSectionDisabled(!state.showTranslation);
        this.renderTranslationCheckboxes(state.selectedTranslations);
        this.applyTheme(state.theme);
        this.applyTypography(state);
        this.applyBrightness(state.brightness);
        this.applyQuranMarks(state);
        this.applyUiControls(state);
        this.syncAudioMode(state);
        this.syncMarksGuideModel(state);
    }

    syncAutoScroll(enabled) { if (byId('auto-scroll-toggle')) byId('auto-scroll-toggle').checked = Boolean(enabled); }

    syncAudioMode(state) {
        const isBundled = state.qari === 'fa.hedayatfarfooladvand';
        const activeMode = isBundled ? 'none' : (state.spokenTranslation || 'none');
        if (byId('qari-select')) byId('qari-select').value = state.qari;
        document.querySelectorAll('#settings-modal-body [data-audio-mode]').forEach((b) => {
            const on = !isBundled && (b.getAttribute?.('data-audio-mode') ?? b.dataset?.audioMode) === activeMode;
            b.classList.toggle('active', on);
            b.setAttribute('aria-checked', String(on));
        });
        const box = byId('audio-mode-summary');
        const target = box?.querySelector?.('span') || box;
        if (!target) return;
        const qariShort = AVAILABLE_QARIS.find((q) => q.id === state.qari)?.short || state.qari;
        if (isBundled) target.textContent = this.lang.t('audioNowBundled');
        else if (activeMode === 'fa.fooladvand') target.textContent = this.lang.t('audioNowSequence', { qari: qariShort, trans: this.lang.t('spokenTransPlayingFooladvand') });
        else if (activeMode === 'fa.makarem') target.textContent = this.lang.t('audioNowSequence', { qari: qariShort, trans: this.lang.t('spokenTransPlayingMakarem') });
        else target.textContent = this.lang.t('audioNowArabic', { qari: qariShort });
    }

    applyTheme(themeName) {
        if (themeName) document.body.setAttribute('data-theme', themeName);
        else document.body.removeAttribute('data-theme');
        document.querySelectorAll('#theme-swatches .swatch').forEach((el) => {
            el.classList.toggle('selected', el.dataset.themeValue === (themeName || ''));
        });
    }

    applyTypography(s) {
        const rs = document.documentElement.style;
        rs.setProperty('--font-ar', s.arabicFont);
        rs.setProperty('--font-trans', s.transFont);
        rs.setProperty('--arabic-size', `${s.arabicSize}px`);
        rs.setProperty('--trans-size', `${s.transSize}px`);
        if (byId('ar-font-val')) byId('ar-font-val').textContent = `${s.arabicSize}px`;
        if (byId('trans-font-val')) byId('trans-font-val').textContent = `${s.transSize}px`;
    }

    applyBrightness(val) {
        const num = Math.min(100, Math.max(15, Number(val) || 100));
        if (byId('brightness-overlay')) byId('brightness-overlay').style.opacity = String(((100 - num) / 100) * 0.85);
        if (byId('brightness-val')) byId('brightness-val').textContent = `${num}%`;
    }

    applyQuranMarks(s) {
        const mode = s.marksMode || 'vivid';
        document.body.setAttribute('data-marks-mode', mode);
        document.body.classList?.toggle('marks-glow', Boolean(s.marksGlow));
        const rs = document.documentElement.style;
        rs.setProperty('--mark-scale', String(s.marksScale || 1.1));
        Object.entries(s.markColors || {}).forEach(([k, c]) => rs.setProperty(`--mark-color-${k}`, c));
        document.querySelectorAll('#settings-modal-body [data-marks-mode]').forEach((b) => b.classList.toggle('active', b.dataset.marksMode === mode));
        Object.entries(s.markColors || {}).forEach(([k, c]) => { const el = document.querySelector(`[data-mark-color="${k}"]`); if (el) el.value = c; });
        if (byId('marks-scale-val')) byId('marks-scale-val').textContent = this.lang.formatPercent(s.marksScale || 1.1);
        byId('marks-custom-body')?.classList.toggle('is-disabled', mode === 'hidden');
        byId('marks-colors-wrap')?.classList.toggle('is-disabled', mode !== 'vivid' && mode !== 'classic');
    }

    syncMarksGuideModel(s) {
        const active = s.showMarksSidebars ? 'sidebars' : (s.showMarksLegend ? 'banner' : 'off');
        document.querySelectorAll('#settings-modal-body [data-marks-guide]').forEach((b) => {
            const on = b.dataset.marksGuide === active;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', String(on));
        });
    }

    applyUiControls(s) {
        document.body.classList?.toggle('hide-top-scroll', !s.showTopScrollBar);
        document.body.setAttribute('data-tooltips-disabled', s.showTooltips ? '0' : '1');
        if (!s.showTooltips) byId('m3-tooltip')?.classList?.remove('show');
    }
}