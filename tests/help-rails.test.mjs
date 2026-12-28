import test from 'node:test';
import assert from 'node:assert/strict';

import { HELP_CONTENT } from '../src/language/helpContent.js';
import { LanguageManager } from '../src/language/LanguageManager.js';
import { StorageModel } from '../src/model/StorageModel.js';
import { AppStateModel } from '../src/model/AppStateModel.js';
import { StatusBarView } from '../src/view/StatusBarView.js';
import { HelpView } from '../src/view/HelpView.js';
import { MarksRailView } from '../src/view/MarksRailView.js';
import { SettingsController } from '../src/controller/SettingsController.js';
import { AppController } from '../src/controller/AppController.js';

function createMemStorage() {
    const map = new Map();
    return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)) };
}

function withMockDom(run) {
    const prevDoc = globalThis.document;
    const els = new Map();
    const makeEl = (id = '') => {
        const cls = new Set();
        const attrs = new Map();
        const evs = new Map();
        return {
            id, hidden: false, checked: false, innerHTML: '', dataset: {},
            classList: {
                add: (...c) => c.forEach((x) => cls.add(x)),
                remove: (...c) => c.forEach((x) => cls.delete(x)),
                contains: (c) => cls.has(c),
                toggle: (c, f) => ((f === undefined ? !cls.has(c) : Boolean(f)) ? (cls.add(c), true) : (cls.delete(c), false))
            },
            setAttribute: (k, v) => attrs.set(k, String(v)),
            getAttribute: (k) => attrs.get(k),
            contains: () => false,
            addEventListener: (k, fn) => evs.set(k, [...(evs.get(k) || []), fn]),
            dispatch: (k, ev) => (evs.get(k) || []).forEach((fn) => fn(ev))
        };
    };
    const body = makeEl('body');
    globalThis.document = {
        body, documentElement: { style: { setProperty: () => {} } },
        getElementById: (id) => (id === 'toast-container' ? null : (els.has(id) ? els.get(id) : (els.set(id, makeEl(id)), els.get(id)))),
        querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {}
    };
    try { return run(els, body); } finally { globalThis.document = prevDoc; }
}

test('HELP_CONTENT includes complete guide sections for fa, en, and ar', () => {
    ['fa', 'en', 'ar'].forEach((code) => {
        const c = HELP_CONTENT[code];
        assert.ok(c?.title && c.tabGuide && c.tabMarks && c.tabDefaults);
        assert.equal(c.cards.length, 3);
        assert.equal(c.settingsTips.length, 3);
        assert.equal(c.defaultsRows.length, 4);
    });
});

test('HelpView renders 3-tab guide with split marks groups and switches tabs', () => {
    withMockDom((els) => {
        const hv = new HelpView(new LanguageManager('fa'));
        hv.renderShell();
        const html = els.get('help-modal-body').innerHTML;
        assert.ok(html.includes('علائم وقف و مکث'));
        assert.ok(html.includes('تلاوت و بخش‌بندی'));
        assert.ok(html.includes('\u06D8') && html.includes('\u06DD'));
        hv.setActiveTab('marks');
        assert.equal(hv.activeTab, 'marks');
    });
});

test('MarksRailView and SettingsController toggle, hide individual rails, and reset cleanly', async () => {
    await withMockDom(async (els, body) => {
        const lang = new LanguageManager('fa');
        const stateModel = new AppStateModel(new StorageModel(createMemStorage()));
        const railView = new MarksRailView(lang);
        const noop = () => {};
        const stub = { setQariLabel: noop, setTranslationVisibility: noop, renderMarksLegend: noop, syncInputs: noop, syncAudioMode: noop };
        const setCtrl = new SettingsController({
            stateModel, audioModel: { stopBismillah: noop }, settingsView: stub, surahView: stub,
            playerView: stub, lang, surahController: { loadSurah: async () => true }, marksRailView: railView
        });

        const stale = createMemStorage();
        stale.setItem('marks-legend', 'true');
        stale.setItem('marks-sidebars', 'true');
        const cleaned = new AppStateModel(new StorageModel(stale)).get();
        assert.equal(cleaned.showMarksSidebars, true);
        assert.equal(cleaned.showMarksLegend, false);

        assert.equal(stateModel.get().showMarksSidebars, true);
        assert.equal(stateModel.get().showMarksLegend, false);
        setCtrl.toggleMarksSidebars();
        assert.equal(stateModel.get().showMarksSidebars, false);
        setCtrl.toggleMarksSidebars();
        assert.equal(stateModel.get().showMarksSidebars, true);
        assert.equal(body.classList.contains('show-marks-rails'), true);
        assert.equal(els.get('marks-sidebars').hidden, false);
        assert.ok(els.get('marks-sidebars').innerHTML.includes('marks-rail-stops'));
        assert.ok(els.get('marks-sidebars').innerHTML.includes('marks-rail-recite'));
        assert.equal(els.get('marks-sidebars-btn').classList.contains('active'), true);
        assert.ok(els.get('marks-sidebars').innerHTML.includes('توقف حتمی'));

        assert.equal(railView.hideRail('recite'), true);
        assert.equal(els.get('marks-rail-recite').hidden, true);
        assert.equal(railView.foldRail('stops'), true);
        assert.equal(els.get('marks-rail-stops').classList.contains('is-folded'), true);
        assert.equal(railView.foldRail('stops'), false);
        assert.equal(els.get('marks-rail-stops').classList.contains('is-folded'), false);
        assert.equal(els.get('marks-sidebars').classList.contains('single-rail'), true);

        assert.equal(railView.hideRail('stops'), false);
        setCtrl.setMarksGuideModel('banner');
        assert.equal(stateModel.get().showMarksSidebars, false);
        assert.equal(stateModel.get().showMarksLegend, true);
        setCtrl.setMarksGuideModel('off');
        assert.equal(stateModel.get().showMarksLegend, false);
        assert.equal(body.classList.contains('show-marks-rails'), false);
        assert.equal(els.get('marks-sidebars').hidden, true);

        await setCtrl.resetFactory({ stop: noop, init: noop, audio: { clearSource: noop }, applyAudioSettingsChange: async () => {} });
        assert.equal(stateModel.get().showMarksSidebars, true);
        assert.equal(stateModel.get().showMarksLegend, false);
    });
});

