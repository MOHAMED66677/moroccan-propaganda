/*
  Reads every Arabic post aloud and saves it as audio/<id>.mp3, so the «استمع» button
  works the same on every phone and computer (device voices often can't read Arabic).
  Voice: Piper (free, open source, runs on the machine that builds), Arabic voice ar_JO-kareem-medium.
  Run before build.mjs:   PIPER_VOICE=path/to/ar_JO-kareem-medium.onnx node tools/audio.mjs
    (PIPER_PYTHON=... to use another Python; it needs:  pip install piper-tts lameenc)
  - Only posts that are new or whose text changed are read (audio/index.json keeps a hash of each text).
  - Audio of a deleted post is removed.
  - Without a voice file it does nothing, so the build never depends on it.
*/
import fs from "node:fs";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const VOICE = process.env.PIPER_VOICE || "";
const PY = process.env.PIPER_PYTHON || "python";
const VOICE_ID = "piper-ar_JO-kareem-medium-1";   // change it to read every post again
const DIR = "audio/";
if (!VOICE || !fs.existsSync(VOICE)) { console.log("audio: no Piper voice file, skipped"); process.exit(0); }

const src = fs.readFileSync("js/data.js", "utf8");
const { SITE, ARTICLES } = new Function(`${src}; return { SITE, ARTICLES };`)();

async function writersPosts() {
  const r = await fetch(SITE.api.replace(/\/$/, "") + "/api/posts", { signal: AbortSignal.timeout(20000) });
  const d = await r.json();
  if (!r.ok || !d.ok) throw new Error("server answered " + r.status);
  return d.posts.map((p) => ({ ...p, body: (p.body || []).flatMap((x) => String(x).split(/\n+/)) }));
}

const clean = (s) => String(s || "").replace(/^##\s+/, "").replace(/^>\s+/, "").replace(/\s+/g, " ").trim();
// what is read: title, summary, then each paragraph
const parts = (a) => [a.title, a.summary, ...(a.body || [])].map(clean).filter(Boolean);

let writers;
try { writers = await writersPosts(); }
catch (e) { console.log("audio: writing page not reachable (" + e.message + "), nothing changed"); process.exit(0); }   // never delete audio because of an outage
const posts = [...ARTICLES.filter((a) => SITE.showSamples || !a.sample), ...writers];

fs.mkdirSync(DIR, { recursive: true });
const indexFile = DIR + "index.json";
const old = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, "utf8")) : {};
const index = {}, jobs = [], hashes = {};
for (const a of posts) {
  const id = String(a.id), list = parts(a);
  if (!list.length) continue;
  const hash = crypto.createHash("md5").update(VOICE_ID + "\n" + list.join("\n")).digest("hex").slice(0, 10);
  if (old[id] === hash && fs.existsSync(DIR + id + ".mp3")) { index[id] = hash; continue; }
  if (old[id] && fs.existsSync(DIR + id + ".mp3")) index[id] = old[id];   // keep the previous reading until the new one is made
  jobs.push({ id, out: DIR + id + ".mp3", parts: list }); hashes[id] = hash;
}
if (jobs.length) {
  const tmp = DIR + ".jobs.json";
  fs.writeFileSync(tmp, JSON.stringify(jobs));
  const start = Date.now() - 2000;
  const r = spawnSync(PY, ["tools/piper_read.py", tmp, VOICE], { stdio: "inherit", env: { ...process.env, PYTHONUTF8: "1" } });
  fs.rmSync(tmp, { force: true });
  for (const j of jobs) {   // a reading counts only if its file was (re)written just now
    if (fs.existsSync(j.out) && fs.statSync(j.out).mtimeMs >= start) index[j.id] = hashes[j.id];
    else console.error(`audio: ${j.id} failed`);
  }
  if (r.status !== 0) console.error("audio: Piper stopped with an error");
}
for (const f of fs.readdirSync(DIR)) {   // audio of posts that no longer exist
  if (f.endsWith(".mp3") && !index[f.slice(0, -4)]) fs.rmSync(DIR + f);
}
fs.writeFileSync(indexFile, JSON.stringify(index) + "\n");
console.log(`audio: ${jobs.length} read, ${Object.keys(index).length} in all`);
