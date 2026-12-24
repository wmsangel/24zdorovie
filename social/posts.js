/**
 * Контент-план соцсетей 24zdorovie — как данные.
 *
 * Один источник и для слайдов, и для подписи: генератор (scripts/social-slides.mjs)
 * рисует slides[] в PNG и печатает caption для вставки — второй копии текста нет.
 * Двуязычно: у каждого текста есть ru и en (два аккаунта IG: RU и EN).
 *
 * `page` — страница назначения (путь после локали, обычно калькулятор). Ссылка в
 * профиле ведёт на сайт; page нужен, чтобы знать, куда вести трафик.
 *
 * Форматы: carousel (разбор/чек-лист), post (миф-факт/промо, 1 слайд),
 * story (чистый фон под нативный стикер-квиз/опрос в IG).
 *
 * `viz` у слайда рилса — движущаяся схема (scripts/reel.mjs: scale, meals, bars, example);
 * её цифры тоже должны быть на странице `page`. В PNG-слайдах viz не рисуется.
 *
 * Тон — честный, доказательный, без обещаний «чудо-результата» (тема здоровья).
 * Реклама не маркируется (органика). Типы слайдов: cover, text, list, cta, myth, story.
 */
export const POSTS = [
  // ── Пн · РАЗБОР (карусель) ──
  {
    id: "protein", week: 1, day: "Пн", format: "reel", rubric: "Разбор",
    page: "/tools/protein-calculator",
    slides: [
      { type: "cover", theme: "light",
        kicker: { ru: "Разбор · питание", en: "Explainer · nutrition" },
        title: { ru: "Сколько белка нужно в день", en: "How much protein you need a day" },
        sub: { ru: "простой ориентир без фанатизма", en: "a simple target, no fanaticism" } },
      { type: "text", n: 1,
        title: { ru: "Ориентир — по весу", en: "Start from body weight" },
        body: { ru: "Большинству взрослых хватает 1,2–1,6 г белка на кг массы тела в день. Это не «чем больше, тем лучше».", en: "For most adults 1.2–1.6 g of protein per kg of body weight a day is enough. More is not automatically better." },
        viz: { type: "scale", from: 0.8, to: 2.2, zone: [1.2, 1.6], unit: { ru: "г/кг в день", en: "g/kg a day" },
          low: { ru: "минимум RDA", en: "RDA minimum" }, high: { ru: "силовые, набор", en: "strength, gaining" } } },
      { type: "text", n: 2,
        title: { ru: "Разделите на приёмы", en: "Spread it through the day" },
        body: { ru: "0,3–0,4 г белка на кг веса за приём, 3–5 приёмов в день — лучше, чем весь белок за ужином.", en: "0.3–0.4 g of protein per kg of body weight per meal, 3–5 meals a day — better than loading it all at dinner." },
        viz: { type: "meals", min: 3, max: 5, label: { ru: "3–5 приёмов с белком в день", en: "3–5 protein meals a day" } } },
      { type: "text", n: 3,
        title: { ru: "Еда, а не порошок", en: "Food first, powder second" },
        body: { ru: "Яйца, творог, рыба, бобовые, мясо. Протеин в порошке — удобство, когда норму трудно добрать едой, а не волшебство.", en: "Eggs, dairy, fish, legumes, meat. Powder is convenience when food falls short — not a shortcut." },
        viz: { type: "bars", max: 31,
          items: [
            { n: 31, text: { ru: "Куриная грудка, 100 г", en: "Chicken breast, 100 g" } },
            { n: 17, text: { ru: "Творог 5%, 100 г", en: "Cottage cheese 5%, 100 g" } },
            { n: 13, text: { ru: "Яйца, 2 шт.", en: "Eggs, 2 pcs" } },
            { n: 9, text: { ru: "Чечевица варёная, 100 г", en: "Cooked lentils, 100 g" } },
          ],
          unit: { ru: "г", en: "g" },
          note: { ru: "Белок. USDA FoodData Central, округлено", en: "Protein. USDA FoodData Central, rounded" } } },
      { type: "cta",
        title: { ru: "Посчитайте свою норму", en: "Calculate your target" },
        sub: { ru: "Калькулятор белка по весу и цели — бесплатно, ссылка в профиле", en: "Protein calculator by weight and goal — free, link in profile" },
        pill: { ru: "24zdorovie.com", en: "24zdorovie.com" },
        viz: { type: "example", a: { ru: "75 кг", en: "75 kg" }, b: { ru: "90–120 г в день", en: "90–120 g a day" } } },
    ],
    caption: {
      ru: "«Сколько белка в день?» — без фанатизма 💪\n\nБольшинству взрослых хватает 1,2–1,6 г на кг веса. Дневную норму лучше разделить: 0,3–0,4 г на кг веса за приём, 3–5 приёмов в день. И сначала еда, а порошок — для удобства.\n\nПосчитать свою норму по весу и цели — калькулятор на сайте, ссылка в профиле.",
      en: "\"How much protein a day?\" — without the fanaticism 💪\n\nMost adults need 1.2–1.6 g per kg of body weight. Split the daily total: 0.3–0.4 g per kg of body weight per meal, 3–5 meals a day. Food first, powder for convenience.\n\nWork out your own target by weight and goal — calculator on the site, link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #белок #питание #рациондня #здоровье",
      en: "#24zdorovie #protein #nutrition #mealplanning #wellness",
    },
  },

  // ── Вт · СТОРИС (квиз) ──
  {
    id: "voda-kviz", week: 1, day: "Вт", format: "story", rubric: "Сторис",
    page: "/tools/water-intake-calculator",
    slides: [
      { type: "story", theme: "green",
        kicker: { ru: "Вопрос за 10 секунд", en: "10-second question" },
        question: { ru: "Сколько воды пить в день?", en: "How much water a day?" } },
    ],
    sticker: {
      ru: "Поставь нативный стикер «Квиз»: 1,5 л · «8 стаканов всем» · «зависит от веса и жары» · 3 л. Правильный — «зависит». «8 стаканов всем» — миф. Ответ и калькулятор-ссылку дай на следующей сторис.",
      en: "Add the native «Quiz» sticker: 1.5 L · «8 glasses for everyone» · «depends on weight and heat» · 3 L. Correct — «depends». «8 glasses» is a myth. Put the answer and the calculator link-sticker on the next story.",
    },
    caption: {
      ru: "«8 стаканов воды всем» — миф. Норма зависит от веса, активности и жары. Калькулятор прикинет вашу — ссылка в профиле.",
      en: "«8 glasses for everyone» is a myth — it depends on your weight, activity and the heat. The calculator estimates yours — link in bio.",
    },
    hashtags: { ru: "", en: "" },
  },

  // ── Ср · ЧЕК-ЛИСТ (карусель) ──
  // Пункты — из статей /ru/sleep/gigiena-sna и /en/sleep/sleep-hygiene-basics (там же sources),
  // 7:00 → 23:15 (пять циклов + 15 минут на засыпание) и постоянный подъём — со страницы калькулятора.
  {
    id: "son-gigiena", week: 1, day: "Ср", format: "reel", rubric: "Чек-лист",
    page: "/tools/sleep-calculator",
    slides: [
      { type: "cover", theme: "green",
        kicker: { ru: "Чек-лист · сон", en: "Checklist · sleep" },
        title: { ru: "Гигиена сна: что реально работает", en: "Sleep hygiene: what actually works" },
        sub: { ru: "5 пунктов с доказанным эффектом", en: "5 points with real evidence" } },
      { type: "list",
        title: { ru: "Проверьте себя", en: "Check yourself" },
        items: [
          { ok: true, text: { ru: "Один и тот же подъём — даже в выходные", en: "The same wake-up time — weekends included" } },
          { ok: true, text: { ru: "Спальня тёмная, тихая и прохладная", en: "A dark, quiet, cool bedroom" } },
          { ok: true, text: { ru: "Последний кофе — до середины дня", en: "Last coffee before midday" } },
          { ok: false, text: { ru: "Телефон в кровати до засыпания", en: "The phone in bed until you fall asleep" } },
          { ok: false, text: { ru: "«Досыпать» по выходным до обеда", en: "Sleeping in until noon on weekends" } },
        ] },
      { type: "cta",
        title: { ru: "Во сколько ложиться?", en: "When should you go to bed?" },
        sub: { ru: "Калькулятор сна по циклам — с честным окном погрешности. Ссылка в профиле", en: "A sleep calculator by cycles — with an honest margin of error. Link in bio" },
        pill: { ru: "24zdorovie.com", en: "24zdorovie.com" },
        viz: { type: "example", a: { ru: "Подъём в 7:00", en: "Up at 7:00" }, b: { ru: "отбой ≈ 23:15", en: "in bed ≈ 23:15" } } },
    ],
    caption: {
      ru: "Гигиена сна без мистики 😴\n\nБольше всего решает не «ритуал», а постоянный подъём — даже в выходные. Плюс тёмная прохладная спальня и последний кофе до середины дня. А вот телефон в кровати и «досыпы» до обеда — против вас.\n\nВо сколько ложиться под ваш подъём — калькулятор сна на сайте, ссылка в профиле.",
      en: "Sleep hygiene without the mysticism 😴\n\nWhat matters most isn't a «ritual» but a consistent wake-up time — weekends included. Add a dark, cool bedroom and your last coffee before midday. The phone in bed and weekend lie-ins work against you.\n\nWhat bedtime fits your wake-up — sleep calculator on the site, link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #сон #гигиенасна #режимдня #восстановление",
      en: "#24zdorovie #sleep #sleephygiene #bedtimeroutine #recovery",
    },
  },

  // ── Чт · МИФ/ФАКТ (пост) ──
  {
    id: "puls-zona", week: 1, day: "Чт", format: "post", rubric: "Миф/факт",
    page: "/tools/heart-rate-zones-calculator",
    slides: [
      { type: "myth",
        tag: { ru: "Миф", en: "Myth" },
        statement: { ru: "На низком пульсе «горит жир»", en: "A low heart rate «burns fat»" },
        answer: { ru: "На низком пульсе доля жира в топливе выше, но калорий сжигается меньше. Для похудения важнее общий расход, а не «жиросжигающая зона». Интенсивнее — сожжёте больше.", en: "At a low heart rate the share of fat burned is higher, but you burn fewer calories overall. For weight loss total expenditure matters, not a «fat-burning zone». Harder effort burns more." } },
    ],
    caption: {
      ru: "«Жиросжигающая зона» — красивый миф 🔥\n\nДа, на низком пульсе доля жира в топливе выше. Но калорий при этом сжигается меньше, а для веса важен именно общий расход. Тренируйтесь в удобной интенсивности, а не ради «той самой зоны».\n\nСвои пульсовые зоны можно посчитать — калькулятор на сайте, ссылка в профиле.",
      en: "The «fat-burning zone» is a pretty myth 🔥\n\nYes, at a low heart rate a bigger share of fuel is fat. But you burn fewer calories, and for weight it's total expenditure that counts. Train at an intensity you can sustain, not for «the magic zone».\n\nWork out your own heart-rate zones — calculator on the site, link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #пульс #кардио #тренировки",
      en: "#24zdorovie #heartrate #cardio #training",
    },
  },

  // ── Пт · ПРОМО (CTA-пост) ──
  {
    id: "biovozrast", week: 1, day: "Пт", format: "post", rubric: "Промо",
    page: "/tools/biological-age-calculator",
    slides: [
      { type: "cta",
        title: { ru: "Узнайте свой биологический возраст", en: "Find your biological age" },
        sub: { ru: "По 9 показателям обычного анализа крови — формула Левайна (Yale), без покупки отдельного теста", en: "From 9 markers on a routine blood test — the Levine (Yale) formula, no special kit needed" },
        pill: { ru: "Посчитать →", en: "Calculate →" } },
    ],
    caption: {
      ru: "Биологический возраст — это не гадание, а расчёт 🧬\n\nФормула PhenoAge (Левайн, Йель) берёт 9 показателей обычного анализа крови и выдаёт возраст, которому соответствует ваш риск. Никаких дорогих «тестов старения» — нужны цифры, которые у многих уже есть.\n\nПосчитать бесплатно — калькулятор на сайте, ссылка в профиле.",
      en: "Biological age isn't fortune-telling — it's a calculation 🧬\n\nThe PhenoAge formula (Levine, Yale) takes 9 markers from a routine blood test and returns the age your risk matches. No expensive «ageing kit» — just numbers many people already have.\n\nCalculate it free — on the site, link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #биовозраст #долголетие #здоровье #зож",
      en: "#24zdorovie #biologicalage #longevity #healthyaging",
    },
  },

  // ── Сб · РАЗБОР (карусель) ──
  {
    id: "vitamin-d", week: 1, day: "Сб", format: "carousel", rubric: "Разбор",
    page: "/tools/vitamin-d-calculator",
    slides: [
      { type: "cover", theme: "light",
        kicker: { ru: "Разбор · добавки", en: "Explainer · supplements" },
        title: { ru: "Витамин D: нужен ли и сколько", en: "Vitamin D: do you need it, and how much" },
        sub: { ru: "коротко и по делу", en: "short and to the point" } },
      { type: "text", n: 1,
        title: { ru: "Севернее — почти всем", en: "Up north — almost everyone" },
        body: { ru: "С осени по весну солнца не хватает для выработки витамина D в коже, а еда даёт мало. Профилактическая добавка оправдана.", en: "From autumn to spring there's too little sun to make vitamin D in the skin, and food gives little. A preventive supplement is justified." } },
      { type: "text", n: 2,
        title: { ru: "Доза без фанатизма", en: "A dose without excess" },
        body: { ru: "Для профилактики взрослому обычно хватает 800–2000 МЕ в день. Это безопасно и не требует анализа.", en: "For prevention an adult usually needs 800–2000 IU a day. That's safe and needs no blood test." } },
      { type: "text", n: 3,
        title: { ru: "Форма — D3, с едой", en: "Form — D3, with food" },
        body: { ru: "D3 поднимает уровень лучше D2. Принимать с едой, где есть жир. Высокие дозы «на всякий случай» — только риск.", en: "D3 raises levels better than D2. Take it with a meal that has fat. High doses «just in case» add only risk." } },
      { type: "cta",
        title: { ru: "Прикиньте свою дозу", en: "Estimate your dose" },
        sub: { ru: "Калькулятор витамина D по весу и уровню в крови. Ссылка в профиле", en: "A vitamin D calculator by weight and blood level. Link in bio" },
        pill: { ru: "24zdorovie.com", en: "24zdorovie.com" } },
    ],
    caption: {
      ru: "Витамин D: нужен ли? Севернее 40-й параллели — почти всем ☀️\n\nС осени по весну кожа его почти не вырабатывает, а еда даёт мало. Для профилактики взрослому обычно хватает 800–2000 МЕ в день (D3, с едой). Выше «на всякий случай» — только риск.\n\nПрикинуть свою дозу — калькулятор на сайте, ссылка в профиле. Детям дозу подбирает педиатр.",
      en: "Vitamin D: do you need it? North of the 40th parallel — almost everyone ☀️\n\nFrom autumn to spring the skin barely makes it, and food gives little. For prevention an adult usually needs 800–2000 IU a day (D3, with food). More «just in case» adds only risk.\n\nEstimate your dose — calculator on the site, link in bio. For children, a pediatrician sets the dose.",
    },
    hashtags: {
      ru: "#24zdorovie #витаминd #зима #добавки",
      en: "#24zdorovie #vitamind #winterhealth #supplements",
    },
  },

  // ── Вс · МИФ/ФАКТ (пост) ──
  {
    id: "kofe-voda", week: 1, day: "Вс", format: "post", rubric: "Миф/факт",
    page: "/tools/caffeine-calculator",
    slides: [
      { type: "myth",
        tag: { ru: "Миф", en: "Myth" },
        statement: { ru: "Кофе обезвоживает", en: "Coffee dehydrates you" },
        answer: { ru: "В обычных количествах — нет. Мочегонный эффект кофеина слабый, и жидкость из самой чашки его перекрывает. Умеренный кофе считается в дневную норму воды.", en: "In normal amounts — no. Caffeine's diuretic effect is mild, and the fluid in the cup more than offsets it. Moderate coffee counts toward your daily fluids." } },
    ],
    caption: {
      ru: "«После кофе надо выпить стакан воды, иначе обезвожишься» — миф ☕\n\nМочегонный эффект кофеина слабый, а жидкость из самой чашки его перекрывает. В умеренных количествах кофе спокойно считается в дневную норму воды.\n\nСколько кофеина лично вам безопасно — калькулятор на сайте, ссылка в профиле.",
      en: "«Drink a glass of water after coffee or you'll dehydrate» — a myth ☕\n\nCaffeine's diuretic effect is mild, and the fluid in the cup more than makes up for it. In moderation, coffee counts toward your daily fluids just fine.\n\nHow much caffeine is safe for you — calculator on the site, link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #кофе #вода #мифы #питание",
      en: "#24zdorovie #coffee #hydration #mythbusting",
    },
  },

  // ── Рилс · конвертер сахара крови (вне недельной сетки Telegram: day не задан) ──
  // Цифры — со страницы /tools/blood-sugar-converter: 1 ммоль/л глюкозы = 18,02 мг/дл (PubChem CID 5793),
  // HbA1c % ↔ ммоль/моль по мастер-уравнению IFCC (NGSP), eAG = 28,7 × HbA1c − 46,7 (Nathan, ADAG, 2008).
  {
    id: "sahar-konverter", week: 1, day: null, format: "reel", rubric: "Рилс",
    page: "/tools/blood-sugar-converter",
    slides: [
      { type: "cover", theme: "green",
        kicker: { ru: "Анализы · единицы", en: "Lab results · units" },
        title: { ru: "Сахар 5,5 ммоль/л — это сколько в мг/дл?", en: "Blood sugar 5.5 mmol/L — how many mg/dL?" },
        sub: { ru: "одно правило на два бланка", en: "one rule for two lab reports" } },
      { type: "text", n: 1,
        title: { ru: "Умножьте на 18", en: "Multiply by 18" },
        body: { ru: "1 ммоль/л глюкозы = 18,02 мг/дл. Значит, 5,5 ммоль/л — это 99 мг/дл. В обратную сторону делим на 18.", en: "1 mmol/L of glucose = 18.02 mg/dL. So 5.5 mmol/L is 99 mg/dL. To go back, divide by 18." } },
      { type: "text", n: 2,
        title: { ru: "HbA1c: проценты и ммоль/моль", en: "HbA1c: percent and mmol/mol" },
        body: { ru: "Один и тот же результат пишут по-разному: 6,5 % — это 48 ммоль/моль. Перед сравнением с нормой проверьте, в каких единицах бланк.", en: "The same result is printed two ways: 6.5% equals 48 mmol/mol. Before comparing with a reference range, check which units the report uses." } },
      { type: "text", n: 3,
        title: { ru: "HbA1c 7 % ≈ 154 мг/дл", en: "HbA1c 7% ≈ 154 mg/dL" },
        body: { ru: "По формуле ADAG HbA1c 7 % соответствует средней глюкозе около 154 мг/дл (8,6 ммоль/л). Это пересчёт единиц, а не диагноз.", en: "By the ADAG formula an HbA1c of 7% matches an average glucose of about 154 mg/dL (8.6 mmol/L). It is a unit conversion, not a diagnosis." } },
      { type: "cta",
        title: { ru: "Переведите свои цифры", en: "Convert your numbers" },
        sub: { ru: "Конвертер сахара крови и таблица PDF. Ссылка в профиле", en: "Blood sugar converter and a PDF chart. Link in bio" },
        pill: { ru: "24zdorovie.com", en: "24zdorovie.com" } },
    ],
    caption: {
      ru: "Сахар 5,5 ммоль/л — а в американской статье 99 мг/дл. Это одно и то же 🩸\n\nГлюкозу переводят умножением на 18: 1 ммоль/л = 18,02 мг/дл. HbA1c тоже бывает в двух видах: 6,5 % равно 48 ммоль/моль, а 7 % отвечает средней глюкозе около 154 мг/дл.\n\nЭто пересчёт единиц, а не оценка результата: что считать нормой, подскажет врач. Конвертер и таблица PDF — на сайте, ссылка в профиле.",
      en: "Blood sugar 5.5 mmol/L — and the US article says 99 mg/dL. It is the same number 🩸\n\nGlucose converts by a factor of 18: 1 mmol/L = 18.02 mg/dL. HbA1c comes in two forms as well: 6.5% equals 48 mmol/mol, and 7% matches an average glucose of about 154 mg/dL.\n\nThis converts units, it does not rate the result: your doctor tells you what counts as normal. The converter and a PDF chart are on the site, link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #сахарвкрови #глюкоза #hba1c #анализы",
      en: "#24zdorovie #bloodsugar #hba1c #labresults #diabetesawareness",
    },
    sources: ["PubChem CID 5793 (глюкоза, молярная масса)", "NGSP: HbA1c ↔ IFCC", "Nathan DM et al., Diabetes Care 2008 (ADAG), PMID 18540046"],
  },
];
