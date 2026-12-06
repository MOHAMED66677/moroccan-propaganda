/* Moroccan Propaganda blog backend (Cloudflare Worker + D1 database).

   Public, read by the blog:
     GET  /api/posts            published posts
     GET  /img/<id>             a post photo
     GET  /api/comments?post=   approved comments of a post;  POST /api/comments  a new comment (waits for approval)
     POST /api/contact          a message to the editors
     POST /api/subscribe        newsletter sign-up;  GET /api/confirm?t=  /api/unsubscribe?t=  (links in the e-mails)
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
const err = (code, status = 400, headers = {}) => json({ ok: false, error: code }, status, headers);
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

const ago = (ms) => new Date(Date.now() - ms).toISOString().slice(0, 19) + "Z";
const postIdOk = (id) => /^w?[0-9]{1,7}$/.test(id || "");

/* ---------- e-mail (optional) ----------
   Sent through Resend (resend.com) when the secret RESEND_API_KEY and the variable MAIL_FROM are set.
   Without them nothing breaks: password requests go to the admins, newsletter sign-ups wait. */
const canMail = (env) => !!(env.RESEND_API_KEY && env.MAIL_FROM);
const mailBox = (title, inner) => `<!DOCTYPE html><html lang="ar" dir="rtl"><body style="margin:0;background:#f6f4ee;font-family:Tahoma,Arial,sans-serif;color:#1d1b18">
  <div style="max-width:560px;margin:0 auto;padding:28px 20px"><div style="font-size:20px;font-weight:700;color:#000;margin-bottom:18px">الدعاية المغربية</div>
  <div style="background:#fff;border:1px solid #e4e0d6;border-radius:14px;padding:24px;line-height:1.9;font-size:16px"><h1 style="font-size:21px;line-height:1.5;margin:0 0 12px;color:#000">${title}</h1>${inner}</div></div></body></html>`;
const mailBtn = (href, label) => `<p style="margin:22px 0 6px"><a href="${href}" style="display:inline-block;background:#000;color:#fff;text-decoration:none;padding:11px 22px;border-radius:999px;font-weight:700">${label}</a></p>`;
const htmlEsc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// one message, or a list of messages (sent 100 at a time); returns true when the provider accepted them
async function sendMail(env, msgs) {
  if (!canMail(env)) return false;
  const list = Array.isArray(msgs) ? msgs : [msgs];
  const one = (m) => ({ from: env.MAIL_FROM, to: [m.to], subject: m.subject, html: m.html, text: m.text, headers: m.headers });
  for (let i = 0; i < list.length; i += 100) {
    const chunk = list.slice(i, i + 100);
    const r = await fetch(`${env.MAIL_API || "https://api.resend.com"}/emails${chunk.length === 1 ? "" : "/batch"}`, {
      method: "POST", headers: { Authorization: `Bearer ${String(env.RESEND_API_KEY).trim()}`, "Content-Type": "application/json" },
      body: JSON.stringify(chunk.length === 1 ? one(chunk[0]) : chunk.map(one)),
    });
    if (!r.ok) { console.log("mail refused", r.status, (await r.text()).slice(0, 300)); await setMeta(env, "mail_error", `${now()} ${r.status}`); return false; }
  }
  await setMeta(env, "mail_error", "");
  return true;
}

