/* Moroccan Propaganda blog backend (Cloudflare Worker + D1 database).

   Public, read by the blog:
     GET  /api/posts            published posts
     GET  /img/<id>             a post photo
   Private writing page (only invited people, e-mail + password):
     GET  /admin                the writing page
     /admin/api/...             what the writing page uses (session cookie)

   After a change that readers can see, the server asks GitHub to rebuild the blog (pages for share previews
   and Google). Every 10 minutes it also publishes scheduled posts' pages and cleans old data.
   Nobody can sign up. The owner invites writers; each invite is a one-time link
   where the person chooses their own password. Passwords are stored as PBKDF2 hashes. */
import { ADMIN_HTML, ADMIN_JS, ADMIN_CSS } from "./admin.js";

const CATS = ["politique", "societe", "economie", "sport", "culture", "monde", "tech", "regions"];
const SESSION_DAYS = 30;
const INVITE_DAYS = 7;
const MAX_IMAGE = 1800000;              // bytes, after the page has shrunk the photo
const MAX_FAILS = 8;                    // wrong passwords per visitor per 15 minutes

/* ---------- helpers ---------- */
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers } });
const err = (code, status = 400) => json({ ok: false, error: code }, status);
const clean = (v, max) => {
  if (v == null) return null;
  const s = String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  return s ? s.slice(0, max) : null;
};
const now = () => new Date().toISOString().slice(0, 19) + "Z";
const later = (days) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 19) + "Z";
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const randomToken = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha256 = async (text) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
async function pbkdf2(password, saltHex) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const salt = new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16)));
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256));
}
function sameHex(a, b) {   // constant-time comparison
  if (!a || !b || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const ipHash = (req) => sha256("mp|" + (req.headers.get("CF-Connecting-IP") || "local"));
async function readJson(req, max = 200000) {
  if ((req.headers.get("Content-Length") | 0) > max) return null;
  try { const b = await req.json(); return b && typeof b === "object" ? b : null; } catch { return null; }
}
// e-mails pasted from WhatsApp or right-to-left text often carry invisible direction marks: remove them
const cleanEmail = (v) => String(v || "").replace(/[\s\u00AD\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "").toLowerCase();
const validEmail = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e || "");

function corsFor(req, env) {
  const origin = req.headers.get("Origin");
  const list = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  return origin && list.includes(origin) ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : {};
}

/* ---------- sessions ---------- */
const COOKIE = "mp_s";
function cookieHeader(req, token, days) {
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${token}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${days * 86400}${secure}`;
}
async function currentUser(req, env) {
  const m = (req.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`));
  if (!m) return null;
  return env.DB.prepare(`SELECT u.id, u.email, u.name, u.role, u.headline, u.bio FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ? AND u.active = 1`).bind(await sha256(m[1]), now()).first();
}
async function startSession(req, env, userId) {
  const token = randomToken();
  await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now()).run();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").bind(await sha256(token), userId, later(SESSION_DAYS)).run();
  return cookieHeader(req, token, SESSION_DAYS);
}

/* ---------- posts ---------- */
function postFromBody(b) {
  const paragraphs = (v) => (Array.isArray(v) ? v : String(v || "").split(/\n+/))
    .map((p) => clean(p, 6000)).filter(Boolean).slice(0, 200);
  const p = {
    cat: CATS.includes(b.cat) ? b.cat : null,
    title: clean(b.title, 200),
    summary: clean(b.summary, 400),
    body: paragraphs(b.body),
    image_id: Number.isInteger(b.image_id) && b.image_id > 0 ? b.image_id : null,
    image_credit: clean(b.image_credit, 120),
    tags: (Array.isArray(b.tags) ? b.tags : String(b.tags || "").split(/[,،]/)).map((t) => clean(t, 40)).filter(Boolean).slice(0, 8),
    opinion: b.opinion ? 1 : 0,
    featured: b.featured ? 1 : 0,
    status: b.status === "published" ? "published" : "draft",
  };
  const when = Date.parse(b.publish_at || "");   // a date in the future = scheduled post
  p.publishAt = Number.isFinite(when) && when > Date.now() + 60000 ? new Date(when).toISOString().slice(0, 19) + "Z" : null;
  const en = b.en && typeof b.en === "object" ? { title: clean(b.en.title, 200), summary: clean(b.en.summary, 400), body: paragraphs(b.en.body) } : null;
  p.en = en && en.title && en.body.length ? en : null;
  return p;
}
const missing = (p) => !p.cat ? "cat" : !p.title ? "title" : !p.body.length ? "body" : null;
const rowToPost = (r) => ({
  id: r.id, status: r.status, cat: r.cat, title: r.title, summary: r.summary || "", body: JSON.parse(r.body || "[]"),
  image_id: r.image_id, image_credit: r.image_credit || "", tags: JSON.parse(r.tags || "[]"), opinion: !!r.opinion, featured: !!r.featured,
  en: r.en ? JSON.parse(r.en) : null, author_id: r.author_id, author: r.author_name, created_at: r.created_at, updated_at: r.updated_at, published_at: r.published_at,
});
const POST_SELECT = "SELECT p.*, u.name AS author_name, u.headline AS author_headline, u.bio AS author_bio FROM posts p JOIN users u ON u.id = p.author_id";

