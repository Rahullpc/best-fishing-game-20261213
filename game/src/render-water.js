// render-water.js — the bright daytime floating market, drawn entirely in
// code: sunny canal sky, distant volcano, stilt houses, mangroves, gaudy
// trading boats with awnings and fruit piles, then the player's wooden
// sampan, bamboo rod and the line out to the fish. Deliberately NOT a
// lantern-lit night scene.

import { sunHeight } from './tide-clock.js';

export const SCENE_W = 892;
export const SCENE_H = 720;

export function waterlineY(state) {
  return 378 - state.tide.level * 20;
}

export function drawScene(ctx, state, time) {
  const spot = state.spot;
  const horizon = waterlineY(state);
  drawSky(ctx, state, horizon, time);
  drawMountains(ctx, state, horizon);
  drawStiltHouses(ctx, horizon, time);
  drawMangroves(ctx, state, horizon, time);
  drawWater(ctx, state, horizon, time);
  drawMarketBoats(ctx, state, horizon, time);
  if (state.spotIndex === 2) drawReefRocks(ctx, horizon, time);
  if (state.spotIndex === 0) drawBambooDock(ctx, horizon);
  if (state.weather.rain) drawRain(ctx, time);
}

function drawSky(ctx, state, horizon, time) {
  const warm = 1 - sunHeight(state.dayMinutes);
  const grad = ctx.createLinearGradient(0, 0, 0, horizon);
  grad.addColorStop(0, state.weather.cloud > 0.7 ? '#9fc4d4' : '#6ec6e8');
  grad.addColorStop(0.65, state.spot.sky);
  grad.addColorStop(1, warm > 0.55 ? '#ffd9a0' : '#e8f7ee');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE_W, horizon + 2);
  // Sun with a soft halo, travelling across the market day.
  const dayT = (state.dayMinutes - 330) / 780;
  const sunX = 90 + dayT * 700;
  const sunY = horizon - 70 - sunHeight(state.dayMinutes) * 190;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 95);
  halo.addColorStop(0, 'rgba(255,236,160,0.95)');
  halo.addColorStop(0.35, 'rgba(255,214,110,0.45)');
  halo.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 100, sunY - 100, 200, 200);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();
  // Drifting clouds; more of them when the weather turns.
  const cloudCount = 3 + Math.round(state.weather.cloud * 5);
  ctx.fillStyle = state.weather.rain ? 'rgba(210,222,230,0.92)' : 'rgba(255,255,255,0.92)';
  for (let i = 0; i < cloudCount; i += 1) {
    const cx = ((i * 173 + time * (4 + state.weather.wind * 9)) % (SCENE_W + 220)) - 110;
    const cy = 44 + (i % 3) * 42;
    const s = 0.8 + (i % 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s, cy + 5 * s, 38 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36 * s, cy + 6 * s, 34 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Birds over the canal.
  ctx.strokeStyle = 'rgba(30,60,70,0.75)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i += 1) {
    const bx = 140 + i * 130 + Math.sin(time * 0.7 + i) * 14;
    const by = 92 + (i % 3) * 30 + Math.cos(time * 1.3 + i * 2) * 5;
    const flap = Math.sin(time * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }
}

function drawMountains(ctx, state, horizon) {
  const crater = state.spotIndex === 3;
  ctx.fillStyle = 'rgba(90,130,150,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(150, horizon - 128);
  ctx.lineTo(300, horizon - 60);
  ctx.lineTo(470, horizon - (crater ? 205 : 150));
  if (crater) {
    ctx.lineTo(545, horizon - 178);
    ctx.lineTo(620, horizon - 205);
  }
  ctx.lineTo(760, horizon - 92);
  ctx.lineTo(SCENE_W, horizon - 130);
  ctx.lineTo(SCENE_W, horizon);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(70,110,95,0.75)';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(210, horizon - 72);
  ctx.lineTo(430, horizon - 34);
  ctx.lineTo(660, horizon - 80);
  ctx.lineTo(SCENE_W, horizon - 44);
  ctx.lineTo(SCENE_W, horizon);
  ctx.closePath();
  ctx.fill();
}

const HOUSE_COLOURS = ['#e76f51', '#f4a261', '#2a9d8f', '#e9c46a', '#9b5de5', '#ef476f', '#118ab2', '#06d6a0'];

function drawStiltHouses(ctx, horizon, time) {
  for (let i = 0; i < 8; i += 1) {
    const x = 18 + i * 112;
    const w = 86;
    const wallH = 52 + (i % 3) * 10;
    const baseY = horizon - 6;
    const topY = baseY - wallH - 30;
    // Stilts into the water.
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 5;
    for (const dx of [10, w / 2, w - 10]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, baseY - wallH + 8);
      ctx.lineTo(x + dx, baseY + 16);
      ctx.stroke();
    }
    ctx.fillStyle = HOUSE_COLOURS[i % HOUSE_COLOURS.length];
    ctx.fillRect(x, baseY - wallH, w, wallH);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(x + 10, baseY - wallH + 12, 18, 20);
    ctx.fillRect(x + w - 28, baseY - wallH + 12, 18, 20);
    ctx.fillStyle = '#6d4c2f';
    ctx.fillRect(x + w / 2 - 9, baseY - 30, 18, 30);
    // Roof.
    ctx.fillStyle = i % 2 ? '#8d3b2f' : '#5d4037';
    ctx.beginPath();
    ctx.moveTo(x - 8, baseY - wallH);
    ctx.lineTo(x + w / 2, topY);
    ctx.lineTo(x + w + 8, baseY - wallH);
    ctx.closePath();
    ctx.fill();
    // Laundry / banner fluttering.
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 4, baseY - wallH + 4);
    ctx.lineTo(x + w - 4, baseY - wallH + 4);
    ctx.stroke();
    for (let f = 0; f < 4; f += 1) {
      ctx.fillStyle = HOUSE_COLOURS[(i + f + 3) % HOUSE_COLOURS.length];
      const fx = x + 10 + f * 19;
      const sway = Math.sin(time * 3 + i + f) * 2;
      ctx.fillRect(fx + sway, baseY - wallH + 5, 13, 15);
    }
  }
}

