// Deal Desk — black-friday-deal-finder-01 entry (Node 22, standard library only).
// The site is this directory's app/ folder: plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step), its deals held in its own files
// (app/data.js): nothing it runs, styles or shows loads over the network, and each
// deal links out to its store. The program hands it in: it first validates every
// deal (a deal with no store, no link, no usual price, or a check time before the
// competition opened is refused, not shipped), then copies app/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the summary
// the judge reads (screenshots, the first load's files and bytes, and the source),
// with the vendored make.fun library. Leave vendor/makefun-frontend.ts as it is:
// the scorer requires dossier.json to be byte for byte what its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';
import { deals, CATEGORIES, STORES } from './app/data.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The competition opened 2026-11-27T00:42:00Z. A deal checked before then is an
// earlier sale's price, not a Black Friday 2026 check — it must not ship.
const OPENED_AT = '2026-11-27T00:42:00Z';
const DAY_END = '2026-11-27T23:59:59Z';

function fail(message: string): never {
  throw new Error(`deal gate: ${message}`);
}

if (deals.length < 40) fail(`only ${deals.length} deals, need at least 40`);
const ids = new Set<string>();
for (const d of deals) {
  if (typeof d.id !== 'string' || d.id === '') fail('deal with no id');
  if (ids.has(d.id)) fail(`duplicate deal id ${d.id}`);
  ids.add(d.id);
  if (typeof d.title !== 'string' || d.title === '') fail(`deal ${d.id} has no title`);
  if (!STORES.includes(d.store)) fail(`deal ${d.id} has unknown store ${d.store}`);
  if (!CATEGORIES.includes(d.category)) fail(`deal ${d.id} has unknown category ${d.category}`);
  if (!(typeof d.price === 'number' && d.price > 0)) fail(`deal ${d.id} has no sale price`);
  if (!(typeof d.was === 'number' && d.was > d.price)) fail(`deal ${d.id} has no usual price above its sale price`);
  if (typeof d.url !== 'string' || !d.url.startsWith('https://')) fail(`deal ${d.id} has no https store link`);
  if (typeof d.checked !== 'string' || d.checked < OPENED_AT || d.checked > DAY_END) {
    fail(`deal ${d.id} was not checked on 27 Nov 2026 after the opening (checked: ${d.checked})`);
  }
  if (typeof d.source !== 'string' || d.source === '') fail(`deal ${d.id} names no source`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
