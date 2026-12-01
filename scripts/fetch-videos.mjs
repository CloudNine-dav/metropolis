// Downloads the original 1080p Mixkit clips listed in media.manifest.mjs into
// assets-src/videos (or SRC_DIR). Originals are large (about 750 MB in all) and
// are not needed to run the site: public/videos already holds the encoded cuts.
import { createWriteStream, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { SOURCES, mixkitFile, mixkitPage, sourceName } from './media.manifest.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = process.env.SRC_DIR || path.join(root, 'assets-src', 'videos');
mkdirSync(dir, { recursive: true });

for (const [id, s] of Object.entries(SOURCES)) {
  const out = path.join(dir, sourceName(id));
  if (existsSync(out)) { console.log(`skip ${id} (already here)`); continue; }
  const res = await fetch(mixkitFile(id, s.res));
  if (!res.ok) { console.warn(`failed ${id}: HTTP ${res.status}. Source page: ${mixkitPage(s.slug)}`); continue; }
  await pipeline(Readable.fromWeb(res.body), createWriteStream(out));
  console.log(`ok   ${id}  ${mixkitPage(s.slug)}`);
}
