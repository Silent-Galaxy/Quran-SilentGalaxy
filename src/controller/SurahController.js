import { SURAH_SEARCH_ALIASES } from '../model/ConfigModel.js';
import { STORAGE_KEYS } from '../model/StorageModel.js';
import { normalizeSearchText } from '../model/TajweedParserModel.js';
import { byId, showToast } from '../view/DomHelpers.js';

export class SurahController {
    constructor({ stateModel, apiModel, surahView, drawerView, statsView, lang }) {
        this.state = stateModel;
        this.api = apiModel;
        this.surahView = surahView;
        this.drawerView = drawerView;
        this.statsView = statsView;
        this.lang = lang;
    }

    async loadSurahsMeta() {
        try {
            const { surahs, bytes } = await this.api.fetchSurahsList();
            this.state.setState({ surahsMeta: surahs });
            this.addBytesAndRefreshStats(bytes);
            const st = this.state.get();
            this.drawerView.renderSurahList(surahs, st.currentSurah);
            this.surahView.updateSurahNavButtons(st.currentSurah, surahs);
            this.surahView.updateLastReadBadge(st.lastReadBookmark, surahs);
        } catch (err) {
            console.error('Failed to load surahs list:', err);
        }
    }

    async loadSurah(surahId, targetAyahIndex = 0, options = {}) {
        const st = this.state.get();
        this.surahView.showLoader(true);
        try {
            const pkg = await this.api.fetchSurahPackage(surahId, st.selectedTranslations, st.qari);
            this.addBytesAndRefreshStats(pkg.bytes);

            const clampedIdx = Math.max(0, Math.min(targetAyahIndex, pkg.ayahs.length - 1));
            if (this.state.get().trackLastRead) {
                this.state.setPreference('currentSurah', STORAGE_KEYS.LAST_SURAH, surahId);
            } else {
                this.state.setState({ currentSurah: surahId });
            }
            this.state.setState({
                currentSurahMeta: pkg.meta,
                currentAyahsData: pkg.ayahs,
                currentAyahIndex: clampedIdx
            });

            this.renderCurrentSurah(Boolean(options.scrollOnLoad));
            const targetAyah = pkg.ayahs[clampedIdx];
            if (!options.preserveBookmark && targetAyah) {
                this.state.saveBookmark(surahId, targetAyah.numberInSurah);
            }
            this.surahView.updateLastReadBadge(this.state.get().lastReadBookmark, this.state.get().surahsMeta);
            if (byId('surah-drawer')?.classList.contains('active-popup')) {
                this.drawerView.renderSurahList(this.state.get().surahsMeta, surahId);
            }
            this.statsView.updateCacheCount(this.api.getCacheCount());
            return true;
        } catch (err) {
            if (err?.name !== 'AbortError') {
                showToast(this.lang.t('toastSurahLoadError'), 'error');
            }
            return false;
        } finally {
            this.surahView.showLoader(false);
        }
    }

    renderCurrentSurah(forceScroll = false) {
        const st = this.state.get();
        this.surahView.pauseTracking(800);
        this.surahView.updateMetaCard(st.currentSurahMeta);
        this.surahView.renderMarksLegend(st.showMarksLegend, st.marksMode);
        this.surahView.renderAyahs(st.currentAyahsData, st.showTranslation);
        this.surahView.updateSurahNavButtons(st.currentSurah, st.surahsMeta);
        this.surahView.updateLastReadBadge(st.lastReadBookmark, st.surahsMeta);
        this.surahView.highlightAyah(st.currentAyahIndex, forceScroll || st.autoScroll, forceScroll ? 'auto' : 'smooth');
        this.surahView.observeReadingPosition((idx) => this.recordVisibleAyah(idx));
        this.surahView.updateScrollProgress();
    }

    recordVisibleAyah(index) {
        const st = this.state.get();
        if (!st.trackLastRead) return;
        const ayah = st.currentAyahsData[index];
        if (!ayah) return;
        this.state.saveBookmark(st.currentSurah, ayah.numberInSurah);
        this.surahView.updateLastReadBadge(this.state.get().lastReadBookmark, st.surahsMeta);
    }

    navigateSurah(step) {
        const target = this.state.get().currentSurah + step;
        if (target >= 1 && target <= 114) {
            return this.loadSurah(target, 0);
        }
        return Promise.resolve(false);
    }

    setRevelationFilter(filterType, currentQuery = '') {
        this.state.setState({ surahRevelationFilter: filterType });
        this.drawerView.setFilterState(filterType);
        this.filterSurahs(currentQuery);
    }

    filterSurahs(query = '') {
        const st = this.state.get();
        const rawNorm = normalizeSearchText(query).replace(/^سوره\s+/, '');
        const compactQuery = rawNorm.replaceAll(' ', '');
        this.drawerView.setSearchClearVisible(Boolean(query.trim()));

        const filtered = st.surahsMeta.filter((s) => {
            if (st.surahRevelationFilter !== 'all' && s.revelationType !== st.surahRevelationFilter) {
                return false;
            }
            if (!rawNorm) return true;
            if (String(s.number) === rawNorm) return true;

            const haystack = normalizeSearchText([
                s.name,
                SURAH_SEARCH_ALIASES[s.number] || '',
                s.englishName,
                s.englishNameTranslation || ''
            ].join(' '));
            return haystack.includes(rawNorm) || haystack.replaceAll(' ', '').includes(compactQuery);
        });
        this.drawerView.renderSurahList(filtered, st.currentSurah);
    }

    async resumeLastRead() {
        const st = this.state.get();
        const b = st.lastReadBookmark;
        if (!b?.surah) return;

        const targetIdx = Math.max(0, (b.ayah || 1) - 1);
        if (st.currentSurah !== b.surah) {
            await this.loadSurah(b.surah, targetIdx, { preserveBookmark: true, scrollOnLoad: true });
        } else {
            this.surahView.pauseTracking(800);
            this.state.setState({ currentAyahIndex: targetIdx });
            this.surahView.highlightAyah(targetIdx, true);
        }
    }

    async copyAyah(index) {
        const st = this.state.get();
        const ayah = st.currentAyahsData[index];
        if (!ayah) return;

        const surahName = st.currentSurahMeta?.name || `${this.lang.t('surahPrefix')} ${st.currentSurah}`;
        const lines = [`${surahName} — ${this.lang.t('ayahSingular')} ${ayah.numberInSurah}`, ayah.text];
        ayah.translations.forEach((tr) => lines.push(`[${tr.translatorName}] ${tr.text}`));

        try {
            await navigator.clipboard.writeText(lines.join('\n'));
            showToast(this.lang.t('toastCopied', { ayah: this.lang.formatNumber(ayah.numberInSurah) }), 'success');
        } catch {
            showToast(this.lang.t('toastCopyFail'), 'error');
        }
    }

    addBytesAndRefreshStats(bytes) {
        const total = this.state.addNetworkBytes(bytes);
        this.statsView.updateNetworkBytes(total);
    }
}