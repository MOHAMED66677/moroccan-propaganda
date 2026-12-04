/*
  Interface texts in the three languages of the site.
  ar = العربية (default, right-to-left)
  en = English (left-to-right)
  zgh = ⵜⴰⵎⴰⵣⵉⵖⵜ, Standard Moroccan Amazigh in Tifinagh (left-to-right)
  The Amazigh texts are a first draft: have them checked by a native speaker / IRCAM-trained editor.
*/
const LANGS = {
  ar: { label: "العربية", short: "ع", dir: "rtl", locale: "ar-MA" },
  en: { label: "English", short: "EN", dir: "ltr", locale: "en-GB" },
  zgh: { label: "ⵜⴰⵎⴰⵣⵉⵖⵜ", short: "ⵣ", dir: "ltr", locale: "fr-MA" }
};

const I18N = {
  ar: {
    brand: "الدعاية المغربية", tagline: "جريدة إلكترونية مغربية",
    home: "الرئيسية", opinion: "رأي", saved: "محفوظاتي", search: "بحث", darkMode: "الوضع الليلي", follow: "تابعنا",
    searchPh: "ابحث عن خبر، موضوع، مدينة...", allResults: "كل النتائج", noResultsFor: "لا توجد نتائج لـ", skip: "انتقل إلى المحتوى", toTop: "العودة إلى الأعلى",
    breaking: "عاجل", about: "منبر إعلامي مغربي مستقل، ينقل الخبر ويحكي القصة من زاوية مغربية.", sections: "الأقسام", followUs: "تابعونا",
    madeIn: "صُنع في المغرب", morocco: "المغرب", latestStories: "آخر القصص", trendingAria: "مواضيع رائجة", trending: "رائج الآن",
    ourSections: "أقسامنا", articles: "مقال", latest: "آخر الأخبار", mostRead: "الأكثر قراءة", video: "فيديو", more: "المزيد", in: "في",
    followTitle: "كل الأخبار، أولاً بأول.", followText: (b) => `تابعوا ${b} على مواقع التواصل الاجتماعي ولا تفوتوا أي خبر.`,
    searchResults: "نتائج البحث", allNews: "كل الأخبار", lastUpdate: "آخر تحديث", showMore: "عرض المزيد",
    noSaved: "لا توجد مقالات محفوظة بعد", noSavedHint: "اضغط على «حفظ» في أي مقال لتجده هنا لاحقاً.", noResults: "لا توجد نتائج", noResultsHint: "جرّب كلمة أخرى أو تصفّح الأقسام.", backHome: "العودة إلى الرئيسية",
    minRead: "د قراءة", share: "مشاركة", shareOn: "مشاركة على", whatsapp: "واتساب", copyLink: "نسخ الرابط", photo: "صورة",
    save: "حفظ", savedOne: "محفوظ", fontSize: "حجم الخط", smaller: "تصغير الخط", bigger: "تكبير الخط", aMinus: "أ−", aPlus: "أ+",
    disclaimer: (b) => `الآراء الواردة في هذا المقال تعبّر عن رأي كاتبه ولا تعكس بالضرورة موقف ${b}.`,
    tags: "الوسوم:", next: "المقال التالي", readAlso: "اقرأ أيضاً", notFound: "الصفحة غير موجودة", notFoundTitle: "هذه الصفحة غير موجودة", notFoundText: "ربما تم نقلها أو حذفها. إليك آخر الأخبار:",
    today: "المغرب اليوم", city: "المدينة", prayer: "مواقيت الصلاة", weather: "الطقس", fx: "أسعار الصرف", next: "الصلاة القادمة", mad: "درهم", sources: "المصادر", unavailable: "تعذّر تحميل البيانات حالياً.",
    prayers: ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"], left: (h, m) => `بعد ${h ? h + " س " : ""}${m} د`,
    wx: ["مشمس", "غائم جزئياً", "غائم", "ضباب", "أمطار", "ثلوج", "عواصف رعدية"], now: "الآن",
    currencies: { EUR: "يورو", USD: "دولار أمريكي", GBP: "جنيه إسترليني", SAR: "ريال سعودي" },
    moreNews: "المزيد من الأخبار", aboutUs: "من نحن", privacy: "سياسة الخصوصية",
    isNew: "جديد", onlyIn: "", language: "اللغة",
    ago: (n, u) => `منذ ${n} ${{ m: "دقيقة", h: "ساعة", d: "يوم" }[u]}`,
    social: { facebook: "فيسبوك", instagram: "إنستغرام", tiktok: "تيك توك", youtube: "يوتيوب", x: "X" }
  },
  en: {
    brand: "Moroccan Propaganda", tagline: "Moroccan online newspaper",
    home: "Home", opinion: "Opinion", saved: "Saved", search: "Search", darkMode: "Dark mode", follow: "Follow",
    searchPh: "Search news, topics, cities…", allResults: "All results", noResultsFor: "No results for", skip: "Skip to content", toTop: "Back to top",
    breaking: "Breaking", about: "An independent Moroccan media outlet, reporting the news and telling the story from a Moroccan point of view.", sections: "Sections", followUs: "Follow us",
    madeIn: "Made in Morocco", morocco: "Morocco", latestStories: "Latest stories", trendingAria: "Trending topics", trending: "Trending",
    ourSections: "Our sections", articles: "articles", latest: "Latest news", mostRead: "Most read", video: "Video", more: "More", in: "in",
    followTitle: "All the news, as it happens.", followText: (b) => `Follow ${b} on social media and never miss a story.`,
    searchResults: "Search results", allNews: "All news", lastUpdate: "updated", showMore: "Show more",
    noSaved: "No saved articles yet", noSavedHint: "Tap “Save” on any article to find it here later.", noResults: "No results", noResultsHint: "Try another word or browse the sections.", backHome: "Back to home",
    minRead: "min read", share: "Share", shareOn: "Share on", whatsapp: "WhatsApp", copyLink: "Copy link", photo: "Photo",
    save: "Save", savedOne: "Saved", fontSize: "Text size", smaller: "Smaller text", bigger: "Bigger text", aMinus: "A−", aPlus: "A+",
    disclaimer: (b) => `The views expressed in this article are the author's own and do not necessarily reflect the position of ${b}.`,
    tags: "Tags:", next: "Next article", readAlso: "Read also", notFound: "Page not found", notFoundTitle: "This page doesn't exist", notFoundText: "It may have been moved or deleted. Here is the latest news:",
    today: "Morocco today", city: "City", prayer: "Prayer times", weather: "Weather", fx: "Exchange rates", next: "Next prayer", mad: "MAD", sources: "Sources", unavailable: "Couldn't load this right now.",
    prayers: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"], left: (h, m) => `in ${h ? h + " h " : ""}${m} min`,
    wx: ["Sunny", "Partly cloudy", "Cloudy", "Fog", "Rain", "Snow", "Thunderstorms"], now: "Now",
    currencies: { EUR: "Euro", USD: "US dollar", GBP: "British pound", SAR: "Saudi riyal" },
    moreNews: "More news", aboutUs: "About us", privacy: "Privacy policy",
    isNew: "New", onlyIn: "This article is available in Arabic only.", language: "Language",
    ago: (n, u) => `${n} ${{ m: "min", h: n > 1 ? "hours" : "hour", d: n > 1 ? "days" : "day" }[u]} ago`,
    social: { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", x: "X" }
  },
  zgh: {
    brand: "ⵎⵓⵔⵓⴽⴰⵏ ⴱⵔⵓⴱⴰⴳⴰⵏⴷⴰ", tagline: "ⵜⴰⵙⵖⵓⵏⵜ ⵜⴰⵎⵖⵔⵉⴱⵉⵜ ⵜⴰⵎⵓⵙⵍⴽⵉⵎⵜ",
    home: "ⴰⵙⵏⵓⴱⴳ", opinion: "ⵜⴰⵎⵓⵖⵍⵉ", saved: "ⵉⵜⵜⵓⵃⴹⴰⵏ", search: "ⵔⵣⵓ", darkMode: "ⴰⵙⴽⴽⵉⵏ ⵏ ⵢⵉⴹ", follow: "ⴹⴼⵕ ⴰⵖ",
    searchPh: "ⵔⵣⵓ ⵅⴼ ⵢⴰⵏ ⵓⵙⴰⵍ, ⵢⴰⵏ ⵓⵙⵏⵜⴰⵍ, ⵢⴰⵜ ⵜⵖⵔⵎ…", allResults: "ⴰⴽⴽⵯ ⵜⵉⵢⴰⴼⵓⵜⵉⵏ", noResultsFor: "ⵓⵔ ⵜⵍⵍⵉ ⵜⵢⴰⴼⵓⵜ ⵉ", skip: "ⵣⴰⵢⴷ ⵖⵔ ⵓⴳⴱⵓⵔ", toTop: "ⴰⵍⵉ ⵖⵔ ⵓⴼⵍⵍⴰ",
    breaking: "ⵉⵙⴰⵍⵏ ⵉⵣⵔⴰⴱⵏ", about: "ⴰⵙⴰⵢⵔⴰⵔ ⴰⵎⵖⵔⵉⴱⵉ ⵉⵏⵎⵏⵉⵏ, ⵉⵜⵜⴰⵡⵉ ⵉⵙⴰⵍⵏ ⵙ ⵜⵎⵓⵖⵍⵉ ⵜⴰⵎⵖⵔⵉⴱⵉⵜ.", sections: "ⵜⵉⴳⵣⵎⵉⵡⵉⵏ", followUs: "ⴹⴼⵕ ⴰⵖ",
    madeIn: "ⵜⵜⵓⵙⴽⴰ ⴳ ⵍⵎⵖⵔⵉⴱ", morocco: "ⵍⵎⵖⵔⵉⴱ", latestStories: "ⵉⵙⴰⵍⵏ ⵉⵎⴳⴳⵓⵔⴰ", trendingAria: "ⵉⵙⵏⵜⴰⵍ", trending: "ⵉⵙⵏⵜⴰⵍ",
    ourSections: "ⵜⵉⴳⵣⵎⵉⵡⵉⵏ ⵏⵏⵖ", articles: "ⵉⵎⴰⴳⵔⴰⴷⵏ", latest: "ⵉⵙⴰⵍⵏ ⵉⵎⴳⴳⵓⵔⴰ", mostRead: "ⵓⴳⴳⴰⵔ ⵏ ⵜⵖⵓⵔⵉ", video: "ⴼⵉⴷⵢⵓ", more: "ⵓⴳⴳⴰⵔ", in: "ⴳ",
    followTitle: "ⴰⴽⴽⵯ ⵉⵙⴰⵍⵏ, ⵖⵉⵍⴰⴷ.", followText: (b) => `ⴹⴼⵕ ${b} ⴳ ⵉⵥⴹⴰⵏ ⵉⵏⴰⵎⵓⵏⵏ.`,
    searchResults: "ⵜⵉⵢⴰⴼⵓⵜⵉⵏ ⵏ ⵓⵔⵣⵣⵓ", allNews: "ⴰⴽⴽⵯ ⵉⵙⴰⵍⵏ", lastUpdate: "ⴰⵙⵎⴰⵢⵏⵓ", showMore: "ⵙⴽⵏ ⵓⴳⴳⴰⵔ",
    noSaved: "ⵓⵔ ⵍⵍⵉⵏ ⵉⵎⴰⴳⵔⴰⴷⵏ ⵉⵜⵜⵓⵃⴹⴰⵏ", noSavedHint: "ⵙⵙⵏⵜⵍ «ⵃⴹⵓ» ⴳ ⵢⴰⵏ ⵓⵎⴰⴳⵔⴰⴷ.", noResults: "ⵓⵔ ⵜⵍⵍⵉ ⵜⵢⴰⴼⵓⵜ", noResultsHint: "ⴰⵔⵎ ⵢⴰⵜ ⵜⴳⵓⵔⵉ ⵢⴰⴹⵏ.", backHome: "ⵓⵖⵓⵍ ⵖⵔ ⵓⵙⵏⵓⴱⴳ",
    minRead: "ⵜⵓⵙⴷⵉⴷⵉⵏ", share: "ⴱⴹⵓ", shareOn: "ⴱⴹⵓ ⴳ", whatsapp: "WhatsApp", copyLink: "ⵙⵏⵖⵍ ⴰⵙⵖⵏ", photo: "ⵜⴰⵡⵍⴰⴼⵜ",
    save: "ⵃⴹⵓ", savedOne: "ⵉⵜⵜⵓⵃⴹⴰ", fontSize: "ⵜⵉⴷⴷⵉ ⵏ ⵜⵉⵔⴰ", smaller: "ⵙⵎⵥⵉ", bigger: "ⵙⵎⵖⵔ", aMinus: "ⴰ−", aPlus: "ⴰ+",
    disclaimer: (b) => `ⵜⵉⵎⵓⵖⵍⵉⵡⵉⵏ ⴳ ⵓⵎⴰⴳⵔⴰⴷ ⴰⴷ ⵏ ⵓⵎⴰⵔⴰⵢ ⵏⵏⵙ, ⵓⵔ ⴷ ⵏ ${b}.`,
    tags: "ⵉⵙⵏⵜⴰⵍ:", next: "ⴰⵎⴰⴳⵔⴰⴷ ⴷ ⵉⴹⴼⵕⵏ", readAlso: "ⵖⵔ ⴰⵡⴷ", notFound: "ⵜⴰⵙⵏⴰ ⵓⵔ ⵜⵍⵍⵉ", notFoundTitle: "ⵜⴰⵙⵏⴰ ⴰⴷ ⵓⵔ ⵜⵍⵍⵉ", notFoundText: "ⵉⵙⴰⵍⵏ ⵉⵎⴳⴳⵓⵔⴰ:",
    today: "ⵍⵎⵖⵔⵉⴱ ⴰⵙⵙⴰ", city: "ⵜⴰⵖⵔⵎ", prayer: "ⵜⵉⵣⴰⵍⵍⵉⵡⵉⵏ", weather: "ⴰⵏⵣⵡⵉ", fx: "ⵜⵉⴷⵔⵉⵎⵉⵏ", next: "ⵜⴰⵥⴰⵍⵍⵉⵜ ⴷ ⵉⴷⴷⴰⵏ", mad: "ⴷⵔⵀⵎ", sources: "ⵉⵙⴰⴳⴳⵓⵔⵏ", unavailable: "—",
    prayers: ["ⵍⴼⵊⵔ", "ⵛⵛⵔⵓⵇ", "ⵟⵟⵀⵕ", "ⵍⵄⵚⵕ", "ⵍⵎⵖⵔⵉⴱ", "ⵍⵄⵛⴰ"], left: (h, m) => `${h ? h + " h " : ""}${m} min`,
    wx: ["", "", "", "", "", "", ""], now: "",
    currencies: { EUR: "EUR", USD: "USD", GBP: "GBP", SAR: "SAR" },
    moreNews: "ⵓⴳⴳⴰⵔ ⵏ ⵉⵙⴰⵍⵏ", aboutUs: "ⵎⴰⵏⵉⵎⴽ ⵏⵍⵍⴰ", privacy: "ⵜⴰⵙⵔⵜⵉⵜ ⵏ ⵜⵓⴷⵔⵜ ⵜⵓⵙⵍⵉⴳⵜ",
    isNew: "ⴰⵎⴰⵢⵏⵓ", onlyIn: "ⴰⵎⴰⴳⵔⴰⴷ ⴰⴷ ⵉⵍⵍⴰ ⵙ ⵜⵄⵔⴰⴱⵜ ⴽⴰⵏ.", language: "ⵜⵓⵜⵍⴰⵢⵜ",
    ago: null, // Amazigh shows the date instead of "x hours ago"
    social: { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", x: "X" }
  }
};

/* Cities for the "Morocco today" panel: id, Arabic, English, Amazigh, latitude, longitude */
const CITIES = [
  ["rabat", "الرباط", "Rabat", "ⵔⴱⴰⵟ", 34.02, -6.84], ["casablanca", "الدار البيضاء", "Casablanca", "ⴰⵏⴼⴰ", 33.57, -7.59],
  ["marrakech", "مراكش", "Marrakech", "ⵎⵕⵕⴰⴽⵛ", 31.63, -8.01], ["fes", "فاس", "Fès", "ⴼⴰⵙ", 34.03, -5.0],
  ["tanger", "طنجة", "Tangier", "ⵟⴰⵏⵊⴰ", 35.76, -5.83], ["agadir", "أكادير", "Agadir", "ⴰⴳⴰⴷⵉⵔ", 30.43, -9.6],
  ["meknes", "مكناس", "Meknes", "ⵎⴽⵏⴰⵙ", 33.9, -5.55], ["oujda", "وجدة", "Oujda", "ⵡⵓⵊⴷⴰ", 34.68, -1.91],
  ["tetouan", "تطوان", "Tétouan", "ⵜⵉⵟⵟⴰⵡⵉⵏ", 35.57, -5.37], ["laayoune", "العيون", "Laâyoune", "ⵍⵄⵢⵓⵏ", 27.15, -13.2],
  ["dakhla", "الداخلة", "Dakhla", "ⴷⴷⴰⵅⵍⴰ", 23.68, -15.96]
];

/* Repeated content words (bylines, roles, tags) translated once, used everywhere. */
const TERMS = {
  en: {
    "هيئة التحرير": "Editorial team", "القسم الرياضي": "Sports desk", "مراسل": "Correspondent", "القسم الثقافي": "Culture desk",
    "اسم الكاتب": "Writer's name", "اسم الكاتبة": "Writer's name", "كاتب رأي": "Columnist", "باحثة في علم الاجتماع": "Sociologist", "خبير اقتصادي": "Economist",
    "الحكومة": "Government", "البرلمان": "Parliament", "المنتخب الوطني": "National team", "كأس إفريقيا": "Africa Cup", "الأسعار": "Prices",
    "القدرة الشرائية": "Cost of living", "التعليم": "Education", "الشباب": "Youth", "المهرجانات": "Festivals", "الموسيقى": "Music",
    "الدبلوماسية": "Diplomacy", "التطبيقات": "Apps", "مراكش": "Marrakech", "السياحة": "Tourism", "الانتخابات": "Elections",
    "البطولة الوطنية": "Botola", "المحترفون": "Players abroad", "الصحة": "Health", "الأحياء الشعبية": "Neighbourhoods",
    "الاستثمار": "Investment", "الموانئ": "Ports", "السينما المغربية": "Moroccan cinema"
  },
  zgh: {
    "الحكومة": "ⵜⴰⵏⴱⴰⴹⵜ", "التعليم": "ⴰⵙⴳⵎⵉ", "مراكش": "ⵎⵕⵕⴰⴽⵛ", "السياحة": "ⵜⴰⵎⵓⵙⵙⵓⵜ", "الانتخابات": "ⵜⵉⴼⵔⴰⵏ", "الصحة": "ⵜⴰⴷⵓⵙⵉ"
  }
};

/* About and privacy pages (Amazigh shows the Arabic text until it is translated). Review before relying on them. */
const DOCS = {
  ar: {
    about: { title: "من نحن", updated: "آخر تحديث: دجنبر 2026", body: [
      { p: "الدعاية المغربية (Moroccan Propaganda) منبر إعلامي مغربي مستقل ينشر الأخبار والتحليلات ومقالات الرأي والروبورتاجات حول المغرب، باللغات العربية والإنجليزية والأمازيغية." },
      { h: "ما ننشره" }, { p: "نغطي السياسة والمجتمع والاقتصاد والرياضة والثقافة والشأن الدولي والتكنولوجيا وأخبار الجهات، إلى جانب مقالات رأي يتحمل كتّابها مسؤولية ما يرد فيها." },
      { h: "التصحيحات" }, { p: "إذا لاحظتم خطأً في أحد مقالاتنا، راسلونا عبر صفحاتنا على مواقع التواصل الاجتماعي وسنراجعه ونصححه مع الإشارة إلى تاريخ التحديث." },
      { h: "تواصلوا معنا" }, { p: "نستقبل رسائلكم واقتراحاتكم عبر فيسبوك وإنستغرام وتيك توك ويوتيوب." } ] },
    privacy: { title: "سياسة الخصوصية", updated: "آخر تحديث: دجنبر 2026", body: [
      { p: "لا يطلب منكم هذا الموقع إنشاء حساب، ولا يجمع أسماءكم أو بريدكم الإلكتروني، ولا يستعمل ملفات تعريف الارتباط (الكوكيز) للتتبع أو الإعلانات." },
      { h: "ما يُحفظ على جهازكم فقط" }, { p: "تُحفظ بعض التفضيلات في متصفحكم فقط ولا تُرسل إلينا: الوضع الليلي، حجم الخط، المقالات المحفوظة، المقالات المقروءة، والمدينة المختارة في «المغرب اليوم». يمكنكم حذفها في أي وقت من إعدادات المتصفح." },
      { h: "خدمات خارجية" }, { p: "تُحمَّل الخطوط من Google Fonts وبعض الصور من Unsplash. تُطلب مواقيت الصلاة من Aladhan والطقس من Open-Meteo وأسعار الصرف من ExchangeRate-API، ولا يُرسل إليها سوى موقع المدينة المختارة. روابط المشاركة تفتح فيسبوك أو X أو واتساب فقط عندما تضغطون عليها." },
      { h: "الاستضافة" }, { p: "الموقع مستضاف على GitHub Pages، الذي قد يحتفظ بسجلات تقنية مؤقتة (مثل عنوان IP) لأغراض الأمان." } ] }
  },
  en: {
    about: { title: "About us", updated: "Last updated: December 2026", body: [
      { p: "Moroccan Propaganda (الدعاية المغربية) is an independent Moroccan media outlet publishing news, analysis, opinion and reports about Morocco in Arabic, English and Amazigh." },
      { h: "What we publish" }, { p: "We cover politics, society, the economy, sports, culture, world affairs, technology and regional news, alongside opinion pieces for which their authors are responsible." },
      { h: "Corrections" }, { p: "If you spot a mistake in one of our articles, message us on our social media pages; we will review it and correct it, noting the date of the update." },
      { h: "Contact" }, { p: "We welcome your messages and suggestions on Facebook, Instagram, TikTok and YouTube." } ] },
    privacy: { title: "Privacy policy", updated: "Last updated: December 2026", body: [
      { p: "This site does not ask you to create an account, does not collect your name or e-mail address, and does not use tracking or advertising cookies." },
      { h: "Stored only on your device" }, { p: "A few preferences are kept in your browser only and are never sent to us: dark mode, text size, saved articles, read articles and the city you chose in “Morocco today”. You can clear them at any time in your browser settings." },
      { h: "Outside services" }, { p: "Fonts load from Google Fonts and some photos from Unsplash. Prayer times come from Aladhan, weather from Open-Meteo and exchange rates from ExchangeRate-API; only the chosen city's location is sent to them. Share buttons open Facebook, X or WhatsApp only when you tap them." },
      { h: "Hosting" }, { p: "The site is hosted on GitHub Pages, which may keep short-lived technical logs (such as IP addresses) for security." } ] }
  }
};
