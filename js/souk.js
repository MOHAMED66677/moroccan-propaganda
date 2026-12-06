/* مساومة (Souk haggle): a souk day of 5 stalls. Each seller asks a price, hides the lowest price he will take,
   and has a patience that runs out: offer too low and he is insulted, too slow and he sends you away.
   Walk away at the right moment and he may call you back. Dialogue in Darija (English on English pages).
   All drawn in SVG and HTML, no image files. Loaded only when the game page opens. */

const rnd = (a, b) => a + Math.random() * (b - a);
const any = (a) => a[Math.floor(Math.random() * a.length)];
const r10 = (x) => Math.max(10, Math.round(x / 10) * 10);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- the souk: items and sellers ---------- */
const ITEMS = [
  { k: "rug", ar: "زربية", en: "Rug", min: 900, max: 2600 },
  { k: "lantern", ar: "فانوس نحاس", en: "Brass lantern", min: 260, max: 700 },
  { k: "babouche", ar: "بلغة", en: "Babouches", min: 140, max: 340 },
  { k: "tajine", ar: "طاجين", en: "Tajine pot", min: 120, max: 300 },
  { k: "teapot", ar: "برّاد", en: "Teapot", min: 220, max: 620 },
  { k: "bag", ar: "صاك ديال الجلد", en: "Leather bag", min: 320, max: 900 },
  { k: "argan", ar: "زيت أركان", en: "Argan oil", min: 110, max: 260 },
  { k: "pouf", ar: "بوف", en: "Pouf", min: 260, max: 620 },
];
const SELLERS = [
  { name: { ar: "با العربي", en: "Ba Larbi" }, kind: "kind", hat: "#7a1f1f", skin: "#c98b5e", beard: "#e8e2d6" },
  { name: { ar: "سي حميد", en: "Si Hmid" }, kind: "stubborn", hat: "#1f5fa8", skin: "#b07a4f", beard: "#2b1d14" },
  { name: { ar: "مول الحانوت", en: "The shopkeeper" }, kind: "drama", hat: "#0b6e3f", skin: "#d39a6c", beard: "#3a2a1c" },
  { name: { ar: "لالة زهرة", en: "Lalla Zahra" }, kind: "kind", hat: "#c1121f", skin: "#d8a074", scarf: true },
  { name: { ar: "عبد السلام", en: "Abdeslam" }, kind: "stubborn", hat: "#e3a21a", skin: "#a8714a", beard: "#1d140e" },
  { name: { ar: "الحاج بوشعيب", en: "Hajj Bouchaib" }, kind: "drama", hat: "#f3ead8", skin: "#c48558", beard: "#d9d3c8" },
];
const KINDS = {   // how fast they come down, how much patience, where their lowest price sits
  kind: { conc: .46, patience: 5, floor: [.38, .52], back: .2 },
  stubborn: { conc: .24, patience: 4, floor: [.5, .64], back: 0 },
  drama: { conc: .36, patience: 3, floor: [.42, .58], back: .1 },
};

