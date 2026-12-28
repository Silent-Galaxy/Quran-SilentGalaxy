import {
    ARABIC_FONTS,
    AVAILABLE_QARIS,
    AVAILABLE_TRANSLATIONS,
    THEME_SWATCHES,
    TRANS_FONTS
} from '../model/ConfigModel.js';
import { escapeHtml } from '../model/TajweedParserModel.js';
import { byId } from './DomHelpers.js';

export class SettingsView {
    constructor(languageManager) {
        this.lang = languageManager;
    }

    renderShell() {
        const container = byId('settings-modal-body');
        if (!container) return;

        const t = (k) => escapeHtml(this.lang.t(k));
        const localeOptions = this.lang.getAvailableLocales()
            .map((l) => `<option value="${escapeHtml(l.code)}">${escapeHtml(l.name)}</option>`)
            .join('');
        const arFontOpts = ARABIC_FONTS
            .map((f) => `<option value="${escapeHtml(f.value)}">${escapeHtml(f.label)}</option>`)
            .join('');
        const trFontOpts = TRANS_FONTS
            .map((f) => `<option value="${escapeHtml(f.value)}">${escapeHtml(f.label)}</option>`)
            .join('');
        const qariOpts = AVAILABLE_QARIS
            .map((q) => `<option value="${escapeHtml(q.id)}">${escapeHtml(q.label)}</option>`)
            .join('');
        const swatchesHtml = THEME_SWATCHES
            .map((s) => `<div class="swatch" data-theme-value="${escapeHtml(s.id)}" style="background:${s.color};" title="${escapeHtml(s.title)}"></div>`)
            .join('');

        container.innerHTML = `
            <h3 class="modal-title"><i class="fa-solid fa-sliders"></i> <span>${t('settingsTitle')}</span></h3>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-globe"></i> <span>${t('uiLangSection')}</span></div>
                <label class="setting-label" for="ui-lang-select">${t('uiLangLabel')}</label>
                <select id="ui-lang-select" class="m3-select">${localeOptions}</select>
            </div>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-language"></i> <span>${t('transSection')}</span></div>
                <div class="setting-row">
                    <span class="setting-label">${t('showTransLabel')}</span>
                    <label class="m3-switch"><input type="checkbox" id="trans-toggle"><span class="m3-slider"></span></label>
                </div>
                <p class="setting-hint">${t('transHint')}</p>
                <div class="trans-checkbox-grid" id="translations-checkbox-list"></div>
            </div>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-font"></i> <span>${t('fontsSection')}</span></div>
                <div style="margin-bottom: 10px;">
                    <label class="setting-label" for="arabic-font-select">${t('arFontLabel')}</label>
                    <select id="arabic-font-select" class="m3-select">${arFontOpts}</select>
                </div>
                <div>
                    <label class="setting-label" for="trans-font-select">${t('transFontLabel')}</label>
                    <select id="trans-font-select" class="m3-select">${trFontOpts}</select>
                </div>
                <div class="range-wrapper">
                    <div class="range-header"><span>${t('arSizeLabel')}</span><span id="ar-font-val">28px</span></div>
                    <input type="range" id="ar-size-slider" min="18" max="46" value="28">
                </div>
                <div class="range-wrapper">
                    <div class="range-header"><span>${t('transSizeLabel')}</span><span id="trans-font-val">16px</span></div>
                    <input type="range" id="trans-size-slider" min="12" max="28" value="16">
                </div>
            </div>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-microphone"></i> <span>${t('qariSection')}</span></div>
                <select id="qari-select" class="m3-select">${qariOpts}</select>
                <div class="setting-row" style="margin-top: 8px;">
                    <span class="setting-label">${t('playBismillahLabel')}</span>
                    <label class="m3-switch"><input type="checkbox" id="bismillah-toggle"><span class="m3-slider"></span></label>
                </div>
            </div>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-palette"></i> <span>${t('themeSection')}</span></div>
                <div class="range-wrapper">
                    <div class="range-header"><span>${t('brightnessLabel')}</span><span id="brightness-val">100%</span></div>
                    <input type="range" id="brightness-slider" min="15" max="100" value="100">
                </div>
                <label class="setting-label" style="margin-top:8px;">${t('paletteLabel')}</label>
                <div class="theme-swatches" id="theme-swatches">${swatchesHtml}</div>
            </div>

            <div class="modal-footer-actions">
                <button class="btn-text" id="reset-factory-btn" type="button" style="flex:1;">${t('resetFactoryBtn')}</button>
                <button class="btn-text btn-primary" id="close-settings-btn" type="button" style="flex:1;">${t('closeBtn')}</button>
            </div>
        `;
    }

    renderTranslationCheckboxes(selectedTranslations) {
        const container = byId('translations-checkbox-list');
        if (!container) return;

        const fragment = document.createDocumentFragment();
        Object.entries(AVAILABLE_TRANSLATIONS).forEach(([id, meta]) => {
            const isChecked = selectedTranslations.includes(id);
            const label = document.createElement('label');
            label.className = `trans-check-card ${isChecked ? 'checked' : ''}`;
            label.innerHTML = `
                <input type="checkbox" value="${escapeHtml(id)}" ${isChecked ? 'checked' : ''}>
                <span>${escapeHtml(meta.name)}</span>
            `;
            fragment.appendChild(label);
        });
        container.replaceChildren(fragment);
    }

    syncInputs(state) {
        const assignVal = (id, val) => { const el = byId(id); if (el) el.value = String(val); };
        assignVal('ui-lang-select', state.uiLang);
        assignVal('qari-select', state.qari);
        assignVal('arabic-font-select', state.arabicFont);
        assignVal('trans-font-select', state.transFont);
        assignVal('ar-size-slider', state.arabicSize);
        assignVal('trans-size-slider', state.transSize);
        assignVal('brightness-slider', state.brightness);

        const transToggle = byId('trans-toggle');
        if (transToggle) transToggle.checked = Boolean(state.showTranslation);

        const bismillahToggle = byId('bismillah-toggle');
        if (bismillahToggle) bismillahToggle.checked = Boolean(state.playBismillahOnStart);

        this.renderTranslationCheckboxes(state.selectedTranslations);
        this.applyTheme(state.theme);
        this.applyTypography(state);
        this.applyBrightness(state.brightness);
    }

    applyTheme(themeName) {
        if (themeName) {
            document.body.setAttribute('data-theme', themeName);
        } else {
            document.body.removeAttribute('data-theme');
        }
        document.querySelectorAll('#theme-swatches .swatch').forEach((el) => {
            el.classList.toggle('selected', el.dataset.themeValue === (themeName || ''));
        });
    }

    applyTypography(state) {
        const rootStyle = document.documentElement.style;
        rootStyle.setProperty('--font-ar', state.arabicFont);
        rootStyle.setProperty('--font-trans', state.transFont);
        rootStyle.setProperty('--arabic-size', `${state.arabicSize}px`);
        rootStyle.setProperty('--trans-size', `${state.transSize}px`);

        const arVal = byId('ar-font-val');
        const trVal = byId('trans-font-val');
        if (arVal) arVal.textContent = `${state.arabicSize}px`;
        if (trVal) trVal.textContent = `${state.transSize}px`;
    }

    applyBrightness(val) {
        const num = Math.min(100, Math.max(15, Number(val) || 100));
        const overlay = byId('brightness-overlay');
        const label = byId('brightness-val');
        if (overlay) overlay.style.opacity = String(((100 - num) / 100) * 0.85);
        if (label) label.textContent = `${num}%`;
    }
}