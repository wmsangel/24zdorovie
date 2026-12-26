#!/usr/bin/env node
/**
 * Рилс из поста social/posts.js (format: "reel"): 1080×1920, 30 к/с, H.264 с тихой
 * дорожкой (так Instagram охотнее принимает). Без стока и музыки.
 *
 *   node scripts/reel.mjs protein ru              # → out/reels/protein-ru.mp4
 *   node scripts/reel.mjs protein en [файл.mp4]
 *
 * Настоящая анимация (правила владельца от 22.12.2026, rhythm/IG-RULES.md): каждый кадр
 * видео рисуется заново. Элементы выезжают по очереди с замедлением, схема (`viz` слайда)
 * движется по смыслу, фон неподвижен, зума нет. Перед сменой сцены старые элементы уходят
 * полностью, и только потом появляются новые: тексты двух сцен не накладываются.
 *
 * Интерфейс Instagram закрывает верх и низ рилса: содержимое держится между TOP и BOTTOM.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { once } from "node:events";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { POSTS } from "../posts.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = 1080, H = 1920, FPS = 30, PAD = 96, CW = W - PAD * 2;
const TOP = 250, BOTTOM = 1500;
const OUT_T = 0.35, BG_T = 0.25; // уход элементов и смена фона на пустой сцене
const HOLD = { cover: 3.4, text: 5.4, list: 6.4, cta: 4.6 };
const INK = "#1b1e26", MUTED = "#5d6470", BRAND = "#1fa268", ACCENT = "#2f8f5f", BAD = "#c0455a", PALE = "#e3f3ea";

const [id, L, outArg] = process.argv.slice(2);
const post = POSTS.find((x) => x.id === id);
if (!post || post.format !== "reel" || !["ru", "en"].includes(L)) {
  console.error("usage: reel.mjs <id поста с format reel> <ru|en> [файл.mp4]");
  process.exit(1);
}

const fonts = [["Bold", 700], ["SemiBold", 600]].map(([f, weight]) => (
  { name: "Plex", data: readFileSync(join(ROOT, "fonts", `IBMPlexSans-${f}.ttf`)), weight, style: "normal" }));

// ── движение ──
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => 1 - (1 - clamp(x)) ** 4;
const easeIn = (x) => clamp(x) ** 2;
const at = (t, t0, d) => ease((t - t0) / d);

// ── кирпичики SVG ──
let uid = 0;
/** Текст в кривых: { w, h, svg }. Высоту считает satori. */
async function text(s, size, color, { weight = 700, width = CW, lh = 1.15, ls = "0" } = {}) {
  const svg = await satori({ type: "div", props: { style: { display: "flex", fontFamily: "Plex", fontWeight: weight, fontSize: size, lineHeight: lh, letterSpacing: ls, color, maxWidth: width }, children: s } }, { width, fonts });
  const h = Number(svg.match(/height="([\d.]+)"/)[1]);
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replaceAll("satori_", `s${uid++}_`);
  return { w: width, h, svg: inner };
}
/** Ширина строки в одну линию — чтобы ставить подписи по центру. */
async function line(s, size, color, weight = 700) {
  const t = await text(s, size, color, { weight, width: 2000 });
  const probe = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="${t.h}">${t.svg}</svg>`).getBBox();
  return { ...t, w: probe.x + probe.width };
}
const g = (x, y, svg, o = 1) => (o <= 0 ? "" : `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})" opacity="${clamp(o).toFixed(3)}">${svg}</g>`);
const rect = (x, y, w, h, r, fill, extra = "") => `<rect x="${x}" y="${y}" width="${Math.max(0, w).toFixed(2)}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const LOGO = readFileSync(join(ROOT, "assets/logo.svg"), "utf8").replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const logo = (size, onGreen) => `<g transform="scale(${size / 64})">${onGreen ? LOGO.replace('fill="#1fa268"', 'fill="#ffffff" fill-opacity="0.16"') : LOGO}</g>`;
const mark = (ok) => `<rect width="64" height="64" rx="18" fill="${ok ? BRAND : BAD}"/><path d="${ok ? "M17 33 l9 10 l21 -23" : "M22 22 L42 42 M42 22 L22 42"}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Кардиограмма: рисуется слева направо. */
function ecg(color) {
  const pts = [[0, 0], [250, 0], [290, -34], [330, 0], [390, 0], [420, 40], [470, -190], [525, 120], [560, 0], [640, 0], [690, -52], [740, 0], [CW, 0]];
  const len = pts.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
  const d = "M" + pts.map((q) => q.join(" ")).join(" L");
  return (t) => {
    const k = clamp((t - 0.5) / 1.7), e = k * k * (3 - 2 * k);
    return e <= 0 ? "" : `<path d="${d}" transform="translate(0 190)" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${(e * len).toFixed(1)} ${(len + 50).toFixed(1)}"/>`;
  };
}

