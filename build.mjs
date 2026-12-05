/*
  Builds every HTML page from js/data.js, in three languages.
  Run after editing articles:   node build.mjs
  Produces, for Arabic at the root and for English in en/ and Amazigh in zgh/:
            index.html, category.html, article.html,
            n/<id>.html (one page per article, with its own share preview),
            n/w<id>.html for each post published on the writing page (read from SITE.api)
  plus 404.html, sitemap.xml, robots.txt at the root.
*/
import fs from "node:fs";
import crypto from "node:crypto";

const src = fs.readFileSync("js/data.js", "utf8") + "\n" + fs.readFileSync("js/i18n.js", "utf8");
const { SITE, CATEGORIES, ARTICLES, LANGS, I18N, TERMS, SHOWS } = new Function(`${src}; return { SITE, CATEGORIES, ARTICLES, LANGS, I18N, TERMS, SHOWS };`)();
const BASE = SITE.url.replace(/\/?$/, "/");

// Posts written on the writing page (server). On GitHub (CI=1) a server error stops the build,
// so a temporary outage never removes their pages; on a computer the build goes on without them.
async function writersPosts() {
  const api = process.env.API || SITE.api;   // API=... lets you build against a test server
  if (!api) return [];
  try {
    const r = await fetch(api.replace(/\/$/, "") + "/api/posts", { signal: AbortSignal.timeout(20000) });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error("server answered " + r.status);
    const time = (isoUtc) => {   // Morocco time, "YYYY-MM-DD HH:MM" like the posts in data.js
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(new Date(isoUtc)).map((x) => [x.type, x.value]));
      return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
    };
    const lines = (b) => (b || []).flatMap((x) => String(x).split(/\n+/)).map((x) => x.trim()).filter(Boolean);
    return d.posts.map((p) => ({ ...p, date: time(p.date), at: p.date, body: lines(p.body), en: p.en ? { ...p.en, body: lines(p.en.body) } : undefined }));
  } catch (e) {
    if (process.env.CI) { console.error("Could not read the writers' posts:", e.message); process.exit(1); }
    console.warn("Writers' posts not included (" + e.message + ")");
    return [];
  }
}
ARTICLES.unshift(...(await writersPosts()));
const DESC = {
  ar: "مدونة مغربية: مقالات وآراء وقصص من المغرب في السياسة والمجتمع والاقتصاد والرياضة والثقافة.",
  en: "A Moroccan blog: essays, opinions and stories about politics, society, economy, sports and culture.",
  zgh: "ⴰⴱⵍⵓⴳ ⴰⵎⵖⵔⵉⴱⵉ: ⵉⵎⴰⴳⵔⴰⴷⵏ ⴷ ⵜⵉⵎⵓⵖⵍⵉⵡⵉⵏ ⵅⴼ ⵜⵙⵔⵜⵉⵜ, ⵜⴰⵎⵙⵎⵓⵏⵜ, ⵜⴰⴷⴰⵎⵙⴰ, ⵜⴰⵏⴰⴷⴰⵏⵜ, ⵜⴰⴷⵍⵙⴰ."
};
// Only the letters used on the section covers are downloaded from the display fonts.
const COVER_TEXT = encodeURIComponent([...new Set(CATEGORIES.flatMap((c) => [c.name, c.en || ""]).concat(["موضوع", "Topic", "برنامج"], SHOWS.map((x) => x.title)).join(""))].join(""));
const OG_LOCALE = { ar: "ar_MA", en: "en_GB", zgh: "zgh_MA" };
const LANG_DIRS = { ar: "", en: "en/", zgh: "zgh/" };

