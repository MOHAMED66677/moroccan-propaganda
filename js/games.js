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
    ["سمارة", "مدينة في الصحراء المغربية أسسها الشيخ ماء العينين."],
    ["كلميم", "باب الصحراء، اشتهرت بسوق الإبل."],
    ["تنغير", "قريبة منها مضايق تودغى الشاهقة."],
    ["دمنات", "بلدة في الأطلس، قربها قنطرة إيمي نيفري الطبيعية."],
    ["مرتيل", "شاطئ قرب تطوان يقصده المصطافون."],
    ["كرعين", "أرجل الخروف مطبوخة بالحمص، من أطباق العيد."],
    ["شربيل", "بلغة نسائية مطرّزة بخيوط ملوّنة."],
    ["سلهام", "برنس من الصوف يُلبس فوق الجلابة."],
    ["مكحلة", "بندقية فرسان التبوريدة."],
    ["زربية", "السجاد المغربي المنسوج باليد."],
    ["ملحون", "فن شعري غنائي عريق في فاس ومكناس ومراكش."],
    ["هجهوج", "آلة كناوة الوترية ذات الصوت العميق."],
    ["أحواش", "رقص جماعي أمازيغي في سوس والأطلس الكبير."],
    ["لقلاق", "طائر يعشّش فوق أسوار المدن العتيقة."],
    ["غزالة", "يُضرب بها المثل في الجمال، ومنها اسم «كعب الغزال»."],
    ["سقاية", "نافورة عمومية لسقي الناس في المدينة العتيقة."],
    ["خزانة", "مكتبة، ومنها خزانة القرويين العريقة."],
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
    [["أسماك", ["سردين", "تونة", "شابل", "الصول"]],
     ["أدوات المطبخ", ["كسكاس", "مهراز", "طبسيل", "مغرفة"]],
     ["ألوان بالدارجة", ["خضر", "كحل", "حمر", "صفر"]],
     ["أرقام بالدارجة", ["واحد", "جوج", "تلاتة", "ربعة"]]],
    [["عدّاؤون", ["هشام الكروج", "سعيد عويطة", "نوال المتوكل", "سفيان البقالي"]],
     ["لاعبو المنتخب", ["أشرف حكيمي", "ياسين بونو", "حكيم زياش", "سفيان أمرابط"]],
     ["مطربون", ["نعمان لحلو", "عبد الوهاب الدكالي", "نجاة اعتابو", "عبد الهادي بلخياط"]],
     ["كتّاب", ["محمد شكري", "الطاهر بن جلون", "فاطمة المرنيسي", "عبد الله العروي"]]],
    [["مضايق وشلالات", ["شلالات أوزود", "مضايق تودغى", "شلالات أقشور", "مضايق دادس"]],
     ["قصبات", ["آيت بن حدو", "تاوريرت", "أمريديل", "تيفولتوت"]],
     ["حدائق", ["ماجوريل", "المنارة", "أكدال", "حدائق الأوداية"]],
     ["متاحف", ["متحف محمد السادس", "دار البطحاء", "متحف إيف سان لوران", "دار السي سعيد"]]],
    [["تحية", ["سلام", "لاباس", "مرحبا", "بسلامة"]],
     ["صفات بالدارجة", ["زوين", "خايب", "مزيان", "فرحان"]],
     ["أفعال بالدارجة", ["كلا", "شرب", "مشا", "جا"]],
     ["أسئلة بالدارجة", ["فين", "شنو", "علاش", "كيفاش"]]],
    [["ألعاب الطفولة", ["الغميضة", "البي", "الطرومبية", "الحبل"]],
     ["في المزرعة", ["بقرة", "معزة", "حولي", "دجاجة"]],
     ["فواكه بالدارجة", ["تفاح", "دلاح", "كرموص", "بطيخ"]],
     ["خضر بالدارجة", ["مطيشة", "بطاطا", "خيزو", "جلبانة"]]],
    [["على المتوسط", ["الحسيمة", "الناظور", "السعيدية", "الفنيدق"]],
     ["في الأطلس", ["إفران", "أزرو", "ميدلت", "خنيفرة"]],
     ["في الصحراء", ["العيون", "الداخلة", "السمارة", "بوجدور"]],
     ["في سوس", ["تارودانت", "تيزنيت", "إنزكان", "تافراوت"]]],
    [["أعلام", ["ابن بطوطة", "يوسف بن تاشفين", "المنصور الذهبي", "عبد الكريم الخطابي"]],
     ["سلالات حكمت المغرب", ["الأدارسة", "المرابطون", "الموحدون", "المرينيون"]],
     ["مساجد", ["الكتبية", "القرويين", "الحسن الثاني", "تنمل"]],
     ["معارك", ["وادي المخازن", "أنوال", "الزلاقة", "الأرك"]]],
    [["في الدرب", ["الدرب", "الزنقة", "الساباط", "الحومة"]],
     ["الدار التقليدية", ["الرياض", "الدويرية", "السطح", "الخصة"]],
     ["أعشاب أتاي", ["نعناع", "شيبة", "لويزة", "فليو"]],
     ["مائدة رمضان", ["شباكية", "سلّو", "بريوات", "حريرة"]]],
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
    ["العيون", ["عيون"], ["تأسست سنة 1938.", "قريبة منها مناجم بوكراع للفوسفاط.", "ميناؤها في المرسى على الأطلسي.", "بها ساحة المشور الكبيرة.", "عاصمة جهة العيون الساقية الحمراء."]],
    ["الداخلة", ["داخلة"], ["تقع على شبه جزيرة طويلة.", "يمر قربها مدار السرطان.", "تشتهر بتربية المحار.", "جنّة رياضة الكايت سيرف.", "عاصمة جهة الداخلة وادي الذهب."]],
    ["الحسيمة", ["حسيمة"], ["ضربها زلزال قوي سنة 2004.", "قريبة منها حديقة وطنية بحرية.", "من شواطئها شاطئ كيمادو.", "تقع في قلب الريف.", "«جوهرة المتوسط»."]],
    ["تارودانت", [], ["تقع في سهل سوس.", "كانت عاصمة للسعديين قبل مراكش.", "بها ساحة أسراك.", "تحيط بها أسوار طينية طويلة.", "تلقّب بـ«مراكش الصغيرة»."]],
    ["آسفي", ["اسفي"], ["من أقدم موانئ المغرب على الأطلسي.", "بها قصر البحر البرتغالي.", "بها تلّة الفخارين.", "تلقّب بعاصمة السردين.", "عاصمة الخزف المغربي."]],
    ["الجديدة", ["جديدة"], ["كانت تسمى «مازاغان».", "بها صهريج برتغالي شهير.", "حيّها البرتغالي تراث عالمي.", "قريبة من شاطئ سيدي بوزيد.", "عاصمة دكالة على الأطلسي."]],
    ["العرائش", ["عرائش"], ["قريبة منها آثار ليكسوس.", "يصب فيها نهر اللوكوس.", "دُفن فيها الكاتب الفرنسي جان جينيه.", "بها «شرفة الأطلسي».", "مدينة على الأطلسي بين طنجة والقنيطرة."]],
    ["خنيفرة", [], ["يمر بها نهر أم الربيع.", "قريبة من منابع أم الربيع.", "قريبة من بحيرة أكلمام أزكزا.", "قاوم فيها موحى أوحمو الزياني الاستعمار.", "عاصمة زيان في الأطلس المتوسط."]],
    ["السعيدية", ["سعيدية"], ["على الحدود الشرقية.", "قريبة من مصب نهر ملوية.", "بها مارينا كبيرة.", "شاطئها من أطول شواطئ المتوسط في المغرب.", "مدينة الصيف الأولى في الجهة الشرقية."]],
    ["القنيطرة", ["قنيطرة"], ["كانت تسمى «بور ليوطي».", "قريبة من محمية سيدي بوغابة.", "على ضفاف نهر سبو.", "على بعد نحو 40 كلم شمال الرباط.", "أكبر مدن منطقة الغرب."]],
  ];

  // historical events: name, year shown at the end, four clues (hardest first), the story in two lines
  const EVENTS = [
    ["معركة وادي المخازن", "1578", ["وقعت في القرن السادس عشر.", "جرت قرب مدينة القصر الكبير.", "مات فيها ثلاثة ملوك.", "انتصر فيها السعديون على البرتغاليين."],
      "تُعرف أيضاً بمعركة الملوك الثلاثة. انتصر فيها جيش السلطان عبد الملك السعدي على جيش الملك البرتغالي سيباستيان، وتولّى بعدها أحمد المنصور الذهبي الحكم."],
    ["المسيرة الخضراء", "1975", ["وقعت في سبعينيات القرن العشرين.", "شارك فيها نحو 350 ألف مغربي ومغربية.", "انطلقت من طرفاية نحو الجنوب.", "كان سلاحها المصحف والعلم الوطني."],
      "مسيرة سلمية دعا إليها الملك الحسن الثاني في نونبر 1975 لاسترجاع الأقاليم الجنوبية، ويُحتفل بذكراها كل 6 نونبر."],
    ["تقديم وثيقة المطالبة بالاستقلال", "1944", ["وقع خلال الحرب العالمية الثانية.", "قام به وطنيون من حزب الاستقلال.", "يُحتفل بذكراه يوم 11 يناير.", "وثيقة طالبت بإنهاء الحماية."],
      "في 11 يناير 1944 قدّم الوطنيون وثيقة إلى السلطان محمد الخامس وسلطات الحماية يطالبون فيها باستقلال المغرب ووحدته."],
    ["خطاب طنجة", "1947", ["وقع في أبريل 1947.", "زار فيه السلطان مدينة ذات وضع دولي آنذاك.", "أكّد فيه انتماء المغرب العربي والإسلامي.", "ألقاه السلطان محمد الخامس في طنجة."],
      "في 9 أبريل 1947 ألقى محمد الخامس خطاباً تاريخياً في طنجة طالب فيه بحق المغرب في الوحدة والاستقلال."],
    ["ثورة الملك والشعب", "1953", ["اندلعت في صيف 1953.", "بدأت بنفي السلطان وأسرته.", "نُفي فيها محمد الخامس إلى كورسيكا ثم مدغشقر.", "يُحتفل بذكراها يوم 20 غشت."],
      "رداً على نفي محمد الخامس في 20 غشت 1953، انطلقت مقاومة شعبية واسعة انتهت بعودته من المنفى سنة 1955."],
    ["استقلال المغرب", "1956", ["وقع في منتصف القرن العشرين.", "سبقته عودة محمد الخامس من المنفى سنة 1955.", "انتهت فيه الحماية الفرنسية.", "يُحتفل بعيده يوم 18 نونبر."],
      "في 2 مارس 1956 أُعلن انتهاء الحماية الفرنسية، وتلاه في السنة نفسها انتهاء الحماية الإسبانية في الشمال."],
    ["معركة أنوال", "1921", ["وقعت في صيف 1921.", "جرت في جبال الريف.", "قادها محمد بن عبد الكريم الخطابي.", "مُني فيها الجيش الإسباني بهزيمة كبيرة."],
      "انتصر فيها مقاومو الريف على جيش إسباني أكبر عدداً وعتاداً، وصارت رمزاً للمقاومة ضد الاستعمار."],
    ["معركة الزلاقة", "1086", ["وقعت في القرن الحادي عشر.", "جرت على أرض الأندلس.", "قادها يوسف بن تاشفين.", "هُزم فيها ألفونسو السادس."],
      "عبر المرابطون إلى الأندلس بطلب من ملوك الطوائف، وانتصروا قرب بطليوس، فتأخر سقوط الأندلس قروناً."],
    ["قيام الدولة الإدريسية", "788", ["وقع في القرن الثامن الميلادي.", "بدأ في مدينة وليلي.", "أسسها إدريس بن عبد الله.", "أول دولة إسلامية مستقلة في المغرب."],
      "لجأ إدريس الأول إلى المغرب فبايعته قبيلة أوربة، وأسس ابنه إدريس الثاني بعد ذلك مدينة فاس عاصمة للدولة."],
    ["افتتاح مسجد الحسن الثاني", "1993", ["وقع في تسعينيات القرن العشرين.", "شُيّد جزء منه فوق المحيط الأطلسي.", "صومعته بارتفاع 210 أمتار.", "يقع في الدار البيضاء."],
      "بُني بمساهمة المغاربة واشتغل فيه آلاف الحرفيين، وتُعد صومعته من أعلى الصوامع في العالم."],
    ["زلزال أكادير", "1960", ["وقع في فبراير 1960.", "ضرب مدينة في الجنوب ليلاً.", "أعيد بناء المدينة في موقع قريب.", "دمّر مدينة أكادير."],
      "زلزال قصير لكنه مدمّر أودى بحياة آلاف الأشخاص، وأعيد بعده بناء أكادير بتصميم حديث."],
    ["بلوغ نصف نهائي كأس العالم", "2022", ["وقع في دجنبر 2022.", "جرى في قطر.", "هزم فيه المنتخب إسبانيا ثم البرتغال.", "أول منتخب عربي وإفريقي يبلغ هذا الدور."],
      "كتب أسود الأطلس التاريخ في مونديال قطر بقيادة المدرب وليد الركراكي، واحتلوا المركز الرابع."],
    ["توقيع معاهدة الحماية", "1912", ["وقع في بداية القرن العشرين.", "جرى في مدينة فاس.", "وقّعه السلطان عبد الحفيظ.", "بدأت به الحماية الفرنسية."],
      "وُقّعت معاهدة فاس في 30 مارس 1912، وتلاها اتفاق فرنسي إسباني جعل الشمال والجنوب تحت النفوذ الإسباني."],
    ["معركة إيسلي", "1844", ["وقعت في القرن التاسع عشر.", "جرت قرب مدينة وجدة.", "سببها دعم المغرب للأمير عبد القادر الجزائري.", "انهزم فيها الجيش المغربي أمام فرنسا."],
      "كشفت هزيمة إيسلي ضعف الجيش المغربي أمام الجيوش الأوروبية الحديثة، وتلتها محاولات للإصلاح."],
    ["بناء صومعة الكتبية", "1195", ["وقع في القرن الثاني عشر.", "في عهد الموحدين.", "تشبهها صومعة الخيرالدا في إشبيلية.", "أشهر معلم في مراكش."],
      "اكتمل بناء الكتبية في عهد يعقوب المنصور الموحدي، وصار طراز صومعتها نموذجاً لصوامع المغرب والأندلس."],
    ["ذهبية نوال المتوكل", "1984", ["وقع في صيف 1984.", "في مدينة لوس أنجلس.", "في سباق 400 متر حواجز.", "أول امرأة مغربية وعربية تفوز بذهبية أولمبية."],
      "فتحت نوال المتوكل الطريق أمام الرياضة النسوية في المغرب والعالم العربي، وفاز سعيد عويطة بذهبية أخرى في الدورة نفسها."],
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
      run: ["جري في المدينة", "لعبة ثلاثية الأبعاد: اجرِ في أزقة المدينة العتيقة واجمع النعناع."],
      runHow: "غيّر المسار لتتفادى العربات، اقفز فوق الصناديق، وانحنِ تحت الأخشاب. كل ورقة نعناع بـ10 نقاط، وكأس أتاي بـ50. السرعة تزداد كلما صمدت.",
      runTouch: "اسحب يميناً أو يساراً لتغيير المسار، للأعلى للقفز، وللأسفل للانحناء.",
      runKeys: "الأسهم ← → لتغيير المسار، ↑ أو المسافة للقفز، ↓ للانحناء.",
      runStart: "ابدأ الجري", runAgain: "أعد المحاولة", runOver: "اصطدمت!", runRecord: "رقم قياسي جديد!", runBest: "أفضل نتيجة",
      runPaused: "اللعبة متوقفة", runResume: "تابع", runFull: "ملء الشاشة", runExitFull: "الخروج من ملء الشاشة", feature: "جديد · لعبة ثلاثية الأبعاد", playNow: "العب الآن", loading: "جارٍ تحميل اللعبة…", loadFail: "تعذّر تحميل اللعبة. تحقّق من الاتصال وأعد المحاولة.",
      khet: ["الخطّارة", "لعبة من أجل الماء: أوصل ماء الخطّارة إلى بساتين الواحة، ولا تُضيّع قطرة، في زمن الجفاف."],
      khetHow: "الماء يأتي من باطن الجبل عبر الخطّارة إلى الصهريج ثم الساقية. اضغط على بستان لتفتح بابه: الماء يذهب إلى بستان واحد في كل مرة، كما في «النوبة» عند أهل الواحات. نظّف البئر إذا سدّها الرمل، ورقّع الساقية إذا تشقّقت، ولا تُغرق بستاناً ممتلئاً. كل ليلة يقلّ الماء: لن تنقذ كل شيء، فاختر.",
      khetTouch: "اضغط على بستان لتسقيه، وعلى البئر لتنظيفه، وعلى الشقّ لترقيعه.", khetMouse: "انقر على بستان لتسقيه، وعلى البئر لتنظيفه، وعلى الشقّ لترقيعه.",
      khetStart: "ابدأ الليلة الأولى", khetAgain: "من جديد", khetNight: "الليلة", khetDawn: "فجر الليلة", khetContinue: "الليلة التالية", khetNext: "الليلة القادمة: ماء أقل، وحرارة أكبر.",
      khetSand: "الرمل سدّ البئر!", khetLeak: "الساقية تسرّب!", khetCleared: "البئر نظيف", khetPatched: "رُقّعت", khetLost: "ماتت نخلة…",
      khetSurvived: "الواحة صمدت!", khetDry: "جفّت الواحة", khetPalmsLeft: "البساتين الحية", khetEfficiency: "ماء لم يضِع", khetFactTitle: "هل تعلم؟",
      khetTip: "في البيت أيضاً: صنبور يقطر قطرة كل ثانية يضيّع آلاف اللترات في السنة. إصلاحه أسهل من إيجاد ماء جديد.",
      khetFacts: [
        "الخطّارة قناة تحت الأرض حفرها الأجداد قبل قرون، في تافيلالت وسهل الحوز وغيرهما. تجلب الماء الجوفي إلى الواحة بالانحدار وحده، دون مضخة ولا طاقة.",
        "لأن الماء يجري تحت الأرض، لا تأخذ منه الشمس إلا القليل. الآبار التي رأيتها فوق الخطّارة هي فتحات لحفرها وتنظيفها من الرمل.",
        "«النوبة»: في الواحات يتقاسم الفلاحون الماء بالدور، ولكل حقل وقت معلوم. هذا ما فعلته الليلة: الماء القليل يُقسَم بالعدل والتنظيم.",
        "يعرف المغرب منذ 2018 سنوات جفاف متتالية، وانخفض مخزون كثير من السدود إلى مستويات مقلقة. الماء الذي لا يُهدر اليوم هو ماء الغد.",
      ],
      feature4: "جديد · لعبة من أجل الماء",
      hag: ["مساومة", "خمسة بائعين في السوق: ساوم بالدارجة واشرِ بأرخص ثمن قبل أن ينفد صبرهم."],
      hagHow: "لكل بائع ثمن أدنى يخفيه، وصبر محدود (🍵). اقترح ثمنك: إذا كان منخفضاً جداً سيغضب، وإذا تأخرت سيطردك. يمكنك أن تنسحب، وقد يناديك بثمن أقل… أو لا. كلما وفّرت أكثر ربحت نقاطاً، والشراء قرب الثمن الأدنى يجعلك «معلّم».",
      hagStart: "ادخل السوق", hagAgain: "سوق آخر", hagStall: "الحانوت", hagSaved: "النقاط", hagPatience: "صبر البائع", hagYourOffer: "ثمنك",
      hagOffer: "اقترح", hagAccept: "واخا", hagWalk: "نمشي", hagWalkSay: "لا، شكراً، غادي نشوف عند جارك.", hagMe: "أنا", hagDh: "درهم",
      hagPaid: "شريتها بـ", hagSavedOn: "وفّرت", hagMaster: "معلّم!", hagNoDeal: "ما تمّتش البيعة", hagFloor: "أدنى ثمن كان", hagNext: "الحانوت التالي", hagEndDay: "نهاية السوق",
      hagDayOver: "سدّ السوق!", hagDeals: "البيعات", hagMasters: "ضربات معلّم", hagRanks: ["سائح بالكاميرا", "زبون عادي", "ولد الدرب", "معلّم السوق"], feature3: "جديد · لعبة بالدارجة",
      tea: ["صبّ أتاي", "لعبة مهارة: صبّ الأتاي من البرّاد بالرغوة، دون أن تفيض الكأس."],
      teaHow: "اضغط مطولاً لتصبّ، وارفع إصبعك لتتوقف. البرّاد يرتفع وينخفض وحده: الصبّ من الأعلى يصنع الرغوة لكن الخيط يتمايل. املأ الكأس حتى الخط الأخضر قبل أن تغادر الصينية. كأس فاضت أو بقيت ناقصة تكلّفك عرقاً من النعناع.",
      teaTouch: "اضغط مطولاً على الشاشة لتصبّ.", teaKeys: "اضغط مطولاً على المسافة أو على الشاشة لتصبّ.",
      teaStart: "ابدأ الصبّ", teaAgain: "صينية أخرى", teaOver: "انتهى النعناع!", teaLives: "النعناع المتبقي", teaSound: "الصوت",
      teaFoam: "رغوة!", teaPerfect: "مضبوطة!", teaGood: "مزيانة", teaShort: "ناقصة", teaTooMuch: "كثيرة", teaOverflow: "فاضت!",
      teaServed: "كؤوس", teaFoamy: "برغوة", feature2: "جديد · لعبة ثنائية الأبعاد",
      event: ["حدث من التاريخ", "أربعة تلميحات وأربعة أجوبة: أيّ حدث مغربي هذا؟"],
      eventHow: "تظهر التلميحات واحداً تلو الآخر. اختر الحدث متى عرفته: الجواب الصحيح مع التلميح الأول يساوي 4 نقاط. كل جواب خاطئ يُحذف ويظهر تلميح جديد. لديك خطآن فقط.",
      winE: "أحسنت!", lostE: "الحدث كان:", nextIn: (h, m) => `لغز جديد بعد ${h ? h + " س " : ""}${m} د`,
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
      run: ["Medina run", "A 3D game: run through the alleys of the old medina and collect mint."],
      runHow: "Change lanes to avoid carts, jump over crates and duck under wooden beams. Each mint leaf is worth 10 points, a glass of tea 50. It gets faster the longer you last.",
      runTouch: "Swipe left or right to change lanes, up to jump, down to duck.",
      runKeys: "Arrows ← → to change lanes, ↑ or Space to jump, ↓ to duck.",
      runStart: "Start running", runAgain: "Try again", runOver: "Crash!", runRecord: "New record!", runBest: "Best score",
      runPaused: "Paused", runResume: "Resume", runFull: "Full screen", runExitFull: "Exit full screen", feature: "New · 3D game", playNow: "Play now", loading: "Loading the game…", loadFail: "The game could not load. Check your connection and try again.",
      khet: ["The khettara", "A game for water: bring the khettara's water to the oasis gardens without wasting a drop, in a time of drought."],
      khetHow: "Water comes from deep under the mountain, through the khettara to the basin, then along the seguia. Tap a garden to open its gate: the water goes to one garden at a time, like the «nouba» of the oases. Clear a shaft when sand blocks it, patch the seguia when it cracks, and don't flood a full garden. Every night there is less water: you can't save everything, so choose.",
      khetTouch: "Tap a garden to water it, a shaft to clear it, a crack to patch it.", khetMouse: "Click a garden to water it, a shaft to clear it, a crack to patch it.",
      khetStart: "Begin the first night", khetAgain: "Play again", khetNight: "Night", khetDawn: "Dawn after night", khetContinue: "Next night", khetNext: "Next night: less water, more heat.",
      khetSand: "Sand blocked a shaft!", khetLeak: "The seguia is leaking!", khetCleared: "Shaft cleared", khetPatched: "Patched", khetLost: "A palm died…",
      khetSurvived: "The oasis held on!", khetDry: "The oasis dried up", khetPalmsLeft: "Living gardens", khetEfficiency: "water not wasted", khetFactTitle: "Did you know?",
      khetTip: "At home too: a tap dripping once a second wastes thousands of litres a year. Fixing it is easier than finding new water.",
      khetFacts: [
        "A khettara is an underground channel dug centuries ago, in the Tafilalet, the Haouz plain and elsewhere. It brings groundwater to the oasis by gravity alone, with no pump and no energy.",
        "Because the water runs underground, the sun takes very little of it. The shafts you saw above the khettara are openings used to dig it and clear it of sand.",
        "The «nouba»: in the oases farmers share the water in turns, and each field has its time. That is what you did tonight: little water, shared with fairness and order.",
        "Since 2018 Morocco has gone through successive years of drought, and many dams have fallen to worrying levels. Water not wasted today is tomorrow's water.",
      ],
      feature4: "New · a game for water",
      hag: ["Souk haggle", "Five sellers in the souk: bargain and buy at the lowest price before their patience runs out."],
      hagHow: "Each seller hides a lowest price and has limited patience (🍵). Make an offer: too low and he gets angry, too slow and he sends you away. You can walk away, and he may call you back with a lower price… or not. The more you save, the more points; buying near the lowest price makes you a «master».",
      hagStart: "Enter the souk", hagAgain: "Another souk", hagStall: "Stall", hagSaved: "Points", hagPatience: "Seller's patience", hagYourOffer: "Your offer",
      hagOffer: "Offer", hagAccept: "Deal at", hagWalk: "Walk away", hagWalkSay: "No thanks, I'll look at your neighbour's.", hagMe: "Me", hagDh: "DH",
      hagPaid: "You paid", hagSavedOn: "saved", hagMaster: "Master!", hagNoDeal: "No deal", hagFloor: "His lowest price was", hagNext: "Next stall", hagEndDay: "End of the souk",
      hagDayOver: "The souk is closing!", hagDeals: "Deals", hagMasters: "Master deals", hagRanks: ["Tourist with a camera", "Ordinary customer", "Local from the derb", "Master of the souk"], feature3: "New · haggling game",
      tea: ["Pour the tea", "A skill game: pour mint tea from the pot with foam, without overflowing the glass."],
      teaHow: "Hold to pour, let go to stop. The teapot rises and falls by itself: pouring from high makes foam, but the stream sways. Fill the glass to the green line before it leaves the tray. A glass that overflows or stays short costs a sprig of mint.",
      teaTouch: "Hold the screen to pour.", teaKeys: "Hold Space or the mouse button to pour.",
      teaStart: "Start pouring", teaAgain: "Another tray", teaOver: "Out of mint!", teaLives: "Mint left", teaSound: "Sound",
      teaFoam: "Foam!", teaPerfect: "Perfect!", teaGood: "Good", teaShort: "Too little", teaTooMuch: "Too much", teaOverflow: "Overflow!",
      teaServed: "Glasses", teaFoamy: "With foam", feature2: "New · 2D game",
      event: ["Moment in history", "Four clues, four answers: which Moroccan event is it?"],
      eventHow: "Clues appear one by one. Pick the event as soon as you know it: right on the first clue is worth 4 points. Each wrong answer is removed and a new clue appears. Only 2 mistakes allowed.",
      winE: "Well done!", lostE: "The event was:", nextIn: (h, m) => `New puzzle in ${h ? h + " h " : ""}${m} min`,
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
      run: ["ⴰⵣⵣⴰⵍ ⴳ ⵍⵎⴷⵉⵏⵜ", "ⵜⴰⵎⵓⵔⴰⵔⵜ 3D."], runHow: "ⵣⵣⵍ, ⵏⵜⵜⴳ, ⴽⵏⵓ.", runTouch: "ⵙⵙⵓⴷⵓ ⴰⴼⵓⵙ.", runKeys: "← → ↑ ↓",
      runStart: "ⴱⴷⵓ", runAgain: "ⴰⵍⵙ", runOver: "!", runRecord: "!", runBest: "ⵓⴳⴳⴰⵔ", runPaused: "ⴱⴷⴷ", runResume: "ⴽⵎⵎⵍ", runFull: "ⴰⴳⴷⵍ ⴰⴽⵎⵎⴰⵍ", runExitFull: "ⴼⴼⵖ", feature: "3D", playNow: "ⵓⵔⴰⵔ", loading: "…", loadFail: "✗",
      khet: ["ⵜⴰⵅⵟⵟⴰⵔⵜ", "ⵜⴰⵎⵓⵔⴰⵔⵜ ⵅⴼ ⴰⵎⴰⵏ."], khetHow: "ⴰⵎⴰⵏ ⵉⴷⴷⴰ ⵙⴳ ⵓⴷⵔⴰⵔ.", khetTouch: "ⴰⵎⵥ.", khetMouse: "ⴰⵎⵥ.", khetStart: "ⴱⴷⵓ", khetAgain: "ⴰⵍⵙ", khetNight: "ⵉⴹ", khetDawn: "ⵜⵉⴼⴰⵡⵜ", khetContinue: "→", khetNext: "−💧",
      khetSand: "!", khetLeak: "!", khetCleared: "✓", khetPatched: "✓", khetLost: "🥀", khetSurvived: "!", khetDry: "✗", khetPalmsLeft: "🌴", khetEfficiency: "💧", khetFactTitle: "?", khetTip: "💧",
      khetFacts: ["💧", "💧", "💧", "💧"], feature4: "ⴰⵎⴰⵏ",
      hag: ["ⴰⵙⵓⵇ", "5 ⵏ ⵉⵎⵣⵏⵣⴰ ⴳ ⵓⵙⵓⵇ."], hagHow: "ⵙⵓⵎⵔ ⴰⵜⵜⵉⴳ.", hagStart: "ⴱⴷⵓ", hagAgain: "ⴰⵍⵙ", hagStall: "ⵜⴰⵃⴰⵏⵓⵜ", hagSaved: "ⵜⵉⵏⵇⵉⴹⵉⵏ", hagPatience: "🍵", hagYourOffer: "ⴰⵜⵜⵉⴳ",
      hagOffer: "ⵙⵓⵎⵔ", hagAccept: "ⵡⴰⵅⵅⴰ", hagWalk: "ⴼⴼⵖ", hagWalkSay: "ⵓⵀⵓ, ⵜⴰⵏⵎⵎⵉⵔⵜ.", hagMe: "ⵏⴽⴽ", hagDh: "DH", hagPaid: "✓", hagSavedOn: "−", hagMaster: "!", hagNoDeal: "✗", hagFloor: "min", hagNext: "→", hagEndDay: "✓",
      hagDayOver: "!", hagDeals: "✓", hagMasters: "🏆", hagRanks: ["1", "2", "3", "4"], feature3: "ⴰⵙⵓⵇ",
      tea: ["ⴰⵜⴰⵢ", "ⵜⴰⵎⵓⵔⴰⵔⵜ 2D."], teaHow: "ⴰⵎⵥ ⴰⴷ ⵜⵙⵙⵓⴷⴷⵓⵎⴷ.", teaTouch: "ⴰⵎⵥ ⴰⴼⵓⵙ.", teaKeys: "Space",
      teaStart: "ⴱⴷⵓ", teaAgain: "ⴰⵍⵙ", teaOver: "!", teaLives: "ⵏⵏⵄⵏⴰⵄ", teaSound: "♪",
      teaFoam: "!", teaPerfect: "!", teaGood: "!", teaShort: "−", teaTooMuch: "+", teaOverflow: "!", teaServed: "🍵", teaFoamy: "🫧", feature2: "2D",
      event: ["ⵜⴰⵎⵙⴰⵔⵜ ⵏ ⵓⵎⵣⵔⵓⵢ", "4 ⵏ ⵜⵎⴰⵜⴰⵔⵉⵏ ⴷ 4 ⵏ ⵜⵔⴰⵔⵉⵏ."], eventHow: "ⵙⵜⵉ ⵜⴰⵎⵙⴰⵔⵜ.", winE: "ⵜⵔⴱⵃⴷ!", lostE: "ⵜⴰⵎⵙⴰⵔⵜ:", nextIn: (h, m) => `${h ? h + " h " : ""}${m} min`,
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
    khet: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="9" fill="#f0c890" stroke="#111" stroke-width="4"/><path d="M4 30l14-14 10 8 10-10 22 18v24H4z" fill="#6a3020"/><path d="M4 38h56v20H4z" fill="#1e0e08"/><path d="M10 44q12 4 24 2t24 2" stroke="#8fe8ff" stroke-width="3" fill="none"/><path d="M22 38v6M34 38v7" stroke="#8fe8ff" stroke-width="2"/><circle cx="48" cy="14" r="5" fill="#fff8e6"/><path d="M50 38v-12M50 26c-6-2-9 1-10 3M50 26c6-2 9 1 10 3M50 26c-3-5-1-8 1-9" stroke="#1e0e08" stroke-width="2" fill="none"/></svg>',
    hag: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="9" fill="#e3a21a" stroke="#111" stroke-width="4"/><path d="M10 24h44l-4 8H14z" fill="#b3121c" stroke="#111" stroke-width="2.5"/><path d="M14 32v22h36V32" fill="#f6e3c3" stroke="#111" stroke-width="2.5"/><path d="M34 40h12l-2 6h-8z" fill="#0b6e3f"/><circle cx="24" cy="44" r="5" fill="#fff" stroke="#111" stroke-width="2"/><path d="M22 44h4M24 42v4" stroke="#111" stroke-width="1.5"/><path d="M14 18l4-8h28l4 8" fill="none" stroke="#111" stroke-width="2.5"/></svg>',
    tea: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="9" fill="#0b6e3f" stroke="#111" stroke-width="4"/><path d="M21 33h22l-3 21H24z" fill="#f2dfae" stroke="#111" stroke-width="2.5"/><path d="M22.3 40h19.4l-2 14H24.3z" fill="#c77a26"/><path d="M38 30c4-9 10-8 14-17" stroke="#c77a26" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M31 25c-2-4 2-6 0-10M36 25c-2-4 2-6 0-10" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></svg>',
    run: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="9" fill="#e6b98a" stroke="#111" stroke-width="4"/><path d="M14 62V30a18 18 0 0 1 36 0v32" fill="#1f5fa8" stroke="#111" stroke-width="3"/><path d="M20 62V32a12 12 0 0 1 24 0v30" fill="#f6e3c3"/><circle cx="34" cy="27" r="3.6" fill="#b3121c"/><path d="M33.5 31l-3 9 5 4-2 9M31 40l-5 4M34 35l5 3" stroke="#7b4a2a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 62V30a18 18 0 0 1 36 0v32" fill="none" stroke="#111" stroke-width="3"/></svg>',
    event: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="9" fill="#fff" stroke="#111" stroke-width="4"/><path d="M19 11h26M19 53h26" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M22 12c0 11 10 14 10 20s-10 9-10 20h20c0-11-10-14-10-20s10-9 10-20z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M25.5 15h13c-1 6-6.5 9-6.5 13-0-4-5.5-7-6.5-13z" fill="#e3a21a"/><path d="M24.5 50c1-6 6-8 7.5-12 1.5 4 6.5 6 7.5 12z" fill="#c1121f"/></svg>',
    city: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="9" fill="#fff" stroke="#111" stroke-width="4"/><g transform="translate(32 34)"><rect x="-16" y="-16" width="32" height="32" fill="#0b6e3f" stroke="#111" stroke-width="2.5"/><rect x="-16" y="-16" width="32" height="32" fill="#0b6e3f" stroke="#111" stroke-width="2.5" transform="rotate(45)"/></g><path d="M32 52s-11-11.5-11-19a11 11 0 0 1 22 0c0 7.5-11 19-11 19z" fill="#c1121f" stroke="#111" stroke-width="2.5"/><circle cx="32" cy="33" r="4.2" fill="#fff"/></svg>',
  };

  /* ---------- the three games ---------- */
  const GAMES = ["word", "link", "city", "event"];
  // time left until the next puzzle (midnight, Morocco time)
  function nextIn() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Casablanca", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const left = 24 * 60 - (+p.hour * 60 + +p.minute);
    return T.nextIn(Math.floor(left / 60), left % 60);
  }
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
          <div class="g-actions"><button class="btn-dark g-share">${T.share}</button><span class="g-muted">${nextIn()}</span></div>`;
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
        <div class="g-actions"><button class="btn-dark g-share">${T.share}</button><span class="g-muted">${nextIn()}</span></div>` : "";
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
        <div class="g-actions"><button class="btn-dark g-share">${T.share}</button><span class="g-muted">${nextIn()}</span></div>` : "";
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


  /* حدث من التاريخ */
  function eventGame(box) {
    const t = today(), ev = pick(EVENTS, t.day, 2), [name, year, clues, story] = ev, r = rng(t.day + 7);
    const others = shuffle(EVENTS.filter((e) => e !== ev), r).slice(0, 3).map((e) => e[0]);
    const options = shuffle([name, ...others], r);
    const KEY = "mpg-event", st = load(KEY, {});
    if (st.day !== t.day) Object.assign(st, { day: t.day, shown: 1, wrong: [], done: false, won: false });
    function draw() {
      box.querySelector(".c-clues").innerHTML = clues.slice(0, st.done ? 4 : st.shown).map((c, i) => `<li><span>${T.clue} ${i + 1}</span>${esc(c)}</li>`).join("");
      box.querySelector(".e-opts").innerHTML = st.done ? "" : options.map((o) => `<button class="e-opt" data-o="${esc(o)}" ${st.wrong.includes(o) ? "disabled" : ""}>${st.wrong.includes(o) ? "✗ " : ""}${esc(o)}</button>`).join("");
      const end = box.querySelector(".g-end"), pts = 5 - st.shown;
      end.innerHTML = st.done ? `<p class="g-msg ${st.won ? "ok" : "no"}">${st.won ? `${T.winE} · ${pts} ${T.points}` : T.lostE}</p>
        <div class="e-card"><b class="e-year">${esc(year)}</b><h3>${esc(name)}</h3><p>${esc(story)}</p></div>${statsBox("event")}
        <div class="g-actions"><button class="btn-dark g-share">${T.share}</button><span class="g-muted">${nextIn()}</span></div>` : "";
      if (st.done) end.querySelector(".g-share").onclick = () => shareText(`${T.event[0]} ${t.n} — ${st.won ? pts + "/4" : "X/4"}\n` + "🟥".repeat(st.wrong.length) + (st.won ? "🟩" : ""));
    }
    box.innerHTML = `<ol class="c-clues"></ol><div class="e-opts"></div><div class="g-end"></div>`;
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-o]"); if (!b || st.done) return;
      const o = b.dataset.o;
      if (o === name) { st.done = true; st.won = true; record("event", true, st.shown); }
      else {
        st.wrong.push(o); toast(T.wrong);
        if (st.wrong.length >= 3) { st.done = true; st.won = false; record("event", false); }
        else if (st.shown < 4) st.shown++;
      }
      save(KEY, st); draw();
    });
    draw();
  }

  const featureCard = (t, g, tag) => `<a class="g-feature${g === "tea" ? " g-f-tea" : g === "hag" ? " g-f-hag" : g === "khet" ? " g-f-khet" : ""}" href="games.html?g=${g}"><span class="g-f-art" aria-hidden="true"><span></span><span></span><span></span>${ICONS[g]}</span>
    <span class="g-f-text"><small>${tag}</small><b>${t[g][0]}</b><span>${t[g][1]}</span></span><span class="btn-dark g-f-go">${t.playNow}</span></a>`;
  const feature = (t) => featureCard(t, "khet", t.feature4) + featureCard(t, "hag", t.feature3) + featureCard(t, "tea", t.feature2) + featureCard(t, "run", t.feature);
  // the 3D game file sits next to this one; same version number so phones get the new copy
  const VERSION = ((document.currentScript && document.currentScript.src.match(/v=([^&]+)/)) || [])[1] || "1";

  /* ---------- public: home cards + games page ---------- */
  window.MPGames = {
    label: (lang) => (TX[lang] || TX.ar).games,
    cards(lang) {
      const t = TX[lang] || TX.ar;
      return `<section class="block games-block"><div class="block-head"><h2>${t.games} <small>${t.daily}</small></h2><a class="more" href="games.html">${t.back}</a></div>
        <div class="g-cards">${GAMES.map((g) => `<a class="g-card" href="games.html?g=${g}"><div><h3>${t[g][0]}</h3><p>${t[g][1]}</p></div>${ICONS[g]}</a>`).join("")}</div>${feature(t)}</section>`;
    },
    mount(main, opts) {
      LANG = opts.lang; T = TX[LANG] || TX.ar; $ = (s) => main.querySelector(s); toast = opts.toast;
      const g = new URLSearchParams(location.search).get("g");
      if (["run", "tea", "hag", "khet"].includes(g)) {   // the action games: their code is loaded only here
        document.title = `${T[g][0]} | ${opts.brand}`;
        main.innerHTML = `<div class="wrap g-wrap g-wide"><div class="g-head"><a class="g-back" href="games.html">${T.back}</a>
            <h1>${ICONS[g]}<span>${T[g][0]}</span></h1></div><div class="g-box g-run"><p class="g-muted r-loading">${T.loading}</p></div></div>`;
        const shareRun = (text) => shareText(text);
        import(`./${{ run: "run3d", tea: "tea2d", hag: "souk", khet: "khettara" }[g]}.js?v=` + VERSION).then((m) => m.start(main.querySelector(".g-run"), T, { share: shareRun, lang: LANG }))
          .catch(() => { main.querySelector(".g-run").innerHTML = `<p class="g-msg no">${T.loadFail}</p>`; });
        return;
      }
      const t = today();
      if (!GAMES.includes(g)) {
        main.innerHTML = `<div class="wrap"><div class="page-title"><h1>${T.games}</h1><p>${T.daily}${T.arabicOnly ? " · " + T.arabicOnly : ""}</p></div>
          <section class="block"><div class="g-cards big">${GAMES.map((x) => `<a class="g-card" href="games.html?g=${x}"><div><h3>${T[x][0]}</h3><p>${T[x][1]}</p></div>${ICONS[x]}</a>`).join("")}</div>${feature(T)}</section></div>`;
        return;
      }
      document.title = `${T[g][0]} | ${opts.brand}`;
      main.innerHTML = `<div class="wrap g-wrap"><div class="g-head"><a class="g-back" href="games.html">${T.back}</a>
          <h1>${ICONS[g]}<span>${T[g][0]}</span></h1><p class="g-muted">${T.puzzle} ${t.n}${T.arabicOnly ? " · " + T.arabicOnly : ""}</p>
          <details class="g-how"><summary>${T.how}</summary><p>${T[g + "How"]}</p></details></div>
        <div class="g-box g-${g}" lang="ar"></div></div>`;
      ({ word: wordGame, link: linkGame, city: cityGame, event: eventGame })[g](main.querySelector(".g-box"));
    },
  };
})();
