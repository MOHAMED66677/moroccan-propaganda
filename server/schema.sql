-- Moroccan Propaganda blog database (Cloudflare D1). Safe to run again.
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE,                       -- login; set by the person when they accept the invite (owner) or by the owner (writers)
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'writer',     -- 'owner' (manages writers, edits every post) or 'writer' (own posts only)
  headline TEXT,                           -- short line under the name, e.g. "كاتب رأي"
  bio TEXT,
  pass_hash TEXT, pass_salt TEXT,          -- PBKDF2-SHA256, never the password itself
  invite_hash TEXT, invite_expires TEXT,   -- one-time link to choose a password
  reset_at TEXT,                           -- asked for a new password while e-mail is off: the admins see it
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',    -- 'draft' or 'published'
  cat TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  body TEXT NOT NULL,                      -- JSON array of paragraphs ("## " subheading, "> " quote)
  image_id INTEGER,
  image_credit TEXT,
  tags TEXT,                               -- JSON array
  opinion INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  en TEXT,                                 -- JSON {title, summary, body} or null
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  published_at TEXT,
  mailed INTEGER NOT NULL DEFAULT 0        -- 1 once sent to the newsletter (or skipped)
);
CREATE INDEX IF NOT EXISTS posts_status ON posts (status, published_at);
CREATE TABLE IF NOT EXISTS images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mime TEXT NOT NULL,
  data BLOB NOT NULL,
  uploader_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE TABLE IF NOT EXISTS login_fails (
  ip_hash TEXT NOT NULL,
  at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
-- Reads: one per visitor per post per day. Only a salted daily fingerprint is kept (no IP), deleted after 2 days.
CREATE TABLE IF NOT EXISTS views (
  post_id TEXT PRIMARY KEY,                -- "w12" for writers' posts, "3" for posts in data.js
  n INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS view_seen (
  hash TEXT PRIMARY KEY,
  day TEXT NOT NULL
);
-- Activity log for admins (who did what, when); kept 180 days.
CREATE TABLE IF NOT EXISTS activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  user_id INTEGER,
  action TEXT NOT NULL,
  target TEXT
);
-- Small settings: when the blog was last rebuilt, and whether a rebuild is waiting.
CREATE TABLE IF NOT EXISTS meta (
  k TEXT PRIMARY KEY,
  v TEXT
);
-- Reads per post per day, for the chart (kept 400 days).
CREATE TABLE IF NOT EXISTS views_daily (
  post_id TEXT NOT NULL,
  day TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (post_id, day)
);
-- Readers' comments: shown only after a writer or admin approves them.
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id TEXT NOT NULL,                   -- "w12" or "3", like views
  name TEXT NOT NULL,
  body TEXT NOT NULL,
  reply TEXT,                              -- optional answer from the writer, shown under the comment
  status TEXT NOT NULL DEFAULT 'pending',  -- 'pending' or 'approved'
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS comments_post ON comments (post_id, status);
-- Messages from the contact form (admins only).
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  body TEXT NOT NULL,
  seen INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
-- Newsletter: an address gets posts only after clicking the confirmation link.
CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  lang TEXT NOT NULL DEFAULT 'ar',
  token TEXT NOT NULL UNIQUE,              -- in the confirm and unsubscribe links
  confirmed INTEGER NOT NULL DEFAULT 0,
  confirm_sent_at TEXT, confirmed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
-- Public forms: how often a visitor (salted fingerprint, no IP) sent one; kept 1 day.
CREATE TABLE IF NOT EXISTS hits (
  ip_hash TEXT NOT NULL,
  kind TEXT NOT NULL,
  at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS hits_ip ON hits (ip_hash, kind, at);
