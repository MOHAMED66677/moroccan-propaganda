/* جري في المدينة: an endless run through the alleys of an old medina (low-poly 3D, three.js).
   Golden-hour light with shadows, a minaret on the horizon, textured plaster walls with zellige bands,
   horseshoe-arch doors, gates across the street, rugs, spice stalls, lanterns and floating dust.
   Static scenery is merged per material so phones draw it in few calls; quality drops by itself on slow phones.
   Loaded only when the game page opens. Controls: swipe or arrow keys (left/right = lane, up = jump, down = duck). */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

const LANES = [-1.7, 0, 1.7];
const SEG = 16, SEGS = 9;                     // scenery pieces that loop
const rnd = (a, b) => a + Math.random() * (b - a), any = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- textures drawn in code (no image files) ---------- */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  return t;
}
function noise(g, w, h, n, alpha, dark) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${dark ? "60,30,10" : "255,245,225"},${Math.random() * alpha})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
}
const plaster = (base, repeat) => canvasTex(256, 256, (g, w, h) => {   // tadelakt-like plaster: grain, soft blotches, drips
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { const x = Math.random() * w, y = Math.random() * h, r = rnd(20, 70), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${Math.random() < .5 ? "255,240,220" : "90,45,20"},${rnd(.05, .12)})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 6; i++) { const x = Math.random() * w; g.fillStyle = "rgba(80,40,15,.06)"; g.fillRect(x, 0, rnd(2, 6), rnd(40, 160)); }
  noise(g, w, h, 2600, .16, true); noise(g, w, h, 1400, .14, false);
}, repeat);
const zellige = () => canvasTex(256, 128, (g, w, h) => {   // a band of eight-pointed stars
  g.fillStyle = "#f3ead8"; g.fillRect(0, 0, w, h);
  const cols = ["#0b6e3f", "#1f5fa8", "#0b6e3f", "#b3121c"];
  for (let i = 0; i < 4; i++) {
    const cx = 32 + i * 64, cy = 64; g.save(); g.translate(cx, cy);
    g.fillStyle = cols[i]; for (let k = 0; k < 2; k++) { g.rotate(Math.PI / 4); g.fillRect(-20, -20, 40, 40); }
    g.fillStyle = "#f3ead8"; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e3a21a"; g.beginPath(); g.arc(0, 0, 5, 0, Math.PI * 2); g.fill(); g.restore();
  }
  g.fillStyle = "#14110f"; g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7);
  g.fillStyle = "#0b6e3f"; for (let x = 0; x < w; x += 16) { g.fillRect(x, 10, 8, 8); g.fillRect(x + 8, h - 18, 8, 8); }
});
const wood = (base) => canvasTex(128, 256, (g, w, h) => {   // vertical planks with iron studs
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) { g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(x, 0, 2, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${rnd(.03, .09)})`; g.fillRect(x + rnd(3, 29), rnd(0, h), 1, rnd(10, 60)); } }
  g.fillStyle = "#2a2018"; for (let y = 20; y < h; y += 34) for (let x = 10; x < w; x += 22) { g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); }
  noise(g, w, h, 600, .12, true);
});
const cobbles = () => canvasTex(256, 256, (g, w, h) => {   // worn terracotta bricks in offset rows
  g.fillStyle = "#6e3b22"; g.fillRect(0, 0, w, h);
  const rowH = 32;
  for (let r = 0; r < h / rowH; r++) for (let c = -1; c < w / 64 + 1; c++) {
    const x = c * 64 + (r % 2 ? 32 : 0), y = r * rowH, t = rnd(-18, 14);
    g.fillStyle = `rgb(${190 + t},${110 + t * .6},${72 + t * .4})`; g.fillRect(x + 2, y + 2, 60, rowH - 4);
    g.fillStyle = "rgba(255,230,200,.10)"; g.fillRect(x + 2, y + 2, 60, 3);
  }
  noise(g, w, h, 3000, .2, true);
}, [2, 4]);
const rugTex = () => canvasTex(128, 256, (g, w, h) => {   // a Berber rug with diamonds
  const palettes = [["#b3121c", "#f1e4c8", "#14110f", "#e3a21a"], ["#1f3a7a", "#f1e4c8", "#b3121c", "#e3a21a"], ["#c4612f", "#f1e4c8", "#2b2b2b", "#0b6e3f"]];
  const [bg, a, b, c] = any(palettes);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = a; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  for (let y = 40; y < h - 30; y += 48) { g.fillStyle = b; g.beginPath(); g.moveTo(w / 2, y - 22); g.lineTo(w / 2 + 34, y); g.lineTo(w / 2, y + 22); g.lineTo(w / 2 - 34, y); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(w / 2, y - 10); g.lineTo(w / 2 + 14, y); g.lineTo(w / 2, y + 10); g.lineTo(w / 2 - 14, y); g.fill(); }
  g.fillStyle = a; for (let x = 10; x < w - 10; x += 8) { g.fillRect(x, 0, 3, 8); g.fillRect(x, h - 8, 3, 8); }
});
const glowTex = () => { const t = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,210,120,1)"); gr.addColorStop(.35, "rgba(255,170,60,.45)"); gr.addColorStop(1, "rgba(255,150,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const skyTex = () => canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5f8fc9"); gr.addColorStop(.45, "#f4c99a"); gr.addColorStop(.62, "#fde4bf"); gr.addColorStop(1, "#f7d7ae"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

/* ---------- geometry helpers ---------- */
function horseshoe(w, h) {   // an arch opening, wider at the top like Moroccan doors
  const r = w * .56, s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - r * 1.15);
  s.absarc(0, h - r, r, Math.PI + .38, -.38, true);
  s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return s;
}
function scaleUV(geo, su, sv) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; }
// merge every mesh of a group into one mesh per material: far fewer draw calls on phones
function mergeByMaterial(group, opts = {}) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const buckets = new Map(), keep = [];
  group.traverse((o) => {
    if (!o.isMesh || o.userData.keep) { if (o !== group && (o.isSprite || o.userData.keep)) keep.push(o); return; }
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!geo.attributes.uv) geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    (buckets.get(o.material) || buckets.set(o.material, []).get(o.material)).push(geo);
  });
  const out = new THREE.Group(); out.position.copy(group.position);
  for (const [m, geos] of buckets) {
    let n = 0; geos.forEach((g) => { n += g.attributes.position.count; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o3 = 0, o2 = 0;
    for (const g of geos) { pos.set(g.attributes.position.array, o3); nor.set(g.attributes.normal.array, o3); uv.set(g.attributes.uv.array, o2); o3 += g.attributes.position.count * 3; o2 += g.attributes.uv.count * 2; g.dispose(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const mesh = new THREE.Mesh(geo, m); mesh.castShadow = !!opts.cast; mesh.receiveShadow = !!opts.receive; out.add(mesh);
  }
  keep.forEach((k) => { const p = new THREE.Vector3(); k.getWorldPosition(p); k.position.copy(p.applyMatrix4(inv)); out.add(k); });
  return out;
}

export function start(box, T, opts) {
  box.innerHTML = `<div class="r-stage"><canvas class="r-canvas" aria-label="${T.run[0]}"></canvas><div class="r-vignette"></div><div class="r-flash"></div>
      <div class="r-hud"><span class="r-score">0</span><span class="r-mint">🌿 0</span></div>
      <button class="r-fs" type="button" aria-label="${T.runFull}" title="${T.runFull}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      <div class="r-over"></div></div>
    <p class="g-muted r-help">${matchMedia("(pointer: coarse)").matches ? T.runTouch : T.runKeys}</p>`;
  const stage = box.querySelector(".r-stage"), canvas = box.querySelector("canvas"), over = box.querySelector(".r-over");
  const hudScore = box.querySelector(".r-score"), hudMint = box.querySelector(".r-mint"), flash = box.querySelector(".r-flash");

  /* ---------- renderer, light, sky ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let pixelRatio = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const haze = new THREE.Color("#f6dcb4"); scene.fog = new THREE.Fog(haze, 34, 120); scene.background = haze;
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 400);

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false }));
  scene.add(skyDome);
  scene.add(new THREE.HemisphereLight("#ffe7c4", "#7a4128", 1.15));
  const sun = new THREE.DirectionalLight("#ffcf94", 2.6);
  sun.position.set(-7, 11, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(sun, sun.target);

  // a Koutoubia-style minaret far away at the end of the alley (does not move: it feels very far)
  const minaret = new THREE.Group();
  const mMat = new THREE.MeshBasicMaterial({ color: "#d9a27a", fog: false }), mDark = new THREE.MeshBasicMaterial({ color: "#c08660", fog: false });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(7, 34, 7), mMat); tower.position.y = 17;
  const band = new THREE.Mesh(new THREE.BoxGeometry(7.3, 1.2, 7.3), mDark); band.position.y = 30;
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7, 3.2), mMat); lantern.position.y = 37.5;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mDark); dome.position.y = 41;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 4.5, 6), new THREE.MeshBasicMaterial({ color: "#c9a14a", fog: false })); spire.position.y = 44.5;
  const balls = [0, 1, 2].map((i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.55 - i * .12, 10, 8), spire.material); b.position.y = 43.2 + i * 1.1; return b; });
  for (let k = 0; k < 3; k++) { const win = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, .2), mDark); win.position.set(0, 9 + k * 7, 3.55); minaret.add(win); }
  minaret.add(tower, band, lantern, dome, spire, ...balls);
  minaret.position.set(1.5, -2, -230); minaret.scale.setScalar(1.15);
  scene.add(minaret);

  /* ---------- materials (shared, so scenery merges well) ---------- */
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: .92, metalness: 0, ...o });
  const wallMats = ["#e2a878", "#d98f6a", "#efd3b0", "#e9b98d", "#cf7f5a"].map((c) => std({ map: plaster(c) }));
  const trimMat = std({ color: "#f1e4cc" });
  const zelMat = std({ map: zellige(), roughness: .45 });
  const doorMats = ["#3f6fae", "#1d6b48", "#7a4a26", "#6a2e1c", "#2d84b8"].map((c) => std({ map: wood(c), roughness: .8 }));
  const darkMat = std({ color: "#2a1d16" }), ironMat = std({ color: "#2f2a26", roughness: .6, metalness: .4 });
  const rugMats = [0, 1, 2, 3].map(() => std({ map: rugTex(), side: THREE.DoubleSide }));
  const brassMat = std({ color: "#d4a033", emissive: "#ff9b2a", emissiveIntensity: .9, roughness: .4, metalness: .6 });
  const potMat = std({ color: "#b45a34" }), leafMat = std({ color: "#3d7d3a" }), tableMat = std({ color: "#6b4426" });
  const spiceMats = ["#c0392b", "#e3a21a", "#8e5a2b", "#d35400", "#7d8c2e"].map((c) => std({ color: c }));
  const clothMats = ["#b3121c", "#0b6e3f", "#e3a21a", "#1f5fa8"].map((c) => std({ color: c, side: THREE.DoubleSide }));
  const floorMat = std({ map: cobbles(), roughness: .95 });
  const glow = new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true });

  const box3 = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

  /* ---------- the alley, built in loop pieces ---------- */
  function wallRun(g, side, z0, len) {
    const h = rnd(5.5, 8.5), m = any(wallMats), cz = z0 + len / 2, face = side * 3.3;
    const wall = box3(1.4, h, len, m); wall.position.set(side * 4, h / 2, cz); g.add(wall);
    const dado = new THREE.Mesh(scaleUV(new THREE.PlaneGeometry(len, .9), len / 1.8, 1), zelMat);   // zellige band at the bottom
    dado.position.set(face - side * .01, .55, cz); dado.rotation.y = -side * Math.PI / 2; g.add(dado);
    const cap = box3(1.6, .25, len, trimMat); cap.position.set(side * 4, h + .12, cz); g.add(cap);
    for (let z = z0 + .3; z < z0 + len - .3; z += .9) { const mer = box3(.5, .55, .45, m); mer.position.set(side * 3.6, h + .52, z); g.add(mer); }   // crenellations
    const items = [];
    if (len > 2.6 && Math.random() < .75) items.push("door");
    if (len > 2.2 && Math.random() < .55) items.push("window");
    for (const it of items) {
      const z = rnd(z0 + 1.2, z0 + len - 1.2);
      if (it === "door") {
        const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(horseshoe(1.7, 2.9), { depth: .08, bevelEnabled: false }), trimMat);
        frame.rotation.y = -side * Math.PI / 2; frame.position.set(face - side * .02, 0, z); g.add(frame);
        const door = new THREE.Mesh(scaleUV(new THREE.ExtrudeGeometry(horseshoe(1.35, 2.6), { depth: .1, bevelEnabled: false }), .7, .38), any(doorMats));
        door.rotation.y = -side * Math.PI / 2; door.position.set(face - side * .07, 0, z); g.add(door);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(.09, .025, 6, 12), ironMat); ring.rotation.y = Math.PI / 2; ring.position.set(face - side * .2, 1.25, z + .3); g.add(ring);
      } else {
        const wy = rnd(3.2, Math.max(3.4, h - 1.8));
        const hole = new THREE.Mesh(new THREE.ExtrudeGeometry(horseshoe(.8, 1.1), { depth: .06, bevelEnabled: false }), darkMat);
        hole.rotation.y = -side * Math.PI / 2; hole.position.set(face - side * .02, wy, z); g.add(hole);
        for (let k = -2; k <= 2; k++) { const bar = box3(.05, 1, .05, any(doorMats)); bar.position.set(face - side * .06, wy + .5, z + k * .15); g.add(bar); }   // wooden grille
        const sill = box3(.25, .08, 1, trimMat); sill.position.set(face - side * .08, wy - .02, z); g.add(sill);
      }
    }
    if (Math.random() < .3) {   // a rug hanging on the wall
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2), any(rugMats)); rug.rotation.y = -side * Math.PI / 2;
      rug.position.set(face - side * .04, rnd(2.2, 3.2), rnd(z0 + .8, z0 + len - .8)); g.add(rug);
    }
    if (Math.random() < .45) {   // a brass lantern on a bracket, with a soft glow
      const z = rnd(z0 + .6, z0 + len - .6), y = rnd(2.8, 3.6);
      const arm = box3(.6, .05, .05, ironMat); arm.position.set(face - side * .3, y + .35, z); g.add(arm);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .42, 6), brassMat); lamp.position.set(face - side * .55, y, z); g.add(lamp);
      const top = new THREE.Mesh(new THREE.ConeGeometry(.17, .2, 6), ironMat); top.position.set(face - side * .55, y + .3, z); g.add(top);
      const s = new THREE.Sprite(glow); s.scale.setScalar(1.6); s.position.set(face - side * .55, y, z); g.add(s);
    }
    if (Math.random() < .3) {   // a cloth awning
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.4, Math.min(len, 3)), any(clothMats));
      cloth.rotation.set(-Math.PI / 2, 0, 0); cloth.rotation.y = 0; cloth.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), side * .45);
      cloth.position.set(face - side * .6, rnd(2.9, 3.4), rnd(z0 + 1.5, z0 + len - 1.5)); g.add(cloth);
    }
  }
  function stall(g, side, z) {   // spice cones on a low table, or potted plants
    if (Math.random() < .55) {
      const t = box3(.7, .55, 1.4, tableMat); t.position.set(side * 2.85, .28, z); g.add(t);
      for (let i = 0; i < 3; i++) { const cone = new THREE.Mesh(new THREE.ConeGeometry(.22, .42, 10), any(spiceMats)); cone.position.set(side * 2.85, .76, z - .45 + i * .45); g.add(cone); }
    } else {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(.3, .22, .55, 10), potMat); pot.position.set(side * 2.95, .28, z); g.add(pot);
      for (let i = 0; i < 4; i++) { const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(.22, .32), 0), leafMat); leaf.position.set(side * 2.95 + rnd(-.15, .15), rnd(.7, 1.05), z + rnd(-.2, .2)); g.add(leaf); }
    }
  }
  function gate(g, z) {   // a monumental bab across the street
    const s = new THREE.Shape(); s.moveTo(-4.2, 0); s.lineTo(4.2, 0); s.lineTo(4.2, 8.2); s.lineTo(-4.2, 8.2); s.lineTo(-4.2, 0);
    s.holes.push(new THREE.Path(horseshoe(5.2, 5.9).getPoints(24)));
    const m = any(wallMats);
    const wallG = new THREE.Mesh(scaleUV(new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false }), .12, .12), m); wallG.position.set(0, 0, z); g.add(wallG);
    const trim = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const o = horseshoe(5.8, 6.4); o.holes.push(new THREE.Path(horseshoe(5.2, 5.9).getPoints(24))); return o; })(), { depth: .1, bevelEnabled: false }), zelMat);
    trim.position.set(0, 0, z + 1.21); g.add(trim);
    const top = box3(8.8, .35, 1.6, trimMat); top.position.set(0, 8.35, z + .6); g.add(top);
    for (let x = -4; x <= 4.01; x += .9) { const mer = box3(.5, .6, .6, m); mer.position.set(x, 8.8, z + .6); g.add(mer); }
  }
  const segments = [];
  let segIndex = 0;
  function buildSegment(z) {
    const g = new THREE.Group(); g.position.z = z;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.8, SEG), floorMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.userData.keep = true;
    const scenery = new THREE.Group();
    for (const side of [-1, 1]) { let zz = -SEG / 2; while (zz < SEG / 2 - .1) { const len = Math.min(rnd(3, 6), SEG / 2 - zz); wallRun(scenery, side, zz, len); zz += len; } }
    for (const side of [-1, 1]) if (Math.random() < .6) stall(scenery, side, rnd(-SEG / 2 + 1.5, SEG / 2 - 1.5));
    if (segIndex % 4 === 2) gate(scenery, rnd(-3, 3));
    segIndex++;
    const merged = mergeByMaterial(scenery, { cast: false, receive: false });
    merged.position.set(0, 0, 0);
    g.add(floor, merged);
    scene.add(g); return g;
  }
  for (let i = 0; i < SEGS; i++) segments.push(buildSegment(-i * SEG + SEG / 2));

  /* ---------- the runner ---------- */
  const runner = new THREE.Group();
  const jMat = std({ color: "#6e4428", roughness: .85 }), skin = std({ color: "#c68e5c", roughness: .7 }), red = std({ color: "#b3121c", roughness: .6 });
  const robe = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.0, 1.5), new THREE.Vector2(.26, 1.48), new THREE.Vector2(.34, 1.25), new THREE.Vector2(.36, .8), new THREE.Vector2(.44, .38), new THREE.Vector2(.0, .38)], 14), jMat);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(.362, .40, .06, 14, 1, true), std({ color: "#e3a21a" })); stripe.position.y = .62;
  const hood = new THREE.Mesh(new THREE.ConeGeometry(.24, .55, 12), jMat); hood.position.set(0, 1.72, .2); hood.rotation.x = .9;
  const head = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), skin); head.position.y = 1.72;
  const fez = new THREE.Mesh(new THREE.CylinderGeometry(.14, .18, .24, 14), red); fez.position.y = 1.95;
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(.018, .03, .2, 6), std({ color: "#14110f" })); tassel.position.set(0, 1.93, .17); tassel.rotation.x = .5;
  const armL = new THREE.Group(), armR = new THREE.Group();
  [armL, armR].forEach((a, i) => { const sl = new THREE.Mesh(new THREE.CylinderGeometry(.08, .11, .62, 8), jMat); sl.position.y = -.3; const hand = new THREE.Mesh(new THREE.SphereGeometry(.075, 8, 6), skin); hand.position.y = -.64; a.add(sl, hand); a.position.set(i ? .38 : -.38, 1.42, 0); });
  const legL = new THREE.Group(), legR = new THREE.Group();
  [legL, legR].forEach((l, i) => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .36, 8), std({ color: "#f0e6d2" })); leg.position.y = -.18; const shoe = new THREE.Mesh(new THREE.BoxGeometry(.14, .08, .3), std({ color: "#e8b923" })); shoe.position.set(0, -.38, .05); l.add(leg, shoe); l.position.set(i ? .14 : -.14, .42, 0); });
  [robe, stripe, hood, head, fez, tassel].forEach((m) => runner.add(m)); runner.add(armL, armR, legL, legR);
  runner.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(runner);

  /* ---------- obstacles and things to collect ---------- */
  const things = [];
  const crateMat = std({ map: wood("#9a6a3a"), roughness: .85 }), cartWood = std({ map: wood("#6b4426") }), wheelMat = std({ color: "#2a1a10" });
  const mintMat = std({ color: "#3fbf6a", emissive: "#0d5a2a", emissiveIntensity: .7, roughness: .5 });
  const teaMat = std({ color: "#f0b44a", roughness: .15, metalness: .1, emissive: "#6a3a00", emissiveIntensity: .5, transparent: true, opacity: .88 });
  const goldMat = std({ color: "#d4af37", metalness: .8, roughness: .3 });
  function make(kind) {
    let m = new THREE.Group();
    if (kind === "crate") {
      const c = box3(1.1, 1, 1.1, crateMat); c.position.y = .5; m.add(c);
      const strap = box3(1.12, .1, 1.12, ironMat); strap.position.y = .75; m.add(strap);
      if (Math.random() < .5) { const sack = new THREE.Mesh(new THREE.SphereGeometry(.32, 10, 8), std({ color: "#c9a26b" })); sack.scale.y = .7; sack.position.y = 1.15; m.add(sack); }
    } else if (kind === "cart") {
      const bed = box3(1.4, .35, 2.4, cartWood); bed.position.y = .7; m.add(bed);
      const sideA = box3(.08, .5, 2.4, cartWood), sideB = sideA.clone(); sideA.position.set(.66, 1.1, 0); sideB.position.set(-.66, 1.1, 0); m.add(sideA, sideB);
      for (const sx of [-.78, .78]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.42, .07, 6, 14), wheelMat); w.rotation.y = Math.PI / 2; w.position.set(sx, .45, .3); m.add(w); }
      const pile = Math.random() < .5;
      for (let i = 0; i < 14; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), pile ? std({ color: "#f08a1a" }) : any(spiceMats)); o.position.set(rnd(-.45, .45), 1.05 + rnd(0, .35), rnd(-.9, .9)); m.add(o); }
      const handle = box3(.06, .06, 1.2, cartWood); handle.position.set(.3, .8, -1.7); m.add(handle); const handle2 = handle.clone(); handle2.position.x = -.3; m.add(handle2);
    } else if (kind === "beam") {
      const bar = box3(1.8, .3, .35, cartWood); bar.position.y = 1.42; m.add(bar);
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .55), any(rugMats)); rug.position.y = 1.0; m.add(rug);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.12, .09, .3, 6), brassMat); lamp.position.set(.55, 1.05, .1); m.add(lamp);
    } else if (kind === "mint") {
      for (let i = 0; i < 5; i++) { const leaf = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), mintMat); leaf.scale.set(.55, 1, .25); leaf.rotation.z = (i - 2) * .5; leaf.position.set((i - 2) * .07, .1 + Math.abs(i - 2) * -.04, 0); m.add(leaf); }
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .3, 5), std({ color: "#2d6b2a" })); stem.position.y = -.1; m.add(stem);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow.map, color: "#9dffb8", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55 })); s.scale.setScalar(.9); m.add(s);
      m.position.y = .95;
    } else {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(.17, .13, .4, 14), teaMat); m.add(glass);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.17, .025, 6, 18), goldMat); rim.rotation.x = Math.PI / 2; rim.position.y = .2; m.add(rim);
      const band2 = new THREE.Mesh(new THREE.CylinderGeometry(.155, .145, .06, 14, 1, true), goldMat); band2.position.y = -.05; m.add(band2);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 5), mintMat); leaf.scale.set(.6, 1, .3); leaf.position.set(.06, .26, 0); m.add(leaf);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow.map, color: "#ffd27a", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .7 })); s.scale.setScalar(1.2); m.add(s);
      m.position.y = 1.05;
    }
    m.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    m.userData.base = m.position.y;
    scene.add(m); return m;
  }
  function spawn(kind, lane, z) {
    let t = things.find((x) => !x.alive && x.kind === kind);
    if (!t) { t = { kind, mesh: make(kind) }; things.push(t); }
    t.alive = true; t.lane = lane; t.got = false; t.mesh.visible = true; t.mesh.position.x = LANES[lane]; t.mesh.position.z = z; t.base = t.mesh.userData.base; t.mesh.position.y = t.base;
  }
  let nextRow = -30;
  function spawnRow(z) {   // one row of obstacles, always leaving a way through
    const lanes = [0, 1, 2].sort(() => Math.random() - .5), n = Math.random() < .35 ? 2 : 1;
    for (let i = 0; i < n; i++) spawn(any(i === 0 ? ["crate", "beam", "cart", "crate"] : ["crate", "beam"]), lanes[i], z);
    if (Math.random() < .75) for (let k = 0; k < 4; k++) spawn(Math.random() < .08 ? "tea" : "mint", lanes[2], z + 2.5 + k * 1.6);
  }

  /* ---------- dust in the light, and pickup sparkles ---------- */
  const dustN = 260, dustGeo = new THREE.BufferGeometry(), dustPos = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) { dustPos[i * 3] = rnd(-3.2, 3.2); dustPos[i * 3 + 1] = rnd(.3, 6); dustPos[i * 3 + 2] = rnd(-40, 6); }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: glow.map, color: "#ffe2b0", size: .09, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);
  const sparkles = [];
  const sparkMat = new THREE.SpriteMaterial({ map: glow.map, color: "#b6ffc9", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  function burst(x, y, z, color) {
    for (let i = 0; i < 8; i++) {
      let sp = sparkles.find((s) => !s.alive);
      if (!sp) { sp = { s: new THREE.Sprite(sparkMat.clone()) }; scene.add(sp.s); sparkles.push(sp); }
      sp.alive = true; sp.t = 0; sp.s.material.color.set(color); sp.s.visible = true; sp.s.position.set(x, y, z);
      sp.v = new THREE.Vector3(rnd(-1.5, 1.5), rnd(1, 3), rnd(-1, 1.5)); sp.s.scale.setScalar(.35);
    }
  }

  /* ---------- game state ---------- */
  const BEST = "mpg-run-best";
  let state = "ready", lane = 1, x = 0, y = 0, vy = 0, slide = 0, speed = 13, dist = 0, mint = 0, last = 0, raf = 0, step = 0;
  let intro = 0, shake = 0, frames = 0, slowFrames = 0, lowQuality = false, idleRaf = 0;
  const best = () => +(localStorage.getItem(BEST) || 0);
  const score = () => Math.floor(dist) + mint * 10;
  function reset() {
    things.forEach((t) => { t.alive = false; t.mesh.visible = false; });
    lane = 1; x = 0; y = 0; vy = 0; slide = 0; speed = 13; dist = 0; mint = 0; nextRow = -30; shake = 0;
    for (let z = -30; z > -110; z -= 14) spawnRow(z);
    nextRow = -110;
  }
  function act(a) {
    if (state !== "run") return;
    if (a === "left") lane = Math.max(0, lane - 1);
    if (a === "right") lane = Math.min(2, lane + 1);
    if (a === "jump" && y <= 0.001) { vy = 9.5; slide = 0; }
    if (a === "duck") { slide = .75; if (y > 0) vy = -14; }
  }
  function panel(html) { over.innerHTML = html; over.hidden = !html; }
  function showStart() {
    panel(`<div class="r-card"><h2>${T.run[0]}</h2><p>${T.runHow}</p><button class="btn-dark r-go">${T.runStart}</button>${best() ? `<p class="g-muted">${T.runBest}: ${best()}</p>` : ""}</div>`);
    over.querySelector(".r-go").onclick = go; over.querySelector(".r-go").focus();
  }
  function go() { cancelAnimationFrame(idleRaf); reset(); state = "run"; intro = 1; panel(""); last = performance.now(); loop(last); }
  function end() {
    state = "over"; shake = .45;
    flash.classList.remove("on"); void flash.offsetWidth; flash.classList.add("on");
    const s = score(), b = best(), record = s > b;
    if (record) localStorage.setItem(BEST, String(s));
    localStorage.setItem("mpg-run-plays", String(+(localStorage.getItem("mpg-run-plays") || 0) + 1));
    const t0 = performance.now();
    (function settle(now) { const d = (now - t0) / 1000; shake = Math.max(0, .45 - d); place(); renderer.render(scene, camera); if (d < .6) requestAnimationFrame(settle); })(t0);
    setTimeout(() => {
      panel(`<div class="r-card"><h2>${record ? T.runRecord : T.runOver}</h2><p class="r-big">${s}</p>
        <p class="g-muted">🌿 ${mint} · ${T.runBest}: ${Math.max(s, b)}</p>
        <div class="g-actions"><button class="btn-dark r-go">${T.runAgain}</button><button class="chip r-share">${T.share}</button></div></div>`);
      over.querySelector(".r-go").onclick = go; over.querySelector(".r-go").focus();
      over.querySelector(".r-share").onclick = () => opts.share(`${T.run[0]} — ${s} 🏃🌿 ${mint}`);
    }, 650);
  }
  function place() {   // camera: swoop in at the start, follow the runner, shake on a crash
    const k = intro > 0 ? intro * intro : 0;
    const sx = shake > 0 ? (Math.random() - .5) * shake * .6 : 0, sy = shake > 0 ? (Math.random() - .5) * shake * .6 : 0;
    camera.position.set(x * .55 + sx, 3.2 + y * .25 + k * 6 + sy, 6.4 + k * 5);
    camera.lookAt(x * .45, 1.1 - k * .5, -8);
    camera.fov = baseFov + Math.min(8, (speed - 13) * .45); camera.updateProjectionMatrix();
    sun.position.set(x - 7, 11, 5); sun.target.position.set(x, 0, -3);
  }

  /* ---------- loop ---------- */
  let baseFov = 62;
  function loop(now) {
    if (state !== "run") return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    // automatic quality: after the first seconds, slow phones lose shadows, dust and some resolution
    if (!lowQuality && frames < 150) { frames++; if (dt > 1 / 38) slowFrames++; if (frames === 150 && slowFrames > 70) degrade(); }
    intro = Math.max(0, intro - dt * .9);
    speed = Math.min(32, speed + dt * .35);
    const move = speed * dt; dist += move;
    segments.forEach((sg) => { sg.position.z += move; if (sg.position.z > SEG * 1.5) sg.position.z -= SEG * SEGS; });
    nextRow += move;
    if (nextRow > -96) { spawnRow(nextRow - 14 - rnd(0, 6) - speed * .15); nextRow -= 14 + speed * .15; }
    // runner
    x += (LANES[lane] - x) * Math.min(1, dt * 14);
    vy -= 28 * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = Math.max(vy, 0);
    slide = Math.max(0, slide - dt);
    step += dt * speed * .9;
    runner.position.set(x, y, 0);
    runner.rotation.z = (LANES[lane] - x) * -.12;
    runner.scale.y = slide > 0 ? .55 : 1;
    const sw = y > 0 ? 0 : Math.sin(step);
    legL.rotation.x = y > 0 ? .7 : sw * .9; legR.rotation.x = y > 0 ? -.4 : -sw * .9;
    armL.rotation.x = y > 0 ? -1.2 : -sw * .8; armR.rotation.x = y > 0 ? -1.2 : sw * .8;
    robe.position.y = y > 0 || slide ? 0 : Math.abs(sw) * .05;
    // things
    for (const t of things) {
      if (!t.alive) continue;
      t.mesh.position.z += move;
      if (t.kind === "mint" || t.kind === "tea") { t.mesh.rotation.y += dt * 2.6; t.mesh.position.y = t.base + Math.sin(now / 260 + t.mesh.position.z) * .08; }
      if (t.mesh.position.z > 8) { t.alive = false; t.mesh.visible = false; continue; }
      const dz = Math.abs(t.mesh.position.z), dx = Math.abs(t.mesh.position.x - x);
      if (dx > .9) continue;
      if (t.kind === "mint" || t.kind === "tea") {
        if (dz < .8 && !t.got) { t.got = true; t.alive = false; t.mesh.visible = false; mint += t.kind === "tea" ? 5 : 1; burst(t.mesh.position.x, t.mesh.position.y, t.mesh.position.z, t.kind === "tea" ? "#ffd27a" : "#9dffb8"); hudMint.classList.remove("pop"); void hudMint.offsetWidth; hudMint.classList.add("pop"); }
        continue;
      }
      const depth = t.kind === "cart" ? 1.4 : .75;
      if (dz < depth) {
        const hit = t.kind === "cart" || (t.kind === "crate" && y < .95) || (t.kind === "beam" && slide <= 0);
        if (hit) { end(); return; }
      }
    }
    // dust drifts and loops
    if (dust.visible) { const p = dustGeo.attributes.position; for (let i = 0; i < dustN; i++) { let z = p.getZ(i) + move * .9; if (z > 6) z -= 46; p.setZ(i, z); p.setY(i, p.getY(i) + Math.sin(now / 900 + i) * .002); } p.needsUpdate = true; }
    for (const sp of sparkles) { if (!sp.alive) continue; sp.t += dt; sp.v.y -= 6 * dt; sp.s.position.addScaledVector(sp.v, dt); sp.s.position.z += move; sp.s.material.opacity = Math.max(0, 1 - sp.t / .5); if (sp.t > .5) { sp.alive = false; sp.s.visible = false; } }
    place();
    hudScore.textContent = score(); hudMint.textContent = "🌿 " + mint;
    renderer.render(scene, camera);
    if (state === "run") raf = requestAnimationFrame(loop);
  }
  function degrade() {
    lowQuality = true;
    renderer.shadowMap.enabled = false; sun.castShadow = false;
    scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); });
    dust.visible = false;
    pixelRatio = Math.min(pixelRatio, 1.25); renderer.setPixelRatio(pixelRatio); fit();
  }

  /* ---------- full screen: the real one where the browser allows it, otherwise fill the page (iPhone) ---------- */
  const fsBtn = box.querySelector(".r-fs");
  const realFull = () => document.fullscreenElement || document.webkitFullscreenElement;
  const isFull = () => !!realFull() || stage.classList.contains("r-full");
  function setIcon() {
    const on = isFull();
    fsBtn.innerHTML = on ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    fsBtn.setAttribute("aria-label", on ? T.runExitFull : T.runFull); fsBtn.title = on ? T.runExitFull : T.runFull;
  }
  function toggleFull() {
    if (realFull()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (stage.classList.contains("r-full")) { stage.classList.remove("r-full"); document.documentElement.classList.remove("r-lock"); setIcon(); return; }
    const req = stage.requestFullscreen || stage.webkitRequestFullscreen;
    const fake = () => { stage.classList.add("r-full"); document.documentElement.classList.add("r-lock"); setIcon(); };
    if (req) { try { const p = req.call(stage, { navigationUI: "hide" }); if (p && p.catch) p.catch(fake); } catch (e) { fake(); } }
    else fake();
  }
  fsBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleFull(); fsBtn.blur(); });
  document.addEventListener("fullscreenchange", setIcon); document.addEventListener("webkitfullscreenchange", setIcon);
  addEventListener("keydown", (e) => {
    if (!box.isConnected) return;
    if (e.key === "f" || e.key === "F") { if (!/input|textarea/i.test(document.activeElement.tagName)) toggleFull(); }
    if (e.key === "Escape" && stage.classList.contains("r-full")) toggleFull();
  });

  /* ---------- controls ---------- */
  const keys = { ArrowLeft: "left", a: "left", q: "left", ArrowRight: "right", d: "right", ArrowUp: "jump", w: "jump", z: "jump", " ": "jump", ArrowDown: "duck", s: "duck" };
  addEventListener("keydown", (e) => {
    if (!box.isConnected) return;
    const a = keys[e.key]; if (!a || state !== "run") return;
    e.preventDefault(); act(a);
  });
  let sx = 0, sy = 0, st = 0;
  stage.addEventListener("touchstart", (e) => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; st = Date.now(); }, { passive: true });
  stage.addEventListener("touchmove", (e) => { if (state === "run") e.preventDefault(); }, { passive: false });
  stage.addEventListener("touchend", (e) => {
    if (e.target.closest && e.target.closest(".r-fs, .r-over")) return;
    const p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { if (Date.now() - st < 300) act("jump"); return; }   // a quick tap also jumps
    if (Math.abs(dx) > Math.abs(dy)) act(dx < 0 ? "left" : "right"); else act(dy < 0 ? "jump" : "duck");
  });
  document.addEventListener("visibilitychange", () => {   // pause when the phone screen turns off or the tab changes
    if (document.hidden && state === "run") { state = "paused"; cancelAnimationFrame(raf); panel(`<div class="r-card"><h2>${T.runPaused}</h2><button class="btn-dark r-go">${T.runResume}</button></div>`); over.querySelector(".r-go").onclick = () => { state = "run"; panel(""); last = performance.now(); loop(last); }; }
  });

  /* ---------- size, and a slow idle drift behind the start card ---------- */
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; baseFov = w / h < 0.8 ? 72 : 60; camera.fov = baseFov; camera.updateProjectionMatrix();
    if (state !== "run") { place(); renderer.render(scene, camera); }
  }
  new ResizeObserver(fit).observe(stage);
  (function idle(now) {   // the alley drifts slowly while the start card is shown
    if (state !== "ready") return;
    const move = .05; segments.forEach((sg) => { sg.position.z += move; if (sg.position.z > SEG * 1.5) sg.position.z -= SEG * SEGS; });
    step += .05; legL.rotation.x = Math.sin(step) * .3; legR.rotation.x = -Math.sin(step) * .3;
    place(); renderer.render(scene, camera); idleRaf = requestAnimationFrame(idle);
  })(performance.now());
  fit(); showStart();
}
