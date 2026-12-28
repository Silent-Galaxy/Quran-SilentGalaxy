export const API_BASE_URL = 'https://api.alquran.cloud/v1';

export const AVAILABLE_TRANSLATIONS = {
    'fa.ansarian': { name: 'استاد حسین انصاریان (پیش‌فرض)', lang: 'fa', dir: 'rtl' },
    'fa.fooladvand': { name: 'محمدمهدی فولادوند', lang: 'fa', dir: 'rtl' },
    'fa.makarem': { name: 'ناصر مکارم شیرازی', lang: 'fa', dir: 'rtl' },
    'fa.ghomshei': { name: 'مهدی الهی قمشه‌ای', lang: 'fa', dir: 'rtl' },
    'fa.bahrampour': { name: 'ابوالفضل بهرام‌پور', lang: 'fa', dir: 'rtl' },
    'fa.khorramshahi': { name: 'بهاءالدین خرمشاهی', lang: 'fa', dir: 'rtl' },
    'fa.ayati': { name: 'عبدالمحمد آیتی', lang: 'fa', dir: 'rtl' },
    'fa.khorramdel': { name: 'مصطفی خرمدل (تفسیر نور)', lang: 'fa', dir: 'rtl' },
    'fa.mojtabavi': { name: 'سید جلال‌الدین مجتبوی', lang: 'fa', dir: 'rtl' },
    'fa.moezzi': { name: 'محمدکاظم معزی', lang: 'fa', dir: 'rtl' },
    'fa.sadeqi': { name: 'محمد صادقی تهرانی', lang: 'fa', dir: 'rtl' },
    'fa.safavi': { name: 'سید محمدرضا صفوی', lang: 'fa', dir: 'rtl' },
    'fa.gharaati': { name: 'محسن قرائتی', lang: 'fa', dir: 'rtl' },
    'ar.muyassar': { name: 'التفسير الميسر (عربی)', lang: 'ar', dir: 'rtl' },
    'ar.jalalayn': { name: 'تفسير الجلالين (عربی)', lang: 'ar', dir: 'rtl' },
    'en.sahih': { name: 'English (Saheeh International)', lang: 'en', dir: 'ltr' },
    'en.qarai': { name: 'English (Ali Quli Qarai)', lang: 'en', dir: 'ltr' },
    'en.shakir': { name: 'English (M. H. Shakir)', lang: 'en', dir: 'ltr' },
    'en.yusufali': { name: 'English (Abdullah Yusuf Ali)', lang: 'en', dir: 'ltr' },
    'en.pickthall': { name: 'English (Pickthall)', lang: 'en', dir: 'ltr' },
    'en.hilali': { name: 'English (Hilali & Khan)', lang: 'en', dir: 'ltr' },
    'en.transliteration': { name: 'آوانویسی لاتین (Transliteration)', lang: 'en', dir: 'ltr' }
};

export const QARI_GROUPS = [
    { id: 'featured', labelKey: 'qariGroupFeatured' },
    { id: 'mujawwad', labelKey: 'qariGroupMujawwad' },
    { id: 'murattal', labelKey: 'qariGroupMurattal' },
    { id: 'bilingual', labelKey: 'qariGroupBilingual' }
];

export const AVAILABLE_QARIS = [
    { id: 'ar.alafasy', group: 'featured', label: 'مشاری راشد العفاسی (استاندارد جهانی)', short: 'مشاری العفاسی' },
    { id: 'ar.parhizgar', group: 'featured', label: 'استاد شهریار پرهیزگار (آموزشی)', short: 'شهریار پرهیزگار' },
    { id: 'ar.husary', group: 'featured', label: 'محمود خلیل الحصری (مرتل آموزشی)', short: 'الحصری مرتل' },
    { id: 'ar.abdulbasitmurattal', group: 'featured', label: 'عبدالباسط عبدالصمد (مرتل)', short: 'عبدالباسط مرتل' },
    { id: 'ar.minshawi', group: 'featured', label: 'محمد صدیق منشاوی (مرتل)', short: 'منشاوی مرتل' },
    { id: 'ar.abdulbasitmujawwad', group: 'mujawwad', label: 'عبدالباسط عبدالصمد (مجود)', short: 'عبدالباسط مجود' },
    { id: 'ar.minshawimujawwad', group: 'mujawwad', label: 'محمد صدیق منشاوی (مجود)', short: 'منشاوی مجود' },
    { id: 'ar.husarymujawwad', group: 'mujawwad', label: 'محمود خلیل الحصری (مجود)', short: 'الحصری مجود' },
    { id: 'ar.abdurrahmaansudais', group: 'murattal', label: 'عبدالرحمن السدیس', short: 'عبدالرحمن السدیس' },
    { id: 'ar.saoodshuraym', group: 'murattal', label: 'سعود الشریم', short: 'سعود الشریم' },
    { id: 'ar.mahermuaiqly', group: 'murattal', label: 'ماهر المعیقلی', short: 'ماهر المعیقلی' },
    { id: 'ar.shaatree', group: 'murattal', label: 'ابوبکر الشاطری', short: 'ابوبکر الشاطری' },
    { id: 'ar.hudhaify', group: 'murattal', label: 'علی الحذیفی', short: 'علی الحذیفی' },
    { id: 'ar.ahmedajamy', group: 'murattal', label: 'احمد بن علی العجمی', short: 'احمد العجمی' },
    { id: 'ar.muhammadjibreel', group: 'murattal', label: 'محمد جبرئیل', short: 'محمد جبرئیل' },
    { id: 'ar.muhammadayyoub', group: 'murattal', label: 'محمد ایوب', short: 'محمد ایوب' },
    { id: 'ar.hanirifai', group: 'murattal', label: 'هانی الرفاعی', short: 'هانی الرفاعی' },
    { id: 'ar.abdullahbasfar', group: 'murattal', label: 'عبدالله بصفر', short: 'عبدالله بصفر' },
    { id: 'fa.hedayatfarfooladvand', group: 'bilingual', label: 'تلاوت + ترجمه گویای فارسی (فولادوند)', short: 'گویای فارسی' }
];

