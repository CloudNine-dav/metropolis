// Author-time media pipeline. Grades, trims, crops and encodes every clip in
// media.manifest.mjs into public/videos (H.264 MP4, no audio, fast start) at a
// desktop and a mobile width, writes a WebP poster for each, and pulls the
// gallery stills into public/images as AVIF + WebP.
//
//   npm run videos            sources from assets-src/videos
//   SRC_DIR=/path npm run videos
//
// Uses the ffmpeg binary shipped by `ffmpeg-static`, so no system install is needed.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import sharp from 'sharp';
import { CLIPS, STILLS, GRADE, sourceName } from './media.manifest.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDirs = [process.env.SRC_DIR, path.join(root, 'assets-src', 'videos')].filter(Boolean);
const videoDir = path.join(root, 'public', 'videos');
const posterDir = path.join(videoDir, 'posters');
const imageDir = path.join(root, 'public', 'images');
[videoDir, posterDir, imageDir].forEach((d) => mkdirSync(d, { recursive: true }));

const only = process.argv.slice(2);
const want = (name) => !only.length || only.includes(name);

const sourceFile = (key) => {
  const file = sourceName(key);
  for (const d of srcDirs) {
    const p = path.join(d, file);
    if (existsSync(p)) return p;
  }
  throw new Error(`Missing source for ${key} (${file}). Run "npm run videos:fetch" first.`);
};

// Crop to an aspect ratio inside ffmpeg, centred unless x/y (0..1) are given.
const cropFilter = (aspect, x = 0.5, y = 0.5) => {
  if (!aspect) return null;
  const [aw, ah] = aspect.split(':').map(Number);
  const a = (aw / ah).toFixed(5);
  const w = `trunc(if(gt(iw/ih\\,${a})\\,ih*${a}\\,iw)/2)*2`;
  const h = `trunc(if(gt(iw/ih\\,${a})\\,ih\\,iw/${a})/2)*2`;
  return `crop=w=${w}:h=${h}:x=(iw-ow)*${x}:y=(ih-oh)*${y}`;
};

// Source frame rate, read from ffmpeg's stream summary. 24/25 fps footage keeps
// its cadence: forcing it to 30 would duplicate every fourth or fifth frame and judder.
const fpsCache = new Map();
const sourceFps = (src) => {
  if (!fpsCache.has(src)) {
    const info = spawnSync(ffmpeg, ['-hide_banner', '-i', src], { encoding: 'utf8' }).stderr || '';
    const m = info.match(/([\d.]+) fps/);
    fpsCache.set(src, m ? Number(m[1]) : 30);
  }
  return fpsCache.get(src);
};

const run = (args) => execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { maxBuffer: 1 << 28 });
const kb = (p) => `${Math.round(statSync(p).size / 1024)} KB`;

async function encodeClip(c) {
  const src = sourceFile(c.src);
  const filters = (width) => [
    cropFilter(c.crop, c.x, c.y),
    c.grade || GRADE,
    `scale=${width}:-2:flags=lanczos`,
    c.sharpen ? 'unsharp=5:5:0.45:5:5:0' : null,
    sourceFps(src) > 30.5 ? 'fps=fps=30:round=down' : null,
    'setsar=1',
    'format=yuv420p',
  ].filter(Boolean).join(',');

  const [dw, mw] = c.sizes;
  const [dmax, mmax] = c.maxrate || [];
  const outs = [
    { file: `${c.name}.mp4`, width: dw, crf: c.crf ?? 25, maxrate: dmax, poster: `${c.name}.webp` },
    mw && { file: `${c.name}-m.mp4`, width: mw, crf: (c.crf ?? 25) + 2, maxrate: mmax, poster: `${c.name}-m.webp` },
  ].filter(Boolean);
  for (const o of outs) {
    const out = path.join(videoDir, o.file);
    run([
      '-ss', String(c.start), '-t', String(c.dur), '-i', src,
      '-vf', filters(o.width),
      '-c:v', 'libx264', '-preset', c.preset || 'slow', '-crf', String(o.crf), '-profile:v', 'high',
      ...(c.x264 ? ['-x264-params', c.x264] : []),
      '-maxrate', o.maxrate || (o.width >= 1600 ? '5M' : '3M'),
      '-bufsize', o.maxrate ? `${parseFloat(o.maxrate) * 2}M` : '10M',
      '-g', '60', '-an', '-movflags', '+faststart', out,
    ]);
    // Poster: the first frame of the encoded clip, so the swap to video is seamless.
    const png = run(['-i', out, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-']);
    await sharp(png).webp({ quality: c.posterQ || 72 }).toFile(path.join(posterDir, o.poster));
    console.log(`${o.file.padEnd(30)} ${kb(out).padStart(9)}   poster ${kb(path.join(posterDir, o.poster))}`);
  }
}

async function extractStill(s) {
  const src = sourceFile(s.src);
  const vf = [cropFilter(s.crop, s.x, s.y), s.grade || GRADE].filter(Boolean).join(',');
  const png = run(['-ss', String(s.at), '-i', src, '-frames:v', '1', '-vf', vf, '-f', 'image2pipe', '-vcodec', 'png', '-']);
  for (const w of s.widths) {
    const base = path.join(imageDir, `${s.name}-${w}`);
    const img = sharp(png).resize({ width: w, withoutEnlargement: true });
    await img.clone().avif({ quality: 52, effort: 6 }).toFile(`${base}.avif`);
    await img.clone().webp({ quality: 74 }).toFile(`${base}.webp`);
    console.log(`${(s.name + '-' + w).padEnd(30)} avif ${kb(base + '.avif')}  webp ${kb(base + '.webp')}`);
  }
}

for (const c of CLIPS) if (want(c.name)) await encodeClip(c);
for (const s of STILLS) if (want(s.name)) await extractStill(s);
console.log('done');