/* ---------- limits for public forms: at most `max` per visitor per `minutes` ---------- */
async function tooMany(env, ip, kind, max, minutes) {
  const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM hits WHERE ip_hash = ? AND kind = ? AND at > ?").bind(ip, kind, ago(minutes * 60000)).first();
  if (n.n >= max) return true;
  await env.DB.prepare("INSERT INTO hits (ip_hash, kind) VALUES (?, ?)").bind(ip, kind).run();
  return false;
}
// the blog sends its forms as text/plain (no extra browser round trip), and only from its own address
async function publicBody(req, env, max = 8000) {
  if (!corsFor(req, env)["Access-Control-Allow-Origin"]) return null;
  if ((req.headers.get("Content-Length") | 0) > max) return null;
  const t = await req.text(); if (t.length > max) return null;
  try { const b = JSON.parse(t); return b && typeof b === "object" ? b : null; } catch { return null; }
}
const linkCount = (s) => (String(s || "").match(/https?:\/\/|www\./gi) || []).length;
const tinyPage = (title, text, env, extra = "") => new Response(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head>
  <body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f4ee;font-family:Tahoma,Arial,sans-serif;color:#1d1b18;padding:20px">
  <div style="max-width:440px;background:#fff;border:1px solid #e4e0d6;border-radius:16px;padding:30px;text-align:center;line-height:1.9"><h1 style="font-size:22px;margin:0 0 8px">${title}</h1><p style="margin:0 0 18px">${text}</p>${extra}
  <a href="${env.SITE_URL || "/"}" style="display:inline-block;background:#000;color:#fff;text-decoration:none;padding:10px 22px;border-radius:999px;font-weight:700">العودة إلى المدونة</a></div></body></html>`,
  { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" } });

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
    await env.DB.prepare("INSERT INTO views_daily (post_id, day, n) VALUES (?, ?, 1) ON CONFLICT(post_id, day) DO UPDATE SET n = n + 1").bind(id, day).run();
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
    headers: { Authorization: `Bearer ${String(env.GITHUB_TOKEN).trim()}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "moroccan-propaganda-api", "Content-Type": "application/json" },
  });
  if (r.status === 204) { await setMeta(env, "last_dispatch", now()); await setMeta(env, "pending", ""); await setMeta(env, "rebuild_error", ""); return true; }
  console.log("rebuild refused", r.status, why); await setMeta(env, "rebuild_error", `${now()} ${r.status}`); return false;
}
// every 10 minutes
/* ---------- automatic English translation (Cloudflare Workers AI) ----------
   Every published post without an English version gets one, marked { auto: true, src: <hash of the Arabic> }.
   When the Arabic changes, a machine translation is redone; a translation a writer typed is never touched. */
const TRANSLATE_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const textHash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const TRANSLATE_V = "2";   // change it to translate every machine-translated post again (after changing the instructions)
const arHash = (r) => textHash([TRANSLATE_V, r.title, r.summary || "", r.body].join("\n"));
const sameEn = (a, b) => a.title === b.title && (a.summary || "") === (b.summary || "") && JSON.stringify(a.body) === JSON.stringify(b.body);
async function translatePost(env, r) {
  const body = JSON.parse(r.body || "[]");
  const segs = [r.title, r.summary || "-", ...body];   // numbered lines in, numbered lines out: simple for the model to keep
  const res = await env.AI.run(TRANSLATE_MODEL, {
    messages: [
      { role: "system", content: "You translate Moroccan blog posts from Arabic into natural, fluent English for an international audience. "
        + "Keep the meaning, tone, facts, numbers, names and dates exactly; do not add, cut or comment. Write Moroccan place and institution names the way English-language press does. "
        + "Follow the wording of the Arabic on sensitive terms: الصحراء is \"the Sahara\", الصحراء المغربية is \"the Moroccan Sahara\", الأقاليم الجنوبية is \"the Southern Provinces\"; never write \"Western Sahara\" unless the Arabic itself says الصحراء الغربية. "
        + "The input is numbered segments like [1] ... ; segment 1 is the title and segment 2 the summary. A segment that starts with \"## \" is a subheading and one that starts with \"> \" is a quote: keep those markers. "
        + "Answer with exactly the same numbered segments, one per line, in the form [n] translation, and nothing else." },
      { role: "user", content: segs.map((x, i) => `[${i + 1}] ${String(x).replace(/\s+/g, " ")}`).join("\n") },
    ],
    max_tokens: 6000, temperature: 0.2,
  });
  const text = typeof (res && res.response) === "string" ? res.response : JSON.stringify((res && res.response) || "");
  const got = {};
  for (const m of text.matchAll(/^\s*\[(\d+)\]\s*(.+?)\s*$/gm)) got[+m[1]] = m[2];
  const out = segs.map((_, i) => got[i + 1]);
  if (out.some((x) => !x)) throw new Error(`bad translation (${Object.keys(got).length}/${segs.length} segments)`);
  return { title: clean(out[0], 200), summary: out[1] === "-" ? "" : clean(out[1], 400), body: out.slice(2).map((x) => clean(x, 6000)), auto: true, src: arHash(r) };
}
async function translatePending(env, max = 3) {
  if (!env.AI) return 0;
  const { results } = await env.DB.prepare("SELECT id, title, summary, body, en FROM posts WHERE status = 'published' ORDER BY published_at DESC LIMIT 200").all();
  let done = 0;
  for (const r of results) {
    if (done >= max) break;
    const en = r.en ? JSON.parse(r.en) : null;
    if (en && (!en.auto || en.src === arHash(r))) continue;   // written by hand, or already up to date
    if ((await getMeta(env, "tr_fail2_" + r.id)) === arHash(r)) continue;   // this text already failed: wait for an edit
    try {
      const t = await translatePost(env, r);
      await env.DB.prepare("UPDATE posts SET en = ? WHERE id = ?").bind(JSON.stringify(t), r.id).run();
      done++;
    } catch (e) { await setMeta(env, "tr_fail2_" + r.id, arHash(r)); }
  }
  if (done) await setMeta(env, "pending", "1");   // pages are rebuilt on the next tick
  return done;
}

