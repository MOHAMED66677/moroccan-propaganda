/*
  Reads every Arabic post aloud with a Moroccan neural voice (Microsoft Azure Speech) and saves it
  as audio/<id>.mp3, so the «استمع» button works the same on every phone and computer.
  Run before build.mjs:   AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=... node tools/audio.mjs
  - Only posts that are new or whose text changed are sent (audio/index.json keeps a hash of each text).
  - Audio of a deleted post is removed.
  - Without a key it does nothing, so the build never depends on it.
*/
import fs from "node:fs";
import crypto from "node:crypto";

const KEY = String(process.env.AZURE_SPEECH_KEY || "").trim();
const REGION = String(process.env.AZURE_SPEECH_REGION || "").trim();
const VOICE = process.env.AZURE_SPEECH_VOICE || "ar-MA-JamalNeural";   // or ar-MA-MounaNeural
const DIR = "audio/";
if (!KEY || !REGION) { console.log("audio: no Azure key, skipped"); process.exit(0); }

const src = fs.readFileSync("js/data.js", "utf8");
const { SITE, ARTICLES } = new Function(`${src}; return { SITE, ARTICLES };`)();

async function writersPosts() {
  const r = await fetch(SITE.api.replace(/\/$/, "") + "/api/posts", { signal: AbortSignal.timeout(20000) });
  const d = await r.json();
  if (!r.ok || !d.ok) throw new Error("server answered " + r.status);
  return d.posts.map((p) => ({ ...p, body: (p.body || []).flatMap((x) => String(x).split(/\n+/)) }));
}

const clean = (s) => String(s || "").replace(/^##\s+/, "").replace(/^>\s+/, "").replace(/\s+/g, " ").trim();
const xml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
// what is read: title, summary, then each paragraph, with a pause between them
const parts = (a) => [a.title, a.summary, ...(a.body || [])].map(clean).filter(Boolean);

// requests of at most ~2500 characters, cut between paragraphs; the MP3 pieces are joined end to end
function chunks(list) {
  const out = []; let cur = [];
  for (const p of list) {
    if (cur.length && cur.join(" ").length + p.length > 2500) { out.push(cur); cur = []; }
    cur.push(p);
  }
  if (cur.length) out.push(cur);
  return out;
}

async function speak(paras) {
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="ar-MA"><voice name="${VOICE}">`
    + paras.map((p) => `<p>${xml(p)}</p><break time="500ms"/>`).join("") + "</voice></speak>";
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST", body: ssml, signal: AbortSignal.timeout(120000),
      headers: { "Ocp-Apim-Subscription-Key": KEY, "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "moroccan-propaganda-build" },
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    if ((r.status === 429 || r.status >= 500) && attempt < 5) { await new Promise((z) => setTimeout(z, 4000 * attempt)); continue; }
    throw new Error(`Azure answered ${r.status} ${await r.text().catch(() => "")}`.trim());
  }
}

let writers;
try { writers = await writersPosts(); }
catch (e) { console.log("audio: writing page not reachable (" + e.message + "), nothing changed"); process.exit(0); }   // never delete audio because of an outage
const posts = [...ARTICLES.filter((a) => SITE.showSamples || !a.sample), ...writers];
fs.mkdirSync(DIR, { recursive: true });
const indexFile = DIR + "index.json";
const old = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, "utf8")) : {};
const index = {};
let made = 0, failed = 0;
for (const a of posts) {
  const id = String(a.id), list = parts(a);
  if (!list.length) continue;
  const hash = crypto.createHash("md5").update(VOICE + "\n" + list.join("\n")).digest("hex").slice(0, 10);
  if (old[id] === hash && fs.existsSync(DIR + id + ".mp3")) { index[id] = hash; continue; }
  try {
    const bufs = [];
    for (const c of chunks(list)) bufs.push(await speak(c));
    fs.writeFileSync(DIR + id + ".mp3", Buffer.concat(bufs));
    index[id] = hash; made++;
    console.log(`audio: ${id} read (${list.join(" ").length} characters)`);
  } catch (e) {
    failed++; console.error(`audio: ${id} failed: ${e.message}`);
    if (old[id] && fs.existsSync(DIR + id + ".mp3")) index[id] = old[id];   // keep the previous reading
  }
}
for (const f of fs.readdirSync(DIR)) {   // audio of posts that no longer exist
  if (f.endsWith(".mp3") && !index[f.slice(0, -4)]) fs.rmSync(DIR + f);
}
fs.writeFileSync(indexFile, JSON.stringify(index) + "\n");
console.log(`audio: ${made} new, ${Object.keys(index).length} in all${failed ? `, ${failed} failed` : ""}`);
