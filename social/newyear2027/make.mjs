#!/usr/bin/env node
/**
 * Новогоднее поздравление 2027: «ёлка из привычек». Пост 1080×1350 и рилс 1080×1920, RU и EN.
 *
 *   lockf -k /tmp/izn-render.lock node newyear2027/make.mjs          # из папки social/
 *
 * Кадр рисуется заново каждый раз: цифры падают, ёлка собирается по ярусам, гирлянда
 * протягивается, шары прилетают по очереди, идёт снег. Фон неподвижен, зума нет.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { once } from "node:events";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = join(DIR, "..");
const W = 1080, FPS = 30, SECONDS = 11;

const T = {
  ru: { hi: "С Новым годом!", wish: "Пусть всё это будет в 2027-м", items: ["сон", "прогулки", "вода", "мандарины", "близкие"] },
  en: { hi: "Happy New Year!", wish: "May 2027 have all of these", items: ["sleep", "walks", "water", "tangerines", "loved ones"] },
};

const fonts = [["Bold", 700], ["SemiBold", 600]].map(([f, weight]) => (
  { name: "Plex", data: readFileSync(join(ROOT, "fonts", `IBMPlexSans-${f}.ttf`)), weight, style: "normal" }));

const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => 1 - (1 - clamp(x)) ** 4;
const back = (x) => { const k = clamp(x) - 1; return 1 + 2.4 * k ** 3 + 1.4 * k ** 2; };

let uid = 0;
/** Строка в кривых с измеренной шириной. */
async function line(s, size, color, weight = 700) {
  const svg = await satori({ type: "div", props: { style: { display: "flex", fontFamily: "Plex", fontWeight: weight, fontSize: size, lineHeight: 1.15, color }, children: s } }, { width: 2000, fonts });
  const h = Number(svg.match(/height="([\d.]+)"/)[1]);
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replaceAll("satori_", `s${uid++}_`);
  const b = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="${h}">${inner}</svg>`).getBBox();
  return { w: b.x + b.width, h, svg: inner };
}
const g = (x, y, svg, o = 1) => (o <= 0 ? "" : `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})" opacity="${clamp(o).toFixed(3)}">${svg}</g>`);

const LOGO = readFileSync(join(ROOT, "assets/logo.svg"), "utf8").replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

// значки на шарах, в круге радиусом 50
const ICONS = [
  ["#3d5a9e", '<path d="M10 -26 A28 28 0 1 0 10 26 A22 26 0 1 1 10 -26 Z" fill="#fff"/><circle cx="18" cy="-8" r="3.5" fill="#fff"/>'],
  ["#1fa268", '<g fill="#fff"><ellipse cx="-11" cy="5" rx="9" ry="17" transform="rotate(-12 -11 5)"/><ellipse cx="13" cy="-9" rx="9" ry="17" transform="rotate(12 13 -9)"/><circle cx="-16" cy="-19" r="5"/><circle cx="20" cy="-31" r="5"/></g>'],
  ["#2796c9", '<path d="M0 -30 C14 -10 22 2 22 12 a22 22 0 0 1 -44 0 C-22 2 -14 -10 0 -30 Z" fill="#fff"/>'],
  ["#f28a1e", '<circle cy="4" r="25" fill="#ffb347"/><path d="M2 -20 C10 -34 24 -32 28 -28 C20 -18 10 -16 2 -20 Z" fill="#3fae6b"/><circle cx="-8" cy="-2" r="3" fill="#fff" opacity="0.7"/>'],
  ["#d1495b", '<path d="M0 26 C-34 2 -30 -24 -13 -24 C-5 -24 0 -17 0 -12 C0 -17 5 -24 13 -24 C30 -24 34 2 0 26 Z" fill="#fff"/>'],
];

// снежинки и огоньки: фиксированный псевдослучайный набор
const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