/* ---------- what they say ({p} = price, {i} = item) ---------- */
const LINES = {
  ar: {
    hello: ["مرحبا بيك أ خويا! هاد {i} خدمة اليد، ديال الصح. غير ليك: {p} درهم.", "تفضل تفضل، شوف غير بعينيك. هاد {i} بـ{p} درهم، ثمن الأحباب.", "الله يعاونك! {i} زوين بحالك، {p} درهم وصافي."],
    counter: ["لا لا لا… خليها {p} درهم، والله ما كنربح فيها.", "عطيني {p} درهم ونتهناو بجوج.", "ماشي حتى لهاد الدرجة! {p} درهم، هادشي اللي كاين.", "واخا، غير حيت وجهك زوين: {p} درهم."],
    insult: ["واش كتضحك عليا؟ هاد الثمن ما يشريش حتى الكاغيط!", "الله يهديك! سير شوف فالجوطية بهاد الثمن.", "أعوذ بالله! نتا بغيتي تخرج عليا؟"],
    deal: ["صافي، بيعة مبروكة! الله يبارك ليك فيها.", "واخا، غير حيت نتا ولد الناس. خوذ.", "مبروك عليك، دعي معانا!"],
    end: ["سير الله يسهل عليك، ما بقاش عندي وقت.", "صافي، ما تبيعش ما تشريش. الله يجيب.", "خلاص، سير لعند جاري."],
    callback: ["أجي أجي أ خويا! آخر ثمن: {p} درهم، ما تقولها لحد.", "تسنى تسنى! {p} درهم، غير باش نستفتح."],
    gone: ["الله يجيب… (ما عيّطش عليك)"],
  },
  en: {
    hello: ["Welcome, my brother! This {i} is handmade, the real thing. For you only: {p} dirhams.", "Come in, come in, look with your own eyes. This {i} is {p} dirhams, a friend's price.", "God bless! A beautiful {i}, like you. {p} dirhams, that's it."],
    counter: ["No no no… make it {p} dirhams, I swear I make nothing.", "Give me {p} dirhams and we are both happy.", "Not that far! {p} dirhams, that's what it is.", "Fine, only because you have a kind face: {p} dirhams."],
    insult: ["Are you laughing at me? That price doesn't even buy the paper!", "May God guide you! Go to the flea market with that price.", "God forbid! You want to ruin me?"],
    deal: ["Done, a blessed sale! Enjoy it.", "Fine, only because you're a good person. Take it.", "Congratulations, pray for us!"],
    end: ["Go in peace, I have no more time.", "Enough, no sale, no deal. God provides.", "That's it, go see my neighbour."],
    callback: ["Come back, come back! Last price: {p} dirhams, don't tell anyone.", "Wait, wait! {p} dirhams, just for my first sale of the day."],
    gone: ["God provides… (he didn't call you back)"],
  },
};

