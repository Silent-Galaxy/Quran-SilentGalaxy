import {
    ARABIC_FONTS,
    AVAILABLE_QARIS,
    AVAILABLE_TRANSLATIONS,
    DEFAULT_PREFERENCES,
    QARI_GROUPS,
    THEME_SWATCHES,
    TRANS_FONTS
} from '../model/ConfigModel.js';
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
        return QARI_GROUPS.map((grp) => {
            const options = AVAILABLE_QARIS
                .filter((q) => q.group === grp.id)
                .map((q) => `<option value="${escapeHtml(q.id)}">${escapeHtml(q.label)}</option>`)
                .join('');
            return `<optgroup label="${escapeHtml(this.lang.t(grp.labelKey))}">${options}</optgroup>`;
        }).join('');
    }

    renderShell() {
        const container = byId('settings-modal-body');
        if (!container) return;

        const t = (k) => escapeHtml(this.lang.t(k));
        const mapOpts = (list, valKey, txtKey) => list
            .map((x) => `<option value="${escapeHtml(x[valKey])}">${escapeHtml(x[txtKey])}</option>`)
            .join('');

        const swatchesHtml = THEME_SWATCHES
            .map((s) => `<div class="swatch" data-theme-value="${escapeHtml(s.id)}" style="background:${s.color};" title="${escapeHtml(s.title)}"></div>`)
            .join('');

        const previewArabicHtml = formatArabicWithColoredSymbols(
            `${this.lang.t('previewArabicSample')} \u06D6`,
            (k) => this.lang.t(k)
        );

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

    setTranslationQuery(query, selectedTranslations) {
        this.transQuery = String(query || '');
        const clearBtn = byId('clear-trans-search');
        if (clearBtn) clearBtn.classList.toggle('visible', Boolean(this.transQuery.trim()));
        this.renderTranslationCheckboxes(selectedTranslations);
    }

    setTranslationLangFilter(langCode, selectedTranslations) {
        this.transLangFilter = langCode || 'all';
        document.querySelectorAll('#settings-modal-body [data-trans-lang]').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.transLang === this.transLangFilter);
        });
        this.renderTranslationCheckboxes(selectedTranslations);
    }

    setTranslationSectionDisabled(disabled) {
        const body = byId('trans-section-body');
        if (body) body.classList.toggle('is-disabled', Boolean(disabled));
    }

    renderTranslationCheckboxes(selectedTranslations) {
        const badge = byId('trans-active-badge');
        if (badge) {
            badge.textContent = this.lang.t('activeTransCount', {
                count: this.lang.formatNumber(selectedTranslations.length)
            });
        }
        const resetBtn = byId('reset-trans-default-btn');
        if (resetBtn) {
            const defId = DEFAULT_PREFERENCES.selectedTranslations[0];
            resetBtn.disabled = selectedTranslations.length === 1 && selectedTranslations[0] === defId;
        }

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
            'brightness-slider': state.brightness
        };
        const checks = {
            'trans-toggle': state.showTranslation,
            'bismillah-toggle': state.playBismillahOnStart,
            'resume-on-start-toggle': state.resumeOnStart,
            'track-reading-toggle': state.trackLastRead,
            'auto-scroll-toggle': state.autoScroll
        };
        Object.entries(vals).forEach(([id, v]) => { const el = byId(id); if (el) el.value = String(v); });
        Object.entries(checks).forEach(([id, v]) => { const el = byId(id); if (el) el.checked = Boolean(v); });
        this.setTranslationSectionDisabled(!state.showTranslation);
        this.renderTranslationCheckboxes(state.selectedTranslations);
        this.applyTheme(state.theme);
        this.applyTypography(state);
        this.applyBrightness(state.brightness);
    }

    syncAutoScroll(enabled) {
        const el = byId('auto-scroll-toggle');
        if (el) el.checked = Boolean(enabled);
    }

    applyTheme(themeName) {
        if (themeName) document.body.setAttribute('data-theme', themeName);
        else document.body.removeAttribute('data-theme');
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