/* Renders every page from the data in data.js */
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const catOf = (slug) => CATEGORIES.find((c) => c.slug === slug) || CATEGORIES[0];
  const params = new URLSearchParams(location.search);
  const sorted = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
  const brand = `${SITE.name} ${SITE.name2}`;

  const ICON = {
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7M7 17h4"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>',
    fire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S9 12 11 12c0-4 1-9 1-9z"/></svg>',
    moon: '<svg class="moon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
    sun: '<svg class="sun" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    up: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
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
  const url = (a) => `article.html?id=${a.id}`;
  const initials = (n) => n.trim().charAt(0);
  const readTime = (a) => Math.max(1, Math.round(a.body.join(" ").split(/\s+/).length / 180));

  function thumb(a, cls = "") {
    const c = catOf(a.cat);
    const inner = a.image ? `<img src="${esc(a.image)}" alt="" loading="lazy">` : `<span class="ph"><b>${c.name}</b></span>`;
    return `<div class="thumb ${cls}" style="--c1:${c.color[0]};--c2:${c.color[1]}">${inner}</div>`;
  }
  const meta = (a) => `<div class="meta">في <b>${catOf(a.cat).name}</b><span class="sep"></span><span>${ago(a.date)}</span></div>`;
  const byline = (a) => `<div class="byline"><span class="avatar">${esc(initials(a.author))}</span><span class="name">${esc(a.author)}</span></div>`;
  const card = (a) => `<a href="${url(a)}">${thumb(a)}<h3 class="t">${esc(a.title)}</h3>${meta(a)}</a>`;
  const pair = (a) => `<a class="pair" href="${url(a)}"><div><h4 class="t">${esc(a.title)}</h4><p class="excerpt">${esc(a.summary)}</p>${meta(a)}</div>${thumb(a)}</a>`;
  const head = (icon, title, more) => `<div class="block-head"><h2>${ICON[icon]}${title}</h2>${more ? `<a class="more" href="${more}">المزيد</a>` : ""}</div>`;

  /* ---------- shared chrome ---------- */
  function chrome(active) {
    const s = SITE.social;
    const links = [`<a class="${active === "home" ? "active" : ""}" href="index.html">الرئيسية</a>`]
      .concat(CATEGORIES.map((c) => `<a class="${active === c.slug ? "active" : ""}" href="category.html?c=${c.slug}">${c.name}</a>`))
      .join("");
    const logo = `<a class="logo" href="index.html" aria-label="${brand}"><img src="images/logo-badge.png" alt=""><span class="word">${SITE.name}<br>${SITE.name2}</span></a>`;

    $("#header").className = "site-header";
    $("#header").innerHTML = `
      <div class="wrap">${logo}
        <nav class="menu">${links}</nav>
        <div class="tools">
          <button class="icon-btn" id="searchBtn" aria-label="بحث" aria-expanded="false">${ICON.search}</button>
          <button class="icon-btn" id="themeBtn" aria-label="الوضع الليلي">${ICON.moon}${ICON.sun}</button>
          <a class="btn-dark" href="${s.facebook}" target="_blank" rel="noopener"><span class="pulse"></span><span class="lbl">تابعنا</span></a>
        </div></div>
      <div class="mobile-menu">${links}</div>
      <div class="search-panel ${params.get("q") ? "open" : ""}" id="searchPanel"><div class="wrap">
        <form action="category.html"><input name="q" placeholder="ابحث عن خبر، موضوع، مدينة..." value="${esc(params.get("q") || "")}"><button class="btn-dark">بحث</button></form></div></div>`;
    $("#searchBtn").onclick = () => {
      const open = $("#searchPanel").classList.toggle("open");
      $("#searchBtn").setAttribute("aria-expanded", open);
      if (open) $("#searchPanel input").focus();
    };
    $("#themeBtn").onclick = () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("theme", next);
    };
    document.body.insertAdjacentHTML("afterbegin", '<a class="skip" href="#main">انتقل إلى المحتوى</a>');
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
        <div><h4>تابعونا</h4><a href="${s.facebook}">فيسبوك</a><a href="${s.instagram}">إنستغرام</a><a href="${s.tiktok}">تيك توك</a><a href="${s.youtube}">يوتيوب</a><a href="${s.x}">X</a></div>
      </div>
      <div class="copy wrap"><span>© ${new Date().getFullYear()} ${brand}</span><span>صُنع في المغرب 🇲🇦</span></div>`;
  }

  /* ---------- pages ---------- */
  function home() {
    chrome("home");
    const feat = sorted.filter((a) => a.featured);
    const lead = feat[0] || sorted[0];
    const used = new Set([lead.id]);
    const take = (list, n) => { const out = []; list.forEach((a) => { if (out.length < n && !used.has(a.id)) { used.add(a.id); out.push(a); } }); return out; };

    const pairs = take(feat.concat(sorted), 4);
    const latest = take(sorted, 6);
    const s = SITE.social;
    const most = [...ARTICLES].sort((a, b) => b.views - a.views).slice(0, 6);

    let html = `
      <a class="lead-story" href="${url(lead)}">
        ${thumb(lead)}
        <div><span class="kicker">${catOf(lead.cat).name}</span>
          <h1 class="t">${esc(lead.title)}</h1>
          <p class="excerpt">${esc(lead.summary)}</p>
          ${byline(lead)}<div class="meta" style="margin-top:6px">${ago(lead.date)}</div></div>
      </a>
      <section class="block" style="padding-top:8px"><div class="pairs">${pairs.map(pair).join("")}</div></section>

      <section class="block">${head("grid", "أقسامنا")}
        <div class="tiles">${CATEGORIES.map((c) => `<a class="tile" style="--c1:${c.color[0]};--c2:${c.color[1]}" href="category.html?c=${c.slug}"><span class="g">${c.glyph}</span><div><b>${c.name}</b><br><small>${ARTICLES.filter((a) => a.cat === c.slug).length} مقال</small></div></a>`).join("")}</div></section>

      <section class="block">${head("news", "آخر الأخبار", "category.html")}
        <div class="grid-3">${latest.map(card).join("")}</div></section>

      <section class="block">${head("fire", "الأكثر قراءة")}
        <div class="ranked">${most.map((a) => `<a href="${url(a)}"><div><h4 class="t">${esc(a.title)}</h4>${meta(a)}</div></a>`).join("")}</div></section>

      <section class="block">${head("video", "فيديو", s.youtube)}
        <div class="grid-4">${VIDEOS.map((v) => `<a href="${esc(v.url)}" target="_blank" rel="noopener">${thumb({ cat: v.cat }, "play")}<h3 class="t">${esc(v.title)}</h3><div class="meta">في <b>${catOf(v.cat).name}</b></div></a>`).join("")}</div></section>`;

    CATEGORIES.forEach((c) => {
      const list = sorted.filter((a) => a.cat === c.slug);
      if (list.length < 3) return;
      html += `<section class="block">${head("lines", c.name, `category.html?c=${c.slug}`)}
        <div class="feature-list">
          <a class="main" href="${url(list[0])}">${thumb(list[0])}<h3 class="t">${esc(list[0].title)}</h3><p class="excerpt">${esc(list[0].summary)}</p>${meta(list[0])}</a>
          <div class="side">${list.slice(1, 5).map(pair).join("")}</div></div></section>`;
    });

    html += `<div class="follow"><div><h2>كل الأخبار، أولاً بأول.</h2><p>تابعوا ${brand} على مواقع التواصل الاجتماعي ولا تفوتوا أي خبر.</p></div>
      <div class="links"><a href="${s.facebook}">فيسبوك <span>←</span></a><a href="${s.instagram}">إنستغرام <span>←</span></a><a href="${s.tiktok}">تيك توك <span>←</span></a><a href="${s.youtube}">يوتيوب <span>←</span></a></div></div>`;

    $("#main").innerHTML = `<div class="wrap">${html}</div>`;
  }

  function category() {
    const q = (params.get("q") || "").trim();
    const c = CATEGORIES.find((x) => x.slug === params.get("c"));
    chrome(c ? c.slug : "");
    let list, title;
    if (q) { list = sorted.filter((a) => (a.title + a.summary).includes(q)); title = `نتائج البحث: «${esc(q)}»`; }
    else if (c) { list = sorted.filter((a) => a.cat === c.slug); title = c.name; }
    else { list = sorted; title = "كل الأخبار"; }
    document.title = `${title.replace(/<[^>]+>/g, "")} | ${brand}`;
    $("#main").innerHTML = `<div class="wrap">
      <div class="page-title"><h1>${title}</h1><p>${list.length} مقال</p></div>
      <section class="block">${list.length ? `<div class="grid-3" id="catGrid"></div><button class="load-more" id="moreBtn">عرض المزيد</button>` : "<p>لا توجد نتائج. جرّب كلمة أخرى.</p>"}</section></div>`;
    const PAGE = 9; let shown = 0;
    const more = () => {
      $("#catGrid").insertAdjacentHTML("beforeend", list.slice(shown, shown + PAGE).map(card).join(""));
      shown += PAGE;
      $("#moreBtn").hidden = shown >= list.length;
    };
    if (list.length) { $("#moreBtn").onclick = more; more(); }
  }

  function article() {
    const a = ARTICLES.find((x) => String(x.id) === params.get("id")) || sorted[0];
    const c = catOf(a.cat);
    chrome(c.slug);
    document.title = `${a.title} | ${brand}`;
    const share = encodeURIComponent(location.href), t = encodeURIComponent(a.title);
    const related = sorted.filter((x) => x.cat === a.cat && x.id !== a.id).slice(0, 3);
    const more = related.length < 3 ? sorted.filter((x) => x.id !== a.id && !related.includes(x)).slice(0, 3 - related.length) : [];
    $("#main").innerHTML = `<div class="wrap">
      <article>
        <div class="reader">
          <div class="crumbs"><a href="category.html?c=${c.slug}">${c.name}</a> · ${fmt(a.date)}</div>
          <h1>${esc(a.title)}</h1>
          <p class="dek">${esc(a.summary)}</p>
          <div class="byline"><div><span class="avatar">${esc(initials(a.author))}</span><span class="name">${esc(a.author)}</span><span class="meta">${ago(a.date)}<span class="sep"></span><span class="read-time">${readTime(a)} د قراءة</span></span></div>
            <div class="share"><button class="native" id="nativeShare">مشاركة</button>
              <a target="_blank" rel="noopener" title="فيسبوك" href="https://www.facebook.com/sharer/sharer.php?u=${share}">f</a>
              <a target="_blank" rel="noopener" title="X" href="https://twitter.com/intent/tweet?url=${share}&text=${t}">𝕏</a>
              <a target="_blank" rel="noopener" title="واتساب" href="https://wa.me/?text=${t}%20${share}">W</a>
              <button title="نسخ الرابط" onclick="navigator.clipboard.writeText(location.href);this.textContent='✓'">🔗</button></div></div>
        </div>
        <div class="reader-cover">${thumb(a)}</div>
        <div class="reader"><div class="body">${a.body.map((p) => `<p>${esc(p)}</p>`).join("")}</div></div>
      </article>
      <section class="block" style="border-top:1px solid var(--line)">${head("news", "اقرأ أيضاً", `category.html?c=${c.slug}`)}
        <div class="grid-3">${related.concat(more).map(card).join("")}</div></section></div>`;
    if (navigator.share) {
      document.body.classList.add("can-share");
      $("#nativeShare").onclick = () => navigator.share({ title: a.title, text: a.summary, url: location.href }).catch(() => {});
    }
    document.body.insertAdjacentHTML("afterbegin", '<div class="progress" aria-hidden="true"></div>');
    const body = $(".reader .body"), bar = $(".progress");
    const prog = () => {
      const r = body.getBoundingClientRect();
      const pct = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight * 0.4)));
      bar.style.width = (pct * 100) + "%";
    };
    addEventListener("scroll", prog, { passive: true }); prog();
  }

  ({ home, category, article })[document.body.dataset.page]();
})();
