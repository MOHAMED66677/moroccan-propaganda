/* Renders every page from the data in data.js */
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const catOf = (slug) => CATEGORIES.find((c) => c.slug === slug) || CATEGORIES[0];
  const params = new URLSearchParams(location.search);
  const sorted = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
  const brand = `${SITE.name} ${SITE.name2}`;
  const SOCIAL = [["facebook", "فيسبوك"], ["instagram", "إنستغرام"], ["tiktok", "تيك توك"], ["youtube", "يوتيوب"], ["x", "X"]]
    .filter(([k]) => SITE.social[k] && SITE.social[k] !== "#")
    .map(([k, name]) => ({ k, name, href: SITE.social[k] }));
  const ext = 'target="_blank" rel="noopener"';

  const ICON = {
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
    bookmark: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    lines: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4v16M10 4v16M14 4v16M18 7v13"/></svg>'
  };

  /* ---------- helpers ---------- */
  function ago(d) {
    const diff = (Date.now() - new Date(d.replace(" ", "T")).getTime()) / 60000;
    if (diff < 0 || isNaN(diff)) return fmt(d);
    if (diff < 60) return `منذ ${Math.max(1, Math.round(diff))} دقيقة`;
    if (diff < 1440) return `منذ ${Math.round(diff / 60)} ساعة`;
    if (diff < 4320) return `منذ ${Math.round(diff / 1440)} يوم`;
    return fmt(d);
  }
  const fmt = (d) => new Date(d.replace(" ", "T")).toLocaleDateString("ar-MA", { day: "numeric", month: "long", year: "numeric" });
  const url = (a) => `n/${a.id}.html`;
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
  const hay = (a) => [a.title, a.summary, catOf(a.cat).name, ...(a.tags || []), a.opinion ? "رأي" : ""].join(" ");
  const isNew = (a) => { if (!a.date) return false; const m = (Date.now() - new Date(a.date.replace(" ", "T")).getTime()) / 60000; return m >= 0 && m < 180; };
  function trendingTags() {
    const n = {};
    sorted.slice(0, 40).forEach((a) => (a.tags || []).forEach((t) => { n[t] = (n[t] || 0) + 1 + a.views / 20000; }));
    return Object.entries(n).sort((x, y) => y[1] - x[1]).map((x) => x[0]);
  }
  const readTime = (a) => Math.max(1, Math.round(a.body.join(" ").split(/\s+/).length / 180));

  // Unsplash photos are resized by Unsplash itself, so phones download small files.
  const isRemote = (src) => /^https:\/\/images\.unsplash\.com\//.test(src);
  const sized = (src, w) => isRemote(src) ? `${src}?auto=format&fit=crop&w=${w}&q=72` : src;
  function img(a, eager) {
    if (!isRemote(a.image)) return `<img src="${esc(a.image)}" alt="${esc(a.title || "")}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
    const set = [400, 700, 1000, 1400].map((w) => `${sized(a.image, w)} ${w}w`).join(", ");
    return `<img src="${sized(a.image, 700)}" srcset="${set}" sizes="(max-width: 760px) 100vw, 50vw" alt="${esc(a.title || "")}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }
  function thumb(a, cls = "", eager = false) {
    const c = catOf(a.cat);
    const inner = a.image ? img(a, eager) : `<span class="ph"><b>${c.name}</b></span>`;
    return `<div class="thumb ${cls}" style="--c1:${c.color[0]};--c2:${c.color[1]}">${inner}${isNew(a) ? '<span class="badge-new">جديد</span>' : ""}</div>`;
  }
  const meta = (a) => `<div class="meta">في <b>${catOf(a.cat).name}</b><span class="sep"></span><span>${ago(a.date)}</span></div>`;
  const byline = (a) => `<div class="byline"><span class="avatar">${esc(initials(a.author))}</span><span class="name">${esc(a.author)}</span></div>`;
  const card = (a) => `<a href="${url(a)}">${thumb(a)}${a.opinion ? '<span class="op-kicker">رأي</span>' : ""}<h3 class="t">${esc(a.title)}</h3>${meta(a)}</a>`;
  const pair = (a) => `<a class="pair" href="${url(a)}"><div><h4 class="t">${esc(a.title)}</h4><p class="excerpt">${esc(a.summary)}</p>${meta(a)}</div>${thumb(a)}</a>`;
  const head = (icon, title, more) => `<div class="block-head"><h2>${ICON[icon]}${title}</h2>${more ? `<a class="more" href="${more}">المزيد</a>` : ""}</div>`;

  /* ---------- shared chrome ---------- */
  function chrome(active) {
    const s = SITE.social;
    const links = [`<a class="${active === "home" ? "active" : ""}" href="index.html">الرئيسية</a>`]
      .concat(CATEGORIES.map((c) => `<a class="${active === c.slug ? "active" : ""}" href="category.html?c=${c.slug}">${c.name}</a>`))
      .concat(ARTICLES.some((a) => a.opinion) ? [`<a class="${active === "opinion" ? "active" : ""}" href="category.html?opinion=1">رأي</a>`] : [])
      .join("");
    const mobileLinks = links + `<a class="${active === "saved" ? "active" : ""}" href="category.html?saved=1">محفوظاتي <span class="saved-count" hidden></span></a>`;
    const logo = `<a class="logo" href="index.html" aria-label="${brand}"><img src="images/logo-badge.png" alt=""><span class="word">${SITE.name}<br>${SITE.name2}</span></a>`;

    $("#header").className = "site-header";
    $("#header").innerHTML = `
      <div class="wrap">${logo}
        <nav class="menu">${links}</nav>
        <div class="tools">
          <button class="icon-btn" id="searchBtn" aria-label="بحث" aria-expanded="false">${ICON.search}</button>
          <button class="icon-btn" id="themeBtn" aria-label="الوضع الليلي">${ICON.moon}${ICON.sun}</button>
          <a class="icon-btn saved-btn" href="category.html?saved=1" aria-label="محفوظاتي">${ICON.bookmark}<span class="saved-count" hidden></span></a>
          <a class="btn-dark" href="${s.facebook}" target="_blank" rel="noopener"><span class="pulse"></span><span class="lbl">تابعنا</span></a>
        </div></div>
      <div class="mobile-menu">${mobileLinks}</div>
      <div class="search-panel ${params.get("q") ? "open" : ""}" id="searchPanel"><div class="wrap">
        <form action="category.html" role="search"><input name="q" autocomplete="off" placeholder="ابحث عن خبر، موضوع، مدينة..." value="${esc(params.get("q") || "")}"><button class="btn-dark">بحث</button></form>
        <div class="suggest" id="suggest"></div></div></div>`;
    const now = new Date();
    const greg = now.toLocaleDateString("ar-MA", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    let hijri = "";
    try { hijri = now.toLocaleDateString("ar-u-ca-islamic-nu-latn", { day: "numeric", month: "long", year: "numeric" }); } catch (e) {}
    $("#header").insertAdjacentHTML("beforebegin", `<div class="dateline"><div class="wrap"><span>${greg}${hijri ? ` <span class="hijri">· ${hijri}</span>` : ""}</span>
      <span class="dl-social">${SOCIAL.slice(0, 4).map((x) => `<a href="${x.href}" ${ext}>${x.name}</a>`).join("")}</span></div></div>`);
    const input = $("#searchPanel input"), sug = $("#suggest");
    input.addEventListener("input", () => {
      const q = input.value.trim();
      if (q.length < 2) { sug.innerHTML = ""; return; }
      const hits = sorted.filter((a) => hay(a).includes(q)).slice(0, 6);
      sug.innerHTML = hits.length
        ? hits.map((a) => `<a href="${url(a)}">${thumb(a)}<div><b>${esc(a.title)}</b>${meta(a)}</div></a>`).join("") + `<button class="all" type="button">كل النتائج ${ICON.arrow}</button>`
        : `<p class="none">لا توجد نتائج لـ «${esc(q)}»</p>`;
      const all = sug.querySelector(".all"); if (all) all.onclick = () => input.form.submit();
    });
    addEventListener("keydown", (e) => {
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
    document.body.insertAdjacentHTML("afterbegin", `<a class="skip" href="${location.href.split("#")[0]}#main">انتقل إلى المحتوى</a>`);
    document.body.insertAdjacentHTML("beforeend", `<button class="to-top" aria-label="العودة إلى الأعلى">${ICON.up}</button>`);
    $(".to-top").onclick = () => scrollTo({ top: 0, behavior: "smooth" });
    let lastY = scrollY;
    addEventListener("scroll", () => {
      const y = scrollY, header = $("#header");
      header.classList.toggle("hide", y > lastY && y > 300 && !$("#searchPanel").classList.contains("open"));
      $(".to-top").classList.toggle("show", y > 900);
      lastY = y;
    }, { passive: true });

    const br = sorted.filter((a) => a.breaking).map((a) => `<a href="${url(a)}">${esc(a.title)}</a>`).join("");
    if (br) $("#header").insertAdjacentHTML("afterend", `<div class="breaking"><div class="wrap"><span class="label">عاجل</span><div class="track"><div class="items">${br}${br}</div></div></div></div>`);

    $("#footer").innerHTML = `
      <div class="wrap cols">
        <div>${logo}<p>منبر إعلامي مغربي مستقل، ينقل الخبر ويحكي القصة من زاوية مغربية.</p></div>
        <div><h4>الأقسام</h4>${CATEGORIES.slice(0, 5).map((c) => `<a href="category.html?c=${c.slug}">${c.name}</a>`).join("")}</div>
        <div><h4>تابعونا</h4>${SOCIAL.map((x) => `<a href="${x.href}" ${ext}>${x.name}</a>`).join("")}<a href="category.html?saved=1">محفوظاتي</a></div>
      </div>
      <div class="copy wrap"><span>© ${new Date().getFullYear()} ${brand}</span><span>صُنع في المغرب <svg class="flag" viewBox="0 0 30 20" aria-label="المغرب"><rect width="30" height="20" fill="#c1272d"/><path d="M15 5.5 17.65 13.64 10.72 8.61H19.28L12.35 13.64Z" fill="none" stroke="#006233" stroke-width="1.1" stroke-linejoin="round"/></svg></span></div>`;
  }

  /* ---------- pages ---------- */
  function home() {
    chrome("home");
    const feat = sorted.filter((a) => a.featured);
    const lead = feat[0] || sorted[0];
    const used = new Set([lead.id]);
    const take = (list, n) => { const out = []; list.forEach((a) => { if (out.length < n && !used.has(a.id)) { used.add(a.id); out.push(a); } }); return out; };

    const news = sorted.filter((a) => !a.opinion);
    const ops = sorted.filter((a) => a.opinion);
    const pairs = take(feat.concat(news), 4);
    const latest = take(news, 6);
    const s = SITE.social;
    const most = [...ARTICLES].sort((a, b) => b.views - a.views).slice(0, 6);

    const read = store.get("read");
    const stories = sorted.slice(0, 12);
    const P = typeof PROMO !== "undefined" && PROMO.show ? PROMO : null;
    const art = VIDEOS.filter((v) => v.image).slice(0, 3);
    const promo = P ? `
      <section class="promo" aria-label="${esc(P.eyebrow)}">
        <div class="promo-text">
          <span class="eyebrow">${ICON.youtube}${esc(P.eyebrow)}</span>
          <h2><b>${esc(P.title)}</b> ${esc(P.title2)}</h2>
          <p>${esc(P.text)}</p>
          <a class="promo-cta" href="${esc(P.url)}" ${ext}>${ICON.youtube}${esc(P.button)}</a>
          <div class="promo-platforms">${SOCIAL.map((x) => `<a href="${x.href}" ${ext} aria-label="${x.name}">${ICON[x.k === "x" ? "xlogo" : x.k]}<span>${x.name}</span></a>`).join("")}</div>
        </div>
        <a class="promo-art" href="${esc(P.url)}" ${ext} tabindex="-1" aria-hidden="true">
          <span class="shape s1"></span><span class="shape s2"></span><span class="shape s3"></span><span class="shape s4"></span>
          ${art.map((v, i) => `<span class="frame f${i + 1}"><img src="${sized(v.image, i === 0 ? 900 : 500)}" alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>${i === 0 ? '<span class="promo-play"></span>' : ""}</span>`).join("")}
        </a>
      </section>` : "";
    let html = `${promo}
      <div class="stories" aria-label="آخر القصص">${stories.map((a) => `<a class="story ${read.includes(a.id) ? "seen" : ""}" href="${url(a)}" title="${esc(a.title)}"><span class="ring">${thumb(a)}</span><small>${catOf(a.cat).name}</small></a>`).join("")}</div>
      <nav class="trending" aria-label="مواضيع رائجة"><span class="tr-label">${ICON.fire}رائج الآن</span>${trendingTags().slice(0, 12).map((t) => `<a href="${tagUrl(t)}">#${esc(t)}</a>`).join("")}</nav>
      <a class="lead-story" href="${url(lead)}">
        ${thumb(lead, "", true)}
        <div><span class="kicker">${catOf(lead.cat).name}</span>
          <h1 class="t">${esc(lead.title)}</h1>
          <p class="excerpt">${esc(lead.summary)}</p>
          ${byline(lead)}<div class="meta" style="margin-top:6px">${ago(lead.date)}</div></div>
      </a>
      <section class="block" style="padding-top:8px"><div class="pairs">${pairs.map(pair).join("")}</div></section>

      <section class="block">${head("grid", "أقسامنا")}
        <div class="tiles">${CATEGORIES.map((c) => `<a class="tile" style="--c1:${c.color[0]};--c2:${c.color[1]}" href="category.html?c=${c.slug}"><span class="g">${ICON[c.icon] || ICON.news}</span><div><b>${c.name}</b><br><small>${ARTICLES.filter((a) => a.cat === c.slug).length} مقال</small></div></a>`).join("")}</div></section>

      <section class="block">${head("news", "آخر الأخبار", "category.html")}
        <div class="grid-3">${latest.map(card).join("")}</div></section>
      ${ops.length ? `<section class="block">${head("quote", "رأي", "category.html?opinion=1")}
        <div class="opinions">${ops.slice(0, 3).map((a) => `<a class="op-card" href="${url(a)}"><span class="op-q">${ICON.quote}</span>
          <h3 class="t">${esc(a.title)}</h3><p class="excerpt">${esc(a.summary)}</p>
          <span class="op-author"><span class="avatar">${esc(initials(a.author))}</span><span><b>${esc(a.author)}</b><small>${esc(a.role || "")}</small></span></span></a>`).join("")}</div></section>` : ""}

      <section class="block">${head("fire", "الأكثر قراءة")}
        <div class="ranked">${most.map((a) => `<a href="${url(a)}"><div><h4 class="t">${esc(a.title)}</h4>${meta(a)}</div></a>`).join("")}</div></section>

      <section class="block">${head("video", "فيديو", s.youtube)}
        <div class="grid-4">${VIDEOS.map((v) => `<a href="${esc(v.url)}" target="_blank" rel="noopener">${thumb({ cat: v.cat, image: v.image, title: v.title }, "play")}<h3 class="t">${esc(v.title)}</h3><div class="meta">في <b>${catOf(v.cat).name}</b></div></a>`).join("")}</div></section>`;

    CATEGORIES.forEach((c) => {
      const list = news.filter((a) => a.cat === c.slug);
      if (list.length < 3) return;
      html += `<section class="block">${head("lines", c.name, `category.html?c=${c.slug}`)}
        <div class="feature-list">
          <a class="main" href="${url(list[0])}">${thumb(list[0])}<h3 class="t">${esc(list[0].title)}</h3><p class="excerpt">${esc(list[0].summary)}</p>${meta(list[0])}</a>
          <div class="side">${list.slice(1, 5).map(pair).join("")}</div></div></section>`;
    });

    html += `<div class="follow"><div><h2>كل الأخبار، أولاً بأول.</h2><p>تابعوا ${brand} على مواقع التواصل الاجتماعي ولا تفوتوا أي خبر.</p></div>
      <div class="links">${SOCIAL.slice(0, 4).map((x) => `<a href="${x.href}" ${ext}><span class="si">${ICON[x.k === "x" ? "xlogo" : x.k]}${x.name}</span><span class="arr">${ICON.arrow}</span></a>`).join("")}</div></div>`;

    $("#main").innerHTML = `<div class="wrap">${html}</div>`;
  }

  function category() {
    const q = (params.get("q") || "").trim();
    const c = CATEGORIES.find((x) => x.slug === params.get("c"));
    chrome(params.get("saved") ? "saved" : params.get("opinion") ? "opinion" : c ? c.slug : "");
    let list, title;
    const saved = params.get("saved");
    if (saved) {
      const ids = store.get("saved");
      list = ids.map((id) => ARTICLES.find((a) => a.id === id)).filter(Boolean); title = "محفوظاتي";
    }
    else if (params.get("tag")) { const tg = params.get("tag"); list = sorted.filter((a) => (a.tags || []).includes(tg)); title = `#${esc(tg)}`; }
    else if (params.get("opinion")) { list = sorted.filter((a) => a.opinion); title = "رأي"; }
    else if (q) { list = sorted.filter((a) => hay(a).includes(q)); title = `نتائج البحث: «${esc(q)}»`; }
    else if (c) { list = sorted.filter((a) => a.cat === c.slug); title = c.name; }
    else { list = sorted; title = "كل الأخبار"; }
    document.title = `${title.replace(/<[^>]+>/g, "")} | ${brand}`;
    $("#main").innerHTML = `<div class="wrap">
      ${c && !q ? `<header class="cat-hero" style="--c1:${c.color[0]};--c2:${c.color[1]}"><span class="g">${ICON[c.icon] || ICON.news}</span>
        <div><h1>${c.name}</h1><p>${list.length} مقال${list[0] ? ` · آخر تحديث ${ago(list[0].date)}` : ""}</p></div>
        <nav class="cat-switch">${CATEGORIES.filter((x) => x !== c).map((x) => `<a href="category.html?c=${x.slug}">${x.name}</a>`).join("")}</nav></header>`
      : `<div class="page-title"><h1>${title}</h1><p>${list.length} مقال</p></div>`}
      <section class="block">${list.length ? `<div class="grid-3" id="catGrid"></div><button class="load-more" id="moreBtn">عرض المزيد</button>` : `<div class="empty">${params.get("saved") ? `${ICON.bookmark}<h3>لا توجد مقالات محفوظة بعد</h3><p>اضغط على «حفظ» في أي مقال لتجده هنا لاحقاً.</p>` : `${ICON.search}<h3>لا توجد نتائج</h3><p>جرّب كلمة أخرى أو تصفّح الأقسام.</p>`}<a class="load-more" href="index.html">العودة إلى الرئيسية</a></div>`}</section></div>`;
    const PAGE = 9; let shown = 0;
    const more = () => {
      $("#catGrid").insertAdjacentHTML("beforeend", list.slice(shown, shown + PAGE).map(card).join(""));
      shown += PAGE;
      $("#moreBtn").hidden = shown >= list.length;
    };
    if (list.length) { $("#moreBtn").onclick = more; more(); }
  }

  function article() {
    const a = ARTICLES.find((x) => String(x.id) === (document.body.dataset.id || params.get("id"))) || sorted[0];
    const c = catOf(a.cat);
    chrome(c.slug);
    document.title = `${a.title} | ${brand}`;
    const share = encodeURIComponent(location.href), t = encodeURIComponent(a.title);
    const related = sorted.filter((x) => x.cat === a.cat && x.id !== a.id).slice(0, 3);
    const idx = sorted.indexOf(a), next = sorted[idx + 1] || sorted[0] !== a && sorted[0];
    const more = related.length < 3 ? sorted.filter((x) => x.id !== a.id && !related.includes(x)).slice(0, 3 - related.length) : [];
    $("#main").innerHTML = `<div class="wrap">
      <article>
        <div class="reader">
          <div class="crumbs">${a.opinion ? '<a class="op-kicker" href="category.html?opinion=1">رأي</a> ' : ""}<a href="category.html?c=${c.slug}">${c.name}</a> · ${fmt(a.date)}</div>
          <h1>${esc(a.title)}</h1>
          <p class="dek">${esc(a.summary)}</p>
          <div class="byline"><div><span class="avatar">${esc(initials(a.author))}</span><span class="name">${esc(a.author)}</span><span class="meta">${ago(a.date)}<span class="sep"></span><span class="read-time">${readTime(a)} د قراءة</span></span></div>
            <div class="share"><button class="native" id="nativeShare">مشاركة</button>
              <a target="_blank" rel="noopener" aria-label="مشاركة على فيسبوك" title="فيسبوك" href="https://www.facebook.com/sharer/sharer.php?u=${share}">${ICON.facebook}</a>
              <a target="_blank" rel="noopener" aria-label="مشاركة على X" title="X" href="https://twitter.com/intent/tweet?url=${share}&text=${t}">${ICON.xlogo}</a>
              <a target="_blank" rel="noopener" aria-label="مشاركة على واتساب" title="واتساب" href="https://wa.me/?text=${t}%20${share}">${ICON.whatsapp}</a>
              <button id="copyBtn" aria-label="نسخ الرابط" title="نسخ الرابط">${ICON.link}</button></div></div>
        </div>
        <figure class="reader-cover">${thumb(a, "", true)}${a.credit ? `<figcaption>صورة: <a href="${esc(a.credit.url)}?utm_source=moroccan_propaganda&utm_medium=referral" target="_blank" rel="noopener">${esc(a.credit.name)}</a> / <a href="https://unsplash.com/?utm_source=moroccan_propaganda&utm_medium=referral" target="_blank" rel="noopener">Unsplash</a></figcaption>` : ""}</figure>
        <div class="reader">
          <div class="read-tools">
            <button class="chip" id="saveBtn" aria-pressed="${isSaved(a.id)}">${ICON.bookmark}<span>${isSaved(a.id) ? "محفوظ" : "حفظ"}</span></button>
            <div class="fs" role="group" aria-label="حجم الخط"><button class="chip" data-fs="-1" aria-label="تصغير الخط">أ−</button><button class="chip" data-fs="1" aria-label="تكبير الخط">أ+</button></div>
          </div>
          <div class="body" data-src="${esc(brand)} — ${esc(location.href)}">${a.body.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          ${a.opinion ? `<div class="author-box"><span class="avatar">${esc(initials(a.author))}</span><div><b>${esc(a.author)}</b><small>${esc(a.role || "")}</small>
            <p>الآراء الواردة في هذا المقال تعبّر عن رأي كاتبه ولا تعكس بالضرورة موقف ${brand}.</p></div></div>` : ""}
          ${(a.tags || []).length ? `<div class="tags"><span>${ICON.tag}الوسوم:</span>${a.tags.map((t) => `<a href="${tagUrl(t)}">${esc(t)}</a>`).join("")}</div>` : ""}
          ${next ? `<a class="next-article" href="${url(next)}"><span>المقال التالي</span><b>${esc(next.title)}</b>${meta(next)}</a>` : ""}
        </div>
      </article>
      <section class="block" style="border-top:1px solid var(--line)">${head("news", "اقرأ أيضاً", `category.html?c=${c.slug}`)}
        <div class="grid-3">${related.concat(more).map(card).join("")}</div></section></div>`;
    if (navigator.share) {
      document.body.classList.add("can-share");
      $("#nativeShare").onclick = () => navigator.share({ title: a.title, text: a.summary, url: location.href }).catch(() => {});
    }
    $("#copyBtn").onclick = () => { navigator.clipboard.writeText(location.href); $("#copyBtn").innerHTML = ICON.check; setTimeout(() => $("#copyBtn").innerHTML = ICON.link, 2000); };
    markRead(a.id);
    $("#saveBtn").onclick = () => {
      const on = toggleSave(a.id);
      $("#saveBtn").setAttribute("aria-pressed", on);
      $("#saveBtn span").textContent = on ? "محفوظ" : "حفظ";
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

  function notfound() {
    chrome("");
    document.title = `الصفحة غير موجودة | ${brand}`;
    $("#main").innerHTML = `<div class="wrap"><div class="empty nf"><b class="code">404</b><h3>هذه الصفحة غير موجودة</h3><p>ربما تم نقلها أو حذفها. إليك آخر الأخبار:</p>
      <div class="grid-3" style="text-align:right;margin-top:26px">${sorted.slice(0, 3).map(card).join("")}</div>
      <a class="load-more" href="index.html">العودة إلى الرئيسية</a></div></div>`;
  }

  ({ home, category, article, notfound })[document.body.dataset.page]();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