async function build(L, H) {
  const t = T[L], reel = H === 1920;
  const hiY = reel ? 265 : 62, yearY = reel ? 345 : 140;
  const top = reel ? 650 : 440, bottom = reel ? 1330 : 1090; // ёлка
  const hi = await line(t.hi, 76, "#ffffff");
  const digits = await Promise.all(["2", "0", "2", "7"].map((d) => line(d, reel ? 250 : 230, "#ffd36b")));
  const wish = await line(t.wish, 46, "#ffffff", 600);
  const site = await line("24zdorovie.com", 40, "#ffffff");
  const labels = await Promise.all(t.items.map((s) => line(s, 40, "#12382a")));

  const th = bottom - top, cx = W / 2;
  // ярусы: [верх, низ, полуширина] в долях высоты
  const tiers = [[0, 0.4, 210], [0.22, 0.7, 290], [0.48, 1, 370]].map(([a, b, hw]) => ({ y0: top + a * th, y1: top + b * th, hw }));
  const tierSvg = (r, fill) => `<path d="M${cx} ${r.y0} L${cx + r.hw} ${r.y1} Q${cx} ${r.y1 + 46} ${cx - r.hw} ${r.y1} Z" fill="${fill}" stroke="${fill}" stroke-width="22" stroke-linejoin="round"/>`;
  const balls = [[0.25, -55, -1], [0.45, 90, 1], [0.6, -120, -1], [0.76, 140, 1], [0.91, -150, -1]].map(([f, dx, side]) => ({ x: cx + dx, y: top + f * th, side }));
  const garlands = [0.34, 0.64, 0.88].map((f, i) => {
    const hw = [120, 205, 285][i], y = top + f * th;
    return { x0: cx - hw, y0: y - 30, qx: cx, qy: y + 75, x1: cx + hw, y1: y - 30 };
  });
  const qp = (a, b, c, k) => (1 - k) ** 2 * a + 2 * (1 - k) * k * b + k ** 2 * c;

  return (s) => {
    let o = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071f1a"/><stop offset="0.6" stop-color="#0e3a2c"/><stop offset="1" stop-color="#14543c"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffcf6b" stop-opacity="0.55"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
    // боке-огоньки
    for (let i = 0; i < 18; i += 1) {
      const a = 0.45 + 0.35 * Math.sin(s * (1.2 + rnd(i, 3)) + i);
      o += `<circle cx="${rnd(i, 1) * W}" cy="${H * 0.45 + rnd(i, 2) * H * 0.5}" r="${30 + rnd(i, 4) * 50}" fill="url(#glow)" opacity="${a.toFixed(3)}"/>`;
    }
    o += `<path d="M0 ${bottom + 90} Q${cx} ${bottom + 30} ${W} ${bottom + 100} L${W} ${H} L0 ${H} Z" fill="#e8f6ee" opacity="0.13"/>`;

    // приветствие и год видны с первого кадра (обложка рилса), цифры подпрыгивают по очереди
    o += g(cx - hi.w / 2, hiY, hi.svg);
    const total = digits.reduce((a, d) => a + d.w + 8, -8);
    let x = cx - total / 2;
    digits.forEach((d, i) => {
      const k = (s - 0.35 - i * 0.18) / 0.7;
      o += g(x, yearY - 55 * Math.sin(Math.PI * clamp(k)), d.svg);
      x += d.w + 8;
    });

    // ствол и ярусы снизу вверх
    const trunk = ease((s - 0.9) / 0.4);
    o += `<rect x="${cx - 34}" y="${bottom}" width="68" height="${(80 * trunk).toFixed(1)}" rx="10" fill="#8a5a34"/>`;
    [2, 1, 0].forEach((n, i) => {
      const k = (s - 1.15 - i * 0.3) / 0.6;
      o += g(0, 120 * (1 - back(k)), tierSvg(tiers[n], ["#2fbd7d", "#24a96e", "#1c945f"][n]), clamp(k * 2.5));
    });
    // гирлянды протягиваются, лампочки загораются вслед за нитью
    garlands.forEach((q, i) => {
      const k = clamp((s - 2.2 - i * 0.25) / 0.9);
      if (k <= 0) return;
      const len = 700;
      o += `<path d="M${q.x0} ${q.y0} Q${q.qx} ${q.qy} ${q.x1} ${q.y1}" fill="none" stroke="#ffe9b0" stroke-width="4" stroke-linecap="round" pathLength="${len}" stroke-dasharray="${(k * len).toFixed(1)} ${len + 20}" opacity="0.8"/>`;
      for (let j = 0; j <= 7; j += 1) {
        const u = j / 7;
        if (u > k) break;
        const a = 0.65 + 0.35 * Math.sin(s * 3 + j * 1.7 + i);
        o += `<circle cx="${qp(q.x0, q.qx, q.x1, u)}" cy="${qp(q.y0, q.qy, q.y1, u) + 8}" r="9" fill="#ffd36b" opacity="${a.toFixed(3)}"/>`;
      }
    });
    // звезда-логотип сердца с кардиограммой
    const ks = (s - 2.0) / 0.6;
    if (ks > 0) {
      const sc = (96 / 64) * back(ks);
      o += `<circle cx="${cx}" cy="${top}" r="120" fill="url(#glow)" opacity="${(0.8 + 0.2 * Math.sin(s * 2.5)).toFixed(3)}"/>
<g transform="translate(${cx} ${top}) scale(${sc.toFixed(4)}) translate(-32 -32)">${LOGO}</g>`;
    }
    // шары с подписями по очереди
    balls.forEach((b, i) => {
      const k = (s - 3.2 - i * 0.85) / 0.7;
      if (k <= 0) return;
      const e = ease(k), fromX = b.side * 420 * (1 - back(k));
      const swing = Math.sin((s - i) * 2.2) * 3 * e;
      const [fill, icon] = ICONS[i];
      o += `<g transform="translate(${(b.x + fromX).toFixed(2)} ${b.y}) rotate(${swing.toFixed(2)})" opacity="${clamp(k * 3).toFixed(3)}"><rect x="-13" y="-66" width="26" height="18" rx="4" fill="#ffd36b"/><circle r="54" fill="${fill}" stroke="#fff" stroke-width="5"/>${icon}</g>`;
      const l = labels[i], pw = l.w + 52, ph = 72;
      const kl = ease((s - 3.6 - i * 0.85) / 0.5);
      const px = b.side < 0 ? b.x - 72 - pw : b.x + 72;
      const cl = Math.min(W - pw - 40, Math.max(40, px));
      o += g(cl + b.side * 50 * (1 - kl), b.y - ph / 2, `<rect width="${pw}" height="${ph}" rx="36" fill="#ffffff"/>${g(26, (ph - l.h) / 2, l.svg)}`, kl);
    });

    const ew = ease((s - 7.9) / 0.7), es = ease((s - 8.4) / 0.7);
    o += g(cx - wish.w / 2, (reel ? 1446 : 1190) + 40 * (1 - ew), wish.svg, ew);
    o += g(cx - site.w / 2, (reel ? 1520 : 1268) + 40 * (1 - es), site.svg, es * 0.85);

    // снег
    for (let i = 0; i < 110; i += 1) {
      const y = (rnd(i, 6) * (H + 40) + s * (60 + rnd(i, 7) * 110)) % (H + 40) - 20;
      const sx = rnd(i, 5) * W + Math.sin(s * 1.3 + i) * 22;
      o += `<circle cx="${sx.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2 + rnd(i, 8) * 4).toFixed(1)}" fill="#fff" opacity="${(0.25 + rnd(i, 9) * 0.45).toFixed(2)}"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${o}</svg>`;
  };
}

const render = (svg) => new Resvg(svg, { font: { loadSystemFonts: false } }).render();

for (const L of ["ru", "en"]) {
  writeFileSync(join(DIR, `post-${L}.png`), render((await build(L, 1350))(SECONDS)).asPng());

  const frame = await build(L, 1920);
  const out = join(DIR, `reel-${L}.mp4`);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x1920`, "-r", String(FPS), "-i", "-",
    "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100", "-shortest", "-map", "0:v", "-map", "1:a",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "high", "-crf", "20", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", out],
    { stdio: ["pipe", "inherit", "inherit"] });
  const done = once(ff, "close");
  for (let k = 0; k < SECONDS * FPS; k += 1) {
    if (!ff.stdin.write(render(frame(k / FPS)).pixels)) await once(ff.stdin, "drain");
  }
  ff.stdin.end();
  const [code] = await done;
  if (code !== 0) throw new Error(`ffmpeg: код ${code}`);
  console.log(`${L}: ${out}`);
}
