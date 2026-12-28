export function buildSettingsShellHtml(t, opts) {
    const {
        localeOptions, arFontOpts, trFontOpts, qariOpts, swatchesHtml,
        activeTab = 'reading', transQuery = '', transLangFilter = 'all',
        previewArabicHtml, previewTextDir = 'rtl'
    } = opts;

    const tabs = [
        { id: 'reading', icon: 'fa-book-open', key: 'tabReading' },
        { id: 'typography', icon: 'fa-font', key: 'tabTypography' },
        { id: 'appearance', icon: 'fa-palette', key: 'tabAppearance' }
    ].map((tab) => `
        <button class="m3-tab-btn ${activeTab === tab.id ? 'active' : ''}" id="settings-tab-${tab.id}"
            type="button" role="tab" aria-selected="${activeTab === tab.id}"
            aria-controls="settings-panel-${tab.id}" data-settings-tab="${tab.id}">
            <i class="fa-solid ${tab.icon}"></i><span>${t(tab.key)}</span>
        </button>`).join('');

    const langChips = [
        { id: 'all', key: 'filterAll' },
        { id: 'fa', key: 'langFa' },
        { id: 'ar', key: 'langAr' },
        { id: 'en', key: 'langEn' }
    ].map((c) => `
        <button class="drawer-filter-btn ${transLangFilter === c.id ? 'active' : ''}"
            type="button" data-trans-lang="${c.id}">${t(c.key)}</button>`).join('');

    const markModes = [
        { id: 'vivid', key: 'marksModeVivid' },
        { id: 'classic', key: 'marksModeClassic' },
        { id: 'normal', key: 'marksModeNormal' },
        { id: 'hidden', key: 'marksModeHidden' }
    ].map((m) => `<button class="marks-mode-btn" type="button" data-marks-mode="${m.id}">${t(m.key)}</button>`).join('');

    const markColors = [
        { id: 'waqf', key: 'colorWaqf' },
        { id: 'lazim', key: 'colorLazim' },
        { id: 'mamnoo', key: 'colorMamnoo' },
        { id: 'special', key: 'colorSpecial' }
    ].map((c) => `<label class="mark-color-chip"><span>${t(c.key)}</span><input type="color" data-mark-color="${c.id}"></label>`).join('');

    const audioModes = [
        { id: 'none', step2: '', desc: 'audioDescArabicOnly' },
        { id: 'fa.fooladvand', step2: 'audioStep2Fooladvand', desc: 'audioDescFooladvand' },
        { id: 'fa.makarem', step2: 'audioStep2Makarem', desc: 'audioDescMakarem' }
    ].map((m) => `<button class="audio-order-card" type="button" role="radio" aria-checked="false" data-audio-mode="${m.id}"><span class="m3-radio" aria-hidden="true"></span><span class="audio-card-body"><span class="audio-steps-row"><span class="audio-step-pill">${t('audioStep1')}</span>${m.step2 ? `<i class="fa-solid fa-arrow-left audio-step-arrow" aria-hidden="true"></i><span class="audio-step-pill">${t(m.step2)}</span>` : ''}</span><span class="audio-card-desc">${t(m.desc)}</span></span></button>`).join('');

    return `
        <div class="modal-header-bar">
            <h3 class="modal-title"><i class="fa-solid fa-sliders"></i> <span>${t('settingsTitle')}</span></h3>
            <button class="icon-btn" id="close-settings-x-btn" type="button" title="${t('closeBtn')}" aria-label="${t('closeBtn')}">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <div class="m3-tabs" role="tablist">${tabs}</div>

        <div class="m3-tab-panel ${activeTab === 'reading' ? 'active' : ''}" id="settings-panel-reading"
            role="tabpanel" aria-labelledby="settings-tab-reading" data-settings-panel="reading">
            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-language"></i> <span>${t('transSection')}</span></div>
                <div class="setting-row">
                    <span class="setting-label">${t('showTransLabel')}</span>
                    <label class="m3-switch"><input type="checkbox" id="trans-toggle"><span class="m3-slider"></span></label>
                </div>
                <div id="trans-section-body" class="trans-section-body">
                    <p class="setting-hint">${t('transHint')}</p>
                    <div class="trans-toolbar">
                        <div class="search-input-wrap">
                            <input type="text" id="trans-search-input" class="m3-input" value="${transQuery}"
                                placeholder="${t('filterTranslationsPlaceholder')}">
                            <button class="icon-btn clear-search-btn ${transQuery.trim() ? 'visible' : ''}"
                                id="clear-trans-search" type="button" title="${t('clearSearchTitle')}">
                                <i class="fa-solid fa-circle-xmark"></i>
                            </button>
                        </div>
                        <div class="trans-filter-row">
                            <div class="drawer-filter-chips trans-filter-chips">${langChips}</div>
                            <div class="trans-filter-actions">
                                <button class="trans-reset-btn" id="reset-trans-default-btn" type="button">${t('resetTranslationsBtn')}</button>
                                <span class="active-surah-badge" id="trans-active-badge"></span>
                            </div>
                        </div>
                    </div>
                    <div class="trans-checkbox-grid" id="translations-checkbox-list"></div>
                </div>
            </div>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-microphone"></i> <span>${t('qariSection')}</span></div>
                <select id="qari-select" class="m3-select">${qariOpts}</select>
                <label class="setting-label" style="margin-top: 10px;">${t('audioOrderLabel')}</label>
                <div class="audio-mode-list" role="radiogroup">${audioModes}</div>
                <div class="audio-mode-summary" id="audio-mode-summary"><i class="fa-solid fa-circle-play" aria-hidden="true"></i><span></span></div>
                <div class="setting-row" style="margin-top: 8px;"><span class="setting-label">${t('playBismillahLabel')}</span><label class="m3-switch"><input type="checkbox" id="bismillah-toggle"><span class="m3-slider"></span></label></div>
            </div>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-bookmark"></i> <span>${t('trackingSection')}</span></div>
                <div class="setting-row"><span class="setting-label">${t('resumeOnStartLabel')}</span><label class="m3-switch"><input type="checkbox" id="resume-on-start-toggle"><span class="m3-slider"></span></label></div>
                <div class="setting-row"><span class="setting-label">${t('trackReadingLabel')}</span><label class="m3-switch"><input type="checkbox" id="track-reading-toggle"><span class="m3-slider"></span></label></div>
                <div class="setting-row"><span class="setting-label">${t('autoScrollLabel')}</span><label class="m3-switch"><input type="checkbox" id="auto-scroll-toggle"><span class="m3-slider"></span></label></div>
            </div>
        </div>

        <div class="m3-tab-panel ${activeTab === 'typography' ? 'active' : ''}" id="settings-panel-typography"
            role="tabpanel" aria-labelledby="settings-tab-typography" data-settings-panel="typography">
            <div class="m3-preview-card">
                <div class="setting-section-title"><i class="fa-solid fa-eye"></i> <span>${t('previewTitle')}</span></div>
                <div class="m3-preview-ar">${previewArabicHtml}</div>
                <div class="m3-preview-tr" dir="${previewTextDir}">${t('previewTransSample')}</div>
            </div>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-font"></i> <span>${t('fontsSection')}</span></div>
                <div style="margin-bottom: 10px;">
                    <label class="setting-label" for="arabic-font-select">${t('arFontLabel')}</label>
                    <select id="arabic-font-select" class="m3-select">${arFontOpts}</select>
                </div>
                <div>
                    <label class="setting-label" for="trans-font-select">${t('transFontLabel')}</label>
                    <select id="trans-font-select" class="m3-select">${trFontOpts}</select>
                </div>
                <div class="range-wrapper">
                    <div class="range-header"><span>${t('arSizeLabel')}</span><span id="ar-font-val">28px</span></div>
                    <input type="range" id="ar-size-slider" min="18" max="46" value="28">
                </div>
                <div class="range-wrapper">
                    <div class="range-header"><span>${t('transSizeLabel')}</span><span id="trans-font-val">16px</span></div>
                    <input type="range" id="trans-size-slider" min="12" max="28" value="16">
                </div>
            </div>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-highlighter"></i> <span>${t('marksSection')}</span></div>
                <label class="setting-label">${t('marksModeLabel')}</label>
                <div class="marks-mode-group">${markModes}</div>
                <div id="marks-custom-body" class="trans-section-body">
                    <div class="range-wrapper">
                        <div class="range-header"><span>${t('marksScaleLabel')}</span><span id="marks-scale-val">110%</span></div>
                        <input type="range" id="marks-scale-slider" min="0.8" max="1.5" step="0.05" value="1.1">
                    </div>
                    <div class="setting-row">
                        <span class="setting-label">${t('marksGlowLabel')}</span>
                        <label class="m3-switch"><input type="checkbox" id="marks-glow-toggle"><span class="m3-slider"></span></label>
                    </div>
                    <div class="setting-row">
                        <span class="setting-label">${t('marksLegendLabel')}</span>
                        <label class="m3-switch"><input type="checkbox" id="marks-legend-toggle"><span class="m3-slider"></span></label>
                    </div>
                    <div id="marks-colors-wrap">
                        <div class="marks-colors-head">
                            <span class="setting-label">${t('marksColorsLabel')}</span>
                            <button class="trans-reset-btn" id="reset-mark-colors-btn" type="button">${t('resetMarkColorsBtn')}</button>
                        </div>
                        <div class="marks-color-grid">${markColors}</div>
                    </div>
                </div>
                <div class="setting-row"><span class="setting-label">${t('marksSidebarsLabel')}</span><label class="m3-switch"><input type="checkbox" id="marks-sidebars-toggle"><span class="m3-slider"></span></label></div>
            </div>
        </div>

        <div class="m3-tab-panel ${activeTab === 'appearance' ? 'active' : ''}" id="settings-panel-appearance"
            role="tabpanel" aria-labelledby="settings-tab-appearance" data-settings-panel="appearance">
            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-palette"></i> <span>${t('themeSection')}</span></div>
                <div class="range-wrapper">
                    <div class="range-header"><span>${t('brightnessLabel')}</span><span id="brightness-val">100%</span></div>
                    <input type="range" id="brightness-slider" min="15" max="100" value="100">
                </div>
                <label class="setting-label" style="margin-top:8px;">${t('paletteLabel')}</label>
                <div class="theme-swatches" id="theme-swatches">${swatchesHtml}</div>
            </div>

            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-globe"></i> <span>${t('uiLangSection')}</span></div>
                <label class="setting-label" for="ui-lang-select">${t('uiLangLabel')}</label>
                <select id="ui-lang-select" class="m3-select">${localeOptions}</select>
            </div>
            <div class="setting-section">
                <div class="setting-section-title"><i class="fa-solid fa-sliders"></i> <span>${t('interfaceSection')}</span></div>
                <div class="setting-row"><span class="setting-label">${t('topScrollBarLabel')}</span><label class="m3-switch"><input type="checkbox" id="top-scroll-toggle"><span class="m3-slider"></span></label></div>
                <div class="setting-row"><span class="setting-label">${t('tooltipsLabel')}</span><label class="m3-switch"><input type="checkbox" id="tooltips-toggle"><span class="m3-slider"></span></label></div>
            </div>
        </div>

        <div class="modal-footer-actions">
            <button class="btn-text" id="reset-factory-btn" type="button" style="flex:1;">${t('resetFactoryBtn')}</button>
            <button class="btn-text btn-primary" id="close-settings-btn" type="button" style="flex:1;">${t('closeBtn')}</button>
        </div>
    `;
}