// main.js — pengendali Rantai Kata 3D: layar, masukan tetikus/papan ketik,
// pengatur waktu, pengajuan kata, autopilot, dan penyiapan screenshot.

import { WordScene } from './scene.js';
import {
  SIZE, makeRng, makeBoard, placeGolden, neighbors, areAdjacent,
  bestWord, ensurePlayable, collapse, pathWord,
} from './board.js';
import { isWord, isPrefix } from './words.js';
import {
  MODES, LEVELS, levelConfig, pickForbidden, pickBonusWord,
  scoreWord, judgeSubmission, starsFor, rankTitle,
} from './game.js';
import { sound } from './sound.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const canvas = $('gl');
const scene = new WordScene(canvas);

const state = {
  screen: 'title',
  mode: 'kampanye',
  level: 1,
  cfg: levelConfig('kampanye', 1),
  cells: [],
  path: [],
  chain: null,
  bonus: null,
  forbidden: null,
  score: 0,
  combo: 0,
  bestCombo: 0,
  timeLeft: 0,
  used: new Set(),
  found: [],
  rng: makeRng(1),
  dragging: false,
  hintPath: [],
  lastTickSecond: -1,
  auto: params.has('auto'),
  autoTimer: 0,
  submitted: 0,
  rejected: 0,
};

let unlocked = 1;
try { unlocked = Math.max(1, Number(localStorage.getItem('rantai-unlocked') || 1)); } catch { unlocked = 1; }

function saveUnlocked() {
  try { localStorage.setItem('rantai-unlocked', String(unlocked)); } catch { /* abaikan */ }
}

function buildLevelChips() {
  const row = $('level-row');
  row.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const b = document.createElement('button');
    b.className = 'level-chip' + (i + 1 > unlocked ? ' locked' : '');
    b.textContent = String(i + 1);
    b.title = lv.name;
    b.onclick = () => { sound.unlock(); sound.click(); startGame('kampanye', i + 1); };
    row.appendChild(b);
  });
}

function setMessage(text) { $('message').textContent = text; }

function refreshHud() {
  $('score').textContent = String(state.score);
  $('target').textContent = state.cfg.target
    ? `Target ${state.cfg.target} — ${state.cfg.name}`
    : `${state.cfg.name} — tanpa target`;
  $('mode-line').textContent = state.mode === 'kampanye'
    ? `Kampanye — Level ${state.level}: ${state.cfg.name}`
    : MODES[state.mode].name;
  $('chain-letter').textContent = state.chain ? state.chain.toUpperCase() : 'BEBAS';
  $('bonus-line').textContent = state.bonus ? `Kata bonus: ${state.bonus.toUpperCase()} (+150, +5 dtk)` : '';
  $('forbidden-line').textContent = state.forbidden
    ? `Huruf terlarang: ${state.forbidden.toUpperCase()} (kombo putus, -30)` : '';
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  $('timer-text').textContent = `${secs} detik`;
  $('timer-bar').style.width = `${Math.max(0, Math.min(100, (state.timeLeft / state.cfg.time) * 100))}%`;
  $('timer-bar').style.background = state.timeLeft < 10
    ? 'linear-gradient(90deg,#ff7b6b,#ffb35c)' : 'linear-gradient(90deg,#7be495,#ffd166)';
  $('found-list').innerHTML = state.found.length
    ? state.found.slice(-9).map((f) => `${f.word.toUpperCase()} <span class="pts">+${f.points}</span>`).join('<br>')
    : 'Belum ada kata.';
  $('combo-line').textContent = state.combo >= 2 ? `Kombo x${(1 + Math.min(state.combo, 10) * 0.15).toFixed(2)} (${state.combo} beruntun)` : '';
  refreshRibbon();
}

function refreshRibbon() {
  const word = pathWord(state.cells, state.path);
  const el = $('current-word');
  el.textContent = word ? word.toUpperCase() : '—';
  el.className = !word ? '' : isWord(word) && word.length >= 3
    ? 'valid' : isPrefix(word) ? 'prefix' : 'invalid';
  scene.highlight(state.hintPath.length ? state.hintPath : state.path, state.chain, state.cells);
}

