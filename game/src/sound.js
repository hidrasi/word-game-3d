// sound.js — bunyi synth WebAudio Rantai Kata 3D (tanpa berkas suara).

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.14, type = 'sine', gain = 0.16, when = 0) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const osc = a.createOscillator();
  const g = a.createGain();
  const t0 = a.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sound = {
  unlock() { ac(); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  pick(step) { tone(520 + step * 70, 0.09, 'triangle', 0.12); },
  unpick() { tone(340, 0.08, 'triangle', 0.08); },
  good(combo = 0) {
    const base = 523 + Math.min(combo, 8) * 40;
    tone(base, 0.16, 'triangle', 0.18);
    tone(base * 1.25, 0.18, 'triangle', 0.18, 0.07);
    tone(base * 1.5, 0.24, 'triangle', 0.18, 0.14);
  },
  bonus() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.22, 'sine', 0.18, i * 0.09)); },
  bad() { tone(196, 0.22, 'sawtooth', 0.07); tone(147, 0.26, 'sawtooth', 0.07, 0.08); },
  tick() { tone(880, 0.05, 'square', 0.05); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.18, i * 0.12)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'triangle', 0.15, i * 0.16)); },
  click() { tone(700, 0.06, 'triangle', 0.1); },
};
