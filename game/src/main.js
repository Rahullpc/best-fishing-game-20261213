// main.js — PANEN PASANG, the floating-market fisher. One tide clock runs
// everything: depth, which of the 24 species bite at the 5 spots, and the
// price the buyer boats pay. Cast, read the bobber, hook on the true bite,
// then fight the surge pattern without snapping the line, fill the basket,
// sell into the high tide, and beat the daily target before 18:30.

import { SPECIES, speciesById, pickSpecies, rollWeightKg, rarityLabel } from './data-species.js';
import { SPOTS, BAITS, WEATHERS, spotDepthNow } from './data-spots.js';
import {
  tideAt, clockLabel, formatRupiah, formatKg, mulberry32,
  DAY_START_MINUTES, DAY_END_MINUTES, GAME_MINUTES_PER_SECOND,
} from './tide-clock.js';
import { createFight, updateFight, drawTensionMeter, drawFishNamePlate, roundRect } from './fight.js';
import {
  createCatchLog, recordCatch, basketTotals, todayTotals, sellBasket,
  drawJournal, recentCatchLines, speciesDiscovered,
} from './catch-log.js';
import {
  SHOP_ITEMS, gearStats, buyItem, createOrders, noteCatchForOrders, drawShop,
} from './market-shop.js';
import {
  SCENE_W, drawScene, drawSampanAndRod, drawFishingLine, drawBobber,
  drawSplashParticles, waterlineY,
} from './render-water.js';
import { drawFish, drawFishShadow } from './render-fish.js';
import { createAudioSynth } from './audio-synth.js';
import { attachInput, hitButton } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const seed = Number(params.get('seed') || 7);
const rng = mulberry32(seed * 7919 + 13);
const audio = createAudioSynth();
const DAILY_TARGET = 1000000;

const state = {
  screen: 'title', // title | play | summary
  phase: 'idle', // idle | casting | waiting | bite | fight | banner
  overlay: null, // null | shop | journal | spots
  paused: false,
  muted: false,
  day: 1,
  dayMinutes: DAY_START_MINUTES,
  elapsed: 18, // tide clock seconds; starts in SURUT, rising soon
  tide: tideAt(18),
  lastTideName: 'SURUT',
  spotIndex: 4,
  spot: SPOTS[4],
  weatherIndex: 0,
  weather: WEATHERS[0],
  weatherTimer: 50,
  baitIndex: 1,
  baitStock: [12, 8, 10, 6, 5, 1],
  coins: 120000,
  gearOwned: { rod: 0, reel: 0, line: 0 },
  log: createCatchLog(),
  orders: createOrders(rng, 1),
  target: null, // { species, kg } on the hook or approaching
  fight: null,
  castTimer: 0,
  biteIn: 0,
  biteWindow: 0,
  nibbleTimer: 1,
  nibbleDip: 0,
  bobber: { x: 632, y: 470 },
  banner: null,
  message: null,
  particles: [],
  buttons: [],
  caughtToday: 0,
  snappedToday: 0,
  dayWorthAtClose: 0,
  time: 0,
};

function setMessage(text, seconds = 2.6, colour = '#ffffff') {
  state.message = { text, until: state.time + seconds, colour };
}

function splash(x, y, count, power = 1) {
  for (let i = 0; i < count; i += 1) {
    state.particles.push({
      x: x + (rng() - 0.5) * 46,
      y,
      vx: (rng() - 0.5) * 190 * power,
      vy: -(90 + rng() * 210) * power,
      size: 2 + rng() * 4.5,
      life: 0.55 + rng() * 0.5,
      colour: rng() > 0.35 ? '#eafcff' : '#bfefff',
    });
  }
}

// ---------- casting, bite reading and the fight ----------

function startCast() {
  if (state.baitStock[state.baitIndex] <= 0) {
    setMessage(`Umpan ${BAITS[state.baitIndex].name} habis! Beli di Toko (B) atau ganti umpan (Q/E)`, 3.2, '#ffd166');
    return;
  }
  state.baitStock[state.baitIndex] -= 1;
  state.target = {
    species: pickSpecies(rng, state.spotIndex, state.tide.name, state.baitIndex, state.gearOwned.rod),
    kg: 0,
  };
  state.target.kg = rollWeightKg(rng, state.target.species);
  state.phase = 'casting';
  state.castTimer = 0.65;
  state.bobber = { x: 632 + (rng() - 0.5) * 90, y: waterlineY(state) + 104 };
  audio.castWhoosh();
}

function beginWaiting() {
  state.phase = 'waiting';
  const favBait = state.target.species.bait === state.baitIndex ? 0.72 : 1;
  const favTide = state.target.species.tide === state.tide.name ? 0.8 : 1;
  state.biteIn = (5.2 / (state.spot.bite * state.weather.bite)) * favBait * favTide * (0.7 + rng() * 0.8);
  state.nibbleTimer = 0.7 + rng() * 1.1;
  state.nibbleDip = 0;
  splash(state.bobber.x, state.bobber.y + 6, 14, 0.7);
  audio.plop();
}

