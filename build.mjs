/*
  Builds every HTML page from js/data.js.
  Run after editing articles:   node build.mjs
  Produces: index.html, category.html, article.html, 404.html,
            n/<id>.html (one page per article, with its own share preview),
            sitemap.xml, robots.txt
*/
import fs from "node:fs";
import crypto from "node:crypto";

const src = fs.readFileSync("js/data.js", "utf8");
const { SITE, CATEGORIES, ARTICLES } = new Function(`${src}; return { SITE, CATEGORIES, ARTICLES };`)();
const BASE = SITE.url.replace(/\/?$/, "/");
const brand = `${SITE.name} ${SITE.name2}`.replace(/\b(\w)(\w*)/g, (m, a, b) => a + b.toLowerCase());
const DESC = "أخبار المغرب لحظة بلحظة: سياسة، مجتمع، اقتصاد، رياضة، ثقافة.";

// Version = hash of the CSS/JS, so browsers always load the newest files.
const v = crypto.createHash("md5")
  .update(["css/style.css", "js/data.js", "js/app.js"].map((f) => fs.readFileSync(f)).join(""))
  .digest("hex").slice(0, 8);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const iso = (d) => d.replace(" ", "T") + ":00+01:00";
const catName = (slug) => (CATEGORIES.find((c) => c.slug === slug) || {}).name || "";
const imgUrl = (a) => !a || !a.image ? BASE + "images/share.png"
  : /^https?:/.test(a.image) ? `${a.image}?auto=format&fit=crop&w=1200&h=630&q=80` : BASE + a.image;

function page({ title, desc = DESC, path = "", image = BASE + "images/share.png", type = "website", body = 'data-page="home"', main = "", base = "", extraHead = "" }) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
${base ? `  <base href="${base}">\n` : ""}  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${path}">
  <meta name="theme-color" content="#ffffff">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="${esc(brand)}">
  <meta property="og:locale" content="ar_MA">
  <meta property="og:url" content="${BASE}${path}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${image}">
${image.endsWith("images/share.png") || image.includes("w=1200&h=630") ? `  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
` : ""}  <meta name="twitter:card" content="summary_large_image">
${extraHead}  <script>document.documentElement.dataset.theme = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Reem+Kufi:wght@700&family=Montserrat:wght@800&display=swap">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="apple-touch-icon" href="images/icon-192.png">
  <link rel="icon" type="image/png" href="favicon.png">
  <link rel="stylesheet" href="css/style.css?v=${v}">
</head>
<body ${body}>
  <header id="header"></header>
  <main id="main">${main}</main>
  <footer id="footer"></footer>
  <script src="js/data.js?v=${v}"></script>
  <script src="js/app.js?v=${v}"></script>
</body>
</html>
`;
}

const sorted = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
// Plain HTML copy of the content: shown to Google and to anyone without JavaScript.
const listHtml = (list) => `<ul>${list.map((a) => `<li><a href="n/${a.id}.html">${esc(a.title)}</a></li>`).join("")}</ul>`;

const org = { "@context": "https://schema.org", "@type": "NewsMediaOrganization", name: brand, url: BASE, logo: BASE + "images/icon-512.png",
  sameAs: Object.values(SITE.social).filter((u) => u && u !== "#") };
fs.writeFileSync("index.html", page({ title: `${brand} | جريدة إلكترونية مغربية`, extraHead: `  <script type="application/ld+json">${JSON.stringify(org)}</script>
`, main: `<h1>${esc(brand)}</h1>${listHtml(sorted.slice(0, 30))}` }));
fs.writeFileSync("category.html", page({ title: `الأقسام | ${brand}`, path: "category.html", body: 'data-page="category"' }));
fs.writeFileSync("article.html", page({ title: brand, path: "article.html", body: 'data-page="article"' }));
fs.writeFileSync("404.html", page({ title: `الصفحة غير موجودة | ${brand}`, base: BASE, body: 'data-page="notfound"' }));

fs.rmSync("n", { recursive: true, force: true });
fs.mkdirSync("n");
for (const a of ARTICLES) {
  const path = `n/${a.id}.html`;
  const ld = {
    "@context": "https://schema.org", "@type": "NewsArticle",
    headline: a.title, description: a.summary, articleSection: catName(a.cat),
    datePublished: iso(a.date), dateModified: iso(a.updated || a.date),
    author: { "@type": "Person", name: a.author },
    publisher: { "@type": "Organization", name: brand, logo: { "@type": "ImageObject", url: BASE + "images/icon-512.png" } },
    image: [imgUrl(a)], mainEntityOfPage: BASE + path
  };
  fs.writeFileSync(path, page({
    title: `${a.title} | ${brand}`, desc: a.summary, path, image: imgUrl(a), type: "article", base: "../",
    body: `data-page="article" data-id="${a.id}"`,
    extraHead: `  <meta property="article:published_time" content="${iso(a.date)}">\n  <meta property="article:section" content="${esc(catName(a.cat))}">\n  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n`,
    main: `<article><h1>${esc(a.title)}</h1><p>${esc(a.summary)}</p>${a.body.map((p) => `<p>${esc(p)}</p>`).join("")}</article>`
  }));
}

const urls = ["", ...CATEGORIES.map((c) => `category.html?c=${c.slug}`)].map((p) => `  <url><loc>${BASE}${esc(p)}</loc><changefreq>hourly</changefreq></url>`)
  .concat(sorted.map((a) => `  <url><loc>${BASE}n/${a.id}.html</loc><lastmod>${iso(a.updated || a.date)}</lastmod></url>`));
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);

console.log(`Built ${ARTICLES.length} article pages, version ${v}`);