function drawMangroves(ctx, state, horizon, time) {
  const trees = state.spotIndex === 1 ? 7 : 4;
  for (let i = 0; i < trees; i += 1) {
    const x = 40 + i * (SCENE_W - 60) / Math.max(1, trees - 1) + (i % 2) * 18;
    const sway = Math.sin(time * 1.2 + i * 1.9) * 2.5 * state.weather.wind;
    ctx.strokeStyle = '#4e342e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, horizon + 8);
    ctx.quadraticCurveTo(x + sway, horizon - 42, x + sway * 1.6, horizon - 74);
    ctx.stroke();
    // Prop roots.
    ctx.lineWidth = 3;
    for (const dx of [-20, -9, 9, 20]) {
      ctx.beginPath();
      ctx.moveTo(x, horizon - 16);
      ctx.lineTo(x + dx, horizon + 14);
      ctx.stroke();
    }
    ctx.fillStyle = i % 2 ? '#2e7d4f' : '#35945c';
    for (const [dx, dy, r] of [[-26, -82, 30], [4, -102, 36], [30, -80, 28], [0, -72, 30]]) {
      ctx.beginPath();
      ctx.arc(x + dx + sway * 1.6, horizon + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.arc(x - 8 + sway * 1.6, horizon - 104, 17, 0, Math.PI * 2);
    ctx.fill();
  }
}

const BOAT_COLOURS = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b', '#9b5de5'];

function drawMarketBoats(ctx, state, horizon, time) {
  const boats = state.spotIndex === 4 ? 5 : 3;
  for (let i = 0; i < boats; i += 1) {
    const lane = i % 2;
    const speed = (lane ? -1 : 1) * (7 + i * 2.2);
    const span = SCENE_W + 260;
    let x = ((i * 311 + time * speed) % span + span) % span - 130;
    const y = horizon + 26 + lane * 44 + Math.sin(time * 1.6 + i * 2.4) * 3;
    const s = lane ? 1.06 : 0.82;
    drawTradingBoat(ctx, x, y, s, BOAT_COLOURS[i % BOAT_COLOURS.length], BOAT_COLOURS[(i + 2) % BOAT_COLOURS.length], time + i);
  }
}

function drawTradingBoat(ctx, x, y, s, hullColour, awningColour, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(time * 1.7) * 0.02);
  // Hull.
  ctx.fillStyle = hullColour;
  ctx.beginPath();
  ctx.moveTo(-78, 0);
  ctx.lineTo(78, 0);
  ctx.lineTo(58, 24);
  ctx.quadraticCurveTo(0, 34, -58, 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(-78, 0, 156, 6);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PASAR APUNG', 0, 20);
  // Fruit piles: oranges, mangoes, greens.
  const piles = [['#ff8c42', -46], ['#ffd166', -14], ['#7bc950', 18], ['#ef476f', 48]];
  for (const [colour, px] of piles) {
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath(); ctx.ellipse(px, -4, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = colour;
    for (const [dx, dy] of [[-9, -10], [0, -14], [9, -10], [-4, -18], [5, -18]]) {
      ctx.beginPath(); ctx.arc(px + dx, dy, 6.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Seller with a conical hat.
  ctx.fillStyle = '#8d5524';
  ctx.beginPath(); ctx.arc(-62, -26, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = awningColour;
  ctx.fillRect(-70, -20, 16, 18);
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.moveTo(-76, -32); ctx.lineTo(-62, -46); ctx.lineTo(-48, -32);
  ctx.closePath(); ctx.fill();
  // Striped awning on poles.
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-38, -2); ctx.lineTo(-38, -52);
  ctx.moveTo(62, -2); ctx.lineTo(62, -52);
  ctx.stroke();
  for (let stripe = 0; stripe < 6; stripe += 1) {
    ctx.fillStyle = stripe % 2 ? '#ffffff' : awningColour;
    ctx.beginPath();
    ctx.moveTo(-46 + stripe * 19, -52);
    ctx.lineTo(-27 + stripe * 19, -52);
    ctx.lineTo(-22 + stripe * 19, -38);
    ctx.lineTo(-41 + stripe * 19, -38);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawWater(ctx, state, horizon, time) {
  const grad = ctx.createLinearGradient(0, horizon, 0, SCENE_H);
  grad.addColorStop(0, state.spot.water);
  grad.addColorStop(0.45, state.spot.deep);
  grad.addColorStop(1, '#0a3d42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, horizon, SCENE_W, SCENE_H - horizon);
  // Sun glitter and house-colour reflections.
  for (let i = 0; i < 46; i += 1) {
    const rx = (i * 197 + Math.sin(time * 1.4 + i) * 16 + SCENE_W) % SCENE_W;
    const ry = horizon + 14 + (i * 53) % (SCENE_H - horizon - 30);
    const len = 18 + (i % 5) * 11;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(255,224,130,0.55)' : 'rgba(255,255,255,0.30)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + len, ry + Math.sin(time * 2 + i) * 1.6);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = HOUSE_COLOURS[i];
    ctx.globalAlpha = 0.16;
    const rx = 30 + i * 112 + Math.sin(time * 1.8 + i) * 4;
    ctx.fillRect(rx, horizon + 8, 62, 44 + (i % 3) * 18);
  }
  ctx.globalAlpha = 1;
  // Current streaks show the spot's flow and the tide direction.
  ctx.strokeStyle = 'rgba(190,255,240,0.35)';
  ctx.lineWidth = 2;
  const dir = state.tide.name === 'SURUT' ? -1 : 1;
  for (let i = 0; i < 12; i += 1) {
    const cx = ((i * 149 + time * 26 * dir * (0.4 + state.spot.current)) % (SCENE_W + 120) + SCENE_W + 120) % (SCENE_W + 120) - 60;
    const cy = horizon + 60 + (i * 37) % 240;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 34 * dir, cy);
    ctx.stroke();
  }
  // Foam line at the bank.
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= SCENE_W; x += 24) {
    const y = horizon + 3 + Math.sin(x * 0.05 + time * 2.4) * 2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawReefRocks(ctx, horizon, time) {
  ctx.fillStyle = '#5d6d7e';
  for (const [x, w, h] of [[560, 130, 44], [712, 96, 32], [120, 84, 26]]) {
    ctx.beginPath();
    ctx.moveTo(x, horizon + 66);
    ctx.lineTo(x + w * 0.3, horizon + 66 - h);
    ctx.lineTo(x + w * 0.72, horizon + 66 - h * 0.8);
    ctx.lineTo(x + w, horizon + 66);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, horizon + 68, w * 0.56 + Math.sin(time * 2.2) * 4, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBambooDock(ctx, horizon) {
  ctx.fillStyle = '#a1887f';
  for (let i = 0; i < 9; i += 1) ctx.fillRect(24 + i * 34, horizon + 96, 28, 9);
  ctx.fillStyle = '#6d4c2f';
  for (const x of [40, 150, 280]) ctx.fillRect(x, horizon + 96, 9, 58);
}

function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(220,240,250,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 97 + time * 260) % SCENE_W;
    const y = (i * 61 + time * 430) % SCENE_H;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 15);
  }
  ctx.stroke();
}

// The player's sampan, fisher and bamboo rod. Returns the rod tip point
// the line is drawn from; bend grows with fight tension.
export function drawSampanAndRod(ctx, state, time, bend) {
  const bobY = Math.sin(time * 1.7) * 3.5;
  const baseY = 618 + bobY;
  ctx.save();
  // Reflection.
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(185, baseY + 42, 175, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hull: warm wood with a painted stripe and upturned bow.
  const hull = ctx.createLinearGradient(0, baseY - 30, 0, baseY + 42);
  hull.addColorStop(0, '#a9713f');
  hull.addColorStop(1, '#6d4423');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(28, baseY - 26);
  ctx.quadraticCurveTo(16, baseY + 18, 74, baseY + 34);
  ctx.lineTo(300, baseY + 34);
  ctx.quadraticCurveTo(356, baseY + 12, 372, baseY - 40);
  ctx.lineTo(338, baseY - 30);
  ctx.quadraticCurveTo(200, baseY - 12, 62, baseY - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(40, baseY - 8);
  ctx.quadraticCurveTo(200, baseY + 6, 352, baseY - 24);
  ctx.lineTo(346, baseY - 12);
  ctx.quadraticCurveTo(200, baseY + 16, 52, baseY + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,15,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(58, baseY + 6 + i * 8);
    ctx.lineTo(322, baseY - 4 + i * 8);
    ctx.stroke();
  }
  // Basket of caught fish in the bow: the catch, visible and counted.
  drawCatchBasket(ctx, 96, baseY - 26, state.log.basket.length);
  // Fisher: conical hat, bright shirt, arms up to the rod.
  const fx = 208;
  const fy = baseY - 24;
  ctx.strokeStyle = '#37474f';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fx - 6, fy);
  ctx.lineTo(fx + 34, fy + 16);
  ctx.lineTo(fx + 62, fy + 12);
  ctx.stroke();
  ctx.fillStyle = '#118ab2';
  ctx.beginPath();
  ctx.moveTo(fx - 24, fy + 4);
  ctx.quadraticCurveTo(fx - 26, fy - 52, fx - 2, fy - 66);
  ctx.quadraticCurveTo(fx + 22, fy - 52, fx + 20, fy + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(fx - 24, fy - 22, 44, 9);
  ctx.fillStyle = '#8d5524';
  ctx.beginPath(); ctx.arc(fx, fy - 76, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.moveTo(fx - 34, fy - 84);
  ctx.lineTo(fx, fy - 112);
  ctx.lineTo(fx + 34, fy - 84);
  ctx.quadraticCurveTo(fx, fy - 74, fx - 34, fy - 84);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(fx, fy - 84, 34, 7, 0, 0, Math.PI); ctx.stroke();
  // Arms reaching to the rod grip; they shake a little under load.
  const shake = bend > 0.55 ? Math.sin(time * 34) * 1.6 : 0;
  ctx.strokeStyle = '#8d5524';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(fx + 12, fy - 52);
  ctx.lineTo(fx + 52 + shake, fy - 66);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(fx + 8, fy - 40);
  ctx.lineTo(fx + 40 + shake, fy - 44);
  ctx.stroke();

  // Bamboo rod: segments, bending toward the fish as tension climbs.
  const grip = { x: fx + 46, y: fy - 60 };
  const tip = { x: 452 - bend * 66, y: 318 + bend * 92 };
  const ctrl = { x: 368 - bend * 30, y: 372 + bend * 60 };
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineCap = 'round';
  const segments = 14;
  let prev = grip;
  for (let i = 1; i <= segments; i += 1) {
    const t = i / segments;
    const px = (1 - t) * (1 - t) * grip.x + 2 * (1 - t) * t * ctrl.x + t * t * tip.x;
    const py = (1 - t) * (1 - t) * grip.y + 2 * (1 - t) * t * ctrl.y + t * t * tip.y;
    ctx.lineWidth = 7 - t * 4.6;
    ctx.strokeStyle = i % 3 === 0 ? '#6d5327' : '#a8843f';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(px, py);
    ctx.stroke();
    prev = { x: px, y: py };
  }
  // Reel spool at the grip.
  ctx.fillStyle = '#37474f';
  ctx.beginPath(); ctx.arc(grip.x - 4, grip.y + 12, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(grip.x - 4, grip.y + 12, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return tip;
}

function drawCatchBasket(ctx, x, y, count) {
  ctx.save();
  ctx.fillStyle = '#b0894a';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 18);
  ctx.lineTo(x + 34, y - 18);
  ctx.lineTo(x + 26, y + 16);
  ctx.lineTo(x - 26, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 32 + i * 2, y - 10 + i * 8);
    ctx.lineTo(x + 32 - i * 2, y - 10 + i * 8);
    ctx.stroke();
  }
  // Fish tails sticking out of the basket, one per catch (up to six).
  const tails = Math.min(6, count);
  for (let i = 0; i < tails; i += 1) {
    const tx = x - 22 + i * 9;
    ctx.fillStyle = ['#7fb3c8', '#e8b23a', '#c0392b', '#7bc950', '#9b5de5', '#f78c6b'][i];
    ctx.beginPath();
    ctx.moveTo(tx, y - 16);
    ctx.lineTo(tx - 7, y - 34 - (i % 3) * 4);
    ctx.lineTo(tx + 2, y - 28);
    ctx.lineTo(tx + 8, y - 36 - (i % 2) * 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// The fishing line: slack and sagging while waiting, a taut curve in a
// fight, coloured toward red as tension nears the snap.
export function drawFishingLine(ctx, tip, target, tension01, time) {
  const sag = (1 - tension01) * 64;
  const midX = (tip.x + target.x) / 2;
  const midY = (tip.y + target.y) / 2 + sag + Math.sin(time * 2.2) * (1 - tension01) * 3;
  ctx.save();
  ctx.strokeStyle = tension01 > 0.78 ? '#ff5964' : tension01 > 0.5 ? '#ffe66d' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();
  ctx.restore();
}

export function drawBobber(ctx, x, y, dip, time) {
  const bobY = y + Math.sin(time * 2.6) * 2.4 + dip * 15;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.2;
  for (let ring = 0; ring < 3; ring += 1) {
    const r = 12 + ring * 11 + ((time * 14 + ring * 9) % 11);
    ctx.globalAlpha = Math.max(0, 0.65 - ring * 0.2 - dip * 0.25);
    ctx.beginPath();
    ctx.ellipse(x, y + 5, r, r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(x, bobY, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, bobY, 10, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x - 2, bobY - 24, 4, 15);
  ctx.beginPath(); ctx.arc(x, bobY - 26, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return { x, y: bobY - 24 };
}

export function drawSplashParticles(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
    ctx.fillStyle = p.colour || '#eafcff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
