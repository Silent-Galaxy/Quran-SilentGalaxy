import test from 'node:test';
import assert from 'node:assert/strict';

import { buildSpokenTranslationUrl } from '../src/model/ConfigModel.js';
import { StorageModel } from '../src/model/StorageModel.js';
import { AppStateModel } from '../src/model/AppStateModel.js';
import { LanguageManager } from '../src/language/LanguageManager.js';
import { PlayerController } from '../src/controller/PlayerController.js';
import { AppController } from '../src/controller/AppController.js';
import { SettingsController } from '../src/controller/SettingsController.js';
import { StatusBarView } from '../src/view/StatusBarView.js';
import { togglePopup } from '../src/view/DomHelpers.js';

function createMemStorage() {
    const map = new Map();
    return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)) };
}

function createPlayerHarness(overrides = {}) {
    const stateModel = new AppStateModel(new StorageModel(createMemStorage()));
    const played = [];
    const labels = [];
    const noop = () => {};
    const stubView = {
        highlightAyah: noop, setCurrentAyahLabel: noop, setPlayingState: noop,
        setQariLabel: (q) => labels.push(`qari:${q}`),
        setSpokenTransLabel: (t) => labels.push(`tr:${t}`),
        updateProgress: noop, updateLastReadBadge: noop, updateReadCount: noop, updateNetworkBytes: noop
    };
    const mockAudio = {
        isPaused: () => true, hasSource: () => false, isBismillahPlaying: () => false,
        stopBismillah: noop, stop: noop, preload: noop,
        playUrl: async (u) => { played.push(u); return true; }
    };
    stateModel.setState({
        currentSurah: 2, currentAyahIndex: 0, playMode: 'surah',
        qari: 'ar.alafasy', spokenTranslation: 'fa.fooladvand', playBismillahOnStart: false,
        currentAyahsData: [
            { numberInSurah: 1, audio: 'https://cdn/a1.mp3' },
            { numberInSurah: 2, audio: 'https://cdn/a2.mp3' }
        ],
        ...overrides
    });
    const pc = new PlayerController({ stateModel, apiModel: {}, audioModel: mockAudio, playerView: stubView, surahView: stubView, statsView: stubView, lang: new LanguageManager('fa'), surahController: {} });
    return { pc, played, labels, stateModel };
}

test('buildSpokenTranslationUrl builds EveryAyah URLs accurately', () => {
    assert.equal(buildSpokenTranslationUrl('none', 2, 255), '');
    assert.equal(buildSpokenTranslationUrl('fa.fooladvand', 2, 255), 'https://everyayah.com/data/translations/Fooladvand_Hedayatfar_40Kbps/002255.mp3');
    assert.equal(buildSpokenTranslationUrl('fa.makarem', 12, 46), 'https://everyayah.com/data/translations/Makarem_Kabiri_16Kbps/012046.mp3');
});

test('PlayerController plays Arabic ayah then Persian spoken translation then next ayah', async () => {
    const { pc, played, labels } = createPlayerHarness();
    await pc.playAyahByIndex(0);
    await pc.handleAudioEnded();
    await pc.handleAudioEnded();
    assert.deepEqual(played, [
        'https://cdn/a1.mp3',
        'https://everyayah.com/data/translations/Fooladvand_Hedayatfar_40Kbps/002001.mp3',
        'https://cdn/a2.mp3'
    ]);
    assert.ok(labels.includes('tr:fa.fooladvand'));
    assert.equal(labels.at(-1), 'qari:ar.alafasy');
});

test('PlayerController avoids duplicate translation on fa.hedayatfarfooladvand and skips on error', async () => {
    const dup = createPlayerHarness({ qari: 'fa.hedayatfarfooladvand' });
    await dup.pc.playAyahByIndex(0);
    await dup.pc.handleAudioEnded();
    assert.deepEqual(dup.played, ['https://cdn/a1.mp3', 'https://cdn/a2.mp3']);

    const err = createPlayerHarness();
    await err.pc.playAyahByIndex(0);
    await err.pc.handleAudioEnded();
    err.pc.handleAudioError();
    assert.equal(err.played.at(-1), 'https://cdn/a2.mp3');
});

