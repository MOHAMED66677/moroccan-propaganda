/*
  ============================================================
  ALL SITE CONTENT LIVES HERE.
  To publish a new article: copy one block in ARTICLES, give it
  a new unique "id", put it at the TOP of the list (newest first),
  and edit the text. Optional "image": "images/my-photo.jpg".
  The articles below are SAMPLE placeholders — replace them.
  ============================================================
*/

const SITE = {
  name: "MOROCCAN",
  name2: "PROPAGANDA",
  tagline: "جريدة إلكترونية مغربية",
  social: {
    facebook: "#",
    instagram: "#",
    tiktok: "#",
    youtube: "#",
    x: "#"
  }
};

/* icon: landmark, users, trending, trophy, palette, globe, cpu, pin, news */
const CATEGORIES = [
  { slug: "politique", name: "سياسة", color: ["#7f1d1d", "#1f2937"], icon: "landmark" },
  { slug: "societe", name: "مجتمع", color: ["#0b6e3f", "#052e1b"], icon: "users" },
  { slug: "economie", name: "اقتصاد", color: ["#1e3a8a", "#0f172a"], icon: "trending" },
  { slug: "sport", name: "رياضة", color: ["#15803d", "#14532d"], icon: "trophy" },
  { slug: "culture", name: "ثقافة وفن", color: ["#9a3412", "#431407"], icon: "palette" },
  { slug: "monde", name: "دولي", color: ["#334155", "#020617"], icon: "globe" },
  { slug: "tech", name: "تكنولوجيا", color: ["#6d28d9", "#1e1b4b"], icon: "cpu" },
  { slug: "regions", name: "جهات", color: ["#b45309", "#422006"], icon: "pin" }
];

const P = "هذا نص تجريبي يوضح شكل المقال داخل الموقع. استبدل هذه الفقرة بالمحتوى الحقيقي للخبر، مع ذكر المصادر والتفاصيل الكاملة. يمكن كتابة عدد غير محدود من الفقرات لكل مقال.";

const ARTICLES = [
  { id: 1, cat: "politique", title: "عنوان الخبر الرئيسي يظهر هنا بخط كبير في واجهة الموقع", summary: "ملخص قصير للخبر الرئيسي يظهر تحت العنوان في صفحة المقال.", date: "2026-12-03 10:30", author: "هيئة التحرير", views: 15400, featured: true, breaking: true, body: [P, P, P] },
  { id: 2, cat: "sport", title: "خبر رياضي تجريبي: المنتخب الوطني يستعد للمباراة المقبلة", summary: "ملخص الخبر الرياضي.", date: "2026-12-03 09:50", author: "القسم الرياضي", views: 12100, featured: true, breaking: true, body: [P, P] },
  { id: 3, cat: "economie", title: "خبر اقتصادي تجريبي حول الأسعار والسوق الوطنية", summary: "ملخص الخبر الاقتصادي.", date: "2026-12-03 09:10", author: "هيئة التحرير", views: 8700, featured: true, body: [P, P] },
  { id: 4, cat: "societe", title: "خبر مجتمعي تجريبي من إحدى المدن المغربية", summary: "ملخص الخبر المجتمعي.", date: "2026-12-03 08:40", author: "مراسل", views: 9900, breaking: true, body: [P, P] },
  { id: 5, cat: "culture", title: "خبر ثقافي تجريبي: مهرجان فني يستقبل جمهوره", summary: "ملخص الخبر الثقافي.", date: "2026-12-02 22:15", author: "القسم الثقافي", views: 5400, body: [P, P] },
  { id: 6, cat: "monde", title: "خبر دولي تجريبي يتابع تطورات من خارج المغرب", summary: "ملخص الخبر الدولي.", date: "2026-12-02 21:00", author: "هيئة التحرير", views: 6100, breaking: true, body: [P, P] },
  { id: 7, cat: "tech", title: "خبر تكنولوجي تجريبي حول تطبيق جديد للشباب", summary: "ملخص الخبر التكنولوجي.", date: "2026-12-02 19:30", author: "هيئة التحرير", views: 4300, body: [P, P] },
  { id: 8, cat: "regions", title: "خبر جهوي تجريبي من جهة مراكش آسفي", summary: "ملخص الخبر الجهوي.", date: "2026-12-02 18:05", author: "مراسل", views: 7200, body: [P, P] },
  { id: 9, cat: "politique", title: "خبر سياسي ثانٍ تجريبي لملء قسم السياسة", summary: "ملخص.", date: "2026-12-02 16:40", author: "هيئة التحرير", views: 3900, body: [P, P] },
  { id: 10, cat: "politique", title: "خبر سياسي ثالث تجريبي بعنوان متوسط الطول", summary: "ملخص.", date: "2026-12-02 14:20", author: "هيئة التحرير", views: 3100, body: [P] },
  { id: 11, cat: "sport", title: "خبر رياضي ثانٍ تجريبي من البطولة الوطنية", summary: "ملخص.", date: "2026-12-02 13:00", author: "القسم الرياضي", views: 10800, body: [P] },
  { id: 12, cat: "sport", title: "خبر رياضي ثالث تجريبي عن لاعب مغربي في الخارج", summary: "ملخص.", date: "2026-12-02 11:45", author: "القسم الرياضي", views: 11300, body: [P] },
  { id: 13, cat: "societe", title: "خبر مجتمعي ثانٍ تجريبي عن التعليم والصحة", summary: "ملخص.", date: "2026-12-02 10:30", author: "مراسل", views: 4800, body: [P] },
  { id: 14, cat: "societe", title: "خبر مجتمعي ثالث تجريبي من الأحياء الشعبية", summary: "ملخص.", date: "2026-12-01 20:10", author: "مراسل", views: 3600, body: [P] },
  { id: 15, cat: "economie", title: "خبر اقتصادي ثانٍ تجريبي عن الاستثمار", summary: "ملخص.", date: "2026-12-01 18:00", author: "هيئة التحرير", views: 2900, body: [P] },
  { id: 16, cat: "culture", title: "خبر ثقافي ثانٍ تجريبي عن فيلم مغربي", summary: "ملخص.", date: "2026-12-01 15:30", author: "القسم الثقافي", views: 3300, body: [P] }
];

/* Videos: put a YouTube/Facebook link in "url". */
const VIDEOS = [
  { title: "فيديو تجريبي 1: عنوان الفيديو هنا", url: "#", cat: "societe" },
  { title: "فيديو تجريبي 2: روبورتاج من الشارع", url: "#", cat: "regions" },
  { title: "فيديو تجريبي 3: مقابلة خاصة", url: "#", cat: "politique" },
  { title: "فيديو تجريبي 4: أهداف الجولة", url: "#", cat: "sport" }
];