// Version = hash of the CSS/JS, so browsers always load the newest files.
const v = crypto.createHash("md5")
  .update(["css/style.css", "js/data.js", "js/i18n.js", "js/games.js", "js/run3d.js", "js/app.js"].map((f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n")).join(""))   // same on Windows and Linux
  .digest("hex").slice(0, 8);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const iso = (d) => d.replace(" ", "T") + ":00+01:00";
// the exact moment: writers' posts carry the server's UTC time (time-zone data differs between computers)
const when = (a, k = "date") => (k === "date" && a.at) || iso(a[k] || a.date);
const imgUrl = (a) => !a || !a.image ? BASE + "images/share.png"
  : /^https:\/\/images\.unsplash\.com\//.test(a.image) ? `${a.image}?auto=format&fit=crop&w=1200&h=630&q=80`
  : /^https?:/.test(a.image) ? a.image : BASE + a.image;

function page(lang, { title, desc = DESC[lang], path = "index.html", image = BASE + "images/share.png", type = "website", body = 'data-page="home"', main = "", base = "", extraHead = "" }) {
  const L = LANGS[lang], A = lang === "ar" ? "" : "../";            // A = path back to the root for shared files
  const canon = BASE + LANG_DIRS[lang] + (path === "index.html" ? "" : path);
  const alt = Object.keys(LANGS).map((l) => `  <link rel="alternate" hreflang="${l === "zgh" ? "zgh" : l}" href="${BASE}${LANG_DIRS[l]}${path === "index.html" ? "" : path}">`).join("\n");
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${L.dir}" data-root="${A}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
${base ? `  <base href="${base}">\n` : ""}  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${canon}">
${alt}
  <link rel="alternate" hreflang="x-default" href="${BASE}${path === "index.html" ? "" : path}">
  <meta name="theme-color" content="#ffffff">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="${esc(I18N[lang].brand)}">
  <meta property="og:locale" content="${OG_LOCALE[lang]}">
  <meta property="og:url" content="${canon}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${image}">
${image.endsWith("images/share.png") || image.includes("w=1200&h=630") ? `  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
` : ""}  <meta name="twitter:card" content="summary_large_image">
${extraHead}  <script>document.documentElement.dataset.theme = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://images.unsplash.com">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Reem+Kufi:wght@700&family=UnifrakturMaguntia${lang === "ar" ? "" : "&family=IBM+Plex+Sans:wght@400;500;600;700"}${lang === "zgh" ? "&family=Noto+Sans+Tifinagh" : ""}&display=swap">
  <link rel="stylesheet" media="print" onload="this.media='all'" href="https://fonts.googleapis.com/css2?family=Rakkas&family=Lalezar&family=El+Messiri:wght@700&family=Aref+Ruqaa:wght@700&family=Kufam:wght@800&family=Marhey:wght@700&text=${COVER_TEXT}&display=swap">
  <link rel="alternate" type="application/rss+xml" title="${esc(I18N[lang].brand)}" href="${BASE}${LANG_DIRS[lang]}feed.xml">
  <link rel="manifest" href="${A}manifest.webmanifest">
  <link rel="apple-touch-icon" href="${A}images/icon-192.png">
  <link rel="icon" type="image/png" href="${A}favicon.png">
  <link rel="stylesheet" href="${A}css/style.css?v=${v}">
</head>
<body ${body} data-path="${path}">
  <header id="header"></header>
  <main id="main">${main}</main>
  <footer id="footer"></footer>
  <script src="${A}js/data.js?v=${v}"></script>
  <script src="${A}js/i18n.js?v=${v}"></script>
  <script src="${A}js/games.js?v=${v}"></script>
  <script src="${A}js/app.js?v=${v}"></script>
</body>
</html>
`;
}

const sorted = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
const org = { "@context": "https://schema.org", "@type": "Organization", name: "Moroccan Propaganda", alternateName: I18N.ar.brand, url: BASE, logo: BASE + "images/icon-512.png",
  sameAs: Object.values(SITE.social).filter((u) => u && u !== "#") };

fs.rmSync("n", { recursive: true, force: true });
for (const lang of Object.keys(LANGS)) {
  const T = I18N[lang], dir = LANG_DIRS[lang];
  const term = (w) => (TERMS[lang] && TERMS[lang][w]) || w;
  const tr = (a) => { const t = lang !== "ar" && a[lang]; return { ...a, title: (t && t.title) || a.title, summary: (t && t.summary) || a.summary, body: (t && t.body) || a.body }; };
  const catName = (slug) => { const c = CATEGORIES.find((x) => x.slug === slug) || {}; return c[lang] || c.name || ""; };
  if (dir) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); }
  fs.mkdirSync(dir + "n", { recursive: true });

  const listHtml = (list) => `<ul>${list.map((a) => `<li><a href="n/${a.id}.html">${esc(tr(a).title)}</a></li>`).join("")}</ul>`;
  fs.writeFileSync(dir + "index.html", page(lang, { title: `${T.brand} | ${T.tagline}`, extraHead: `  <script type="application/ld+json">${JSON.stringify(org)}</script>\n`, main: `<h1>${esc(T.brand)}</h1>${listHtml(sorted.slice(0, 30))}` }));
  fs.writeFileSync(dir + "category.html", page(lang, { title: `${T.sections} | ${T.brand}`, path: "category.html", body: 'data-page="category"' }));
  fs.writeFileSync(dir + "article.html", page(lang, { title: T.brand, path: "article.html", body: 'data-page="article"' }));
  const GAMES_TITLE = { ar: "ألعاب: ألغاز مغربية يومية", en: "Games: daily Moroccan puzzles", zgh: "ⵜⵉⵎⵓⵔⴰⵔⵉⵏ" };
  fs.writeFileSync(dir + "games.html", page(lang, { title: `${GAMES_TITLE[lang]} | ${T.brand}`, path: "games.html", body: 'data-page="games"' }));

  // news feed (RSS) of the 30 latest posts, for feed readers, Google News and social tools
  const rfc = (a) => new Date(a.updated ? when(a, "updated") : when(a)).toUTCString();
  const cdata = (t) => `<![CDATA[${String(t).replace(/]]>/g, "]]&gt;")}]]>`;
  const items = sorted.slice(0, 30).map((a0) => { const a = tr(a0), link = `${BASE}${dir}n/${a.id}.html`, img = imgUrl(a);
    return `    <item>
      <title>${cdata(a.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(when(a)).toUTCString()}</pubDate>
      <dc:creator>${cdata(term(a.author || ""))}</dc:creator>
      <category>${cdata(catName(a.cat))}</category>
      <description>${cdata(a.summary || "")}</description>
      <content:encoded>${cdata((img ? `<p><img src="${esc(img)}" alt=""></p>` : "") + (a.body || []).map((x) => `<p>${esc(String(x).replace(/^(## |> )/, ""))}</p>`).join(""))}</content:encoded>
      <media:content url="${esc(img)}" medium="image"/>
    </item>`; }).join(String.fromCharCode(10));
  fs.writeFileSync(dir + "feed.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${esc(T.brand)}</title>
    <link>${BASE}${dir}</link>
    <description>${esc(DESC[lang])}</description>
    <language>${lang === "zgh" ? "zgh" : lang === "ar" ? "ar-MA" : "en"}</language>
    <atom:link href="${BASE}${dir}feed.xml" rel="self" type="application/rss+xml"/>
    <image><url>${BASE}images/icon-192.png</url><title>${esc(T.brand)}</title><link>${BASE}${dir}</link></image>
    ${sorted.length ? `<lastBuildDate>${rfc(sorted[0])}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>
`);

  for (const a0 of ARTICLES) {
    const a = tr(a0), path = `n/${a.id}.html`, url = BASE + dir + path;
    const ld = {
      "@context": "https://schema.org", "@type": "BlogPosting", inLanguage: lang,
      headline: a.title, description: a.summary, articleSection: catName(a.cat),
      datePublished: when(a), dateModified: a.updated ? when(a, "updated") : when(a),
      author: { "@type": "Person", name: term(a.author) },
      publisher: { "@type": "Organization", name: "Moroccan Propaganda", logo: { "@type": "ImageObject", url: BASE + "images/icon-512.png" } },
      image: [imgUrl(a)], mainEntityOfPage: url
    };
    fs.writeFileSync(dir + path, page(lang, {
      title: `${a.title} | ${T.brand}`, desc: a.summary, path, image: imgUrl(a), type: "article", base: "../",
      body: `data-page="article" data-id="${a.id}"`,
      extraHead: `  <meta property="article:published_time" content="${when(a)}">\n  <meta property="article:section" content="${esc(catName(a.cat))}">\n  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n`,
      main: `<article><h1>${esc(a.title)}</h1><p>${esc(a.summary)}</p>${a.body.map((p) => `<p>${esc(p)}</p>`).join("")}</article>`
    }));
  }
}
// A writer's post published in the last minutes has no page yet: show it from the server meanwhile.
const early = `  <script>(function () { var m = location.pathname.match(/[/](en[/]|zgh[/])?n[/](w[0-9]+)[.]html$/); if (m) location.replace("${BASE}" + (m[1] || "") + "article.html?id=" + m[2]); })();</script>\n`;
fs.writeFileSync("404.html", page("ar", { title: `${I18N.ar.notFound} | ${I18N.ar.brand}`, path: "404.html", base: BASE, body: 'data-page="notfound"', extraHead: early }));

const urls = [];
for (const dir of Object.values(LANG_DIRS)) {
  ["", "games.html", ...CATEGORIES.map((c) => `category.html?c=${c.slug}`)].forEach((p) => urls.push(`  <url><loc>${BASE}${dir}${esc(p)}</loc><changefreq>hourly</changefreq></url>`));
  sorted.forEach((a) => urls.push(`  <url><loc>${BASE}${dir}n/${a.id}.html</loc><lastmod>${a.updated ? when(a, "updated") : when(a)}</lastmod></url>`));
}
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);

console.log(`Built ${ARTICLES.length} articles × ${Object.keys(LANGS).length} languages, version ${v}`);
