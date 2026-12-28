import test from 'node:test';
import assert from 'node:assert/strict';

import { LanguageManager } from '../src/language/LanguageManager.js';
import { StorageModel } from '../src/model/StorageModel.js';
import { AppStateModel } from '../src/model/AppStateModel.js';
import { QuranApiModel } from '../src/model/QuranApiModel.js';
import { DEFAULT_MARK_COLORS } from '../src/model/ConfigModel.js';
import { formatArabicWithColoredSymbols } from '../src/model/TajweedParserModel.js';
import { SurahView } from '../src/view/SurahView.js';
import { PlayerView } from '../src/view/PlayerView.js';
import { DrawerView } from '../src/view/DrawerView.js';
import { SettingsView } from '../src/view/SettingsView.js';
import { StatsView } from '../src/view/StatsView.js';
import { AppController } from '../src/controller/AppController.js';
import { SurahController } from '../src/controller/SurahController.js';
import { PlayerController } from '../src/controller/PlayerController.js';
import { SettingsController } from '../src/controller/SettingsController.js';

function createMemoryStorage() {
    const map = new Map();
    return {
        getItem: (k) => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v))
    };
}

test('AppController.bootstrap renders ayahs and activates hamburger drawer button', async () => {
    const els = new Map();
    const makeEl = (id = '') => {
        const cls = new Set();
        const evs = new Map();
        return {
            id, style: {}, dataset: {}, innerHTML: '', textContent: '', value: '', children: [],
            classList: {
                add: (...c) => c.forEach((x) => cls.add(x)),
                remove: (...c) => c.forEach((x) => cls.delete(x)),
                contains: (c) => cls.has(c),
                toggle: (c, f) => ((f === undefined ? !cls.has(c) : Boolean(f)) ? (cls.add(c), true) : (cls.delete(c), false))
            },
            addEventListener: (k, fn) => evs.set(k, [...(evs.get(k) || []), fn]),
            trigger: (k) => (evs.get(k) || []).forEach((fn) => fn({ target: { id } })),
            setAttribute: () => {}, closest: () => null, focus: () => {}, scrollIntoView: () => {},
            replaceChildren: function (frag) { this.children = frag?.children || []; }
        };
    };
    const prevDoc = globalThis.document;
    globalThis.document = {
        title: '',
        documentElement: { lang: 'fa', dir: 'rtl', style: { setProperty: () => {} } },
        body: { setAttribute: () => {}, removeAttribute: () => {} },
        getElementById: (id) => (els.has(id) ? els.get(id) : (els.set(id, makeEl(id)), els.get(id))),
        querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {},
        createElement: () => makeEl(), createDocumentFragment: () => ({ children: [], appendChild(c) { this.children.push(c); } })
    };
    try {
        const mockFetch = async (url) => ({
            ok: true,
            json: async () => url.endsWith('/surah')
                ? { data: [
                    { number: 1, name: 'الفاتحة', englishName: 'Al-Faatiha', revelationType: 'Meccan', numberOfAyahs: 7 },
                    { number: 2, name: 'البقرة', englishName: 'Al-Baqara', revelationType: 'Medinan', numberOfAyahs: 286 }
                ] }
                : url.includes('/ayah/1/') ? { data: { audio: 'https://example.com/b.mp3' } }
                : { data: [
                    { name: 'الفاتحة', englishName: 'Al-Faatiha', revelationType: 'Meccan', numberOfAyahs: 1, edition: { identifier: 'quran-uthmani', format: 'text', type: 'quran' }, ayahs: [{ numberInSurah: 1, text: 'بِسْمِ ٱللَّهِ', juz: 1 }] },
                    { edition: { identifier: 'fa.ansarian', name: 'Ansarian', direction: 'rtl', format: 'text' }, ayahs: [{ text: 'به نام خدا' }] },
                    { edition: { identifier: 'ar.alafasy', format: 'audio' }, ayahs: [{ audio: 'https://example.com/1.mp3' }] }
                ] }
        });
        const storage = new StorageModel(createMemoryStorage());
        const stateModel = new AppStateModel(storage);
        stateModel.setState({ playBismillahOnStart: false });
        const lang = new LanguageManager('fa');
        const apiModel = new QuranApiModel(mockFetch);
        const audioModel = new (await import('../src/model/AudioEngineModel.js')).AudioEngineModel(null);
        const [sv, pv, dv, setV, stV] = [new SurahView(lang), new PlayerView(lang), new DrawerView(lang), new SettingsView(lang), new StatsView(lang)];
        const sc = new SurahController({ stateModel, apiModel, surahView: sv, drawerView: dv, statsView: stV, lang });
        const pc = new PlayerController({ stateModel, apiModel, audioModel, playerView: pv, surahView: sv, statsView: stV, lang, surahController: sc });
        const setC = new SettingsController({ stateModel, audioModel, settingsView: setV, surahView: sv, playerView: pv, drawerView: dv, statsView: stV, lang, surahController: sc });
        const app = new AppController({ stateModel, lang, surahController: sc, playerController: pc, settingsController: setC, drawerView: dv, statsView: stV });
        await app.bootstrap();
        assert.equal(els.get('ayahs-container').children.length, 1);
        els.get('drawer-open-btn').trigger('click');
        assert.equal(els.get('surah-drawer').classList.contains('active-popup'), true);
        await new Promise((r) => setTimeout(r, 160));
        app.destroy();
    } finally { globalThis.document = prevDoc; }
});