test('AppController handles help modal tabs/close and side-rail close actions', () => {
    withMockDom((els) => {
        const lang = new LanguageManager('fa');
        const hv = new HelpView(lang);
        const rv = new MarksRailView(lang);
        let toggled = 0;
        let disabled = false;
        const app = new AppController({
            stateModel: { get: () => ({}) }, lang,
            surahController: { surahView: { initScrollTracker: () => {} } }, playerController: {},
            settingsController: { toggleMarksSidebars: () => { toggled += 1; }, setMarksSidebars: (v) => { disabled = !v; } },
            drawerView: {}, statsView: {}, helpView: hv, marksRailView: rv
        });
        app.bindGlobalEvents();
        els.get('help-open-btn').dispatch('click', {});
        assert.equal(els.get('help-modal').classList.contains('active-popup'), true);

        const body = els.get('help-modal-body');
        body.dispatch('click', { target: { closest: (s) => (s.includes('[data-help-tab]') ? { dataset: { helpTab: 'defaults' } } : null) } });
        assert.equal(hv.activeTab, 'defaults');
        body.dispatch('click', { target: { closest: (s) => (s.includes('#help-toggle-rails-btn') ? {} : null) } });
        assert.equal(toggled, 1);
        body.dispatch('click', { target: { closest: (s) => (s.includes('#close-help-x-btn') ? {} : null) } });
        assert.equal(els.get('help-modal').classList.contains('active-popup'), false);

        rv.render(true);
        const railsWrap = els.get('marks-sidebars');
        railsWrap.dispatch('click', { target: { closest: () => ({ dataset: { closeRail: 'stops' } }) } });
        railsWrap.dispatch('click', { target: { closest: () => ({ dataset: { closeRail: 'recite' } }) } });
        assert.equal(disabled, true);
    });
});

test('StatusBarView renders guide panels toggle chip and AppController handles fold & status clicks', () => {
    withMockDom((els) => {
        const lang = new LanguageManager('fa');
        const sb = new StatusBarView(lang);
        sb.render({ qari: 'ar.alafasy', selectedTranslations: ['fa.ansarian'], showTranslation: true, marksMode: 'vivid', showMarksSidebars: false });
        assert.ok(els.get('active-status-bar').innerHTML.includes('toggle-sidebars'));
        sb.render({ qari: 'ar.alafasy', selectedTranslations: ['fa.ansarian'], showTranslation: true, marksMode: 'vivid', showMarksSidebars: true });
        assert.ok(els.get('active-status-bar').innerHTML.includes('ستون راهنما: روشن'));

        const rv = new MarksRailView(lang);
        let toggled = 0;
        let guidePicked = '';
        const app = new AppController({
            stateModel: { get: () => ({}) }, lang,
            surahController: { surahView: { initScrollTracker: () => {} } }, playerController: {},
            settingsController: { toggleMarksSidebars: () => { toggled += 1; }, setMarksSidebars: () => {}, setMarksGuideModel: (m) => { guidePicked = m; } },
            drawerView: {}, statsView: {}, helpView: new HelpView(lang), marksRailView: rv
        });
        app.bindGlobalEvents();
        rv.render(true);
        els.get('active-status-bar').dispatch('click', { target: { closest: () => ({ dataset: { statusAction: 'toggle-sidebars' } }) } });
        assert.equal(toggled, 1);
        els.get('marks-sidebars').dispatch('click', { target: { closest: (s) => (s.includes('[data-fold-rail]') ? { dataset: { foldRail: 'stops' } } : null) } });
        assert.equal(els.get('marks-rail-stops').classList.contains('is-folded'), true);
        els.get('settings-modal-body').dispatch('click', { target: { closest: (s) => (s.includes('[data-marks-guide]') ? { dataset: { marksGuide: 'sidebars' } } : null) } });
        assert.equal(guidePicked, 'sidebars');
    });
});