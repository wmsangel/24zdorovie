/**
 * Печатная таблица «Сахар крови: пересчёт единиц» → PDF (2 страницы) и PNG.
 *
 * Страница 1: глюкоза ммоль/л → мг/дл и мг/дл → ммоль/л.
 * Страница 2: HbA1c % ↔ ммоль/моль и средняя глюкоза eAG.
 * Формулы те же, что в src/lib/blood-sugar.ts (глюкоза × 18,02; IFCC↔NGSP:
 * % = ммоль/моль ÷ 10,929 + 2,15; ADAG: eAG = 28,7 × A1c − 46,7), покрыты
 * тестом tests/lib/blood-sugar.test.ts; здесь только отрисовка, оценок «норма/не норма» нет.
 *
 * Файлы: public/downloads/blood-sugar-chart-{ru,en}.pdf и
 * blood-sugar-chart-{ru,en}-{glucose,a1c}.png. Запуск: из npm run build.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";

const SITE = "24zdorovie.com";
const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";
const W = 1240, H = 1754, M = 70;
const PAGE_PT = { w: 595.28, h: 841.89 };
const PAPER = "#fbfaf6", INK = "#14201a", MUTED = "#4d5c54", FAINT = "#8a9790";
const BRANDC = "#1fa268", STRONG = "#17784d", ROW = "#eef3ec", LINE = "#e7e2d6";

const F = 18.02;
const r1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
const r0 = (n) => String(Math.round(n));
const dec = (s, loc) => (loc === "ru" ? s.replace(".", ",") : s);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const T = {
  ru: {
    title: "Сахар крови: таблица пересчёта единиц",
    pdfTitle: "Сахар крови — таблица пересчёта единиц",
    sub: "Глюкоза ммоль/л ↔ мг/дл и HbA1c % ↔ ммоль/моль со средней глюкозой",
    gA: "Глюкоза: ммоль/л → мг/дл", gB: "Глюкоза: мг/дл → ммоль/л",
    gHead1: ["ммоль/л", "мг/дл"], gHead2: ["мг/дл", "ммоль/л"],
    formula: "мг/дл = ммоль/л × 18,02;  ммоль/л = мг/дл ÷ 18,02",
    aTitle: "HbA1c и средняя глюкоза (eAG)",
    aHead: ["HbA1c, %", "ммоль/моль", "eAG, мг/дл", "eAG, ммоль/л"],
    aFormula: "ммоль/моль = (% − 2,15) × 10,929;  eAG (мг/дл) = 28,7 × % − 46,7",
    src: "Источники: PubChem CID 5793 (молярная масса глюкозы 180,16 г/моль); NGSP, уравнение IFCC–NGSP; Nathan DM и др., Diabetes Care 2008 (ADAG).",
    disc: "Это пересчёт единиц, а не оценка результата: границы нормы зависят от лаборатории и возраста — сверяйтесь с бланком и врачом.",
    foot: `${SITE}/ru/tools/blood-sugar-converter/`,
  },
  en: {
    title: "Blood sugar conversion chart",
    pdfTitle: "Blood sugar conversion chart",
    sub: "Glucose mmol/L ↔ mg/dL and HbA1c % ↔ mmol/mol with average glucose",
    gA: "Glucose: mmol/L → mg/dL", gB: "Glucose: mg/dL → mmol/L",
    gHead1: ["mmol/L", "mg/dL"], gHead2: ["mg/dL", "mmol/L"],
    formula: "mg/dL = mmol/L × 18.02;  mmol/L = mg/dL ÷ 18.02",
    aTitle: "HbA1c and estimated average glucose (eAG)",
    aHead: ["HbA1c, %", "mmol/mol", "eAG, mg/dL", "eAG, mmol/L"],
    aFormula: "mmol/mol = (% − 2.15) × 10.929;  eAG (mg/dL) = 28.7 × % − 46.7",
    src: "Sources: PubChem CID 5793 (glucose molar mass 180.16 g/mol); NGSP IFCC–NGSP master equation; Nathan DM et al., Diabetes Care 2008 (ADAG).",
    disc: "This converts units; it does not interpret a result. Reference ranges vary by lab and age — compare with your lab report and ask your clinician.",
    foot: `${SITE}/en/tools/blood-sugar-converter/`,
  },
};

const brand = (x, y) => `<circle cx="${x + 22}" cy="${y}" r="22" fill="${BRANDC}"/>
  <text x="${x + 22}" y="${y + 9}" text-anchor="middle" font-family="${FONT}" font-size="26" font-weight="800" fill="#fff">24</text>
  <text x="${x + 58}" y="${y + 10}" font-family="${FONT}" font-size="30" font-weight="800" fill="${INK}">zdorovie</text>`;

function table(x, y, w, heads, rows, rowH = 44) {
  const cw = w / heads.length;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${rowH}" rx="10" fill="${STRONG}"/>`;
  heads.forEach((h, i) => {
    s += `<text x="${x + cw * i + cw / 2}" y="${y + rowH * 0.68}" text-anchor="middle" font-family="${FONT}" font-size="22" font-weight="700" fill="#fff">${esc(h)}</text>`;
  });
  rows.forEach((r, ri) => {
    const ry = y + rowH * (ri + 1);
    if (ri % 2 === 0) s += `<rect x="${x}" y="${ry}" width="${w}" height="${rowH}" fill="${ROW}"/>`;
    r.forEach((v, i) => {
      s += `<text x="${x + cw * i + cw / 2}" y="${ry + rowH * 0.68}" text-anchor="middle" font-family="${FONT}" font-size="24" ${i === 0 ? 'font-weight="700"' : ""} fill="${INK}">${esc(v)}</text>`;
    });
  });
  return s;
}

const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${PAPER}"/><rect x="0" y="0" width="${W}" height="10" fill="${BRANDC}"/>${inner}</svg>`;

function footer(t) {
  return `<line x1="${M}" y1="${H - 78}" x2="${W - M}" y2="${H - 78}" stroke="${LINE}" stroke-width="1.5"/>
  <text x="${M}" y="${H - 44}" font-family="${FONT}" font-size="20" fill="${FAINT}">${esc(t.foot)}</text>`;
}

function wrapLines(text, n) {
  const out = []; let line = "";
  for (const w of text.split(" ")) {
    if ((line + " " + w).trim().length > n && line) { out.push(line); line = w; } else line = (line + " " + w).trim();
  }
  if (line) out.push(line);
  return out;
}

function note(t, y) {
  let s = "";
  [...wrapLines(t.src, 100), ...wrapLines(t.disc, 100)].forEach((l, i) => {
    s += `<text x="${M}" y="${y + i * 28}" font-family="${FONT}" font-size="19" fill="${i < wrapLines(t.src, 100).length ? MUTED : FAINT}">${esc(l)}</text>`;
  });
  return s;
}

function glucosePage(t, loc) {
  const a = Array.from({ length: 25 }, (_, i) => 3 + i * 0.5).map((m) => [dec(r1(m), loc), r0(m * F)]);
  const b = Array.from({ length: 25 }, (_, i) => 60 + i * 10).map((g) => [r0(g), dec(r1(g / F), loc)]);
  const colW = (W - 2 * M - 60) / 2;
  let s = `${brand(M, 70)}
  <text x="${M}" y="190" font-family="${FONT}" font-size="48" font-weight="800" fill="${INK}">${esc(t.title)}</text>
  <text x="${M}" y="240" font-family="${FONT}" font-size="24" fill="${MUTED}">${esc(t.sub)}</text>
  <text x="${M}" y="300" font-family="${FONT}" font-size="26" font-weight="700" fill="${STRONG}">${esc(t.gA)}</text>
  <text x="${M + colW + 60}" y="300" font-family="${FONT}" font-size="26" font-weight="700" fill="${STRONG}">${esc(t.gB)}</text>`;
  s += table(M, 320, colW, t.gHead1, a) + table(M + colW + 60, 320, colW, t.gHead2, b);
  s += `<text x="${M}" y="${320 + 44 * 26 + 50}" font-family="${FONT}" font-size="22" font-weight="700" fill="${INK}">${esc(t.formula)}</text>`;
  s += note(t, 320 + 44 * 26 + 100) + footer(t);
  return frame(s);
}

function a1cPage(t, loc) {
  const rows = Array.from({ length: 21 }, (_, i) => 4 + i * 0.5).map((p) => {
    const eag = 28.7 * p - 46.7;
    return [dec(r1(p), loc), r0((p - 2.15) * 10.929), r0(eag), dec(r1(eag / F), loc)];
  });
  let s = `${brand(M, 70)}
  <text x="${M}" y="190" font-family="${FONT}" font-size="48" font-weight="800" fill="${INK}">${esc(t.aTitle)}</text>`;
  s += table(M, 250, W - 2 * M, t.aHead, rows, 48);
  s += `<text x="${M}" y="${250 + 48 * 22 + 56}" font-family="${FONT}" font-size="22" font-weight="700" fill="${INK}">${esc(t.aFormula)}</text>`;
  s += note(t, 250 + 48 * 22 + 106) + footer(t);
  return frame(s);
}

async function main() {
  const outDir = path.join(process.cwd(), "public", "downloads");
  await mkdir(outDir, { recursive: true });
  for (const loc of ["ru", "en"]) {
    const t = T[loc];
    const pages = { glucose: glucosePage(t, loc), a1c: a1cPage(t, loc) };
    const pdf = await PDFDocument.create();
    for (const [name, svg] of Object.entries(pages)) {
      const png = await sharp(Buffer.from(svg)).png().toBuffer();
      await writeFile(path.join(outDir, `blood-sugar-chart-${loc}-${name}.png`), png);
      const img = await pdf.embedPng(png);
      pdf.addPage([PAGE_PT.w, PAGE_PT.h]).drawImage(img, { x: 0, y: 0, width: PAGE_PT.w, height: PAGE_PT.h });
    }
    pdf.setTitle(t.pdfTitle);
    pdf.setAuthor("24zdorovie");
    const bytes = await pdf.save();
    await writeFile(path.join(outDir, `blood-sugar-chart-${loc}.pdf`), bytes);
    console.log(`  blood-sugar-chart: ${loc} pdf ${(bytes.length / 1024).toFixed(0)} KB`);
  }
}

main().catch((e) => { console.error("gen-blood-sugar-chart failed:", e); process.exit(1); });
