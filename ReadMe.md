<div dir="rtl">

# 📖 سامانه جامع قرآن کریم | Quran Pro (Material 3 — MVCL)

<p align="center">
  <img src="https://img.shields.io/badge/Version-3.7.2-006c4c?style=for-the-badge" alt="Version" />
  <img src="https://img.shields.io/badge/Architecture-MVCL%20ES%20Modules-f7df1e?style=for-the-badge&logo=javascript&logoColor=black" alt="Stack" />
  <img src="https://img.shields.io/badge/File%20Limit-%3C%3D%20200%20Lines-e91e63?style=for-the-badge" alt="Standard" />
  <img src="https://img.shields.io/badge/Design-Material%20Design%203-4285f4?style=for-the-badge&logo=materialdesign&logoColor=white" alt="Design" />
  <img src="https://img.shields.io/badge/License-MIT-success?style=for-the-badge" alt="License" />
</p>

<p align="center">
  <b>وب‌اپلیکیشن استاندارد، ماژولار و بدون وابستگی (Zero-Build ES Modules) بر پایه معماری مهندسی MVCL (Model - View - Controller - Language) و طراحی Material Design 3 برای قرائت، پژوهش تطبیقی ترجمه‌ها و استماع ترتیل قرآن کریم.</b>
</p>

<p align="center">
  <a href="#-دموی-آنلاین">دموی آنلاین</a> •
  <a href="#-گالری-تصاویر">گالری تصاویر</a> •
  <a href="#-ویژگی‌های-کلیدی-و-بهینه‌سازی‌ها">ویژگی‌ها</a> •
  <a href="docs/USER_GUIDE.md">راهنمای استفاده</a> •
  <a href="#-معماری-استاندارد-mvcl">معماری MVCL</a> •
  <a href="#-نحوه-اجرا-و-آزمون-استانداردها">اجرا و تست</a> •
  <a href="#-دیاگرام‌های-مهندسی-plantuml">دیاگرام‌ها</a>
</p>

---

