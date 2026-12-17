import type { Locale } from "./site";

/**
 * Интерактивные инструменты: калькуляторы и самопроверки.
 *
 * Реестр задаёт только оболочку — URL, оформление и перелинковку.
 * Текст вокруг виджета живёт в content/tools/{locale}/{slug}.mdx,
 * сам виджет — в src/components/tools и подключается по slug
 * в src/components/tools/registry.tsx.
 *
 * Добавление инструмента = запись здесь + две MDX-страницы + компонент.
 * Маршрут, sitemap, hreflang и schema.org подхватятся сами.
 */
export type Tool = {
  /** Слаг в URL: /{locale}/tools/{slug} — менять после публикации нельзя */
  slug: string;
  emoji: string;
  /**
   * Рубрика, к которой инструмент относится тематически.
   * Определяет акцентный цвет, OG-картинку и блок «читайте также».
   */
  category: string;
  name: Record<Locale, string>;
  /** Одна строка под заголовком в листинге */
  tagline: Record<Locale, string>;
  /** Статьи-компаньоны: пути без префикса локали, в порядке важности */
  related: Record<Locale, string[]>;
};

export const TOOLS: Tool[] = [
  {
    slug: "caffeine-calculator",
    emoji: "☕",
    category: "sleep",
    name: {
      ru: "Калькулятор кофеина",
      en: "Caffeine Calculator",
    },
    tagline: {
      ru: "Сколько кофеина останется в крови к моменту отбоя и до какого часа можно пить кофе",
      en: "How much caffeine is left in your body at bedtime, and the latest hour you can drink it",
    },
    related: {
      ru: ["/sleep/kofein-i-son", "/sleep/gigiena-sna", "/sleep/bessonnitsa-chto-delat"],
      en: ["/sleep/caffeine-and-sleep", "/sleep/sleep-hygiene-basics", "/sleep/insomnia-what-to-do"],
    },
  },
  {
    slug: "calorie-macro-calculator",
    emoji: "🥗",
    category: "weight",
    name: {
      ru: "Калькулятор калорий и БЖУ",
      en: "Calorie & Macro Calculator",
    },
    tagline: {
      ru: "Норма калорий по Mifflin-St Jeor и распределение белков, жиров и углеводов под вашу цель и темп",
      en: "Your calorie target from Mifflin-St Jeor, split into protein, fat and carbs for your goal and pace",
    },
    related: {
      ru: [
        "/weight/deficit-kaloriy-kak-schitat",
        "/nutrition/skolko-belka-v-den",
        "/weight/imt-i-sostav-tela",
      ],
      en: [
        "/weight/calorie-deficit-explained",
        "/nutrition/how-much-protein-per-day",
        "/weight/bmi-and-body-composition",
      ],
    },
  },
  {
    slug: "biological-age-calculator",
    emoji: "🧬",
    category: "longevity",
    name: {
      ru: "Калькулятор биологического возраста",
      en: "Biological Age Calculator",
    },
    tagline: {
      ru: "PhenoAge по девяти показателям крови — формула, валидированная по смертности, без покупки теста",
      en: "PhenoAge (Levine, Yale) from nine standard blood markers — a mortality-validated formula, no test kit required",
    },
    related: {
      ru: [
        "/longevity/kak-snizit-biologicheskiy-vozrast",
        "/longevity/biologicheskiy-vozrast",
        "/longevity/chekap-po-vozrastam",
      ],
      en: [
        "/longevity/how-to-lower-biological-age",
        "/longevity/biological-age-tests",
        "/longevity/health-checkups-by-age",
      ],
    },
  },
  {
    slug: "burnout-test",
    emoji: "🔥",
    category: "mental-health",
    name: {
      ru: "Тест на выгорание",
      en: "Burnout Self-Check",
    },
    tagline: {
      ru: "15 вопросов по трём измерениям выгорания: истощение, цинизм и потеря профессиональной эффективности",
      en: "15 questions across the three dimensions of burnout: exhaustion, cynicism and reduced efficacy",
    },
    related: {
      ru: [
        "/mental-health/vygoranie-priznaki",
        "/mental-health/vygoranie-u-studentov",
        "/mental-health/kak-spravlyatsya-so-stressom",
      ],
      en: [
        "/mental-health/burnout-signs-recovery",
        "/mental-health/student-burnout",
        "/mental-health/how-to-manage-stress",
      ],
    },
  },
  {
    slug: "phq-9-depression-test",
    emoji: "🧠",
    category: "mental-health",
    name: {
      ru: "Тест на депрессию (PHQ-9)",
      en: "Depression Test (PHQ-9)",
    },
    tagline: {
      ru: "Валидированная шкала PHQ-9: 9 вопросов оценивают тяжесть симптомов депрессии за 2 недели — бесплатно и анонимно",
      en: "The validated PHQ-9 scale: 9 questions gauge the severity of depression symptoms over 2 weeks — free and private",
    },
    related: {
      ru: [
        "/mental-health/depressiya-priznaki-i-chto-pomogaet",
        "/mental-health/kpt-osnovy",
        "/mental-health/sport-i-nastroenie",
      ],
      en: [
        "/mental-health/depression-signs-and-what-helps",
        "/mental-health/cbt-basics",
        "/mental-health/exercise-and-mental-health",
      ],
    },
  },
  {
    slug: "gad-7-anxiety-test",
    emoji: "🫧",
    category: "mental-health",
    name: {
      ru: "Тест на тревожность (GAD-7)",
      en: "Anxiety Test (GAD-7)",
    },
    tagline: {
      ru: "Валидированная шкала GAD-7: 7 вопросов оценивают тяжесть тревоги за 2 недели — бесплатно и анонимно",
      en: "The validated GAD-7 scale: 7 questions gauge the severity of anxiety over 2 weeks — free and private",
    },
    related: {
      ru: [
        "/mental-health/trevoga-kak-rabotaet",
        "/mental-health/panicheskie-ataki",
        "/mental-health/kak-spravlyatsya-so-stressom",
      ],
      en: [
        "/mental-health/understanding-anxiety",
        "/mental-health/panic-attacks",
        "/mental-health/how-to-manage-stress",
      ],
    },
  },
  {
    slug: "bmi-calculator",
    emoji: "⚖️",
    category: "weight",
    name: {
      ru: "Калькулятор ИМТ и состава тела",
      en: "BMI & Body Composition Calculator",
    },
    tagline: {
      ru: "ИМТ, окружность талии, отношение талии к росту и доля жира по обхватам — четыре показателя вместо одного",
      en: "BMI, waist, waist-to-height ratio and body fat from a tape measure — four numbers instead of one",
    },
    related: {
      ru: [
        "/weight/imt-i-sostav-tela",
        "/weight/vistseralnyy-zhir",
        "/weight/deficit-kaloriy-kak-schitat",
      ],
      en: [
        "/weight/bmi-and-body-composition",
        "/weight/visceral-fat",
        "/weight/calorie-deficit-explained",
      ],
    },
  },
  {
    slug: "ideal-weight-calculator",
    emoji: "🎯",
    category: "weight",
    name: {
      ru: "Калькулятор идеального веса",
      en: "Ideal Weight Calculator",
    },
    tagline: {
      ru: "Здоровый диапазон веса по росту и полу — честно, без «одной идеальной цифры»: диапазон по ИМТ плюс классические формулы Devine, Robinson, Miller, Hamwi",
      en: "Your healthy weight range by height and sex — honestly, no single 'ideal' number: the BMI range plus the classic Devine, Robinson, Miller and Hamwi formulas",
    },
    related: {
      ru: [
        "/weight/imt-i-sostav-tela",
        "/weight/deficit-kaloriy-kak-schitat",
        "/weight/vistseralnyy-zhir",
      ],
      en: [
        "/weight/bmi-and-body-composition",
        "/weight/calorie-deficit-explained",
        "/weight/visceral-fat",
      ],
    },
  },
  {
    slug: "one-rep-max-calculator",
    emoji: "🏋️",
    category: "fitness",
    name: {
      ru: "Калькулятор одноповторного максимума (1RM)",
      en: "One-Rep Max (1RM) Calculator",
    },
    tagline: {
      ru: "Оцените 1RM по рабочему подходу «вес × повторения» — среднее по формулам Epley, Brzycki, Lombardi плюс таблица рабочих весов под цель подхода",
      en: "Estimate your 1RM from a working set — the average of the Epley, Brzycki and Lombardi formulas plus a table of working weights for every rep goal",
    },
    related: {
      ru: [
        "/fitness/progressiya-nagruzki",
        "/fitness/silovye-trenirovki-dlya-nachinayushchih",
        "/fitness/skolko-raz-v-nedelyu-trenirovatsya",
      ],
      en: [
        "/fitness/progressive-overload",
        "/fitness/strength-training-for-beginners",
        "/fitness/training-frequency",
      ],
    },
  },
  {
    slug: "running-pace-calculator",
    emoji: "⏱️",
    category: "fitness",
    name: {
      ru: "Калькулятор темпа бега",
      en: "Running Pace Calculator",
    },
    tagline: {
      ru: "Темп и скорость по дистанции и времени плюс прогноз результата на 5 км, 10 км, полумарафоне и марафоне по формуле Ригеля",
      en: "Pace and speed from your distance and time, plus predicted finish times for 5K, 10K, half and full marathon via Riegel's formula",
    },
    related: {
      ru: [
        "/fitness/beg-s-nulya",
        "/fitness/pulsovye-zony-kardio",
        "/fitness/zona-2-trenirovki",
      ],
      en: [
        "/fitness/running-for-beginners",
        "/fitness/heart-rate-training-zones",
        "/fitness/zone-2-training",
      ],
    },
  },
  {
    slug: "period-calculator",
    emoji: "🗓️",
    category: "womens-health",
    name: {
      ru: "Календарь месячных",
      en: "Period Calculator",
    },
    tagline: {
      ru: "Дата следующих месячных, текущий день цикла и ближайшие циклы по дате последней менструации",
      en: "Your next period date, current cycle day and upcoming cycles from your last period",
    },
    related: {
      ru: [
        "/womens-health/tsikl-i-trenirovki",
        "/womens-health/pms-chto-pomogaet",
        "/womens-health/spkya-priznaki-i-lechenie",
      ],
      en: [
        "/womens-health/menstrual-cycle-training",
        "/womens-health/pms-what-helps",
        "/womens-health/pcos-explained",
      ],
    },
  },
  {
    slug: "pregnancy-weight-gain-calculator",
    emoji: "🤰",
    category: "womens-health",
    name: {
      ru: "Калькулятор прибавки веса при беременности",
      en: "Pregnancy Weight Gain Calculator",
    },
    tagline: {
      ru: "Рекомендуемая прибавка веса за беременность по нормам IOM в зависимости от ИМТ до беременности, с темпом по неделям",
      en: "Recommended pregnancy weight gain by the IOM ranges based on your pre-pregnancy BMI, with a weekly pace",
    },
    related: {
      ru: [
        "/womens-health/zhelezo-u-zhenshchin",
        "/weight/imt-i-sostav-tela",
        "/nutrition/skolko-belka-v-den",
      ],
      en: [
        "/womens-health/iron-for-women",
        "/weight/bmi-and-body-composition",
        "/nutrition/how-much-protein-per-day",
      ],
    },
  },
  {
    slug: "heart-rate-zones-calculator",
    emoji: "💓",
    category: "fitness",
    name: {
      ru: "Калькулятор пульсовых зон",
      en: "Heart Rate Zones Calculator",
    },
    tagline: {
      ru: "Пять зон по резерву пульса (Карвонен) с поправкой на пульс покоя — и разбивка недельного объёма по ним",
      en: "Five zones from your heart rate reserve (Karvonen), adjusted for resting pulse — plus how to split the week",
    },
    related: {
      ru: ["/fitness/pulsovye-zony-kardio", "/fitness/zona-2-trenirovki", "/heart/puls-pokoya"],
      en: ["/fitness/heart-rate-training-zones", "/fitness/zone-2-training", "/heart/resting-heart-rate"],
    },
  },
  {
    slug: "zone-2-heart-rate-calculator",
    emoji: "🏃",
    category: "fitness",
    name: {
      ru: "Калькулятор зоны 2 пульса",
      en: "Zone 2 Heart Rate Calculator",
    },
    tagline: {
      ru: "Диапазон пульса зоны 2 (60–70%) по возрасту и пульсу покоя — Карвонен, согласован с калькулятором всех зон",
      en: "Your Zone 2 heart-rate range (60–70%) from age and resting pulse — Karvonen, consistent with the full-zones tool",
    },
    related: {
      ru: ["/fitness/zona-2-trenirovki", "/fitness/pulsovye-zony-kardio", "/fitness/beg-s-nulya"],
      en: ["/fitness/zone-2-training", "/fitness/heart-rate-training-zones", "/fitness/running-for-beginners"],
    },
  },
  {
    slug: "water-intake-calculator",
    emoji: "💧",
    category: "nutrition",
    name: {
      ru: "Калькулятор нормы воды",
      en: "Water Intake Calculator",
    },
    tagline: {
      ru: "Сколько пить с поправкой на вес, тренировку и жару — рядом с официальной нормой EFSA и честной мерой её точности",
      en: "How much to drink given your weight, training and the heat — next to the EFSA reference and how precise it really is",
    },
    related: {
      ru: [
        "/nutrition/skolko-vody-pit-v-den",
        "/nutrition/elektrolity-kogda-nuzhny",
        "/nutrition/sol-skolko-v-den",
      ],
      en: [
        "/nutrition/how-much-water-per-day",
        "/nutrition/electrolytes-when-you-need-them",
        "/nutrition/salt-how-much-per-day",
      ],
    },
  },
  {
    slug: "vitamin-d-calculator",
    emoji: "☀️",
    category: "supplements",
    name: {
      ru: "Калькулятор витамина D",
      en: "Vitamin D Calculator",
    },
    tagline: {
      ru: "Доза по массе тела и анализу 25(OH)D: профилактика, схема выхода из дефицита и прогноз уровня через три месяца",
      en: "A dose from your body mass and 25(OH)D result: prevention, a way out of deficiency, and where your level lands in three months",
    },
    related: {
      ru: [
        "/supplements/vitamin-d-normy-i-dozirovki",
        "/nutrition/kalciy-normy-i-istochniki",
        "/longevity/chekap-po-vozrastam",
      ],
      en: [
        "/supplements/vitamin-d-dosage",
        "/nutrition/calcium-daily-needs",
        "/longevity/health-checkups-by-age",
      ],
    },
  },
  {
    slug: "iu-converter",
    emoji: "🔢",
    category: "supplements",
    name: {
      ru: "Конвертер МЕ в мг и мкг: витамины A, D, E",
      en: "IU to mg Converter: Vitamins A, D and E",
    },
    tagline: {
      ru: "МЕ ↔ мкг ↔ мг для витаминов A, D и E: у каждого свой коэффициент и своя форма — пересчёт с этикетки, не доза",
      en: "IU ↔ mcg ↔ mg for vitamins A, D and E: each has its own factor and form — read your label, not a dosing tool",
    },
    related: {
      ru: [
        "/supplements/vitamin-d-normy-i-dozirovki",
        "/supplements/zhelezo-i-ferritin",
        "/longevity/chekap-po-vozrastam",
      ],
      en: [
        "/supplements/vitamin-d-dosage",
        "/supplements/omega-3-how-to-choose",
        "/longevity/health-checkups-by-age",
      ],
    },
  },
  {
    slug: "vitamin-d-unit-converter",
    emoji: "🔆",
    category: "supplements",
    name: {
      ru: "Конвертер единиц витамина D",
      en: "Vitamin D Unit Converter",
    },
    tagline: {
      ru: "Мкг ↔ МЕ ↔ мг в обе стороны: 1 мкг = 40 МЕ, с частыми дозами — пересчёт с этикетки, не доза",
      en: "mcg ↔ IU ↔ mg both ways: 1 mcg = 40 IU, with common doses — read your label, not a dosing tool",
    },
    related: {
      ru: [
        "/supplements/vitamin-d-normy-i-dozirovki",
        "/supplements/vitamin-d-detyam",
        "/longevity/chekap-po-vozrastam",
      ],
      en: [
        "/supplements/vitamin-d-dosage",
        "/nutrition/calcium-daily-needs",
        "/longevity/health-checkups-by-age",
      ],
    },
  },
  {
    slug: "ovulation-calculator",
    emoji: "🌸",
    category: "womens-health",
    name: {
      ru: "Калькулятор овуляции и цикла",
      en: "Ovulation & Cycle Calculator",
    },
    tagline: {
      ru: "Фертильное окно, дата овуляции и прогноз ближайших циклов — с честной шириной погрешности вместо одной уверенной даты",
      en: "Your fertile window, ovulation date and the cycles ahead — with the real margin of error instead of one confident date",
    },
    related: {
      ru: [
        "/womens-health/tsikl-i-trenirovki",
        "/womens-health/pms-chto-pomogaet",
        "/womens-health/spkya-priznaki-i-lechenie",
      ],
      en: [
        "/womens-health/menstrual-cycle-training",
        "/womens-health/pms-what-helps",
        "/womens-health/pcos-explained",
      ],
    },
  },
  {
    slug: "cold-flu-covid-checker",
    emoji: "🤒",
    category: "immunity",
    name: {
      ru: "Простуда, грипп или COVID: сравнение симптомов",
      en: "Cold, Flu or COVID: Symptom Comparison",
    },
    tagline: {
      ru: "На какой паттерн больше похоже — и почему грипп и COVID по симптомам не различить без теста. С отдельным блоком тревожных признаков",
      en: "Which pattern your symptoms fit — and why flu and COVID need a test to tell apart. With a separate list of warning signs",
    },
    related: {
      ru: [
        "/immunity/chastye-prostudy-u-vzroslyh",
        "/immunity/kak-ukrepit-immunitet",
        "/immunity/vitamin-c-i-prostuda",
      ],
      en: [
        "/immunity/frequent-colds-in-adults",
        "/immunity/how-to-boost-immunity",
        "/immunity/vitamin-c-and-colds",
      ],
    },
  },
  {
    slug: "cvd-risk-calculator",
    emoji: "❤️",
    category: "heart",
    name: {
      ru: "Калькулятор риска инфаркта и инсульта",
      en: "Heart Attack & Stroke Risk Calculator",
    },
    tagline: {
      ru: "10-летний риск ССЗ по SCORE2 (2021) с калибровкой под регион — для России это «очень высокий» риск по классификации ESC",
      en: "Your 10-year cardiovascular risk from SCORE2 (2021), calibrated to your region — the current European standard",
    },
    related: {
      ru: [
        "/heart/kak-snizit-serdechno-sosudistyy-risk",
        "/heart/holesterin-lpnp-lpvp",
        "/heart/arterialnoe-davlenie-normy",
      ],
      en: [
        "/heart/how-to-lower-cardiovascular-risk",
        "/heart/cholesterol-explained",
        "/heart/blood-pressure-explained",
      ],
    },
  },
  {
    slug: "findrisc-calculator",
    emoji: "🩺",
    category: "weight",
    name: {
      ru: "Тест на риск диабета (FINDRISC)",
      en: "Diabetes Risk Test (FINDRISC)",
    },
    tagline: {
      ru: "Валидированный опросник FINDRISC: 8 вопросов оценивают риск диабета 2 типа на 10 лет — без анализов, по образу жизни и семейной истории",
      en: "The validated FINDRISC questionnaire: 8 questions estimate your 10-year risk of type 2 diabetes — no blood test, from lifestyle and family history",
    },
    related: {
      ru: [
        "/weight/insulinorezistentnost",
        "/weight/vistseralnyy-zhir",
        "/heart/kak-snizit-serdechno-sosudistyy-risk",
      ],
      en: [
        "/weight/insulin-resistance",
        "/weight/visceral-fat",
        "/heart/how-to-lower-cardiovascular-risk",
      ],
    },
  },
  {
    slug: "homa-ir-calculator",
    emoji: "🧪",
    category: "weight",
    name: {
      ru: "Калькулятор HOMA-IR",
      en: "HOMA-IR Calculator",
    },
    tagline: {
      ru: "Индекс инсулинорезистентности по глюкозе и инсулину натощак: формула Matthews, единицы ммоль/л и мг/дл — пересчёт, не диагноз",
      en: "Insulin resistance index from fasting glucose and insulin: Matthews formula, mmol/L and mg/dL — a calculation, not a diagnosis",
    },
    related: {
      ru: [
        "/weight/insulinorezistentnost",
        "/weight/vistseralnyy-zhir",
        "/longevity/chekap-po-vozrastam",
      ],
      en: [
        "/weight/insulin-resistance",
        "/weight/visceral-fat",
        "/longevity/health-checkups-by-age",
      ],
    },
  },
  {
    slug: "fiber-calculator",
    emoji: "🌾",
    category: "gut",
    name: {
      ru: "Калькулятор клетчатки",
      en: "Fiber Intake Calculator",
    },
    tagline: {
      ru: "Норма клетчатки по полу, возрасту и калорийности — с разрывом до того, сколько её съедают на деле, и чем этот разрыв закрыть",
      en: "Your fiber target by sex, age and calories — plus the gap to what people actually eat and how to close it",
    },
    related: {
      ru: [
        "/nutrition/kletchatka-skolko-nuzhno",
        "/gut/mikrobiom-kishechnika",
        "/gut/zapor-chto-delat",
      ],
      en: [
        "/nutrition/fiber-how-much-you-need",
        "/gut/gut-microbiome-basics",
        "/gut/constipation-what-to-do",
      ],
    },
  },
  {
    slug: "protein-calculator",
    emoji: "🍗",
    category: "nutrition",
    name: {
      ru: "Калькулятор белка в день",
      en: "Daily Protein Calculator",
    },
    tagline: {
      ru: "Норма белка как диапазон г/кг под вашу активность и цель — с разбивкой по приёмам, а не одна цифра из ниоткуда",
      en: "Your protein target as a g/kg range for your activity and goal — split across meals, not one number from nowhere",
    },
    related: {
      ru: [
        "/nutrition/skolko-belka-v-den",
        "/weight/deficit-kaloriy-kak-schitat",
        "/fitness/skolko-raz-v-nedelyu-trenirovatsya",
      ],
      en: [
        "/nutrition/how-much-protein-per-day",
        "/weight/calorie-deficit-explained",
        "/fitness/training-frequency",
      ],
    },
  },
  {
    slug: "due-date-calculator",
    emoji: "🤰",
    category: "womens-health",
    name: {
      ru: "Калькулятор даты родов и срока беременности",
      en: "Due Date & Pregnancy Calculator",
    },
    tagline: {
      ru: "Дата родов по последней менструации (правило Негеле), срок в неделях на сегодня, триместр и ключевые сроки — с поправкой на длину цикла",
      en: "Your due date from the last period (Naegele's rule), how many weeks along you are today, trimester and key dates — adjusted for cycle length",
    },
    related: {
      ru: [
        "/womens-health/tsikl-i-trenirovki",
        "/womens-health/kontratseptsiya-metody",
        "/womens-health/zhelezo-u-zhenshchin",
      ],
      en: [
        "/womens-health/menstrual-cycle-training",
        "/womens-health/contraception-options",
        "/womens-health/iron-for-women",
      ],
    },
  },
  {
    slug: "blood-pressure-checker",
    emoji: "🩺",
    category: "heart",
    name: {
      ru: "Чекер артериального давления",
      en: "Blood Pressure Category Checker",
    },
    tagline: {
      ru: "В какую категорию попадает ваше давление по ESC/ESH — от оптимального до гипертонии, с поправкой на то, что один замер не диагноз",
      en: "Which ESC/ESH category your reading falls into — from optimal to hypertension, with the reminder that one reading is not a diagnosis",
    },
    related: {
      ru: [
        "/heart/arterialnoe-davlenie-normy",
        "/heart/insult-priznaki-i-profilaktika",
        "/heart/holesterin-lpnp-lpvp",
      ],
      en: [
        "/heart/blood-pressure-explained",
        "/heart/stroke-warning-signs",
        "/heart/cholesterol-explained",
      ],
    },
  },
  {
    slug: "blood-test-unit-converter",
    emoji: "🩸",
    category: "heart",
    name: {
      ru: "Конвертер единиц анализов крови",
      en: "Blood Test Unit Converter",
    },
    tagline: {
      ru: "Холестерин, глюкоза, триглицериды, HbA1c и другие — пересчёт ммоль/л ↔ мг/дл в обе стороны, с ориентиром нормы",
      en: "Cholesterol, glucose, triglycerides, HbA1c and more — mmol/L ↔ mg/dL both ways, with reference ranges",
    },
    related: {
      ru: [
        "/heart/holesterin-lpnp-lpvp",
        "/heart/triglitseridy-norma-i-kak-snizit",
        "/weight/insulinorezistentnost",
        "/longevity/chekap-po-vozrastam",
      ],
      en: [
        "/heart/cholesterol-explained",
        "/heart/triglycerides-explained",
        "/weight/insulin-resistance",
        "/longevity/health-checkups-by-age",
      ],
    },
  },
  {
    slug: "blood-sugar-converter",
    emoji: "🩸",
    category: "weight",
    name: {
      ru: "Конвертер сахара крови: ммоль/л в мг/дл",
      en: "Blood Sugar Converter: mmol/L to mg/dL",
    },
    tagline: {
      ru: "Глюкоза ммоль/л ↔ мг/дл, HbA1c % ↔ ммоль/моль и средняя глюкоза — с печатной таблицей в PDF и PNG",
      en: "Glucose mmol/L ↔ mg/dL, HbA1c % ↔ mmol/mol and average glucose — with a printable chart in PDF and PNG",
    },
    related: {
      ru: [
        "/weight/insulinorezistentnost",
        "/longevity/chekap-po-vozrastam",
        "/heart/holesterin-lpnp-lpvp",
      ],
      en: [
        "/weight/insulin-resistance",
        "/longevity/health-checkups-by-age",
        "/heart/cholesterol-explained",
      ],
    },
  },
  {
    slug: "sleep-calculator",
    emoji: "🌙",
    category: "sleep",
    name: {
      ru: "Калькулятор сна",
      en: "Sleep Calculator",
    },
    tagline: {
      ru: "Во сколько ложиться и вставать по циклам сна — с окном погрешности, которое обычно скрывают",
      en: "When to go to bed and wake up by sleep cycles — with the margin of error most calculators hide",
    },
    related: {
      ru: ["/sleep/fazy-i-tsikly-sna", "/sleep/skolko-nuzhno-spat", "/sleep/gigiena-sna"],
      en: [
        "/sleep/sleep-cycles-and-stages",
        "/sleep/how-much-sleep-do-you-need",
        "/sleep/sleep-hygiene-basics",
      ],
    },
  },
];

export const TOOL_SLUGS = TOOLS.map((t) => t.slug);

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}