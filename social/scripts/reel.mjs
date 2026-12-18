#!/usr/bin/env node
/**
 * Рилс из поста social/posts.js (format: "reel"): слайды 1080×1920, каждый держится
 * несколько секунд с короткой сменой, H.264 mp4 без звука (с тихой дорожкой — так
 * Instagram охотнее принимает). Ни стока, ни музыки: картинка — те же слайды, что у
 * каруселей, поэтому рилс не говорит ничего, чего нет на странице сайта.
 *
 *   node scripts/social-slides.mjs sahar-konverter      # слайды
 *   node scripts/reel.mjs sahar-konverter ru            # → out/reels/sahar-konverter-ru.mp4
 *   node scripts/reel.mjs sahar-konverter en
 *
 * Интерфейс Instagram закрывает низ и верхний край рилса, поэтому содержимое слайда
 * поднято на SHIFT пикселей, а верхняя полоса с вордмарком остаётся на месте.
 */
import { mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import sharp from "sharp";
import { POSTS } from "../posts.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "out");
const REELS = join(OUT, "reels");
const SHIFT = 260, STRIP = 170, FADE = 0.4;
const HOLD = { cover: 3.4, text: 4.6, list: 5, cta: 3.6, myth: 5 };

async function frame(file) {
  const raw = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = raw.info;
  if (width !== 1080 || height !== 1920) throw new Error(`${file}: ${width}x${height}, слайд рилса — 1080x1920`);
  const [r, g, b] = raw.data;
  const shifted = await sharp(file).extract({ left: 0, top: SHIFT, width: 1080, height: 1920 - SHIFT }).toBuffer();
  const strip = await sharp(file).extract({ left: 0, top: 0, width: 1080, height: STRIP }).toBuffer();
  return sharp({ create: { width: 1080, height: 1920, channels: 4, background: { r, g, b, alpha: 1 } } })
    .composite([{ input: shifted, top: 0, left: 0 }, { input: strip, top: 0, left: 0 }])
    .removeAlpha().png().toBuffer();
}

const [id, L] = process.argv.slice(2);
const post = POSTS.find((x) => x.id === id);
if (!post || post.format !== "reel" || !["ru", "en"].includes(L)) {
  console.error("usage: reel.mjs <id поста с format reel> <ru|en>");
  process.exit(1);
}
const files = post.slides.map((_, i) => join(OUT, `${id}-${L}-${String(i + 1).padStart(2, "0")}-story.png`));
for (const f of files) if (!existsSync(f)) { console.error(`нет ${f}: сначала node scripts/social-slides.mjs ${id}`); process.exit(1); }
mkdirSync(REELS, { recursive: true });
const tmp = [];
for (const [i, f] of files.entries()) {
  const out = join(REELS, `.${id}-${L}-${i}.png`);
  await sharp(await frame(f)).toFile(out);
  tmp.push(out);
}
const holds = post.slides.map((s) => (HOLD[s.type] ?? 4) + FADE);
const args = ["-y", "-loglevel", "error"];
tmp.forEach((p, i) => args.push("-loop", "1", "-t", String(holds[i]), "-framerate", "30", "-i", p));
args.push("-f", "lavfi", "-t", "60", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100");
let chain = "", last = "[0:v]", t = 0;
for (let i = 1; i < tmp.length; i += 1) {
  t += holds[i - 1] - FADE;
  chain += `${last}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${t.toFixed(2)}[v${i}];`;
  last = `[v${i}]`;
}
const total = holds.reduce((a, b) => a + b, 0) - FADE * (tmp.length - 1);
const out = join(REELS, `${id}-${L}.mp4`);
args.push("-filter_complex", chain.replace(/;$/, ""), "-map", last, "-map", `${tmp.length}:a`, "-t", total.toFixed(2),
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "high", "-r", "30", "-crf", "20", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", out);
const r = spawnSync("ffmpeg", args, { encoding: "utf8" });
for (const p of tmp) spawnSync("rm", ["-f", p]);
if (r.status !== 0) { console.error(`ffmpeg: ${r.stderr}`); process.exit(1); }
console.log(`${id} ${L}: ${total.toFixed(1)} с → ${out}`);
