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

  // ── Неделя 2: цифры только со страницы `page` (см. sources) ──
  {
    id: "water-intake", week: 2, day: null, format: "reel", rubric: "Разбор",
    page: "/tools/water-intake-calculator",
    slides: [
      { type: "cover", theme: "light",
        kicker: { ru: "Разбор · вода", en: "Explainer · water" },
        title: { ru: "Восемь стаканов воды — это норма?", en: "Eight glasses of water — is that the rule?" },
        sub: { ru: "откуда взять свою цифру", en: "where your own number comes from" } },
      { type: "text", n: 1,
        title: { ru: "Ориентир — по весу", en: "Start from body weight" },
        body: { ru: "Взрослому — около 30–35 мл воды на кг веса в сутки. Это вся вода, вместе с той, что приходит с едой.", en: "An adult needs about 30–35 ml of water per kg of body weight a day. That is all water, food included." },
        viz: { type: "scale", from: 20, to: 45, zone: [30, 35], unit: { ru: "мл на кг в сутки", en: "ml per kg a day" },
          low: { ru: "меньше", en: "less" }, high: { ru: "больше", en: "more" } } },
      { type: "text", n: 2,
        title: { ru: "Не всё нужно выпивать", en: "You don't drink all of it" },
        body: { ru: "Пятая часть приходит с овощами, супами и кашами. При весе 75 кг это примерно 2,5 л всего, из них выпить около 2 л.", en: "A fifth arrives with vegetables, soups and porridge. At 75 kg that is roughly 2.5 L in total, about 2 L of it to drink." },
        viz: { type: "bars", max: 2900,
          items: [
            { n: 2500, text: { ru: "Всего воды за сутки", en: "Total water a day" } },
            { n: 2000, text: { ru: "Из них выпить", en: "Of which to drink" } },
          ],
          unit: { ru: "мл", en: "ml" },
          note: { ru: "Пример для веса 75 кг", en: "Example for 75 kg" } } },
      { type: "text", n: 3,
        title: { ru: "Тренировка и жара", en: "Training and heat" },
        body: { ru: "Час нагрузки добавляет 0,4–1,2 л, жара выше 32 °C — ещё до литра.", en: "An hour of training adds 0.4–1.2 L, heat above 32 °C up to a litre more." },
        viz: { type: "bars", max: 1500,
          items: [
            { n: 400, text: { ru: "Лёгкая нагрузка", en: "Light effort" } },
            { n: 700, text: { ru: "Средняя", en: "Moderate" } },
            { n: 1200, text: { ru: "Тяжёлая", en: "Hard" } },
          ],
          unit: { ru: "мл/ч", en: "ml/h" },
          note: { ru: "Надбавки в калькуляторе", en: "Calculator allowances" } } },
      { type: "cta",
        title: { ru: "Посчитайте свою норму", en: "Work out your number" },
        sub: { ru: "Калькулятор воды: вес, возраст, тренировка, жара. Ссылка в профиле", en: "Water calculator: weight, age, training, heat. Link in bio" },
        pill: { ru: "24zdorovie.com", en: "24zdorovie.com" },
        viz: { type: "example", a: { ru: "75 кг", en: "75 kg" }, b: { ru: "выпить ≈ 2 л", en: "drink ≈ 2 L" } } },
    ],
    caption: {
      ru: "У правила восьми стаканов нет источника в исследованиях 💧\n\nРабочий ориентир — 30–35 мл на кг веса в сутки, вместе с водой из еды. Чай и кофе в обычных количествах тоже считаются. Жажда у здорового взрослого подсказывает точнее формулы.\n\nПри болезнях сердца и почек или приёме мочегонных объём назначает врач. Свой расчёт — в калькуляторе, ссылка в профиле.",
      en: "The eight-glasses rule has no source in research 💧\n\nA working benchmark is 30–35 ml per kg of body weight a day, food included. Tea and coffee in habitual amounts count too. In a healthy adult, thirst is more precise than any formula.\n\nWith heart or kidney disease or on diuretics, your doctor sets the volume. Get your estimate with the calculator, link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #вода #питьевойрежим #гидратация #мифыоздоровье",
      en: "#24zdorovie #waterintake #hydration #healthmyths #wellness",
    },
    sources: ["EFSA Journal 2010, Dietary Reference Values for water", "Valtin H., Am J Physiol 2002, PMID 12376390"],
  },
  {
    id: "fiber", week: 2, day: null, format: "reel", rubric: "Разбор",
    page: "/tools/fiber-calculator",
    slides: [
      { type: "cover", theme: "green",
        kicker: { ru: "Разбор · питание", en: "Explainer · nutrition" },
        title: { ru: "Клетчатка: сколько нужно в день", en: "Fiber: how much you need a day" },
        sub: { ru: "и чем закрыть разрыв", en: "and how to close the gap" } },
      { type: "text", n: 1,
        title: { ru: "Норма — по полу и возрасту", en: "Targets by sex and age" },
        body: { ru: "Ориентиры Institute of Medicine. После 50 лет норма ниже, потому что нужно меньше калорий.", en: "Institute of Medicine reference values. After 50 the target drops because calorie needs fall." },
        viz: { type: "bars", max: 38,
          items: [
            { n: 38, text: { ru: "Мужчины 19–50", en: "Men 19–50" } },
            { n: 30, text: { ru: "Мужчины 51+", en: "Men 51+" } },
            { n: 25, text: { ru: "Женщины 19–50", en: "Women 19–50" } },
            { n: 21, text: { ru: "Женщины 51+", en: "Women 51+" } },
          ],
          unit: { ru: "г", en: "g" },
          note: { ru: "Клетчатка в сутки", en: "Fiber per day" } } },
      { type: "text", n: 2,
        title: { ru: "Едят вдвое меньше", en: "Most eat half of it" },
        body: { ru: "В среднем взрослые едят лишь 15–18 г в день. Этот разрыв важнее, чем выбор добавки.", en: "The average adult gets around 15–18 g a day. That gap matters more than which supplement you pick." },
        viz: { type: "scale", from: 0, to: 45, zone: [15, 18], unit: { ru: "г в день в среднем", en: "g a day on average" },
          low: { ru: "меньше", en: "less" }, high: { ru: "больше", en: "more" } } },
      { type: "text", n: 3,
        title: { ru: "Чем добрать", en: "How to add it" },
        body: { ru: "Добавляйте постепенно и пейте больше воды — так меньше вздутия.", en: "Add it gradually and drink more water — that means less bloating." },
        viz: { type: "bars", max: 8,
          items: [
            { n: 8, text: { ru: "Чечевица варёная, 100 г", en: "Cooked lentils, 100 g" } },
            { n: 7, text: { ru: "Фасоль варёная, 100 г", en: "Cooked beans, 100 g" } },
            { n: 7, text: { ru: "Малина, 100 г", en: "Raspberries, 100 g" } },
            { n: 4, text: { ru: "Овсяные хлопья, 40 г", en: "Rolled oats, 40 g" } },
          ],
          unit: { ru: "г", en: "g" },
          note: { ru: "USDA FoodData Central, округлено", en: "USDA FoodData Central, rounded" } } },
      { type: "cta",
        title: { ru: "Какая норма у вас?", en: "What is your target?" },
        sub: { ru: "Калькулятор клетчатки по полу, возрасту и калориям. Ссылка в профиле", en: "Fiber calculator by sex, age and calories. Link in bio" },
        pill: { ru: "24zdorovie.com", en: "24zdorovie.com" },
        viz: { type: "example", a: { ru: "1000 ккал", en: "1000 kcal" }, b: { ru: "14 г клетчатки", en: "14 g of fiber" } } },
    ],
    caption: {
      ru: "Тарелка чечевицы делает для кишечника больше, чем споры об отрубях 🌾\n\nНорма взрослого — 25–38 г клетчатки в сутки, а в среднем выходит около 15–18 г. Простое правило: 14 г на каждые 1000 ккал. Наращивайте не рывком и добавляйте воду.\n\nПри СРК, воспалительных заболеваниях кишечника и после операций тип и количество клетчатки подбирают с врачом. Калькулятор — по ссылке в профиле.",
      en: "A bowl of lentils does more for your gut than arguing about bran 🌾\n\nAdults need 25–38 g of fiber a day, yet the average is about 15–18 g. A simple rule: 14 g per 1000 kcal. Build up gradually and add water.\n\nWith IBS, inflammatory bowel disease or after surgery, set the type and amount with your doctor. Calculator via the link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #клетчатка #пищеварение #здоровоепитание #бобовые",
      en: "#24zdorovie #fiber #guthealth #healthyeating #legumes",
    },
    sources: ["Institute of Medicine, DRI 2005", "EFSA Journal 2010, fibre", "USDA FoodData Central"],
  },
  {
    id: "bmi-myth", week: 2, day: null, format: "post", rubric: "Миф/факт",
    page: "/tools/bmi-calculator",
    slides: [
      { type: "myth",
        tag: { ru: "Миф", en: "Myth" },
        statement: { ru: "ИМТ в норме — значит, всё в порядке", en: "A normal BMI means you're fine" },
        answer: { ru: "Не всегда. ИМТ не отличает мышцы от жира и не видит, где жир лежит. Проверьте талию: она должна быть меньше половины роста — при росте 170 см это меньше 85 см.", en: "Not always. BMI can't tell muscle from fat or see where the fat sits. Check your waist: keep it under half your height — below 85\u00a0cm at 170\u00a0cm tall." } },
    ],
    caption: {
      ru: "ИМТ 23 и талия 96 см — так тоже бывает 📏\n\nИндекс массы тела считает килограммы, но не показывает, из чего они состоят. Жир вокруг внутренних органов выдаёт сантиметровая лента: ориентир — талия меньше половины роста.\n\nДля детей и беременных ИМТ так не оценивают, диагноз ставит врач. Калькулятор ИМТ с талией — ссылка в профиле.",
      en: "A BMI of 23 with a 96 cm waist — it happens 📏\n\nBody mass index counts kilograms without showing what they are made of. A tape measure catches the fat around your organs: keep your waist under half your height.\n\nBMI is not read this way for children or during pregnancy, and a doctor makes the diagnosis. BMI calculator with waist — link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #имт #окружностьталии #вес #мифыозож",
      en: "#24zdorovie #bmi #waisttoheight #bodycomposition #mythbusting",
    },
    sources: ["WHO Technical Report Series 894", "Ashwell M. et al., Obes Rev 2012, PMID 22106927"],
  },
  {
    id: "zone-2", week: 2, day: null, format: "reel", rubric: "Разбор",
    page: "/tools/zone-2-heart-rate-calculator",
    slides: [
      { type: "cover", theme: "light",
        kicker: { ru: "Разбор · тренировки", en: "Explainer · training" },
        title: { ru: "Зона 2: на каком пульсе бегать", en: "Zone 2: what heart rate to hold" },
        sub: { ru: "лёгкая нагрузка, которая строит базу", en: "easy effort that builds your base" } },
      { type: "text", n: 1,
        title: { ru: "60–70% от максимума", en: "60–70% of maximum" },
        body: { ru: "Для 40 лет это примерно 108–126 ударов в минуту. С пульсом покоя (метод Карвонена) расчёт точнее под вас.", en: "At 40 that is roughly 108–126 bpm. Adding your resting pulse (Karvonen method) makes it personal." },
        viz: { type: "scale", from: 60, to: 180, zone: [108, 126], unit: { ru: "уд/мин в 40 лет", en: "bpm at age 40" },
          low: { ru: "меньше", en: "less" }, high: { ru: "максимум", en: "maximum" } } },
      { type: "list",
        title: { ru: "Проверка разговором", en: "The talk test" },
        items: [
          { ok: true, text: { ru: "Говорите целыми фразами", en: "You speak in full sentences" } },
          { ok: true, text: { ru: "Петь уже трудно", en: "Singing is already hard" } },
          { ok: false, text: { ru: "Трудно говорить — это зона 3, сбавьте", en: "Too breathless to talk — that's Zone 3, slow down" } },
        ] },
      { type: "text", n: 2,
        title: { ru: "Большая часть — легко", en: "Mostly easy" },
        body: { ru: "У выносливостных спортсменов около 80% объёма проходит в лёгких зонах и только около 20% тяжело.", en: "Endurance athletes do about 80% of their volume in the easy zones and about 20% hard." },
        viz: { type: "bars", max: 80,
          items: [
            { n: 80, text: { ru: "Легко: зоны 1–2", en: "Easy: zones 1–2" } },
            { n: 20, text: { ru: "Тяжело: зоны 4–5", en: "Hard: zones 4–5" } },
          ],
          unit: { ru: "%", en: "%" },
          note: { ru: "Поляризованная модель", en: "Polarized model" } } },
      { type: "cta",
        title: { ru: "Найдите свой диапазон", en: "Find your range" },
        sub: { ru: "Калькулятор зоны 2 по возрасту и пульсу покоя. Ссылка в профиле", en: "Zone 2 calculator by age and resting pulse. Link in bio" },
        pill: { ru: "24zdorovie.com", en: "24zdorovie.com" },
        viz: { type: "example", a: { ru: "40 лет", en: "Age 40" }, b: { ru: "108–126 уд/мин", en: "108–126 bpm" } } },
    ],
    caption: {
      ru: "Если на пробежке не получается договорить фразу, это уже не зона 2 🏃\n\nЗона 2 — 60–70% пульса: медленнее, чем хочется, зато такого объёма можно набрать много. В ней растёт аэробная база.\n\nБета-блокаторы, аритмия и кардиостимулятор меняют расчёт — тогда зоны определяет врач по нагрузочному тесту. Калькулятор — ссылка в профиле.",
      en: "If you can't finish a sentence on your run, you've left Zone 2 🏃\n\nZone 2 is 60–70% of your heart-rate range: slower than you'd like, but you can do a lot of it. That is where the aerobic base grows.\n\nBeta blockers, arrhythmia or a pacemaker change the maths — then a doctor sets zones from a stress test. Calculator link in bio.",
    },
    hashtags: {
      ru: "#24zdorovie #зона2 #пульс #бег #выносливость",
      en: "#24zdorovie #zone2 #heartrate #running #endurance",
    },
    sources: ["Tanaka H. et al., JACC 2001, PMID 11153730", "Seiler S., Kjerland GØ., 2006, PMID 16494644"],
  },
];