/* ---------- drawings ---------- */
function face(s, mood) {   // mood: happy, calm, cross, angry
  const mouth = { happy: "M40 66 Q50 76 60 66", calm: "M41 68 Q50 71 59 68", cross: "M41 70 Q50 66 59 70", angry: "M40 72 Q50 62 60 72" }[mood];
  const brow = mood === "angry" ? '<path d="M33 40l11 4M67 40l-11 4" stroke="#1d140e" stroke-width="3" stroke-linecap="round"/>' : mood === "cross" ? '<path d="M34 42h10M56 42h10" stroke="#1d140e" stroke-width="3" stroke-linecap="round"/>' : '<path d="M34 41q5-3 10 0M56 41q5-3 10 0" stroke="#1d140e" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  const head = s.scarf
    ? `<path d="M18 58 Q16 16 50 14 Q84 16 82 58 L82 96 L18 96z" fill="${s.hat}"/><path d="M26 40 Q50 22 74 40 L74 70 Q50 92 26 70z" fill="${s.skin}"/>`
    : `<ellipse cx="50" cy="56" rx="27" ry="31" fill="${s.skin}"/><path d="M24 36 Q50 4 76 36 Q50 28 24 36z" fill="${s.hat}"/><rect x="24" y="33" width="52" height="7" rx="3" fill="${s.hat}" opacity=".85"/>`;
  const beard = s.beard ? `<path d="M27 62 Q30 92 50 94 Q70 92 73 62 Q66 78 50 78 Q34 78 27 62z" fill="${s.beard}"/>` : "";
  const cheeks = mood === "angry" ? '<circle cx="34" cy="60" r="5" fill="#d9483b" opacity=".45"/><circle cx="66" cy="60" r="5" fill="#d9483b" opacity=".45"/>' : "";
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${s.scarf ? "" : `<path d="M14 100 Q14 82 50 80 Q86 82 86 100z" fill="${s.hat}" opacity=".7"/>`}${head}${cheeks}${beard}${brow}
    <circle cx="40" cy="50" r="3.2" fill="#1d140e"/><circle cx="60" cy="50" r="3.2" fill="#1d140e"/><path d="M50 52v8" stroke="#8a5533" stroke-width="2" stroke-linecap="round"/>
    <path d="${mouth}" stroke="#5a2418" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
}
const ART = {
  rug: '<rect x="12" y="20" width="76" height="60" rx="3" fill="#b3121c"/><rect x="18" y="26" width="64" height="48" fill="none" stroke="#e3a21a" stroke-width="3"/><path d="M50 32l14 18-14 18-14-18z" fill="#1f5fa8" stroke="#f3ead8" stroke-width="2"/><path d="M12 24h-6M12 36h-6M12 48h-6M12 60h-6M12 72h-6M88 24h6M88 36h6M88 48h6M88 60h6M88 72h6" stroke="#f3ead8" stroke-width="2"/>',
  lantern: '<path d="M50 8v10" stroke="#6b4a1a" stroke-width="3"/><path d="M36 20h28l6 40-20 26-20-26z" fill="#c9992f" stroke="#6b4a1a" stroke-width="2.5"/><g fill="#fff2c2"><circle cx="44" cy="34" r="2.6"/><circle cx="56" cy="34" r="2.6"/><circle cx="50" cy="44" r="2.6"/><circle cx="42" cy="52" r="2.6"/><circle cx="58" cy="52" r="2.6"/><circle cx="50" cy="62" r="2.6"/></g>',
  babouche: '<path d="M10 62 Q12 44 40 44 Q70 42 90 58 Q92 70 70 72 L20 72 Q10 72 10 62z" fill="#e3a21a" stroke="#7a4a12" stroke-width="2.5"/><path d="M40 44 Q46 58 30 66" fill="none" stroke="#7a4a12" stroke-width="2"/><path d="M58 52l4 4M66 54l4 4M74 57l4 3" stroke="#b3121c" stroke-width="2"/>',
  tajine: '<ellipse cx="50" cy="76" rx="40" ry="8" fill="#8a3b1d"/><path d="M18 74 Q50 12 82 74z" fill="#b5532a" stroke="#6e2a10" stroke-width="2.5"/><circle cx="50" cy="22" r="5" fill="#b5532a" stroke="#6e2a10" stroke-width="2"/><path d="M30 62 Q50 54 70 62" stroke="#f3ead8" stroke-width="2.5" fill="none"/>',
  teapot: '<path d="M20 54 Q10 40 4 36" stroke="#9aa0a6" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="60" rx="26" ry="22" fill="#c4c8cc" stroke="#6d7176" stroke-width="2.5"/><path d="M38 40 Q50 24 62 40z" fill="#c4c8cc" stroke="#6d7176" stroke-width="2"/><circle cx="50" cy="22" r="4" fill="#9aa0a6"/><path d="M74 46 Q92 50 76 72" stroke="#2a2a2a" stroke-width="5" fill="none"/>',
  bag: '<path d="M22 40h56l6 44H16z" fill="#8a4b22" stroke="#4e2810" stroke-width="2.5"/><path d="M36 40 Q36 18 50 18 Q64 18 64 40" fill="none" stroke="#4e2810" stroke-width="4"/><path d="M22 52h56" stroke="#e3a21a" stroke-width="3"/><circle cx="50" cy="52" r="4" fill="#e3a21a"/>',
  argan: '<rect x="38" y="10" width="24" height="12" rx="2" fill="#2b1d14"/><path d="M34 22h32v8l6 10v44H28V40l6-10z" fill="#e3a21a" stroke="#7a4a12" stroke-width="2.5" opacity=".9"/><rect x="32" y="50" width="36" height="22" fill="#f3ead8"/><path d="M42 61h16" stroke="#0b6e3f" stroke-width="3"/>',
  pouf: '<ellipse cx="50" cy="70" rx="40" ry="14" fill="#7a3b12"/><path d="M10 52 Q10 36 50 36 Q90 36 90 52 L90 70 Q50 86 10 70z" fill="#b5652a" stroke="#5a2a0a" stroke-width="2.5"/><ellipse cx="50" cy="44" rx="36" ry="9" fill="#c97a3a"/><path d="M50 37v15M30 40l6 12M70 40l-6 12" stroke="#f3ead8" stroke-width="2"/>',
};
const itemSvg = (k) => `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[k]}</svg>`;