// ── схемы: { h, draw(t) }, t — секунды от старта схемы ──
const num = (n) => (L === "ru" ? String(n).replace(".", ",") : String(n));
const VIZ = {
  async scale(v) {
    const X = (n) => ((n - v.from) / (v.to - v.from)) * CW;
    const [a, b] = v.zone, xa = X(a), xb = X(b);
    const big = await line(`${num(a)}–${num(b)}`, 104, BRAND), unit = await line(v.unit[L], 38, MUTED, 600);
    const ends = await Promise.all([line(num(v.from), 40, INK), line(num(v.to), 40, INK), line(v.low[L], 30, MUTED, 600), line(v.high[L], 30, MUTED, 600)]);
    const mid = (xa + xb) / 2;
    return { h: 400, draw: (t) => {
      const track = at(t, 0, 0.7), fill = at(t, 0.6, 1.1), lab = at(t, 1.3, 0.6), e = at(t, 0.4, 0.6);
      return rect(0, 230, CW * track, 44, 22, PALE)
        + (fill > 0 ? rect(xa, 230, (xb - xa) * fill, 44, 12, BRAND) : "")
        + g(mid - big.w / 2, 20 + 40 * (1 - lab), big.svg, lab) + g(mid - unit.w / 2, 145 + 40 * (1 - lab), unit.svg, lab)
        + g(0, 296, ends[0].svg, e) + g(CW - ends[1].w, 296, ends[1].svg, e)
        + g(0, 350, ends[2].svg, e) + g(CW - ends[3].w, 350, ends[3].svg, e);
    } };
  },
  async meals(v) {
    const cell = CW / v.max, R = 68, lab = await line(v.label[L], 44, INK);
    return { h: 330, draw: (t) => {
      let s = "";
      for (let i = 0; i < v.max; i += 1) {
        const k = at(t, i * 0.3, 0.6), sure = i < v.min, cx = cell * (i + 0.5);
        const pie = at(t, 0.35 + i * 0.3, 0.8); // порция белка на тарелке: сектор раскрывается
        const ang = pie * Math.PI * 2 / 3, x = 44 * Math.sin(ang), y = -44 * Math.cos(ang);
        s += g(cx, 110 + 60 * (1 - k), `<circle r="${R}" fill="${sure ? PALE : "#ffffff"}" stroke="${BRAND}" stroke-width="6" ${sure ? "" : 'stroke-dasharray="14 12"'}/>`
          + (pie > 0.01 ? `<path d="M0 0 L0 -44 A44 44 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Z" fill="${BRAND}" opacity="${sure ? 1 : 0.45}"/>` : ""), k);
      }
      const e = at(t, 1.7, 0.6);
      return s + g((CW - lab.w) / 2, 240 + 40 * (1 - e), lab.svg, e);
    } };
  },
  async bars(v) {
    const rows = await Promise.all(v.items.map(async (it) => ({ n: it.n, name: await line(it.text[L], 36, INK, 600), val: await line(`${it.n}${v.unit[L] === "%" ? "" : " "}${v.unit[L]}`, 40, ACCENT) })));
    const note = await line(v.note[L], 28, MUTED, 600), ROW = 118, full = CW - 130;
    return { h: ROW * rows.length + 60, draw: (t) => rows.map((r, i) => {
      const e = at(t, i * 0.28, 0.6), b = at(t, 0.2 + i * 0.28, 1), w = (r.n / v.max) * full;
      return g(-60 * (1 - e), i * ROW, r.name.svg + rect(0, 56, w * b, 34, 10, BRAND), e)
        + g(w * b + 22, i * ROW + 50, r.val.svg, at(t, 0.7 + i * 0.28, 0.5));
    }).join("") + g(0, ROW * rows.length + 14, note.svg, at(t, 1.7, 0.6)) };
  },
  async example(v) {
    let a, b, bw, x2, size = 64;
    do { // подбираем кегль, чтобы строка поместилась по ширине
      size -= 4;
      a = await line(v.a[L], size, "#ffffff"); b = await line(v.b[L], size, BRAND);
      bw = b.w + 80; x2 = a.w + 170;
    } while (x2 + bw > CW && size > 36);
    if (x2 + bw > CW) throw new Error(`${id} ${L}: пример не помещается по ширине`);
    return { h: 130, draw: (t) => {
      const e = at(t, 0, 0.6), ar = at(t, 0.4, 0.6), f = at(t, 0.8, 0.7);
      return g(-50 * (1 - e), (130 - a.h) / 2, a.svg, e)
        + (ar > 0 ? `<path d="M${a.w + 34} 65 h${(90 * ar).toFixed(1)} m-22 -22 l22 22 l-22 22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${ar.toFixed(3)}"/>` : "")
        + g(x2 + 60 * (1 - f), 0, rect(0, 0, bw, 130, 30, "#ffffff") + g(40, (130 - b.h) / 2, b.svg), f);
    } };
  },
};