export const ARABIC_FONTS = [
    { value: "'Amiri Quran', serif", label: 'امیری قرآنی (Amiri Quran - عثمان طه)' },
    { value: "'Scheherazade New', serif", label: 'شهرزاد نسخ (Scheherazade New)' },
    { value: "'Noto Naskh Arabic', serif", label: 'نوتو نسخ عربی (Noto Naskh)' },
    { value: "'Lateef', serif", label: 'لطیف (Lateef)' },
    { value: "'Vazirmatn', sans-serif", label: 'وزیرمتن عربی (Vazirmatn)' },
    { value: "'Mikhak', 'Amiri Quran', sans-serif", label: 'خط میخک (Mikhak)' }
];

export const TRANS_FONTS = [
    { value: "'Vazirmatn', sans-serif", label: 'وزیرمتن (Vazirmatn)' },
    { value: "'Mikhak', 'Vazirmatn', sans-serif", label: 'خط میخک (Mikhak)' },
    { value: "'Estedad', 'Vazirmatn', sans-serif", label: 'استعداد (Estedad)' },
    { value: "'Sahel', 'Vazirmatn', sans-serif", label: 'ساحل (Sahel)' },
    { value: "'Shabnam', 'Vazirmatn', sans-serif", label: 'شبنم (Shabnam)' },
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

export const SPOKEN_TRANSLATIONS = [
    { id: 'none', urlBase: '', labelKey: 'spokenTransNone', playingKey: '' },
    { id: 'fa.fooladvand', urlBase: 'https://everyayah.com/data/translations/Fooladvand_Hedayatfar_40Kbps', labelKey: 'spokenTransFooladvand', playingKey: 'spokenTransPlayingFooladvand' },
    { id: 'fa.makarem', urlBase: 'https://everyayah.com/data/translations/Makarem_Kabiri_16Kbps', labelKey: 'spokenTransMakarem', playingKey: 'spokenTransPlayingMakarem' }
];

export function buildSpokenTranslationUrl(transId, surahNumber, ayahNumber) {
    const found = SPOKEN_TRANSLATIONS.find((x) => x.id === transId);
    if (!found?.urlBase) return '';
    return `${found.urlBase}/${String(surahNumber).padStart(3, '0')}${String(ayahNumber).padStart(3, '0')}.mp3`;
}

export const MARKS_MODES = ['vivid', 'classic', 'normal', 'hidden'];

export const DEFAULT_MARK_COLORS = {
    waqf: '#f59e0b',
    lazim: '#ef4444',
    mamnoo: '#ec4899',
    special: '#06b6d4'
};

export const SURAH_SEARCH_ALIASES = {
    1: 'حمد فاتحه الفاتحه',
    3: 'ال عمران آل عمران',
    4: 'نسا نساء',
    5: 'مائده مایده',
    9: 'توبه برائت',
    17: 'اسرا اسراء بنی اسرائیل',
    20: 'طه طاها',
    21: 'انبیا انبیاء',
    23: 'مومنون مؤمنون',
    26: 'شعرا شعراء',
    34: 'سبا سبأ',
    35: 'فاطر ملائکه',
    36: 'یس یاسین',
    38: 'ص صاد',
    40: 'غافر مومن مؤمن',
    41: 'فصلت حم سجده',
    42: 'شورا شوری',
    50: 'ق قاف',
    55: 'رحمن رحمان الرحمن',
    67: 'ملک تبارک',
    68: 'قلم نون',
    75: 'قیامت قیامه',
    76: 'انسان دهر هل اتی',
    78: 'نبا نبأ عم',
    87: 'اعلی اعلا',
    93: 'ضحی ضحا',
    94: 'شرح انشراح الم نشرح',
    111: 'مسد تبت لهب',
    112: 'اخلاص توحید قل هو الله'
};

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
    autoScroll: true,
    playBismillahOnStart: true,
    resumeOnStart: true,
    trackLastRead: true,
    marksMode: 'vivid',
    marksScale: 1.1,
    marksGlow: true,
    showMarksLegend: false,
    showMarksSidebars: true,
    markColors: { ...DEFAULT_MARK_COLORS },
    showTopScrollBar: true,
    showTooltips: true,
    spokenTranslation: 'none'
};