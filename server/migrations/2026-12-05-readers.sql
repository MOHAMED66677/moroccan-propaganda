-- Run ONCE on a database created before 5 Dec 2026, then run schema.sql (it adds the new tables):
--   npx wrangler d1 execute moroccan-propaganda --remote --file=migrations/2026-12-05-readers.sql
--   npx wrangler d1 execute moroccan-propaganda --remote --file=schema.sql
ALTER TABLE users ADD COLUMN reset_at TEXT;
ALTER TABLE posts ADD COLUMN mailed INTEGER NOT NULL DEFAULT 0;
UPDATE posts SET mailed = 1;   -- posts that already exist are never e-mailed