function popup(text, color = '#7be495') {
  const el = document.createElement('div');
  el.className = 'popup';
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${44 + Math.random() * 12}%`;
  el.style.top = '46%';
  document.body.appendChild(el);
  requestAnimationFrame(() => {
    el.style.top = '34%';
    el.style.opacity = '0';
  });
  setTimeout(() => el.remove(), 1050);
}

function startGame(mode, level = 1, seed = null) {
  state.mode = mode;
  state.level = level;
  state.cfg = levelConfig(mode, level);
  state.rng = makeRng(seed ?? Math.floor(Math.random() * 1e9));
  state.cells = makeBoard(state.rng, state.cfg.golden);
  state.path = [];
  state.chain = null;
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.timeLeft = state.cfg.time;
  state.used = new Set();
  state.found = [];
  state.hintPath = [];
  state.submitted = 0;
  state.rejected = 0;
  state.bonus = state.cfg.bonus ? pickBonusWord(state.rng, state.used) : null;
  state.forbidden = state.cfg.forbidden ? pickForbidden(state.rng, null) : null;
  state.screen = 'play';
  $('title-overlay').classList.add('hidden');
  $('end-overlay').classList.add('hidden');
  scene.syncTiles(state.cells, state.forbidden);
  for (let i = 0; i < SIZE * SIZE; i++) scene.dropIn(i, 2.2 + (i % SIZE) * 0.22);
  setMessage(state.chain ? '' : 'Kata pertama bebas — pilih huruf apa saja.');
  refreshHud();
}

function endGame() {
  state.screen = 'end';
  state.path = [];
  const stars = starsFor(state.score, state.cfg.target);
  const won = state.mode !== 'kampanye' || state.score >= state.cfg.target;
  if (state.mode === 'kampanye' && won && state.level >= unlocked && state.level < LEVELS.length) {
    unlocked = state.level + 1;
    saveUnlocked();
    buildLevelChips();
  }
  $('end-title').textContent = state.mode === 'kampanye'
    ? (won ? `Level ${state.level} Tuntas!` : `Level ${state.level} Belum Tuntas`)
    : `${MODES[state.mode].name} Selesai!`;
  $('end-stars').textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
  const best = state.found.reduce((a, f) => (f.points > (a?.points || 0) ? f : a), null);
  $('end-stats').innerHTML =
    `Skor akhir <b>${state.score}</b>${state.cfg.target ? ` dari target ${state.cfg.target}` : ''} — gelar: <b>${rankTitle(state.score, state.mode)}</b><br>` +
    `${state.found.length} kata terkumpul, kombo terbaik ${state.bestCombo} beruntun` +
    (best ? `, kata termahal ${best.word.toUpperCase()} (+${best.points})` : '') + '.';
  $('end-words').textContent = state.found.length
    ? 'Rantai katamu: ' + state.found.map((f) => f.word.toUpperCase()).join(' → ')
    : 'Belum ada kata yang terkumpul.';
  $('btn-next').classList.toggle('hidden', !(state.mode === 'kampanye' && won && state.level < LEVELS.length));
  $('end-overlay').classList.remove('hidden');
  if (won) sound.win(); else sound.lose();
  refreshHud();
}

function submitPath() {
  if (state.screen !== 'play' || state.path.length < 3) return false;
  const word = pathWord(state.cells, state.path);
  const verdict = judgeSubmission(word, state.chain, state.used);
  if (!verdict.ok) {
    state.rejected++;
    state.combo = 0;
    sound.bad();
    setMessage(verdict.reason);
    state.path = [];
    refreshHud();
    return false;
  }
  const result = scoreWord({
    word, cells: state.cells, path: state.path, combo: state.combo,
    bonusWord: state.bonus, forbiddenLetter: state.forbidden, mode: state.mode,
  });
  state.score += result.total;
  state.used.add(word);
  state.found.push({ word, points: result.total });
  state.submitted++;
  if (result.usedForbidden) {
    state.combo = 0;
    setMessage(`"${word.toUpperCase()}" sah, tapi memakai huruf terlarang ${state.forbidden.toUpperCase()} — kombo putus, -30.`);
  } else {
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    setMessage(`"${word.toUpperCase()}" +${result.total} poin` +
      (result.goldCount ? ` (emas x${result.goldMult})` : '') +
      (result.isBonus ? ' — KATA BONUS! +5 detik.' : '.'));
  }
  if (result.isBonus) {
    state.timeLeft += 5;
    state.bonus = pickBonusWord(state.rng, state.used);
    sound.bonus();
  } else {
    sound.good(state.combo);
  }
  popup(`+${result.total}`, result.isBonus ? '#ffd166' : '#7be495');
  for (const i of state.path) scene.burst(i, state.cells[i].golden ? 0xffd166 : 0x9be7ff);
  const removed = [...state.path];
  state.path = [];
  state.hintPath = [];
  collapse(state.cells, removed, state.rng);
  placeGolden(state.cells, state.rng, Math.max(0, state.cfg.golden - state.cells.filter((c) => c.golden).length));
  state.chain = word[word.length - 1];
  if (state.cfg.forbidden) state.forbidden = pickForbidden(state.rng, state.chain);
  ensurePlayable(state.cells, state.chain, state.rng, state.used);
  scene.syncTiles(state.cells, state.forbidden);
  for (const i of removed) scene.dropIn(i);
  refreshHud();
  return true;
}

function tryAddCell(i) {
  if (state.screen !== 'play' || i === null) return;
  state.hintPath = [];
  const at = state.path.indexOf(i);
  if (at >= 0) {
    if (at === state.path.length - 2) {
      state.path.pop();
      sound.unpick();
      refreshRibbon();
    }
    return;
  }
  if (state.path.length && !areAdjacent(state.path[state.path.length - 1], i)) return;
  if (!state.path.length && state.chain && state.cells[i].letter !== state.chain) {
    setMessage(`Kata harus diawali huruf ${state.chain.toUpperCase()}.`);
    sound.bad();
    return;
  }
  state.path.push(i);
  sound.pick(state.path.length);
  const word = pathWord(state.cells, state.path);
  if (word.length >= 3 && isWord(word)) setMessage(`"${word.toUpperCase()}" sah — lepas / Enter untuk mengajukan, atau lanjutkan.`);
  else if (isPrefix(word)) setMessage('Teruskan… kata ini bisa jadi kata sah.');
  else setMessage('Tidak ada kata berawalan begitu di kamus.');
  refreshRibbon();
}

function typeLetter(letter) {
  if (state.screen !== 'play') return;
  const last = state.path[state.path.length - 1];
  const options = state.path.length
    ? neighbors(last).filter((i) => !state.path.includes(i) && state.cells[i].letter === letter)
    : state.cells.map((c, i) => i).filter((i) => state.cells[i].letter === letter);
  if (options.length) tryAddCell(options[0]);
  else { setMessage(`Tidak ada huruf ${letter.toUpperCase()} yang bisa disambung.`); sound.bad(); }
}

function showHint() {
  if (state.screen !== 'play') return;
  const found = bestWord(state.cells, state.chain, state.used, state.rng)
    || ensurePlayable(state.cells, state.chain, state.rng, state.used);
  if (!found) { setMessage('Tidak ada petunjuk saat ini — coba acak papan.'); return; }
  state.hintPath = found.path;
  setMessage(`Petunjuk: coba kata "${found.word.toUpperCase()}".`);
  sound.click();
  refreshRibbon();
  setTimeout(() => { state.hintPath = []; refreshRibbon(); }, 2600);
}

function shuffleBoard() {
  if (state.screen !== 'play') return;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.path = [];
  state.hintPath = [];
  state.cells = makeBoard(state.rng, state.cfg.golden);
  ensurePlayable(state.cells, state.chain, state.rng, state.used);
  scene.syncTiles(state.cells, state.forbidden);
  for (let i = 0; i < SIZE * SIZE; i++) scene.dropIn(i, 2 + Math.random());
  setMessage('Papan diacak (-5 detik). Rantai tetap berlanjut.');
  sound.click();
  refreshHud();
}

// --- Masukan tetikus / sentuh ---
canvas.addEventListener('pointerdown', (e) => {
  sound.unlock();
  if (state.screen !== 'play') return;
  state.dragging = true;
  tryAddCell(scene.pick(e.clientX, e.clientY, canvas));
});
canvas.addEventListener('pointermove', (e) => {
  if (!state.dragging || state.screen !== 'play') return;
  tryAddCell(scene.pick(e.clientX, e.clientY, canvas));
});
window.addEventListener('pointerup', () => {
  if (state.dragging && state.path.length >= 3) submitPath();
  state.dragging = false;
});

// --- Masukan papan ketik ---
window.addEventListener('keydown', (e) => {
  sound.unlock();
  if (state.screen !== 'play') return;
  if (e.key === 'Enter') submitPath();
  else if (e.key === 'Backspace') { state.path.pop(); sound.unpick(); refreshRibbon(); }
  else if (e.key === 'Escape') { state.path = []; setMessage('Pilihan dibersihkan.'); refreshRibbon(); }
  else if (/^[a-zA-Z]$/.test(e.key) && e.key.toLowerCase() !== 'h') typeLetter(e.key.toLowerCase());
  else if (e.key.toLowerCase() === 'h' && !state.path.length) showHint();
  else if (/^[hH]$/.test(e.key)) typeLetter('h');
});

// --- Tombol ---
$('btn-hint').onclick = () => { sound.unlock(); showHint(); };
$('btn-shuffle').onclick = () => { sound.unlock(); shuffleBoard(); };
$('btn-clear').onclick = () => { state.path = []; setMessage('Pilihan dibersihkan.'); refreshRibbon(); };
$('btn-sound').onclick = (e) => {
  e.target.textContent = `Suara: ${sound.toggleMute() ? 'Mati' : 'Nyala'}`;
};
$('btn-menu').onclick = () => {
  state.screen = 'title';
  $('end-overlay').classList.add('hidden');
  $('title-overlay').classList.remove('hidden');
  buildLevelChips();
};
$('mode-kampanye').onclick = () => { sound.unlock(); sound.click(); startGame('kampanye', Math.min(unlocked, LEVELS.length)); };
$('mode-kilat').onclick = () => { sound.unlock(); sound.click(); startGame('kilat'); };
$('mode-terlarang').onclick = () => { sound.unlock(); sound.click(); startGame('terlarang'); };
$('btn-again').onclick = () => { sound.click(); startGame(state.mode, state.level); };
$('btn-next').onclick = () => { sound.click(); startGame('kampanye', state.level + 1); };
$('btn-end-menu').onclick = () => $('btn-menu').onclick();
window.addEventListener('resize', () => scene.resize());

// --- Autopilot: bot memainkan mode Kilat memakai solver yang sama. ---
function autopilotStep() {
  if (state.screen !== 'play') return;
  const found = bestWord(state.cells, state.chain, state.used, state.rng)
    || ensurePlayable(state.cells, state.chain, state.rng, state.used);
  if (!found) { shuffleBoard(); return; }
  state.path = [...found.path];
  refreshRibbon();
  submitPath();
}

// --- Penyiapan screenshot deterministik (?shot=title|play|end&seed=7) ---
function setupShot(kind, seed) {
  if (kind === 'title') {
    startGame('kampanye', 5, seed);
    state.screen = 'title';
    $('title-overlay').classList.remove('hidden');
    return;
  }
  startGame('kampanye', 5, seed);
  // Bot mengajukan beberapa kata agar HUD, daftar kata, dan kombo terisi.
  for (let n = 0; n < 4; n++) autopilotStep();
  state.timeLeft = 47;
  if (kind === 'end') {
    state.score = Math.max(state.score, 512);
    endGame();
    return;
  }
  // Tampilkan pilihan kata sah yang sedang dibangun (umpan balik hijau).
  const found = bestWord(state.cells, state.chain, state.used, state.rng);
  if (found) {
    state.path = [...found.path];
    setMessage(`"${found.word.toUpperCase()}" sah — lepas / Enter untuk mengajukan, atau lanjutkan.`);
  }
  refreshHud();
}

buildLevelChips();
if (params.has('shot')) {
  setupShot(params.get('shot'), Number(params.get('seed') || 7));
} else if (state.auto) {
  startGame('kilat', 1, 42);
} else {
  startGame('kampanye', 1, 7);
  state.screen = 'title';
  $('title-overlay').classList.remove('hidden');
}
window.__game = state;
window.__autopilotStep = autopilotStep;

let last = performance.now();
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (state.screen === 'play' && !params.has('shot')) {
    state.timeLeft -= dt;
    const secs = Math.ceil(state.timeLeft);
    if (secs !== state.lastTickSecond) {
      state.lastTickSecond = secs;
      if (secs <= 5 && secs > 0) sound.tick();
      refreshHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      endGame();
    }
    if (state.auto && state.screen === 'play') {
      state.autoTimer += dt;
      if (state.autoTimer > 0.85) {
        state.autoTimer = 0;
        autopilotStep();
      }
    }
  }
  scene.frame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