function hookFish() {
  state.phase = 'fight';
  state.fight = createFight(state.target.species, state.target.kg, gearStats(state.gearOwned), rng);
  splash(state.bobber.x, state.bobber.y + 4, 30, 1.15);
  audio.hookSet();
  audio.splash(true);
  setMessage(`${state.target.species.name} ${formatKg(state.target.kg)} menyambar!`, 2.2, '#ffd166');
}

function landCatch() {
  const { species, kg } = state.target;
  const entry = recordCatch(state.log, species, kg);
  state.caughtToday += 1;
  const finished = noteCatchForOrders(state.orders, species);
  let bonus = 0;
  for (const order of finished) bonus += order.bonus;
  if (bonus > 0) {
    state.coins += bonus;
    audio.orderDone();
  }
  state.phase = 'banner';
  state.banner = {
    kind: 'caught', species, kg, value: entry.baseValue, bonus, timer: 2.6,
  };
  state.fight = null;
  splash(430, waterlineY(state) + 120, 42, 1.3);
  audio.caughtFanfare();
  audio.splash(true);
}

function snapLine() {
  state.snappedToday += 1;
  state.phase = 'banner';
  state.banner = { kind: 'snapped', species: state.target.species, kg: state.target.kg, timer: 2.2 };
  state.fight = null;
  audio.lineSnap();
  audio.splash();
}

function primaryPress() {
  audio.unlock();
  if (state.overlay) { state.overlay = null; return; }
  if (state.screen === 'title') {
    state.screen = 'play';
    setMessage('Lempar kail pertama: Space / klik. Jual hasil saat PASANG (x1,35)!', 3.4, '#ffd166');
    return;
  }
  if (state.screen === 'summary') { startNextDay(); return; }
  if (state.paused) { state.paused = false; return; }
  if (state.phase === 'idle') startCast();
  else if (state.phase === 'waiting') {
    if (state.nibbleDip > 0.35) {
      // Struck at a fake nibble: the fish was only tasting the bait.
      state.phase = 'idle';
      state.target = null;
      setMessage('Terlalu cepat! Itu cuma nibble palsu — ikan kabur. Tunggu pelampung tenggelam penuh!', 3.2, '#ff9e9e');
      audio.splash();
    } else {
      state.baitStock[state.baitIndex] += 1; // reeled back in, bait saved
      state.phase = 'idle';
      state.target = null;
      setMessage('Kail ditarik kembali, umpan selamat.', 1.8);
    }
  } else if (state.phase === 'bite') {
    hookFish();
  }
  // During fight, holding is the input; a fresh press does nothing extra.
}

function sellNow() {
  const totals = basketTotals(state.log, state.tide.priceMult);
  if (totals.count === 0) {
    setMessage('Keranjang kosong — tangkap dulu, baru jual!', 2.4, '#ffd166');
    return;
  }
  sellBasket(state.log, state.tide.priceMult);
  state.coins += totals.value;
  audio.coinChime();
  setMessage(
    `Terjual ${totals.count} ekor (${formatKg(totals.kg)}) = ${formatRupiah(totals.value)} pada harga ${state.tide.name} x${state.tide.priceMult.toFixed(2)}!`,
    3.4, '#7be495',
  );
}

function moveToSpot(index) {
  if (index === state.spotIndex) { state.overlay = null; return; }
  if (state.phase === 'fight' || state.phase === 'bite' || state.phase === 'casting') {
    setMessage('Selesaikan dulu ikan ini sebelum pindah spot!', 2.2, '#ffd166');
    return;
  }
  if (state.phase === 'waiting') state.baitStock[state.baitIndex] += 1;
  state.phase = 'idle';
  state.target = null;
  state.spotIndex = index;
  state.spot = SPOTS[index];
  state.overlay = null;
  setMessage(`Pindah ke ${state.spot.name} — kedalaman ${spotDepthNow(state.spot, state.tide.depthOffset).toFixed(1).replace('.', ',')} m. ${state.spot.desc}.`, 3);
}

function startNextDay() {
  state.day += 1;
  state.dayMinutes = DAY_START_MINUTES;
  state.log.today = [];
  state.log.basket = [];
  state.log.soldTodayValue = 0;
  state.log.soldTodayCount = 0;
  state.orders = createOrders(rng, state.day);
  state.caughtToday = 0;
  state.snappedToday = 0;
  state.phase = 'idle';
  state.target = null;
  state.fight = null;
  state.screen = 'play';
  setMessage(`Hari ${state.day} di pasar apung. Target ${formatRupiah(DAILY_TARGET)} sebelum 18:30!`, 3.2, '#ffd166');
}

function closeDay() {
  if (state.log.basket.length > 0) {
    const totals = sellBasket(state.log, state.tide.priceMult);
    state.coins += totals.value;
  }
  state.dayWorthAtClose = state.log.soldTodayValue;
  state.screen = 'summary';
  state.overlay = null;
  audio.coinChime();
}

// ---------- per-frame update ----------