// ── сцены: элементы { x, y, h, t0, draw(t) | svg, dx, dy, solid } ──
const headSize = (sizes, s) => (s.length <= 30 ? sizes[0] : s.length <= 52 ? sizes[1] : sizes[2]);
async function scene(s) {
  const els = [], add = (e) => els.push({ x: PAD, dx: 0, dy: 70, ...e });
  let bg = "white";
  if (s.type === "cover") {
    const dark = s.theme === "green"; bg = dark ? "green" : "tint";
    const k = await text(s.kicker[L].toUpperCase(), 32, dark ? "#d8f3e4" : ACCENT, { ls: "0.16em" });
    const h = await text(s.title[L], headSize([104, 88, 72], s.title[L]), dark ? "#ffffff" : INK, { lh: 1.12 });
    const b = await text(s.sub[L], 44, dark ? "#e9f7ef" : MUTED, { weight: 600, lh: 1.3 });
    let y = 480;
    add({ y, h: k.h, svg: k.svg, t0: 0.15 }); y += k.h + 34;
    // заголовок непрозрачен с первого кадра: первый кадр — обложка рилса и суть в первую секунду
    add({ y, h: h.h, svg: h.svg, t0: 0, solid: true }); y += h.h + 28;
    add({ y, h: b.h, svg: b.svg, t0: 0.4 }); y += b.h + 60;
    add({ y, h: 320, draw: ecg(dark ? "#ffffff" : BRAND), t0: 0, dy: 0, solid: true });
  } else if (s.type === "text") {
    const n = await line(String(s.n), 54, "#ffffff");
    const h = await text(s.title[L], headSize([60, 52, 46], s.title[L]), INK, { width: CW - 138 });
    const b = await text(s.body[L].replace(/(\d) (?=[гg] )/g, "$1\u00a0"), 44, MUTED, { weight: 600, lh: 1.42 });
    const viz = s.viz ? await VIZ[s.viz.type](s.viz) : null;
    const headH = Math.max(104, h.h), total = headH + 40 + b.h + (viz ? 80 + viz.h : 0);
    let y = TOP + Math.max(60, (BOTTOM - TOP - total) / 2);
    add({ y: y + (headH - 104) / 2, h: 104, svg: rect(0, 0, 104, 104, 28, BRAND) + g((104 - n.w) / 2, (104 - n.h) / 2, n.svg), t0: 0, dx: -80, dy: 0 });
    add({ x: PAD + 138, y: y + (headH - h.h) / 2, h: h.h, svg: h.svg, t0: 0.15, dx: 80, dy: 0 }); y += headH + 40;
    add({ y, h: b.h, svg: b.svg, t0: 0.4 }); y += b.h + 80;
    if (viz) add({ y, h: viz.h, draw: viz.draw, t0: 0.9, dy: 0, solid: true });
  } else if (s.type === "list") {
    const h = await text(s.title[L], 60, INK);
    const items = await Promise.all(s.items.map(async (it) => ({ ok: it.ok, t: await text(it.text[L], 44, INK, { weight: 600, width: CW - 96, lh: 1.25 }) })));
    const total = h.h + 50 + items.reduce((a, i) => a + Math.max(64, i.t.h) + 40, 0);
    let y = TOP + Math.max(40, (BOTTOM - TOP - total) / 2);
    add({ y, h: h.h, svg: h.svg, t0: 0 }); y += h.h + 50;
    items.forEach((it, i) => {
      const rh = Math.max(64, it.t.h), t0 = 0.4 + i * 0.45;
      add({ y, h: rh, svg: g(96, (rh - it.t.h) / 2, it.t.svg), t0, dx: 80, dy: 0 });
      add({ y: y + (rh - 64) / 2, h: 64, svg: mark(it.ok), t0: t0 + 0.2, dx: -60, dy: 0 });
      y += rh + 40;
    });
  } else if (s.type === "cta") {
    bg = "green";
    const h = await text(s.title[L], headSize([92, 76, 62], s.title[L]), "#ffffff", { lh: 1.12 });
    const b = await text(s.sub[L], 44, "#e9f7ef", { weight: 600, lh: 1.4 });
    const pl = await line(s.pill[L], 48, BRAND);
    const viz = s.viz ? await VIZ[s.viz.type](s.viz) : null;
    const total = 150 + 60 + h.h + 30 + b.h + (viz ? 70 + viz.h : 0) + 80 + 116;
    let y = TOP + (BOTTOM - TOP - total) / 2;
    add({ y, h: 150, svg: logo(150, true), t0: 0 }); y += 210;
    add({ y, h: h.h, svg: h.svg, t0: 0.15 }); y += h.h + 30;
    add({ y, h: b.h, svg: b.svg, t0: 0.35 }); y += b.h + 70;
    if (viz) { add({ y, h: viz.h, draw: viz.draw, t0: 0.7, dy: 0, solid: true }); y += viz.h + 80; }
    add({ y, h: 116, svg: rect(0, 0, pl.w + 112, 116, 58, "#ffffff") + g(56, (116 - pl.h) / 2, pl.svg), t0: viz ? 1.7 : 0.7 });
  } else throw new Error(`reel.mjs не умеет слайд «${s.type}»`);
  const over = els.find((e) => e.y < TOP || e.y + e.h > BOTTOM + 60);
  if (over) throw new Error(`${id} ${L}, слайд ${s.type} ${s.n ?? ""}: содержимое вылезает из безопасной зоны (${Math.round(over.y)}…${Math.round(over.y + over.h)})`);
  return { bg, els, hold: HOLD[s.type] };
}

