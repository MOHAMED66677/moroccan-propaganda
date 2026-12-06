/* صبّ أتاي (Pour the tea): a 2D skill game drawn on a canvas, no image files.
   Hold to pour mint tea from the berrad into the glass. The pot rises and falls by itself:
   pouring from high makes the foam (رغوة) a good glass needs, but the stream sways and can miss.
   Stop inside the line before the glass leaves the tray; a glass that overflows or stays short costs a sprig of mint.
   Loaded only when the game page opens. Controls: hold the screen, the mouse button or Space. */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);

export function start(box, T, opts) {
  const coarse = matchMedia("(pointer: coarse)").matches;
  box.innerHTML = `<div class="r-stage t-stage"><canvas class="r-canvas" aria-label="${T.tea[0]}"></canvas>
      <div class="r-hud"><span class="r-score">0</span><span class="t-lives" aria-label="${T.teaLives}"></span></div>
      <button class="t-mute" type="button" aria-label="${T.teaSound}" title="${T.teaSound}" aria-pressed="false">♪</button>
      <div class="t-word" aria-live="polite"></div><div class="r-over"></div></div>
    <p class="g-muted r-help">${coarse ? T.teaTouch : T.teaKeys}</p>`;
  const stage = box.querySelector(".t-stage"), canvas = stage.querySelector("canvas"), g = canvas.getContext("2d");
  const over = stage.querySelector(".r-over"), hudScore = stage.querySelector(".r-score"), hudLives = stage.querySelector(".t-lives");
  const word = stage.querySelector(".t-word"), muteBtn = stage.querySelector(".t-mute");

  /* ---------- size ---------- */
  let W = 0, H = 0, dpr = 1, bg = null;
  function resize() {
    const r = stage.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    bg = drawBackground();
  }

  /* ---------- the room behind (drawn once per size) ---------- */
  function drawBackground() {
    const c = document.createElement("canvas"); c.width = canvas.width; c.height = canvas.height;
    const b = c.getContext("2d"); b.scale(dpr, dpr);
    const wall = b.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, "#f3d9b1"); wall.addColorStop(.6, "#e9c08c"); wall.addColorStop(1, "#c98f58");
    b.fillStyle = wall; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { b.fillStyle = `rgba(120,60,20,${Math.random() * .06})`; b.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    // a horseshoe-arch window with evening sky and a minaret far away
    const ax = W * .2, aw = W * .2, top = H * .1, bot = H * .5;
    b.save(); b.beginPath(); b.moveTo(ax - aw / 2, bot); b.lineTo(ax - aw / 2, top + aw * .55);
    b.arc(ax, top + aw * .55, aw * .58, Math.PI * .92, Math.PI * 2.08); b.lineTo(ax + aw / 2, bot); b.closePath();
    const sky = b.createLinearGradient(0, top, 0, bot); sky.addColorStop(0, "#f6a86b"); sky.addColorStop(.55, "#f8cf8f"); sky.addColorStop(1, "#fde7bd");
    b.fillStyle = sky; b.fill(); b.clip();
    b.fillStyle = "rgba(150,70,40,.55)"; const mx = ax + aw * .12, mw = aw * .14;
    b.fillRect(mx - mw / 2, bot - H * .22, mw, H * .22); b.fillRect(mx - mw * .35, bot - H * .26, mw * .7, H * .04);
    b.beginPath(); b.arc(mx, bot - H * .26, mw * .2, Math.PI, 0); b.fill();
    b.fillStyle = "rgba(150,70,40,.4)"; b.fillRect(ax - aw / 2, bot - H * .06, aw, H * .06);
    b.restore();
    b.strokeStyle = "#1f5fa8"; b.lineWidth = Math.max(4, W * .012); b.beginPath(); b.moveTo(ax - aw / 2, bot); b.lineTo(ax - aw / 2, top + aw * .55);
    b.arc(ax, top + aw * .55, aw * .58, Math.PI * .92, Math.PI * 2.08); b.lineTo(ax + aw / 2, bot); b.stroke();
    // a band of zellige stars along the wall
    const zy = H * .6, zh = Math.max(22, H * .055);
    b.fillStyle = "#f3ead8"; b.fillRect(0, zy, W, zh);
    const cols = ["#0b6e3f", "#1f5fa8", "#b3121c", "#0b6e3f", "#e3a21a"], step = zh * 1.25;
    for (let i = 0, x = step / 2; x < W + step; i++, x += step) {
      b.save(); b.translate(x, zy + zh / 2); b.fillStyle = cols[i % cols.length];
      for (let k = 0; k < 2; k++) { b.rotate(Math.PI / 4); b.fillRect(-zh * .3, -zh * .3, zh * .6, zh * .6); }
      b.fillStyle = "#f3ead8"; b.beginPath(); b.arc(0, 0, zh * .12, 0, Math.PI * 2); b.fill(); b.restore();
    }
    b.fillStyle = "#14110f"; b.fillRect(0, zy - 3, W, 3); b.fillRect(0, zy + zh, W, 3);
    // low table
    const tab = b.createLinearGradient(0, zy + zh, 0, H); tab.addColorStop(0, "#6b3a1d"); tab.addColorStop(1, "#3c1f0f");
    b.fillStyle = tab; b.fillRect(0, H * .78, W, H * .22);
    // a brass lantern on the right
    const lx = W * .84, ly = H * .14;
    b.strokeStyle = "#6b4a1a"; b.lineWidth = 2; b.beginPath(); b.moveTo(lx, 0); b.lineTo(lx, ly - 22); b.stroke();
    const glow = b.createRadialGradient(lx, ly + 10, 2, lx, ly + 10, W * .2); glow.addColorStop(0, "rgba(255,210,120,.55)"); glow.addColorStop(1, "rgba(255,210,120,0)");
    b.fillStyle = glow; b.fillRect(lx - W * .2, ly - W * .2 + 10, W * .4, W * .4);
    b.fillStyle = "#b8862b"; b.beginPath(); b.moveTo(lx - 14, ly - 18); b.lineTo(lx + 14, ly - 18); b.lineTo(lx + 18, ly + 22); b.lineTo(lx, ly + 40); b.lineTo(lx - 18, ly + 22); b.closePath(); b.fill();
    b.fillStyle = "#ffdd8a"; for (let i = 0; i < 9; i++) { b.beginPath(); b.arc(lx + rnd(-10, 10), ly + rnd(-10, 26), 1.8, 0, Math.PI * 2); b.fill(); }
    return c;
  }

  /* ---------- sound (made in code; off until the reader taps ♪) ---------- */
  let ac = null, pourGain = null, pourFilter = null, muted = true;
  function audioOn() {
    if (ac) return;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      pourFilter = ac.createBiquadFilter(); pourFilter.type = "bandpass"; pourFilter.Q.value = 3;
      pourGain = ac.createGain(); pourGain.gain.value = 0;
      src.connect(pourFilter).connect(pourGain).connect(ac.destination); src.start();
    } catch (e) { ac = null; }
  }
  function ping(freqs, dur = .5, vol = .18) {
    if (!ac || muted) return;
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(), gn = ac.createGain(), t0 = ac.currentTime + i * .07;
      o.type = "sine"; o.frequency.value = f; gn.gain.setValueAtTime(vol, t0); gn.gain.exponentialRampToValueAtTime(.001, t0 + dur);
      o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + dur);
    });
  }
  muteBtn.onclick = (e) => {
    e.stopPropagation(); audioOn(); muted = !muted;
    muteBtn.setAttribute("aria-pressed", String(!muted)); muteBtn.classList.toggle("on", !muted);
    if (ac && ac.state === "suspended") ac.resume();
  };

  /* ---------- game state ---------- */
  const BEST_KEY = "mpg-tea-best";
  let best = +(localStorage.getItem(BEST_KEY) || 0);
  let state = "intro", score = 0, lives = 3, served = 0, combo = 0, foamy = 0;
  let glass = null, pot = { phase: 0 }, pouring = false, holding = false, idle = 0;
  let parts = [], steam = [], time = 0;

  function newGlass() {
    const L = served;
    const scale = Math.max(.74, 1 - L * .018);
    const band = Math.max(.07, .15 - L * .005), mid = rnd(.7, .82);
    glass = {
      x: W + 80, tx: W * .46, out: false, scale,
      tea: 0, foam: 0, spilled: 0, lo: mid - band / 2, hi: mid + band / 2,
      timer: Math.max(4.5, 9 - L * .22), left: 0, done: false, mint: [rnd(-.25, .2), rnd(.3, .6)],
    };
    glass.left = glass.timer; idle = 0;
  }
  const geom = () => {   // glass shape in pixels
    const s = glass.scale, gh = H * .21 * s, tw = W * .17 * s, bw = W * .13 * s, by = H * .77;
    return { gh, tw, bw, by, ty: by - gh, x: glass.x };
  };
  const level = () => glass.tea + glass.foam * .6;   // foam takes some room in the glass

  function hud() {
    hudScore.textContent = score;
    hudLives.textContent = "🌿".repeat(lives) + "·".repeat(3 - lives);
  }
  function say(text, cls) {
    word.textContent = text; word.className = "t-word on " + (cls || "");
    clearTimeout(say.t); say.t = setTimeout(() => { word.className = "t-word"; }, 900);
  }

  function judge(timeUp) {
    if (glass.done) return;
    const lv = level();
    glass.done = true; glass.out = true;
    if (lv > 1.001) { fail(T.teaOverflow); return; }
    if (lv < glass.lo) { fail(timeUp ? T.teaShort : T.teaShort); return; }
    if (lv > glass.hi) { fail(T.teaTooMuch); return; }
    const mid = (glass.lo + glass.hi) / 2, prec = 1 - Math.abs(lv - mid) / ((glass.hi - glass.lo) / 2);
    const foamPts = Math.round(clamp(glass.foam / .14, 0, 1) * 40);
    if (foamPts >= 30) { combo++; foamy++; } else combo = 0;
    const pts = Math.round((50 + prec * 30 + foamPts - glass.spilled * 60) * (1 + Math.min(combo, 5) * .2));
    score += Math.max(10, pts); served++;
    say(foamPts >= 30 ? (combo > 1 ? `${T.teaFoam} ×${1 + Math.min(combo, 5) * .2}` : T.teaFoam) : prec > .7 ? T.teaPerfect : T.teaGood, "ok");
    ping([880, 1320], .45);
    hud();
  }
  function fail(text) {
    lives--; combo = 0; say(text, "no"); ping([196, 147], .35, .22);
    hud();
    if (lives <= 0) setTimeout(gameOver, 700);
  }

  /* ---------- input ---------- */
  const down = (e) => {
    if (state !== "play") return;
    if (e && e.cancelable) e.preventDefault();
    holding = true;
    if (ac && ac.state === "suspended") ac.resume();
  };
  const up = () => { holding = false; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());   // a long press must not open the phone menu
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  const keyDown = (e) => {
    if ((e.code === "Space" || e.key === "Enter") && !/input|textarea|button/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      if (state === "play") holding = true;
      else if (!e.repeat && over.querySelector("[data-go]")) over.querySelector("[data-go]").click();
    }
  };
  const keyUp = (e) => { if (e.code === "Space" || e.key === "Enter") holding = false; };
  addEventListener("keydown", keyDown); addEventListener("keyup", keyUp);

  /* ---------- screens ---------- */
  function intro() {
    state = "intro";
    over.hidden = false;
    over.innerHTML = `<div class="r-card"><h2>${T.tea[0]}</h2><p>${T.teaHow}</p>${best ? `<p class="g-muted">${T.runBest}: <b>${best}</b></p>` : ""}
      <button class="btn-dark" data-go>${T.teaStart}</button></div>`;
    over.querySelector("[data-go]").onclick = play;
  }
  function play() {
    state = "play"; score = 0; lives = 3; served = 0; combo = 0; foamy = 0; parts = []; steam = [];
    pot.phase = Math.PI / 2; newGlass(); hud(); over.hidden = true; over.innerHTML = "";
  }
  function gameOver() {
    state = "over"; holding = false;
    const record = score > best;
    if (record) { best = score; try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {} }
    over.hidden = false;
    over.innerHTML = `<div class="r-card"><h2>${record ? T.runRecord : T.teaOver}</h2><p class="r-big">${score}</p>
      <p>${T.teaServed}: <b>${served}</b> · ${T.teaFoamy}: <b>${foamy}</b><br>${T.runBest}: <b>${best}</b></p>
      <div class="g-actions" style="justify-content:center"><button class="btn-dark" data-go>${T.teaAgain}</button><button class="chip" data-share>${T.share}</button></div></div>`;
    over.querySelector("[data-go]").onclick = play;
    over.querySelector("[data-share]").onclick = () => opts.share(`🫖 ${T.tea[0]}: ${score}\n${"🍵".repeat(Math.min(served, 12))}${foamy ? " · " + T.teaFoamy + " " + foamy : ""}`);
  }

  /* ---------- drawing ---------- */
  function drawTray() {
    const cx = W * .5, cy = H * .79, rx = W * .44, ry = H * .045;
    const gr = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
    gr.addColorStop(0, "#9a6d1f"); gr.addColorStop(.35, "#f2cf6b"); gr.addColorStop(.6, "#c9992f"); gr.addColorStop(1, "#7d5615");
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(cx, cy + 8, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(90,55,10,.55)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, rx * .86, ry * .7, 0, 0, Math.PI * 2); g.stroke();
    // timer: a thin bar engraved on the tray rim
    if (glass && state === "play") {
      const f = clamp(glass.left / glass.timer, 0, 1);
      g.fillStyle = "rgba(20,17,15,.35)"; g.fillRect(cx - rx * .6, cy + ry + 10, rx * 1.2, 6);
      g.fillStyle = f > .35 ? "#0b6e3f" : "#c1121f"; g.fillRect(cx - rx * .6, cy + ry + 10, rx * 1.2 * f, 6);
    }
  }
  function glassPath(G) {
    g.beginPath(); g.moveTo(G.x - G.tw / 2, G.ty); g.lineTo(G.x - G.bw / 2, G.by); g.lineTo(G.x + G.bw / 2, G.by); g.lineTo(G.x + G.tw / 2, G.ty); g.closePath();
  }
  function drawGlass() {
    if (!glass) return;
    const G = geom(), lv = Math.min(level(), 1.05);
    g.save(); glassPath(G); g.clip();
    g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(G.x - G.tw, G.ty, G.tw * 2, G.gh);
    const teaTop = G.by - G.gh * Math.min(glass.tea, 1), foamTop = G.by - G.gh * lv;
    const tg = g.createLinearGradient(0, G.by, 0, teaTop); tg.addColorStop(0, "#7a3b0c"); tg.addColorStop(1, "#d98d2b");
    g.fillStyle = tg; g.fillRect(G.x - G.tw, teaTop, G.tw * 2, G.by - teaTop);
    if (lv > glass.tea) {   // foam
      g.fillStyle = "#f2dfae"; g.fillRect(G.x - G.tw, foamTop, G.tw * 2, teaTop - foamTop + 1);
      g.fillStyle = "rgba(255,255,255,.65)";
      for (let i = 0; i < 14; i++) { const fx = G.x + Math.sin(i * 7.3) * G.tw * .4, fy = lerp(foamTop, teaTop, (i * .37) % 1); g.beginPath(); g.arc(fx, fy, 1.6 + (i % 3), 0, Math.PI * 2); g.fill(); }
    }
    // mint leaves resting in the tea
    if (glass.tea > .25) {
      g.fillStyle = "#2f8a3e";
      glass.mint.forEach((m, i) => { g.save(); g.translate(G.x + m * G.bw, lerp(G.by, teaTop, .4 + i * .25)); g.rotate(m * 3); g.beginPath(); g.ellipse(0, 0, G.bw * .12, G.bw * .06, 0, 0, Math.PI * 2); g.fill(); g.restore(); });
    }
    g.restore();
    // the line to reach
    if (!glass.done) {
      const y1 = G.by - G.gh * glass.hi, y0 = G.by - G.gh * glass.lo;
      g.fillStyle = "rgba(11,110,63,.22)"; g.fillRect(G.x - G.tw / 2 - 6, y1, G.tw + 12, y0 - y1);
      g.strokeStyle = "#0b6e3f"; g.lineWidth = 2; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(G.x - G.tw / 2 - 8, y1); g.lineTo(G.x + G.tw / 2 + 8, y1); g.moveTo(G.x - G.tw / 2 - 8, y0); g.lineTo(G.x + G.tw / 2 + 8, y0); g.stroke(); g.setLineDash([]);
    }
    // glass rim, gold band and shine
    glassPath(G); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2.2; g.stroke();
    const band = G.ty + G.gh * .12;
    g.fillStyle = "#d9a82e"; for (let i = -3; i <= 3; i++) { const bx = G.x + i * G.tw * .12; g.beginPath(); g.moveTo(bx, band - 4); g.lineTo(bx + 4, band); g.lineTo(bx, band + 4); g.lineTo(bx - 4, band); g.fill(); }
    g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(G.x - G.tw * .32, G.ty + 8); g.lineTo(G.x - G.bw * .3, G.by - 8); g.stroke();
  }
  function potPos() {   // spout tip: rises and falls by itself
    const hf = .5 + .5 * Math.sin(pot.phase);               // 0 = low, 1 = high
    const G = glass ? geom() : { ty: H * .56, x: W * .46 };
    const low = G.ty - H * .06, high = H * .3;
    return { hf, sx: (glass ? G.x : W * .46) + W * .03, sy: lerp(low, high, hf) };
  }
  function drawPot(p) {
    const s = Math.min(W, H * .8) / 600, tilt = pouring ? -.42 : -.08;
    g.save(); g.translate(p.sx, p.sy); g.rotate(tilt); g.scale(s, s);
    const metal = g.createLinearGradient(30, -80, 140, 40); metal.addColorStop(0, "#f4f4f4"); metal.addColorStop(.45, "#b9bcc0"); metal.addColorStop(1, "#6d7176");
    // spout (from the tip at 0,0 back to the belly)
    g.strokeStyle = metal; g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(28, 6, 58, -28); g.stroke();
    // belly, shoulder, neck, lid, finial
    g.fillStyle = metal; g.beginPath(); g.ellipse(95, -30, 46, 40, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(66, -58); g.quadraticCurveTo(95, -86, 124, -58); g.closePath(); g.fill();
    g.fillRect(80, -94, 30, 18);
    g.beginPath(); g.ellipse(95, -96, 22, 8, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(95, -112, 12, Math.PI, 0); g.fill();
    g.beginPath(); g.arc(95, -128, 5, 0, Math.PI * 2); g.fill();
    // engraved band and handle
    g.strokeStyle = "rgba(60,60,60,.45)"; g.lineWidth = 2; g.beginPath(); g.ellipse(95, -30, 40, 10, 0, 0, Math.PI); g.stroke();
    g.strokeStyle = "#2a2a2a"; g.lineWidth = 7; g.beginPath(); g.moveTo(130, -64); g.bezierCurveTo(175, -70, 172, 10, 132, -6); g.stroke();
    g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(78, -44, 9, 18, -.5, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function drawStream(p, landX, landY, hit) {
    const wob = landX - p.sx;
    g.strokeStyle = "rgba(201,120,35,.92)"; g.lineWidth = 4; g.lineCap = "round";
    g.beginPath(); g.moveTo(p.sx, p.sy + 2); g.quadraticCurveTo(p.sx + wob * .25, lerp(p.sy, landY, .5), landX, landY); g.stroke();
    g.strokeStyle = "rgba(255,230,170,.5)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(p.sx + 1, p.sy + 2); g.quadraticCurveTo(p.sx + wob * .25 + 1, lerp(p.sy, landY, .5), landX + 1, landY); g.stroke();
    if (!hit) for (let i = 0; i < 2; i++) parts.push({ x: landX, y: landY, vx: rnd(-60, 60), vy: rnd(-120, -40), life: .5, c: "rgba(201,120,35,.9)" });
    else if (p.hf > .5) parts.push({ x: landX + rnd(-4, 4), y: landY, vx: rnd(-30, 30), vy: rnd(-90, -30), life: .35, c: "rgba(255,240,200,.95)" });
  }

  /* ---------- loop ---------- */
  let last = performance.now(), raf = 0, paused = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (paused) return;
    time += dt;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (bg) g.drawImage(bg, 0, 0, W, H);
    drawTray();

    if (state === "play" && glass) {
      const speed = Math.min(2.7, 1.15 + served * .08);
      pot.phase += dt * speed;
      // the glass slides in, waits, then slides out
      glass.x = lerp(glass.x, glass.out ? -W * .3 : glass.tx, 1 - Math.pow(.0009, dt));
      if (glass.out && glass.x < -W * .2) { if (state === "play") newGlass(); }
    } else pot.phase += dt * .9;

    const p = potPos(), G = glass ? geom() : null;
    pouring = state === "play" && holding && glass && !glass.done && Math.abs(glass.x - glass.tx) < 6;
    if (state === "play" && glass && !glass.done && Math.abs(glass.x - glass.tx) < 6) {
      glass.left -= dt;
      if (pouring) {
        idle = 0;
        const sway = Math.sin(time * 6.3) * W * .055 * Math.pow(p.hf, 1.6) * (1 + served * .02);
        const landX = p.sx + sway, surf = G.by - G.gh * Math.min(level(), 1);
        const hit = Math.abs(landX - G.x) < G.tw * .42;
        const flow = .34 * dt;
        if (hit) { glass.tea += flow * (1 - p.hf * .25); glass.foam = Math.min(.22, glass.foam + flow * Math.pow(p.hf, 1.5) * .9); }
        else glass.spilled += flow;
        drawStream(p, landX, hit ? surf : G.by + 6, hit);
        if (level() > 1) judge(false);
      } else if (level() > .05) {
        idle += dt;
        if (idle > .45 && level() >= glass.lo) judge(false);   // stopped inside or above the line: served
      }
      if (!glass.done && glass.left <= 0) judge(true);
      glass.foam = Math.max(0, glass.foam - dt * .004);   // foam settles slowly
    }
    if (ac) {
      const on = pouring && !muted;
      pourGain.gain.setTargetAtTime(on ? .16 : 0, ac.currentTime, .04);
      if (glass) pourFilter.frequency.setTargetAtTime(500 + 1500 * Math.min(level(), 1), ac.currentTime, .05);   // the sound rises as the glass fills
    }
    drawGlass();
    drawPot(p);
    // steam from a warm glass
    if (glass && glass.tea > .2 && Math.random() < .25) steam.push({ x: G.x + rnd(-G.tw * .25, G.tw * .25), y: G.ty, life: 1.4 });
    g.lineCap = "round";
    steam = steam.filter((s) => (s.life -= dt) > 0);
    steam.forEach((s) => { s.y -= 22 * dt; g.strokeStyle = `rgba(255,255,255,${s.life * .18})`; g.lineWidth = 3; g.beginPath(); g.moveTo(s.x, s.y); g.quadraticCurveTo(s.x + Math.sin(s.y * .08) * 6, s.y - 8, s.x, s.y - 16); g.stroke(); });
    parts = parts.filter((q) => (q.life -= dt) > 0);
    parts.forEach((q) => { q.vy += 400 * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.fillStyle = q.c; g.fillRect(q.x, q.y, 2.5, 2.5); });
  }

  const ro = new ResizeObserver(resize); ro.observe(stage); resize();
  const vis = () => { paused = document.hidden; holding = false; last = performance.now(); };
  document.addEventListener("visibilitychange", vis);
  hud(); intro();
  raf = requestAnimationFrame(frame);
  // stop everything when the reader leaves the game page
  addEventListener("pagehide", () => { cancelAnimationFrame(raf); ro.disconnect(); if (ac) ac.close(); removeEventListener("keydown", keyDown); removeEventListener("keyup", keyUp); }, { once: true });
}