function update(dt) {
  state.time += dt;
  for (const p of state.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (shotMode || state.paused || state.overlay || state.screen !== 'play') return;

  state.elapsed += dt;
  state.tide = tideAt(state.elapsed);
  if (state.tide.name !== state.lastTideName) {
    state.lastTideName = state.tide.name;
    const notes = {
      SURUT: 'SURUT — air dangkal, harga jual x0,85. Ikan dasar aktif!',
      NAIK: 'Air NAIK — arus masuk, harga normal x1,00.',
      PASANG: 'PASANG! Perahu pembeli datang — harga jual x1,35, jual sekarang (T)!',
    };
    setMessage(notes[state.tide.name], 3.2, state.tide.name === 'PASANG' ? '#7be495' : '#ffffff');
    if (state.tide.name === 'PASANG') audio.coinChime();
  }
  state.dayMinutes += dt * GAME_MINUTES_PER_SECOND;
  state.weatherTimer -= dt;
  if (state.weatherTimer <= 0) {
    state.weatherTimer = 45 + rng() * 25;
    const roll = rng();
    state.weatherIndex = roll < 0.42 ? 0 : roll < 0.68 ? 1 : roll < 0.86 ? 2 : 3;
    state.weather = WEATHERS[state.weatherIndex];
    setMessage(`Cuaca berubah: ${state.weather.name} (gigitan x${state.weather.bite.toFixed(2)})`, 2.6);
  }
  if (state.dayMinutes >= DAY_END_MINUTES && state.phase !== 'fight') {
    closeDay();
    return;
  }

  if (state.phase === 'casting') {
    state.castTimer -= dt;
    if (state.castTimer <= 0) beginWaiting();
  } else if (state.phase === 'waiting') {
    state.biteIn -= dt;
    state.nibbleTimer -= dt;
    if (state.nibbleTimer <= 0 && state.biteIn > 0.55) {
      state.nibbleTimer = 0.9 + rng() * 1.5;
      state.nibbleDip = 1;
      audio.nibble();
    }
    state.nibbleDip = Math.max(0, state.nibbleDip - dt * 2.6);
    if (state.biteIn <= 0) {
      state.phase = 'bite';
      state.biteWindow = 0.95;
      splash(state.bobber.x, state.bobber.y + 4, 18, 0.9);
      audio.biteAlarm();
    }
  } else if (state.phase === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      state.phase = 'idle';
      setMessage('Lepas! Ikan menelan umpan lalu pergi. Sentak saat pelampung tenggelam penuh.', 3, '#ff9e9e');
      state.target = null;
      audio.splash();
    }
  } else if (state.phase === 'fight' && state.fight) {
    const reeling = input.isReeling();
    if (reeling) audio.reelClick(performance.now());
    const event = updateFight(state.fight, dt, reeling);
    if (event === 'warning') audio.surgeWarning();
    else if (event === 'surge') {
      audio.splash(true);
      splash(state.fight.fishX, waterlineY(state) + 118, 26, 1.2);
    } else if (event === 'caught') landCatch();
    else if (event === 'snapped') snapLine();
  } else if (state.phase === 'banner' && state.banner) {
    state.banner.timer -= dt;
    if (state.banner.timer <= 0) {
      state.banner = null;
      state.phase = 'idle';
      state.target = null;
    }
  }
}

// ---------- drawing ----------

function rodBend() {
  if (state.phase === 'fight' && state.fight) {
    return Math.min(1, 0.25 + (state.fight.tension / 100) * 0.75);
  }
  if (state.phase === 'bite') return 0.5;
  if (state.phase === 'casting') return 0.35 + Math.sin((0.65 - state.castTimer) / 0.65 * Math.PI) * 0.3;
  if (state.phase === 'banner') return 0.3;
  return 0.14;
}

function fishLengthForKg(kg) {
  return Math.min(255, 118 + kg * 17);
}

