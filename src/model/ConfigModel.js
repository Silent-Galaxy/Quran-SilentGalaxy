export const API_BASE_URL = 'https://api.alquran.cloud/v1';

export const AVAILABLE_TRANSLATIONS = {
    'fa.ansarian': { name: 'استاد حسین انصاریان (پیش‌فرض)', lang: 'fa', dir: 'rtl' },
    'fa.fooladvand': { name: 'محمدمهدی فولادوند', lang: 'fa', dir: 'rtl' },
    'fa.makarem': { name: 'ناصر مکارم شیرازی', lang: 'fa', dir: 'rtl' },
    'fa.ghomshei': { name: 'مهدی الهی قمشه‌ای', lang: 'fa', dir: 'rtl' },
    'fa.bahrampour': { name: 'ابوالفضل بهرام‌پور', lang: 'fa', dir: 'rtl' },
    'fa.khorramshahi': { name: 'بهاءالدین خرمشاهی', lang: 'fa', dir: 'rtl' },
    'en.sahih': { name: 'English (Saheeh International)', lang: 'en', dir: 'ltr' }
};

export const AVAILABLE_QARIS = [
    { id: 'ar.alafasy', label: 'مشاری راشد العفاسی (استاندارد جهانی)', short: 'مشاری العفاسی' },
    { id: 'ar.abdulbasitmujawwad', label: 'عبدالباسط مجود', short: 'عبدالباسط مجود' },
    { id: 'ar.minshawi', label: 'محمد صدیق منشاوی', short: 'محمد صدیق منشاوی' },
    { id: 'ar.saoodshuraym', label: 'سعود الشریم', short: 'سعود الشریم' },
    { id: 'ar.parhizgar', label: 'شهریار پرهیزگار (آموزشی)', short: 'شهریار پرهیزگار' }
];

export const ARABIC_FONTS = [
    { value: "'Amiri Quran', serif", label: 'امیری قرآنی (Amiri Quran - عثمان طه)' },
    { value: "'Scheherazade New', serif", label: 'شهرزاد نسخ (Scheherazade New)' },
    { value: "'Noto Naskh Arabic', serif", label: 'نوتو نسخ عربی (Noto Naskh)' },
    { value: "'Lateef', serif", label: 'لطیف (Lateef)' },
    { value: "'Vazirmatn', sans-serif", label: 'وزیرمتن عربی (Vazirmatn)' }
];

export const TRANS_FONTS = [
    { value: "'Vazirmatn', sans-serif", label: 'وزیرمتن (Vazirmatn)' },
    { value: "'Noto Sans Arabic', sans-serif", label: 'نوتو سنس عربی (Noto Sans)' },
    { value: "'Noto Naskh Arabic', serif", label: 'نوتو نسخ (Noto Naskh)' },
    { value: "'Amiri Quran', serif", label: 'قلم سنتی امیری (Amiri)' },
    { value: 'system-ui, -apple-system, sans-serif', label: 'قلم سیستمی دستگاه' }
];

export const THEME_SWATCHES = [
    { id: 'dark', color: '#111411', title: 'Dark (Default)' },
    { id: '', color: '#1b6d45', title: 'Green' },
    { id: 'emerald', color: '#006c4c', title: 'Emerald' },
    { id: 'navy', color: '#1a568c', title: 'Navy' },
    { id: 'gold', color: '#7b5800', title: 'Gold' },
    { id: 'ruby', color: '#9b4050', title: 'Ruby' },
    { id: 'violet', color: '#6750a4', title: 'Violet' },
    { id: 'teal', color: '#006972', title: 'Teal' }
];

export const PLAYBACK_RATES = [1, 1.25, 1.5, 0.75];

export const DEFAULT_PREFERENCES = {
    currentSurah: 1,
    playMode: 'surah',
    qari: 'ar.alafasy',
    theme: 'dark',
    uiLang: 'fa',
    showTranslation: true,
    selectedTranslations: ['fa.ansarian'],
    arabicFont: "'Amiri Quran', serif",
    transFont: "'Vazirmatn', sans-serif",
    arabicSize: 28,
    transSize: 16,
    volume: 1,
    playbackRate: 1,
    brightness: 100,
    autoScroll: true
};