export function start(box, T, opts) {
  const L = LINES[opts.lang === "en" ? "en" : "ar"], lang = opts.lang === "en" ? "en" : "ar";
  const say = (key, vars = {}) => any(L[key]).replace("{p}", vars.p ?? "").replace("{i}", vars.i ?? "");
  const DH = T.hagDh;
  const BEST = "mpg-haggle-best";
  let best = +(localStorage.getItem(BEST) || 0);

  box.innerHTML = `<div class="h-stage" dir="${lang === "en" ? "ltr" : "rtl"}"><div class="h-game"></div><div class="r-over"></div></div>`;
  const game = box.querySelector(".h-game"), over = box.querySelector(".r-over");
  let day, i, total, stall;

  function newDay() {
    const sellers = shuffle(SELLERS), items = shuffle(ITEMS);
    day = [0, 1, 2, 3, 4].map((n) => {
      const s = sellers[n % sellers.length], it = items[n], K = KINDS[s.kind];
      const ask = r10(rnd(it.min, it.max));
      return { s, it, K, ask, now: ask, floor: r10(ask * rnd(...K.floor)), patience: K.patience, offers: 0, log: [], done: null, paid: 0, mood: "happy", back: false };
    });
    i = 0; total = { saved: 0, pts: 0, deals: 0, masters: 0 };
  }

  function draw() {
    const st = day[i], name = st.it[lang];
    const offerMax = st.now - 10;
    if (st.offer == null || st.offer > offerMax) st.offer = r10(st.now * .5);
    game.innerHTML = `<div class="h-top"><span>${T.hagStall} ${i + 1}/5</span><span>${T.hagSaved}: <b>${total.pts}</b></span></div>
      <div class="h-scene">
        <div class="h-seller">${face(st.s, st.mood)}<b>${st.s.name[lang]}</b></div>
        <div class="h-bubble" dir="auto">${st.log.length ? st.log[st.log.length - 1].t : ""}</div>
        <div class="h-item">${itemSvg(st.it.k)}<span>${name}</span><b class="h-tag">${st.ask !== st.now ? `<s>${st.ask}</s> ` : ""}${st.now} ${DH}</b></div>
      </div>
      <div class="h-pat" aria-label="${T.hagPatience}">${T.hagPatience}: ${"🍵".repeat(Math.max(0, st.patience))}${"·".repeat(Math.max(0, st.K.patience - st.patience))}</div>
      ${st.done ? `<div class="h-result ${st.done === "deal" ? "ok" : "no"}">${st.done === "deal"
          ? `${T.hagPaid} <b>${st.paid} ${DH}</b> · ${T.hagSavedOn} ${Math.round((1 - st.paid / st.ask) * 100)}%${st.paid <= st.floor * 1.06 ? ` · <b>${T.hagMaster}</b>` : ""}`
          : T.hagNoDeal}<br><small>${T.hagFloor}: ${st.floor} ${DH}</small></div>
         <div class="h-actions"><button class="btn-dark" data-a="next">${i < 4 ? T.hagNext : T.hagEndDay}</button></div>`
        : `<div class="h-offer"><button class="chip" data-a="minus" aria-label="−">−</button><output class="h-val">${st.offer} ${DH}</output><button class="chip" data-a="plus" aria-label="+">+</button></div>
         <input class="h-range" type="range" min="10" max="${offerMax}" step="10" value="${st.offer}" aria-label="${T.hagYourOffer}">
         <div class="h-actions"><button class="btn-dark" data-a="offer">${T.hagOffer}</button><button class="chip" data-a="accept">${T.hagAccept} ${st.now}</button><button class="chip" data-a="walk">${T.hagWalk}</button></div>`}
      <ol class="h-log">${st.log.slice(0, -1).reverse().map((x) => `<li class="${x.me ? "me" : ""}" dir="auto">${x.t}</li>`).join("")}</ol>`;
    const range = game.querySelector(".h-range");
    if (range) range.oninput = () => { st.offer = +range.value; game.querySelector(".h-val").textContent = `${st.offer} ${DH}`; };
  }

  function finish(st, how, paid) {
    st.done = how; st.paid = paid || 0;
    if (how === "deal") {
      const saved = 1 - paid / st.ask, master = paid <= st.floor * 1.06;
      total.deals++; total.saved += saved; if (master) total.masters++;
      total.pts += Math.max(0, Math.round(saved * 100)) + (master ? 25 : 0);
      st.mood = "happy";
    }
  }

  function act(a) {
    const st = day[i];
    if (a === "next") { if (i < 4) { i++; begin(); } else summary(); return; }
    if (st.done) return;
    if (a === "minus") { st.offer = Math.max(10, st.offer - 10); draw(); return; }
    if (a === "plus") { st.offer = Math.min(st.now - 10, st.offer + 10); draw(); return; }
    if (a === "accept") { st.log.push({ me: true, t: `${T.hagMe}: ${T.hagAccept} ${st.now} ${DH}` }); st.log.push({ t: say("deal") }); finish(st, "deal", st.now); draw(); return; }
    if (a === "walk") {
      st.log.push({ me: true, t: `${T.hagMe}: ${T.hagWalkSay}` });
      const chance = (st.now <= st.floor * 1.3 ? .8 : .3) + st.K.back;
      if (!st.back && Math.random() < chance) {
        st.back = true; st.now = Math.max(st.floor, r10(st.now * .85)); st.patience = 1; st.mood = "calm";
        st.log.push({ t: say("callback", { p: st.now }) });
      } else { st.log.push({ t: say("gone") }); st.mood = "cross"; finish(st, "none"); }
      draw(); return;
    }
    if (a === "offer") {
      const o = st.offer; st.offers++;
      st.log.push({ me: true, t: `${T.hagMe}: ${o} ${DH}` });
      if (o < st.floor * .55) {   // insulting
        st.patience -= st.s.kind === "drama" ? 3 : 2; st.mood = "angry";
        st.log.push({ t: say("insult") });
      } else if (o >= st.floor && st.now - o <= st.now * .12) {   // close enough to a price he takes
        st.log.push({ t: say("deal") }); finish(st, "deal", o); draw(); return;
      } else {
        st.patience -= 1;
        const target = Math.max(o, st.floor), next = Math.max(st.floor, r10(st.now - (st.now - target) * st.K.conc * rnd(.8, 1.2)));
        if (next <= o) { st.log.push({ t: say("deal") }); finish(st, "deal", o); draw(); return; }
        st.now = next; st.mood = o >= st.floor * .85 ? "calm" : "cross";
        st.log.push({ t: say("counter", { p: st.now }) });
      }
      if (st.patience <= 0) {
        if (o >= st.floor) { st.log.push({ t: say("deal") }); finish(st, "deal", o); }   // tired, but the offer is one he can take
        else { st.log.push({ t: say("end") }); st.mood = "angry"; finish(st, "none"); }
      }
      draw();
    }
  }
  game.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b) act(b.dataset.a); });

  function begin() {
    const st = day[i];
    st.log.push({ t: say("hello", { p: st.ask, i: lang === "en" ? st.it.en.toLowerCase() : st.it.ar }) });
    draw();
  }
  function intro() {
    over.hidden = false;
    over.innerHTML = `<div class="r-card"><h2>${T.hag[0]}</h2><p>${T.hagHow}</p>${best ? `<p class="g-muted">${T.runBest}: <b>${best}</b></p>` : ""}<button class="btn-dark" data-go>${T.hagStart}</button></div>`;
    over.querySelector("[data-go]").onclick = () => { over.hidden = true; newDay(); begin(); };
  }
  function summary() {
    const avg = total.deals ? total.saved / 5 : 0;
    const rank = T.hagRanks[avg < .2 ? 0 : avg < .33 ? 1 : avg < .45 ? 2 : 3];
    const record = total.pts > best;
    if (record) { best = total.pts; try { localStorage.setItem(BEST, String(best)); } catch (e) {} }
    over.hidden = false;
    over.innerHTML = `<div class="r-card"><h2>${record ? T.runRecord : T.hagDayOver}</h2><p class="r-big">${total.pts}</p>
      <p><b>${rank}</b><br>${T.hagDeals}: ${total.deals}/5 · ${T.hagMasters}: ${total.masters}<br>${T.runBest}: <b>${best}</b></p>
      <div class="g-actions" style="justify-content:center"><button class="btn-dark" data-go>${T.hagAgain}</button><button class="chip" data-share>${T.share}</button></div></div>`;
    over.querySelector("[data-go]").onclick = () => { over.hidden = true; newDay(); begin(); };
    over.querySelector("[data-share]").onclick = () => opts.share(`🧺 ${T.hag[0]}: ${total.pts}\n${rank}\n${day.map((d) => d.done === "deal" ? (d.paid <= d.floor * 1.06 ? "🏆" : "🟩") : "🟥").join("")}`);
  }
  intro();
}