function drawWorld() {
  drawScene(ctx, state, state.time);
  const horizon = waterlineY(state);
  // Ambient shadows of this spot's own species gliding under the surface.
  const locals = SPECIES.filter((s) => s.spot === state.spotIndex);
  for (let i = 0; i < 3; i += 1) {
    const species = locals[(i + state.day) % locals.length];
    const sx = 430 + ((state.time * (16 + i * 7) + i * 260) % 460);
    const sy = horizon + 88 + i * 62 + Math.sin(state.time * 1.4 + i * 2) * 7;
    drawFishShadow(ctx, sx, sy, 96 + i * 22, species, 0.30);
  }
  const tip = drawSampanAndRod(ctx, state, state.time, rodBend());

  if (state.phase === 'casting') {
    const t = 1 - state.castTimer / 0.65;
    const bx = tip.x + (state.bobber.x - tip.x) * t;
    const by = tip.y + (state.bobber.y - tip.y) * t - Math.sin(t * Math.PI) * 120;
    drawFishingLine(ctx, tip, { x: bx, y: by }, 0.15, state.time);
    drawBobber(ctx, bx, by, 0, state.time);
  } else if (state.phase === 'waiting' || state.phase === 'bite') {
    const dip = state.phase === 'bite' ? 1 : state.nibbleDip * 0.55;
    // The approaching fish is visible under the bobber before it strikes.
    if (state.target) {
      const approach = state.phase === 'bite' ? 0 : Math.min(1, 1 - state.biteIn / 6);
      const fx = state.bobber.x + 120 - approach * 105;
      drawFishShadow(ctx, fx, state.bobber.y + 42, fishLengthForKg(state.target.kg) * 0.8, state.target.species, 0.42);
    }
    const bobberTop = drawBobber(ctx, state.bobber.x, state.bobber.y, dip, state.time);
    drawFishingLine(ctx, tip, bobberTop, state.phase === 'bite' ? 0.62 : 0.18, state.time);
    if (state.phase === 'bite') drawBiteAlarm(state.bobber.x, state.bobber.y);
  } else if (state.phase === 'fight' && state.fight) {
    const fight = state.fight;
    const len = fishLengthForKg(fight.kg);
    const angle = -0.22 - fight.leap * 0.5 + Math.sin(state.time * 9) * 0.05;
    const mouth = { x: fight.fishX + Math.cos(angle) * len * 0.48, y: fight.fishY + Math.sin(angle) * len * 0.48 };
    drawFishingLine(ctx, tip, mouth, fight.tension / 100, state.time);
    // Water sheet over the lower body sells the leap out of the canal.
    drawFish(ctx, fight.fishX, fight.fishY, len, angle, fight.species, { swimPhase: state.time * 6 });
    splashTrail(fight);
    drawFishNamePlate(ctx, fight);
    drawTensionMeter(ctx, fight, 196, 636, 500);
  } else if (state.phase === 'banner' && state.banner) {
    drawBannerFish(tip);
  } else {
    // Idle: line rests to a bobber beside the sampan, ready to cast.
    const rest = { x: 560, y: horizon + 108 };
    const bobberTop = drawBobber(ctx, rest.x, rest.y, 0, state.time);
    drawFishingLine(ctx, tip, bobberTop, 0.1, state.time);
  }
  drawSplashParticles(ctx, state.particles);
  drawTitleRibbon();
  drawPromptBar();
  if (state.message && state.time < state.message.until) drawMessage();
  if (state.paused) drawCentreCard('JEDA', ['Tekan P atau Space untuk lanjut memancing.']);
}

let lastTrailAt = 0;
function splashTrail(fight) {
  if (state.time - lastTrailAt < 0.12 || shotMode) return;
  lastTrailAt = state.time;
  splash(fight.fishX, waterlineY(state) + 120, fight.state === 'surge' ? 7 : 3, 0.8);
}

function drawBiteAlarm(x, y) {
  const pulse = 1 + Math.sin(state.time * 16) * 0.12;
  ctx.save();
  ctx.translate(x + 34, y - 74);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 15);
  ctx.restore();
}

function drawBannerFish(tip) {
  const banner = state.banner;
  const horizon = waterlineY(state);
  if (banner.kind === 'caught') {
    const len = fishLengthForKg(banner.kg);
    const fx = 548;
    const fy = horizon + 66 + Math.sin(state.time * 5) * 6;
    drawFishingLine(ctx, tip, { x: fx + len * 0.42, y: fy - 18 }, 0.55, state.time);
    drawFish(ctx, fx, fy, len, -0.34, banner.species, { swimPhase: state.time * 6 });
    const lines = [
      `DAPAT! ${banner.species.name} ${formatKg(banner.kg)}`,
      `Nilai ${formatRupiah(banner.value)}${banner.bonus ? ` + bonus pesanan ${formatRupiah(banner.bonus)}` : ''} — masuk keranjang!`,
    ];
    drawCentreCard(lines[0], [lines[1]], '#0b5d3b');
  } else {
    drawCentreCard(
      `SENAR PUTUS! ${banner.species.short} ${formatKg(banner.kg)} kabur`,
      ['Lepas Space saat ikan surge agar tegangan tidak penuh.'],
      '#7e2418',
    );
  }
}

function drawTitleRibbon() {
  ctx.save();
  ctx.fillStyle = 'rgba(7,48,56,0.78)';
  roundRect(ctx, 16, 14, 472, 76, 14); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
  roundRect(ctx, 16, 14, 472, 76, 14); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PANEN PASANG', 34, 54);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('24 spesies • 5 spot • 6 umpan • pasang-surut 90 detik', 34, 79);
  ctx.restore();
}

function drawPromptBar() {
  if (state.screen !== 'play' || state.overlay || state.phase === 'fight' || state.phase === 'banner') return;
  const prompts = {
    idle: 'SPACE / KLIK = lempar kail    1-5 spot    Q/E umpan    B toko    J buku    T jual',
    casting: 'Kail meluncur...',
    waiting: 'Baca pelampung: sentakan kecil = nibble palsu, tenggelam penuh + tanda ! = SENTAK!',
    bite: 'SENTAK SEKARANG! Tekan SPACE / KLIK!',
  };
  const text = prompts[state.phase];
  if (!text) return;
  ctx.save();
  ctx.font = 'bold 18px system-ui, sans-serif';
  const w = Math.min(SCENE_W - 32, ctx.measureText(text).width + 36);
  const x = (SCENE_W - w) / 2;
  const y = 664;
  ctx.fillStyle = state.phase === 'bite' ? 'rgba(180,30,40,0.92)' : 'rgba(7,48,56,0.85)';
  roundRect(ctx, x, y, w, 40, 12); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(text, SCENE_W / 2, y + 27);
  ctx.restore();
}

