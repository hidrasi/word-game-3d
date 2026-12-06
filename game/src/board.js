// board.js — papan huruf Rantai Kata 3D: pembuatan papan, pencari kata
// (solver untuk petunjuk/autopilot/jaminan), penanaman kata, dan gravitasi.

import { LETTER_BAG, WORDS, wordsStartingWith, isWord } from './words.js';

export const SIZE = 6;

// RNG deterministik (mulberry32) agar screenshot dan tes bisa diulang.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}

// Sel papan: { letter, golden } — golden memberi pengali skor x2.
export function makeBoard(rng, goldenCount = 3) {
  const cells = [];
  for (let i = 0; i < SIZE * SIZE; i++) cells.push({ letter: randomLetter(rng), golden: false });
  placeGolden(cells, rng, goldenCount);
  return cells;
}

export function placeGolden(cells, rng, count) {
  const idx = cells.map((_, i) => i).filter((i) => !cells[i].golden);
  for (let n = 0; n < count && idx.length; n++) {
    const pick = idx.splice(Math.floor(rng() * idx.length), 1)[0];
    cells[pick].golden = true;
  }
}

export function neighbors(i) {
  const x = i % SIZE, y = Math.floor(i / SIZE), out = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) out.push(ny * SIZE + nx);
  }
  return out;
}

export function areAdjacent(a, b) {
  const ax = a % SIZE, ay = Math.floor(a / SIZE);
  const bx = b % SIZE, by = Math.floor(b / SIZE);
  return Math.abs(ax - bx) <= 1 && Math.abs(ay - by) <= 1 && a !== b;
}

// Cari jalur untuk satu kata di papan (DFS 8 arah, sel tidak dipakai ulang).
export function findPath(cells, word) {
  const used = new Array(SIZE * SIZE).fill(false);
  const path = [];
  function dfs(pos, at) {
    if (cells[pos].letter !== word[at]) return false;
    used[pos] = true; path.push(pos);
    if (at === word.length - 1) return true;
    for (const nb of neighbors(pos)) {
      if (!used[nb] && dfs(nb, at + 1)) return true;
    }
    used[pos] = false; path.pop();
    return false;
  }
  for (let i = 0; i < cells.length; i++) {
    if (cells[i].letter === word[0] && dfs(i, 0)) return [...path];
  }
  return null;
}

// Kata terbaik yang bisa dibentuk mulai dari huruf rantai (atau bebas).
// Mengembalikan { word, path } atau null. Skor kasar: panjang & ubin emas.
export function bestWord(cells, chainLetter, usedWords = new Set(), rng = Math.random) {
  const pool = chainLetter
    ? wordsStartingWith(chainLetter)
    : WORDS.filter((w) => w.length >= 4 && w.length <= 7);
  const candidates = pool;
  let best = null, bestScore = -1;
  const shuffled = [...candidates].sort(() => rng() - 0.5);
  for (const word of shuffled) {
    if (usedWords.has(word) || word.length < 3) continue;
    const path = findPath(cells, word);
    if (!path) continue;
    const gold = path.filter((i) => cells[i].golden).length;
    const score = word.length * 10 + gold * 7 + rng() * 4;
    if (score > bestScore) { bestScore = score; best = { word, path }; }
    if (bestScore > 95) break;
  }
  return best;
}

// Tanam satu kata berawalan huruf rantai ke papan agar selalu ada jalan.
// Kata ditulis mengikuti jalur acak yang sah; ubin emas dipertahankan.
export function plantWord(cells, chainLetter, rng) {
  const pool = wordsStartingWith(chainLetter).filter((w) => w.length >= 3 && w.length <= 7);
  if (!pool.length) return null;
  for (let attempt = 0; attempt < 24; attempt++) {
    const word = pool[Math.floor(rng() * pool.length)];
    const path = [];
    const used = new Set();
    let pos = Math.floor(rng() * cells.length);
    path.push(pos); used.add(pos);
    let ok = true;
    for (let k = 1; k < word.length; k++) {
      const opts = neighbors(pos).filter((n) => !used.has(n));
      if (!opts.length) { ok = false; break; }
      pos = opts[Math.floor(rng() * opts.length)];
      path.push(pos); used.add(pos);
    }
    if (!ok) continue;
    path.forEach((cellIdx, k) => { cells[cellIdx].letter = word[k]; });
    return { word, path };
  }
  return null;
}

// Pastikan ada minimal satu kata sah berawalan huruf rantai; tanam bila perlu.
export function ensurePlayable(cells, chainLetter, rng, usedWords = new Set()) {
  if (!chainLetter) return null;
  const found = bestWord(cells, chainLetter, usedWords, rng);
  if (found) return found;
  return plantWord(cells, chainLetter, rng);
}

// Hapus sel jalur, jatuhkan ubin di atasnya, isi dari atas dengan huruf baru.
// Mengembalikan daftar gerakan { from, to } untuk animasi (from=-1: ubin baru).
export function collapse(cells, removed, rng) {
  const gone = new Set(removed);
  const moves = [];
  for (let x = 0; x < SIZE; x++) {
    const column = [];
    for (let y = SIZE - 1; y >= 0; y--) {
      const i = y * SIZE + x;
      if (!gone.has(i)) column.push(i);
    }
    let writeY = SIZE - 1;
    for (const from of column) {
      const to = writeY * SIZE + x;
      if (from !== to) {
        cells[to] = cells[from];
        moves.push({ from, to });
      }
      writeY--;
    }
    while (writeY >= 0) {
      const to = writeY * SIZE + x;
      cells[to] = { letter: randomLetter(rng), golden: false };
      moves.push({ from: -1, to });
      writeY--;
    }
  }
  return moves;
}

export function boardLetters(cells) {
  return cells.map((c) => c.letter).join('');
}

export function pathWord(cells, path) {
  return path.map((i) => cells[i].letter).join('');
}

export function isValidPath(cells, path) {
  if (path.length < 3) return false;
  if (new Set(path).size !== path.length) return false;
  for (let k = 1; k < path.length; k++) if (!areAdjacent(path[k - 1], path[k])) return false;
  return isWord(pathWord(cells, path));
}
