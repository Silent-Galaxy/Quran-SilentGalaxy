import { API_BASE_URL, AVAILABLE_TRANSLATIONS } from './ConfigModel.js';

export class QuranApiModel {
    constructor(fetchFn = null) {
        this.fetchFn = fetchFn || ((...args) => fetch(...args));
        this.surahsListCache = null;
        this.surahCache = new Map();
        this.bismillahCache = new Map();
        this.activeController = null;
    }

    getCacheCount() {
        return this.surahCache.size;
    }

    async fetchSurahsList() {
        if (this.surahsListCache) {
            return { surahs: this.surahsListCache, bytes: 0, fromCache: true };
        }

        const res = await this.fetchFn(`${API_BASE_URL}/surah`);
        if (!res.ok) throw new Error(`HTTP_${res.status}`);

        const payload = await res.json();
        const bytes = JSON.stringify(payload).length;
        this.surahsListCache = payload.data || [];

        return { surahs: this.surahsListCache, bytes, fromCache: false };
    }

    async fetchBismillahAudio(qari) {
        if (this.bismillahCache.has(qari)) {
            return this.bismillahCache.get(qari);
        }
        const res = await this.fetchFn(`${API_BASE_URL}/ayah/1/${qari}`);
        if (!res.ok) throw new Error(`HTTP_${res.status}`);
        const payload = await res.json();
        const audioUrl = payload?.data?.audio || '';
        if (audioUrl) this.bismillahCache.set(qari, audioUrl);
        return audioUrl;
    }

    buildCacheKey(surahId, translations, qari) {
        const sortedTrans = [...translations].sort().join('|');
        return `${surahId}::${qari}::${sortedTrans}`;
    }

    async fetchSurahPackage(surahId, selectedTranslations, qari) {
        const activeTrans = selectedTranslations.length > 0 ? selectedTranslations : ['fa.ansarian'];
        const cacheKey = this.buildCacheKey(surahId, activeTrans, qari);

        if (this.surahCache.has(cacheKey)) {
            return { ...this.surahCache.get(cacheKey), bytes: 0, fromCache: true };
        }

        if (this.activeController) {
            this.activeController.abort();
        }
        this.activeController = typeof AbortController !== 'undefined' ? new AbortController() : null;

        const editionsQuery = ['quran-uthmani', ...activeTrans, qari].join(',');
        const url = `${API_BASE_URL}/surah/${surahId}/editions/${editionsQuery}`;
        const options = this.activeController ? { signal: this.activeController.signal } : {};

        const res = await this.fetchFn(url, options);
        if (!res.ok) throw new Error(`HTTP_${res.status}`);

        const result = await res.json();
        const bytes = JSON.stringify(result).length;
        const parsed = this.transformSurahResponse(result.data, activeTrans);

        this.surahCache.set(cacheKey, parsed);
        return { ...parsed, bytes, fromCache: false };
    }

    transformSurahResponse(editions, activeTrans) {
        const arabicData = editions.find((d) => d.edition.format === 'text' && d.edition.type === 'quran') || editions[0];
        const audioData = editions.find((d) => d.edition.format === 'audio') || editions[editions.length - 1];
        const translationsData = editions.filter((d) => d !== arabicData && d !== audioData);

        const ayahs = arabicData.ayahs.map((item, index) => {
            const translations = translationsData.map((tEd) => {
                const id = tEd.edition.identifier;
                const meta = AVAILABLE_TRANSLATIONS[id] || {};
                return {
                    id,
                    translatorName: meta.name || tEd.edition.name,
                    dir: meta.dir || tEd.edition.direction || 'rtl',
                    text: tEd.ayahs[index]?.text || ''
                };
            });

            translations.sort((a, b) => activeTrans.indexOf(a.id) - activeTrans.indexOf(b.id));

            return {
                numberInSurah: item.numberInSurah,
                text: item.text,
                translations,
                audio: audioData.ayahs[index]?.audio || ''
            };
        });

        return { meta: arabicData, ayahs };
    }
}