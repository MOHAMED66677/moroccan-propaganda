/* الخطّارة (The khettara): a 2D game about water and drought, drawn as a paper-cut lightbox.
   Style (after the Lemo-Opuscar "Paper-cut Lightbox" grammar): flat sheets of cut card stacked in depth,
   back layers light and warm, front almost black, a warm backlight glowing through the paper, soft shadows
   between sheets, windows burning through holes. One accent colour: the water.
   Play: water comes from the aquifer under the mountain through the khettara (an underground channel) to the
   basin, then along the seguia. Open ONE garden gate at a time (the oasis "tour d'eau"), clear sand from the
   shafts, patch leaks, don't let a garden overflow. Each night the aquifer gives less: you can't save
   everything, so choose. Short real facts about Morocco's water between nights. Loaded only on the game page. */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- the world, in units of an 800 × 600 box ---------- */
const VW = 800, VH = 600, VIEW_H = 500, TOP = 60;   // the box shows world y from −60 to 440
const surfY = (x) => (x < 330 ? 250 + 80 * (x / 330) : 330);
const TUNNEL = [[96, 352], [190, 359], [280, 366], [372, 372], [412, 348]];
const SHAFTS = [165, 245, 322];
const BASIN = { x0: 396, x1: 456, y0: 331, y1: 352 };
const CANAL_Y = 341, CANAL_END = 792;
const GARDENS = [512, 597, 682, 767];
const GATE_DX = -30;
const AQ = { x: 64, y: 352 };
const NIGHTS = [   // water per second from the aquifer, evaporation per garden, events
  { supply: 9.5, evap: .03, clog: [9, 14], leak: [11, 16] },
  { supply: 8.4, evap: .036, clog: [8, 12], leak: [9, 14] },
  { supply: 7.3, evap: .042, clog: [7, 11], leak: [8, 12] },
  { supply: 6.4, evap: .048, clog: [6, 10], leak: [7, 11] },
  { supply: 5.6, evap: .054, clog: [5, 9], leak: [6, 10] },
];
const NIGHT_LEN = 45, DROP = .03;
// the colour ladder: dusk desert, warm light, one accent (water)
const C = { sky: "#f0c890", far: "#d79a66", ksar: "#b06a42", mid: "#6a3020", front: "#1e0e08", light: "#ffd080", water: "#8fe8ff", sand: "#e8b874" };

