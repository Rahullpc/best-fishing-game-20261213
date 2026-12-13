[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Rahullpc/best-fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Rahullpc/best-fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# PANEN PASANG — The Floating-Market Fisher

A bright daytime fishing game on a Nusantara floating market: a wooden
sampan, a bamboo rod, trading boats with striped awnings, stilt houses,
mangroves and a volcano on the horizon. One idea runs everything — the
**90-second tide cycle** (SURUT → NAIK → PASANG) changes the water depth,
which species bite, and the price the buyer boats pay. Sell into the high
tide at x1,35, or hold your basket and risk the price falling.

## Sistem terhitung / Counted systems

- **24 spesies bernama** (Ikan Gabus Rawa, Kakap Merah Bakau, Belut Listrik
  Kawah, Arwana Emas Pasar, …) — each with weight range, rupiah-per-kilo
  price, home spot, favourite tide and bait, its own surge pattern, and its
  own drawn shape/colours/pattern.
- **5 spot bernama** — Dermaga Bambu, Muara Bakau, Karang Senja, Danau
  Kawah, Pasar Apung — different depth, current and bite rate (keys 1–5).
- **6 umpan, 4 cuaca** (Cerah, Berawan, Hujan Ringan, Angin Kencang) that
  move the bite rate.
- **Fight yang dibaca, bukan di-mash**: fake nibbles vs the true bite
  (bobber sinks, red "!"), a big tension meter, telegraphed surges —
  reel through a surge and the line snaps.
- **Ekonomi pasar**: counted basket (ekor + kg + rupiah), Buku Panen
  journal of all 24 species with records, Toko Pasar Apung with **12
  named items** (rods/reels/lines/bait), **6 market orders** a day, tide
  price multiplier, daily target Rp 1.000.000 between 05:30 and 18:30.
- Synthesised WebAudio sounds (plop, reel clicks, splash, coin chime),
  canvas 2D drawn in code, no library, no network.

## Cara main / How to play

- **Space / klik** — lempar kail; sentak saat pelampung tenggelam penuh.
- **Tahan Space / mouse** — gulung; **lepas** saat ikan SURGE.
- **1–5** pindah spot • **Q/E** ganti umpan • **B** toko • **J** Buku Panen
- **T** jual keranjang (paling untung saat PASANG) • **M** suara • **P** jeda

## Run it

```sh
node serve.ts          # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in dossier
```

Screenshot scenes are deterministic: `?shot=cover|spots|shop|journal&seed=7`.
