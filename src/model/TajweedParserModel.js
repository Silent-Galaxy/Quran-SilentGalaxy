const SYMBOL_RULES = [
    { regex: /([\u06D6])/g, cls: 'mark-waqf-wasl', cat: 'waqf', glyph: '\u06D6', shortKey: 'legendWasl', labelKey: 'markWaqfWasl' },
    { regex: /([\u06D7])/g, cls: 'mark-waqf-qif', cat: 'waqf', glyph: '\u06D7', shortKey: 'legendQif', labelKey: 'markWaqfQif' },
    { regex: /([\u06DA])/g, cls: 'mark-waqf-jaiz', cat: 'waqf', glyph: '\u06DA', shortKey: 'legendJaiz', labelKey: 'markWaqfJaiz' },
    { regex: /([\u06DB])/g, cls: 'mark-muanaqah', cat: 'waqf', glyph: '\u06DB', shortKey: 'legendMuanaqah', labelKey: 'markMuanaqah' },
    { regex: /([\u06D8])/g, cls: 'mark-lazim', cat: 'lazim', glyph: '\u06D8', shortKey: 'legendLazim', labelKey: 'markLazim' },
    { regex: /([\u06D9])/g, cls: 'mark-mamnoo', cat: 'mamnoo', glyph: '\u06D9', shortKey: 'legendMamnoo', labelKey: 'markMamnoo' },
    { regex: /([\u06DC])/g, cls: 'mark-saktah', cat: 'saktah', glyph: '\u06DC', shortKey: 'legendSaktah', labelKey: 'markSaktah' },
    { regex: /([\u06E5\u06E6])/g, cls: 'mark-silah', cat: 'silah', glyph: '\u06E5', shortKey: 'legendSilah', labelKey: 'markSilah' },
    { regex: /([\u06DE])/g, cls: 'mark-hizb', cat: 'special', glyph: '\u06DE', shortKey: 'legendHizb', labelKey: 'markHizb' },
    { regex: /([\u06E9])/g, cls: 'mark-sajdah', cat: 'special', glyph: '\u06E9', shortKey: 'legendSajdah', labelKey: 'markSajdah' },
    { regex: /([\u06DD])/g, cls: 'mark-ayah', cat: 'ayah', labelKey: 'markAyah' }
];

export const QURAN_LEGEND_ITEMS = SYMBOL_RULES.filter((r) => Boolean(r.shortKey));

export function escapeHtml(str) {
    return String(str ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export function formatArabicWithColoredSymbols(text, translator = (k) => k) {
    if (!text) return '';
    let safeText = escapeHtml(text);

    for (const rule of SYMBOL_RULES) {
        const title = escapeHtml(translator(rule.labelKey));
        safeText = safeText.replace(
            rule.regex,
            `<span class="quran-mark ${rule.cls}" data-mark-cat="${rule.cat}" title="${title}">$1</span>`
        );
    }
    return safeText;
}

export function normalizeSearchText(text) {
    if (!text) return '';
    return String(text)
        .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
        .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\u200C\u200D\u200E\u200F]/g, ' ')
        .replace(/[\u0610-\u061A\u0640\u0621\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
        .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
        .replace(/[\u064A\u0649\u0626]/g, '\u06CC')
        .replace(/\u0643/g, '\u06A9')
        .replace(/\u0629/g, '\u0647')
        .replace(/\u0624/g, '\u0648')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
}