async function tick(env) {
  const last = (await getMeta(env, "last_dispatch")) || "1970-01-01T00:00:00Z";
  const wentLive = await env.DB.prepare("SELECT 1 FROM posts WHERE status = 'published' AND published_at > ? AND published_at <= ? LIMIT 1").bind(last, now()).first();
  await translatePending(env).catch(() => 0);
  if (wentLive || (await getMeta(env, "pending")) === "1") await rebuild(env, "every 10 minutes");
  const dayAgo = new Date(Date.now() - 864e5).toISOString().slice(0, 19) + "Z";
  await env.DB.prepare("DELETE FROM images WHERE created_at < ? AND id NOT IN (SELECT image_id FROM posts WHERE image_id IS NOT NULL)").bind(dayAgo).run();   // photos no post uses
  await env.DB.prepare("DELETE FROM activity WHERE at < ?").bind(new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 19) + "Z").run();
  await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now()).run();
  await env.DB.prepare("DELETE FROM login_fails WHERE at < ?").bind(dayAgo).run();
  await env.DB.prepare("DELETE FROM hits WHERE at < ?").bind(dayAgo).run();
  await env.DB.prepare("DELETE FROM views_daily WHERE day < ?").bind(ago(400 * 864e5).slice(0, 10)).run();
  await env.DB.prepare("DELETE FROM comments WHERE status = 'pending' AND created_at < ?").bind(ago(60 * 864e5)).run();   // never approved
  // only fresh posts are e-mailed: older ones (or ones that went live while e-mail was off) are skipped, never sent late in a pile
  await env.DB.prepare("UPDATE posts SET mailed = 1 WHERE mailed = 0 AND status = 'published' AND published_at <= ?").bind(canMail(env) ? ago(2 * 864e5) : now()).run();
  if (canMail(env)) { await confirmSubscribers(env); await sendNewsletter(env); }
  await env.DB.prepare("DELETE FROM subscribers WHERE confirmed = 0 AND confirm_sent_at IS NOT NULL AND confirm_sent_at < ?").bind(ago(14 * 864e5)).run();
}