function drawMessage() {
  ctx.save();
  ctx.font = 'bold 19px system-ui, sans-serif';
  const w = Math.min(SCENE_W - 40, ctx.measureText(state.message.text).width + 40);
  const x = (SCENE_W - w) / 2;
  ctx.fillStyle = 'rgba(7,48,56,0.88)';
  roundRect(ctx, x, 104, w, 42, 12); ctx.fill();
  ctx.fillStyle = state.message.colour;
  ctx.textAlign = 'center';
  ctx.fillText(state.message.text, SCENE_W / 2, 132);
  ctx.restore();
}

function drawCentreCard(title, lines, colour = '#073038') {
  ctx.save();
  const w = 640;
  const h = 64 + lines.length * 30;
  const x = (SCENE_W - w) / 2;
  const y = 196;
  ctx.fillStyle = colour;
  ctx.globalAlpha = 0.94;
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, SCENE_W / 2, y + 44);
  ctx.font = '18px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, SCENE_W / 2, y + 80 + i * 30));
  ctx.restore();
}

// ---------- permanent right-hand ledger panel ----------

function drawHudPanel() {
  const x = SCENE_W;
  const w = 1280 - SCENE_W;
  const grad = ctx.createLinearGradient(x, 0, 1280, 720);
  grad.addColorStop(0, '#0a3d42');
  grad.addColorStop(1, '#06282e');
  ctx.fillStyle = grad;
  ctx.fillRect(x, 0, w, 720);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x, 0, 4, 720);
  const left = x + 20;
  const right = 1280 - 20;
  ctx.textAlign = 'left';

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.fillText('PANEN PASANG', left, 38);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#bfe8dd';
  ctx.fillText('The Floating-Market Fisher', left, 60);

  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Hari ${state.day} • ${clockLabel(state.dayMinutes)} • ${state.weather.name}`, left, 90);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`${state.spotIndex + 1}. ${state.spot.name} (${state.spot.en})`, left, 114);

  drawTideGauge(left, 128, w - 40);

  // Buku Panen ledger: the counted catch and what the day is worth.
  const totals = todayTotals(state.log, state.tide.priceMult);
  const boxY = 216;
  ctx.fillStyle = 'rgba(255,248,225,0.97)';
  roundRect(ctx, left, boxY, w - 40, 148, 14); ctx.fill();
  ctx.fillStyle = '#5a3a00';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('BUKU PANEN', left + 16, boxY + 30);
  ctx.font = 'bold 31px system-ui, sans-serif';
  ctx.fillStyle = '#0b5d3b';
  ctx.fillText(`${totals.count} ekor • ${formatKg(totals.kg)}`, left + 16, boxY + 68);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#333333';
  ctx.fillText(`Keranjang: ${totals.basketCount} ekor = ${formatRupiah(totals.basketValue)}`, left + 16, boxY + 96);
  ctx.fillText(`Nilai hari ini: ${formatRupiah(totals.dayWorth)}`, left + 16, boxY + 122);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8a5a00';
  ctx.fillText(`Uang ${formatRupiah(state.coins)}`, right - 16, boxY + 30);
  ctx.textAlign = 'left';
  // Daily target bar.
  const targetT = Math.min(1, totals.dayWorth / DAILY_TARGET);
  ctx.fillStyle = '#d8c9a3';
  roundRect(ctx, left + 16, boxY + 130, w - 72, 10, 5); ctx.fill();
  ctx.fillStyle = '#2fbf71';
  if (targetT > 0) { roundRect(ctx, left + 16, boxY + 130, (w - 72) * targetT, 10, 5); ctx.fill(); }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`Target ${formatRupiah(DAILY_TARGET)} • ${speciesDiscovered(state.log)}/24 spesies`, left, boxY + 168);
  const recent = recentCatchLines(state.log, 3);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#d7f0e8';
  if (recent.length === 0) ctx.fillText('Belum ada tangkapan — lempar kail!', left, boxY + 194);
  recent.forEach((line, i) => ctx.fillText(`• ${line}`, left, boxY + 194 + i * 23));

  const gearY = boxY + 194 + 3 * 23 + 12;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`Umpan: ${BAITS[state.baitIndex].name} x${state.baitStock[state.baitIndex]} (Q/E)`, left, gearY);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#d7f0e8';
  const gearNames = ['Bambu', 'Lentur', 'Ulin', 'Master'];
  ctx.fillText(
    `Joran ${gearNames[state.gearOwned.rod]} • Reel Lv${state.gearOwned.reel} • Senar Lv${state.gearOwned.line}`,
    left, gearY + 24,
  );

  const activeOrders = state.orders.filter((o) => !o.done).slice(0, 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('Pesanan pasar:', left, gearY + 52);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  activeOrders.forEach((order, i) => {
    ctx.fillText(
      `${order.species.short} ${order.got}/${order.need} sblm ${order.beforePhase} +${formatRupiah(order.bonus)}`,
      left, gearY + 76 + i * 22,
    );
  });

  // Clickable buttons: shop, journal, sell.
  const btnY = 622;
  const btnW = (w - 40 - 16) / 3;
  const buttonsDef = [
    ['TOKO (B)', 'shop'], ['BUKU (J)', 'journal'], ['JUAL (T)', 'sell'],
  ];
  buttonsDef.forEach(([label, action], i) => {
    const bx = left + i * (btnW + 8);
    ctx.fillStyle = action === 'sell' ? '#b7791f' : '#116b63';
    roundRect(ctx, bx, btnY, btnW, 40, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
    roundRect(ctx, bx, btnY, btnW, 40, 10); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + btnW / 2, btnY + 26);
    ctx.textAlign = 'left';
    state.buttons.push({ x: bx, y: btnY, w: btnW, h: 40, action });
  });
  // Spot tabs 1-5.
  const tabY = 672;
  const tabW = (w - 40 - 32) / 5;
  SPOTS.forEach((spot, i) => {
    const bx = left + i * (tabW + 8);
    ctx.fillStyle = i === state.spotIndex ? '#ffd166' : 'rgba(255,255,255,0.14)';
    roundRect(ctx, bx, tabY, tabW, 34, 8); ctx.fill();
    ctx.fillStyle = i === state.spotIndex ? '#4a2f00' : '#ffffff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1}`, bx + tabW / 2, tabY + 23);
    ctx.textAlign = 'left';
    state.buttons.push({ x: bx, y: tabY, w: tabW, h: 34, action: 'spot', index: i });
  });
}

