/*
  ============================================================
  ALL SITE CONTENT LIVES HERE.
  To publish a new post: copy one block in ARTICLES, give it
  a new unique "id", and edit the text. Optional fields:
    image: "images/my-photo.jpg"   (your photo, ideally 1200x675)
             or a free Unsplash photo: "https://images.unsplash.com/photo-..."
    credit: { name: "Photographer", url: "https://unsplash.com/photos/..." }
    updated: "2026-12-03 14:00"    (if you edit it later)
    featured: true                 (the big post at the top of the home page)
    tags: ["المنتخب الوطني", "كأس إفريقيا"]   (topics; each tag gets its own page)
    body: ["paragraph", "## A subheading", "> A highlighted quote", "paragraph"]
    opinion: true, role: "كاتب رأي"           (marks it as an opinion post)
    en: { title, summary, body }  /  zgh: { title, summary, body }
                                   (English / Amazigh version; without it the
                                    article shows in Arabic on those versions)
  Then run:  node build.mjs   (creates the page for each article)
  The posts marked sample: true are placeholders, hidden while SITE.showSamples is false.
  ============================================================
*/

const SITE = {
  url: "https://mohamed66677.github.io/moroccan-propaganda/",
  api: "https://moroccan-propaganda-api.moroccan-propaganda-api.workers.dev",   // the writers' server (writing page: <api>/admin)
  name: "MOROCCAN",
  name2: "PROPAGANDA",
  tagline: "مدونة مغربية",
  showSamples: false,   // true = also show the sample posts marked "sample: true" below
  social: {
    facebook: "https://www.facebook.com/share/1HCGfgbPmG/",
    instagram: "https://www.instagram.com/moroccan.propaganda",
    tiktok: "https://www.tiktok.com/@moroccan_propaganda",
    youtube: "https://www.youtube.com/@morrocanpropaganda",
    x: ""            // leave empty to hide
  }
};

/* cover: [background, text] colours of the section tile on the home page.
   icon: landmark, users, trending, trophy, palette, globe, cpu, pin, news */
const CATEGORIES = [
  { slug: "politique", cover: ["#141414", "#ffffff"], name: "سياسة", en: "Politics", zgh: "ⵜⴰⵙⵔⵜⵉⵜ", color: ["#7f1d1d", "#1f2937"], icon: "landmark" },
  { slug: "societe", cover: ["#f2b632", "#141414"], name: "مجتمع", en: "Society", zgh: "ⵜⴰⵎⵙⵎⵓⵏⵜ", color: ["#0b6e3f", "#052e1b"], icon: "users" },
  { slug: "economie", cover: ["#1f7a4d", "#ffffff"], name: "اقتصاد", en: "Economy", zgh: "ⵜⴰⴷⴰⵎⵙⴰ", color: ["#1e3a8a", "#0f172a"], icon: "trending" },
  { slug: "sport", cover: ["#e5532d", "#ffffff"], name: "رياضة", en: "Sports", zgh: "ⵜⴰⵏⴰⴷⴰⵏⵜ", color: ["#15803d", "#14532d"], icon: "trophy" },
  { slug: "culture", cover: ["#efe4cc", "#141414"], name: "ثقافة وفن", en: "Culture", zgh: "ⵜⴰⴷⵍⵙⴰ", color: ["#9a3412", "#431407"], icon: "palette" },
  { slug: "monde", cover: ["#2f55a4", "#ffffff"], name: "دولي", en: "World", zgh: "ⴰⵎⴰⴹⵍ", color: ["#334155", "#020617"], icon: "globe" },
  { slug: "tech", cover: ["#c9b8f0", "#141414"], name: "تكنولوجيا", en: "Tech", zgh: "ⵜⵉⵙⵏⴰⵜⵉⵏ", color: ["#6d28d9", "#1e1b4b"], icon: "cpu" },
  { slug: "regions", cover: ["#9fd3b9", "#141414"], name: "جهات", en: "Regions", zgh: "ⵜⵉⵎⵏⴰⴹⵉⵏ", color: ["#b45309", "#422006"], icon: "pin" }
];

const P_EN = "This is sample text showing how a post looks on the blog. Replace this paragraph with your own writing. A post can have as many paragraphs as you like.";
const P = "هذا نص تجريبي يوضح شكل التدوينة داخل المدونة. استبدل هذه الفقرة بما تريد كتابته. يمكن أن تضم التدوينة عدداً غير محدود من الفقرات.";

