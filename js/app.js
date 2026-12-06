/* Renders every page from the data in data.js, plus the posts written on the writing page (/admin on the server). */
(function () {
  const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "http://localhost:8787" : (SITE.api || "");
  // Writers' posts and real read counts. The page is drawn at once from the copy saved on the last visit;
  // the server is asked in the background and the page is redrawn only if a post changed and the reader has not scrolled yet.
  // First visit (no copy yet) or a writer's post not in the copy: wait for the server (max 2.5 s).
  let VIEWS = null;
  let bound = false;   // window listeners are added once, even if the page is redrawn
  let cached = null;
  try { const c = JSON.parse(localStorage.getItem("wposts")); if (c && c.posts) cached = c; } catch (e) {}
  function writersPosts() {
    if (!API || !window.fetch) return Promise.resolve(cached || { posts: [], views: null });
    const pad = (n) => String(n).padStart(2, "0");
    const local = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
    const fresh = fetch(API + "/api/posts").then((r) => r.json()).then((d) => {
      if (!d.ok) throw new Error("api");
      const out = { posts: d.posts.map((p) => ({ ...p, date: local(p.date) })), views: d.views || null };
      try { localStorage.setItem("wposts", JSON.stringify(out)); } catch (e) {}
      return out;
    }).catch(() => cached || { posts: [], views: null });
    return fresh;
  }
  const splitLines = (body) => (body || []).flatMap((x) => String(x).split(/\n+/)).map((x) => x.trim()).filter(Boolean);
  const use = (d) => {
    d.posts.forEach((p) => { p.body = splitLines(p.body); if (p.en && p.en.body) p.en.body = splitLines(p.en.body); });
    VIEWS = d.views;
    for (let i = ARTICLES.length - 1; i >= 0; i--) if (typeof ARTICLES[i].id === "string") ARTICLES.splice(i, 1);
    ARTICLES.unshift(...d.posts);
  };
  const postsKey = (d) => JSON.stringify((d && d.posts || []).map((p) => [p.id, p.title, p.summary, p.date, p.image, p.featured, p.cat]));
  const want = document.body.dataset.id || new URLSearchParams(location.search).get("id") || "";
  const fresh = writersPosts();
  if (cached && (!/^w/.test(want) || cached.posts.some((p) => p.id === want))) {
    use(cached); render();
    const page = document.body.dataset.page;
    fresh.then((d) => {
      if ((page === "home" || page === "category") && postsKey(d) !== postsKey(cached) && scrollY < 150 && !document.querySelector(".sv")) {
        document.querySelectorAll(".dateline, .skip, .to-top, .breaking").forEach((el) => el.remove());
        use(d); render();
      }
    });
  } else {
    Promise.race([fresh, new Promise((res) => setTimeout(() => res(cached || { posts: [], views: null }), 2500))]).then((d) => { use(d); render(); });
  }

  function render() {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* ---------- language ---------- */
  const LANG = ["en", "zgh"].includes(document.documentElement.lang) ? document.documentElement.lang : "ar";
  const T = I18N[LANG];
  /* readers: comments, newsletter, contact (texts here; Amazigh pages use the Arabic texts until they are translated) */
  const RX_ALL = {
    ar: { comments: "التعليقات", noComments: "لا توجد تعليقات بعد. كن أول من يعلّق.", yourName: "اسمك", yourComment: "تعليقك", send: "إرسال", sending: "جارٍ الإرسال…",
      commentSent: "شكراً! وصل تعليقك، وسيظهر هنا بعد أن يطّلع عليه الكاتب.", reply: "ردّ الكاتب", commentRules: "تُنشر التعليقات بعد مراجعتها. لا نقبل السبّ أو الإعلانات.",
      newsTitle: "النشرة البريدية", newsText: "تدوينات الدعاية المغربية الجديدة في بريدك، بلا إزعاج.", email: "بريدك الإلكتروني", subscribe: "اشترك",
      subNote: "نستعمل بريدك فقط لإرسال التدوينات الجديدة. لا نشاركه مع أي أحد، ويمكنك إلغاء الاشتراك في أي وقت من أسفل كل رسالة.",
      subDone: "شكراً! أرسلنا لك رسالة لتأكيد اشتراكك: اضغط على الرابط فيها.", subSaved: "شكراً! حفظنا بريدك، وستصلك رسالة تأكيد قريباً.",
      contact: "راسلنا", contactTitle: "راسل فريق المدونة", contactText: "ملاحظة، تصحيح، أو فكرة تدوينة؟ اكتب لنا.", emailOpt: "بريدك (اختياري، إن أردت أن نرد عليك)",
      message: "رسالتك", msgSent: "شكراً! وصلت رسالتك إلى فريق المدونة.", close: "إغلاق",
      soonTitle: "تدوينات جديدة في الطريق", soonText: "كتّابنا يحضّرون تدوينات جديدة. اشترك في النشرة لتصلك أول بأول، أو تابعنا على مواقع التواصل.", soonBtn: "اشترك في النشرة",
      emptyCat: "لا توجد تدوينات في هذا القسم بعد", emptyCatHint: "سيُنشر هنا قريباً. اشترك في النشرة لتصلك التدوينات الجديدة.",
      errors: { "too-many": "أرسلت كثيراً في وقت قصير. حاول لاحقاً.", "bad-email": "البريد الإلكتروني غير صحيح.", links: "روابط كثيرة في النص.", missing: "املأ الخانات المطلوبة.", other: "تعذّر الإرسال. تحقق من الاتصال وأعد المحاولة." } },
    en: { comments: "Comments", noComments: "No comments yet. Be the first.", yourName: "Your name", yourComment: "Your comment", send: "Send", sending: "Sending…",
      commentSent: "Thank you! Your comment arrived and will appear here once the writer has read it.", reply: "Writer's reply", commentRules: "Comments are published after review. No insults or ads.",
      newsTitle: "Newsletter", newsText: "New posts from Moroccan Propaganda in your inbox. No spam.", email: "Your e-mail", subscribe: "Subscribe",
      subNote: "We only use your e-mail to send you new posts. We never share it, and you can unsubscribe at any time from the bottom of any e-mail.",
      subDone: "Thank you! We sent you an e-mail: click the link in it to confirm.", subSaved: "Thank you! We saved your address; a confirmation e-mail will follow soon.",
      contact: "Contact us", contactTitle: "Write to the blog team", contactText: "A remark, a correction, an idea for a post? Write to us.", emailOpt: "Your e-mail (optional, if you want a reply)",
      message: "Your message", msgSent: "Thank you! Your message reached the blog team.", close: "Close",
      soonTitle: "New posts on the way", soonText: "Our writers are preparing new posts. Subscribe to the newsletter to get them first, or follow us on social media.", soonBtn: "Subscribe",
      emptyCat: "No posts in this section yet", emptyCatHint: "Posts will appear here soon. Subscribe to the newsletter to get them first.",
      errors: { "too-many": "Too many sends in a short time. Please try later.", "bad-email": "This e-mail address is not valid.", links: "Too many links in the text.", missing: "Please fill in the required fields.", other: "Could not send. Check your connection and try again." } },
  };
  const RX = RX_ALL[LANG] || RX_ALL.ar;
  const RX_DIR = LANG === "zgh" ? ' dir="rtl" lang="ar"' : "";
  // the blog's forms go to the server as plain text (no extra browser round trip)
  function sendForm(path, body) {
    return fetch(API + path, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body) })
      .then((r) => r.json().catch(() => ({})).then((d) => { if (!r.ok || !d.ok) throw new Error(d.error || "other"); return d; }));
  }
  const formError = (e) => RX.errors[e.message] || RX.errors.other;
  const robotTrap = `<label class="rx-trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>`;
  const ROOT = document.documentElement.dataset.root || "";   // path back to the shared files (css, js, images)
  const term = (w) => (TERMS[LANG] && TERMS[LANG][w]) || w;
  const CATS = CATEGORIES.map((c) => ({ ...c, name: c[LANG] || c.name }));
  const realReads = VIEWS && Object.values(VIEWS).some((n) => n > 0);
  const ARTS = ARTICLES.map((a) => {
    const tr = LANG !== "ar" && a[LANG];
    return { ...a, title: (tr && tr.title) || a.title, summary: (tr && tr.summary) || a.summary, body: (tr && tr.body) || a.body,
      authorKey: a.author, author: term(a.author), role: a.role && term(a.role), fallback: LANG !== "ar" && !tr, autoTr: !!(LANG !== "ar" && tr && tr.auto),
      views: realReads ? (VIEWS[String(a.id)] || 0) : (a.views || 0) };
  });
  const langHref = (l) => ROOT + (l === "ar" ? "" : l + "/") + (document.body.dataset.path || "index.html") + location.search;

  const catOf = (slug) => CATS.find((c) => c.slug === slug) || CATS[0];
  const params = new URLSearchParams(location.search);
  const sorted = [...ARTS].sort((a, b) => b.date.localeCompare(a.date));
  const brand = T.brand;
  const SOCIAL = ["facebook", "instagram", "tiktok", "youtube", "x"]
    .filter((k) => SITE.social[k] && SITE.social[k] !== "#")
    .map((k) => ({ k, name: T.social[k], href: SITE.social[k] }));
  const ext = 'target="_blank" rel="noopener"';

  const ICON = {
    sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    cloudSun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M4.9 4.9l1.4 1.4M20 12h2M19.1 4.9l-1.4 1.4"/><path d="M15.9 13A4 4 0 0 0 8.1 11"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6z"/></svg>',
    cloud: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/></svg>',
    fog: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2M16 17H7M17 21H9"/></svg>',
    rain: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2M16 14v6M8 14v6M12 16v6"/></svg>',
    snow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01"/></svg>',
    storm: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.3A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 .5 9"/><path d="m13 12-3 5h4l-3 5"/></svg>',
    moonStar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/><path d="M19 3v4M21 5h-4"/></svg>',
    coins: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18M7 6h1v4M16.7 13.9l.7.7-2.8 2.8"/></svg>',
    quote: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21c3 0 7-1 7-8V5H3v8h4c0 4-2 5-4 5zM14 21c3 0 7-1 7-8V5h-7v8h4c0 4-2 5-4 5z"/></svg>',
    tag: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/></svg>',
    instagram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/></svg>',
    youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>',
    tiktok: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12a4 4 0 1 0 4 4V3c.5 2.5 2.5 4.5 5 5"/></svg>',
    landmark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h18M5 18h14M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l9 5H3z"/></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    trending: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></svg>',
    trophy: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0z"/></svg>',
    palette: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C21.97 6.01 17.46 2 12 2z"/></svg>',
    globe: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    cpu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
    pin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    facebook: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
    xlogo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l11.7 16H20L8.3 4z"/><path d="M20 4l-6.6 7.2M4 20l6.6-7.2"/></svg>',
    whatsapp: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><path d="M9.5 9.5c.3 1.6 1.6 3.4 3.6 4.5l1-1 1.9.8c-.2 1-.9 1.7-1.9 1.7-3.2-.2-5.9-2.9-6.1-6.1 0-1 .7-1.7 1.7-1.9l.8 1.9z"/></svg>',
    link: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7M7 17h4"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>',
    fire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S9 12 11 12c0-4 1-9 1-9z"/></svg>',
    moon: '<svg class="moon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
    sun: '<svg class="sun" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    up: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    headphones: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/></svg>',
    pause: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    bookmark: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    lines: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4v16M10 4v16M14 4v16M18 7v13"/></svg>'
  };

  /* ---------- helpers ---------- */
  function ago(d) {
    const diff = (Date.now() - new Date(d.replace(" ", "T")).getTime()) / 60000;
    if (!T.ago || diff < 0 || isNaN(diff)) return fmt(d);
    if (diff < 60) return T.ago(Math.max(1, Math.round(diff)), "m");
    if (diff < 1440) return T.ago(Math.round(diff / 60), "h");
    if (diff < 4320) return T.ago(Math.round(diff / 1440), "d");
    return fmt(d);
  }
  const fmt = (d) => new Date(d.replace(" ", "T")).toLocaleDateString(LANGS[LANG].locale, LANG === "zgh" ? { day: "numeric", month: "numeric", year: "numeric" } : { day: "numeric", month: "long", year: "numeric" });
  const url = (a) => `n/${a.id}.html`;   // a writer's post without its page yet is sent on by 404.html
  const initials = (n) => n.trim().charAt(0);
  const store = {
    get: (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v))
  };
  const isSaved = (id) => store.get("saved").includes(id);
  function toggleSave(id) {
    const list = store.get("saved"), i = list.indexOf(id);
    i >= 0 ? list.splice(i, 1) : list.unshift(id);
    store.set("saved", list); updateSavedCount(); return i < 0;
  }
  function updateSavedCount() {
    const n = store.get("saved").length;
    document.querySelectorAll(".saved-count").forEach((el) => { el.textContent = n; el.hidden = !n; });
  }
  const markRead = (id) => { const r = store.get("read"); if (!r.includes(id)) { r.push(id); store.set("read", r.slice(-200)); } };
  const tagUrl = (t) => `category.html?tag=${encodeURIComponent(t)}`;

  /* ---------- search that forgives Arabic spelling (hamza, taa marbuta, alif maqsura, diacritics, tatweel) and word order ---------- */
  const C = (...n) => String.fromCharCode(...n);
  const MARKS = new RegExp("[" + C(0x64B) + "-" + C(0x65F) + C(0x670) + C(0x640) + C(0x300) + "-" + C(0x36F) + "]", "g");
  const norm = (x) => String(x || "").normalize("NFKD").replace(MARKS, "")
    .split(C(0x671)).join(C(0x627)).split(C(0x629)).join(C(0x647)).split(C(0x649)).join(C(0x64A)).toLowerCase();
  const qWords = (q) => norm(q).split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
  function search(q) {
    const ws = qWords(q); if (!ws.length) return [];
    return sorted.map((a) => {
      const t = norm(a.title);
      const m = norm([a.summary, catOf(a.cat).name, ...(a.tags || []), ...(a.tags || []).map(term), a.opinion ? T.opinion : "", a.author].join(" "));
      const b = norm((a.body || []).join(" "));
      let score = 0;
      for (const w of ws) { if (t.includes(w)) score += 3; else if (m.includes(w)) score += 2; else if (b.includes(w)) score += 1; else return null; }
      return { a, score };
    }).filter(Boolean).sort((x, y) => y.score - x.score).map((x) => x.a);   // equal scores keep newest first
  }
  // highlight the searched words in a title, whatever spelling the title uses
  const VAR = { [C(0x627)]: C(0x627, 0x623, 0x625, 0x622, 0x671), [C(0x647)]: C(0x647, 0x629), [C(0x64A)]: C(0x64A, 0x649, 0x626), [C(0x648)]: C(0x648, 0x624) };
  const OPT = "[" + C(0x64B) + "-" + C(0x65F) + C(0x670) + C(0x640) + "]*";
  function markWords(text, q) {
    const safe = esc(text), ws = qWords(q);
    if (!ws.length) return safe;
    const pat = ws.map((w) => [...w].map((ch) => (VAR[ch] ? "[" + VAR[ch] + "]" : ch)).join(OPT)).join("|");
    try { return safe.replace(new RegExp("(" + pat + ")", "giu"), "<mark>$1</mark>"); } catch (e) { return safe; }
  }
  const isNew = (a) => { if (!a.date) return false; const m = (Date.now() - new Date(a.date.replace(" ", "T")).getTime()) / 60000; return m >= 0 && m < 180; };
  function trendingTags() {
    const n = {};
    sorted.slice(0, 40).forEach((a) => (a.tags || []).forEach((t) => { n[t] = (n[t] || 0) + 1 + a.views / 20000; }));
    return Object.entries(n).sort((x, y) => y[1] - x[1]).map((x) => x[0]);
  }
  const readTime = (a) => Math.max(1, Math.ceil(a.body.join(" ").split(/\s+/).length / (a.fallback || LANG !== "en" ? 140 : 220)));   // Arabic is read slower than English

  // Unsplash photos are resized by Unsplash itself, so phones download small files.
  const isRemote = (src) => /^https:\/\/images\.unsplash\.com\//.test(src);
  const sized = (src, w) => isRemote(src) ? `${src}?auto=format&fit=crop&w=${w}&q=72` : src;
  function img(a, eager) {
    if (!isRemote(a.image)) return `<img src="${esc(/^https?:/.test(a.image) ? a.image : ROOT + a.image)}" alt="${esc(a.title || "")}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
    const set = [400, 700, 1000, 1400].map((w) => `${sized(a.image, w)} ${w}w`).join(", ");
    return `<img src="${sized(a.image, 700)}" srcset="${set}" sizes="(max-width: 760px) 100vw, 50vw" alt="${esc(a.title || "")}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }
  function thumb(a, cls = "", eager = false) {
    const c = catOf(a.cat);
    const inner = a.image ? img(a, eager) + `<span class="topic-badge" aria-hidden="true"><b>${c.name}</b></span>` : `<span class="ph"><b>${c.name}</b></span>`;
    return `<div class="thumb ${cls}" style="--c1:${c.color[0]};--c2:${c.color[1]}">${inner}${isNew(a) ? `<span class="badge-new">${T.isNew}</span>` : ""}</div>`;
  }
  const meta = (a) => `<div class="meta">${T.in} <b>${catOf(a.cat).name}</b><span class="sep"></span><span>${ago(a.date)}</span></div>`;
  const card = (a) => `<a href="${url(a)}">${thumb(a)}${a.opinion ? `<span class="op-kicker">${T.opinion}</span>` : ""}<h3 class="t" dir="auto">${esc(a.title)}</h3>${meta(a)}</a>`;
  const COVER_ART = { "politique": "<svg viewBox=\"0 0 100 100\" preserveAspectRatio=\"xMidYMid slice\"><g fill=\"none\" stroke=\"#f3e6cf\" stroke-width=\"1.1\" opacity=\".6\"><path d=\"M18 46a32 32 0 0 1 64 0\"/><path d=\"M26 46a24 24 0 0 1 48 0\"/><path d=\"M34 46a16 16 0 0 1 32 0\"/><path d=\"M50 14v-8M46.5 6h7\"/><path d=\"M22 50v16\"/><path d=\"M30 50v16\"/><path d=\"M38 50v16\"/><path d=\"M46 50v16\"/><path d=\"M54 50v16\"/><path d=\"M62 50v16\"/><path d=\"M70 50v16\"/><path d=\"M78 50v16\"/><path d=\"M14 48h72M10 68h80M14 72h72\"/></g></svg>", "societe": "<svg viewBox=\"0 0 100 100\" preserveAspectRatio=\"xMidYMid slice\"><g><path d=\"M4 100c0-14 7-22 16-22s16 8 16 22z\" fill=\"#1a1a1a\"/><circle cx=\"20\" cy=\"70\" r=\"8\" fill=\"#1a1a1a\"/><path d=\"M30 100c0-15 8-24 18-24s18 9 18 24z\" fill=\"#c1121f\"/><circle cx=\"48\" cy=\"67\" r=\"9\" fill=\"#c1121f\"/><path d=\"M60 100c0-13 7-21 15-21s15 8 15 21z\" fill=\"#1a1a1a\" opacity=\".85\"/><circle cx=\"75\" cy=\"72\" r=\"7.5\" fill=\"#1a1a1a\" opacity=\".85\"/><path d=\"M80 100c0-10 6-16 12-16s12 6 12 16z\" fill=\"#fff\" opacity=\".55\"/></g></svg>", "economie": "<svg viewBox=\"0 0 100 100\" preserveAspectRatio=\"xMidYMid slice\"><rect x=\"6\" y=\"8\" width=\"24\" height=\"18\" fill=\"#d4a017\"/><rect x=\"36\" y=\"12\" width=\"11\" height=\"11\" fill=\"#7b83f2\"/><g fill=\"#f3e6cf\" opacity=\".9\"><rect x=\"58\" y=\"44\" width=\"7\" height=\"14\"/><rect x=\"68\" y=\"36\" width=\"7\" height=\"22\"/><rect x=\"78\" y=\"27\" width=\"7\" height=\"31\"/><rect x=\"88\" y=\"16\" width=\"7\" height=\"42\"/></g><polyline points=\"6,52 20,44 32,48 46,34 56,30\" fill=\"none\" stroke=\"#f3e6cf\" stroke-width=\"2\"/><path d=\"M50 28l7 1-2 7\" fill=\"none\" stroke=\"#f3e6cf\" stroke-width=\"2\"/><path d=\"M4 60h92\" stroke=\"#f3e6cf\" stroke-width=\".8\" opacity=\".5\"/></svg>", "sport": "<svg viewBox=\"0 0 100 100\" preserveAspectRatio=\"xMidYMid slice\"><g><rect x=\"0\" y=\"0\" width=\"100\" height=\"10\" fill=\"#43b05c\"/><rect x=\"0\" y=\"10\" width=\"100\" height=\"10\" fill=\"#3a9f52\"/><rect x=\"0\" y=\"20\" width=\"100\" height=\"10\" fill=\"#43b05c\"/><rect x=\"0\" y=\"30\" width=\"100\" height=\"10\" fill=\"#3a9f52\"/><rect x=\"0\" y=\"40\" width=\"100\" height=\"10\" fill=\"#43b05c\"/><rect x=\"0\" y=\"50\" width=\"100\" height=\"10\" fill=\"#3a9f52\"/><rect x=\"0\" y=\"60\" width=\"100\" height=\"10\" fill=\"#43b05c\"/><rect x=\"0\" y=\"70\" width=\"100\" height=\"10\" fill=\"#3a9f52\"/><rect x=\"0\" y=\"80\" width=\"100\" height=\"10\" fill=\"#43b05c\"/><rect x=\"0\" y=\"90\" width=\"100\" height=\"10\" fill=\"#3a9f52\"/></g><g fill=\"none\" stroke=\"#fff\" stroke-width=\"1.2\" opacity=\".9\"><rect x=\"8\" y=\"6\" width=\"84\" height=\"88\"/><path d=\"M8 50h84\"/><circle cx=\"50\" cy=\"50\" r=\"11\"/><rect x=\"30\" y=\"6\" width=\"40\" height=\"14\"/><rect x=\"30\" y=\"80\" width=\"40\" height=\"14\"/></g><circle cx=\"50\" cy=\"50\" r=\"1.4\" fill=\"#fff\"/><g transform=\"translate(68 30)\"><circle r=\"6\" fill=\"#fff\" stroke=\"#1a1a1a\" stroke-width=\".8\"/><path d=\"M0-2.4l2.3 1.7-.9 2.7H-1.4l-.9-2.7z\" fill=\"#1a1a1a\"/></g></svg>", "culture": "<svg viewBox=\"0 0 100 100\" preserveAspectRatio=\"xMidYMid slice\"><path d=\"M8 100V50a24 24 0 1 1 48 0v50z\" fill=\"#c4532d\"/><path d=\"M16 100V54a16 16 0 1 1 32 0v46z\" fill=\"#efe2c8\"/><path d=\"M22 100V58a10 10 0 1 1 20 0v42z\" fill=\"#1d4f91\" opacity=\".9\"/><g transform=\"translate(80 82)\" fill=\"#d4a017\"><rect x=\"-7\" y=\"-7\" width=\"14\" height=\"14\"/><rect x=\"-7\" y=\"-7\" width=\"14\" height=\"14\" transform=\"rotate(45)\"/></g></svg>", "monde": "<svg viewBox=\"0 0 100 100\" preserveAspectRatio=\"xMidYMid slice\"><g fill=\"none\" stroke=\"#9cc3ff\" stroke-width=\"1\" opacity=\".75\"><circle cx=\"70\" cy=\"38\" r=\"34\"/><ellipse cx=\"70\" cy=\"38\" rx=\"14\" ry=\"34\"/><ellipse cx=\"70\" cy=\"38\" rx=\"27\" ry=\"34\"/><path d=\"M36 38h68M41 21h58M41 55h58M48 8h44M48 68h44\"/></g><circle cx=\"58\" cy=\"30\" r=\"3\" fill=\"#f2b632\"/></svg>", "tech": "<svg viewBox=\"0 0 100 100\" preserveAspectRatio=\"xMidYMid slice\"><g fill=\"#1a1a1a\"><rect x=\"60\" y=\"8\" width=\"6\" height=\"6\" opacity=\"1\"/><rect x=\"68\" y=\"8\" width=\"6\" height=\"6\" opacity=\"0.4\"/><rect x=\"76\" y=\"8\" width=\"6\" height=\"6\" opacity=\"1\"/><rect x=\"84\" y=\"16\" width=\"6\" height=\"6\" opacity=\"1\"/><rect x=\"68\" y=\"16\" width=\"6\" height=\"6\" opacity=\"1\"/><rect x=\"60\" y=\"24\" width=\"6\" height=\"6\" opacity=\"0.4\"/><rect x=\"76\" y=\"24\" width=\"6\" height=\"6\" opacity=\"1\"/><rect x=\"84\" y=\"32\" width=\"6\" height=\"6\" opacity=\"0.4\"/><rect x=\"68\" y=\"32\" width=\"6\" height=\"6\" opacity=\"1\"/><rect x=\"92\" y=\"24\" width=\"6\" height=\"6\" opacity=\"1\"/><rect x=\"92\" y=\"8\" width=\"6\" height=\"6\" opacity=\"0.4\"/><rect x=\"76\" y=\"40\" width=\"6\" height=\"6\" opacity=\"1\"/></g><g fill=\"none\" stroke=\"#1a1a1a\" stroke-width=\"1\" opacity=\".6\"><path d=\"M4 30h26l8 8h14M4 44h18l6 6h30M30 30v-14h14\"/><circle cx=\"52\" cy=\"38\" r=\"2\"/><circle cx=\"58\" cy=\"50\" r=\"2\"/><circle cx=\"44\" cy=\"16\" r=\"2\"/></g></svg>", "regions": "<svg viewBox=\"0 0 100 100\" preserveAspectRatio=\"xMidYMid slice\"><circle cx=\"22\" cy=\"24\" r=\"12\" fill=\"#c1121f\" opacity=\".9\"/><path d=\"M0 70c18-10 34-10 50 0s32 10 50 0v30H0z\" fill=\"#d98c3a\"/><path d=\"M0 82c20-8 36-8 52 0s30 8 48 0v18H0z\" fill=\"#b5652a\"/><g transform=\"translate(76 56)\"><path d=\"M0 14S-9 4-9-2a9 9 0 0 1 18 0c0 6-9 16-9 16z\" fill=\"#1a1a1a\"/><circle cy=\"-2\" r=\"3.4\" fill=\"#f3d9a4\"/></g></svg>" };
  const authorUrl = (a) => `category.html?author=${encodeURIComponent(a.authorKey || a.author)}`;
  const postMeta = (a) => `<div class="post-meta"><span class="avatar">${esc(initials(a.author))}</span><b>${esc(a.author)}</b><span class="sep"></span><span>${ago(a.date)}</span><span class="sep"></span><span>${readTime(a)} ${T.minRead}</span></div>`;
  const postRow = (a) => `<a class="post-row" href="${url(a)}"${a.fallback ? ' dir="rtl"' : ""}><div class="pr-text"><span class="kicker">${a.opinion ? T.opinion : catOf(a.cat).name}</span><h3 class="t" dir="auto">${esc(a.title)}</h3><p class="excerpt" dir="auto">${esc(a.summary)}</p>${postMeta(a)}</div>${thumb(a)}</a>`;
  // A post paragraph: "## text" is a subheading, "> text" a highlighted quote, anything else a paragraph.
  // "المصادر: A، B، C" / "Sources: A, B, C": each source isolated, so Latin names don't scramble the Arabic line
  const SRC_RE = /^(المصادر|المصدر|Sources?)\s*:\s*/;
  const sources = (p) => { const label = p.match(SRC_RE)[1], items = p.replace(SRC_RE, "").replace(/\.$/, "").split(/\s*[،,]\s*(?![^()]*\))/).filter(Boolean);
    return `<p class="sources"><b>${esc(label)}</b> ${items.map((x) => `<bdi>${esc(x)}</bdi>`).join('<span class="sep-dot"> · </span>')}</p>`; };
  const para = (p) => SRC_RE.test(p) ? sources(p) : p.startsWith("## ") ? `<h2 dir="auto">${esc(p.slice(3))}</h2>`
    : p.startsWith("> ") ? `<blockquote class="pull" dir="auto"><p>${esc(p.slice(2))}</p></blockquote>`
    : `<p dir="auto">${esc(p)}</p>`;
  function sidebar() {
    const most = [...ARTS].sort((a, b) => b.views - a.views).slice(0, 5);
    const topics = trendingTags().slice(0, 14);
    const logoSmall = `<img class="about-logo" src="${ROOT}images/logo-badge.png" alt="" width="44" height="44">`;
    return `
        <aside class="sidebar">
          <div class="side-box about-box">${logoSmall}<h3>${T.aboutBlog}</h3><p>${T.about}</p>
            <div class="side-social">${SOCIAL.slice(0, 4).map((x) => `<a href="${x.href}" ${ext} aria-label="${x.name}" title="${x.name}">${ICON[x.k === "x" ? "xlogo" : x.k]}</a>`).join("")}</div></div>
          ${most.length >= 3 ? `<div class="side-box"><h3>${ICON.fire}${T.mostRead}</h3>
            <ol class="side-ranked">${most.map((a) => `<li><a href="${url(a)}"><b dir="auto">${esc(a.title)}</b><small>${esc(a.author)} · ${readTime(a)} ${T.minRead}</small></a></li>`).join("")}</ol></div>` : ""}
          ${topics.length ? `<div class="side-box"><h3>${ICON.tag}${T.topics}</h3><div class="chips">${topics.map((t) => `<a href="${tagUrl(t)}" dir="auto">${esc(term(t))}</a>`).join("")}</div></div>` : ""}
        </aside>`;
  }
  const head = (icon, title, more) => `<div class="block-head"><h2>${ICON[icon]}${title}</h2>${more ? `<a class="more" href="${more}">${T.more}</a>` : ""}</div>`;

  /* ---------- shared chrome ---------- */
  function chrome(active) {
    const s = SITE.social;
    const links = [`<a class="${active === "home" ? "active" : ""}" href="index.html">${T.home}</a>`]
      .concat(CATS.map((c) => `<a class="${active === c.slug ? "active" : ""}" href="s/${c.slug}.html">${c.name}</a>`))
      .concat(ARTS.some((a) => a.opinion) ? [`<a class="${active === "opinion" ? "active" : ""}" href="category.html?opinion=1">${T.opinion}</a>`] : [])
      .concat(window.MPGames ? [`<a class="${active === "games" ? "active" : ""}" href="games.html">${MPGames.label(LANG)}</a>`] : [])
      .join("");
    const mobileLinks = links + `<a class="${active === "saved" ? "active" : ""}" href="category.html?saved=1">${T.saved} <span class="saved-count" hidden></span></a>`;
    const logo = LANG === "ar"
      ? `<a class="logo logo-ar" href="index.html" aria-label="${brand}"><img class="ink" src="${ROOT}images/logo-ar.png" alt="${brand}"><img class="ink-light" src="${ROOT}images/logo-ar-light.png" alt=""></a>`
      : `<a class="logo" href="index.html" aria-label="${brand}"><img src="${ROOT}images/logo-badge.png" alt="">${LANG === "zgh" ? `<span class="word tfng">${brand}</span>` : `<span class="word">Moroccan Propaganda</span>`}</a>`;

    $("#header").className = "site-header";
    $("#header").innerHTML = `
      <div class="wrap">${logo}
        <nav class="menu">${links}</nav>
        <div class="tools">
          <button class="icon-btn" id="searchBtn" aria-label="${T.search}" aria-expanded="false">${ICON.search}</button>
          <button class="icon-btn" id="themeBtn" aria-label="${T.darkMode}">${ICON.moon}${ICON.sun}</button>
          <a class="icon-btn saved-btn" href="category.html?saved=1" aria-label="${T.saved}">${ICON.bookmark}<span class="saved-count" hidden></span></a>
          <a class="btn-dark" href="${s.facebook}" target="_blank" rel="noopener" aria-label="${T.follow} (Facebook)"><span class="pulse"></span><span class="lbl">${T.follow}</span></a>
        </div></div>
      <div class="mobile-menu">${mobileLinks}</div>
      <div class="search-panel ${params.get("q") ? "open" : ""}" id="searchPanel"><div class="wrap">
        <form action="category.html" role="search"><input name="q" autocomplete="off" placeholder="${T.searchPh}" value="${esc(params.get("q") || "")}"><button class="btn-dark">${T.search}</button></form>
        <div class="suggest" id="suggest"></div></div></div>`;
    const langSwitch = `<span class="lang-switch" aria-label="${T.language}">${Object.keys(LANGS).map((l) => `<a href="${langHref(l)}" hreflang="${l}" lang="${l}" ${l === LANG ? 'aria-current="true"' : ""} title="${LANGS[l].label}">${LANGS[l].label}</a>`).join("")}</span>`;
    $("#header").insertAdjacentHTML("beforebegin", `<div class="dateline"><div class="wrap"><span class="dl-tag">${T.tagline}</span>
      <span class="dl-end"><span class="dl-social">${SOCIAL.slice(0, 4).map((x) => `<a href="${x.href}" ${ext}>${x.name}</a>`).join("")}</span>${langSwitch}</span></div></div>`);
    const input = $("#searchPanel input"), sug = $("#suggest");
    input.addEventListener("input", () => {
      const q = input.value.trim();
      if (q.length < 2) { sug.innerHTML = ""; return; }
      const hits = search(q).slice(0, 6);
      sug.innerHTML = hits.length
        ? hits.map((a) => `<a href="${url(a)}">${thumb(a)}<div><b dir="auto">${markWords(a.title, q)}</b>${meta(a)}</div></a>`).join("") + `<button class="all" type="button">${T.allResults} <span class="arr">${ICON.arrow}</span></button>`
        : `<p class="none">${T.noResultsFor} «${esc(q)}»</p>`;
      const all = sug.querySelector(".all"); if (all) all.onclick = () => input.form.submit();
    });
    if (!bound) addEventListener("keydown", (e) => {
      if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); $("#searchBtn").click(); }
      if (e.key === "Escape" && $("#searchPanel").classList.contains("open")) { $("#searchBtn").click(); }
    });
    updateSavedCount();
    $("#searchBtn").onclick = () => {
      const open = $("#searchPanel").classList.toggle("open");
      $("#searchBtn").setAttribute("aria-expanded", open);
      if (open) $("#searchPanel input").focus(); else $("#suggest").innerHTML = "";
    };
    $("#themeBtn").onclick = () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("theme", next);
      document.querySelector('meta[name="theme-color"]').content = next === "dark" ? "#1b1a18" : "#ffffff";
    };
    document.body.insertAdjacentHTML("afterbegin", `<a class="skip" href="${location.href.split("#")[0]}#main">${T.skip}</a>`);
    document.body.insertAdjacentHTML("beforeend", `<button class="to-top" aria-label="${T.toTop}">${ICON.up}</button>`);
    $(".to-top").onclick = () => scrollTo({ top: 0, behavior: "smooth" });
    let lastY = scrollY;
    if (!bound) addEventListener("scroll", () => {
      const y = scrollY, header = $("#header");
      header.classList.toggle("hide", y > lastY && y > 300 && !$("#searchPanel").classList.contains("open"));
      $(".to-top").classList.toggle("visible", y > 900);
      lastY = y;
    }, { passive: true });
    bound = true;

    $("#footer").innerHTML = `
      <div class="wrap cols">
        <div>${logo}<p>${T.about}</p></div>
        <div><h4>${T.sections}</h4>${CATS.slice(0, 5).map((c) => `<a href="s/${c.slug}.html">${c.name}</a>`).join("")}</div>
        <div><h4>${T.followUs}</h4>${SOCIAL.map((x) => `<a href="${x.href}" ${ext}>${x.name}</a>`).join("")}<a href="category.html?saved=1">${T.saved}</a><a href="${ROOT}${LANG === "ar" ? "" : LANG + "/"}feed.xml" type="application/rss+xml">RSS</a></div>
      </div>
      <div class="copy wrap"><span>© ${new Date().getFullYear()} ${brand}</span><span>${T.madeIn} <svg class="flag" viewBox="0 0 30 20" aria-label="${T.morocco}"><rect width="30" height="20" fill="#c1272d"/><path d="M15 5.5 17.65 13.64 10.72 8.61H19.28L12.35 13.64Z" fill="none" stroke="#006233" stroke-width="1.1" stroke-linejoin="round"/></svg></span></div>`;
    readersFooter();
  }

  /* ---------- pages ---------- */
  const soonCard = () => `<div class="soon"${RX_DIR}><span class="soon-ico">${ICON.news}</span><div><h3>${RX.soonTitle}</h3><p>${RX.soonText}</p>
      ${API ? `<form class="rx-sub" novalidate><label class="sr-only" for="soonEmail">${RX.email}</label>
        <input id="soonEmail" name="email" type="email" inputmode="email" autocomplete="email" placeholder="${RX.email}" required dir="ltr">${robotTrap}
        <button class="rx-btn">${RX.subscribe}</button><p class="rx-msg" role="status"></p><p class="rx-note">${RX.subNote}</p></form>` : ""}</div></div>`;
  // a link to the newsletter box: scroll there and put the cursor in it
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("[data-sub]"); if (!a || !$("#subEmail")) return;
    e.preventDefault(); $("#subEmail").scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => $("#subEmail").focus({ preventScroll: true }), 400);
  });
  function home() {
    chrome("home");
    const feat = sorted.filter((a) => a.featured);
    const lead = feat[0] || sorted[0];
    const used = new Set(lead ? [lead.id] : []);
    const take = (list, n) => { const out = []; list.forEach((a) => { if (out.length < n && !used.has(a.id)) { used.add(a.id); out.push(a); } }); return out; };

    const feed = take(sorted, 8);
    const s = SITE.social;
    const P = typeof PROMO !== "undefined" && PROMO.show ? { ...PROMO, ...(PROMO[LANG] || {}) } : null;
    const art = VIDEOS.filter((v) => v.image).slice(0, 3);
    const promo = P ? `
      <section class="promo" aria-label="${esc(P.eyebrow)}">
        <div class="promo-text">
          <span class="eyebrow">${ICON.youtube}${esc(P.eyebrow)}</span>
          <h2><b>${esc(P.title)}</b> ${P.title2 ? esc(P.title2) : ""}</h2>
          ${P.text ? `<p>${esc(P.text)}</p>` : ""}
          <a class="promo-cta" href="${esc(P.url)}" ${ext}>${ICON.youtube}${esc(P.button)}</a>
          <div class="promo-platforms">${SOCIAL.map((x) => `<a href="${x.href}" ${ext} aria-label="${x.name}">${ICON[x.k === "x" ? "xlogo" : x.k]}<span>${x.name}</span></a>`).join("")}</div>
        </div>
        <a class="promo-art" href="${esc(P.url)}" ${ext} tabindex="-1" aria-hidden="true">
          <span class="shape s1"></span><span class="shape s2"></span><span class="shape s3"></span><span class="shape s4"></span>
          ${art.map((v, i) => `<span class="frame f${i + 1}"><img src="${sized(v.image, i === 0 ? 900 : 500)}" alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>${i === 0 ? '<span class="promo-play"></span>' : ""}</span>`).join("")}
        </a>
      </section>` : "";
    const read = store.get("read");
    const stories = sorted.slice(0, 12);
    let html = `${promo}
      ${stories.length ? `<div class="stories" aria-label="${T.latestStories}">${stories.map((a) => `<a class="story ${read.includes(a.id) ? "seen" : ""}" href="${url(a)}" title="${esc(a.title)}"><span class="ring">${thumb(a)}</span><small>${catOf(a.cat).name}</small></a>`).join("")}</div>` : ""}
      ${lead ? `<a class="lead-story" href="${url(lead)}"${lead.fallback ? ' dir="rtl"' : ""}>
        ${thumb(lead, "", true)}
        <div><span class="kicker">${T.featured} · ${catOf(lead.cat).name}</span>
          <h1 class="t" dir="auto">${esc(lead.title)}</h1>
          <p class="excerpt" dir="auto">${esc(lead.summary)}</p>
          ${postMeta(lead)}</div>
      </a>` : ""}

      <div class="blog-layout block${feed.length < 4 ? " few" : ""}">
        <section class="feed">${feed.length ? `${head("news", T.latest, "category.html")}
          <div class="posts">${feed.map(postRow).join("")}</div>
          ${feed.length >= 8 ? `<a class="load-more" href="category.html">${T.allNews}</a>` : ""}` : ""}
          ${feed.length < 4 ? soonCard() : ""}</section>
        ${sidebar()}
      </div>

      <section class="today block" id="today" aria-label="${T.today}"></section>

      ${typeof SHOWS !== "undefined" && SHOWS.length ? `<section class="block">${head("video", T.ourShows, s.youtube)}
        <div class="shows">${SHOWS.map((sh) => { const sub = (sh[LANG] && sh[LANG].sub) || ""; return `<a class="show show-${sh.style}" href="${esc(sh.url)}" ${ext} aria-label="${esc(sh.title)}">
          <img src="${ROOT}${sh.image}" alt="" loading="lazy" width="900" height="900">
          <span class="show-lbl">${T.showLbl}</span>
          <span class="show-title" lang="ar" dir="rtl">${sh.lines.map((l) => `<span>${esc(l)}</span>`).join("")}</span>
          ${sub ? `<span class="show-sub">${esc(sub)}</span>` : ""}
          <span class="show-play" aria-hidden="true">${ICON.youtube}</span></a>`; }).join("")}
          <a class="show show-all" href="${esc(s.youtube)}" ${ext}>${ICON.youtube}<b>${T.allEpisodes}</b><span class="arr">${ICON.arrow}</span></a></div></section>` : ""}

      ${window.MPGames ? MPGames.cards(LANG) : ""}

      <section class="block">${head("grid", T.ourSections)}
        <div class="tiles">${CATS.map((c) => COVER_ART[c.slug]
          ? `<a class="tile cv cv-${c.slug}" href="s/${c.slug}.html"><span class="art" aria-hidden="true">${COVER_ART[c.slug]}</span><span class="lbl">${T.sectionLbl}</span><b>${c.name}</b></a>`
          : `<a class="tile cover" style="--bg:${(c.cover || c.color)[0]};--fg:${(c.cover || ["", "#fff"])[1]}" href="s/${c.slug}.html"><span class="g">${ICON[c.icon] || ICON.news}</span><b>${c.name}</b><small>${ARTS.filter((a) => a.cat === c.slug).length} ${T.articles}</small></a>`).join("")}</div></section>`;

    html += `<div class="follow"><div><h2>${T.followTitle}</h2><p>${T.followText(brand)}</p></div>
      <div class="links">${SOCIAL.slice(0, 4).map((x) => `<a href="${x.href}" ${ext}><span class="si">${ICON[x.k === "x" ? "xlogo" : x.k]}${x.name}</span><span class="arr">${ICON.arrow}</span></a>`).join("")}</div></div>`;

    $("#main").innerHTML = `<div class="wrap">${html}</div>`;
    morocToday();
    storyViewer(stories);
  }

  /* ---------- "Morocco today": prayer times, weather, exchange rates ---------- */
  function morocToday() {
    const box = $("#today"); if (!box || typeof CITIES === "undefined") return;
    const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    const cache = (k, maxMin, fn) => {
      try { const c = JSON.parse(localStorage.getItem(k)); if (c && Date.now() - c.t < maxMin * 60000) return Promise.resolve(c.v); } catch (e) {}
      return fn().then((v) => { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), v })); } catch (e) {} return v; });
    };
    const cname = (c) => c[{ ar: 1, en: 2, zgh: 3 }[LANG]];
    let city = localStorage.getItem("city") || "rabat";
    if (!CITIES.some((c) => c[0] === city)) city = "rabat";
    box.innerHTML = `<div class="block-head"><h2>${ICON.pin}${T.today}</h2>
        <label class="city-sel"><span class="vh">${T.city}</span><select id="citySel">${CITIES.map((c) => `<option value="${c[0]}" ${c[0] === city ? "selected" : ""}>${esc(cname(c))}</option>`).join("")}</select></label></div>
      <div class="today-grid"><div class="tcard" id="tPrayer"></div><div class="tcard" id="tWeather"></div><div class="tcard" id="tFx"></div></div>
      <p class="tsrc">${T.sources}: <a href="https://aladhan.com" ${ext}>Aladhan</a> · <a href="https://open-meteo.com" ${ext}>Open-Meteo</a> · <a href="https://www.exchangerate-api.com" ${ext}>ExchangeRate-API</a></p>`;
    const fail = (id, icon, title) => { $("#" + id).classList.remove("loading"); $("#" + id).innerHTML = `<h3>${ICON[icon]}${title}</h3><p class="tfail">${T.unavailable}</p>`; };
    const hm = (s) => { const [h, m] = String(s).slice(0, 5).split(":").map(Number); return h * 60 + m; };
    const P = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

    function prayer(t) {
      const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
      let i = P.findIndex((k) => k !== "Sunrise" && hm(t[k]) > nowM); const tomorrow = i < 0; if (tomorrow) i = 0;
      const left = hm(t[P[i]]) - nowM + (tomorrow ? 1440 : 0);
      const el = $("#tPrayer"); el.classList.remove("loading");
      el.innerHTML = `<h3>${ICON.moonStar}${T.prayer}</h3>
        <div class="tnext"><span>${T.nextPrayer}</span><b>${T.prayers[i]}</b><strong>${t[P[i]].slice(0, 5)}</strong><small>${T.left(Math.floor(left / 60), left % 60)}</small></div>
        <ul class="ptimes">${P.map((k, j) => `<li class="${j === i ? "on" : ""} ${k === "Sunrise" ? "sun" : ""}"><span>${T.prayers[j]}</span><b>${t[k].slice(0, 5)}</b></li>`).join("")}</ul>`;
    }
    const wxOf = (c) => c === 0 ? 0 : c <= 2 ? 1 : c === 3 ? 2 : c <= 48 ? 3 : (c <= 67 || (c >= 80 && c <= 82)) ? 4 : (c <= 77 || c === 85 || c === 86) ? 5 : 6;
    const WXI = ["sun", "cloudSun", "cloud", "fog", "rain", "snow", "storm"];
    function weather(w) {
      const el = $("#tWeather"); el.classList.remove("loading");
      const k = wxOf(w.current.weather_code), d = w.daily;
      const day = (iso) => new Date(iso + "T12:00").toLocaleDateString(LANGS[LANG].locale, { weekday: "short" });
      el.innerHTML = `<h3>${ICON.cloudSun}${T.weather}</h3>
        <div class="wnow"><span class="wico">${ICON[WXI[k]]}</span><strong>${Math.round(w.current.temperature_2m)}°</strong><span>${T.wx[k] || ""}<small>${Math.round(d.temperature_2m_max[0])}° / ${Math.round(d.temperature_2m_min[0])}°</small></span></div>
        <ul class="wdays">${d.time.slice(1, 4).map((iso, j) => `<li><span>${day(iso)}</span>${ICON[WXI[wxOf(d.weather_code[j + 1])]]}<b>${Math.round(d.temperature_2m_max[j + 1])}°</b><small>${Math.round(d.temperature_2m_min[j + 1])}°</small></li>`).join("")}</ul>`;
    }
    function rates(r) {
      const el = $("#tFx"); el.classList.remove("loading");
      el.innerHTML = `<h3>${ICON.coins}${T.fx}</h3><ul class="fx">${["EUR", "USD", "GBP", "SAR"].filter((c) => r[c]).map((c) =>
        `<li><span><b dir="ltr">1 ${c}</b><small>${T.currencies[c]}</small></span><strong>${(1 / r[c]).toFixed(2)} <small>${T.mad}</small></strong></li>`).join("")}</ul>`;
    }
    function load() {
      const c = CITIES.find((x) => x[0] === city), d = new Date();
      const ds = `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
      $("#tPrayer").classList.add("loading"); $("#tWeather").classList.add("loading");
      cache(`pt-${city}-${ds}`, 720, () => get(`https://api.aladhan.com/v1/timings/${ds}?latitude=${c[4]}&longitude=${c[5]}&method=21`).then((j) => j.data.timings))
        .then(prayer).catch(() => fail("tPrayer", "moonStar", T.prayer));
      cache(`wx-${city}`, 30, () => get(`https://api.open-meteo.com/v1/forecast?latitude=${c[4]}&longitude=${c[5]}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Africa%2FCasablanca&forecast_days=4`))
        .then(weather).catch(() => fail("tWeather", "cloudSun", T.weather));
    }
    $("#tFx").classList.add("loading");
    cache("fx-mad", 360, () => get("https://open.er-api.com/v6/latest/MAD").then((j) => { if (j.result !== "success") throw new Error("fx"); return j.rates; }))
      .then(rates).catch(() => fail("tFx", "coins", T.fx));
    $("#citySel").onchange = (e) => { city = e.target.value; try { localStorage.setItem("city", city); } catch (er) {} load(); };
    load();
  }

  /* ---------- full-screen stories: tap a circle, posts play one after another ---------- */
  function storyViewer(list) {
    const DUR = 6000, rtl = LANGS[LANG].dir === "rtl";
    let i = 0, t0 = 0, spent = 0, paused = false, raf = 0, box = null;
    const close = () => { cancelAnimationFrame(raf); box && box.remove(); box = null; document.body.classList.remove("sv-open"); removeEventListener("keydown", key); };
    const key = (e) => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") go(rtl ? -1 : 1); else if (e.key === "ArrowLeft") go(rtl ? 1 : -1); };
    function show() {
      const a = list[i];
      markRead(a.id);
      document.querySelectorAll(".story")[i] && document.querySelectorAll(".story")[i].classList.add("seen");
      box.querySelector(".sv-media").innerHTML = thumb(a, "", true);
      box.querySelector(".sv-text").innerHTML = `<span class="kicker">${a.opinion ? T.opinion : catOf(a.cat).name}</span>
        <h2 dir="auto">${esc(a.title)}</h2>${a.summary ? `<p dir="auto">${esc(a.summary)}</p>` : ""}${postMeta(a)}
        <a class="sv-read" href="${url(a)}">${T.readPost} <span class="arr">${ICON.arrow}</span></a>`;
      box.querySelectorAll(".sv-bars i").forEach((b, j) => { b.style.width = j < i ? "100%" : "0%"; });
      spent = 0; t0 = performance.now();
    }
    function go(d) { const n = i + d; if (n < 0) { spent = 0; t0 = performance.now(); return; } if (n >= list.length) return close(); i = n; show(); }
    function tick(now) {
      if (!box) return;
      const done = paused ? spent : spent + (now - t0);
      const bar = box.querySelectorAll(".sv-bars i")[i];
      if (bar) bar.style.width = Math.min(100, done / DUR * 100) + "%";
      if (done >= DUR) go(1);
      raf = requestAnimationFrame(tick);
    }
    function open(start) {
      i = start;
      box = document.createElement("div");
      box.className = "sv"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", T.latestStories);
      box.innerHTML = `<div class="sv-card"><div class="sv-media"></div><div class="sv-shade"></div>
        <div class="sv-bars">${list.map(() => "<span><i></i></span>").join("")}</div>
        <button class="sv-close" aria-label="${T.close}">&times;</button>
        <button class="sv-tap prev" aria-label="${T.prev}"></button><button class="sv-tap next" aria-label="${T.nextStory}"></button>
        <div class="sv-text"></div></div>`;
      document.body.appendChild(box); document.body.classList.add("sv-open");
      box.querySelector(".sv-close").onclick = close;
      box.onclick = (e) => { if (e.target === box) close(); };
      box.querySelector(".sv-tap.prev").onclick = () => go(-1);
      box.querySelector(".sv-tap.next").onclick = () => go(1);
      const card = box.querySelector(".sv-card");
      card.addEventListener("pointerdown", (e) => { if (e.target.closest("a, .sv-close")) return; paused = true; spent += performance.now() - t0; });
      const resume = () => { if (paused) { paused = false; t0 = performance.now(); } };
      card.addEventListener("pointerup", resume); card.addEventListener("pointercancel", resume); card.addEventListener("pointerleave", resume);
      let y0 = null;
      card.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
      card.addEventListener("touchend", (e) => { if (y0 != null && e.changedTouches[0].clientY - y0 > 90) close(); y0 = null; });
      addEventListener("keydown", key);
      show(); box.querySelector(".sv-close").focus();
      raf = requestAnimationFrame(tick);
    }
    document.querySelectorAll(".story").forEach((el, j) => el.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); open(j);
    }));
  }

  function category() {
    const q = (params.get("q") || "").trim();
    const c = CATS.find((x) => x.slug === (params.get("c") || document.body.dataset.cat));   // s/<slug>.html pages carry their section
    chrome(params.get("saved") ? "saved" : params.get("opinion") ? "opinion" : c ? c.slug : "");
    let list, title, au = params.get("author");
    const saved = params.get("saved");
    if (saved) {
      const ids = store.get("saved");
      list = ids.map((id) => ARTS.find((a) => a.id === id)).filter(Boolean); title = T.saved;
    }
    else if (au) { list = sorted.filter((a) => (a.authorKey || a.author) === au || a.author === au); title = `${T.allBy} ${esc(list[0] ? list[0].author : au)}`; }
    else if (params.get("tag")) { const tg = params.get("tag"); list = sorted.filter((a) => (a.tags || []).includes(tg)); title = `#${esc(tg)}`; }
    else if (params.get("opinion")) { list = sorted.filter((a) => a.opinion); title = T.opinion; }
    else if (q) { list = search(q); title = `${T.searchResults}: «${esc(q)}»`; }
    else if (c) { list = sorted.filter((a) => a.cat === c.slug); title = c.name; }
    else { list = sorted; title = T.allNews; }
    document.title = `${title.replace(/<[^>]+>/g, "")} | ${brand}`;
    $("#main").innerHTML = `<div class="wrap">
      ${c && !q ? `<header class="cat-hero" style="--c1:${c.color[0]};--c2:${c.color[1]}"><span class="g">${ICON[c.icon] || ICON.news}</span>
        <div><h1>${c.name}</h1><p>${list.length} ${T.articles}${list[0] ? ` · ${T.lastUpdate} ${ago(list[0].date)}` : ""}</p></div>
        <nav class="cat-switch">${CATS.filter((x) => x.slug !== c.slug).map((x) => `<a href="s/${x.slug}.html">${x.name}</a>`).join("")}</nav></header>`
      : au && list[0] ? `<header class="author-hero"><span class="avatar">${esc(initials(list[0].author))}</span>
        <div><small>${T.author}</small><h1>${esc(list[0].author)}</h1><p>${list[0].role ? `${esc(list[0].role)} · ` : ""}${list.length} ${T.articles}</p></div></header>`
      : `<div class="page-title"><h1>${title}</h1><p>${list.length} ${T.articles}</p></div>`}
      <section class="block">${list.length ? `<div class="blog-layout"><div class="feed"><div class="posts" id="catGrid"></div><button class="load-more" id="moreBtn">${T.showMore}</button></div>${sidebar()}</div>` : `<div class="empty">${params.get("saved") ? `${ICON.bookmark}<h3>${T.noSaved}</h3><p>${T.noSavedHint}</p>` : q || params.get("tag") ? `${ICON.search}<h3>${T.noResults}</h3><p>${T.noResultsHint}</p>`
          : `${ICON.news}<h3${RX_DIR}>${RX.emptyCat}</h3><p${RX_DIR}>${RX.emptyCatHint}</p>${API ? `<a class="rx-btn" href="#subForm" data-sub>${RX.soonBtn}</a> ` : ""}`}<a class="load-more" href="index.html">${T.backHome}</a></div>`}</section></div>`;
    const PAGE = 8; let shown = 0;
    const more = () => {
      $("#catGrid").insertAdjacentHTML("beforeend", list.slice(shown, shown + PAGE).map(postRow).join(""));
      if (q) document.querySelectorAll("#catGrid h3.t:not([data-m])").forEach((h) => { h.innerHTML = markWords(h.textContent, q); h.dataset.m = "1"; });
      shown += PAGE;
      $("#moreBtn").hidden = shown >= list.length;
    };
    if (list.length) { $("#moreBtn").onclick = more; more(); }
  }

  function article() {
    const want = document.body.dataset.id || params.get("id");
    const a = ARTS.find((x) => String(x.id) === want) || (!want && sorted[0]);
    if (!a) return notfound();   // a deleted or unknown post
    const c = catOf(a.cat);
    chrome(c.slug);
    document.title = `${a.title} | ${brand}`;
    const share = encodeURIComponent(location.href), t = encodeURIComponent(a.title);
    const byWriter = sorted.filter((x) => x.authorKey === a.authorKey && x.id !== a.id).slice(0, 3);
    const related = sorted.filter((x) => x.cat === a.cat && x.id !== a.id && !byWriter.includes(x)).slice(0, 3);
    const idx = sorted.indexOf(a), next = sorted[idx + 1] || sorted[0] !== a && sorted[0];
    const more = related.length < 3 ? sorted.filter((x) => x.id !== a.id && !related.includes(x)).slice(0, 3 - related.length) : [];
    $("#main").innerHTML = `<div class="wrap">
      <article>
        <div class="reader">
          ${a.opinion ? `<a class="op-kicker" href="category.html?opinion=1">${T.opinion}</a>` : ""}
          ${a.fallback && T.onlyIn ? `<p class="only-in">${T.onlyIn}</p>` : ""}
          ${a.autoTr && T.autoTr ? `<p class="only-in">${T.autoTr}</p>` : ""}
          <h1 dir="auto">${esc(a.title)}</h1>
          <p class="dek" dir="auto">${esc(a.summary)}</p>
          <div class="byline"><div class="who"><span class="avatar">${esc(initials(a.author))}</span>
            <span class="who-text"><a class="name" href="${authorUrl(a)}">${esc(a.author)}</a>
            <span class="meta">${T.in} <a href="s/${c.slug}.html"><b>${c.name}</b></a> ${T.from} <b>${brand}</b><span class="sep"></span>${fmt(a.date)}<span class="sep"></span><span class="read-time">${readTime(a)} ${T.minRead}</span></span></span></div>
            <div class="share"><button class="native" id="nativeShare">${T.share}</button>
              <a target="_blank" rel="noopener" aria-label="${T.shareOn} Facebook" title="Facebook" href="https://www.facebook.com/sharer/sharer.php?u=${share}">${ICON.facebook}</a>
              <a target="_blank" rel="noopener" aria-label="${T.shareOn} X" title="X" href="https://twitter.com/intent/tweet?url=${share}&text=${t}">${ICON.xlogo}</a>
              <a target="_blank" rel="noopener" aria-label="${T.shareOn} ${T.whatsapp}" title="${T.whatsapp}" href="https://wa.me/?text=${t}%20${share}">${ICON.whatsapp}</a>
              <button id="copyBtn" aria-label="${T.copyLink}" title="${T.copyLink}">${ICON.link}</button></div></div>
        </div>
        <figure class="reader-cover">${thumb(a, "", true)}${a.credit ? (a.credit.url ? `<figcaption>${T.photo}: <a href="${esc(a.credit.url)}?utm_source=moroccan_propaganda&utm_medium=referral" target="_blank" rel="noopener">${esc(a.credit.name)}</a> / <a href="https://unsplash.com/?utm_source=moroccan_propaganda&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a></figcaption>` : `<figcaption>${T.photo}: ${esc(a.credit.name)}</figcaption>`) : ""}</figure>
        <div class="reader">
          <div class="read-tools">
            <div class="rt-start"><button class="chip" id="saveBtn" aria-pressed="${isSaved(a.id)}">${ICON.bookmark}<span>${isSaved(a.id) ? T.savedOne : T.save}</span></button>
            <button class="chip listen" id="listenBtn" hidden aria-pressed="false">${ICON.headphones}<span>${T.listen}</span></button></div>
            <div class="fs" role="group" aria-label="${T.fontSize}"><button class="chip" data-fs="-1" aria-label="${T.smaller}">${T.aMinus}</button><button class="chip" data-fs="1" aria-label="${T.bigger}">${T.aPlus}</button></div>
          </div>
          <div class="body" data-src="${esc(brand)} — ${esc(location.href)}">${a.body.map(para).join("")}</div>
          <div class="author-box"><span class="avatar">${esc(initials(a.author))}</span><div><small class="ab-lbl">${T.author}</small><b>${esc(a.author)}</b>${a.role ? `<small>${esc(a.role)}</small>` : ""}${a.bio ? `<p class="ab-bio" dir="auto">${esc(a.bio)}</p>` : ""}
            ${a.opinion ? `<p>${T.disclaimer(brand)}</p>` : ""}<a class="ab-all" href="${authorUrl(a)}">${T.allBy} ${esc(a.author)} <span class="arr">${ICON.arrow}</span></a></div></div>
          ${(a.tags || []).length ? `<div class="tags"><span>${ICON.tag}${T.tags}</span>${a.tags.map((t) => `<a href="${tagUrl(t)}" dir="auto">${esc(term(t))}</a>`).join("")}</div>` : ""}
          ${API ? `<section class="rx-comments" id="comments" aria-labelledby="cmTitle"${RX_DIR}><h2 id="cmTitle">${RX.comments} <span class="rx-n"></span></h2>
            <div class="rx-list" aria-live="polite"></div>
            <form class="rx-form" id="cmForm" novalidate>
              <label>${RX.yourName}<input name="name" required maxlength="60" autocomplete="name"></label>
              <label>${RX.yourComment}<textarea name="body" required maxlength="2000" rows="4"></textarea></label>${robotTrap}
              <div class="rx-row"><button class="rx-btn">${RX.send}</button><small>${RX.commentRules}</small></div>
              <p class="rx-msg" role="status"></p></form></section>` : ""}
          ${next ? `<a class="next-article" href="${url(next)}"><span>${T.next}</span><b dir="auto">${esc(next.title)}</b>${meta(next)}</a>` : ""}
        </div>
      </article>
      ${byWriter.length ? `<section class="block more-by">${head("lines", T.moreBy(esc(a.author)), authorUrl(a))}
        <div class="posts">${byWriter.map(postRow).join("")}</div></section>` : ""}
      ${related.length + more.length ? `<section class="block" style="border-top:1px solid var(--line)">${head("news", T.readAlso, `s/${c.slug}.html`)}
        <div class="grid-3">${related.concat(more).map(card).join("")}</div></section>` : ""}</div>`;
    if (navigator.share) {
      document.body.classList.add("can-share");
      $("#nativeShare").onclick = () => navigator.share({ title: a.title, text: a.summary, url: location.href }).catch(() => {});
    }
    $("#copyBtn").onclick = () => { navigator.clipboard.writeText(location.href); $("#copyBtn").innerHTML = ICON.check; setTimeout(() => $("#copyBtn").innerHTML = ICON.link, 2000); };
    markRead(a.id);
    if (API) comments(a);
    try {   // one read for the "most read" list and the writers' statistics (once per visit)
      const k = "seen-" + a.id;
      if (API && navigator.sendBeacon && !sessionStorage.getItem(k)) {
        navigator.sendBeacon(API + "/api/view", new Blob([JSON.stringify({ id: String(a.id) })], { type: "text/plain" }));
        sessionStorage.setItem(k, "1");
      }
    } catch (e) {}
    listen(a);
    $("#saveBtn").onclick = () => {
      const on = toggleSave(a.id);
      $("#saveBtn").setAttribute("aria-pressed", on);
      $("#saveBtn span").textContent = on ? T.savedOne : T.save;
    };
    const applyFs = (v) => { $(".reader .body").style.fontSize = v + "px"; localStorage.setItem("fs", v); };
    const base = () => parseFloat(getComputedStyle($(".reader .body")).fontSize);
    if (localStorage.getItem("fs")) applyFs(+localStorage.getItem("fs"));
    document.querySelectorAll("[data-fs]").forEach((b) => b.onclick = () => applyFs(Math.min(26, Math.max(15, base() + 2 * b.dataset.fs))));
    document.body.insertAdjacentHTML("afterbegin", '<div class="progress" aria-hidden="true"></div>');
    const body = $(".reader .body"), bar = $(".progress");
    const prog = () => {
      const r = body.getBoundingClientRect();
      const pct = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight * 0.4)));
      bar.style.width = (pct * 100) + "%";
    };
    addEventListener("scroll", prog, { passive: true }); prog();
  }

  /* ---------- listen: Arabic posts play a reading made with a Moroccan voice (audio/<id>.mp3, made by tools/audio.mjs);
     English posts, and Arabic ones not read yet, use the device's own voice ---------- */
  function listen(a) {
    const btn = $("#listenBtn");
    if (!btn) return;
    const code = a.fallback || LANG === "ar" || LANG === "zgh" ? "ar" : "en";   // Amazigh has no voice yet: its posts are in Arabic
    if (code !== "ar") return listenDevice(a, code);
    fetch(ROOT + "audio/index.json", { cache: "no-cache" }).then((r) => r.ok ? r.json() : {}).catch(() => ({}))
      .then((idx) => idx[a.id] ? listenRecorded(a, idx[a.id]) : listenDevice(a, code));
  }
  function listenRecorded(a, hash) {
    const btn = $("#listenBtn"), audio = new Audio();
    audio.preload = "none"; audio.src = `${ROOT}audio/${a.id}.mp3?v=${hash}`;
    const set = () => {
      const on = !audio.paused;
      btn.setAttribute("aria-pressed", String(on));
      btn.innerHTML = `${on ? ICON.pause : ICON.headphones}<span>${on ? T.pauseListen : audio.currentTime > 0 && !audio.ended ? T.resumeListen : T.listen}</span>`;
    };
    btn.hidden = false;
    btn.onclick = () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); };
    ["play", "pause", "ended"].forEach((ev) => audio.addEventListener(ev, set));
    audio.addEventListener("ended", () => { audio.currentTime = 0; set(); });
    addEventListener("pagehide", () => audio.pause());
  }
  function listenDevice(a, code) {
    const btn = $("#listenBtn"), synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return;
    let voice = null;
    const pick = () => {
      const vs = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(code));
      voice = vs.find((v) => /ar-MA/i.test(v.lang)) || vs.find((v) => v.localService) || vs[0] || null;
      btn.hidden = !voice;
    };
    pick(); synth.addEventListener && synth.addEventListener("voiceschanged", pick);
    // paragraphs to read: title, summary, then the text; long ones are cut at sentence ends (some phones stop after ~15 s)
    const paras = [...document.querySelectorAll(".reader .body > *")];
    const parts = [];
    const push = (text, el) => {
      const clean = text.replace(/\s+/g, " ").trim(); if (!clean) return;
      const bits = clean.match(/[^.!?؟…]+[.!?؟…]*\s*/g) || [clean];
      let cur = "";
      bits.forEach((b) => { if ((cur + b).length > 220 && cur) { parts.push({ text: cur, el }); cur = ""; } cur += b; });
      if (cur) parts.push({ text: cur, el });
    };
    push(a.title, document.querySelector(".reader h1"));
    push(a.summary || "", document.querySelector(".reader .dek"));
    paras.forEach((el) => push(el.textContent, el));
    let i = 0, on = false;
    const mark = (el) => { document.querySelectorAll(".speaking").forEach((x) => x.classList.remove("speaking")); if (el) el.classList.add("speaking"); };
    const set = (state) => {
      on = state === "play";
      btn.setAttribute("aria-pressed", String(on));
      btn.innerHTML = `${on ? ICON.pause : ICON.headphones}<span>${on ? T.pauseListen : i > 0 && i < parts.length ? T.resumeListen : T.listen}</span>`;
    };
    function next() {
      if (!on) return;
      if (i >= parts.length) { i = 0; mark(null); set("stop"); return; }
      const p = parts[i], u = new SpeechSynthesisUtterance(p.text);
      u.voice = voice; u.lang = voice ? voice.lang : code; u.rate = 1;
      u.onend = () => { if (on) { i++; next(); } };
      u.onerror = () => { if (on) { i++; next(); } };
      mark(p.el); synth.speak(u);
    }
    btn.onclick = () => {
      if (on) { set("pause"); synth.cancel(); return; }   // cancel + restart the part: pause() is unreliable on Android
      set("play"); synth.cancel(); next();
    };
    addEventListener("pagehide", () => synth.cancel());
  }

  function comments(a) {
    const list = $(".rx-list"), form = $("#cmForm"), opened = Date.now();
    const draw = (items) => {
      $(".rx-n").textContent = items.length ? `(${items.length.toLocaleString(LANGS[LANG].locale + "-u-nu-latn")})` : "";
      list.innerHTML = items.length ? items.map((c) => `<article class="rx-c"><div class="rx-who"><span class="avatar">${esc(initials(c.name))}</span><b dir="auto">${esc(c.name)}</b><time>${fmt(c.created_at)}</time></div>
        <p dir="auto">${esc(c.body)}</p>${c.reply ? `<div class="rx-reply"><small>${RX.reply} · ${esc(a.author)}</small><p dir="auto">${esc(c.reply)}</p></div>` : ""}</article>`).join("")
        : `<p class="rx-empty">${RX.noComments}</p>`;
    };
    fetch(API + "/api/comments?post=" + encodeURIComponent(a.id)).then((r) => r.json()).then((d) => d.ok && draw(d.comments)).catch(() => {});
    try { form.name.value = localStorage.getItem("rx-name") || ""; } catch (e) {}
    form.onsubmit = (e) => {
      e.preventDefault();
      const msg = form.querySelector(".rx-msg"), btn = form.querySelector("button");
      if (!form.name.value.trim() || !form.body.value.trim()) { msg.textContent = RX.errors.missing; msg.className = "rx-msg bad"; return; }
      btn.disabled = true; btn.textContent = RX.sending; msg.textContent = "";
      sendForm("/api/comments", { post: String(a.id), name: form.name.value, body: form.body.value, website: form.website.value, opened })
        .then(() => { try { localStorage.setItem("rx-name", form.name.value.trim()); } catch (e) {} form.body.value = ""; msg.textContent = RX.commentSent; msg.className = "rx-msg ok"; })
        .catch((er) => { msg.textContent = formError(er); msg.className = "rx-msg bad"; })
        .finally(() => { btn.disabled = false; btn.textContent = RX.send; });
    };
  }

  /* newsletter and contact, in the footer of every page */
  function readersFooter() {
    if (!API) return;
    $("#footer").insertAdjacentHTML("afterbegin", `<div class="wrap rx-band"${RX_DIR}>
        <div class="rx-band-text"><h4>${RX.newsTitle}</h4><p>${RX.newsText}</p></div>
        <form class="rx-sub" id="subForm" novalidate><label class="sr-only" for="subEmail">${RX.email}</label>
          <input id="subEmail" name="email" type="email" inputmode="email" autocomplete="email" placeholder="${RX.email}" required dir="ltr">${robotTrap}
          <button class="rx-btn">${RX.subscribe}</button><p class="rx-msg" role="status"></p><p class="rx-note">${RX.subNote}</p></form>
        <button class="rx-btn ghost" id="contactBtn" type="button">${RX.contact}</button></div>
      <dialog class="rx-dialog" id="contactDlg" aria-labelledby="ctTitle"${RX_DIR}><form class="rx-form" id="ctForm" novalidate>
        <div class="rx-dlg-head"><h2 id="ctTitle">${RX.contactTitle}</h2><button type="button" class="rx-x" id="ctClose" aria-label="${RX.close}">×</button></div><p>${RX.contactText}</p>
        <label>${RX.yourName}<input name="name" required maxlength="80" autocomplete="name"></label>
        <label>${RX.emailOpt}<input name="email" type="email" inputmode="email" autocomplete="email" maxlength="200" dir="ltr"></label>
        <label>${RX.message}<textarea name="body" required maxlength="4000" rows="5"></textarea></label>${robotTrap}
        <div class="rx-row"><button class="rx-btn">${RX.send}</button></div><p class="rx-msg" role="status"></p></form></dialog>`);
    const subOpened = Date.now();
    if (!readersFooter.on) readersFooter.on = document.addEventListener("submit", (e) => {
      const sub = e.target.closest && e.target.closest("form.rx-sub"); if (!sub) return;
      e.preventDefault();
      const msg = sub.querySelector(".rx-msg"), btn = sub.querySelector("button");
      btn.disabled = true; msg.textContent = "";
      sendForm("/api/subscribe", { email: sub.email.value, lang: LANG, website: sub.website.value, opened: subOpened })
        .then((d) => { sub.email.value = ""; msg.textContent = d.confirm ? RX.subDone : RX.subSaved; msg.className = "rx-msg ok"; })
        .catch((er) => { msg.textContent = formError(er); msg.className = "rx-msg bad"; })
        .finally(() => { btn.disabled = false; });
    }) || true;   // added once, even if the page is redrawn
    const dlg = $("#contactDlg"), ct = $("#ctForm");
    let ctOpened = 0;
    $("#contactBtn").onclick = () => {
      ctOpened = Date.now();
      try { if (!ct.name.value) ct.name.value = localStorage.getItem("rx-name") || ""; } catch (e) {}
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      (ct.name.value ? ct.body : ct.name).focus();
    };
    $("#ctClose").onclick = () => dlg.close ? dlg.close() : dlg.removeAttribute("open");
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    ct.onsubmit = (e) => {
      e.preventDefault();
      const msg = ct.querySelector(".rx-msg"), btn = ct.querySelector(".rx-row button");
      if (!ct.name.value.trim() || ct.body.value.trim().length < 5) { msg.textContent = RX.errors.missing; msg.className = "rx-msg bad"; return; }
      btn.disabled = true; btn.textContent = RX.sending; msg.textContent = "";
      sendForm("/api/contact", { name: ct.name.value, email: ct.email.value, body: ct.body.value, website: ct.website.value, opened: ctOpened })
        .then(() => { ct.body.value = ""; msg.textContent = RX.msgSent; msg.className = "rx-msg ok"; })
        .catch((er) => { msg.textContent = formError(er); msg.className = "rx-msg bad"; })
        .finally(() => { btn.disabled = false; btn.textContent = RX.send; });
    };
  }

  function notfound() {
    chrome("");
    document.title = `${T.notFound} | ${brand}`;
    $("#main").innerHTML = `<div class="wrap"><div class="empty nf"><b class="code">404</b><h3>${T.notFoundTitle}</h3><p>${T.notFoundText}</p>
      ${sorted.length ? `<div class="grid-3" style="text-align:right;margin-top:26px">${sorted.slice(0, 3).map(card).join("")}</div>` : ""}
      <a class="load-more" href="index.html">${T.backHome}</a></div></div>`;
  }

  function games() {
    chrome("games");
    const toast = (msg) => {
      let t = $(".g-toast"); if (!t) { document.body.insertAdjacentHTML("beforeend", '<div class="g-toast" role="status" aria-live="polite"></div>'); t = $(".g-toast"); }
      t.textContent = msg; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 1800);
    };
    if (window.MPGames) MPGames.mount($("#main"), { lang: LANG, toast, brand });
  }

  ({ home, category, article, notfound, games })[document.body.dataset.page]();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register(ROOT + "sw.js").catch(() => {});
  }
})();