test('Settings modal closes cleanly via confirm button, close X button, and backdrop', () => {
    const prevDoc = globalThis.document;
    const els = new Map();
    const makeEl = (id) => {
        const cls = new Set();
        const evs = new Map();
        return {
            id, classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c) },
            setAttribute: () => {}, contains: () => false,
            addEventListener: (k, fn) => evs.set(k, [...(evs.get(k) || []), fn]),
            dispatch: (k, ev) => (evs.get(k) || []).forEach((fn) => fn(ev))
        };
    };
    globalThis.document = {
        getElementById: (id) => (els.has(id) ? els.get(id) : (els.set(id, makeEl(id)), els.get(id))),
        querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {}
    };
    try {
        const noop = () => {};
        let pickedMode = '';
        const app = new AppController({
            stateModel: { get: () => ({}) }, lang: new LanguageManager('fa'),
            surahController: { surahView: { initScrollTracker: noop } }, playerController: {},
            settingsController: { setAudioMode: (m) => { pickedMode = m; } }, drawerView: {}, statsView: {}
        });
        app.bindGlobalEvents();
        const modal = els.get('settings-modal');
        togglePopup('settings-modal', true);
        modal.dispatch('click', { target: { id: 'settings-modal' } });
        assert.equal(modal.classList.contains('active-popup'), false);
        togglePopup('settings-modal', true);
        modal.dispatch('click', { target: { closest: (s) => (s.includes('#close-settings-btn') ? {} : null) } });
        assert.equal(modal.classList.contains('active-popup'), false);
        togglePopup('settings-modal', true);
        modal.dispatch('click', { target: { closest: (s) => (s.includes('#close-settings-x-btn') ? {} : null) } });
        assert.equal(modal.classList.contains('active-popup'), false);
        modal.dispatch('click', { preventDefault: noop, stopPropagation: noop, target: { closest: (s) => (s.includes('[data-audio-mode]') ? { getAttribute: () => 'fa.makarem' } : null) } });
        assert.equal(pickedMode, 'fa.makarem');
    } finally { globalThis.document = prevDoc; }
});

test('SettingsController auto-switches bundled Persian Qari, applies factory reset instantly, and updates StatusBarView', async () => {
    const bar = { innerHTML: '' };
    const prevDoc = globalThis.document;
    globalThis.document = {
        getElementById: (id) => (id === 'active-status-bar' ? bar : null),
        querySelector: () => null, querySelectorAll: () => [],
        documentElement: { style: { setProperty: () => {} } },
        body: { setAttribute: () => {}, removeAttribute: () => {}, classList: { toggle: () => {} } }
    };
    try {
        const lang = new LanguageManager('fa');
        const stateModel = new AppStateModel(new StorageModel(createMemStorage()));
        stateModel.setState({ qari: 'fa.hedayatfarfooladvand', spokenTranslation: 'none', currentSurah: 2, currentAyahIndex: 0 });
        let cleared = false;
        let applied = false;
        let stopped = false;
        const noop = () => {};
        const stubView = { setQariLabel: noop, setTranslationVisibility: noop, renderMarksLegend: noop, syncInputs: noop, syncAudioMode: noop };
        const mockPc = {
            stop: () => { stopped = true; },
            init: noop,
            audio: { clearSource: () => { cleared = true; } },
            applyAudioSettingsChange: async () => { applied = true; },
            onAudioModeUpdated: noop
        };
        const setC = new SettingsController({
            stateModel, audioModel: { isPaused: () => true, stopBismillah: noop },
            settingsView: stubView, surahView: stubView, playerView: stubView, lang,
            surahController: { loadSurah: async () => true }, playerController: mockPc,
            statusBarView: new StatusBarView(lang)
        });

        await setC.setAudioMode('fa.fooladvand');
        assert.equal(stateModel.get().qari, 'ar.alafasy');
        assert.equal(stateModel.get().spokenTranslation, 'fa.fooladvand');
        assert.equal(applied, true);
        assert.ok(bar.innerHTML.includes('عربی ← فولادوند'));

        applied = false;
        stateModel.setState({ qari: 'fa.hedayatfarfooladvand' });
        await setC.setAudioMode('none');
        assert.equal(stateModel.get().qari, 'ar.alafasy');
        assert.equal(stateModel.get().spokenTranslation, 'none');
        assert.equal(applied, true);
        assert.ok(bar.innerHTML.includes('فقط عربی'));

        await setC.resetFactory(mockPc);
        assert.equal(stopped, true);
        assert.equal(cleared, true);
        assert.equal(stateModel.get().qari, 'ar.alafasy');
        assert.equal(stateModel.get().spokenTranslation, 'none');
        assert.equal(stateModel.get().marksMode, 'vivid');
    } finally { globalThis.document = prevDoc; }
});