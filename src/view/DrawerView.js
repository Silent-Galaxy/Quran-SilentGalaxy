import { escapeHtml } from '../model/TajweedParserModel.js';
import { byId } from './DomHelpers.js';

export class DrawerView {
    constructor(languageManager) {
        this.lang = languageManager;
    }

    renderSurahList(surahs, currentSurah) {
        this.updateCountBadge(surahs.length);
        const list = byId('surah-list-container');
        if (!list) return;

        if (!surahs.length) {
            list.innerHTML = `<p class="setting-hint" style="text-align:center;">${escapeHtml(this.lang.t('noSurahMatch'))}</p>`;
            return;
        }

        const fragment = document.createDocumentFragment();
        const isEn = this.lang.currentLang === 'en';
        const surahPrefix = escapeHtml(this.lang.t('surahPrefix'));
        const activeLabel = escapeHtml(this.lang.t('currentSurahBadge'));
        const ayahUnit = escapeHtml(this.lang.t('ayahUnit'));

        surahs.forEach((s) => {
            const isActive = s.number === currentSurah;
            const item = document.createElement('div');
            item.className = `surah-list-item ${isActive ? 'active-surah-item' : ''}`;
            item.dataset.surahNumber = String(s.number);
            if (isActive) item.id = 'current-active-surah-element';

            const revType = s.revelationType === 'Meccan' ? this.lang.t('meccan') : this.lang.t('medinan');
            const numFormatted = escapeHtml(this.lang.formatNumber(s.number));
            const ayahsFormatted = escapeHtml(this.lang.formatNumber(s.numberOfAyahs));
            const primaryName = isEn ? s.englishName : `${surahPrefix} ${s.name}`;
            const secondaryName = isEn ? s.name : s.englishName;

            item.innerHTML = `
                <div>
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                        <strong>${numFormatted}. ${escapeHtml(primaryName)}</strong>
                        ${isActive ? `<span class="active-surah-badge"><i class="fa-solid fa-check"></i> ${activeLabel}</span>` : ''}
                    </div>
                    <div style="font-size: 0.75rem; color: var(--on-surface-variant); margin-top:2px;">
                        ${escapeHtml(secondaryName)} (${ayahsFormatted} ${ayahUnit})
                    </div>
                </div>
                <span style="font-size: 0.78rem; background: var(--surface-variant); padding: 4px 8px; border-radius: 8px;">
                    ${escapeHtml(revType)}
                </span>
            `;
            fragment.appendChild(item);
        });

        list.replaceChildren(fragment);
    }

    scrollToActiveSurah() {
        setTimeout(() => {
            const activeElem = byId('current-active-surah-element');
            if (activeElem) {
                activeElem.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 120);
    }

    setFilterState(filterType) {
        document.querySelectorAll('.drawer-filter-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.revelationFilter === filterType);
        });
    }

    setSearchClearVisible(visible) {
        const clearBtn = byId('clear-surah-search');
        if (clearBtn) clearBtn.classList.toggle('visible', Boolean(visible));
    }

    updateCountBadge(count) {
        const badge = byId('drawer-surah-count');
        if (badge) {
            badge.textContent = `${this.lang.formatNumber(count)} ${this.lang.t('unitSurah')}`;
        }
    }
}