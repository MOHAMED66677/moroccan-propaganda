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
    brand: "الدعاية المغربية", tagline: "مدونة مغربية",
    home: "الرئيسية", opinion: "رأي", saved: "محفوظاتي", search: "بحث", darkMode: "الوضع الليلي", follow: "تابعنا",
    searchPh: "ابحث في المدونة...", allResults: "كل النتائج", noResultsFor: "لا توجد نتائج لـ", skip: "انتقل إلى المحتوى", toTop: "العودة إلى الأعلى",
    breaking: "عاجل", about: "مدونة مغربية مستقلة: مقالات وآراء وقصص من المغرب، نكتبها بصوتنا ومن زاويتنا.", sections: "المواضيع", followUs: "تابعونا",
    madeIn: "صُنع في المغرب", morocco: "المغرب", latestStories: "آخر القصص", trendingAria: "مواضيع رائجة", trending: "رائج الآن",
    ourSections: "تصفّح حسب الموضوع", articles: "تدوينة", latest: "أحدث التدوينات", mostRead: "الأكثر قراءة", video: "فيديو", more: "المزيد", in: "في",
    followTitle: "لا تفوتوا أي تدوينة.", followText: (b) => `تابعوا ${b} على مواقع التواصل، ننشر كل تدوينة جديدة هناك أولاً.`,
    searchResults: "نتائج البحث", allNews: "كل التدوينات", lastUpdate: "آخر تحديث", showMore: "عرض المزيد",
    noSaved: "لا توجد تدوينات محفوظة بعد", noSavedHint: "اضغط على «حفظ» في أي تدوينة لتجدها هنا لاحقاً.", noResults: "لا توجد نتائج", noResultsHint: "جرّب كلمة أخرى أو تصفّح الأقسام.", backHome: "العودة إلى الرئيسية",
    minRead: "د قراءة", share: "مشاركة", shareOn: "مشاركة على", whatsapp: "واتساب", copyLink: "نسخ الرابط", photo: "صورة",
    save: "حفظ", savedOne: "محفوظ", fontSize: "حجم الخط", smaller: "تصغير الخط", bigger: "تكبير الخط", aMinus: "أ−", aPlus: "أ+",
    disclaimer: (b) => `الآراء الواردة في هذه التدوينة تعبّر عن رأي كاتبها.`,
    tags: "الوسوم:", next: "التدوينة التالية", readAlso: "اقرأ أيضاً", notFound: "الصفحة غير موجودة", notFoundTitle: "هذه الصفحة غير موجودة", notFoundText: "ربما تم نقلها أو حذفها. إليك أحدث التدوينات:",
    today: "المغرب اليوم", city: "المدينة", prayer: "مواقيت الصلاة", weather: "الطقس", fx: "أسعار الصرف", nextPrayer: "الصلاة القادمة", mad: "درهم", sources: "المصادر", unavailable: "تعذّر تحميل البيانات حالياً.",
    prayers: ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"], left: (h, m) => `بعد ${h ? h + " س " : ""}${m} د`,
    wx: ["مشمس", "غائم جزئياً", "غائم", "ضباب", "أمطار", "ثلوج", "عواصف رعدية"], now: "الآن",
    currencies: { EUR: "يورو", USD: "دولار أمريكي", GBP: "جنيه إسترليني", SAR: "ريال سعودي" },
    from: "من",
    sectionLbl: "موضوع", listen: "استمع إلى التدوينة", pauseListen: "إيقاف مؤقت", resumeListen: "متابعة الاستماع", close: "إغلاق", prev: "السابق", nextStory: "التالي", moreBy: (n) => `المزيد من ${n}`, aboutBlog: "عن المدونة", author: "الكاتب", allBy: "كل تدوينات", by: "بقلم", topics: "مواضيع", readPost: "اقرأ التدوينة", posts: "تدوينة", featured: "تدوينة مميّزة", ourShows: "برامجنا", showLbl: "برنامج", allEpisodes: "كل الحلقات على يوتيوب", watch: "شاهد",
    isNew: "جديد", onlyIn: "", language: "اللغة",
    // Arabic counting: 1 ساعة, 2 ساعتين, 3–10 ساعات, 11+ ساعة
    ago: (n, u) => { const w = { m: ["دقيقة", "دقيقتين", "دقائق", "دقيقة"], h: ["ساعة", "ساعتين", "ساعات", "ساعة"], d: ["يوم", "يومين", "أيام", "يوماً"] }[u];
      return n === 1 ? `منذ ${w[0]}` : n === 2 ? `منذ ${w[1]}` : n <= 10 ? `منذ ${n} ${w[2]}` : `منذ ${n} ${w[3]}`; },
    social: { facebook: "فيسبوك", instagram: "إنستغرام", tiktok: "تيك توك", youtube: "يوتيوب", x: "X" }
  },
  en: {
    brand: "Moroccan Propaganda", tagline: "A Moroccan blog",
    home: "Home", opinion: "Opinion", saved: "Saved", search: "Search", darkMode: "Dark mode", follow: "Follow",
    searchPh: "Search the blog…", allResults: "All results", noResultsFor: "No results for", skip: "Skip to content", toTop: "Back to top",
    breaking: "Breaking", about: "An independent Moroccan blog: essays, opinions and stories from Morocco, in our own voice.", sections: "Topics", followUs: "Follow us",
    madeIn: "Made in Morocco", morocco: "Morocco", latestStories: "Latest stories", trendingAria: "Trending topics", trending: "Trending",
    ourSections: "Browse by topic", articles: "posts", latest: "Latest posts", mostRead: "Most read", video: "Video", more: "More", in: "in",
    followTitle: "Never miss a post.", followText: (b) => `Follow ${b} on social media: every new post goes there first.`,
    searchResults: "Search results", allNews: "All posts", lastUpdate: "updated", showMore: "Show more",
    noSaved: "No saved posts yet", noSavedHint: "Tap “Save” on any post to find it here later.", noResults: "No results", noResultsHint: "Try another word or browse the sections.", backHome: "Back to home",
    minRead: "min read", share: "Share", shareOn: "Share on", whatsapp: "WhatsApp", copyLink: "Copy link", photo: "Photo",
    save: "Save", savedOne: "Saved", fontSize: "Text size", smaller: "Smaller text", bigger: "Bigger text", aMinus: "A−", aPlus: "A+",
    disclaimer: (b) => `The views in this post are the author's own.`,
    tags: "Tags:", next: "Next post", readAlso: "Read also", notFound: "Page not found", notFoundTitle: "This page doesn't exist", notFoundText: "It may have been moved or deleted. Here are the latest posts:",
    today: "Morocco today", city: "City", prayer: "Prayer times", weather: "Weather", fx: "Exchange rates", nextPrayer: "Next prayer", mad: "MAD", sources: "Sources", unavailable: "Couldn't load this right now.",
    prayers: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"], left: (h, m) => `in ${h ? h + " h " : ""}${m} min`,
    wx: ["Sunny", "Partly cloudy", "Cloudy", "Fog", "Rain", "Snow", "Thunderstorms"], now: "Now",
    currencies: { EUR: "Euro", USD: "US dollar", GBP: "British pound", SAR: "Saudi riyal" },
    from: "from",
    sectionLbl: "Topic", listen: "Listen to this post", pauseListen: "Pause", resumeListen: "Resume", close: "Close", prev: "Previous", nextStory: "Next", moreBy: (n) => `More from ${n}`, aboutBlog: "About the blog", author: "Author", allBy: "All posts by", by: "By", topics: "Topics", readPost: "Read the post", posts: "posts", featured: "Featured post", ourShows: "Our shows", showLbl: "Show", allEpisodes: "All episodes on YouTube", watch: "Watch",
    isNew: "New", onlyIn: "This post is available in Arabic only.", autoTr: "Translated automatically from Arabic. The Arabic original is the reference.", language: "Language",
    ago: (n, u) => `${n} ${{ m: "min", h: n > 1 ? "hours" : "hour", d: n > 1 ? "days" : "day" }[u]} ago`,
    social: { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", x: "X" }
  },
  zgh: {
    brand: "ⵎⵓⵔⵓⴽⴰⵏ ⴱⵔⵓⴱⴰⴳⴰⵏⴷⴰ", tagline: "ⴰⴱⵍⵓⴳ ⴰⵎⵖⵔⵉⴱⵉ",
    home: "ⴰⵙⵏⵓⴱⴳ", opinion: "ⵜⴰⵎⵓⵖⵍⵉ", saved: "ⵉⵜⵜⵓⵃⴹⴰⵏ", search: "ⵔⵣⵓ", darkMode: "ⴰⵙⴽⴽⵉⵏ ⵏ ⵢⵉⴹ", follow: "ⴹⴼⵕ ⴰⵖ",
    searchPh: "ⵔⵣⵓ ⴳ ⵓⴱⵍⵓⴳ…", allResults: "ⴰⴽⴽⵯ ⵜⵉⵢⴰⴼⵓⵜⵉⵏ", noResultsFor: "ⵓⵔ ⵜⵍⵍⵉ ⵜⵢⴰⴼⵓⵜ ⵉ", skip: "ⵣⴰⵢⴷ ⵖⵔ ⵓⴳⴱⵓⵔ", toTop: "ⴰⵍⵉ ⵖⵔ ⵓⴼⵍⵍⴰ",
    breaking: "ⵉⵙⴰⵍⵏ ⵉⵣⵔⴰⴱⵏ", about: "ⴰⴱⵍⵓⴳ ⴰⵎⵖⵔⵉⴱⵉ ⵉⵏⵎⵏⵉⵏ: ⵉⵎⴰⴳⵔⴰⴷⵏ, ⵜⵉⵎⵓⵖⵍⵉⵡⵉⵏ ⴷ ⵜⵉⵏⴼⵓⵙⵉⵏ ⵙⴳ ⵍⵎⵖⵔⵉⴱ.", sections: "ⵜⵉⴳⵣⵎⵉⵡⵉⵏ", followUs: "ⴹⴼⵕ ⴰⵖ",
    madeIn: "ⵜⵜⵓⵙⴽⴰ ⴳ ⵍⵎⵖⵔⵉⴱ", morocco: "ⵍⵎⵖⵔⵉⴱ", latestStories: "ⵉⵙⴰⵍⵏ ⵉⵎⴳⴳⵓⵔⴰ", trendingAria: "ⵉⵙⵏⵜⴰⵍ", trending: "ⵉⵙⵏⵜⴰⵍ",
    ourSections: "ⵜⵉⴳⵣⵎⵉⵡⵉⵏ ⵏⵏⵖ", articles: "ⵉⵎⴰⴳⵔⴰⴷⵏ", latest: "ⵉⵎⴰⴳⵔⴰⴷⵏ ⵉⵎⴳⴳⵓⵔⴰ", mostRead: "ⵓⴳⴳⴰⵔ ⵏ ⵜⵖⵓⵔⵉ", video: "ⴼⵉⴷⵢⵓ", more: "ⵓⴳⴳⴰⵔ", in: "ⴳ",
    followTitle: "ⴹⴼⵕ ⴰⴽⴽⵯ ⵉⵎⴰⴳⵔⴰⴷⵏ.", followText: (b) => `ⴹⴼⵕ ${b} ⴳ ⵉⵥⴹⴰⵏ ⵉⵏⴰⵎⵓⵏⵏ.`,
    searchResults: "ⵜⵉⵢⴰⴼⵓⵜⵉⵏ ⵏ ⵓⵔⵣⵣⵓ", allNews: "ⴰⴽⴽⵯ ⵉⵎⴰⴳⵔⴰⴷⵏ", lastUpdate: "ⴰⵙⵎⴰⵢⵏⵓ", showMore: "ⵙⴽⵏ ⵓⴳⴳⴰⵔ",
    noSaved: "ⵓⵔ ⵍⵍⵉⵏ ⵉⵎⴰⴳⵔⴰⴷⵏ ⵉⵜⵜⵓⵃⴹⴰⵏ", noSavedHint: "ⵙⵙⵏⵜⵍ «ⵃⴹⵓ» ⴳ ⵢⴰⵏ ⵓⵎⴰⴳⵔⴰⴷ.", noResults: "ⵓⵔ ⵜⵍⵍⵉ ⵜⵢⴰⴼⵓⵜ", noResultsHint: "ⴰⵔⵎ ⵢⴰⵜ ⵜⴳⵓⵔⵉ ⵢⴰⴹⵏ.", backHome: "ⵓⵖⵓⵍ ⵖⵔ ⵓⵙⵏⵓⴱⴳ",
    minRead: "ⵜⵓⵙⴷⵉⴷⵉⵏ", share: "ⴱⴹⵓ", shareOn: "ⴱⴹⵓ ⴳ", whatsapp: "WhatsApp", copyLink: "ⵙⵏⵖⵍ ⴰⵙⵖⵏ", photo: "ⵜⴰⵡⵍⴰⴼⵜ",
    save: "ⵃⴹⵓ", savedOne: "ⵉⵜⵜⵓⵃⴹⴰ", fontSize: "ⵜⵉⴷⴷⵉ ⵏ ⵜⵉⵔⴰ", smaller: "ⵙⵎⵥⵉ", bigger: "ⵙⵎⵖⵔ", aMinus: "ⴰ−", aPlus: "ⴰ+",
    disclaimer: (b) => `ⵜⵉⵎⵓⵖⵍⵉⵡⵉⵏ ⴳ ⵓⵎⴰⴳⵔⴰⴷ ⴰⴷ ⵏ ⵓⵎⴰⵔⴰⵢ ⵏⵏⵙ, ⵓⵔ ⴷ ⵏ ${b}.`,
    tags: "ⵉⵙⵏⵜⴰⵍ:", next: "ⴰⵎⴰⴳⵔⴰⴷ ⴷ ⵉⴹⴼⵕⵏ", readAlso: "ⵖⵔ ⴰⵡⴷ", notFound: "ⵜⴰⵙⵏⴰ ⵓⵔ ⵜⵍⵍⵉ", notFoundTitle: "ⵜⴰⵙⵏⴰ ⴰⴷ ⵓⵔ ⵜⵍⵍⵉ", notFoundText: "ⵉⵎⴰⴳⵔⴰⴷⵏ ⵉⵎⴳⴳⵓⵔⴰ:",
    today: "ⵍⵎⵖⵔⵉⴱ ⴰⵙⵙⴰ", city: "ⵜⴰⵖⵔⵎ", prayer: "ⵜⵉⵣⴰⵍⵍⵉⵡⵉⵏ", weather: "ⴰⵏⵣⵡⵉ", fx: "ⵜⵉⴷⵔⵉⵎⵉⵏ", nextPrayer: "ⵜⴰⵥⴰⵍⵍⵉⵜ ⴷ ⵉⴷⴷⴰⵏ", mad: "ⴷⵔⵀⵎ", sources: "ⵉⵙⴰⴳⴳⵓⵔⵏ", unavailable: "—",
    prayers: ["ⵍⴼⵊⵔ", "ⵛⵛⵔⵓⵇ", "ⵟⵟⵀⵕ", "ⵍⵄⵚⵕ", "ⵍⵎⵖⵔⵉⴱ", "ⵍⵄⵛⴰ"], left: (h, m) => `${h ? h + " h " : ""}${m} min`,
    wx: ["", "", "", "", "", "", ""], now: "",
    currencies: { EUR: "EUR", USD: "USD", GBP: "GBP", SAR: "SAR" },
    from: "ⵙⴳ",
    sectionLbl: "ⴰⵙⵏⵜⴰⵍ", listen: "ⵙⴼⵍⴷ", pauseListen: "ⵙⴱⴻⴷⴷ", resumeListen: "ⴽⵎⵎⵍ", close: "ⵔⴳⵍ", prev: "ⴰⵎⵣⵡⴰⵔⵓ", nextStory: "ⵡⵉⵏ ⴷ ⵉⴹⴼⵕⵏ", moreBy: (n) => `ⵓⴳⴳⴰⵔ ⵙⴳ ${n}`, aboutBlog: "ⵅⴼ ⵓⴱⵍⵓⴳ", author: "ⴰⵎⴰⵔⴰⵢ", allBy: "ⴰⴽⴽⵯ ⵉⵎⴰⴳⵔⴰⴷⵏ ⵏ", by: "ⵙ ⵓⴼⵓⵙ ⵏ", topics: "ⵉⵙⵏⵜⴰⵍ", readPost: "ⵖⵔ ⴰⵎⴰⴳⵔⴰⴷ", posts: "ⵉⵎⴰⴳⵔⴰⴷⵏ", featured: "ⴰⵎⴰⴳⵔⴰⴷ ⵉⵜⵜⵓⵙⵜⴰⵏ", ourShows: "ⵉⵖⴰⵡⴰⵙⵏ ⵏⵏⵖ", showLbl: "ⴰⵖⴰⵡⴰⵙ", allEpisodes: "ⴰⴽⴽ ⵉⴼⵔⴷⵉⵙⵏ ⴳ YouTube", watch: "ⵥⵕ",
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
    "فريق المدونة": "Blog team",
    "محمد مزوز": "Mohamed Mazzouz",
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