function drawTideGauge(x, y, w) {
  const tide = state.tide;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`PASANG-SURUT: ${tide.name}`, x, y + 18);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7be495';
  ctx.fillText(`harga x${tide.priceMult.toFixed(2)}`, x + w, y + 18);
  ctx.textAlign = 'left';
  const segW = w / 3;
  const colours = ['#c98a3d', '#2a9d8f', '#118ab2'];
  const labels = ['SURUT', 'NAIK', 'PASANG'];
  labels.forEach((label, i) => {
    ctx.fillStyle = colours[i];
    ctx.globalAlpha = i === tide.index ? 1 : 0.38;
    roundRect(ctx, x + i * segW + 2, y + 28, segW - 4, 26, 7); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + i * segW + segW / 2, y + 47);
    ctx.textAlign = 'left';
  });
  // Marker travelling the 90-second cycle.
  const markerX = x + (tide.inCycle / 90) * w;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(markerX, y + 40);
  ctx.lineTo(markerX - 6, y + 29);
  ctx.lineTo(markerX + 6, y + 29);
  ctx.closePath();
  ctx.fill();
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#d7f0e8';
  const depth = spotDepthNow(state.spot, tide.depthOffset).toFixed(1).replace('.', ',');
  ctx.fillText(`Kedalaman ${depth} m • ${tide.phase.note}`, x, y + 74);
}

// ---------- overlays: spots, title, summary ----------