const ARTICLES = [
  { id: 17, sample: true, cat: "politique", en: { title: "Sample opinion: why Morocco needs a wider public debate", summary: "Example of an opinion piece: a short paragraph summing up the writer's idea.", body: [P_EN, P_EN, P_EN] }, opinion: true, tags: ["الانتخابات"], title: "رأي تجريبي: لماذا يحتاج المغرب إلى نقاش عمومي أوسع؟", summary: "مثال على تدوينة رأي: فقرة قصيرة تلخص فكرة الكاتب.", date: "2026-12-03 07:30", author: "اسم الكاتب", role: "كاتب رأي", views: 6400, body: [P, P, P] },
  { id: 18, sample: true, cat: "societe", en: { title: "Sample opinion: young Moroccans between ambition and reality", summary: "Example of a second opinion piece.", body: [P_EN, P_EN] }, opinion: true, tags: ["الشباب"], title: "رأي تجريبي: الشباب المغربي بين الطموح والواقع", summary: "مثال على تدوينة رأي ثانٍ.", date: "2026-12-02 12:00", author: "اسم الكاتبة", role: "باحثة في علم الاجتماع", views: 5100, body: [P, P] },
  { id: 19, sample: true, cat: "economie", en: { title: "Sample opinion: what do the big national projects mean for ordinary citizens?", summary: "Example of a third opinion piece.", body: [P_EN, P_EN] }, opinion: true, tags: ["الاستثمار"], title: "رأي تجريبي: ماذا تعني الأوراش الكبرى للمواطن العادي؟", summary: "مثال على تدوينة رأي ثالث.", date: "2026-12-01 09:00", author: "اسم الكاتب", role: "خبير اقتصادي", views: 4200, body: [P, P] },
  { id: 1, sample: true, cat: "politique", en: { title: "The featured post's title appears here in large type on the blog's front page", summary: "A short summary of the featured post, shown under its title.", body: [P_EN, "## A subheading inside the post", P_EN, "> A highlighted quote that catches the reader's eye and sums up the post.", P_EN] }, tags: ["الحكومة", "البرلمان"], image: "https://images.unsplash.com/photo-1776151976038-b7e9e0e81c3e", credit: { name: "Margo Evardson", url: "https://unsplash.com/photos/moroccan-flag-waving-against-a-clear-blue-sky-Vboffgj-V2g" }, title: "عنوان التدوينة المميّزة يظهر هنا بخط كبير في واجهة المدونة", summary: "ملخص قصير للتدوينة المميّزة يظهر تحت العنوان.", date: "2026-12-03 10:30", author: "فريق المدونة", views: 15400, featured: true, body: [P, "## عنوان فرعي داخل التدوينة", P, "> اقتباس بارز يلفت نظر القارئ ويلخّص فكرة التدوينة.", P] },
  { id: 2, sample: true, cat: "sport", en: { title: "Sample sports post: the national team prepares for its next match", summary: "Summary of the sports post.", body: [P_EN, P_EN] }, tags: ["المنتخب الوطني", "كأس إفريقيا"], image: "https://images.unsplash.com/photo-1762013315117-1c8005ad2b41", credit: { name: "Eduard Delputte", url: "https://unsplash.com/photos/soccer-match-in-a-packed-stadium-at-night-65yjpk2HSlA" }, title: "تدوينة رياضية تجريبية: المنتخب الوطني يستعد للمباراة المقبلة", summary: "ملخص التدوينة الرياضية.", date: "2026-12-03 09:50", author: "اسم الكاتب", views: 12100, featured: true, body: [P, P] },
  { id: 3, sample: true, cat: "economie", en: { title: "Sample economy post about prices and the national market", summary: "Summary of the economy post.", body: [P_EN, P_EN] }, tags: ["الأسعار", "القدرة الشرائية"], image: "https://images.unsplash.com/photo-1758745464235-ccb8c1253074", credit: { name: "Alessio Roversi", url: "https://unsplash.com/photos/colorful-spices-and-dried-goods-displayed-in-market-3dVx9j1iepM" }, title: "تدوينة اقتصادية تجريبية حول الأسعار والسوق الوطنية", summary: "ملخص التدوينة الاقتصادية.", date: "2026-12-03 09:10", author: "فريق المدونة", views: 8700, featured: true, body: [P, P] },
  { id: 4, sample: true, cat: "societe", en: { title: "Sample society post from a Moroccan city", summary: "Summary of the society post.", body: [P_EN, P_EN] }, tags: ["التعليم", "الشباب"], image: "https://images.unsplash.com/photo-1762538190267-61dfadd163c3", credit: { name: "Hasmik Ghazaryan Olson", url: "https://unsplash.com/photos/blue-alley-with-stairs-and-hanging-rugs-tguWCK7debM" }, title: "تدوينة مجتمعية تجريبية من إحدى المدن المغربية", summary: "ملخص التدوينة المجتمعية.", date: "2026-12-03 08:40", author: "اسم الكاتب", views: 9900, body: [P, P] },
  { id: 5, sample: true, cat: "culture", en: { title: "Sample culture post: an arts festival welcomes its audience", summary: "Summary of the culture post.", body: [P_EN, P_EN] }, tags: ["المهرجانات", "الموسيقى"], image: "https://images.unsplash.com/photo-1787065092559-6faa4f1eda01", credit: { name: "Mohamed Oujeaa", url: "https://unsplash.com/photos/men-playing-traditional-instruments-in-morocco-ch-Ldr6dnFE" }, title: "تدوينة ثقافية تجريبية: مهرجان فني يستقبل جمهوره", summary: "ملخص التدوينة الثقافية.", date: "2026-12-02 22:15", author: "اسم الكاتبة", views: 5400, body: [P, P] },
  { id: 6, sample: true, cat: "monde", en: { title: "Sample world post following developments outside Morocco", summary: "Summary of the world post.", body: [P_EN, P_EN] }, tags: ["الدبلوماسية"], image: "https://images.unsplash.com/photo-1770723965117-cffbc9e307a2", credit: { name: "ostudio", url: "https://unsplash.com/photos/planet-earth-seen-from-space-with-clouds-and-continents-9FEkOzj-jic" }, title: "تدوينة دولية تجريبية يتابع تطورات من خارج المغرب", summary: "ملخص التدوينة الدولية.", date: "2026-12-02 21:00", author: "فريق المدونة", views: 6100, body: [P, P] },
  { id: 7, sample: true, cat: "tech", en: { title: "Sample tech post about a new app for young people", summary: "Summary of the tech post.", body: [P_EN, P_EN] }, tags: ["الشباب", "التطبيقات"], image: "https://images.unsplash.com/photo-1592890288564-76628a30a657", credit: { name: "Jonas Leupe", url: "https://unsplash.com/photos/person-holding-black-android-smartphone-wK-elt11pF0" }, title: "تدوينة تقنية تجريبية حول تطبيق جديد للشباب", summary: "ملخص التدوينة التقنية.", date: "2026-12-02 19:30", author: "فريق المدونة", views: 4300, body: [P, P] },
  { id: 8, sample: true, cat: "regions", en: { title: "Sample regional post from the Marrakech-Safi region", summary: "Summary of the regional post.", body: [P_EN, P_EN] }, tags: ["مراكش", "السياحة"], image: "https://images.unsplash.com/photo-1597212618440-806262de4f6b", credit: { name: "Paul Macallan", url: "https://unsplash.com/photos/koutoubia-mosque-minaret-in-marrakesh-CFKksjYRSQ8" }, title: "تدوينة جهوية تجريبية من جهة مراكش آسفي", summary: "ملخص التدوينة الجهوية.", date: "2026-12-02 18:05", author: "اسم الكاتب", views: 7200, body: [P, P] },
  { id: 9, sample: true, cat: "politique", en: { title: "Second sample politics post", summary: "Summary.", body: [P_EN, P_EN] }, tags: ["الحكومة", "الانتخابات"], image: "https://images.unsplash.com/photo-1774705776528-99e14cf5cd20", credit: { name: "Haydn", url: "https://unsplash.com/photos/moroccan-flag-waving-against-a-clear-blue-sky-h_KWfZT6VDw" }, title: "تدوينة سياسية ثانية تجريبية", summary: "ملخص.", date: "2026-12-02 16:40", author: "فريق المدونة", views: 3900, body: [P, P] },
  { id: 10, sample: true, cat: "politique", en: { title: "Third sample politics post with a medium-length headline", summary: "Summary.", body: [P_EN, P_EN] }, tags: ["البرلمان", "الانتخابات"], image: "https://images.unsplash.com/photo-1598022124758-26d09adcb7b6", credit: { name: "mehdi lamaaffar", url: "https://unsplash.com/photos/brown-high-rise-building-during-daytime-PqX7EELWjh0" }, title: "تدوينة سياسية ثالثة تجريبية بعنوان متوسط الطول", summary: "ملخص.", date: "2026-12-02 14:20", author: "فريق المدونة", views: 3100, body: [P] },
  { id: 11, sample: true, cat: "sport", en: { title: "Second sample sports post from the national league", summary: "Summary.", body: [P_EN, P_EN] }, tags: ["البطولة الوطنية"], image: "https://images.unsplash.com/photo-1679391029864-d46f366a456b", credit: { name: "Howard Bouchevereau", url: "https://unsplash.com/photos/a-soccer-stadium-filled-with-lots-of-people-yKHZ65nuEtE" }, title: "تدوينة رياضية ثانية تجريبية من البطولة الوطنية", summary: "ملخص.", date: "2026-12-02 13:00", author: "اسم الكاتب", views: 10800, body: [P] },
  { id: 12, sample: true, cat: "sport", en: { title: "Third sample sports post about a Moroccan player abroad", summary: "Summary.", body: [P_EN, P_EN] }, tags: ["المنتخب الوطني", "المحترفون"], image: "https://images.unsplash.com/photo-1676746610993-fa0c050d1f6d", credit: { name: "Chris Kursikowski", url: "https://unsplash.com/photos/corner-flag-at-parc-des-princes-mkiMSN-beYg" }, title: "تدوينة رياضية ثالثة تجريبية عن لاعب مغربي في الخارج", summary: "ملخص.", date: "2026-12-02 11:45", author: "اسم الكاتب", views: 11300, body: [P] },
  { id: 13, sample: true, cat: "societe", en: { title: "Second sample society post about education and health", summary: "Summary.", body: [P_EN, P_EN] }, tags: ["التعليم", "الصحة"], image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b", credit: { name: "Ivan Aleksic", url: "https://unsplash.com/photos/empty-classroom-with-desks-and-chalkboard-PDRFeeDniCk" }, title: "تدوينة مجتمعية ثانية تجريبية عن التعليم والصحة", summary: "ملخص.", date: "2026-12-02 10:30", author: "اسم الكاتب", views: 4800, body: [P] },
  { id: 14, sample: true, cat: "societe", en: { title: "Third sample society post from working-class neighbourhoods", summary: "Summary.", body: [P_EN, P_EN] }, tags: ["الأحياء الشعبية"], image: "https://images.unsplash.com/photo-1710238010697-c030aaf55b56", credit: { name: "Rick Barrett", url: "https://unsplash.com/photos/a-narrow-street-with-a-bike-parked-on-the-side-of-it-ZXN6dBpq2v0" }, title: "تدوينة مجتمعية ثالثة تجريبية من الأحياء الشعبية", summary: "ملخص.", date: "2026-12-01 20:10", author: "اسم الكاتب", views: 3600, body: [P] },
  { id: 15, sample: true, cat: "economie", en: { title: "Second sample economy post about investment", summary: "Summary.", body: [P_EN, P_EN] }, tags: ["الاستثمار", "الموانئ"], image: "https://images.unsplash.com/photo-1758613560930-732cbc352970", credit: { name: "Richard Vanlerberghe", url: "https://unsplash.com/photos/coastal-city-with-harbor-and-distant-hills-under-cloudy-sky-cjJpIMIbtJU" }, title: "تدوينة اقتصادية ثانية تجريبية عن الاستثمار", summary: "ملخص.", date: "2026-12-01 18:00", author: "فريق المدونة", views: 2900, body: [P] },
  { id: 16, sample: true, cat: "culture", en: { title: "Second sample culture post about a Moroccan film", summary: "Summary.", body: [P_EN, P_EN] }, tags: ["السينما المغربية"], image: "https://images.unsplash.com/photo-1763146742217-801c1d057792", credit: { name: "Aleksander Stypczynski", url: "https://unsplash.com/photos/ancient-kasbah-village-in-the-moroccan-desert-KSkPnHWl1Io" }, title: "تدوينة ثقافية ثانية تجريبية عن فيلم مغربي", summary: "ملخص.", date: "2026-12-01 15:30", author: "اسم الكاتبة", views: 3300, body: [P] }
];
// sample posts are kept in this file but hidden from readers unless SITE.showSamples is true
if (!SITE.showSamples) ARTICLES.splice(0, ARTICLES.length, ...ARTICLES.filter((a) => !a.sample));

/* Big banner at the top of the home page (promotes the YouTube channel). */
const PROMO = {
  show: true,
  eyebrow: "قناتنا على يوتيوب",
  title: "قصص المغرب",
  title2: "كما لم تشاهدها من قبل",
  text: "روبورتاجات، تحقيقات ومقاطع قصيرة من قلب المدن والقرى المغربية. حلقات جديدة كل أسبوع.",
  button: "اشترك في القناة",
  url: "https://www.youtube.com/@morrocanpropaganda?sub_confirmation=1",
  en: { eyebrow: "Our YouTube channel", title: "Morocco's stories", title2: "like you've never seen them", text: "Reports, investigations and short videos from the heart of Moroccan cities and villages. New episodes every week.", button: "Subscribe to the channel" },
  zgh: { eyebrow: "ⵜⴰⵇⵏⴰⵜ ⵏⵏⵖ ⴳ YouTube", title: "ⵜⵉⵏⴼⵓⵙⵉⵏ ⵏ ⵍⵎⵖⵔⵉⴱ", title2: "", text: "", button: "ⵣⵎⵎⵎ ⴳ ⵜⵇⵏⴰⵜ" }
  /* the pictures come from the first 3 VIDEOS below */
};

/* Videos: put a YouTube/Facebook link in "url". */
const VIDEOS = [
  { title: "فيديو تجريبي 1: عنوان الفيديو هنا", en: { title: "Sample video 1: video title here" }, url: "https://www.youtube.com/@morrocanpropaganda", image: "https://images.unsplash.com/photo-1772580310425-63f2290c2ba7", credit: { name: "Youssef Taghlaoui", url: "https://unsplash.com/photos/bustling-marketplace-filled-with-various-goods-and-shoppers-SHUNl49hr9I" }, cat: "societe" },
  { title: "فيديو تجريبي 2: روبورتاج من الشارع", en: { title: "Sample video 2: street report" }, url: "https://www.youtube.com/@morrocanpropaganda", image: "https://images.unsplash.com/photo-1766680460144-56a2937a5433", credit: { name: "Mohamed Abira", url: "https://unsplash.com/photos/snowy-mountains-overlook-a-moroccan-village-with-a-minaret-DzMJFRV6pN8" }, cat: "regions" },
  { title: "فيديو تجريبي 3: مقابلة خاصة", en: { title: "Sample video 3: exclusive interview" }, url: "https://www.youtube.com/@morrocanpropaganda", image: "https://images.unsplash.com/photo-1783954178676-2e9902e69438", credit: { name: "Abdou Faiz", url: "https://unsplash.com/photos/grand-hassan-ii-mosque-overlooks-the-ocean-with-people-nearby-hFctCs3B3RQ" }, cat: "politique" },
  { title: "فيديو تجريبي 4: أهداف الجولة", en: { title: "Sample video 4: matchday goals" }, url: "https://www.youtube.com/@morrocanpropaganda", image: "https://images.unsplash.com/photo-1705593973313-75de7bf95b56", credit: { name: "Igor Batista", url: "https://unsplash.com/photos/a-stadium-full-of-people-watching-a-soccer-game-MPhf5gE1qrI" }, cat: "sport" }
];

/* Our shows ("برامجنا"): square covers on the home page. Put the show's playlist link in "url". */
const SHOWS = [
  { title: "البوليميك فالبوليتيك", lines: ["البوليميك", "فالبوليتيك"], style: "tape", image: "images/shows/polemique.jpg", url: "https://www.youtube.com/@morrocanpropaganda",
    en: { sub: "Polemics in politics" }, zgh: { sub: "" } },
  { title: "بيداغوجية الملاقطية", lines: ["بيداغوجية", "الملاقطية"], style: "red", image: "images/shows/pedagogie.jpg", url: "https://www.youtube.com/@morrocanpropaganda",
    en: { sub: "The pedagogy of the mlaqtia" }, zgh: { sub: "" } }
];
