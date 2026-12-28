export const HELP_CONTENT = {
    fa: {
        title: 'راهنمای سریع کار و تنظیمات',
        tabGuide: 'کار با برنامه',
        tabMarks: 'علائم قرآنی',
        tabDefaults: 'تنظیمات و پیش‌فرض‌ها',
        openRailsBtn: 'نمایش / مخفی ستون‌های علائم',
        closeBtn: 'بستن',
        railHints: { legendLazim: 'توقف حتمی', legendMamnoo: 'توقف نکنید', legendQif: 'توقف بهتر', legendWasl: 'ادامه بهتر', legendJaiz: 'توقف یا وصل', legendMuanaqah: 'در یکی بایست', legendSaktah: 'مکث بی‌نفس', legendSilah: 'کشش کوتاه', legendSajdah: 'موضع سجده', legendHizb: 'شروع بخش', legendAyah: 'شماره آیه' },
        cards: [
            {
                icon: 'fa-compass',
                heading: 'هدر، نوار وضعیت و پیمایش سریع',
                items: [
                    'دکمه ☰ فهرست ۱۱۴ سوره را با جستجوی فارسی/عربی، ارقام فارسی و فیلتر مکی/مدنی باز می‌کند.',
                    'کپسول (↑ ٪ ↓) بالای صفحه و خط پیشرفت، پرش سریع به بالا، آیه فعال یا پایین سوره را می‌دهد.',
                    'چیپ‌های زیر دکمه‌های قبلی/بعدی با یک کلیک حالت صوت، ترجمه متنی و سبک علائم را عوض می‌کنند.'
                ]
            },
            {
                icon: 'fa-headphones',
                heading: 'داک صوتی و ترتیب پخش آیه←فارسی',
                items: [
                    'از تب «ترجمه و قاری» یکی از ۳ کارت رادیویی را بزنید: فقط عربی، عربی←فولادوند یا عربی←مکارم.',
                    'با کلیک روی نوار پیشرفت بالای داک پایین می‌توانید به هر لحظه از صوت آیه بپرید.',
                    'در صورت مسدود بودن پخش خودکار بسم‌الله هنگام ورود، با اولین پخش ابتدا بسم‌الله تلاوت می‌شود.'
                ]
            },
            {
                icon: 'fa-keyboard',
                heading: 'میانبرهای صفحه‌کلید',
                shortcuts: [
                    ['Space', 'پخش یا مکث تلاوت'],
                    ['ArrowRight / ArrowLeft', 'آیه قبلی / بعدی (متناسب با راست‌به‌چپ)'],
                    ['Escape', 'بستن پنجره‌ها و منو']
                ]
            }
        ],
        settingsTips: [
            ['تب ترجمه و قاری', 'مقایسه همزمان ۲۲ ترجمه با فیلتر زبانی، ۱۹ قاری دسته‌بندی‌شده، پخش ترتیبی عربی←فارسی و ۳ سوییچ ادامه خودکار/پیگیری.'],
            ['تب قلم و خوانایی', 'پیش‌نمایش زنده، انتخاب قلم (امیری، میخک، وزیرمتن...) و ۴ حالت علائم (درخشان / کلاسیک / معمولی / غیرفعال) + رنگ دلخواه.'],
            ['تب ظاهر و زبان', '۸ تم رنگی، تنظیم روشنایی صفحه، زبان رابط (fa/en/ar) و سوییچ خاموش/روشن نوار پیمایش بالا و تولتیپ‌ها.']
        ],
        defaultsRows: [
            ['تم و نور', 'دارک (dark) | روشنایی ۱۰۰٪'],
            ['قلم و ترجمه', 'Amiri Quran (28px) | Vazirmatn (16px) | انصاریان'],
            ['صوت و قاری', 'مشاری العفاسی | فقط عربی | سرعت 1x | بسم‌الله روشن'],
            ['علائم و پیمایش', 'درخشان (۱۱۰٪) | ادامه خودکار روشن | ستون‌های کناری خاموش']
        ],
        resetNote: 'دکمه «پیش‌فرض کارخانه» تنظیمات و صوت قدیمی را درجا بازنشانی می‌کند، اما نشانک، سوره فعلی، زبان رابط و آمار شما حفظ می‌شود.'
    },
    en: {
        title: 'Quick User & Settings Guide',
        tabGuide: 'Using the App',
        tabMarks: 'Quran Marks',
        tabDefaults: 'Settings & Defaults',
        openRailsBtn: 'Toggle Side Marks Panels',
        closeBtn: 'Close',
        railHints: { legendLazim: 'Must stop', legendMamnoo: 'Do not stop', legendQif: 'Stop pref.', legendWasl: 'Join pref.', legendJaiz: 'Optional', legendMuanaqah: 'One only', legendSaktah: 'Brief pause', legendSilah: 'Short hold', legendSajdah: 'Prostration', legendHizb: 'Section mark', legendAyah: 'Ayah number' },
        cards: [
            {
                icon: 'fa-compass',
                heading: 'Header, Status Chips & Quick Scroll',
                items: [
                    'Menu (☰) opens all 114 surahs with Arabic/English search and Meccan/Medinan filters.',
                    'The top pill (↑ % ↓) and progress bar jump to top, active ayah, or bottom instantly.',
                    'Status chips let you toggle audio order, text translations, and mark styles in one tap.'
                ]
            },
            {
                icon: 'fa-headphones',
                heading: 'Audio Dock & Arabic→Persian Mode',
                items: [
                    'Pick one of 3 radio cards in Reading & Audio: Arabic only, Arabic→Fooladvand, or Arabic→Makarem.',
                    'Click anywhere on the floating dock progress bar to seek within the ayah audio.',
                    'If browser blocks startup Bismillah, clicking Play recites Bismillah before ayah 1.'
                ]
            },
            {
                icon: 'fa-keyboard',
                heading: 'Keyboard Shortcuts',
                shortcuts: [
                    ['Space', 'Play / Pause recitation'],
                    ['ArrowRight / ArrowLeft', 'Next / Previous ayah'],
                    ['Escape', 'Close active modal or drawer']
                ]
            }
        ],
        settingsTips: [
            ['Reading & Audio', 'Compare 22 translations with language filters, 19 grouped reciters, Arabic→Persian cards, and resume/tracking switches.'],
            ['Typography', 'Live preview, fonts & sizes, plus 4 Quran mark styles (Vivid/Classic/Normal/Disabled), scale, glow, side rails & custom colors.'],
            ['Appearance & Lang', '8 M3 color palettes, screen brightness, UI language (fa/en/ar), and toggles for top scroll bar & tooltips.']
        ],
        defaultsRows: [
            ['Theme & Light', 'Dark | Brightness 100%'],
            ['Fonts & Trans', 'Amiri Quran (28px) | Vazirmatn (16px) | Ansarian'],
            ['Audio & Qari', 'Alafasy | Arabic only | Speed 1x | Bismillah ON'],
            ['Marks & Resume', 'Vivid (110%) | Auto-resume ON | Side panels OFF']
        ],
        resetNote: 'Factory Reset restores defaults and clears stale audio immediately while preserving your bookmark, current surah, UI language, and stats.'
    },
    ar: {
        title: 'دليل الاستخدام والإعدادات السريع',
        tabGuide: 'طريقة الاستخدام',
        tabMarks: 'علامات المصحف',
        tabDefaults: 'الإعدادات والافتراضيات',
        openRailsBtn: 'إظهار / إخفاء الأعمدة الجانبية',
        closeBtn: 'إغلاق',
        railHints: { legendLazim: 'وقف حتمي', legendMamnoo: 'لا تقف', legendQif: 'الوقف أولى', legendWasl: 'الوصل أولى', legendJaiz: 'جائز الوجهين', legendMuanaqah: 'قف بأحدهما', legendSaktah: 'وقفة لطيفة', legendSilah: 'إشباع يسير', legendSajdah: 'موضع سجدة', legendHizb: 'بداية قسم', legendAyah: 'نهاية آية' },
        cards: [
            {
                icon: 'fa-compass',
                heading: 'الشريط العلوي وشريط الحالة والتمرير',
                items: [
                    'زر القائمة (☰) يفتح ١١٤ سورة مع بحث ذكي وفلتر مكي/مدني.',
                    'كبسولة التمرير (↑ ٪ ↓) وشريط التقدم يتيحان الانتقال السريع للأعلى أو الآية النشطة أو الأسفل.',
                    'شرائح الحالة السريعة تتيح تبديل نمط الصوت والترجمة النصية ونمط العلامات بنقرة واحدة.'
                ]
            },
            {
                icon: 'fa-headphones',
                heading: 'المشغل الصوتي وترتيب القراءة',
                items: [
                    'اختر من تبويب «الترجمة والقارئ» إحدى البطاقات الثلاث: العربية فقط أو العربية←فولادوند أو العربية←مكارم.',
                    'انقر على شريط تقدم الصوت أعلى المشغل السفلي للتنقل داخل الآية.',
                    'عند حظر التشغيل التلقائي للبسملة، تُتلى تلقائياً قبل بدء الآية الأولى عند الضغط على تشغيل.'
                ]
            },
            {
                icon: 'fa-keyboard',
                heading: 'اختصارات لوحة المفاتيح',
                shortcuts: [
                    ['Space', 'تشغيل / إيقاف مؤقت'],
                    ['ArrowRight / ArrowLeft', 'الآية السابقة / التالية'],
                    ['Escape', 'إغلاق النوافذ المفتوحة']
                ]
            }
        ],
        settingsTips: [
            ['الترجمة والقارئ', 'مقارنة ٢٢ ترجمة وتفسيراً، ١٩ قارئاً مصنفاً، بطاقات ترتيب الصوت، ومفاتيح المتابعة التلقائية.'],
            ['الخطوط والقراءة', 'معاينة حية، اختيار الخطوط والأحجام، ٤ أنماط للعلامات القرآنية مع تخصيص الألوان والأعمدة الجانبية.'],
            ['المظهر واللغة', '٨ سمات لونية، السطوع، لغة الواجهة، ومفاتيح إظهار شريط التمرير العلوي والتلميحات.']
        ],
        defaultsRows: [
            ['السمة والسطوع', 'الداكن (dark) | السطوع ١٠٠٪'],
            ['الخط والترجمة', 'Amiri Quran (28px) | Vazirmatn (16px) | أنصاريان'],
            ['الصوت والقارئ', 'العفاسي | العربية فقط | سرعة 1x | البسملة مفعلة'],
            ['العلامات والمتابعة', 'زاهي (١١٠٪) | متابعة تلقائية مفعلة | الأعمدة الجانبية متوقفة']
        ],
        resetNote: 'استعادة الافتراضي تعيد الإعدادات وتنظف الصوت القديم فوراً مع الحفاظ على موضع القراءة واللغة والإحصاءات.'
    }
};