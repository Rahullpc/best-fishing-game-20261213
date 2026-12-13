// tide-clock.js — one strong idea runs the whole game: the tide.
// A 90-second cycle of SURUT (low) -> NAIK (rising) -> PASANG (high)
// changes the water depth, which species bite, and the price the buyer
// boats pay at the floating market. The market day runs 05:30-18:30.

export const TIDE_CYCLE_SECONDS = 90;
export const TIDE_PHASES = [
  { name: 'SURUT', en: 'Low tide', depthOffset: -0.9, priceMult: 0.85, note: 'harga turun' },
  { name: 'NAIK', en: 'Rising tide', depthOffset: 0.1, priceMult: 1.0, note: 'ikan aktif' },
  { name: 'PASANG', en: 'High tide', depthOffset: 1.2, priceMult: 1.35, note: 'pembeli datang!' },
];

export const DAY_START_MINUTES = 5 * 60 + 30;
export const DAY_END_MINUTES = 18 * 60 + 30;
export const GAME_MINUTES_PER_SECOND = 1.3; // a full day in about 10 minutes

export function tideAt(elapsedSeconds) {
  const inCycle = ((elapsedSeconds % TIDE_CYCLE_SECONDS) + TIDE_CYCLE_SECONDS) % TIDE_CYCLE_SECONDS;
  const index = Math.min(2, Math.floor(inCycle / 30));
  const phase = TIDE_PHASES[index];
  return {
    index,
    phase,
    name: phase.name,
    inCycle,
    inPhase: inCycle - index * 30,
    phaseLeft: 30 - (inCycle - index * 30),
    depthOffset: phase.depthOffset,
    priceMult: phase.priceMult,
    // Smooth water level 0..1 for the gauge and the drawn waterline.
    level: 0.5 - 0.5 * Math.cos((inCycle / TIDE_CYCLE_SECONDS) * Math.PI * 2),
  };
}

export function clockLabel(dayMinutes) {
  const m = Math.max(0, Math.min(24 * 60 - 1, Math.floor(dayMinutes)));
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function sunHeight(dayMinutes) {
  const t = (dayMinutes - DAY_START_MINUTES) / (DAY_END_MINUTES - DAY_START_MINUTES);
  return Math.sin(Math.max(0, Math.min(1, t)) * Math.PI);
}

export function formatRupiah(value) {
  const rounded = Math.round(value);
  return `Rp ${rounded.toLocaleString('id-ID')}`;
}

export function formatKg(kg) {
  return `${kg.toFixed(1).replace('.', ',')} kg`;
}

// Deterministic seeded random so ?seed=7 shot scenes and playtests repeat.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