// polyline helpers
function poly(pts) {
  const seg = []; let len = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
  return { pts, seg, len, at(s) {
    s = clamp(s, 0, len);
    for (let i = 0; i < seg.length; i++) { if (s <= seg[i]) { const t = s / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; } s -= seg[i]; }
    return pts[pts.length - 1];
  } };
}
const TP = poly(TUNNEL);
const tunnelYAt = (x) => { for (let i = 1; i < TUNNEL.length; i++) if (x <= TUNNEL[i][0]) { const [a, b] = [TUNNEL[i - 1], TUNNEL[i]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return TUNNEL[TUNNEL.length - 1][1]; };
const shaftS = SHAFTS.map((x) => { let best = 0, bd = 1e9; for (let s = 0; s < TP.len; s += 1) { const p = TP.at(s); const d = Math.abs(p[0] - x); if (d < bd) { bd = d; best = s; } } return best; });

export function start(box, T, opts) {
  const coarse = matchMedia("(pointer: coarse)").matches;
  box.innerHTML = `<div class="r-stage k-stage"><canvas class="r-canvas" aria-label="${T.khet[0]}"></canvas>
      <div class="k-hud"><span class="k-night"></span><span class="k-eff"></span><span class="k-palms"></span></div>
      <div class="k-time"><i></i></div>
      <button class="t-mute" type="button" aria-label="${T.teaSound}" title="${T.teaSound}" aria-pressed="false">♪</button>
      <div class="t-word" aria-live="polite"></div><div class="r-over"></div></div>
    <p class="g-muted r-help">${coarse ? T.khetTouch : T.khetMouse}</p>`;
  const stage = box.querySelector(".k-stage"), canvas = stage.querySelector("canvas"), g = canvas.getContext("2d");
  const over = stage.querySelector(".r-over"), word = stage.querySelector(".t-word"), muteBtn = stage.querySelector(".t-mute");
  const hudN = stage.querySelector(".k-night"), hudE = stage.querySelector(".k-eff"), hudP = stage.querySelector(".k-palms"), bar = stage.querySelector(".k-time i");

  /* ---------- size: the box keeps 4:3, scaled to the stage ---------- */
  let W = 0, H = 0, dpr = 1, sc = 1, ox = 0, oy = 0, L = null;
  function resize() {
    const r = stage.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    sc = Math.min(W / VW, H / VIEW_H); ox = (W - VW * sc) / 2; oy = (H - VIEW_H * sc) / 2 + TOP * sc;
    L = buildLayers();
  }

  /* ---------- paper sheets, drawn once per size ---------- */
  function sheetCanvas() { const c = document.createElement("canvas"); c.width = Math.round((VW + 40) * sc * dpr); c.height = Math.round((VIEW_H + 40) * sc * dpr); const x = c.getContext("2d"); x.setTransform(sc * dpr, 0, 0, sc * dpr, 20 * sc * dpr, (20 + TOP) * sc * dpr); return [c, x]; }
  function finish(x, path, col, rim, shade) {   // flat colour, fibre grain, warm top rim, dark bottom edge, soft shadow onto the sheet behind
    x.save(); x.shadowColor = "rgba(20,6,0,.45)"; x.shadowBlur = 14 * sc * dpr; x.shadowOffsetY = 5 * sc * dpr;
    x.fillStyle = col; x.fill(path); x.restore();
    x.save(); x.clip(path);
    for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? "255,240,210" : "40,15,0"},${Math.random() * .07})`; x.fillRect(Math.random() * VW, Math.random() * VH, 1.6, 1.6); }
    x.restore();
    x.save(); x.translate(0, 1.6); x.strokeStyle = rim; x.lineWidth = 1.6; x.globalAlpha = .8; x.stroke(path); x.restore();
    x.save(); x.clip(path); x.translate(0, -2.4); x.strokeStyle = shade; x.lineWidth = 3; x.globalAlpha = .5; x.stroke(path); x.restore();
  }
  function buildLayers() {
    // sky: one pale sheet; the backlight glows through it, the moon is a hole
    const [sky, s] = sheetCanvas();
    s.fillStyle = C.sky; s.fillRect(-20, -TOP - 20, VW + 40, VH + 40);
    const glow = s.createRadialGradient(610, 110, 10, 610, 110, 520);
    glow.addColorStop(0, "rgba(255,236,190,.95)"); glow.addColorStop(.4, "rgba(255,214,150,.35)"); glow.addColorStop(1, "rgba(160,80,40,.25)");
    s.fillStyle = glow; s.fillRect(-20, -TOP - 20, VW + 40, VH + 40);
    for (let i = 0; i < 70; i++) { const x = Math.random() * VW, y = rnd(-TOP, 300), r = rnd(20, 70), m = s.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, `rgba(255,250,230,${rnd(.04, .1)})`); m.addColorStop(1, "rgba(255,250,230,0)"); s.fillStyle = m; s.fillRect(x - r, y - r, r * 2, r * 2); }   // pulp mottling
    // far dunes
    const [far, f] = sheetCanvas(); const pd = new Path2D();
    pd.moveTo(-20, 250); for (let x = -20; x <= VW + 20; x += 20) pd.lineTo(x, 238 + Math.sin(x * .012) * 22 + Math.sin(x * .031) * 8); pd.lineTo(VW + 20, VH + 20); pd.lineTo(-20, VH + 20); pd.closePath();
    finish(f, pd, C.far, "#ffe3b0", "#7a3a1a");
    // the ksar: towers with crenellations, windows cut through (lit later)
    const [ksar, k] = sheetCanvas(); const pk = new Path2D();
    pk.moveTo(430, 330); pk.lineTo(430, 238);
    const towers = [[430, 470, 196], [470, 560, 226], [560, 600, 182], [600, 700, 216], [700, 742, 190], [742, 800, 230]];
    towers.forEach(([a, b, top]) => { pk.lineTo(a, top); for (let x = a; x < b; x += 10) { pk.lineTo(x, top); pk.lineTo(x, top - 7); pk.lineTo(Math.min(x + 5, b), top - 7); pk.lineTo(Math.min(x + 5, b), top); } pk.lineTo(b, top); });
    pk.lineTo(820, 330); pk.closePath();
    finish(k, pk, C.ksar, "#ffd9a0", "#4a1a0a");
    const wins = [];
    [[448, 214], [448, 238], [500, 244], [530, 244], [515, 268], [580, 204], [580, 230], [628, 236], [660, 236], [645, 262], [720, 210], [720, 236], [770, 248], [770, 272]].forEach(([x, y]) => wins.push({ x, y }));
    k.save(); k.globalCompositeOperation = "destination-out"; wins.forEach((w) => { k.beginPath(); k.moveTo(w.x - 5, w.y + 9); k.lineTo(w.x - 5, w.y); k.arc(w.x, w.y, 5, Math.PI, 0); k.lineTo(w.x + 5, w.y + 9); k.closePath(); k.fill(); }); k.restore();
    // mid: the mountain on the left and a far palm grove
    const [mid, m] = sheetCanvas(); const pm = new Path2D();
    pm.moveTo(-20, 330); pm.lineTo(-20, 110); pm.lineTo(40, 96); pm.lineTo(70, 112); pm.lineTo(118, 74); pm.lineTo(165, 122); pm.lineTo(205, 110); pm.lineTo(262, 176); pm.lineTo(330, 250); pm.lineTo(360, 330); pm.closePath();
    finish(m, pm, C.mid, "#ffb878", "#200804");
    const grove = new Path2D();
    [[350, 300], [385, 288], [418, 304]].forEach(([x, y]) => { grove.moveTo(x - 2, 334); grove.lineTo(x - 1, y); grove.lineTo(x + 1, y); grove.lineTo(x + 2, 334); grove.closePath(); for (let a = 0; a < 7; a++) { const an = -Math.PI / 2 + (a - 3) * .42; grove.moveTo(x, y); grove.quadraticCurveTo(x + Math.cos(an) * 16, y + Math.sin(an) * 16 - 4, x + Math.cos(an) * 26, y + Math.sin(an) * 26 + 8); grove.lineTo(x + Math.cos(an) * 22, y + Math.sin(an) * 22 + 6); grove.closePath(); } });
    finish(m, grove, C.mid, "#ffb878", "#200804");
    // front: the ground, near black, with the khettara, shafts, basin and seguia cut out of it
    const [front, fr] = sheetCanvas(); const pf = new Path2D();
    pf.moveTo(-20, 250); for (let x = 0; x <= 330; x += 10) pf.lineTo(x, surfY(x)); pf.lineTo(VW + 20, 330); pf.lineTo(VW + 20, VH + 20); pf.lineTo(-20, VH + 20); pf.closePath();
    finish(fr, pf, C.front, "#ffcf8a", "#000");
    fr.save(); fr.globalCompositeOperation = "destination-out"; fr.lineCap = "round"; fr.lineJoin = "round";
    fr.lineWidth = 16; fr.beginPath(); TUNNEL.forEach(([x, y], i) => (i ? fr.lineTo(x, y) : fr.moveTo(x, y))); fr.stroke();
    SHAFTS.forEach((x) => { fr.lineWidth = 9; fr.beginPath(); fr.moveTo(x, surfY(x) - 2); fr.lineTo(x, tunnelYAt(x)); fr.stroke(); });
    fr.beginPath(); fr.ellipse(AQ.x, AQ.y, 44, 22, 0, 0, Math.PI * 2); fr.fill();
    fr.fillRect(BASIN.x0, BASIN.y0 - 2, BASIN.x1 - BASIN.x0, BASIN.y1 - BASIN.y0 + 2);
    fr.lineWidth = 10; fr.beginPath(); fr.moveTo(BASIN.x1, CANAL_Y); fr.lineTo(CANAL_END, CANAL_Y); fr.stroke();
    fr.restore();
    // the cut interiors: dark earth seen through the holes
    const [cuts, cu] = sheetCanvas();
    cu.fillStyle = "#3a1a0c"; cu.lineCap = "round"; cu.lineJoin = "round";
    cu.strokeStyle = "#3a1a0c"; cu.lineWidth = 16; cu.beginPath(); TUNNEL.forEach(([x, y], i) => (i ? cu.lineTo(x, y) : cu.moveTo(x, y))); cu.stroke();
    SHAFTS.forEach((x) => { cu.lineWidth = 9; cu.beginPath(); cu.moveTo(x, surfY(x) - 2); cu.lineTo(x, tunnelYAt(x)); cu.stroke(); });
    cu.beginPath(); cu.ellipse(AQ.x, AQ.y, 44, 22, 0, 0, Math.PI * 2); cu.fill();
    cu.fillRect(BASIN.x0, BASIN.y0 - 2, BASIN.x1 - BASIN.x0, BASIN.y1 - BASIN.y0 + 2);
    cu.lineWidth = 10; cu.beginPath(); cu.moveTo(BASIN.x1, CANAL_Y); cu.lineTo(CANAL_END, CANAL_Y); cu.stroke();
    // shaft mounds: little rings of dug earth on the surface, part of the front sheet
    const mounds = new Path2D();
    SHAFTS.forEach((x) => { const y = surfY(x); mounds.moveTo(x - 20, y + 1); mounds.quadraticCurveTo(x - 12, y - 12, x - 6, y - 1); mounds.lineTo(x - 6, y + 1); mounds.closePath(); mounds.moveTo(x + 6, y + 1); mounds.lineTo(x + 6, y - 1); mounds.quadraticCurveTo(x + 12, y - 12, x + 20, y + 1); mounds.closePath(); });
    finish(fr, mounds, C.front, "#ffcf8a", "#000");
    return { sky, far, ksar, mid, cuts, front, wins };
  }
  function blit(c, depth) { g.drawImage(c, ox - 20 * sc + cam.x * depth, oy - (20 + TOP) * sc + cam.y * depth, (VW + 40) * sc, (VIEW_H + 40) * sc); }

  /* ---------- sound: a soft water bed and paper/chime cues (off until ♪) ---------- */
  let ac = null, bedGain = null, muted = true;
  function audioOn() {
    if (ac) return;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 900; f.Q.value = .8;
      bedGain = ac.createGain(); bedGain.gain.value = 0; src.connect(f).connect(bedGain).connect(ac.destination); src.start();
    } catch (e) { ac = null; }
  }
  function chime(freqs, vol = .12, dur = .9) {
    if (!ac || muted) return;
    freqs.forEach((fq, i) => { const o = ac.createOscillator(), gn = ac.createGain(), t0 = ac.currentTime + i * .09; o.type = "sine"; o.frequency.value = fq; gn.gain.setValueAtTime(vol, t0); gn.gain.exponentialRampToValueAtTime(.001, t0 + dur); o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + dur); });
  }
  muteBtn.onclick = (e) => { e.stopPropagation(); audioOn(); muted = !muted; muteBtn.classList.toggle("on", !muted); muteBtn.setAttribute("aria-pressed", String(!muted)); if (ac && ac.state === "suspended") ac.resume(); };

  /* ---------- game state ---------- */
  const BEST = "mpg-khet-best";
  let best = +(localStorage.getItem(BEST) || 0);
  let state = "intro", night = 0, tLeft = NIGHT_LEN, gardens, gate = -1, drops = [], splashes = [], clogs, leaks, digs, absorbed = 0, wasted = 0;
  let nextClog = 0, nextLeak = 0, spawnAcc = 0, lit = 0, score = 0, time = 0;
  const cam = { x: 0, y: 0 };
  function reset() {
    gardens = GARDENS.map((x) => ({ x, wet: .8, health: 1, dead: false, sway: Math.random() * 6 }));
    night = 0; absorbed = 0; wasted = 0; score = 0;
  }
  function beginNight() {
    const N = NIGHTS[night]; tLeft = NIGHT_LEN; if (night === 0 || (gate >= 0 && gardens[gate].dead)) gate = -1; drops = []; splashes = []; clogs = [false, false, false]; leaks = []; digs = [];
    nextClog = rnd(...N.clog); nextLeak = rnd(...N.leak); spawnAcc = 0;
    state = "play"; over.hidden = true; over.innerHTML = ""; hud();
    say(`${T.khetNight} ${night + 1}`, "ok");
  }
  const eff = () => (absorbed + wasted ? absorbed / (absorbed + wasted) : 1);
  function hud() {
    hudN.textContent = `${T.khetNight} ${night + 1}/5`;
    hudE.textContent = `💧 ${Math.round(eff() * 100)}%`;
    hudP.textContent = "🌴".repeat(gardens.filter((g) => !g.dead).length) + "·".repeat(gardens.filter((g) => g.dead).length);
  }
  function say(text, cls) { word.textContent = text; word.className = "t-word on " + (cls || ""); clearTimeout(say.t); say.t = setTimeout(() => { word.className = "t-word"; }, 1100); }

  /* ---------- input: tap a garden (open its gate), a shaft (clear sand), a leak (patch) ---------- */
  function toWorld(e) { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) - ox) / sc, ((e.clientY - r.top) - oy) / sc]; }
  canvas.addEventListener("pointerdown", (e) => {
    if (state !== "play") return;
    if (ac && ac.state === "suspended") ac.resume();
    const [x, y] = toWorld(e), R = coarse ? 34 : 24;
    const lk = leaks.findIndex((l) => Math.hypot(l.x - x, CANAL_Y - y) < R);
    if (lk >= 0) { leaks.splice(lk, 1); chime([660, 990], .08, .4); say(T.khetPatched, "ok"); return; }
    const sh = SHAFTS.findIndex((sx, i) => clogs[i] && Math.abs(sx - x) < R && y > surfY(sx) - 40 && y < tunnelYAt(sx) + 20);
    if (sh >= 0) { if (!digs.some((d) => d.i === sh)) digs.push({ i: sh, t: 0 }); chime([440], .06, .25); return; }
    const gi = gardens.findIndex((gd) => Math.abs(gd.x - x) < 42 && y > 150 && y < 372);
    if (gi >= 0 && !gardens[gi].dead) { gate = gate === gi ? -1 : gi; chime([523 + gi * 60], .07, .35); }
  });

  /* ---------- screens ---------- */
  function intro() {
    state = "intro"; over.hidden = false;
    over.innerHTML = `<div class="r-card k-card"><h2>${T.khet[0]}</h2><p>${T.khetHow}</p>${best ? `<p class="g-muted">${T.runBest}: <b>${best}</b></p>` : ""}<button class="btn-dark" data-go>${T.khetStart}</button></div>`;
    over.querySelector("[data-go]").onclick = () => { reset(); beginNight(); };
  }
  function endNight() {
    const alive = gardens.filter((gd) => !gd.dead).length;
    score += alive * 50 + Math.round(eff() * 60);
    if (!alive) return gameOver(false);
    if (night === 4) return gameOver(true);
    state = "between"; over.hidden = false;
    over.innerHTML = `<div class="r-card k-card"><p class="k-kicker">${T.khetDawn} ${night + 1}</p><h2>${T.khetFactTitle}</h2><p>${T.khetFacts[night]}</p>
      <p class="g-muted">${T.khetNext}</p><button class="btn-dark" data-go>${T.khetContinue}</button></div>`;
    over.querySelector("[data-go]").onclick = () => { night++; gardens.forEach((gd) => { if (!gd.dead) gd.wet = Math.max(gd.wet, .6); }); beginNight(); };   // the night's rest: living gardens start the next night watered
    chime([392, 523, 659], .08, 1.2);
  }
  function gameOver(survived) {
    state = "over";
    const alive = gardens.filter((gd) => !gd.dead).length;
    if (survived) score += 200;
    const record = score > best;
    if (record) { best = score; try { localStorage.setItem(BEST, String(best)); } catch (e) {} }
    over.hidden = false;
    over.innerHTML = `<div class="r-card k-card"><h2>${survived ? T.khetSurvived : T.khetDry}</h2><p class="r-big">${score}</p>
      <p>${T.khetPalmsLeft}: <b>${alive}/4</b> · ${T.khetEfficiency}: <b>${Math.round(eff() * 100)}%</b><br>${T.runBest}: <b>${best}</b></p>
      <p class="k-tip">${T.khetTip}</p>
      <div class="g-actions" style="justify-content:center"><button class="btn-dark" data-go>${T.khetAgain}</button><button class="chip" data-share>${T.share}</button></div></div>`;
    over.querySelector("[data-go]").onclick = () => { reset(); beginNight(); };
    over.querySelector("[data-share]").onclick = () => opts.share(`💧 ${T.khet[0]}: ${score}\n${"🌴".repeat(alive)}${"🥀".repeat(4 - alive)} · ${Math.round(eff() * 100)}% ${T.khetEfficiency}`);
  }

  /* ---------- simulation ---------- */
  function step(dt) {
    const N = NIGHTS[night];
    tLeft -= dt;
    // events: sand falls into a shaft, the seguia cracks
    if ((nextClog -= dt) <= 0) { const free = clogs.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0); if (free.length) { clogs[free[Math.floor(Math.random() * free.length)]] = true; say(T.khetSand, "no"); } nextClog = rnd(...N.clog); }
    if ((nextLeak -= dt) <= 0) { if (leaks.length < 2) { leaks.push({ x: rnd(BASIN.x1 + 20, CANAL_END - 20) }); say(T.khetLeak, "no"); } nextLeak = rnd(...N.leak); }
    digs = digs.filter((d) => { d.t += dt; if (d.t > .9) { clogs[d.i] = false; say(T.khetCleared, "ok"); return false; } return true; });
    // water leaves the aquifer
    spawnAcc += N.supply * dt;
    while (spawnAcc >= 1) { spawnAcc--; drops.push({ s: 0, stage: 0, x: 0, j: rnd(-2.5, 2.5), v: rnd(85, 100) }); }
    const firstClog = clogs.findIndex((c) => c);
    const stopS = firstClog >= 0 ? shaftS[firstClog] - 6 : Infinity;
    drops = drops.filter((d) => {
      if (d.stage === 0) {   // underground
        d.s += d.v * dt;
        if (d.s >= stopS) return false;   // sand blocks the channel: the water stays in the ground
        if (d.s >= TP.len) { d.stage = 1; d.x = BASIN.x1 - 10; }
        return true;
      }
      if (d.stage === 1) {   // along the seguia
        const x0 = d.x; d.x += d.v * 1.15 * dt;
        for (const l of leaks) if (x0 < l.x && d.x >= l.x && Math.random() < .55) { wasted++; splashes.push({ x: l.x, y: CANAL_Y + 4, t: 0, down: true }); return false; }
        if (gate >= 0) { const gx = GARDENS[gate] + GATE_DX; if (x0 < gx && d.x >= gx) { d.stage = 2; d.x = gx; d.t = 0; d.g = gate; } }
        if (d.stage === 1 && d.x >= CANAL_END) { wasted++; splashes.push({ x: CANAL_END, y: CANAL_Y, t: 0 }); return false; }
        return true;
      }
      d.t += dt * 3;   // into the garden
      if (d.t >= 1) {
        const gd = gardens[d.g];
        if (gd.dead || gd.wet >= 1) { wasted++; splashes.push({ x: gd.x, y: 326, t: 0 }); }
        else { gd.wet = Math.min(1, gd.wet + DROP); absorbed++; }
        return false;
      }
      return true;
    });
    // gardens drink and dry
    gardens.forEach((gd, i) => {
      if (gd.dead) return;
      gd.wet = Math.max(0, gd.wet - N.evap * dt * (i === gate ? .6 : 1));
      if (gd.wet < .12) { gd.health -= .08 * dt; if (gd.health <= 0) { gd.dead = true; gd.health = 0; if (gate === i) gate = -1; say(T.khetLost, "no"); chime([220, 165], .1, .8); } }
      else gd.health = Math.min(1, gd.health + .05 * dt);
    });
    splashes = splashes.filter((p) => (p.t += dt) < .6);
    if (gardens.every((gd) => gd.dead)) return endNight();
    if (tLeft <= 0) endNight();
  }

  /* ---------- drawing ---------- */
  function palm(x, base, h, gd, t) {   // a jointed paper palm: trunk sheet + frond sheets turning about the crown
    const life = gd.dead ? 0 : gd.health, droop = (1 - life) * .9;
    const col = gd.dead ? "#4a3626" : C.front;
    g.save(); g.fillStyle = col; g.strokeStyle = "rgba(255,207,138,.75)"; g.lineWidth = 1.2;
    const lean = Math.sin(t * .8 + gd.sway) * .025;
    g.translate(x, base); g.rotate(lean);
    g.beginPath(); g.moveTo(-3.5, 0); g.quadraticCurveTo(-1, -h * .5, -1.6, -h); g.lineTo(1.6, -h); g.quadraticCurveTo(2, -h * .5, 3.5, 0); g.closePath(); g.fill(); g.stroke();
    g.translate(0, -h);
    const n = gd.dead ? 4 : 8;
    for (let a = 0; a < n; a++) {
      const an = -Math.PI / 2 + (a - (n - 1) / 2) * (gd.dead ? .9 : .5) + Math.sin(t * 1.3 + a + gd.sway) * .04, len = 30 + (a % 2) * 6;
      g.save(); g.rotate(an + Math.PI / 2); g.rotate(Math.sign(an + Math.PI / 2 || 1) * droop * .9);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -len * .5, 0, -len); g.quadraticCurveTo(-5, -len * .55, 0, 0); g.fill(); g.stroke(); g.restore();
    }
    if (!gd.dead && life > .5) { g.fillStyle = "#3a1a08"; for (let k = -1; k <= 1; k++) { g.beginPath(); g.arc(k * 4, 4, 2.6, 0, Math.PI * 2); g.fill(); } }   // dates
    g.restore();
  }
  function draw(t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "#120804"; g.fillRect(0, 0, W, H);
    const flick = 1 + .06 * Math.sin(7.3 * t) * Math.sin(3.1 * t);
    blit(L.sky, .2);
    // the moon: a hole in the sky sheet, burning
    g.save(); g.translate(ox + cam.x * .2, oy + cam.y * .2); g.scale(sc, sc);
    const mg = g.createRadialGradient(610, 110, 4, 610, 110, 90); mg.addColorStop(0, `rgba(255,248,225,${.95 * flick})`); mg.addColorStop(.35, "rgba(255,230,170,.35)"); mg.addColorStop(1, "rgba(255,210,140,0)");
    g.fillStyle = mg; g.fillRect(500, 0, 220, 220);
    g.fillStyle = "#fff8e6"; g.beginPath(); g.arc(610, 110, 30, 0, Math.PI * 2); g.fill();
    g.restore();
    blit(L.far, .35);
    // the ksar's windows light up as the oasis lives (the "lamp turns on" move)
    const aliveWet = gardens ? gardens.filter((gd) => !gd.dead).reduce((a, gd) => a + gd.wet, 0) / 4 : .6;
    lit = lerp(lit, aliveWet * L.wins.length, .03);
    g.save(); g.translate(ox + cam.x * .5, oy + cam.y * .5); g.scale(sc, sc);
    L.wins.forEach((w, i) => {
      const on = clamp(lit - i, 0, 1);
      g.fillStyle = on > 0 ? `rgba(255,${190 + 40 * on},${110 + 60 * on},${.25 + .75 * on})` : "rgba(70,30,15,.9)";
      g.fillRect(w.x - 6, w.y - 6, 12, 16);
      if (on > .2) { const wg = g.createRadialGradient(w.x, w.y + 2, 1, w.x, w.y + 2, 22); wg.addColorStop(0, `rgba(255,208,128,${.4 * on * flick})`); wg.addColorStop(1, "rgba(255,208,128,0)"); g.fillStyle = wg; g.fillRect(w.x - 22, w.y - 20, 44, 44); }
    });
    g.restore();
    blit(L.ksar, .5);
    blit(L.mid, .7);
    blit(L.cuts, 1);
    // everything below lives on the front sheet (depth 1)
    g.save(); g.translate(ox + cam.x, oy + cam.y); g.scale(sc, sc);
    // the aquifer: a pool of light that shrinks night after night
    const sup = gardens ? NIGHTS[night].supply / NIGHTS[0].supply : 1;
    const ag = g.createRadialGradient(AQ.x, AQ.y, 2, AQ.x, AQ.y, 46 * sup);
    ag.addColorStop(0, `rgba(200,250,255,${.95 * flick})`); ag.addColorStop(.6, "rgba(143,232,255,.55)"); ag.addColorStop(1, "rgba(143,232,255,0)");
    g.fillStyle = ag; g.beginPath(); g.ellipse(AQ.x, AQ.y, 44 * sup, 22 * sup, 0, 0, Math.PI * 2); g.fill();
    // sand in clogged shafts, and the digger's rope and bucket
    if (clogs) SHAFTS.forEach((x, i) => {
      if (!clogs[i]) return;
      const y0 = surfY(x), y1 = tunnelYAt(x), dig = digs.find((d) => d.i === i);
      g.fillStyle = C.sand; g.fillRect(x - 4.5, lerp(y0, y1, dig ? dig.t / .9 * .7 : 0), 9, y1 - y0 + 8);
      g.fillStyle = "rgba(232,184,116,.9)"; g.beginPath(); g.moveTo(x - 14, y1 + 4); g.quadraticCurveTo(x, y1 - 10, x + 14, y1 + 4); g.fill();
      const pulse = .5 + .5 * Math.sin(t * 6);
      g.strokeStyle = `rgba(255,208,128,${.4 + .5 * pulse})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y0 - 6, 16 + pulse * 3, 0, Math.PI * 2); g.stroke();
      if (dig) { g.strokeStyle = "#e9d2a6"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y0 - 30); g.lineTo(x, lerp(y0, y1, dig.t / .9)); g.stroke(); g.fillStyle = "#c98f58"; g.fillRect(x - 4, lerp(y0, y1, dig.t / .9) - 2, 8, 7); }
    });
    // water: the accent colour, light running through the cuts
    g.save(); g.globalCompositeOperation = "lighter";
    (drops || []).forEach((d) => {
      let x, y;
      if (d.stage === 0) { [x, y] = TP.at(d.s); y += d.j; }
      else if (d.stage === 1) { x = d.x; y = CANAL_Y + d.j * .6; }
      else { const gd = gardens[d.g]; x = lerp(d.x, gd.x, d.t); y = lerp(CANAL_Y, 326, d.t) - Math.sin(d.t * Math.PI) * 8; }
      g.fillStyle = "rgba(143,232,255,.22)"; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(220,250,255,.95)"; g.beginPath(); g.arc(x, y, 1.9, 0, Math.PI * 2); g.fill();
    });
    (splashes || []).forEach((p) => { const k = p.t / .6; g.fillStyle = `rgba(143,232,255,${.7 * (1 - k)})`; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(p.x + Math.cos(i * 1.3) * k * 14, p.y + (p.down ? k * 18 : -Math.sin(i * 1.3 + 1) * k * 12), 1.6, 0, Math.PI * 2); g.fill(); } });
    g.restore();
    g.restore();
    blit(L.front, 1);
    g.save(); g.translate(ox + cam.x, oy + cam.y); g.scale(sc, sc);
    // leaks: a crack in the seguia, glowing with escaping water
    (leaks || []).forEach((l) => {
      const pulse = .5 + .5 * Math.sin(t * 7 + l.x);
      g.strokeStyle = `rgba(143,232,255,${.5 + .4 * pulse})`; g.lineWidth = 2; g.beginPath(); g.moveTo(l.x - 6, CANAL_Y + 4); g.lineTo(l.x - 1, CANAL_Y + 10); g.lineTo(l.x + 3, CANAL_Y + 7); g.lineTo(l.x + 7, CANAL_Y + 15); g.stroke();
      g.strokeStyle = `rgba(255,208,128,${.35 + .5 * pulse})`; g.beginPath(); g.arc(l.x, CANAL_Y + 6, 15 + pulse * 3, 0, Math.PI * 2); g.stroke();
    });
    // gardens: soil, gate, palms, and a thin water meter cut into the front sheet
    (gardens || GARDENS.map((x) => ({ x, wet: .6, health: 1, dead: false, sway: 0 }))).forEach((gd, i) => {
      const open = gate === i;
      g.fillStyle = gd.dead ? "#2a1a10" : `rgb(${lerp(70, 30, gd.wet)},${lerp(40, 22, gd.wet)},${lerp(22, 14, gd.wet)})`;
      g.beginPath(); g.ellipse(gd.x, 330, 36, 7, 0, Math.PI, 0); g.fill();
      if (gd.wet > .55 && !gd.dead) { g.fillStyle = `rgba(143,232,255,${(gd.wet - .55) * .5})`; g.beginPath(); g.ellipse(gd.x, 328, 26, 3, 0, 0, Math.PI * 2); g.fill(); }
      palm(gd.x - 14, 330, 92 + (i % 2) * 14, gd, t);
      palm(gd.x + 14, 330, 74 + ((i + 1) % 2) * 12, { ...gd, sway: gd.sway + 2 }, t);
      // the gate: a wooden board, lifted when open
      const gx = gd.x + GATE_DX;
      g.fillStyle = open ? "#c98f58" : "#7a4a28"; g.fillRect(gx - 4, CANAL_Y - (open ? 20 : 8), 8, 14);
      g.fillStyle = "rgba(255,207,138,.8)"; g.fillRect(gx - 4, CANAL_Y - (open ? 20 : 8), 8, 1.5);
      if (open) { g.strokeStyle = "rgba(143,232,255,.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(gx, CANAL_Y); g.quadraticCurveTo(gx + 10, CANAL_Y - 4, gd.x, 328); g.stroke(); }
      // meter
      const mx = gd.x - 26, my = 360;
      g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(mx, my, 52, 6);
      g.fillStyle = gd.dead ? "#5a3a2a" : gd.wet < .12 ? "#ff7a5a" : gd.wet > .92 ? "#ffd080" : C.water; g.fillRect(mx, my, 52 * gd.wet, 6);
      g.strokeStyle = "rgba(255,207,138,.35)"; g.lineWidth = 1; g.strokeRect(mx, my, 52, 6);
      if (open) { g.strokeStyle = `rgba(255,208,128,${.6 + .3 * Math.sin(t * 5)})`; g.lineWidth = 1.5; g.strokeRect(gd.x - 40, 220, 80, 152); }
      if (!gd.dead && gd.wet < .12) { g.fillStyle = `rgba(255,122,90,${.5 + .5 * Math.sin(t * 8)})`; g.font = "bold 16px sans-serif"; g.textAlign = "center"; g.fillText("!", gd.x, 212); }
    });
    g.restore();
    // vignette and a hand-held drift (paper in a box)
    const vg = g.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .35, W / 2, H * .5, Math.max(W, H) * .75);
    vg.addColorStop(0, "rgba(40,15,5,0)"); vg.addColorStop(1, "rgba(30,10,3,.55)"); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }

  /* ---------- loop ---------- */
  let last = performance.now(), raf = 0, paused = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (paused || !L) return;
    time += dt;
    cam.x = Math.sin(time * .23) * 2.2 * sc; cam.y = Math.sin(time * .17 + 1) * 1.4 * sc;
    if (state === "play") { step(dt); hud(); bar.style.width = `${clamp(tLeft / NIGHT_LEN, 0, 1) * 100}%`; }
    if (ac) bedGain.gain.setTargetAtTime(!muted && state === "play" ? .05 + Math.min(.08, drops.length * .0008) : 0, ac.currentTime, .2);
    draw(time);
  }
  const ro = new ResizeObserver(resize); ro.observe(stage); resize();
  document.addEventListener("visibilitychange", () => { paused = document.hidden; last = performance.now(); });
  reset(); hud(); intro();
  raf = requestAnimationFrame(frame);
  addEventListener("pagehide", () => { cancelAnimationFrame(raf); ro.disconnect(); if (ac) ac.close(); }, { once: true });
}
