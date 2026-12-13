// fight.js — the fight is read, not mashed. The fish surges on its own
// species pattern with a visible warning; reeling through a surge spikes
// the tension meter, letting go bleeds tension off but gives line back.
// Full tension snaps the line. Distance to the sampan decides the catch.

import { SURGE_PATTERNS, rarityLabel } from './data-species.js';
import { formatKg } from './tide-clock.js';

export function createFight(species, kg, gear, rng) {
  const pattern = SURGE_PATTERNS[species.surge];
  return {
    species,
    kg,
    pattern,
    distance: 100, // percent of line still out
    tension: 18,
    state: 'calm', // calm -> warning -> surge -> calm ...
    stateTime: 0,
    nextSurgeIn: pattern.every[0] + rng() * (pattern.every[1] - pattern.every[0]),
    surgeCount: 0,
    fishX: 640,
    fishY: 520,
    leap: 0,
    rng,
    gear,
  };
}

// Advance the fight; returns an event string: '', 'warning', 'surge',
// 'caught' or 'snapped'. Gear: rod power, reel speed, line strength.
export function updateFight(fight, dt, reeling) {
  const { species, pattern, gear } = fight;
  const heft = 0.65 + Math.min(1.5, fight.kg / 5); // heavy fish pull harder
  fight.stateTime += dt;
  let event = '';

  if (fight.state === 'calm') {
    fight.nextSurgeIn -= dt;
    if (fight.nextSurgeIn <= 0.55) {
      fight.state = 'warning';
      fight.stateTime = 0;
      event = 'warning';
    }
  } else if (fight.state === 'warning') {
    if (fight.stateTime >= 0.55) {
      fight.state = 'surge';
      fight.stateTime = 0;
      fight.surgeCount += 1;
      event = 'surge';
    }
  } else if (fight.state === 'surge') {
    if (fight.stateTime >= pattern.lasts) {
      fight.state = 'calm';
      fight.stateTime = 0;
      fight.nextSurgeIn = pattern.every[0] + fight.rng() * (pattern.every[1] - pattern.every[0]);
    }
  }

  const surging = fight.state === 'surge';
  if (reeling) {
    const reelRate = (9 + gear.reel * 2.6) * (surging ? 0.25 : 1);
    fight.distance -= reelRate * dt;
    const tensionRate = surging
      ? 46 * pattern.power * heft / gear.line
      : 11 * heft / gear.line;
    fight.tension += tensionRate * dt;
  } else {
    fight.tension -= 26 * dt;
    if (surging) fight.distance += 7.5 * pattern.power * heft * dt;
    else fight.distance += 0.8 * dt;
  }
  fight.tension = Math.max(0, Math.min(100, fight.tension));
  fight.distance = Math.max(0, Math.min(100, fight.distance));

  // The fish is dragged toward the sampan as distance falls, leaping when
  // it surges so the struggle is visible in the frame.
  const pull = 1 - fight.distance / 100;
  fight.fishX = 660 - pull * 330;
  fight.leap = surging ? Math.sin(Math.min(1, fight.stateTime / pattern.lasts) * Math.PI) : 0;
  fight.fishY = 528 - fight.leap * 74 - pull * 26;

  if (fight.tension >= 100) return 'snapped';
  if (fight.distance <= 0) return 'caught';
  return event;
}

// The big tension meter, drawn over the water where the eye already is.
export function drawTensionMeter(ctx, fight, x, y, w) {
  const t = fight.tension / 100;
  ctx.save();
  ctx.fillStyle = 'rgba(8,38,44,0.82)';
  roundRect(ctx, x - 12, y - 34, w + 24, 78, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const label = fight.state === 'surge'
    ? 'SURGE! LEPAS SPACE!'
    : fight.state === 'warning'
      ? 'Ikan mau lari... siap lepas!'
      : 'TAHAN SPACE = GULUNG';
  ctx.fillStyle = fight.state === 'calm' ? '#ffffff' : '#ffd166';
  ctx.fillText(label, x, y - 10);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Jarak ${Math.round(fight.distance)}%`, x + w, y - 10);
  // Track with green / amber / red zones and the live needle fill.
  ctx.fillStyle = '#123f3a';
  roundRect(ctx, x, y, w, 22, 8); ctx.fill();
  ctx.fillStyle = '#2fbf71'; roundRect(ctx, x, y, w * 0.55, 22, 8); ctx.fill();
  ctx.fillStyle = '#f2b134'; ctx.fillRect(x + w * 0.55, y, w * 0.25, 22);
  ctx.fillStyle = '#e63946'; ctx.fillRect(x + w * 0.8, y, w * 0.2, 22);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x + w * t, y, w * (1 - t), 22);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * t, y - 4);
  ctx.lineTo(x + w * t, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Tegangan senar ${Math.round(fight.tension)}% — penuh = putus!`, x, y + 42);
  ctx.restore();
}

// Name plate pinned to the hooked fish so a screenshot reads at a glance.
export function drawFishNamePlate(ctx, fight) {
  const text = `${fight.species.name.toUpperCase()} • ${formatKg(fight.kg)} • ${rarityLabel(fight.species.rarity)}`;
  ctx.save();
  ctx.font = 'bold 20px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 28;
  const x = Math.max(14, Math.min(892 - w - 14, fight.fishX - w / 2));
  const y = Math.max(96, fight.fishY - 118);
  ctx.fillStyle = 'rgba(90,45,0,0.88)';
  roundRect(ctx, x, y, w, 38, 10); ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 38, 10); ctx.stroke();
  ctx.fillStyle = '#fff7e0';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 26);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
