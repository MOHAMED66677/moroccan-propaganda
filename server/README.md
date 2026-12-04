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