/* ---------- newsletter ---------- */
const subLinks = (env, origin, s) => ({
  confirm: `${origin}/api/confirm?t=${s.token}`, unsub: `${origin}/api/unsubscribe?t=${s.token}`,
});
const workerOrigin = (env) => env.PUBLIC_ORIGIN || "https://moroccan-propaganda-api.moroccan-propaganda-api.workers.dev";
function confirmMail(env, s) {
  const l = subLinks(env, workerOrigin(env), s);
  return { to: s.email, subject: "أكّد اشتراكك في نشرة الدعاية المغربية",
    html: mailBox("أكّد اشتراكك", `<p>طلب أحدهم (نتمنى أنه أنت) أن تصلك تدوينات <b>الدعاية المغربية</b> الجديدة على هذا البريد.</p>${mailBtn(l.confirm, "نعم، أرسلوها لي")}<p style="color:#6f6b63;font-size:14px">إن لم تطلب ذلك، تجاهل هذه الرسالة ولن يصلك شيء.</p>`),
    text: `أكّد اشتراكك في نشرة الدعاية المغربية: ${l.confirm}` };
}
// sign-ups that arrived while e-mail was off get their confirmation now (50 per run)
async function confirmSubscribers(env) {
  const { results } = await env.DB.prepare("SELECT id, email, token FROM subscribers WHERE confirmed = 0 AND confirm_sent_at IS NULL LIMIT 50").all();
  if (!results.length) return;
  if (await sendMail(env, results.map((s) => confirmMail(env, s))))
    await env.DB.batch(results.map((s) => env.DB.prepare("UPDATE subscribers SET confirm_sent_at = ? WHERE id = ?").bind(now(), s.id)));
}
// each post that went live is sent once to the confirmed subscribers (up to 500 per run, the rest at the next run)
async function sendNewsletter(env) {
  const p = await env.DB.prepare(`${POST_SELECT} WHERE p.status = 'published' AND p.published_at <= ? AND p.mailed = 0 ORDER BY p.published_at LIMIT 1`).bind(now()).first();
  if (!p) return;
  const after = +(await getMeta(env, "mail_after_" + p.id)) || 0;
  const { results } = await env.DB.prepare("SELECT id, email, token FROM subscribers WHERE confirmed = 1 AND id > ? ORDER BY id LIMIT 500").bind(after).all();
  if (!results.length) { await env.DB.prepare("UPDATE posts SET mailed = 1 WHERE id = ?").bind(p.id).run(); await env.DB.prepare("DELETE FROM meta WHERE k = ?").bind("mail_after_" + p.id).run(); return; }
  const link = `${env.SITE_URL}n/w${p.id}.html`;
  const img = p.image_id ? `<img src="${workerOrigin(env)}/img/${p.image_id}" alt="" style="width:100%;border-radius:10px;margin:0 0 14px">` : "";
  const msgs = results.map((s) => {
    const unsub = subLinks(env, workerOrigin(env), s).unsub;
    return { to: s.email, subject: p.title,
      headers: { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      html: mailBox(htmlEsc(p.title), `${img}${p.summary ? `<p>${htmlEsc(p.summary)}</p>` : ""}<p style="color:#6f6b63;font-size:14px">بقلم ${htmlEsc(p.author_name)}</p>${mailBtn(link, "اقرأ التدوينة")}
        <p style="color:#6f6b63;font-size:13px;margin-top:22px">وصلتك هذه الرسالة لأنك اشتركت في نشرة الدعاية المغربية. <a href="${unsub}" style="color:#6f6b63">إلغاء الاشتراك</a></p>`),
      text: `${p.title}\n\n${p.summary || ""}\n\n${link}\n\nإلغاء الاشتراك: ${unsub}` };
  });
  if (await sendMail(env, msgs)) await setMeta(env, "mail_after_" + p.id, String(results[results.length - 1].id));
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

/* ---------- readers: comments, messages, newsletter ---------- */
async function listComments(req, env) {
  const id = new URL(req.url).searchParams.get("post") || "";
  if (!postIdOk(id)) return err("bad-id");
  const { results } = await env.DB.prepare("SELECT id, name, body, reply, created_at FROM comments WHERE post_id = ? AND status = 'approved' ORDER BY id LIMIT 300").bind(id).all();
  return json({ ok: true, comments: results }, 200, { ...corsFor(req, env), "Cache-Control": "public, max-age=30" });
}
// a filled hidden field, or a form sent within 3 seconds of opening, is a robot: say "ok" and keep nothing
const isRobot = (b) => !!b.website || (Number.isFinite(b.opened) && Date.now() - b.opened < 3000);
async function addComment(req, env) {
  const b = await publicBody(req, env, 6000); if (!b) return err("bad-json");
  const cors = corsFor(req, env);
  if (isRobot(b)) return json({ ok: true }, 200, cors);
  const post = String(b.post || ""), name = clean(b.name, 60), body = clean(b.body, 2000);
  if (!postIdOk(post)) return err("bad-id", 400, cors);
  if (!name || !body || body.length < 2) return err("missing", 400, cors);
  if (linkCount(body) > 2) return err("links", 400, cors);
  if (post.startsWith("w") && !(await env.DB.prepare("SELECT 1 FROM posts WHERE id = ? AND status = 'published' AND published_at <= ?").bind(+post.slice(1), now()).first())) return err("bad-id", 400, cors);
  const ip = await ipHash(req);
  if (await tooMany(env, ip, "comment", 15, 30)) return err("too-many", 429, cors);
  await env.DB.prepare("INSERT INTO comments (post_id, name, body, ip_hash) VALUES (?, ?, ?, ?)").bind(post, name, body, ip).run();
  return json({ ok: true }, 200, cors);
}
async function addMessage(req, env) {
  const b = await publicBody(req, env, 8000); if (!b) return err("bad-json");
  const cors = corsFor(req, env);
  if (isRobot(b)) return json({ ok: true }, 200, cors);
  const name = clean(b.name, 80), email = cleanEmail(b.email), body = clean(b.body, 4000);
  if (!name || !body || body.length < 5) return err("missing", 400, cors);
  if (email && !validEmail(email)) return err("bad-email", 400, cors);
  if (linkCount(body) > 3) return err("links", 400, cors);
  if (await tooMany(env, await ipHash(req), "contact", 10, 60)) return err("too-many", 429, cors);
  await env.DB.prepare("INSERT INTO messages (name, email, body) VALUES (?, ?, ?)").bind(name, email || null, body).run();
  return json({ ok: true }, 200, cors);
}
async function subscribe(req, env) {
  const b = await publicBody(req, env, 2000); if (!b) return err("bad-json");
  const cors = corsFor(req, env);
  if (isRobot(b)) return json({ ok: true }, 200, cors);
  const email = cleanEmail(b.email);
  if (!validEmail(email)) return err("bad-email", 400, cors);
  if (await tooMany(env, await ipHash(req), "subscribe", 30, 60)) return err("too-many", 429, cors);
  const lang = ["ar", "en", "zgh"].includes(b.lang) ? b.lang : "ar";
  const old = await env.DB.prepare("SELECT id, email, token, confirmed, confirm_sent_at FROM subscribers WHERE email = ?").bind(email).first();
  // the same answer whether the address was new or not, so the form never tells who is subscribed
  if (old) {
    if (!old.confirmed && canMail(env) && (!old.confirm_sent_at || Date.parse(old.confirm_sent_at) < Date.now() - 3600000)
      && await sendMail(env, confirmMail(env, old))) await env.DB.prepare("UPDATE subscribers SET confirm_sent_at = ? WHERE id = ?").bind(now(), old.id).run();
    return json({ ok: true, confirm: canMail(env) }, 200, cors);
  }
  const s = { email, token: randomToken() };
  const sent = canMail(env) && await sendMail(env, confirmMail(env, s));
  await env.DB.prepare("INSERT INTO subscribers (email, lang, token, confirm_sent_at) VALUES (?, ?, ?, ?)").bind(email, lang, s.token, sent ? now() : null).run();
  return json({ ok: true, confirm: canMail(env) }, 200, cors);
}
async function confirmSub(req, env) {
  const t = new URL(req.url).searchParams.get("t") || "";
  const r = /^[a-f0-9]{64}$/.test(t) ? await env.DB.prepare("UPDATE subscribers SET confirmed = 1, confirmed_at = COALESCE(confirmed_at, ?) WHERE token = ?").bind(now(), t).run() : null;
  return r && r.meta.changes ? tinyPage("تم تأكيد اشتراكك ✓", "ستصلك تدوينات الدعاية المغربية الجديدة على بريدك. يمكنك إلغاء الاشتراك في أي وقت من أسفل كل رسالة.", env)
    : tinyPage("الرابط غير صالح", "ربما ألغيت اشتراكك، أو انتهت مدة الرابط. يمكنك الاشتراك من جديد من أسفل المدونة.", env);
}
async function unsubscribe(req, env) {
  const t = new URL(req.url).searchParams.get("t") || "";
  const ok = /^[a-f0-9]{64}$/.test(t);
  // opening the link only asks (mail scanners open links on their own); the button, or the mail app's one-click, removes
  if (req.method !== "POST") return tinyPage("إلغاء الاشتراك", "هل تريد ألا تصلك تدوينات الدعاية المغربية على بريدك بعد الآن؟", env,
    ok ? `<form method="post" style="margin:0 0 12px"><button style="font:inherit;font-weight:700;background:#c1121f;color:#fff;border:0;border-radius:999px;padding:10px 22px;cursor:pointer">نعم، ألغِ اشتراكي</button></form>` : "");
  if (ok) await env.DB.prepare("DELETE FROM subscribers WHERE token = ?").bind(t).run();
  if ((req.headers.get("Content-Type") || "").includes("form") && !(await req.text()).includes("One-Click"))
    return tinyPage("تم إلغاء اشتراكك", "لن تصلك رسائل منا بعد الآن. حذفنا بريدك من القائمة.", env);
  return new Response(null, { status: 204 });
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
    await env.DB.prepare("UPDATE users SET email = ?, name = COALESCE(?, name), pass_salt = ?, pass_hash = ?, invite_hash = NULL, invite_expires = NULL, reset_at = NULL WHERE id = ?")
      .bind(email, name, salt, await pbkdf2(password, salt), u.id).run();
    await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id).run();
    return json({ ok: true }, 200, { "Set-Cookie": await startSession(req, env, u.id) });
  }
  // forgotten password: a link by e-mail (valid 1 hour), or, while e-mail is off, a request the admins see.
  // Always the same answer, so the form never tells which addresses have an account.
  if (path === "forgot" && method === "POST") {
    const b = await readJson(req, 2000); if (!b) return err("bad-json");
    if (await tooMany(env, await ipHash(req), "forgot", 5, 60)) return err("too-many", 429);
    const u = await env.DB.prepare("SELECT id, name, email FROM users WHERE email = ? AND active = 1 AND pass_hash IS NOT NULL").bind(cleanEmail(b.email)).first();
    const recent = u && await env.DB.prepare("SELECT 1 FROM activity WHERE user_id = ? AND action IN ('forgot', 'forgot-mail') AND at > ?").bind(u.id, ago(10 * 60000)).first();
    if (u && !recent) {   // once per 10 minutes per account
      let mailed = false;
      if (canMail(env)) {
        const token = randomToken(), link = `${new URL(req.url).origin}/admin#invite=${token}`;
        await env.DB.prepare("UPDATE users SET invite_hash = ?, invite_expires = ? WHERE id = ?").bind(await sha256(token), ago(-3600000), u.id).run();
        mailed = await sendMail(env, { to: u.email, subject: "رابط تغيير كلمة السر — الدعاية المغربية",
          html: mailBox(`مرحباً ${htmlEsc(u.name)}`, `<p>طلبتَ تغيير كلمة السر لحسابك في صفحة الكتّاب. اضغط على الزر واختر كلمة سر جديدة. الرابط صالح لساعة واحدة ويُستعمل مرة واحدة.</p>${mailBtn(link, "اختيار كلمة سر جديدة")}<p style="color:#6f6b63;font-size:14px">إن لم تطلب ذلك، تجاهل هذه الرسالة: كلمة السر الحالية تبقى كما هي.</p>`),
          text: `رابط تغيير كلمة السر (صالح لساعة): ${link}` });
      }
      await env.DB.prepare("UPDATE users SET reset_at = ? WHERE id = ?").bind(mailed ? null : now(), u.id).run();   // shown to the admins
      await logAct(env, u.id, mailed ? "forgot-mail" : "forgot", u.email);
    }
    return json({ ok: true, mail: canMail(env) });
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
  let m;
  // comments a writer may handle: on their own posts (admins: all)
  const mine = isOwner ? "1 = 1" : "c.post_id IN (SELECT 'w' || id FROM posts WHERE author_id = ?)";
  const mineArgs = isOwner ? [] : [me.id];
  if (path === "me" && method === "GET") {
    const c = await env.DB.prepare(`SELECT COUNT(*) AS n FROM comments c WHERE c.status = 'pending' AND ${mine}`).bind(...mineArgs).first();
    const counts = { comments: c.n };
    if (isOwner) {
      counts.messages = (await env.DB.prepare("SELECT COUNT(*) AS n FROM messages WHERE seen = 0").first()).n;
      counts.resets = (await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE reset_at IS NOT NULL AND active = 1").first()).n;
    }
    return json({ ok: true, me, counts });
  }

  // comments
  if (path === "comments" && method === "GET") {
    const status = new URL(req.url).searchParams.get("status") === "approved" ? "approved" : "pending";
    const { results } = await env.DB.prepare(`SELECT c.id, c.post_id, c.name, c.body, c.reply, c.status, c.created_at, p.title FROM comments c
      LEFT JOIN posts p ON 'w' || p.id = c.post_id WHERE c.status = ? AND ${mine} ORDER BY c.id DESC LIMIT 200`).bind(status, ...mineArgs).all();
    return json({ ok: true, comments: results });
  }
  if ((m = path.match(/^comments\/(\d+)$/))) {
    const c = await env.DB.prepare(`SELECT c.id, c.post_id, c.name FROM comments c WHERE c.id = ? AND ${mine}`).bind(+m[1], ...mineArgs).first();
    if (!c) return err("not-found", 404);
    if (method === "DELETE") { await env.DB.prepare("DELETE FROM comments WHERE id = ?").bind(c.id).run(); await logAct(env, me.id, "comment-delete", c.name); return json({ ok: true }); }
    if (method === "PUT") {
      const b = await readJson(req, 6000); if (!b) return err("bad-json");
      const status = b.status === "approved" ? "approved" : "pending";
      await env.DB.prepare("UPDATE comments SET status = ?, reply = ? WHERE id = ?").bind(status, clean(b.reply, 1500), c.id).run();
      await logAct(env, me.id, status === "approved" ? "comment-ok" : "comment-hide", c.name);
      return json({ ok: true });
    }
  }

  // reads per day (writers: their own posts)
  if (path === "stats" && method === "GET") {
    const days = Math.min(365, Math.max(7, +new URL(req.url).searchParams.get("days") || 30));
    const from = ago((days - 1) * 864e5).slice(0, 10);
    const scope = isOwner ? "1 = 1" : "v.post_id IN (SELECT 'w' || id FROM posts WHERE author_id = ?)";
    const daily = (await env.DB.prepare(`SELECT v.day, SUM(v.n) AS n FROM views_daily v WHERE v.day >= ? AND ${scope} GROUP BY v.day ORDER BY v.day`).bind(from, ...mineArgs).all()).results;
    const top = (await env.DB.prepare(`SELECT v.post_id, SUM(v.n) AS n, p.title FROM views_daily v LEFT JOIN posts p ON 'w' || p.id = v.post_id
      WHERE v.day >= ? AND ${scope} GROUP BY v.post_id ORDER BY n DESC LIMIT 10`).bind(from, ...mineArgs).all()).results;
    const first = (await env.DB.prepare("SELECT MIN(day) AS d FROM views_daily").first()).d;
    return json({ ok: true, days, from, daily, top, since: first });
  }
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
      await env.DB.prepare("DELETE FROM comments WHERE post_id = ?").bind("w" + row.id).run();
      await logAct(env, me.id, "delete", row.title);
      if (row.status === "published") later_(rebuild(env, "deleted post"));
      return json({ ok: true });
    }
    if (method === "PUT") {
      const b = await readJson(req); if (!b) return err("bad-json");
      const p = postFromBody(b); const miss = missing(p); if (miss) return err("missing-" + miss);
      if (!isOwner) p.featured = row.featured;
      const prevEn = row.en ? JSON.parse(row.en) : null;   // a machine translation sent back unchanged stays machine-made (so it follows the Arabic)
      if (prevEn && prevEn.auto && p.en && sameEn(prevEn, p.en)) p.en = prevEn;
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

  // owner only: readers' messages, newsletter, activity log, backup and restore
  if (/^(activity|backup|restore|readers|messages|subscribers|translate)/.test(path) && !isOwner) return err("forbidden", 403);
  if (path === "translate" && method === "POST") {   // translate waiting posts now instead of at the next 10-minute tick
    const pid = +new URL(req.url).searchParams.get("preview");   // ?preview=<post id>: show a translation without saving it
    if (pid) {
      const r = await env.DB.prepare("SELECT id, title, summary, body, en FROM posts WHERE id = ?").bind(pid).first();
      if (!r) return err("not-found", 404);
      try { return json({ ok: true, en: await translatePost(env, r) }); } catch (e) { return err("translate-failed: " + e.message, 502); }
    }
    const done = await translatePending(env, 3);
    if (done) await rebuild(env, "translations");
    return json({ ok: true, translated: done });
  }
  if (path === "readers" && method === "GET") {
    const messages = (await env.DB.prepare("SELECT id, name, email, body, seen, created_at FROM messages ORDER BY id DESC LIMIT 200").all()).results;
    const subs = await env.DB.prepare("SELECT SUM(confirmed = 1) AS confirmed, SUM(confirmed = 0) AS waiting FROM subscribers").first();
    return json({ ok: true, messages, subscribers: { confirmed: subs.confirmed || 0, waiting: subs.waiting || 0 }, mail: { on: canMail(env), error: await getMeta(env, "mail_error") } });
  }
  if ((m = path.match(/^messages\/(\d+)$/))) {
    if (method === "DELETE") { await env.DB.prepare("DELETE FROM messages WHERE id = ?").bind(+m[1]).run(); return json({ ok: true }); }
    if (method === "PUT") { await env.DB.prepare("UPDATE messages SET seen = 1 WHERE id = ?").bind(+m[1]).run(); return json({ ok: true }); }
  }
  if (path === "subscribers" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT email, lang, confirmed, created_at FROM subscribers ORDER BY id").all();
    await logAct(env, me.id, "subscribers", `${results.length}`);
    return json({ ok: true, subscribers: results });
  }
  if (path === "restore" && method === "POST") {
    const b = await readJson(req, 8000000); if (!b || !b.backup || !Array.isArray(b.backup.posts)) return err("bad-backup");
    const replace = !!b.replace;
    const users = new Set((await env.DB.prepare("SELECT id FROM users").all()).results.map((u) => u.id));
    let added = 0, replaced = 0, skipped = 0;
    for (const x of b.backup.posts.slice(0, 5000)) {
      const id = Number.isInteger(x.id) && x.id > 0 ? x.id : null;
      const p = postFromBody({ ...x, status: x.status, body: x.body, tags: x.tags, en: x.en && { ...x.en } });
      if (!id || missing(p)) { skipped++; continue; }
      const exists = await env.DB.prepare("SELECT 1 FROM posts WHERE id = ?").bind(id).first();
      if (exists && !replace) { skipped++; continue; }
      const author = users.has(x.author_id) ? x.author_id : me.id;   // a writer who no longer exists: the post goes to you
      const vals = [author, p.status, p.cat, p.title, p.summary, JSON.stringify(p.body), x.image_id || null, p.image_credit, JSON.stringify(p.tags), p.opinion, x.featured ? 1 : 0,
        p.en ? JSON.stringify(p.en) : null, x.created_at || now(), x.updated_at || now(), p.status === "published" ? (x.published_at || now()) : null];
      await env.DB.prepare(`INSERT INTO posts (author_id, status, cat, title, summary, body, image_id, image_credit, tags, opinion, featured, en, created_at, updated_at, published_at, mailed, id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?) ON CONFLICT(id) DO UPDATE SET author_id = excluded.author_id, status = excluded.status, cat = excluded.cat,
        title = excluded.title, summary = excluded.summary, body = excluded.body, image_id = excluded.image_id, image_credit = excluded.image_credit, tags = excluded.tags,
        opinion = excluded.opinion, featured = excluded.featured, en = excluded.en, updated_at = excluded.updated_at, published_at = excluded.published_at`).bind(...vals, id).run();
      exists ? replaced++ : added++;
    }
    // reads: keep the larger count
    const views = b.backup.views && typeof b.backup.views === "object" ? Object.entries(b.backup.views).filter(([k, n]) => postIdOk(k) && Number.isInteger(n) && n >= 0).slice(0, 20000) : [];
    for (let i = 0; i < views.length; i += 50)
      await env.DB.batch(views.slice(i, i + 50).map(([k, n]) => env.DB.prepare("INSERT INTO views (post_id, n) VALUES (?, ?) ON CONFLICT(post_id) DO UPDATE SET n = MAX(n, excluded.n)").bind(k, n)));
    await logAct(env, me.id, "restore", `${added} + ${replaced}`);
    if (added || replaced) later_(rebuild(env, "restore"));
    return json({ ok: true, added, replaced, skipped });
  }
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
    const { results } = await env.DB.prepare(`SELECT u.id, u.email, u.name, u.role, u.headline, u.active, u.pass_hash IS NOT NULL AS joined, u.invite_expires, u.reset_at,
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
      if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...corsFor(req, env), "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" } });
      if (path === "/api/posts" && req.method === "GET") return publicPosts(req, env);
      if (path === "/api/view" && req.method === "POST") return countView(req, env);
      if (path === "/api/comments" && req.method === "GET") return listComments(req, env);
      if (path === "/api/comments" && req.method === "POST") return addComment(req, env);
      if (path === "/api/contact" && req.method === "POST") return addMessage(req, env);
      if (path === "/api/subscribe" && req.method === "POST") return subscribe(req, env);
      if (path === "/api/confirm" && req.method === "GET") return confirmSub(req, env);
      if (path === "/api/unsubscribe") return unsubscribe(req, env);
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
