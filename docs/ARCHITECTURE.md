# 🏛 مستندات معماری سیستم (MVCL Architecture Guide)

این پروژه با الگوی **MVCL (Model - View - Controller - Language)** مهندسی شده تا جداسازی دغدغه‌ها (**Separation of Concerns**)، تست‌پذیری و توسعه‌پذیری آن در سطح پروژه‌های استاندارد دانشگاهی تضمین شود.

---

## ۱. ساختار درختی ماژول‌ها (تمامی فایل‌ها <= ۲۰۰ خط)

```text
Quran-SilentGalaxy/
├── index.html                        # پوسته معنایی HTML و نقطه بارگذاری ماژول اصلی
├── ReadMe.md                         # معرفی پروژه، گالری و لینک‌های راهنما
├── _headers                          # هدرهای امنیتی و Cache-Control: no-store
├── docs/
│   ├── USER_GUIDE.md                 # راهنمای کامل کار با برنامه برای کاربران
│   ├── STANDARDS.md                  # استانداردهای کدنویسی و سقف ۲۰۰ خط
│   ├── TASKS.md                      # تسک‌های انجام‌شده و نقشه راه
│   ├── ARCHITECTURE.md               # معماری MVCL و جریان داده‌ها
│   └── diagrams/                     # کدهای PlantUML هر دیاگرام در فایل مجزا
├── src/
│   ├── main.js                       # ترکیب لایه‌ها و راه‌اندازی اپلیکیشن
│   ├── styles/                       # ماژول‌های M3 (شامل marks، settings، status و player)
│   ├── language/                     # [L] هسته چندزبانه‌سازی و دیکشنری‌های fa/en/ar
│   ├── model/                        # [M] Config (شامل EveryAyah)، Storage، State، Api، Tajweed و Audio
│   ├── view/                         # [V] DomHelpers (Tooltips)، Surah، Player، Drawer، Settings*، StatusBar و Stats
│   └── controller/                   # [C] App، BismillahManager، Surah، Player و Settings
├── scripts/check-standards.mjs       # بررسی خودکار قانون <= ۲۰۰ خط
└── tests/                            # mvcl.test.mjs، bootstrap.test.mjs و features.test.mjs
```

---

## ۲. نقش هر لایه در چرخه اجرای برنامه

1. **لایه Language (`src/language/`)**:
   - در زمان راه‌اندازی، زبان ذخیره‌شده (`fa`, `en`, `ar`) را بارگذاری کرده و صفات `lang` و `dir` سند را تنظیم می‌کند.
   - المان‌های دارای `data-i18n` را ترجمه کرده و کلیدهای متنی پویا را در اختیار `View` و `Controller` قرار می‌دهد.
2. **لایه Model (`src/model/`)**:
   - `AppStateModel` وضعیت کل سیستم را نگهداری و تغییرات را به مشترکین اعلام می‌کند.
   - `ConfigModel` نگاشت ۱۹ قاری، ۲۲ ترجمه، قلم‌ها، تم‌ها و آدرس‌های ترجمه صوتی فارسی (`EveryAyah`) را نگهداری می‌کند.
   - `QuranApiModel` درخواست‌های `AlQuran Cloud` را با کش حافظه و `AbortController` مدیریت می‌کند.
   - `AudioEngineModel` چرخه پخش، پاک‌سازی منبع (`clearSource`)، سرعت، Seek و پیش‌بارگذاری آیه/ترجمه بعدی را کنترل می‌کند.
3. **لایه View (`src/view/`)**:
   - با دریافت داده‌های خام از `Controller` و برچسب‌ها از `LanguageManager`، خروجی HTML ایمن تولید و DOM را به‌روزرسانی می‌کند.
4. **لایه Controller (`src/controller/`)**:
   - رویدادهای کلیک، اسلایدر، جستجو و کلیدهای میانبر (`Space`, `Escape`, `ArrowLeft/Right`) را دریافت کرده و عملیات مربوطه را بین `Model` و `View` هدایت می‌کند.

---

## ۳. دیاگرام‌های مهندسی PlantUML

تمامی دیاگرام‌های تحلیلی و طراحی در پوشه `docs/diagrams/` به‌صورت مستقل نگهداری می‌شوند:
- `01-mvcl-architecture.puml` — معماری کلان MVCL و سرویس‌های ابری
- `02-surah-sequence.puml` — توالی بارگذاری سوره و ترجمه‌های همزمان
- `03-audio-state-machine.puml` — ماشین وضعیت پلیر صوتی
- `04-tajweed-pipeline.puml` — پایپ‌لاین پردازش علائم وقف و تجوید
- `05-state-model.puml` — مدل داده و کلاس‌های وضعیت
- `06-ui-hierarchy.puml` — سلسله‌مراتب کامپوننت‌های رابط کاربری
- `07-user-journey.puml` — دیاگرام سفر کاربری