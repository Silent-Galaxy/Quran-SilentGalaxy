import { escapeHtml, QURAN_RAIL_RECITE, QURAN_RAIL_STOPS } from '../model/TajweedParserModel.js';
import { HELP_CONTENT } from '../language/helpContent.js';
import { byId } from './DomHelpers.js';

export class MarksRailView {
    constructor(languageManager) {
        this.lang = languageManager;
        this.hiddenRails = new Set();
        this.foldedRails = new Set();
    }

    resetHidden() {
        this.hiddenRails.clear();
        this.foldedRails.clear();
    }

    buildRailHtml(railId, titleKey, icon, items) {
        const title = escapeHtml(this.lang.t(titleKey));
        const foldTitle = escapeHtml(this.lang.t('foldRailTitle'));
        const closeTitle = escapeHtml(this.lang.t('closeRailTitle'));
        const foldIcon = railId === 'stops' ? 'fa-angles-right' : 'fa-angles-left';
        const hints = HELP_CONTENT[this.lang.currentLang]?.railHints || HELP_CONTENT.fa.railHints;
        const rows = items.map((it) => `
            <li class="rail-mark-item" title="${escapeHtml(this.lang.t(it.labelKey))}">
                <span class="legend-glyph ${it.cls}" aria-hidden="true">${it.glyph}</span>
                <span class="rail-mark-texts">
                    <strong class="rail-mark-short">${escapeHtml(this.lang.t(it.shortKey))}</strong>
                    <span class="rail-mark-desc">${escapeHtml(hints[it.shortKey] || '')}</span>
                </span>
            </li>`).join('');

        return `
            <aside class="marks-rail" id="marks-rail-${railId}" data-rail-id="${railId}" aria-label="${title}">
                <div class="rail-header">
                    <span class="rail-title"><i class="fa-solid ${icon}" aria-hidden="true"></i> <span>${title}</span></span>
                    <div class="rail-actions">
                        <button class="icon-btn rail-fold-btn" type="button" data-fold-rail="${railId}" title="${foldTitle}" aria-label="${foldTitle}" aria-expanded="true">
                            <i class="fa-solid ${foldIcon}"></i>
                        </button>
                        <button class="icon-btn rail-close-btn" type="button" data-close-rail="${railId}" title="${closeTitle}" aria-label="${closeTitle}">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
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
            if (!el) return;
            const folded = this.foldedRails.has(id);
            el.hidden = this.hiddenRails.has(id);
            el.classList?.toggle('is-folded', folded);
            el.querySelector?.('[data-fold-rail]')?.setAttribute?.('aria-expanded', String(!folded));
        });
        wrap.classList?.toggle('single-rail', this.hiddenRails.size === 1);
    }

    foldRail(railId, forceState = null) {
        if (!railId) return false;
        const shouldFold = forceState === null ? !this.foldedRails.has(railId) : Boolean(forceState);
        if (shouldFold) this.foldedRails.add(railId);
        else this.foldedRails.delete(railId);
        this.syncRailVisibility();
        return shouldFold;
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