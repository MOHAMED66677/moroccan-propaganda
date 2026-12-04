// Creates the one-time link for the blog owner's account (the person who then invites the writers).
// Usage:  node owner-invite.mjs --remote https://<worker address>
//         node owner-invite.mjs --local http://127.0.0.1:8787 [--persist-to C:/mpv/mpstate]
// The link is valid 7 days; it lets the owner choose their own name, e-mail and password.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const where = args.includes("--remote") ? "--remote" : "--local";
const base = args.find((a) => /^https?:\/\//.test(a));
if (!base) { console.error("Give the server address, e.g. node owner-invite.mjs --remote https://moroccan-propaganda-api.example.workers.dev"); process.exit(1); }
const persist = args.includes("--persist-to") ? ["--persist-to", args[args.indexOf("--persist-to") + 1]] : [];

const token = crypto.randomBytes(32).toString("hex");
const hash = crypto.createHash("sha256").update(token).digest("hex");
const expires = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 19) + "Z";
const sql = `INSERT INTO users (name, role, invite_hash, invite_expires) VALUES ('صاحب المدونة', 'owner', '${hash}', '${expires}');`;
const file = path.join(os.tmpdir(), `owner-invite-${process.pid}.sql`);
fs.writeFileSync(file, sql);
try {
  execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", ["--yes", "wrangler@4", "d1", "execute", "moroccan-propaganda", where, ...persist, "--file", file], { stdio: "inherit", shell: process.platform === "win32" });
} finally { fs.unlinkSync(file); }
console.log("\nOwner link (valid 7 days, works once):\n" + base.replace(/\/$/, "") + "/admin#invite=" + token + "\n");
