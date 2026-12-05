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
  published_at TEXT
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
