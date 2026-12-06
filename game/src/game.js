// game.js — aturan main Rantai Kata 3D: mode, level kampanye, skor, kombo,
// kata bonus, huruf terlarang, dan penilaian satu kata yang diajukan.

import { isWord, wordValue, lengthMultiplier, NICE_WORDS } from './words.js';

export const MODES = {
  kampanye: { name: 'Kampanye', desc: '12 level, kejar target skor sebelum waktu habis.' },
  kilat: { name: 'Kilat 60', desc: '60 detik, skor setinggi-tingginya, tanpa target.' },
  terlarang: { name: 'Huruf Terlarang', desc: '90 detik, skor x1,5, tapi satu huruf terlarang berganti tiap kata.' },
};

// Level kampanye: target skor, waktu (detik), ubin emas, fitur aktif.
export const LEVELS = [
  { target: 120, time: 90, golden: 2, bonus: false, forbidden: false, name: 'Pemanasan' },
  { target: 180, time: 90, golden: 3, bonus: false, forbidden: false, name: 'Ubin Emas' },
  { target: 260, time: 90, golden: 3, bonus: true, forbidden: false, name: 'Kata Bonus' },
  { target: 340, time: 85, golden: 3, bonus: true, forbidden: false, name: 'Rantai Panjang' },
  { target: 430, time: 85, golden: 4, bonus: true, forbidden: true, name: 'Huruf Terlarang' },
  { target: 530, time: 80, golden: 4, bonus: true, forbidden: true, name: 'Tekanan Waktu' },
  { target: 640, time: 80, golden: 4, bonus: true, forbidden: true, name: 'Kata Panjang' },
  { target: 760, time: 75, golden: 5, bonus: true, forbidden: true, name: 'Kombo Api' },
  { target: 900, time: 75, golden: 5, bonus: true, forbidden: true, name: 'Badai Huruf' },
  { target: 1060, time: 70, golden: 5, bonus: true, forbidden: true, name: 'Rantai Besi' },
  { target: 1240, time: 70, golden: 6, bonus: true, forbidden: true, name: 'Puncak Kata' },
  { target: 1450, time: 65, golden: 6, bonus: true, forbidden: true, name: 'Mahkota Rantai' },
];

export function levelConfig(mode, level) {
  if (mode === 'kilat') return { target: 0, time: 60, golden: 4, bonus: true, forbidden: false, name: 'Kilat 60' };
  if (mode === 'terlarang') return { target: 0, time: 90, golden: 4, bonus: true, forbidden: true, name: 'Huruf Terlarang' };
  return LEVELS[Math.min(level, LEVELS.length) - 1];
}

const FORBIDDEN_POOL = 'aeinrstuklm';
export function pickForbidden(rng, chainLetter) {
  let letter = FORBIDDEN_POOL[Math.floor(rng() * FORBIDDEN_POOL.length)];
  if (letter === chainLetter) letter = FORBIDDEN_POOL[(FORBIDDEN_POOL.indexOf(letter) + 3) % FORBIDDEN_POOL.length];
  return letter;
}

export function pickBonusWord(rng, usedWords) {
  for (let i = 0; i < 40; i++) {
    const w = NICE_WORDS[Math.floor(rng() * NICE_WORDS.length)];
    if (!usedWords.has(w)) return w;
  }
  return null;
}

// Nilai satu pengajuan kata. Mengembalikan rincian agar HUD bisa menjelaskan
// kenapa skornya segitu (umpan balik terbaca, bukan mekanik tersembunyi).
export function scoreWord({ word, cells, path, combo, bonusWord, forbiddenLetter, mode }) {
  const base = wordValue(word);
  const lenMult = lengthMultiplier(word.length);
  const goldCount = path.filter((i) => cells[i].golden).length;
  const goldMult = Math.min(2 ** goldCount, 4);
  const comboMult = 1 + Math.min(combo, 10) * 0.15;
  const modeMult = mode === 'terlarang' ? 1.5 : 1;
  let total = Math.round(base * lenMult * goldMult * comboMult * modeMult);
  const isBonus = bonusWord && word === bonusWord;
  if (isBonus) total += 150;
  const usedForbidden = forbiddenLetter && word.includes(forbiddenLetter);
  if (usedForbidden) total = Math.max(0, total - 30);
  return { total, base, lenMult, goldCount, goldMult, comboMult, modeMult, isBonus, usedForbidden };
}

// Periksa pengajuan terhadap aturan rantai. Alasan penolakan berbahasa jelas.
export function judgeSubmission(word, chainLetter, usedWords) {
  if (word.length < 3) return { ok: false, reason: 'Kata minimal 3 huruf.' };
  if (chainLetter && word[0] !== chainLetter) {
    return { ok: false, reason: `Kata harus diawali huruf ${chainLetter.toUpperCase()} (akhir kata sebelumnya).` };
  }
  if (usedWords.has(word)) return { ok: false, reason: `"${word.toUpperCase()}" sudah dipakai, cari kata lain.` };
  if (!isWord(word)) return { ok: false, reason: `"${word.toUpperCase()}" tidak ada di kamus game.` };
  return { ok: true, reason: '' };
}

export function starsFor(score, target) {
  if (!target) return score >= 900 ? 3 : score >= 550 ? 2 : score >= 250 ? 1 : 0;
  if (score >= target * 1.6) return 3;
  if (score >= target * 1.25) return 2;
  if (score >= target) return 1;
  return 0;
}

export function rankTitle(score, mode) {
  if (score >= 1600) return 'Mahaguru Rantai';
  if (score >= 1100) return 'Pujangga Huruf';
  if (score >= 750) return 'Perangkai Kata';
  if (score >= 450) return 'Pemburu Kata';
  if (score >= 220) return 'Perangkai Muda';
  return 'Pemula Rantai';
}