const viewMap = async (env) => Object.fromEntries((await env.DB.prepare("SELECT post_id, n FROM views").all()).results.map((r) => [r.post_id, r.n]));

// One read per visitor, per post, per day. Only a salted fingerprint of that day is kept, never the IP.
async function countView(req, env) {
  if (!corsFor(req, env)["Access-Control-Allow-Origin"]) return new Response(null, { status: 204 });   // only from the blog
  if ((req.headers.get("Content-Length") | 0) > 200) return err("too-big", 413);
  let id = "";
  try { id = String((JSON.parse(await req.text()) || {}).id || ""); } catch { return err("bad-json"); }
  if (!/^w?[0-9]{1,7}$/.test(id)) return err("bad-id");
  const day = now().slice(0, 10);
  const hash = await sha256(`${req.headers.get("CF-Connecting-IP") || "local"}|${id}|${day}|${env.VIEW_SALT || "mp-views"}`);
  const r = await env.DB.prepare("INSERT OR IGNORE INTO view_seen (hash, day) VALUES (?, ?)").bind(hash, day).run();
  if (r.meta.changes) {
    await env.DB.prepare("INSERT INTO views (post_id, n) VALUES (?, 1) ON CONFLICT(post_id) DO UPDATE SET n = n + 1").bind(id).run();
    await env.DB.prepare("DELETE FROM view_seen WHERE day < ?").bind(new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)).run();
  }
  return new Response(null, { status: 204, headers: corsFor(req, env) });
}

