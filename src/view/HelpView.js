import { HELP_CONTENT } from '../language/helpContent.js';
import { escapeHtml, QURAN_RAIL_RECITE, QURAN_RAIL_STOPS } from '../model/TajweedParserModel.js';
import { byId } from './DomHelpers.js';

export class HelpView {
    constructor(languageManager) {
        this.lang = languageManager;
        this.activeTab = 'guide';
    }

    renderMarkGroup(titleKey, items) {
        const rows = items.map((it) => `
            <div class="help-mark-row">
                <span class="legend-glyph ${it.cls}" aria-hidden="true">${it.glyph}</span>
                <div class="help-mark-body">
                    <strong>${escapeHtml(this.lang.t(it.shortKey))}</strong>
                    <span>${escapeHtml(this.lang.t(it.labelKey))}</span>
                </div>
            </div>`).join('');
        return `<div class="setting-section"><div class="setting-section-title"><i class="fa-solid fa-highlighter"></i> <span>${escapeHtml(this.lang.t(titleKey))}</span></div><div class="help-marks-list">${rows}</div></div>`;
    }

    renderCard(card) {
        const body = card.items
            ? `<ul class="help-list">${card.items.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>`
            : `<div class="help-shortcuts-list">${(card.shortcuts || []).map(([k, d]) => `<div class="help-shortcut-row"><kbd class="help-kbd">${escapeHtml(k)}</kbd><span>${escapeHtml(d)}</span></div>`).join('')}</div>`;
        return `<div class="setting-section"><div class="setting-section-title"><i class="fa-solid ${escapeHtml(card.icon)}"></i> <span>${escapeHtml(card.heading)}</span></div>${body}</div>`;
    }

    renderShell() {
        const box = byId('help-modal-body');
        if (!box) return;
        const c = HELP_CONTENT[this.lang.currentLang] || HELP_CONTENT.fa;
        const tabs = [
            { id: 'guide', icon: 'fa-compass', label: c.tabGuide },
            { id: 'marks', icon: 'fa-highlighter', label: c.tabMarks },
            { id: 'defaults', icon: 'fa-sliders', label: c.tabDefaults }
        ].map((t) => `<button class="m3-tab-btn ${this.activeTab === t.id ? 'active' : ''}" id="help-tab-${t.id}" type="button" role="tab" aria-selected="${this.activeTab === t.id}" aria-controls="help-panel-${t.id}" data-help-tab="${t.id}"><i class="fa-solid ${t.icon}"></i><span>${escapeHtml(t.label)}</span></button>`).join('');

        const guideHtml = (c.cards || []).map((card) => this.renderCard(card)).join('');
        const marksHtml = `
            <div class="help-marks-toolbar">
                <button class="btn-text help-rails-toggle-btn" id="help-toggle-rails-btn" type="button">
                    <i class="fa-solid fa-table-columns"></i> <span>${escapeHtml(c.openRailsBtn)}</span>
                </button>
            </div>
            ${this.renderMarkGroup('railStopsTitle', QURAN_RAIL_STOPS)}
            ${this.renderMarkGroup('railReciteTitle', QURAN_RAIL_RECITE)}`;
        const tipsHtml = (c.settingsTips || []).map(([h, d]) => `<div class="help-tip-item"><strong>${escapeHtml(h)}</strong><p>${escapeHtml(d)}</p></div>`).join('');
        const defsHtml = (c.defaultsRows || []).map(([k, v]) => `<div class="help-default-row"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`).join('');

        box.innerHTML = `
            <div class="modal-header-bar">
                <h3 class="modal-title"><i class="fa-solid fa-circle-question"></i> <span>${escapeHtml(c.title)}</span></h3>
                <button class="icon-btn" id="close-help-x-btn" type="button" title="${escapeHtml(c.closeBtn)}" aria-label="${escapeHtml(c.closeBtn)}"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="m3-tabs" role="tablist">${tabs}</div>
            <div class="m3-tab-panel ${this.activeTab === 'guide' ? 'active' : ''}" id="help-panel-guide" role="tabpanel" aria-labelledby="help-tab-guide" data-help-panel="guide">${guideHtml}</div>
            <div class="m3-tab-panel ${this.activeTab === 'marks' ? 'active' : ''}" id="help-panel-marks" role="tabpanel" aria-labelledby="help-tab-marks" data-help-panel="marks">${marksHtml}</div>
            <div class="m3-tab-panel ${this.activeTab === 'defaults' ? 'active' : ''}" id="help-panel-defaults" role="tabpanel" aria-labelledby="help-tab-defaults" data-help-panel="defaults">
                <div class="setting-section"><div class="help-tips-list">${tipsHtml}</div></div>
                <div class="setting-section"><div class="help-defaults-list">${defsHtml}</div></div>
                <div class="help-reset-note"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> <span>${escapeHtml(c.resetNote)}</span></div>
            </div>
            <div class="modal-footer-actions">
                <button class="btn-text btn-primary" id="close-help-btn" type="button" style="flex:1;">${escapeHtml(c.closeBtn)}</button>
            </div>`;
    }

    setActiveTab(tabId) {
        this.activeTab = tabId || 'guide';
        document.querySelectorAll('#help-modal-body [data-help-tab]').forEach((btn) => {
            const on = btn.dataset.helpTab === this.activeTab;
            btn.classList.toggle('active', on);
            btn.setAttribute('aria-selected', String(on));
        });
        document.querySelectorAll('#help-modal-body [data-help-panel]').forEach((p) => {
            p.classList.toggle('active', p.dataset.helpPanel === this.activeTab);
        });
    }
}