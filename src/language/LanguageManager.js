import { fa } from './fa.js';
import { en } from './en.js';
import { ar } from './ar.js';

const LOCALES = { fa, en, ar };

export class LanguageManager {
    constructor(initialLang = 'fa') {
        this.currentLang = LOCALES[initialLang] ? initialLang : 'fa';
    }

    getAvailableLocales() {
        return Object.values(LOCALES).map((loc) => loc.meta);
    }

    getLocaleMeta() {
        return LOCALES[this.currentLang].meta;
    }

    setLocale(langCode) {
        if (!LOCALES[langCode]) return false;
        this.currentLang = langCode;
        this.applyDocumentLocale();
        return true;
    }

    t(key, params = {}) {
        const dict = LOCALES[this.currentLang] || LOCALES.fa;
        let text = dict[key] ?? LOCALES.fa[key] ?? key;

        Object.entries(params).forEach(([paramKey, paramValue]) => {
            text = text.replaceAll(`{${paramKey}}`, String(paramValue));
        });
        return text;
    }

    formatNumber(value) {
        const num = Number(value);
        if (Number.isNaN(num)) return String(value);
        const locale = this.getLocaleMeta().digitLocale;
        return new Intl.NumberFormat(locale, { useGrouping: false }).format(num);
    }

    formatDecimal(value, digits = 2) {
        const num = Number(value);
        if (Number.isNaN(num)) return String(value);
        const locale = this.getLocaleMeta().digitLocale;
        return new Intl.NumberFormat(locale, {
            minimumFractionDigits: digits,
            maximumFractionDigits: digits
        }).format(num);
    }

    formatPercent(ratio) {
        const pct = Math.round(Number(ratio) * 100);
        const symbol = this.currentLang === 'en' ? '%' : '٪';
        return `${this.formatNumber(pct)}${symbol}`;
    }

    applyDocumentLocale(root = typeof document !== 'undefined' ? document : null) {
        if (!root) return;
        const meta = this.getLocaleMeta();

        if (root.documentElement) {
            root.documentElement.lang = meta.code;
            root.documentElement.dir = meta.dir;
        }
        if (typeof root.title === 'string') {
            root.title = this.t('appTitle');
        }

        root.querySelectorAll('[data-i18n]').forEach((el) => {
            el.textContent = this.t(el.dataset.i18n);
        });
        root.querySelectorAll('[data-i18n-title]').forEach((el) => {
            const label = this.t(el.dataset.i18nTitle);
            el.setAttribute('data-tooltip', label);
            el.setAttribute('aria-label', label);
            el.removeAttribute('title');
        });
        root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
            el.setAttribute('placeholder', this.t(el.dataset.i18nPlaceholder));
        });
    }
}