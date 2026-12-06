# Rantai Kata 3D

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/hidrasi/word-game-3d/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/hidrasi/word-game-3d/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Sambung kata di papan kubus huruf tiga dimensi. Setiap kata baru **wajib
diawali huruf terakhir kata sebelumnya** — seperti permainan sambung kata,
tapi di papan 6x6 yang runtuh dan terisi lagi setiap kata diajukan.

Entri untuk bounty make.fun
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## Cara main

- Seret / klik kubus huruf yang bersebelahan (termasuk diagonal), atau ketik
  hurufnya. Lepas / tekan Enter untuk mengajukan kata (minimal 3 huruf).
- Kata berikutnya wajib diawali huruf terakhir kata sebelumnya. Papan selalu
  dijamin punya kata berawalan huruf rantai, jadi rantai tidak pernah macet.
- Ubin emas memberi pengali x2, kata bonus +150 poin dan +5 detik, kombo
  beruntun menaikkan skor, huruf terlarang memutus kombo dan -30 poin.
- Petunjuk (H) menyorot satu kata sah; Acak mengocok papan dengan biaya
  5 detik.

## Mode

- **Kampanye** — 12 level dengan target skor, fitur terbuka bertahap
  (ubin emas, kata bonus, huruf terlarang).
- **Kilat 60** — 60 detik, skor setinggi-tingginya.
- **Huruf Terlarang** — 90 detik, skor x1,5, satu huruf terlarang berganti
  tiap kata.

## Teknologi

Three.js (vendored `game/vendor/three.module.min.js`) dengan bayangan lembut
PCF, tone mapping ACES, tekstur huruf prosedural dari kanvas, dan bunyi synth
WebAudio. Kamus Bahasa Indonesia 3.300+ kata dibangun dari akar kata plus
aturan imbuhan (me-/ber-/ter-/di-/pe-/-an/-kan/-i/ke-…-an) dengan asimilasi
nasal. Tanpa jaringan, tanpa instalasi: sajikan `game/` dengan server statis
apa pun lalu buka `index.html`.

Penyerahan entri: `MAKEFUN_OUTPUT_DIR=out node main.ts` menyalin `game/` dan
`screenshots/` ke `out/` dan menulis `out/dossier.json`.