function drawSpotsOverlay() {
  const x = 18;
  const y = 104;
  const w = 742;
  const h = 556;
  ctx.save();
  ctx.fillStyle = 'rgba(7,48,56,0.95)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('5 SPOT MANCING — klik / tombol 1-5', x + 22, y + 42);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#bfe8dd';
  ctx.fillText(`Fase ${state.tide.name} mengubah kedalaman & ikan yang aktif di tiap spot.`, x + 22, y + 68);
  SPOTS.forEach((spot, i) => {
    const cy = y + 86 + i * 92;
    const active = i === state.spotIndex;
    ctx.fillStyle = active ? 'rgba(255,209,102,0.28)' : 'rgba(255,255,255,0.09)';
    roundRect(ctx, x + 18, cy, w - 36, 82, 12); ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
      roundRect(ctx, x + 18, cy, w - 36, 82, 12); ctx.stroke();
    }
    ctx.fillStyle = spot.water;
    ctx.beginPath(); ctx.arc(x + 56, cy + 41, 25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1}`, x + 56, cy + 50);
    ctx.textAlign = 'left';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(`${spot.name} — ${spot.en}${active ? '  (di sini)' : ''}`, x + 96, cy + 32);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    const depth = spotDepthNow(spot, state.tide.depthOffset).toFixed(1).replace('.', ',');
    ctx.fillText(
      `Kedalaman ${depth} m • arus ${spot.current.toFixed(1).replace('.', ',')} • gigitan x${spot.bite.toFixed(2)} • ${spot.desc}`,
      x + 96, cy + 58,
    );
    const locals = SPECIES.filter((s) => s.spot === i).map((s) => s.short).join(', ');
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#d7f0e8';
    ctx.fillText(locals, x + 96, cy + 78);
    state.buttons.push({ x: x + 18, y: cy, w: w - 36, h: 82, action: 'spot', index: i });
  });
  ctx.restore();
}

function drawTitleScreen() {
  ctx.save();
  const x = 96;
  const y = 150;
  const w = 700;
  const h = 404;
  ctx.fillStyle = 'rgba(7,48,56,0.93)';
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.5;
  roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.fillText('PANEN PASANG', x + w / 2, y + 62);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('The Floating-Market Fisher — nelayan pasar apung Nusantara', x + w / 2, y + 94);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#eafaf3';
  const lines = [
    'Pasang-surut 90 detik menentukan segalanya: kedalaman,',
    'spesies yang aktif, dan harga jual di pasar (PASANG = x1,35).',
    '',
    '24 spesies • 5 spot • 6 umpan • 4 cuaca • 12 barang toko',
    '6 pesanan pasar per hari • target Rp 1.000.000 sebelum 18:30',
    '',
    'SPACE lempar & sentak • tahan SPACE gulung, lepas saat SURGE',
    '1-5 spot • Q/E umpan • B toko • J Buku Panen • T jual • M suara',
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 134 + i * 29));
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#7be495';
  ctx.fillText('Klik / SPACE untuk mulai hari di pasar', x + w / 2, y + h - 26);
  ctx.restore();
}

function drawSummary() {
  const totals = todayTotals(state.log, state.tide.priceMult);
  const won = state.dayWorthAtClose >= DAILY_TARGET;
  drawCentreCard(
    won ? `TARGET TERCAPAI, HARI ${state.day}!` : `Pasar tutup — hari ${state.day} selesai`,
    [
      `Tangkapan terhitung: ${totals.count} ekor • ${formatKg(totals.kg)}`,
      `Nilai hari ini: ${formatRupiah(state.dayWorthAtClose)} (target ${formatRupiah(DAILY_TARGET)})`,
      `Senar putus: ${state.snappedToday} kali • Uang: ${formatRupiah(state.coins)}`,
      `Buku Panen: ${speciesDiscovered(state.log)} dari 24 spesies terkumpul`,
      'SPACE / klik untuk hari berikutnya',
    ],
    won ? '#0b5d3b' : '#073038',
  );
}

function render() {
  state.buttons = [];
  ctx.clearRect(0, 0, 1280, 720);
  drawWorld();
  drawHudPanel();
  if (state.screen === 'title') drawTitleScreen();
  if (state.screen === 'summary') drawSummary();
  if (state.overlay === 'shop') drawShop(ctx, state, 18, 96, 742, 600, state.buttons);
  if (state.overlay === 'journal') drawJournal(ctx, state.log, 18, 96, 742, 600);
  if (state.overlay === 'spots') drawSpotsOverlay();
}

// ---------- input wiring ----------

const input = attachInput(canvas, {
  onPrimaryPress: primaryPress,
  onCanvasPress(x, y) {
    audio.unlock();
    const button = hitButton(state.buttons, x, y);
    if (button) {
      if (button.action === 'shop') state.overlay = state.overlay === 'shop' ? null : 'shop';
      else if (button.action === 'journal') state.overlay = state.overlay === 'journal' ? null : 'journal';
      else if (button.action === 'sell') sellNow();
      else if (button.action === 'spot') moveToSpot(button.index);
      else if (button.action === 'buy') {
        const result = buyItem(state, button.item);
        setMessage(result, 2.4, result.includes('dibeli') ? '#7be495' : '#ffd166');
        if (result.includes('dibeli')) audio.coinChime();
      }
      return;
    }
    primaryPress();
  },
  onSpotKey(index) {
    if (state.screen === 'play') moveToSpot(index);
  },
  onBaitCycle(dir) {
    if (state.phase !== 'idle' && state.screen === 'play') {
      setMessage('Ganti umpan hanya saat kail belum dilempar.', 2, '#ffd166');
      return;
    }
    state.baitIndex = (state.baitIndex + dir + BAITS.length) % BAITS.length;
    setMessage(`Umpan: ${BAITS[state.baitIndex].name} x${state.baitStock[state.baitIndex]} — ${BAITS[state.baitIndex].desc}`, 2.4);
  },
  onToggleShop() {
    if (state.screen === 'play') state.overlay = state.overlay === 'shop' ? null : 'shop';
  },
  onToggleJournal() {
    if (state.screen === 'play') state.overlay = state.overlay === 'journal' ? null : 'journal';
  },
  onSellBasket() {
    if (state.screen === 'play') sellNow();
  },
  onToggleMute() {
    state.muted = audio.toggleMute();
    setMessage(state.muted ? 'Suara mati (M untuk hidupkan)' : 'Suara hidup', 1.8);
  },
  onTogglePause() {
    if (state.screen === 'play') state.paused = !state.paused;
  },
  onRestartDay() {
    if (state.screen === 'play') {
      state.dayMinutes = DAY_START_MINUTES;
      state.phase = 'idle';
      state.fight = null;
      state.target = null;
      setMessage('Hari diulang dari 05:30 (tangkapan & uang tetap).', 2.4);
    }
  },
  onConfirm() { primaryPress(); },
  onClosePanels() { state.overlay = null; },
});

// ---------- deterministic shot scenes (?shot=cover|spots|shop|journal) ----------

function presetLedger(catches) {
  state.log = createCatchLog();
  for (const [id, kg] of catches) recordCatch(state.log, speciesById(id), kg);
  state.caughtToday = catches.length;
}

function setupShot(name) {
  state.screen = 'play';
  state.gearOwned = { rod: 1, reel: 1, line: 1 };
  state.baitStock = [10, 7, 9, 5, 4, 2];
  state.orders = createOrders(mulberry32(99), 1);
  state.orders[0].got = Math.min(1, state.orders[0].need - 1);
  state.time = 12.4;
  if (name === 'cover') {
    state.spotIndex = 4; state.spot = SPOTS[4];
    state.dayMinutes = 10 * 60 + 20;
    state.weatherIndex = 0; state.weather = WEATHERS[0];
    state.elapsed = 72; state.tide = tideAt(72); state.lastTideName = 'PASANG';
    state.coins = 384000;
    state.baitIndex = 5;
    presetLedger([
      ['patin-pasar', 3.0], ['bandeng', 2.4], ['gabus', 2.0], ['bawal', 1.6],
      ['lele', 1.8], ['mujair', 0.9], ['belanak', 0.7],
    ]);
    const species = speciesById('arwana-emas');
    state.target = { species, kg: 4.8 };
    state.phase = 'fight';
    state.fight = createFight(species, 4.8, gearStats(state.gearOwned), mulberry32(7));
    state.fight.distance = 42;
    state.fight.tension = 68;
    state.fight.state = 'surge';
    state.fight.stateTime = 0.45;
    state.fight.leap = 0.92;
    state.fight.fishX = 636;
    state.fight.fishY = 492;
    splash(636, waterlineY(state) + 118, 34, 1.25);
    for (const p of state.particles) { p.y -= rng() * 46; p.life = 0.9; }
  } else if (name === 'spots') {
    state.spotIndex = 1; state.spot = SPOTS[1];
    state.dayMinutes = 16 * 60 + 40;
    state.weatherIndex = 2; state.weather = WEATHERS[2];
    state.elapsed = 42; state.tide = tideAt(42); state.lastTideName = 'NAIK';
    state.coins = 265000;
    state.baitIndex = 1;
    presetLedger([['bandeng', 2.1], ['kakap', 2.8], ['belanak', 1.2], ['gabus', 1.6], ['mujair', 0.9]]);
    state.phase = 'waiting';
    state.target = { species: speciesById('kakap'), kg: 3.4 };
    state.biteIn = 2.4;
    state.bobber = { x: 818, y: waterlineY(state) + 118 };
    state.overlay = 'spots';
  } else if (name === 'shop') {
    state.spotIndex = 4; state.spot = SPOTS[4];
    state.dayMinutes = 11 * 60 + 5;
    state.weatherIndex = 0; state.weather = WEATHERS[0];
    state.elapsed = 70; state.tide = tideAt(70); state.lastTideName = 'PASANG';
    state.coins = 845000;
    state.baitIndex = 5;
    presetLedger([
      ['patin-pasar', 3.0], ['bandeng', 2.4], ['gabus', 2.0], ['bawal', 1.6],
      ['lele', 1.8], ['mujair', 0.9], ['belanak', 0.7],
    ]);
    state.phase = 'waiting';
    state.target = { species: speciesById('bawal'), kg: 1.9 };
    state.biteIn = 3.1;
    state.bobber = { x: 818, y: waterlineY(state) + 118 };
    state.overlay = 'shop';
  } else if (name === 'journal') {
    state.spotIndex = 3; state.spot = SPOTS[3];
    state.dayMinutes = 9 * 60 + 15;
    state.weatherIndex = 1; state.weather = WEATHERS[1];
    state.elapsed = 44; state.tide = tideAt(44); state.lastTideName = 'NAIK';
    state.coins = 512000;
    state.baitIndex = 4;
    presetLedger([
      ['gabus', 1.9], ['lele', 2.6], ['sepat', 0.5], ['kakap', 3.8],
      ['kerapu-bakau', 2.9], ['sembilang', 2.2], ['ekor-kuning', 1.5],
      ['mas-kawah', 2.7], ['patin-danau', 4.6], ['jelawat', 3.1], ['belut', 3.3],
      ['mujair', 1.1], ['belanak', 1.3], ['nila', 1.4], ['baronang', 1.2],
      ['bawal', 1.8], ['bandeng', 2.4],
    ]);
    // The journal remembers 17 species; today itself holds the last six,
    // with earlier sales already banked at the high-tide price.
    const sold = state.log.basket.splice(0, state.log.basket.length - 6);
    state.log.today = state.log.today.slice(-6);
    state.log.soldTodayValue = 412000;
    state.log.soldTodayCount = sold.length;
    state.caughtToday = 6;
    state.phase = 'waiting';
    state.target = { species: speciesById('arwana-perak'), kg: 3.9 };
    state.biteIn = 2.8;
    state.bobber = { x: 818, y: waterlineY(state) + 118 };
    state.overlay = 'journal';
  }
}

if (shotMode) setupShot(shotMode);

// Handle for playtests: read the live state, never needed by players.
window.__panenPasang = state;
window.__panenPasangApi = { primaryPress, sellNow, moveToSpot, startCast, SHOP_ITEMS, SPECIES };

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  update(dt);
  render();
  if (shotMode) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
