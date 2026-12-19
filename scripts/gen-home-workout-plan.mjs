/**
 * Печатный план «Домашняя тренировка без инвентаря» → PDF (1 страница A4) и PNG.
 *
 * Цифры и упражнения — один в один из таблицы статьи
 * content/en/fitness/home-workout-no-equipment.mdx (источники там же в frontmatter:
 * Schoenfeld 2017, ACSM 2009, WHO 2020). Здесь только отрисовка, без новых утверждений.
 *
 * Файлы: public/downloads/home-workout-plan-en.pdf и home-workout-plan-en.png.
 * Запуск: из npm run build.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";

const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";
const W = 1240, H = 1754, M = 70;
const PAPER = "#fbfaf6", INK = "#14201a", MUTED = "#4d5c54", FAINT = "#8a9790";
const BRANDC = "#1fa268", STRONG = "#17784d", ROW = "#eef3ec";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const ROWS = [
  ["Squats", "4", "12–20", "75 sec"],
  ["Push-ups", "4", "6–15", "90 sec"],
  ["Reverse lunges", "3", "10–12 per leg", "75 sec"],
  ["Glute bridge", "3", "15–20", "60 sec"],
  ["Bent-over row, household load", "3", "12–15 per arm", "60 sec"],
  ["Plank", "3", "30–60 sec", "45 sec"],
  ["Single-leg bridge or side-lying hip abduction", "2", "12–15 per side", "45 sec"],
];
const WEEK = [["Mon", "Full plan"], ["Tue", "Walk or easy cardio"], ["Wed", "Full plan"], ["Thu", "Rest or mobility"], ["Fri", "Full plan"], ["Sat", "Optional cardio"], ["Sun", "Rest"]];
const TEXT = (x, y, size, weight, fill, s, anchor = "start") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(s)}</text>`;

function svg() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${PAPER}"/>`;
  s += `<circle cx="${M + 22}" cy="${M + 10}" r="22" fill="${BRANDC}"/>` + TEXT(M + 22, M + 19, 26, 800, "#fff", "24", "middle") + TEXT(M + 58, M + 20, 30, 800, INK, "zdorovie");
  s += TEXT(M, 190, 52, 800, INK, "Home workout, no equipment");
  s += TEXT(M, 240, 26, 400, MUTED, "30 minutes, full body, 3 alternating days a week");

  // таблица плана
  const x = M, w = W - 2 * M, rowH = 62, cols = [0.46, 0.12, 0.24, 0.18];
  let y = 290;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${rowH}" rx="12" fill="${STRONG}"/>`;
  let cx = x;
  ["Exercise", "Sets", "Reps", "Rest"].forEach((h, i) => { s += TEXT(cx + 18, y + 40, 24, 700, "#fff", h); cx += w * cols[i]; });
  ROWS.forEach((r, ri) => {
    const ry = y + rowH * (ri + 1);
    if (ri % 2 === 0) s += `<rect x="${x}" y="${ry}" width="${w}" height="${rowH}" fill="${ROW}"/>`;
    let c2 = x;
    r.forEach((v, i) => { s += TEXT(c2 + 18, ry + 40, i === 0 ? 22 : 24, i === 0 ? 700 : 400, INK, v); c2 += w * cols[i]; });
  });
  y += rowH * (ROWS.length + 1) + 50;

  s += TEXT(M, y, 24, 700, STRONG, "Warm-up, 5 minutes");
  s += TEXT(M, y + 38, 22, 400, INK, "Shoulder and hip circles, twenty half-depth squats, ten wall push-ups, a couple of minutes marching on the spot.");
  y += 110;

  s += TEXT(M, y, 24, 700, STRONG, "Progress when the first set reaches 12–15 clean reps with 2+ in reserve");
  s += TEXT(M, y + 38, 22, 400, INK, "Move to the harder variation (push-ups: wall, table, sofa, floor, feet elevated) and accept fewer reps: that is progress.");
  s += TEXT(M, y + 72, 22, 400, INK, "Other levers: slower tempo, 2–3 s pauses, deeper range, and last of all shorter rest.");
  s += TEXT(M, y + 106, 22, 400, INK, "Finish the last sets with 0–2 reps in reserve.");
  y += 180;

  s += TEXT(M, y, 24, 700, STRONG, "A week that fits");
  const cw = (W - 2 * M) / 7;
  WEEK.forEach(([d, t], i) => {
    const bx = M + cw * i;
    s += `<rect x="${bx + 4}" y="${y + 20}" width="${cw - 8}" height="110" rx="12" fill="${t === "Full plan" ? BRANDC : ROW}"/>`;
    s += TEXT(bx + cw / 2, y + 58, 24, 800, t === "Full plan" ? "#fff" : INK, d, "middle");
    const words = t.split(" ");
    const lines = words.length > 2 ? [words.slice(0, 2).join(" "), words.slice(2).join(" ")] : [t];
    lines.forEach((l, li) => { s += TEXT(bx + cw / 2, y + 92 + li * 24, 19, 400, t === "Full plan" ? "#fff" : MUTED, l, "middle"); });
  });
  y += 200;

  s += TEXT(M, y, 22, 400, INK, "Two strength sessions a week meet the WHO minimum; three leave a day of recovery between sessions.");
  y += 70;
  s += TEXT(M, y, 21, 700, "#9a3b2e", "Stop the set for pain inside a joint. With heart disease, high blood pressure,");
  s += TEXT(M, y + 30, 21, 700, "#9a3b2e", "pregnancy or past injuries, ask your doctor first.");
  y += 90;
  s += TEXT(M, y, 19, 400, MUTED, "Sources: Schoenfeld et al., J Strength Cond Res 2017 (low vs high load); ACSM position stand, Med Sci Sports Exerc 2009;");
  s += TEXT(M, y + 28, 19, 400, MUTED, "WHO guidelines on physical activity and sedentary behaviour, 2020. Full article with technique and ladders on the site.");
  s += TEXT(M, H - 44, 20, 400, FAINT, "24zdorovie.com/en/fitness/home-workout-no-equipment/");
  return s + "</svg>";
}

async function main() {
  const outDir = path.join(process.cwd(), "public", "downloads");
  await mkdir(outDir, { recursive: true });
  const png = await sharp(Buffer.from(svg())).png().toBuffer();
  await writeFile(path.join(outDir, "home-workout-plan-en.png"), png);
  const pdf = await PDFDocument.create();
  const img = await pdf.embedPng(png);
  pdf.addPage([595.28, 841.89]).drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
  pdf.setTitle("Home workout, no equipment: 30-minute plan");
  pdf.setAuthor("24zdorovie");
  const bytes = await pdf.save();
  await writeFile(path.join(outDir, "home-workout-plan-en.pdf"), bytes);
  console.log(`  home-workout-plan: pdf ${(bytes.length / 1024).toFixed(0)} KB, png ${(png.length / 1024).toFixed(0)} KB`);
}
main().catch((e) => { console.error("gen-home-workout-plan failed:", e); process.exit(1); });
