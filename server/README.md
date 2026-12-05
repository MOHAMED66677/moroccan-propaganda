# Writers' server for the Moroccan Propaganda blog

A Cloudflare Worker + D1 database. It gives the blog a private writing page (`/admin`)
where only invited people can write and publish posts. The blog reads the published
posts from `GET /api/posts` and shows them with the others.

- Nobody can sign up. The owner adds a writer (name + e-mail) and sends them the one-time
  invite link the page shows; the writer chooses their own password (10+ characters).
- Writers see and edit only their own posts. Owners ("مدير") see every post, can mark a post
  as featured, add writers, give a new link (forgotten password) and disable an account.
- Passwords are stored as PBKDF2 hashes; sessions are HttpOnly cookies valid 30 days.
- Photos are shrunk in the browser (max 1600 px) and stored in the database.

## Put it online (once)
Windows note: wrangler fails on the long OneDrive path, so run these from a short copy
(e.g. `C:\mpv\mp-server`).

```
npx wrangler d1 create moroccan-propaganda        # copy the database_id into wrangler.toml
npx wrangler d1 execute moroccan-propaganda --remote --file=schema.sql
npx wrangler deploy                                # prints the server address
node owner-invite.mjs --remote https://<server address>   # one-time link for the owner account
```
Then put the server address in `SITE.api` in `js/data.js`, run `node build.mjs` and publish the blog.

## Try it on your computer
```
npx wrangler d1 execute moroccan-propaganda --local --persist-to C:/mpv/mpstate --file=schema.sql
npx wrangler dev --port 8787 --persist-to C:/mpv/mpstate
node owner-invite.mjs --local http://127.0.0.1:8787 --persist-to C:/mpv/mpstate
```
The blog on `localhost` reads posts from `http://localhost:8787` automatically.

## Instant page updates (optional, once)
After a change readers can see, the server asks GitHub to run the "Rebuild with writers' posts" task, so new
posts get their own page (share previews, Google) within about two minutes. It needs a GitHub key that only
allows starting that task:

1. GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
2. Repository access: only `MOHAMED66677/moroccan-propaganda`. Permissions → Actions: **Read and write**. Nothing else.
3. Copy the token, then in a terminal in the short server folder (`C:\mpv\mp-server`):
   `npx wrangler secret put GITHUB_TOKEN` and paste it when asked.

The writing page's "النشاط" tab shows whether it works. Without the key everything else still works; pages then
wait for the scheduled rebuild.

## Readers (comments, contact, newsletter), statistics, restore
- **Comments** under every post. A comment shows on the blog only after the post's writer or an admin approves it
  (tab «التعليقات»), and they can add a reply. Robots are stopped by a hidden field, a 3-second minimum and a limit of
  5 comments per visitor per 30 minutes; only a salted fingerprint of the visitor is kept, never the IP.
- **Contact form** («راسلنا», footer of every page): messages go to the admins (tab «القرّاء»).
- **Newsletter** (footer of every page): an address receives posts only after clicking the confirmation link. Each new
  post is sent once, within 10 minutes of going live. Admins can download the list (CSV). Every e-mail has an unsubscribe link.
- **Statistics** (tab «الإحصاءات»): reads per day for 7, 30 or 90 days, and the most read posts. Writers see their own.
- **Restore** (tab «النشاط»): load a backup file; missing posts come back, existing ones are replaced only if you tick it.
- **Forgotten password** (login page): an e-mailed link valid 1 hour; while e-mail is off, the request shows in «الكتّاب».

Update an existing database once (5 Dec 2026), then deploy:
```
npx wrangler d1 execute moroccan-propaganda --remote --file=migrations/2026-12-05-readers.sql
npx wrangler d1 execute moroccan-propaganda --remote --file=schema.sql
npx wrangler deploy
```

## Switch on e-mail (optional, once)
Without it everything works, but nothing is e-mailed: password requests go to the admins and newsletter sign-ups wait
(they get their confirmation as soon as e-mail is on).
1. Create an account at resend.com and add a domain you own (Resend shows the DNS lines to add, e.g. in Cloudflare).
2. In `wrangler.toml`, set `MAIL_FROM` to an address on that domain (remove the `#`).
3. In the short server folder: `npx wrangler secret put RESEND_API_KEY` and paste the key Resend gives you, then `npx wrangler deploy`.

The «القرّاء» tab shows whether it works.

## Every 10 minutes (Cloudflare cron)
Publishes the pages of scheduled posts whose time has come, starts a rebuild that was waiting, sends new posts to the
newsletter, deletes photos no post uses (after a day), activity older than 180 days, comments never approved (60 days),
unconfirmed sign-ups (14 days after the confirmation e-mail), expired logins and old failed-login records.
