import { escapeHtml, QURAN_RAIL_RECITE, QURAN_RAIL_STOPS } from '../model/TajweedParserModel.js';
import { byId } from './DomHelpers.js';

export class MarksRailView {
    constructor(languageManager) {
        this.lang = languageManager;
        this.hiddenRails = new Set();
    }

    resetHidden() {
        this.hiddenRails.clear();
    }

    buildRailHtml(railId, titleKey, icon, items) {
        const title = escapeHtml(this.lang.t(titleKey));
        const closeTitle = escapeHtml(this.lang.t('closeRailTitle'));
        const rows = items.map((it) => `
            <li class="rail-mark-item" title="${escapeHtml(this.lang.t(it.labelKey))}">
                <span class="legend-glyph ${it.cls}" aria-hidden="true">${it.glyph}</span>
                <span class="rail-mark-texts">
                    <strong class="rail-mark-short">${escapeHtml(this.lang.t(it.shortKey))}</strong>
                    <span class="rail-mark-desc">${escapeHtml(this.lang.t(it.labelKey))}</span>
                </span>
            </li>`).join('');

        return `
            <aside class="marks-rail" id="marks-rail-${railId}" data-rail-id="${railId}" aria-label="${title}">
                <div class="rail-header">
                    <span class="rail-title"><i class="fa-solid ${icon}" aria-hidden="true"></i> <span>${title}</span></span>
                    <button class="icon-btn rail-close-btn" type="button" data-close-rail="${railId}" title="${closeTitle}" aria-label="${closeTitle}">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <ul class="rail-mark-list">${rows}</ul>
            </aside>`;
    }

    syncToggleButtons(visible) {
        ['marks-sidebars-btn', 'help-toggle-rails-btn'].forEach((id) => {
            const btn = byId(id);
            if (!btn) return;
            btn.classList.toggle('active', visible);
            btn.setAttribute?.('aria-pressed', String(visible));
        });
    }

    syncRailVisibility() {
        const wrap = byId('marks-sidebars');
        if (!wrap) return;
        ['stops', 'recite'].forEach((id) => {
            const el = byId(`marks-rail-${id}`);
            if (el) el.hidden = this.hiddenRails.has(id);
        });
        wrap.classList?.toggle('single-rail', this.hiddenRails.size === 1);
    }

    hideRail(railId) {
        if (!railId) return true;
        this.hiddenRails.add(railId);
        if (this.hiddenRails.size >= 2) {
            this.render(false);
            return false;
        }
        this.syncRailVisibility();
        return true;
    }

    render(showSidebars) {
        const visible = Boolean(showSidebars);
        document.body?.classList?.toggle('show-marks-rails', visible);
        this.syncToggleButtons(visible);
        const wrap = byId('marks-sidebars');
        if (!wrap) return;
        wrap.hidden = !visible;
        wrap.setAttribute?.('aria-hidden', String(!visible));
        if (!visible) return;
        wrap.innerHTML = [
            this.buildRailHtml('stops', 'railStopsTitle', 'fa-hand', QURAN_RAIL_STOPS),
            this.buildRailHtml('recite', 'railReciteTitle', 'fa-book-open', QURAN_RAIL_RECITE)
        ].join('');
        this.syncRailVisibility();
    }
}