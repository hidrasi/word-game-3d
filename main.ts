// main.ts — penyerahan entri Rantai Kata 3D untuk bounty make.fun
// "Build a Word Game People Want to Play". Menyalin game/ dan screenshots/
// ke /output (MAKEFUN_OUTPUT_DIR di luar grader) lalu menulis dossier.json
// dengan buildDossier dari vendor/makefun-game.ts (pustaka rumah dossier,
// disalin apa adanya dari starter kit).
//
// Jalankan lokal:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas gerbang dossier rumah (gate.json): teks 160 KiB, maks 4 screenshot
// masing-masing 256 KiB, game/ maks 993 entri dan 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Validasi screenshot meniru gerbang: 3-4 berkas PNG/JPEG, masing-masing
// <= 256 KiB, sisi panjang <= 1280, sisi pendek >= 480. Dimensi dibaca dari
// header PNG (IHDR) atau penanda SOF JPEG, tanpa pustaka gambar.
function imageSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let at = 2;
    while (at + 9 < buf.length) {
      if (buf[at] !== 0xff) { at++; continue; }
      const marker = buf[at + 1];
      const len = buf.readUInt16BE(at + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { height: buf.readUInt16BE(at + 5), width: buf.readUInt16BE(at + 7) };
      }
      at += 2 + len;
    }
  }
  return null;
}

function validateScreenshots(dir: string): string[] {
  const problems: string[] = [];
  const names = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  if (names.length < 3 || names.length > 4) problems.push(`screenshots: ${names.length} files (need 3-4)`);
  for (const name of names) {
    const file = join(dir, name);
    const bytes = statSync(file).size;
    if (bytes > 262144) problems.push(`screenshots/${name}: ${bytes} bytes (max 262144)`);
    const size = imageSize(readFileSync(file));
    if (!size) { problems.push(`screenshots/${name}: not a PNG or JPEG`); continue; }
    const long = Math.max(size.width, size.height);
    const short = Math.min(size.width, size.height);
    if (long > 1280) problems.push(`screenshots/${name}: long side ${long} (max 1280)`);
    if (short < 480) problems.push(`screenshots/${name}: short side ${short} (min 480)`);
  }
  return problems;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const shotProblems = validateScreenshots(join(out, 'screenshots'));
if (shotProblems.length) {
  for (const p of shotProblems) console.error(`main.ts: ${p}`);
  process.exitCode = 1;
} else try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  console.log(`dossier.json ${dossier.length} bytes, ${shots.length} screenshots handed in.`);
} catch (err) {
  console.error(`main.ts: dossier refused: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
