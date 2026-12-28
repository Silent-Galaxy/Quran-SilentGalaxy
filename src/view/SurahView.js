import { escapeHtml, formatArabicWithColoredSymbols, QURAN_LEGEND_ITEMS } from '../model/TajweedParserModel.js';
import { byId } from './DomHelpers.js';

export class SurahView {
    constructor(languageManager) {
        this.lang = languageManager;
        this.readingObserver = null;
        this.trackTimer = null;
        this.suppressTrackUntil = 0;
    }

    showLoader(show) {
        if (byId('loader')) byId('loader').style.display = show ? 'block' : 'none';
    }

    updateMetaCard(meta) {
        if (!meta) return;
        const isEn = this.lang.currentLang === 'en';
        const juzNum = meta.ayahs?.[0]?.juz || 1;
        byId('header-surah-name').textContent = isEn ? `${this.lang.t('surahPrefix')} ${meta.englishName}` : meta.name;
        byId('banner-title').textContent = meta.name;
        byId('banner-trans').textContent = meta.englishNameTranslation || '';
        byId('tag-type').textContent = meta.revelationType === 'Meccan' ? this.lang.t('meccan') : this.lang.t('medinan');
        byId('tag-ayahs').textContent = `${this.lang.formatNumber(meta.numberOfAyahs)} ${this.lang.t('ayahUnit')}`;
        byId('tag-juz').textContent = `${this.lang.t('juzPrefix')} ${this.lang.formatNumber(juzNum)}`;
    }

    updateSurahNavButtons(currentSurah, surahsMeta) {
        const prevBtn = byId('prev-surah-btn');
        const nextBtn = byId('next-surah-btn');
        if (!prevBtn || !nextBtn || !surahsMeta?.length) return;
        const isEn = this.lang.currentLang === 'en';
        const setNav = (btn, labelId, disabled, meta) => {
            btn.disabled = disabled;
            const el = byId(labelId);
            if (el) el.textContent = disabled ? this.lang.t(labelId === 'prev-surah-name' ? 'startOfQuran' : 'endOfQuran') : (meta ? (isEn ? meta.englishName : meta.name) : '');
        };
        setNav(prevBtn, 'prev-surah-name', currentSurah <= 1, surahsMeta[currentSurah - 2]);
        setNav(nextBtn, 'next-surah-name', currentSurah >= 114, surahsMeta[currentSurah]);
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
        document.querySelectorAll('.ayah-card.active-reading').forEach((el) => el.classList.remove('active-reading'));
        const activeCard = byId(`ayah-card-${index}`);
        if (!activeCard) return;
        activeCard.classList.add('active-reading');
        if (autoScroll) activeCard.scrollIntoView({ behavior, block: 'center' });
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
        document.querySelectorAll('.ayah-translations-container').forEach((el) => { el.style.display = show ? 'flex' : 'none'; });
    }

    renderMarksLegend(showLegend, marksMode) {
        const bar = byId('marks-legend-bar');
        if (!bar) return;
        if (!showLegend || marksMode === 'hidden') { bar.style.display = 'none'; return; }
        bar.style.display = 'flex';
        const chips = QURAN_LEGEND_ITEMS.map((it) => `<span class="legend-chip" title="${escapeHtml(this.lang.t(it.labelKey))}"><span class="legend-glyph ${it.cls}">${it.glyph}</span><span>${escapeHtml(this.lang.t(it.shortKey))}</span></span>`).join('');
        bar.innerHTML = `<div class="legend-bar-head"><span><i class="fa-solid fa-sparkles"></i> ${escapeHtml(this.lang.t('legendTitle'))}</span><button class="icon-btn" id="close-marks-legend-btn" type="button" title="${escapeHtml(this.lang.t('closeBtn'))}"><i class="fa-solid fa-xmark"></i></button></div><div class="legend-chips-wrap">${chips}</div>`;
    }

    updateScrollProgress() {
        if (typeof window === 'undefined' || !document.documentElement) return;
        const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        if (byId('reading-progress-fill')) byId('reading-progress-fill').style.width = `${(ratio * 100).toFixed(1)}%`;
        if (byId('scroll-percent-text')) byId('scroll-percent-text').textContent = this.lang.formatPercent(ratio);
        if (byId('scroll-top-btn')) byId('scroll-top-btn').disabled = window.scrollY < 30;
        if (byId('scroll-bottom-btn')) byId('scroll-bottom-btn').disabled = max <= 30 || max - window.scrollY < 30;
    }

    scrollPageTo(target) {
        if (typeof window === 'undefined') return;
        const max = Math.max(0, (document.documentElement?.scrollHeight || 0) - window.innerHeight);
        const top = target === 'top' ? 0 : target === 'bottom' ? max : Math.min(max, Math.max(0, Number(target) * max));
        window.scrollTo({ top, behavior: 'smooth' });
    }

    initScrollTracker() {
        if (typeof window === 'undefined') return;
        let raf = 0;
        window.addEventListener('scroll', () => {
            if (raf) return;
            raf = requestAnimationFrame(() => { raf = 0; this.updateScrollProgress(); });
        }, { passive: true });
        byId('reading-progress-track')?.addEventListener('click', (e) => {
            const r = e.currentTarget.getBoundingClientRect();
            if (r.width > 0) this.scrollPageTo((e.clientX - r.left) / r.width);
        });
    }
}