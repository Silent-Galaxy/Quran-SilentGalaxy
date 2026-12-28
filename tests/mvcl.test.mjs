import test from 'node:test';
import assert from 'node:assert/strict';

import { fa } from '../src/language/fa.js';
import { en } from '../src/language/en.js';
import { ar } from '../src/language/ar.js';
import { LanguageManager } from '../src/language/LanguageManager.js';
import { AVAILABLE_QARIS, AVAILABLE_TRANSLATIONS, QARI_GROUPS } from '../src/model/ConfigModel.js';
import { formatArabicWithColoredSymbols, normalizeSearchText } from '../src/model/TajweedParserModel.js';
import { StorageModel } from '../src/model/StorageModel.js';
import { AppStateModel } from '../src/model/AppStateModel.js';
import { QuranApiModel } from '../src/model/QuranApiModel.js';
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

test('Language dictionaries maintain identical key parity across fa, en, ar', () => {
    const faKeys = Object.keys(fa).sort();
    const enKeys = Object.keys(en).sort();
    const arKeys = Object.keys(ar).sort();
    assert.deepEqual(enKeys, faKeys);
    assert.deepEqual(arKeys, faKeys);
});

test('LanguageManager formats placeholders and numbers per locale', () => {
    const lang = new LanguageManager('en');
    assert.equal(lang.t('toastCopied', { ayah: 7 }), 'Ayah 7 copied to clipboard.');
    assert.equal(lang.formatPercent(0.5), '50%');

    lang.setLocale('fa');
    assert.equal(lang.getLocaleMeta().dir, 'rtl');
    assert.equal(lang.t('modeSingle'), 'تک‌آیه');
});

test('TajweedParserModel escapes XSS and normalizes Arabic/Persian search strings', () => {
    const formatted = formatArabicWithColoredSymbols('<script>alert(1)</script> \u06D8', () => 'Stop');
    assert.ok(!formatted.includes('<script>'));
    assert.ok(formatted.includes('mark-lazim'));

    assert.equal(normalizeSearchText('سُورَةُ ٱلْفَاتِحَةِ').includes(normalizeSearchText('فاتحه')), true);
    assert.equal(normalizeSearchText('سُورَةُ ٱلْبَقَرَةِ').includes(normalizeSearchText('بقره')), true);
    assert.equal(normalizeSearchText('سُورَةُ المَائـِدَةِ').includes(normalizeSearchText('مائده')), true);
    assert.equal(normalizeSearchText('سُورَةُ آلِ عِمۡرَانَ').includes(normalizeSearchText('آل عمران')), true);
    assert.equal(normalizeSearchText('سُورَةُ الشُّورَىٰ').includes(normalizeSearchText('شوری')), true);
    assert.equal(normalizeSearchText('۳۶'), '36');
    assert.equal(normalizeSearchText('بنی‌اسرائیل'), normalizeSearchText('بنی اسراییل'));
});

test('AppStateModel hydrates defaults, persists preferences, and resets cleanly', () => {
    const storage = new StorageModel(createMemoryStorage());
    const model = new AppStateModel(storage);

    assert.equal(model.get().theme, 'dark');
    assert.equal(model.get().playBismillahOnStart, true);
    model.saveBookmark(2, 255);
    assert.deepEqual(model.get().lastReadBookmark, { surah: 2, ayah: 255 });

    model.incrementAyahsRead();
    assert.equal(model.get().totalAyahsRead, 1);

    model.resetStats();
    assert.equal(model.get().totalAyahsRead, 0);
});

test('QuranApiModel parses editions and serves subsequent calls from memory cache', async () => {
    let fetchCount = 0;
    const mockFetch = async () => {
        fetchCount += 1;
        return {
            ok: true,
            json: async () => ({
                data: [
                    {
                        name: 'سُورَةُ ٱلْفَاتِحَةِ',
                        englishName: 'Al-Faatiha',
                        revelationType: 'Meccan',
                        numberOfAyahs: 1,
                        edition: { identifier: 'quran-uthmani', format: 'text', type: 'quran' },
                        ayahs: [{ numberInSurah: 1, text: 'بِسْمِ ٱللَّهِ', juz: 1 }]
                    },
                    {
                        edition: { identifier: 'fa.ansarian', name: 'Ansarian', direction: 'rtl', format: 'text' },
                        ayahs: [{ text: 'به نام خدا' }]
                    },
                    {
                        edition: { identifier: 'ar.alafasy', format: 'audio' },
                        ayahs: [{ audio: 'https://example.com/1.mp3' }]
                    }
                ]
            })
        };
    };

    const api = new QuranApiModel(mockFetch);
    const first = await api.fetchSurahPackage(1, ['fa.ansarian'], 'ar.alafasy');
    const second = await api.fetchSurahPackage(1, ['fa.ansarian'], 'ar.alafasy');

    assert.equal(fetchCount, 1);
    assert.equal(first.fromCache, false);
    assert.equal(second.fromCache, true);
    assert.equal(second.ayahs[0].translations[0].text, 'به نام خدا');
});