## 🌟 دموی آنلاین
- 👉 **[مشاهده نسخه زنده در سرور کلادفلر](https://quran.silentgalaxy.ir/)**
- 👉 **[مشاهده نسخه پیشین در CodePen](https://codepen.io/editor/Silent-Galaxy/pen/01a192b0-cbd7-7082-8434-665dfe2d6fae)**

---

## 🖼 گالری تصاویر

<table align="center" width="100%">
  <tr>
    <td align="center" width="50%"><img src="image.png" alt="تنظیمات شخصی‌سازی" width="100%" /><br><sub><b>تنظیمات کاربرپسند</b></sub></td>
    <td align="center" width="50%"><img src="image-1.png" alt="نمای اصلی آیات و ترجمه" width="100%" /><br><sub><b>نمای اصلی آیات و ترجمه‌های موازی</b></sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="image-2.png" alt="آمار مطالعه و مصرف شبکه" width="100%" /><br><sub><b>آمار مطالعه و مصرف شبکه</b></sub></td>
    <td align="center" width="50%"><img src="image-3.png" alt="فهرست سوره‌های قرآن" width="100%" /><br><sub><b>فهرست ۱۱۴ سوره با جستجوگر</b></sub></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="image-4.png" alt="هایلایت سوره فعال" width="75%" /><br><sub><b>هایلایت سوره فعال در منوی کشویی</b></sub></td>
  </tr>
</table>

---

## ✨ ویژگی‌های کلیدی و بهینه‌سازی‌ها

- **🌐 چندزبانه‌سازی کامل (لایه Language):** پشتیبانی آنی از رابط کاربری **فارسی (`RTL`)**، **عربی (`RTL`)** و **انگلیسی (`LTR`)** با قالب‌بندی بومی اعداد.
- **🔠 مقایسه همزمان ۲۲ ترجمه و تفسیر با ۱۹ قاری دسته‌بندی‌شده (M3 Tabs):** انصاریان، فولادوند، مکارم، قمشه‌ای، بهرام‌پور، خرمشاهی، آیتی، خرمدل، مجتبوی، معزی، صادقی، صفوی، قرائتی، المیسر، الجلالین، Saheeh، Qarai، Shakir، Yusuf Ali، Pickthall، Hilali و Transliteration همراه با جستجو، فیلتر زبانی، پیش‌نمایش زنده خط و **۱۹ قاری بین‌المللی و آموزشی + ترجمه گویای فارسی**.
- **🎨 علائم رنگی، پرجزئیات و قابل شخصی‌سازی تجوید:** تفکیک دقیق وقف‌ها (`صلے`، `قلے`، `ج`، `معانقه`، `لازم`، `ممنوع`، `سکته`، `مد صله`، `حزب`، `سجده`) با ۴ حالت نمایش، رنگ‌بندی دلخواه، نوار راهنما و نوار پیمایش بالای صفحه.
- **🎧 داک شناور صوتی Material Design 3 + ترجمه صوتی ترتیبی:** کپسول متمرکز پخش و صدا، **۳ کارت رادیویی شفاف (`۱. تلاوت عربی ← ۲. ترجمه فارسی فولادوند/مکارم`)**، نوار پیشرفت خطی قابل کلیک (Seek)، ۳ مود پخش، **کنترل سرعت (`0.75x` تا `1.5x`)**، میانبرهای صفحه‌کلید، **Preload** و **ادامه خودکار از آخرین آیه با تنظیمات پیگیری مطالعه**.
- **🏷 نوار وضعیت تعاملی و تولتیپ‌های آنی Material 3:** ۵ چیپ کوتاه و قابل کلیک بالای صفحه برای تغییر فوری حالت صوت، ترجمه متنی و علائم قرآنی + تولتیپ‌های سریع روی تمام دکمه‌ها و علائم وقف (هر دو قابل فعال/غیرفعال‌سازی در تنظیمات) و بهینه‌سازی کامل موبایل.
- **⚡ بهینه‌سازی شبکه و جستجو:** کش حافظه (`Map`)، لغو درخواست‌های همپوشان (`AbortController`)، هدر `no-store` در `_headers`، رندر یک‌باره با `DocumentFragment`، جستجوی نرمال‌سازی‌شده بدون اعراب و اعلان‌های Material 3 Toast.

---

## 🏛 معماری استاندارد MVCL

تمامی فایل‌های کد، استایل و مستندات این مخزن طبق قانون پروژه دارای **سقف حداکثر ۲۰۰ خط** هستند:

```text
Quran-SilentGalaxy/
├── index.html                  # پوسته معنایی HTML5 و نقطه ورود
├── docs/                       # STANDARDS.md (قانون <=200 خط)، TASKS.md، ARCHITECTURE.md و دیاگرام‌ها
├── src/
│   ├── main.js                 # سیم‌کشی لایه‌های MVCL و راه‌اندازی
│   ├── styles/                 # استایل‌های ماژولار M3 (tokens, base, layout, components, marks, player, controls, settings, status, modals)
│   ├── language/               # [L] LanguageManager + دیکشنری‌های fa.js، en.js، ar.js
│   ├── model/                  # [M] ConfigModel، StorageModel، AppStateModel، QuranApiModel، TajweedParserModel، AudioEngineModel
│   ├── view/                   # [V] DomHelpers، SurahView، PlayerView، DrawerView، SettingsTemplate، SettingsView، StatusBarView، StatsView
│   └── controller/             # [C] AppController، BismillahManager، SurahController، PlayerController، SettingsController
├── scripts/check-standards.mjs # اسکریپت بررسی خودکار سقف ۲۰۰ خط
└── tests/                      # تست‌های واحد (mvcl.test.mjs، bootstrap.test.mjs، features.test.mjs)
```

📄 اسناد پروژه: **[راهنمای کامل کار با برنامه](docs/USER_GUIDE.md)** • **[استانداردهای پروژه](docs/STANDARDS.md)** • **[تسک‌ها و نقشه راه](docs/TASKS.md)** • **[راهنمای معماری](docs/ARCHITECTURE.md)** • **[تاریخچه نسخه‌ها (SemVer)](CHANGELOG.md)**

---

## 🚀 نحوه اجرا و آزمون استانداردها

به دلیل استفاده از ماژول‌های بومی جاوااسکریپت (`ES Modules`)، پروژه را روی یک وب‌سرور محلی اجرا کنید:

```bash
git clone https://github.com/Silent-Galaxy/Quran-SilentGalaxy.git
cd Quran-SilentGalaxy
python3 -m http.server 8000
# سپس آدرس http://localhost:8000 را در مرورگر باز کنید
```

بررسی خودکار استانداردها و اجرای تست‌های واحد (نیازمند Node.js نسخه ۱۸+ بدون هیچ پکیج خارجی):

```bash
node scripts/check-standards.mjs
node --test tests/mvcl.test.mjs tests/bootstrap.test.mjs tests/features.test.mjs
```

---

## 📐 دیاگرام‌های مهندسی (PlantUML)

| دیاگرام | پیش‌نمایش | سورس PlantUML |
| :--- | :---: | :--- |
| ۱. معماری کلان MVCL | <img src="image-5.png" width="140" /> | [`01-mvcl-architecture.puml`](docs/diagrams/01-mvcl-architecture.puml) |
| ۲. توالی بارگذاری سوره | <img src="image-6.png" width="140" /> | [`02-surah-sequence.puml`](docs/diagrams/02-surah-sequence.puml) |
| ۳. ماشین وضعیت پلیر صوتی | <img src="image-7.png" width="140" /> | [`03-audio-state-machine.puml`](docs/diagrams/03-audio-state-machine.puml) |
| ۴. پایپ‌لاین علائم تجوید | <img src="image-8.png" width="140" /> | [`04-tajweed-pipeline.puml`](docs/diagrams/04-tajweed-pipeline.puml) |
| ۵. مدل داده و وضعیت | <img src="image-9.png" width="140" /> | [`05-state-model.puml`](docs/diagrams/05-state-model.puml) |
| ۶. سلسله‌مراتب کامپوننت‌ها | <img src="image-10.png" width="140" /> | [`06-ui-hierarchy.puml`](docs/diagrams/06-ui-hierarchy.puml) |
| ۷. سفر و جریان کاربری | <img src="image-11.png" width="140" /> | [`07-user-journey.puml`](docs/diagrams/07-user-journey.puml) |

---

## 🤝 مشارکت و لایسنس
پروژه تحت مجوز **MIT** منتشر شده است. با ارسال Pull Request یا ثبت Issue می‌توانید در توسعه فاز ۳ مشارکت کنید.

</div>