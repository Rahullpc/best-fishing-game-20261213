// catch-log.js — Buku Panen, the harvest book. Every catch is counted:
// the basket (count, kilos, rupiah value at today's tide price), a log
// per species with records, and the journal grid of all 24 species.

import { SPECIES, rarityLabel } from './data-species.js';
import { formatKg, formatRupiah } from './tide-clock.js';
import { drawFish } from './render-fish.js';
import { roundRect } from './fight.js';

export function createCatchLog() {
  return {
    basket: [], // { species, kg, baseValue } not yet sold
    today: [], // every catch today, sold or not
    perSpecies: new Map(), // id -> { count, bestKg }
    soldTodayValue: 0,
    soldTodayCount: 0,
  };
}

export function recordCatch(log, species, kg) {
  const entry = { species, kg, baseValue: Math.round(kg * species.price) };
  log.basket.push(entry);
  log.today.push(entry);
  const rec = log.perSpecies.get(species.id) || { count: 0, bestKg: 0 };
  rec.count += 1;
  rec.bestKg = Math.max(rec.bestKg, kg);
  log.perSpecies.set(species.id, rec);
  return entry;
}

export function basketTotals(log, priceMult) {
  const count = log.basket.length;
  const kg = log.basket.reduce((sum, e) => sum + e.kg, 0);
  const baseValue = log.basket.reduce((sum, e) => sum + e.baseValue, 0);
  return { count, kg, baseValue, value: Math.round(baseValue * priceMult) };
}

export function todayTotals(log, priceMult) {
  const basket = basketTotals(log, priceMult);
  return {
    count: log.today.length,
    kg: log.today.reduce((sum, e) => sum + e.kg, 0),
    basketCount: basket.count,
    basketKg: basket.kg,
    basketValue: basket.value,
    dayWorth: basket.value + log.soldTodayValue,
  };
}

export function sellBasket(log, priceMult) {
  const totals = basketTotals(log, priceMult);
  log.soldTodayValue += totals.value;
  log.soldTodayCount += totals.count;
  log.basket = [];
  return totals;
}

export function speciesDiscovered(log) {
  return log.perSpecies.size;
}

// The journal overlay: all 24 species in a grid, caught ones in colour
// with count and record, the rest as silhouettes still to hunt.
export function drawJournal(ctx, log, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,44,50,0.94)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`BUKU PANEN — ${speciesDiscovered(log)} dari 24 spesies`, x + 20, y + 38);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#bfe8dd';
  ctx.fillText('Tangkapan terhitung per spesies + rekor terberat. J / Esc untuk tutup.', x + 20, y + 62);

  const cols = 4;
  const cellW = (w - 40) / cols;
  const cellH = (h - 92) / 6;
  SPECIES.forEach((species, i) => {
    const cx = x + 20 + (i % cols) * cellW;
    const cy = y + 76 + Math.floor(i / cols) * cellH;
    const rec = log.perSpecies.get(species.id);
    ctx.fillStyle = rec ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, cx + 3, cy + 3, cellW - 6, cellH - 6, 10); ctx.fill();
    drawFish(ctx, cx + cellW / 2, cy + 25, 74, 0, species, { silhouette: !rec, flip: false });
    ctx.textAlign = 'center';
    ctx.fillStyle = rec ? '#ffffff' : '#7fa8a0';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(rec ? species.short : '???', cx + cellW / 2, cy + cellH - 24);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = rec ? '#ffd166' : '#5d857c';
    ctx.fillText(
      rec ? `${rec.count} ekor • rekor ${formatKg(rec.bestKg)}` : rarityLabel(species.rarity),
      cx + cellW / 2, cy + cellH - 6,
    );
  });
  ctx.restore();
}

// Compact recent-catch lines for the permanent right-hand ledger panel.
export function recentCatchLines(log, limit) {
  return log.today.slice(-limit).reverse().map(
    (e) => `${e.species.short} ${formatKg(e.kg)} — ${formatRupiah(e.baseValue)}`,
  );
}