const DEFS = `<defs><linearGradient id="green" x1="0.3" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="#22a96c"/><stop offset="0.48" stop-color="#1fa268"/><stop offset="1" stop-color="#178a57"/></linearGradient>
<linearGradient id="tint" x1="0.8" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#e3f5eb"/><stop offset="0.55" stop-color="#f2faf5"/><stop offset="1" stop-color="#e6f6ed"/></linearGradient></defs>`;
const fillBg = (b, o = 1) => `<rect width="${W}" height="${H}" fill="${b === "white" ? "#ffffff" : `url(#${b})`}" opacity="${o.toFixed(3)}"/>`;

const scenes = [];
for (const s of post.slides) scenes.push(await scene(s));
// вордмарк стоит на месте весь ролик и только меняет цвет вместе с фоном
const wm = async (c1, c2) => { const a = await line("24", 44, c1), b = await line("zdorovie", 44, c2); return g(PAD, 170, a.svg + g(a.w + 1, 0, b.svg)); };
const WM = { light: await wm(BRAND, INK), green: await wm("#ffffff", "#e9f7ef") };

function frame(i, t) {
  const sc = scenes[i], last = i === scenes.length - 1, leave = sc.hold - OUT_T;
  const back = i ? scenes[i - 1].bg : sc.bg, bgK = i ? clamp(t / BG_T) : 1, tt = i ? t - BG_T : t;
  let s = DEFS + fillBg(back) + (bgK > 0 ? fillBg(sc.bg, bgK) : "");
  const green = (sc.bg === "green" ? bgK : 0) + (back === "green" ? 1 - bgK : 0);
  s += g(0, 0, WM.light, 1 - green) + g(0, 0, WM.green, green);
  sc.els.forEach((e, n) => {
    const k = at(tt, e.t0, 0.65), out = last ? 0 : easeIn((t - leave - Math.min(n, 5) * 0.02) / (OUT_T - 0.1));
    if (tt < e.t0 && !(e.solid && e.svg)) return;
    s += g(e.x + e.dx * (1 - k), e.y + e.dy * (1 - k) - 90 * out, e.draw ? e.draw(tt - e.t0) : e.svg, (e.solid ? 1 : k) * (1 - out));
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${s}</svg>`;
}

const out = outArg ?? join(ROOT, "out", "reels", `${id}-${L}.mp4`);
mkdirSync(dirname(out), { recursive: true });
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-",
  "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100", "-shortest", "-map", "0:v", "-map", "1:a",
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "high", "-crf", "18", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", out],
  { stdio: ["pipe", "inherit", "inherit"] });
const done = once(ff, "close");
let frames = 0;
for (const [i, sc] of scenes.entries()) {
  const n = Math.round(sc.hold * FPS);
  for (let k = 0; k < n; k += 1, frames += 1) {
    const px = new Resvg(frame(i, k / FPS), { font: { loadSystemFonts: false } }).render().pixels;
    if (!ff.stdin.write(px)) await once(ff.stdin, "drain");
  }
}
ff.stdin.end();
const [code] = await done;
if (code !== 0) { console.error(`ffmpeg: код ${code}`); process.exit(1); }
console.log(`${id} ${L}: ${(frames / FPS).toFixed(1)} с → ${out}`);