/* ---------- activity log, blog rebuild, regular cleanup ---------- */
async function logAct(env, userId, action, target) {
  try { await env.DB.prepare("INSERT INTO activity (user_id, action, target) VALUES (?, ?, ?)").bind(userId, action, clean(target, 200)).run(); } catch (e) {}
}
const getMeta = async (env, k) => ((await env.DB.prepare("SELECT v FROM meta WHERE k = ?").bind(k).first()) || {}).v || "";
const setMeta = (env, k, v) => env.DB.prepare("INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(k, v).run();
const canRebuild = (env) => !!(env.GITHUB_TOKEN && env.GITHUB_REPO);
// ask GitHub to rebuild the blog now; at most once every 2 minutes, the next check picks up the rest
async function rebuild(env, why) {
  if (!canRebuild(env)) return false;
  const last = await getMeta(env, "last_dispatch");
  if (last && Date.now() - Date.parse(last) < 120000) { await setMeta(env, "pending", "1"); return true; }
  const r = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/actions/workflows/rebuild.yml/dispatches`, {
    method: "POST", body: JSON.stringify({ ref: "main" }),
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "moroccan-propaganda-api", "Content-Type": "application/json" },
  });
  if (r.status === 204) { await setMeta(env, "last_dispatch", now()); await setMeta(env, "pending", ""); await setMeta(env, "rebuild_error", ""); return true; }
  console.log("rebuild refused", r.status, why); await setMeta(env, "rebuild_error", `${now()} ${r.status}`); return false;
}
// every 10 minutes
async function tick(env) {
  const last = (await getMeta(env, "last_dispatch")) || "1970-01-01T00:00:00Z";
  const wentLive = await env.DB.prepare("SELECT 1 FROM posts WHERE status = 'published' AND published_at > ? AND published_at <= ? LIMIT 1").bind(last, now()).first();
  if (wentLive || (await getMeta(env, "pending")) === "1") await rebuild(env, "every 10 minutes");
  const dayAgo = new Date(Date.now() - 864e5).toISOString().slice(0, 19) + "Z";
  await env.DB.prepare("DELETE FROM images WHERE created_at < ? AND id NOT IN (SELECT image_id FROM posts WHERE image_id IS NOT NULL)").bind(dayAgo).run();   // photos no post uses
  await env.DB.prepare("DELETE FROM activity WHERE at < ?").bind(new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 19) + "Z").run();
  await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now()).run();
  await env.DB.prepare("DELETE FROM login_fails WHERE at < ?").bind(dayAgo).run();
}

async function publicPosts(req, env) {
  const base = new URL(req.url).origin;
  const { results } = await env.DB.prepare(`${POST_SELECT} WHERE p.status = 'published' AND p.published_at <= ? ORDER BY p.published_at DESC LIMIT 300`).bind(now()).all();
  const posts = results.map((r) => ({
    id: "w" + r.id, cat: r.cat, title: r.title, summary: r.summary || "", body: JSON.parse(r.body),
    image: r.image_id ? `${base}/img/${r.image_id}` : null, credit: r.image_credit ? { name: r.image_credit } : null,
    tags: JSON.parse(r.tags || "[]"), opinion: !!r.opinion, featured: !!r.featured, date: r.published_at,
    author: r.author_name, role: r.author_headline || null, bio: r.author_bio || null, en: r.en ? JSON.parse(r.en) : undefined, views: 0,
  }));
  return json({ ok: true, posts, views: await viewMap(env) }, 200, { ...corsFor(req, env), "Cache-Control": "public, max-age=30" });
}

async function image(req, env, id) {
  const row = await env.DB.prepare("SELECT mime, data FROM images WHERE id = ?").bind(id).first();
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(row.data), { headers: { "Content-Type": row.mime, "Cache-Control": "public, max-age=31536000, immutable", "Access-Control-Allow-Origin": "*" } });
}

function sniffImage(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[8] === 0x57 && bytes[9] === 0x45) return "image/webp";
  return null;
}

/* ---------- private API ---------- */
async function adminApi(req, env, path, ctx) {
  const later_ = (job) => (ctx && ctx.waitUntil ? ctx.waitUntil(job) : job);
  const method = req.method;
  // writes must come from the writing page itself
  if (method !== "GET") {
    const origin = req.headers.get("Origin");
    if (req.headers.get("X-Requested-With") !== "mp" || (origin && origin !== new URL(req.url).origin)) return err("forbidden", 403);
  }

  // --- without a session: login and invites ---
  if (path === "login" && method === "POST") {
    const ip = await ipHash(req);
    const fails = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_fails WHERE ip_hash = ? AND at > ?").bind(ip, new Date(Date.now() - 15 * 60000).toISOString().slice(0, 19) + "Z").first();
    if (fails.n >= MAX_FAILS) return err("too-many", 429);
    const b = await readJson(req, 4000); if (!b) return err("bad-json");
    const u = await env.DB.prepare("SELECT id, pass_hash, pass_salt FROM users WHERE email = ? AND active = 1").bind(cleanEmail(b.email)).first();
    const ok = u && u.pass_hash && sameHex(await pbkdf2(String(b.password || ""), u.pass_salt), u.pass_hash);
    if (!ok) {
      await env.DB.prepare("INSERT INTO login_fails (ip_hash) VALUES (?)").bind(ip).run();
      await env.DB.prepare("DELETE FROM login_fails WHERE at < ?").bind(new Date(Date.now() - 864e5).toISOString().slice(0, 19) + "Z").run();
      return err("wrong-login", 401);
    }
    return json({ ok: true }, 200, { "Set-Cookie": await startSession(req, env, u.id) });
  }
  if (path === "invite" && method === "GET") {
    const t = new URL(req.url).searchParams.get("t") || "";
    const u = await env.DB.prepare("SELECT name, email, role FROM users WHERE invite_hash = ? AND invite_expires > ? AND active = 1").bind(await sha256(t), now()).first();
    return u ? json({ ok: true, name: u.name, email: u.email, role: u.role }) : err("bad-invite", 404);
  }
  if (path === "invite" && method === "POST") {
    const b = await readJson(req, 4000); if (!b) return err("bad-json");
    const u = await env.DB.prepare("SELECT id, email FROM users WHERE invite_hash = ? AND invite_expires > ? AND active = 1").bind(await sha256(String(b.token || "")), now()).first();
    if (!u) return err("bad-invite", 404);
    const password = String(b.password || "");
    if (password.length < 10) return err("short-password");
    const name = clean(b.name, 80);
    let email = u.email;
    if (!email) {                       // the first owner chooses their own e-mail
      email = cleanEmail(b.email);
      if (!validEmail(email)) return err("bad-email");
      if (await env.DB.prepare("SELECT 1 FROM users WHERE email = ?").bind(email).first()) return err("email-taken");
    }
    const salt = randomToken().slice(0, 32);
    await env.DB.prepare("UPDATE users SET email = ?, name = COALESCE(?, name), pass_salt = ?, pass_hash = ?, invite_hash = NULL, invite_expires = NULL WHERE id = ?")
      .bind(email, name, salt, await pbkdf2(password, salt), u.id).run();
    await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id).run();
    return json({ ok: true }, 200, { "Set-Cookie": await startSession(req, env, u.id) });
  }

  // --- everything else needs a session ---
  const me = await currentUser(req, env);
  if (!me) return err("login", 401);
  const isOwner = me.role === "owner";

  if (path === "logout" && method === "POST") {
    const m = (req.headers.get("Cookie") || "").match(/mp_s=([a-f0-9]{64})/);
    if (m) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(m[1])).run();
    return json({ ok: true }, 200, { "Set-Cookie": cookieHeader(req, "", 0) });
  }
  if (path === "me" && method === "GET") return json({ ok: true, me });
  if (path === "me" && method === "PUT") {
    const b = await readJson(req, 8000); if (!b) return err("bad-json");
    const name = clean(b.name, 80); if (!name) return err("name");
    await env.DB.prepare("UPDATE users SET name = ?, headline = ?, bio = ? WHERE id = ?").bind(name, clean(b.headline, 80), clean(b.bio, 600), me.id).run();
    await logAct(env, me.id, "profile", name);
    if (await env.DB.prepare("SELECT 1 FROM posts WHERE author_id = ? AND status = 'published'").bind(me.id).first()) later_(rebuild(env, "profile"));
    return json({ ok: true });
  }
  if (path === "me/password" && method === "POST") {
    const b = await readJson(req, 4000); if (!b) return err("bad-json");
    const u = await env.DB.prepare("SELECT pass_hash, pass_salt FROM users WHERE id = ?").bind(me.id).first();
    if (!sameHex(await pbkdf2(String(b.current || ""), u.pass_salt), u.pass_hash)) return err("wrong-password", 401);
    if (String(b.password || "").length < 10) return err("short-password");
    const salt = randomToken().slice(0, 32);
    await env.DB.prepare("UPDATE users SET pass_salt = ?, pass_hash = ? WHERE id = ?").bind(salt, await pbkdf2(String(b.password), salt), me.id).run();
    return json({ ok: true });
  }

  // photos
  if (path === "images" && method === "POST") {
    const len = req.headers.get("Content-Length") | 0;
    if (!len || len > MAX_IMAGE) return err("image-size", 413);
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (bytes.length > MAX_IMAGE) return err("image-size", 413);
    const mime = sniffImage(bytes); if (!mime) return err("image-type");
    const r = await env.DB.prepare("INSERT INTO images (mime, data, uploader_id) VALUES (?, ?, ?)").bind(mime, bytes, me.id).run();
    return json({ ok: true, id: r.meta.last_row_id });
  }

  // posts
  let m;
  if (path === "posts" && method === "GET") {
    const { results } = await env.DB.prepare(`${POST_SELECT} ${isOwner ? "" : "WHERE p.author_id = ?"} ORDER BY p.updated_at DESC LIMIT 500`)
      .bind(...(isOwner ? [] : [me.id])).all();
    const views = await viewMap(env);
    return json({ ok: true, posts: results.map((r) => ({ ...rowToPost(r), views: views["w" + r.id] || 0 })) });
  }
  if (path === "posts" && method === "POST") {
    const b = await readJson(req); if (!b) return err("bad-json");
    const p = postFromBody(b); const miss = missing(p); if (miss) return err("missing-" + miss);
    if (!isOwner) p.featured = 0;
    const r = await env.DB.prepare(`INSERT INTO posts (author_id, status, cat, title, summary, body, image_id, image_credit, tags, opinion, featured, en, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(me.id, p.status, p.cat, p.title, p.summary, JSON.stringify(p.body), p.image_id, p.image_credit, JSON.stringify(p.tags), p.opinion, p.featured,
        p.en ? JSON.stringify(p.en) : null, p.status === "published" ? (p.publishAt || now()) : null).run();
    await logAct(env, me.id, p.status === "published" ? (p.publishAt ? "schedule" : "publish") : "draft", p.title);
    if (p.status === "published" && !p.publishAt) later_(rebuild(env, "new post"));
    return json({ ok: true, id: r.meta.last_row_id, scheduled: p.publishAt, rebuild: canRebuild(env) });
  }
  if ((m = path.match(/^posts\/(\d+)$/))) {
    const row = await env.DB.prepare(`${POST_SELECT} WHERE p.id = ?`).bind(+m[1]).first();
    if (!row || (!isOwner && row.author_id !== me.id)) return err("not-found", 404);
    if (method === "GET") return json({ ok: true, post: rowToPost(row) });
    if (method === "DELETE") {
      await env.DB.prepare("DELETE FROM posts WHERE id = ?").bind(row.id).run();
      await logAct(env, me.id, "delete", row.title);
      if (row.status === "published") later_(rebuild(env, "deleted post"));
      return json({ ok: true });
    }
    if (method === "PUT") {
      const b = await readJson(req); if (!b) return err("bad-json");
      const p = postFromBody(b); const miss = missing(p); if (miss) return err("missing-" + miss);
      if (!isOwner) p.featured = row.featured;
      const live = row.status === "published" && row.published_at && row.published_at <= now();
      const publishedAt = p.status === "published" ? (p.publishAt || (live ? row.published_at : now())) : null;
      await env.DB.prepare(`UPDATE posts SET status = ?, cat = ?, title = ?, summary = ?, body = ?, image_id = ?, image_credit = ?, tags = ?, opinion = ?, featured = ?, en = ?,
        published_at = ?, updated_at = ? WHERE id = ?`)
        .bind(p.status, p.cat, p.title, p.summary, JSON.stringify(p.body), p.image_id, p.image_credit, JSON.stringify(p.tags), p.opinion, p.featured,
          p.en ? JSON.stringify(p.en) : null, publishedAt, now(), row.id).run();
      const action = p.status === "published" ? (p.publishAt ? "schedule" : live ? "update" : "publish") : row.status === "published" ? "unpublish" : "draft";
      await logAct(env, me.id, action, p.title);
      const visible = (p.status === "published" && !p.publishAt) || live;   // readers can see the change
      if (visible) later_(rebuild(env, "edited post"));
      return json({ ok: true, id: row.id, scheduled: p.publishAt, rebuild: canRebuild(env) && visible });
    }
  }

  // owner only: activity log and a full backup
  if ((path === "activity" || path === "backup") && !isOwner) return err("forbidden", 403);
  if (path === "activity" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT a.at, a.action, a.target, u.name FROM activity a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.id DESC LIMIT 150").all();
    return json({ ok: true, items: results, rebuild: { on: canRebuild(env), last: await getMeta(env, "last_dispatch"), error: await getMeta(env, "rebuild_error") } });
  }
  if (path === "backup" && method === "GET") {
    const posts = (await env.DB.prepare(`${POST_SELECT} ORDER BY p.id`).all()).results.map(rowToPost);
    const users = (await env.DB.prepare("SELECT id, name, email, role, headline, bio, active, created_at FROM users ORDER BY id").all()).results;
    await logAct(env, me.id, "backup", `${posts.length} posts`);
    return json({ ok: true, backup: { exported_at: now(), site: env.SITE_URL, posts, users, views: await viewMap(env) } });
  }

  // writers (owner only)
  if (path.startsWith("users") && !isOwner) return err("forbidden", 403);
  const inviteLink = (token) => `${new URL(req.url).origin}/admin#invite=${token}`;
  if (path === "users" && method === "GET") {
    const { results } = await env.DB.prepare(`SELECT u.id, u.email, u.name, u.role, u.headline, u.active, u.pass_hash IS NOT NULL AS joined, u.invite_expires,
      (SELECT COUNT(*) FROM posts p WHERE p.author_id = u.id AND p.status = 'published') AS published FROM users u ORDER BY u.id`).all();
    return json({ ok: true, users: results.map((u) => ({ ...u, joined: !!u.joined, active: !!u.active })) });
  }
  if (path === "users" && method === "POST") {
    const b = await readJson(req, 4000); if (!b) return err("bad-json");
    const name = clean(b.name, 80), email = cleanEmail(b.email);
    if (!name) return err("name");
    if (!validEmail(email)) return err("bad-email");
    if (await env.DB.prepare("SELECT 1 FROM users WHERE email = ?").bind(email).first()) return err("email-taken");
    const token = randomToken();
    await env.DB.prepare("INSERT INTO users (email, name, role, invite_hash, invite_expires) VALUES (?, ?, ?, ?, ?)")
      .bind(email, name, b.role === "owner" ? "owner" : "writer", await sha256(token), later(INVITE_DAYS)).run();
    await logAct(env, me.id, "invite", name);
    return json({ ok: true, link: inviteLink(token), days: INVITE_DAYS });
  }
  if ((m = path.match(/^users\/(\d+)\/(invite|active|role)$/)) && method === "POST") {
    const id = +m[1];
    if (id === me.id) return err("not-yourself");
    const u = await env.DB.prepare("SELECT id, name FROM users WHERE id = ?").bind(id).first();
    if (!u) return err("not-found", 404);
    if (m[2] === "invite") {            // new one-time link (also used to reset a forgotten password)
      const token = randomToken();
      await env.DB.prepare("UPDATE users SET invite_hash = ?, invite_expires = ? WHERE id = ?").bind(await sha256(token), later(INVITE_DAYS), id).run();
      await logAct(env, me.id, "reinvite", u.name);
      return json({ ok: true, link: inviteLink(token), days: INVITE_DAYS });
    }
    const b = await readJson(req, 1000); if (!b) return err("bad-json");
    if (m[2] === "role") {              // switch between writer and admin ("owner")
      await env.DB.prepare("UPDATE users SET role = ? WHERE id = ?").bind(b.role === "owner" ? "owner" : "writer", id).run();
      await logAct(env, me.id, b.role === "owner" ? "role-owner" : "role-writer", u.name);
      return json({ ok: true });
    }
    await env.DB.prepare("UPDATE users SET active = ? WHERE id = ?").bind(b.active ? 1 : 0, id).run();
    if (!b.active) await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
    await logAct(env, me.id, b.active ? "enable" : "disable", u.name);
    return json({ ok: true });
  }
  return err("not-found", 404);
}

/* ---------- router ---------- */
const SECURITY = {
  "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY",
  "Content-Security-Policy": "default-src 'self'; img-src 'self' blob: data:; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-ancestors 'none'",
};
export default {
  async scheduled(event, env, ctx) { ctx.waitUntil(tick(env)); },
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    try {
      if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...corsFor(req, env), "Access-Control-Allow-Methods": "GET", "Access-Control-Max-Age": "86400" } });
      if (path === "/api/posts" && req.method === "GET") return publicPosts(req, env);
      if (path === "/api/view" && req.method === "POST") return countView(req, env);
      let m;
      if ((m = path.match(/^\/img\/(\d+)$/)) && req.method === "GET") return image(req, env, +m[1]);
      if (path === "/admin") return new Response(ADMIN_HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", ...SECURITY } });
      if (path === "/admin/app.js") return new Response(ADMIN_JS, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" } });
      if (path === "/admin/app.css") return new Response(ADMIN_CSS, { headers: { "Content-Type": "text/css; charset=utf-8", "Cache-Control": "no-store" } });
      if (path.startsWith("/admin/api/")) return adminApi(req, env, path.slice("/admin/api/".length), ctx);
      if (path === "/") return Response.redirect(env.SITE_URL || url.origin + "/admin", 302);
      return new Response("Not found", { status: 404 });
    } catch (e) {
      console.log("error:", e && e.stack);
      return err("server", 500);
    }
  },
};
