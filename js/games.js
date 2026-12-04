/* Daily Moroccan games: كلمة اليوم (word of the day), ربط (four groups), خمّن المدينة (guess the city).
   A new puzzle every day (Morocco date), progress and streaks kept on the reader's phone (localStorage), nothing sent anywhere.
   To add puzzles: append to WORDS, LINKS or CITIES below. */
(function () {
  "use strict";

  /* ---------- puzzles ---------- */
  // 5-letter words from Moroccan life, with one line shown after the game
  const WORDS = [
    ["مراكش", "المدينة الحمراء، أسسها المرابطون في القرن الحادي عشر."],
    ["طاجين", "طبق يُطهى ببطء في إناء من الفخار بغطاء مخروطي."],
    ["قفطان", "لباس تقليدي مغربي للمناسبات، يطرَّز بالسفيفة والعقاد."],
    ["مكناس", "عاصمة المولى إسماعيل ومدينة الزيتون."],
    ["حريرة", "حساء رمضان المغربي بالطماطم والعدس والحمص."],
    ["أركان", "شجرة لا تنبت إلا في جنوب غرب المغرب، يُستخرج منها زيت ثمين."],
    ["تطوان", "الحمامة البيضاء، مدينتها العتيقة تراث عالمي."],
    ["جلابة", "اللباس المغربي الطويل ذو القبّ."],
    ["بغرير", "فطيرة الألف ثقب، تؤكل بالعسل والزبدة."],
    ["قنديل", "مصباح تقليدي من النحاس المثقوب يرسم الضوء على الجدران."],
    ["إفران", "سويسرا المغرب، تكسوها الثلوج في الشتاء."],
    ["نعناع", "لا يكتمل أتاي بدونه."],
    ["بندير", "دف خشبي بجلد مشدود، حاضر في الأعراس والمواسم."],
    ["صومعة", "مئذنة المسجد، ومن أشهرها صومعة الكتبية وصومعة حسان."],
    ["زيتون", "من أقدم أشجار المغرب، ومكناس من عواصمه."],
    ["بركان", "مدينة في الشرق تشتهر بالبرتقال والكليمونتين."],
    ["طربوش", "الطاقية الحمراء التي ارتبطت بمدينة فاس."],
    ["رفيسة", "طبق الدجاج والعدس والمسمن، يُقدَّم للأم بعد الولادة."],
    ["فانوس", "يزيّن البيوت والأزقة، خاصة في رمضان."],
    ["كمنجة", "الكمان، رفيق الطرب الأندلسي والملحون."],
    ["مدينة", "المدينة العتيقة: قلب كل مدينة مغربية بأسوارها وأسواقها."],
    ["ليمون", "الحامض المصيّر يعطي الطاجين نكهته."],
    ["أزمور", "مدينة على مصب أم الربيع، يقصدها الفنانون."],
    ["منارة", "ترشد السفن، ومنها منارة رأس سبارطيل في طنجة."],
    ["مقروط", "حلوى بالسميد والتمر تُغمس في العسل."],
    ["سجادة", "زربية الصلاة، وللزرابي المغربية شهرة عالمية."],
    ["لوطار", "آلة وترية شعبية حاضرة في العيطة والأمازيغية."],
    ["زعلوك", "سلطة الباذنجان المطبوخ بالطماطم والتوابل."],
    ["صحراء", "من مرزوكة إلى الداخلة، كثبان ونجوم."],
    ["أصيلة", "مدينة الجداريات وموسمها الثقافي الدولي."],
    ["طنجية", "قِدر اللحم المراكشي الذي يُطهى في رماد الفرناتشي."],
  ];

  // four groups of four (difficulty 0 = easiest)
  const LINKS = [
    [["أطباق مغربية", ["طاجين", "كسكس", "بسطيلة", "رفيسة"]],
     ["مدن على الأطلسي", ["الصويرة", "أكادير", "الجديدة", "آسفي"]],
     ["آلات موسيقية", ["بندير", "لوطار", "الكمبري", "الغيطة"]],
     ["أندية كرة القدم", ["الوداد", "الرجاء", "الجيش", "الفتح"]]],
    [["لباس تقليدي", ["جلابة", "قفطان", "بلغة", "طربوش"]],
     ["حلويات", ["شباكية", "كعب الغزال", "غريبة", "سلّو"]],
     ["عواصم إمبراطورية", ["فاس", "مكناس", "مراكش", "الرباط"]],
     ["أنهار", ["سبو", "ملوية", "أم الربيع", "درعة"]]],
    [["عُدّة أتاي", ["براد", "صينية", "كيسان", "مقراج"]],
     ["توابل", ["كمون", "زعفران", "قرفة", "رأس الحانوت"]],
     ["فنون الرقص والغناء", ["أحيدوس", "أحواش", "العيطة", "كناوة"]],
     ["معالم", ["الكتبية", "صومعة حسان", "القرويين", "جامع الفنا"]]],
    [["منتجات الأرض", ["أركان", "زيتون", "تمر", "برتقال"]],
     ["مناطق", ["سوس", "الريف", "دكالة", "الغرب"]],
     ["في الصحراء", ["مرزوكة", "زاكورة", "محاميد الغزلان", "تافيلالت"]],
     ["جبال", ["توبقال", "الأطلس", "جبل موسى", "بويبلان"]]],
    [["أبواب مشهورة", ["باب بوجلود", "باب المنصور", "باب أكناو", "باب الرواح"]],
     ["أكلات الشارع", ["بيصارة", "مسمن", "سفنج", "بابوش"]],
     ["مدن الشمال", ["طنجة", "تطوان", "شفشاون", "العرائش"]],
     ["حرف تقليدية", ["الزليج", "الدباغة", "الطرز", "النقش على الجبس"]]],
    [["في الحمّام", ["الكيس", "الصابون البلدي", "الغاسول", "السطل"]],
     ["مشروبات", ["أتاي", "رايب", "لبن", "عصير الأفوكا"]],
     ["مدن الشرق", ["وجدة", "بركان", "الناظور", "فكيك"]],
     ["أعياد ومناسبات", ["العيد الكبير", "عاشوراء", "المولد", "رأس السنة الأمازيغية"]]],
  ];

  // cities: name, other spellings, five clues from hardest to easiest
  const CITIES = [
    ["شفشاون", ["الشاون", "شاون"], ["تقع في جبال الريف.", "تأسست سنة 1471.", "تشتهر بجبن الماعز.", "قريبة من منبع رأس الماء.", "«الجوهرة الزرقاء» بأزقتها المصبوغة بالأزرق."]],
    ["الصويرة", ["صويرة"], ["مدينة على المحيط الأطلسي.", "اشتهرت قديماً باسم «موكادور».", "تشتهر بحرفة خشب العرعار.", "تحتضن مهرجان كناوة كل سنة.", "تلقّب بـ«مدينة الرياح»."]],
    ["فاس", [], ["أسسها إدريس الأول سنة 789.", "تضم مدابغ شوارة الشهيرة.", "من أبوابها باب بوجلود.", "بها جامعة القرويين، من أقدم جامعات العالم.", "العاصمة العلمية للمغرب."]],
    ["مراكش", [], ["أسسها المرابطون في القرن الحادي عشر.", "بها حديقة ماجوريل.", "تعلوها صومعة الكتبية.", "قلبها ساحة جامع الفنا.", "«المدينة الحمراء»."]],
    ["طنجة", [], ["مسقط رأس الرحالة ابن بطوطة.", "قريبة منها مغارة هرقل.", "بها ميناء طنجة المتوسط.", "تطل على مضيق جبل طارق.", "«عروس الشمال»."]],
    ["إفران", ["افران"], ["تقع على ارتفاع نحو 1665 متراً.", "بها جامعة الأخوين.", "يتوسطها تمثال أسد من حجر.", "تكسوها الثلوج في الشتاء.", "«سويسرا المغرب»."]],
    ["ورزازات", [], ["قريبة من قصبة آيت بن حدو.", "قربها محطة «نور» للطاقة الشمسية.", "تُلقّب بـ«بوابة الصحراء».", "بها استوديوهات سينمائية كبرى.", "«هوليود إفريقيا»."]],
    ["الرباط", ["رباط"], ["تقع على مصب نهر أبي رقراق.", "بها قصبة الأوداية.", "تقف فيها صومعة حسان.", "تجاورها مدينة سلا.", "عاصمة المملكة."]],
    ["الدار البيضاء", ["البيضاء", "كازا", "كازابلانكا"], ["كانت تسمى «أنفا».", "بها مسجد الحسن الثاني على البحر.", "مدينة ناديي الوداد والرجاء.", "العاصمة الاقتصادية للمغرب.", "«كازا»."]],
    ["أكادير", ["اكادير"], ["أعيد بناؤها بعد زلزال سنة 1960.", "فوقها قصبة أكادير أوفلا.", "عاصمة جهة سوس ماسة.", "على جبلها عبارة «الله الوطن الملك».", "مدينة الشاطئ الطويل في الجنوب."]],
    ["مكناس", [], ["قريبة من آثار وليلي.", "بها هري السواني.", "من أبوابها باب المنصور.", "اتخذها المولى إسماعيل عاصمة.", "«مدينة الزيتون»."]],
    ["تطوان", [], ["قريبة من شاطئ مرتيل.", "بها مدرسة للفنون الجميلة.", "مدينتها العتيقة تراث عالمي منذ 1997.", "عُرفت بطابعها الأندلسي.", "«الحمامة البيضاء»."]],
    ["وجدة", [], ["قريبة من الحدود الشرقية.", "أكلتها الشعبية «كرنطيطة».", "بها جامعة محمد الأول.", "تشتهر بالطرب الغرناطي.", "عاصمة الجهة الشرقية."]],
  ];
  const MORE_CITIES = ["الحسيمة", "الناظور", "العيون", "الداخلة", "تازة", "سطات", "خريبكة", "بني ملال", "الجديدة", "آسفي", "القنيطرة", "العرائش", "تارودانت", "تيزنيت", "زاكورة", "الراشيدية", "سلا", "المحمدية", "بركان", "أصيلة", "أزمور", "خنيفرة", "الفنيدق", "كلميم"];

  /* ---------- helpers ---------- */
  const LETTER = { "أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ؤ": "و", "ئ": "ي" };
  const letters = (w) => [...w].map((c) => LETTER[c] || c).filter((c) => c.trim() && c !== "ـ");
  const fold = (w) => letters(w).join("").replace(/ة/g, "ه");
  const WORD_LIST = WORDS.filter(([w]) => letters(w).length === 5);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function today() {   // Morocco date and puzzle number (1 = launch day)
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const day = Math.floor(Date.UTC(+p.year, +p.month - 1, +p.day) / 864e5) - Math.floor(Date.UTC(2026, 11, 5) / 864e5);
    return { day: Math.max(0, day), n: Math.max(0, day) + 1 };
  }
  const pick = (list, day, salt) => list[(day * 7 + salt) % list.length];
  function rng(seed) { return () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; }
  const shuffle = (arr, r) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  function record(game, won, extra) {   // played / won / streak / best, once per day
    const t = today(), s = load("mpg-stats-" + game, { played: 0, won: 0, streak: 0, best: 0, last: -9, dist: {} });
    if (s.lastPlayed === t.day) return s;
    s.played++; s.lastPlayed = t.day;
    if (won) { s.won++; s.streak = s.last === t.day - 1 ? s.streak + 1 : 1; s.best = Math.max(s.best, s.streak); s.last = t.day; if (extra != null) s.dist[extra] = (s.dist[extra] || 0) + 1; }
    else s.streak = 0;
    save("mpg-stats-" + game, s); return s;
  }

  /* ---------- texts ---------- */
  const TX = {
    ar: {
      games: "ألعاب", daily: "ألغاز يومية", back: "كل الألعاب", how: "طريقة اللعب", share: "مشاركة النتيجة", copied: "تم نسخ النتيجة",
      newTomorrow: "لغز جديد غداً", played: "لعبت", wins: "فوز", streak: "سلسلة", best: "أفضل سلسلة", puzzle: "لغز رقم",
      arabicOnly: "", enter: "تأكيد", del: "حذف",
      word: ["كلمة اليوم", "خمّن كلمة من خمسة أحرف في ست محاولات."],
      link: ["ربط", "16 كلمة مغربية، اكتشف المجموعات الأربع."],
      city: ["خمّن المدينة", "مدينة مغربية مخفية، وخمسة تلميحات."],
      wordHow: "اكتب كلمة من 5 أحرف ثم اضغط «تأكيد». الأخضر: حرف في مكانه. الزعفراني: حرف موجود في مكان آخر. الرمادي: حرف غير موجود. الهمزة على الألف لا تُحتسب.",
      tooShort: "الكلمة من 5 أحرف", winW: ["عبقري!", "رائع!", "ممتاز!", "مزيان!", "برافو!", "على الحافة!"], lostW: "الكلمة كانت:",
      linkHow: "اختر 4 كلمات بينها رابط ثم اضغط «تحقق». لديك 4 أخطاء فقط. كل مجموعة لها لون من ألوان الزليج.",
      check: "تحقق", shuffleL: "خلط", clear: "إلغاء", mistakes: "الأخطاء المتبقية", oneAway: "قريب! كلمة واحدة خاطئة", winL: "حللت المجموعات كلها!", lostL: "انتهت المحاولات",
      cityHow: "تظهر التلميحات واحداً تلو الآخر من الأصعب إلى الأسهل. اختر المدينة من القائمة. كلما خمّنت مبكراً ربحت نقاطاً أكثر.",
      clue: "تلميح", guessCity: "اكتب اسم المدينة…", guessBtn: "خمّن", pickList: "اختر مدينة من القائمة", wrong: "ليست هي", skip: "تلميح آخر", winC: "أحسنت! هي", lostC: "المدينة كانت:", points: "نقاط",
    },
    en: {
      games: "Games", daily: "Daily puzzles", back: "All games", how: "How to play", share: "Share result", copied: "Result copied",
      newTomorrow: "New puzzle tomorrow", played: "Played", wins: "Won", streak: "Streak", best: "Best streak", puzzle: "Puzzle",
      arabicOnly: "The puzzles are in Arabic.", enter: "Enter", del: "Delete",
      word: ["Word of the day", "Guess a five-letter Arabic word in six tries."],
      link: ["Link", "16 Moroccan words, find the four groups."],
      city: ["Guess the city", "A hidden Moroccan city and five clues."],
      wordHow: "Type a 5-letter word and press Enter. Green: right letter, right place. Saffron: in the word, elsewhere. Grey: not in the word. Hamza on alif is ignored.",
      tooShort: "Five letters needed", winW: ["Genius!", "Brilliant!", "Excellent!", "Mzyan!", "Bravo!", "Phew!"], lostW: "The word was:",
      linkHow: "Pick 4 words that share a link and press Check. Only 4 mistakes allowed. Each group has a zellige colour.",
      check: "Check", shuffleL: "Shuffle", clear: "Deselect", mistakes: "Mistakes left", oneAway: "One away!", winL: "All groups found!", lostL: "Out of tries",
      cityHow: "Clues appear one by one, hardest first. Pick the city from the list. The sooner you guess, the more points.",
      clue: "Clue", guessCity: "Type the city…", guessBtn: "Guess", pickList: "Pick a city from the list", wrong: "Not this one", skip: "Another clue", winC: "Well done! It's", lostC: "The city was:", points: "points",
    },
    zgh: {
      games: "ⵜⵉⵎⵓⵔⴰⵔⵉⵏ", daily: "ⵜⵉⵎⵓⵔⴰⵔⵉⵏ ⵏ ⵢⴰⵍ ⴰⵙⵙ", back: "ⴰⴽⴽⵯ ⵜⵉⵎⵓⵔⴰⵔⵉⵏ", how: "ⵎⴰⵎⴽ ⴰⴷ ⵜⵓⵔⴰⵔⴷ", share: "ⴱⴹⵓ", copied: "ⵉⵜⵜⵓⵙⵏⵖⵍ",
      newTomorrow: "ⵜⴰⵎⵓⵔⴰⵔⵜ ⵜⴰⵎⴰⵢⵏⵓⵜ ⴰⵙⴽⴽⴰ", played: "ⵜⵓⵔⴰⵔⴷ", wins: "ⵜⵔⴱⵃⴷ", streak: "ⴰⵎⵙⵍⵙⵍ", best: "ⴰⵎⵙⵍⵙⵍ ⵢⵓⴼⵏ", puzzle: "ⵓⵟⵟⵓⵏ",
      arabicOnly: "ⵜⵉⵎⵓⵔⴰⵔⵉⵏ ⵙ ⵜⵄⵔⴰⴱⵜ.", enter: "ⴰⵙⵏⵜⵎ", del: "ⴽⴽⵙ",
      word: ["ⴰⵡⴰⵍ ⵏ ⵡⴰⵙⵙ", "ⵙⵙⵏ ⴰⵡⴰⵍ ⵙ 5 ⵏ ⵉⵙⴽⴽⵉⵍⵏ."],
      link: ["ⵙⵎⵓⵏ", "16 ⵏ ⵡⴰⵡⴰⵍⵏ, ⴰⴼ 4 ⵏ ⵜⵔⴰⴱⴱⵓⵜⵉⵏ."],
      city: ["ⵙⵙⵏ ⵜⴰⵖⵔⵎ", "ⵜⴰⵖⵔⵎ ⵜⴰⵎⵖⵔⵉⴱⵉⵜ ⴷ 5 ⵏ ⵜⵎⴰⵜⴰⵔⵉⵏ."],
      wordHow: "ⴰⵔⵓ ⴰⵡⴰⵍ ⵙ 5 ⵏ ⵉⵙⴽⴽⵉⵍⵏ.", tooShort: "5 ⵏ ⵉⵙⴽⴽⵉⵍⵏ", winW: ["!", "!", "!", "!", "!", "!"], lostW: "ⴰⵡⴰⵍ:",
      linkHow: "ⵙⵜⵉ 4 ⵏ ⵡⴰⵡⴰⵍⵏ.", check: "ⵙⵙⵏⵜⵍ", shuffleL: "ⵙⵎⵓⵍⵍⵓ", clear: "ⴽⴽⵙ", mistakes: "ⵜⵓⵛⵛⴹⵉⵡⵉⵏ", oneAway: "ⵢⴰⵏ ⵓⵡⴰⵍ!", winL: "ⵜⵔⴱⵃⴷ!", lostL: "ⵉⴽⵎⵍ",
      cityHow: "ⵜⵉⵎⴰⵜⴰⵔⵉⵏ ⵢⴰⵜ ⵙ ⵢⴰⵜ.", clue: "ⵜⴰⵎⴰⵜⴰⵔⵜ", guessCity: "ⴰⵔⵓ ⵉⵙⵎ ⵏ ⵜⵖⵔⵎ…", guessBtn: "ⵙⵙⵏ", pickList: "ⵙⵜⵉ ⵙⴳ ⵜⵍⴳⴰⵎⵜ", wrong: "ⵓⵔ ⴷ ⵜⴰⴷ", skip: "ⵜⴰⵎⴰⵜⴰⵔⵜ ⵢⴰⴹⵏ", winC: "ⵜⵔⴱⵃⴷ!", lostC: "ⵜⴰⵖⵔⵎ:", points: "ⵜⵉⵏⵇⵉⴹⵉⵏ",
    },
  };

  /* ---------- icons (our own drawings: zellige tiles, a star, a pin) ---------- */
  const ICONS = {
    word: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="9" fill="#fff" stroke="#111" stroke-width="4"/><g stroke="#111" stroke-width="2.5"><rect x="9" y="12" width="14" height="14" rx="2" fill="#0b6e3f"/><rect x="25" y="12" width="14" height="14" rx="2" fill="#e3a21a"/><rect x="41" y="12" width="14" height="14" rx="2" fill="#fff"/><rect x="9" y="30" width="14" height="14" rx="2" fill="#0b6e3f"/><rect x="25" y="30" width="14" height="14" rx="2" fill="#0b6e3f"/><rect x="41" y="30" width="14" height="14" rx="2" fill="#0b6e3f"/></g><path d="M32 49l2.2 4.6 5 .5-3.8 3.3 1.1 4.9L32 59.8l-4.5 2.5 1.1-4.9-3.8-3.3 5-.5z" fill="#c1121f"/></svg>',
    link: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="9" fill="#fff" stroke="#111" stroke-width="4"/><g stroke="#111" stroke-width="2.5"><rect x="9" y="9" width="46" height="10" rx="3" fill="#f2c14e"/><rect x="9" y="21" width="46" height="10" rx="3" fill="#8cc9a1"/><rect x="9" y="33" width="46" height="10" rx="3" fill="#5a63d8"/><rect x="9" y="45" width="21" height="10" rx="3" fill="#d9774b"/><rect x="34" y="45" width="21" height="10" rx="3" fill="#fff"/></g></svg>',
    city: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="9" fill="#fff" stroke="#111" stroke-width="4"/><g transform="translate(32 34)"><rect x="-16" y="-16" width="32" height="32" fill="#0b6e3f" stroke="#111" stroke-width="2.5"/><rect x="-16" y="-16" width="32" height="32" fill="#0b6e3f" stroke="#111" stroke-width="2.5" transform="rotate(45)"/></g><path d="M32 52s-11-11.5-11-19a11 11 0 0 1 22 0c0 7.5-11 19-11 19z" fill="#c1121f" stroke="#111" stroke-width="2.5"/><circle cx="32" cy="33" r="4.2" fill="#fff"/></svg>',
  };

  /* ---------- the three games ---------- */
  const GAMES = ["word", "link", "city"];
  let T, LANG, $, toast;

  function statsBox(game, extraLabel) {
    const s = load("mpg-stats-" + game, { played: 0, won: 0, streak: 0, best: 0 });
    return `<div class="g-stats"><div><b>${s.played}</b><span>${T.played}</span></div><div><b>${s.played ? Math.round(s.won / s.played * 100) : 0}%</b><span>${T.wins}</span></div>
      <div><b>${s.streak}</b><span>${T.streak}</span></div><div><b>${s.best}</b><span>${T.best}</span></div>${extraLabel || ""}</div>`;
  }
  function shareText(text) {
    const url = location.href.split("#")[0];
    if (navigator.share) navigator.share({ text: text + "\n" + url }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text + "\n" + url).then(() => toast(T.copied));
  }

  /* كلمة اليوم */
  function wordGame(box) {
    const t = today(), [answer, note] = pick(WORD_LIST, t.day, 3), A = letters(answer);
    const KEY = "mpg-word", st = load(KEY, {});
    if (st.day !== t.day) Object.assign(st, { day: t.day, guesses: [], done: false, won: false });
    let cur = [];
    const STATE = ["g-miss", "g-near", "g-hit"];
    const ROWS = [["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج"], ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك", "ط"], ["ENTER", "ء", "ذ", "ر", "ز", "و", "ة", "ظ", "د", "DEL"]];
    const score = (g) => {   // 2 = right place, 1 = elsewhere, 0 = absent (repeated letters counted correctly)
      const res = Array(5).fill(0), left = {};
      A.forEach((c, i) => { if (g[i] === c) res[i] = 2; else left[c] = (left[c] || 0) + 1; });
      g.forEach((c, i) => { if (res[i] !== 2 && left[c]) { res[i] = 1; left[c]--; } });
      return res;
    };
    function draw() {
      const rows = [];
      for (let r = 0; r < 6; r++) {
        const g = st.guesses[r], live = !g && r === st.guesses.length && !st.done;
        const ls = g ? letters(g) : live ? cur : [], sc = g ? score(ls) : [];
        rows.push(`<div class="w-row${live ? " live" : ""}">${[0, 1, 2, 3, 4].map((i) => `<span class="w-tile${g ? " " + STATE[sc[i]] : ls[i] ? " filled" : ""}" style="--d:${i * 90}ms">${esc(ls[i] || "")}</span>`).join("")}</div>`);
      }
      const keyState = {};
      st.guesses.forEach((g) => { const ls = letters(g), sc = score(ls); ls.forEach((c, i) => { keyState[c] = Math.max(keyState[c] ?? -1, sc[i]); }); });
      box.querySelector(".w-board").innerHTML = rows.join("");
      box.querySelector(".w-keys").innerHTML = ROWS.map((row) => `<div class="w-krow">${row.map((k) => k === "ENTER" ? `<button class="w-key wide" data-k="ENTER">${T.enter}</button>` : k === "DEL" ? `<button class="w-key wide" data-k="DEL" aria-label="${T.del}">⌫</button>` : `<button class="w-key${keyState[k] != null ? " " + STATE[keyState[k]] : ""}" data-k="${k}">${k}</button>`).join("")}</div>`).join("");
      const end = box.querySelector(".g-end");
      if (st.done) {
        const s = load("mpg-stats-word", {});
        end.innerHTML = `<p class="g-msg ${st.won ? "ok" : "no"}">${st.won ? T.winW[st.guesses.length - 1] : T.lostW + " <b>" + esc(answer) + "</b>"}</p>
          ${note ? `<p class="g-note"><b>${esc(answer)}</b>: ${esc(note)}</p>` : ""}${statsBox("word")}
          <div class="g-actions"><button class="btn-dark g-share">${T.share}</button><span class="g-muted">${T.newTomorrow}</span></div>`;
        end.querySelector(".g-share").onclick = () => {
          const rows = st.guesses.map((g) => score(letters(g)).map((v) => ["⬜", "🟧", "🟩"][v]).reverse().join("")).join("\n");
          shareText(`${T.word[0]} ${t.n} — ${st.won ? st.guesses.length : "X"}/6\n${rows}`);
        };
        void s;
      } else end.innerHTML = "";
    }
    function press(k) {
      if (st.done) return;
      if (k === "DEL") cur.pop();
      else if (k === "ENTER") {
        if (cur.length < 5) { toast(T.tooShort); shake(); return; }
        const g = cur.join(""); st.guesses.push(g); cur = [];
        const won = score(letters(g)).every((v) => v === 2);
        if (won || st.guesses.length === 6) { st.done = true; st.won = won; record("word", won, won ? st.guesses.length : null); }
        save(KEY, st);
      } else if (cur.length < 5) cur.push(LETTER[k] || k);
      draw();
    }
    const shake = () => { const r = box.querySelector(".w-row.live"); if (r) { r.classList.remove("shake"); void r.offsetWidth; r.classList.add("shake"); } };
    box.innerHTML = `<div class="w-board" dir="rtl" aria-live="polite"></div><div class="g-end"></div><div class="w-keys" dir="rtl"></div>`;
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) press(b.dataset.k); });
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea/i.test(document.activeElement.tagName)) return;
      if (e.key === "Enter") { e.preventDefault(); press("ENTER"); }
      else if (e.key === "Backspace") press("DEL");
      else if (/^[ء-ي]$/.test(e.key)) press(e.key);
    };
    addEventListener("keydown", onKey);
    draw();
  }

  /* ربط */
  function linkGame(box) {
    const t = today(), P = pick(LINKS, t.day, 1), r = rng(t.day + 99);
    const words = shuffle(P.flatMap(([, ws], gi) => ws.map((w) => ({ w: w.trim(), gi }))), r);
    const KEY = "mpg-link", st = load(KEY, {});
    if (st.day !== t.day) Object.assign(st, { day: t.day, solved: [], tries: [], mistakes: 0, done: false, won: false, order: words.map((x) => x.w) });
    let sel = [];
    const groupOf = (w) => words.find((x) => x.w === w).gi;
    function draw() {
      const left = st.order.filter((w) => !st.solved.includes(groupOf(w)));
      const solved = (st.done && !st.won ? [0, 1, 2, 3] : st.solved).map((gi) => `<div class="l-group c${gi}"><b>${esc(P[gi][0])}</b><span>${P[gi][1].map((w) => esc(w.trim())).join("، ")}</span></div>`).join("");
      box.querySelector(".l-solved").innerHTML = solved;
      box.querySelector(".l-grid").innerHTML = st.done ? "" : left.map((w) => `<button class="l-word${sel.includes(w) ? " on" : ""}" data-w="${esc(w)}" aria-pressed="${sel.includes(w)}">${esc(w)}</button>`).join("");
      box.querySelector(".l-bar").innerHTML = st.done ? "" : `<div class="l-mist">${T.mistakes}: ${"●".repeat(4 - st.mistakes)}${"○".repeat(st.mistakes)}</div>
        <div class="g-actions"><button class="chip" data-a="shuffle">${T.shuffleL}</button><button class="chip" data-a="clear" ${sel.length ? "" : "disabled"}>${T.clear}</button><button class="btn-dark" data-a="check" ${sel.length === 4 ? "" : "disabled"}>${T.check}</button></div>`;
      const end = box.querySelector(".g-end");
      end.innerHTML = st.done ? `<p class="g-msg ${st.won ? "ok" : "no"}">${st.won ? T.winL : T.lostL}</p>${statsBox("link")}
        <div class="g-actions"><button class="btn-dark g-share">${T.share}</button><span class="g-muted">${T.newTomorrow}</span></div>` : "";
      if (st.done) end.querySelector(".g-share").onclick = () => shareText(`${T.link[0]} ${t.n}\n` + st.tries.map((tr) => tr.map((w) => ["🟨", "🟩", "🟦", "🟥"][groupOf(w)]).join("")).join("\n"));
    }
    box.innerHTML = `<div class="l-solved"></div><div class="l-grid"></div><div class="l-bar"></div><div class="g-end"></div>`;
    box.addEventListener("click", (e) => {
      const w = e.target.closest("[data-w]"), a = e.target.closest("[data-a]");
      if (w && !st.done) { const x = w.dataset.w; sel = sel.includes(x) ? sel.filter((y) => y !== x) : sel.length < 4 ? [...sel, x] : sel; draw(); }
      if (!a) return;
      if (a.dataset.a === "shuffle") { st.order = shuffle(st.order, rng(Date.now() & 0xffff)); save(KEY, st); }
      if (a.dataset.a === "clear") sel = [];
      if (a.dataset.a === "check" && sel.length === 4) {
        st.tries.push([...sel]);
        const gs = sel.map(groupOf), counts = {}; gs.forEach((g) => { counts[g] = (counts[g] || 0) + 1; });
        const best = Math.max(...Object.values(counts));
        if (best === 4) { st.solved.push(gs[0]); sel = []; if (st.solved.length === 4) { st.done = true; st.won = true; record("link", true, st.mistakes); } }
        else { st.mistakes++; toast(best === 3 ? T.oneAway : "✗"); if (st.mistakes >= 4) { st.done = true; st.won = false; record("link", false); } }
        save(KEY, st);
      }
      draw();
    });
    draw();
  }

  /* خمّن المدينة */
  function cityGame(box) {
    const t = today(), [name, alts, clues] = pick(CITIES, t.day, 5);
    const all = [...new Set(CITIES.map((c) => c[0]).concat(MORE_CITIES))];
    const KEY = "mpg-city", st = load(KEY, {});
    if (st.day !== t.day) Object.assign(st, { day: t.day, shown: 1, guesses: [], done: false, won: false });
    const accept = [name, ...alts].map(fold);
    function draw() {
      box.querySelector(".c-clues").innerHTML = clues.slice(0, st.done ? 5 : st.shown).map((c, i) => `<li><span>${T.clue} ${i + 1}</span>${esc(c)}</li>`).join("");
      box.querySelector(".c-tries").innerHTML = st.guesses.map((g) => `<span class="c-try">✗ ${esc(g)}</span>`).join("");
      box.querySelector(".c-form").hidden = st.done;
      const end = box.querySelector(".g-end"), pts = 6 - st.shown;
      end.innerHTML = st.done ? `<p class="g-msg ${st.won ? "ok" : "no"}">${st.won ? `${T.winC} <b>${esc(name)}</b> · ${pts} ${T.points}` : `${T.lostC} <b>${esc(name)}</b>`}</p>${statsBox("city")}
        <div class="g-actions"><button class="btn-dark g-share">${T.share}</button><span class="g-muted">${T.newTomorrow}</span></div>` : "";
      if (st.done) end.querySelector(".g-share").onclick = () => shareText(`${T.city[0]} ${t.n} — ${st.won ? pts + "/5" : "X/5"}\n` + "🟥".repeat(st.guesses.length) + (st.won ? "🟩" : ""));
    }
    box.innerHTML = `<ol class="c-clues"></ol><div class="c-tries"></div>
      <form class="c-form"><input list="mpg-cities" autocomplete="off" placeholder="${T.guessCity}" aria-label="${T.guessCity}"><datalist id="mpg-cities">${all.map((c) => `<option value="${esc(c)}">`).join("")}</datalist>
      <button class="btn-dark" type="submit">${T.guessBtn}</button><button class="chip" type="button" data-skip>${T.skip}</button></form><div class="g-end"></div>`;
    const next = () => { if (st.shown < 5) st.shown++; else { st.done = true; st.won = false; record("city", false); } };
    box.querySelector(".c-form").onsubmit = (e) => {
      e.preventDefault(); const inp = e.target.querySelector("input"), v = inp.value.trim(); if (!v) return;
      if (!all.some((c) => fold(c) === fold(v)) && !accept.includes(fold(v))) { toast(T.pickList); return; }
      if (accept.includes(fold(v))) { st.done = true; st.won = true; record("city", true, st.shown); }
      else { st.guesses.push(v); toast(T.wrong); next(); }
      inp.value = ""; save(KEY, st); draw();
    };
    box.querySelector("[data-skip]").onclick = () => { st.guesses.push("—"); next(); save(KEY, st); draw(); };
    draw();
  }

  /* ---------- public: home cards + games page ---------- */
  window.MPGames = {
    label: (lang) => (TX[lang] || TX.ar).games,
    cards(lang) {
      const t = TX[lang] || TX.ar;
      return `<section class="block games-block"><div class="block-head"><h2>${t.games} <small>${t.daily}</small></h2><a class="more" href="games.html">${t.back}</a></div>
        <div class="g-cards">${GAMES.map((g) => `<a class="g-card" href="games.html?g=${g}"><div><h3>${t[g][0]}</h3><p>${t[g][1]}</p></div>${ICONS[g]}</a>`).join("")}</div></section>`;
    },
    mount(main, opts) {
      LANG = opts.lang; T = TX[LANG] || TX.ar; $ = (s) => main.querySelector(s); toast = opts.toast;
      const g = new URLSearchParams(location.search).get("g");
      const t = today();
      if (!GAMES.includes(g)) {
        main.innerHTML = `<div class="wrap"><div class="page-title"><h1>${T.games}</h1><p>${T.daily}${T.arabicOnly ? " · " + T.arabicOnly : ""}</p></div>
          <section class="block"><div class="g-cards big">${GAMES.map((x) => `<a class="g-card" href="games.html?g=${x}"><div><h3>${T[x][0]}</h3><p>${T[x][1]}</p></div>${ICONS[x]}</a>`).join("")}</div></section></div>`;
        return;
      }
      document.title = `${T[g][0]} | ${opts.brand}`;
      main.innerHTML = `<div class="wrap g-wrap"><div class="g-head"><a class="g-back" href="games.html">${T.back}</a>
          <h1>${ICONS[g]}<span>${T[g][0]}</span></h1><p class="g-muted">${T.puzzle} ${t.n}${T.arabicOnly ? " · " + T.arabicOnly : ""}</p>
          <details class="g-how"><summary>${T.how}</summary><p>${T[g + "How"]}</p></details></div>
        <div class="g-box g-${g}" lang="ar"></div></div>`;
      ({ word: wordGame, link: linkGame, city: cityGame })[g](main.querySelector(".g-box"));
    },
  };
})();