test('PlayerView updates morphing play state and progress bar width', () => {
    const prevDoc = globalThis.document;
    const els = new Map();
    const getOrMake = (id) => {
        if (!els.has(id)) {
            const cls = new Set();
            els.set(id, {
                innerHTML: '', style: {},
                classList: { toggle: (c, f) => (f ? cls.add(c) : cls.delete(c)), contains: (c) => cls.has(c) }
            });
        }
        return els.get(id);
    };
    globalThis.document = { getElementById: getOrMake };
    try {
        const pv = new PlayerView(new LanguageManager('fa'));
        pv.setPlayingState(true);
        assert.equal(getOrMake('play-pause-btn').classList.contains('is-playing'), true);
        pv.updateProgress(15, 60);
        assert.equal(getOrMake('player-progress-fill').style.width, '25.00%');
    } finally { globalThis.document = prevDoc; }
});

test('AppStateModel & SurahController respect resumeOnStart and trackLastRead toggles', async () => {
    const storage = new StorageModel(createMemoryStorage());
    const state = new AppStateModel(storage);
    state.saveBookmark(12, 16);
    assert.deepEqual(state.get().lastReadBookmark, { surah: 12, ayah: 16 });

    state.setPreference('trackLastRead', 'track-last-read', false);
    state.saveBookmark(2, 5);
    assert.deepEqual(state.get().lastReadBookmark, { surah: 12, ayah: 16 });

    const prevDoc = globalThis.document;
    globalThis.document = {
        getElementById: () => null, querySelectorAll: () => [], querySelector: () => null,
        documentElement: { style: { setProperty: () => {} } }, body: { setAttribute: () => {}, removeAttribute: () => {} }
    };
    try {
        const lang = new LanguageManager('fa');
        const sc = new SurahController({
            stateModel: state,
            apiModel: { getCacheCount: () => 0 },
            surahView: new SurahView(lang),
            drawerView: new DrawerView(lang),
            statsView: new StatsView(lang),
            lang
        });
        state.setState({ currentSurah: 12, currentAyahsData: [{ numberInSurah: 1 }, { numberInSurah: 2 }] });
        sc.recordVisibleAyah(1);
        assert.deepEqual(state.get().lastReadBookmark, { surah: 12, ayah: 16 });

        state.setPreference('trackLastRead', 'track-last-read', true);
        sc.recordVisibleAyah(1);
        assert.deepEqual(state.get().lastReadBookmark, { surah: 12, ayah: 2 });
    } finally { globalThis.document = prevDoc; }
});

test('TajweedParserModel & SettingsController handle granular marks, legend and custom colors', () => {
    const html = formatArabicWithColoredSymbols('\u06D6 \u06D7 \u06D8 \u06D9 \u06DA \u06DB \u06E5 \u06E9', (k) => k);
    ['mark-waqf-wasl', 'mark-waqf-qif', 'mark-lazim', 'mark-mamnoo', 'mark-waqf-jaiz', 'mark-muanaqah', 'mark-silah', 'mark-sajdah']
        .forEach((cls) => assert.ok(html.includes(cls), `Missing ${cls}`));

    const bar = { style: {}, innerHTML: '' };
    const prevDoc = globalThis.document;
    globalThis.document = {
        getElementById: (id) => (id === 'marks-legend-bar' ? bar : null),
        querySelectorAll: () => [], querySelector: () => null,
        documentElement: { style: { setProperty: () => {} } },
        body: { dataset: {}, classList: { toggle: () => {} }, setAttribute: () => {}, removeAttribute: () => {} }
    };
    try {
        const lang = new LanguageManager('fa');
        const state = new AppStateModel(new StorageModel(createMemoryStorage()));
        const sv = new SurahView(lang);
        const setC = new SettingsController({ stateModel: state, settingsView: new SettingsView(lang), surahView: sv, lang, surahController: { api: { getCacheCount: () => 0 } } });
        setC.setMarksMode('normal');
        assert.equal(state.get().marksMode, 'normal');
        setC.setMarkColor('waqf', '#123456');
        assert.equal(state.get().markColors.waqf, '#123456');
        setC.resetMarkColors();
        assert.equal(state.get().markColors.waqf, DEFAULT_MARK_COLORS.waqf);
        sv.renderMarksLegend(true, 'vivid');
        assert.equal(bar.style.display, 'flex');
        assert.ok(bar.innerHTML.includes('legend-chip'));
        sv.renderMarksLegend(true, 'hidden');
        assert.equal(bar.style.display, 'none');
        setC.setTopScrollBar(false);
        assert.equal(state.get().showTopScrollBar, false);
        setC.setTooltips(false);
        assert.equal(state.get().showTooltips, false);
    } finally { globalThis.document = prevDoc; }
});