test('QuranApiModel fetches and caches Bismillah audio per Qari', async () => {
    let calls = 0;
    const mockFetch = async () => {
        calls += 1;
        return {
            ok: true,
            json: async () => ({ data: { audio: 'https://example.com/bismillah.mp3' } })
        };
    };
    const api = new QuranApiModel(mockFetch);
    const first = await api.fetchBismillahAudio('ar.alafasy');
    const second = await api.fetchBismillahAudio('ar.alafasy');
    assert.equal(calls, 1);
    assert.equal(first, 'https://example.com/bismillah.mp3');
    assert.equal(second, first);
});

test('All MVCL View and Controller modules load without syntax errors', () => {
    assert.equal(typeof SurahView, 'function');
    assert.equal(typeof PlayerView, 'function');
    assert.equal(typeof DrawerView, 'function');
    assert.equal(typeof SettingsView, 'function');
    assert.equal(typeof StatsView, 'function');
    assert.equal(typeof AppController, 'function');
    assert.equal(typeof SurahController, 'function');
    assert.equal(typeof PlayerController, 'function');
    assert.equal(typeof SettingsController, 'function');
});

test('ConfigModel provides 19 grouped Qaris and 22 translations', () => {
    const validGroups = new Set(QARI_GROUPS.map((g) => g.id));
    assert.equal(AVAILABLE_QARIS.length, 19);
    assert.ok(AVAILABLE_QARIS.every((q) => validGroups.has(q.group)));
    assert.equal(Object.keys(AVAILABLE_TRANSLATIONS).length, 22);
});

test('PlayerController plays Bismillah before Surah 2 Ayah 1 and skips Surah 9', async () => {
    const storage = new StorageModel(createMemoryStorage());
    const stateModel = new AppStateModel(storage);
    const noop = () => {};
    const stubView = { highlightAyah: noop, setCurrentAyahLabel: noop, setPlayingState: noop, updateLastReadBadge: noop, updateReadCount: noop, updateNetworkBytes: noop };
    const events = [];
    let endCb = null;
    const mockAudio = {
        isPaused: () => true,
        hasSource: () => false,
        isBismillahPlaying: () => false,
        stopBismillah: noop,
        stop: noop,
        preload: noop,
        playBismillah: async (u, _v, _r, onEnded) => { events.push(`bismillah:${u}`); endCb = onEnded; return 'playing'; },
        playUrl: async (u) => { events.push(`ayah:${u}`); return true; }
    };
    const apiModel = { fetchBismillahAudio: async () => 'https://cdn/bis.mp3' };
    const pc = new PlayerController({ stateModel, apiModel, audioModel: mockAudio, playerView: stubView, surahView: stubView, statsView: stubView, lang: new LanguageManager('fa'), surahController: {} });

    stateModel.setState({ currentSurah: 2, currentAyahIndex: 0, currentAyahsData: [{ numberInSurah: 1, audio: 'https://cdn/a1.mp3' }] });
    await pc.togglePlayPause();
    assert.deepEqual(events, ['bismillah:https://cdn/bis.mp3']);
    await endCb();
    assert.deepEqual(events, ['bismillah:https://cdn/bis.mp3', 'ayah:https://cdn/a1.mp3']);

    events.length = 0;
    const pc9 = new PlayerController({ stateModel, apiModel, audioModel: mockAudio, playerView: stubView, surahView: stubView, statsView: stubView, lang: new LanguageManager('fa'), surahController: {} });
    stateModel.setState({ currentSurah: 9, currentAyahIndex: 0, currentAyahsData: [{ numberInSurah: 1, audio: 'https://cdn/t1.mp3' }] });
    await pc9.togglePlayPause();
    assert.deepEqual(events, ['ayah:https://cdn/t1.mp3']);
});

test('SettingsController resets multi-selected translations back to default', () => {
    const stateModel = new AppStateModel(new StorageModel(createMemoryStorage()));
    stateModel.setState({ selectedTranslations: ['fa.ansarian', 'en.sahih'] });
    let loadedSurah = 0;
    const sc = new SettingsController({
        stateModel,
        settingsView: { renderTranslationCheckboxes: () => {} },
        surahController: { loadSurah: (s) => { loadedSurah = s; } }
    });
    sc.resetDefaultTranslation();
    assert.deepEqual(stateModel.get().selectedTranslations, ['fa.ansarian']);
    assert.equal(loadedSurah, 1);
});