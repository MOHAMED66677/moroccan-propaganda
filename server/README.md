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

## Every 10 minutes (Cloudflare cron)
Publishes the pages of scheduled posts whose time has come, starts a rebuild that was waiting, deletes photos no
post uses (after a day), activity older than 180 days, expired logins and old failed-login records.
