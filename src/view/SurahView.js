import { escapeHtml, formatArabicWithColoredSymbols } from '../model/TajweedParserModel.js';
import { byId } from './DomHelpers.js';

export class SurahView {
    constructor(languageManager) {
        this.lang = languageManager;
        this.readingObserver = null;
        this.trackTimer = null;
        this.suppressTrackUntil = 0;
    }

    showLoader(show) {
        const loader = byId('loader');
        if (loader) loader.style.display = show ? 'block' : 'none';
    }

    updateMetaCard(meta) {
        if (!meta) return;
        const isEn = this.lang.currentLang === 'en';
        const displayName = isEn ? meta.englishName : meta.name;
        const revLabel = meta.revelationType === 'Meccan' ? this.lang.t('meccan') : this.lang.t('medinan');
        const juzNum = meta.ayahs?.[0]?.juz || 1;

        byId('header-surah-name').textContent = `${this.lang.t('surahPrefix')} ${displayName}`;
        byId('banner-title').textContent = meta.name;
        byId('banner-trans').textContent = meta.englishNameTranslation || '';
        byId('tag-type').textContent = revLabel;
        byId('tag-ayahs').textContent = `${this.lang.formatNumber(meta.numberOfAyahs)} ${this.lang.t('ayahUnit')}`;
        byId('tag-juz').textContent = `${this.lang.t('juzPrefix')} ${this.lang.formatNumber(juzNum)}`;
    }

    updateSurahNavButtons(currentSurah, surahsMeta) {
        const prevBtn = byId('prev-surah-btn');
        const nextBtn = byId('next-surah-btn');
        const prevLabel = byId('prev-surah-name');
        const nextLabel = byId('next-surah-name');
        if (!prevBtn || !nextBtn || !surahsMeta?.length) return;

        const isEn = this.lang.currentLang === 'en';

        if (currentSurah > 1) {
            prevBtn.disabled = false;
            const prevMeta = surahsMeta[currentSurah - 2];
            prevLabel.textContent = prevMeta ? (isEn ? prevMeta.englishName : prevMeta.name) : this.lang.t('prevSurah');
        } else {
            prevBtn.disabled = true;
            prevLabel.textContent = this.lang.t('startOfQuran');
        }

        if (currentSurah < 114) {
            nextBtn.disabled = false;
            const nextMeta = surahsMeta[currentSurah];
            nextLabel.textContent = nextMeta ? (isEn ? nextMeta.englishName : nextMeta.name) : this.lang.t('nextSurah');
        } else {
            nextBtn.disabled = true;
            nextLabel.textContent = this.lang.t('endOfQuran');
        }
    }

    updateLastReadBadge(bookmark, surahsMeta) {
        const label = byId('last-read-text');
        if (!label || !bookmark?.surah) return;

        const meta = surahsMeta?.[bookmark.surah - 1];
        const isEn = this.lang.currentLang === 'en';
        const surahName = meta
            ? (isEn ? meta.englishName : meta.name)
            : `${this.lang.t('surahPrefix')} ${this.lang.formatNumber(bookmark.surah)}`;

        label.textContent = `${surahName}: ${this.lang.t('ayahSingular')} ${this.lang.formatNumber(bookmark.ayah)}`;
    }

    renderAyahs(ayahs, showTranslation) {
        const container = byId('ayahs-container');
        if (!container) return;

        const fragment = document.createDocumentFragment();
        const t = (key) => this.lang.t(key);
        const playTitle = escapeHtml(t('playAyahTitle'));
        const copyTitle = escapeHtml(t('copyAyahTitle'));
        const downloadTitle = escapeHtml(t('downloadAyahTitle'));

        ayahs.forEach((ayah, index) => {
            const card = document.createElement('article');
            card.className = 'ayah-card';
            card.id = `ayah-card-${index}`;
            card.dataset.ayahIndex = String(index);

            const transHtml = ayah.translations.map((tr) => `
                <div class="ayah-trans-item ${tr.dir === 'ltr' ? 'en-trans' : ''}" dir="${escapeHtml(tr.dir)}">
                    <div class="trans-author-badge">
                        <i class="fa-solid fa-language"></i>
                        <span>${escapeHtml(tr.translatorName)}</span>
                    </div>
                    <div>${escapeHtml(tr.text)}</div>
                </div>
            `).join('');

            card.innerHTML = `
                <div class="ayah-header">
                    <span class="ayah-num">${escapeHtml(this.lang.formatNumber(ayah.numberInSurah))}</span>
                    <div class="ayah-actions">
                        <button class="icon-btn" type="button" data-action="play-ayah" data-index="${index}" title="${playTitle}">
                            <i class="fa-solid fa-circle-play"></i>
                        </button>
                        <button class="icon-btn" type="button" data-action="copy-ayah" data-index="${index}" title="${copyTitle}">
                            <i class="fa-regular fa-copy"></i>
                        </button>
                        <button class="icon-btn" type="button" data-action="download-ayah" data-index="${index}" title="${downloadTitle}">
                            <i class="fa-solid fa-file-arrow-down"></i>
                        </button>
                    </div>
                </div>
                <div class="ayah-arabic">${formatArabicWithColoredSymbols(ayah.text, t)}</div>
                <div class="ayah-translations-container" style="display: ${showTranslation ? 'flex' : 'none'}">
                    ${transHtml}
                </div>
            `;
            fragment.appendChild(card);
        });

        container.replaceChildren(fragment);
    }

    highlightAyah(index, autoScroll, behavior = 'smooth') {
        document.querySelectorAll('.ayah-card.active-reading')
            .forEach((el) => el.classList.remove('active-reading'));

        const activeCard = byId(`ayah-card-${index}`);
        if (!activeCard) return;

        activeCard.classList.add('active-reading');
        if (autoScroll) {
            activeCard.scrollIntoView({ behavior, block: 'center' });
        }
    }

    pauseTracking(ms = 800) {
        this.suppressTrackUntil = Date.now() + ms;
    }

    observeReadingPosition(onAyahVisible) {
        this.readingObserver?.disconnect();
        clearTimeout(this.trackTimer);
        if (typeof IntersectionObserver === 'undefined' || !onAyahVisible) return;
        const cards = document.querySelectorAll('#ayahs-container .ayah-card');
        if (!cards.length) return;
        this.readingObserver = new IntersectionObserver((entries) => {
            if (Date.now() < this.suppressTrackUntil) return;
            const visible = entries.find((e) => e.isIntersecting);
            if (!visible) return;
            const idx = Number(visible.target.dataset.ayahIndex);
            clearTimeout(this.trackTimer);
            this.trackTimer = setTimeout(() => onAyahVisible(idx), 450);
        }, { rootMargin: '-20% 0px -60% 0px', threshold: 0.01 });
        cards.forEach((c) => this.readingObserver.observe(c));
    }

    setTranslationVisibility(show) {
        document.querySelectorAll('.ayah-translations-container').forEach((el) => {
            el.style.display = show ? 'flex' : 'none';
        });
    }
}