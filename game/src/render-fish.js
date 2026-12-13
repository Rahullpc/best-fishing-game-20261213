// render-fish.js — every species is drawn from its own shape, colours and
// pattern: long snakeheads, deep pomfrets, a curled golden seahorse, a
// striped electric eel. The hooked fish must look like its species.

export function drawFish(ctx, x, y, length, angle, species, opts = {}) {
  const silhouette = opts.silhouette === true;
  const body = silhouette ? '#1d3a3a' : species.body;
  const belly = silhouette ? '#274d4d' : species.belly;
  const fin = silhouette ? '#16302e' : species.fin;
  const shape = species.shape;
  const heightRatio = { long: 0.30, sleek: 0.36, deep: 0.62, round: 0.55, eel: 0.20, seahorse: 0.9 }[shape] || 0.4;
  const L = length;
  const H = length * heightRatio;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (opts.flip) ctx.scale(-1, 1);

  if (shape === 'seahorse') {
    drawSeahorse(ctx, L, body, belly, fin, silhouette);
    ctx.restore();
    return;
  }
  if (shape === 'eel') {
    drawEel(ctx, L, H, body, belly, fin, silhouette, opts.swimPhase || 0);
    ctx.restore();
    return;
  }

  // Tail fin (forked for sleek fish, fan for deep ones).
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.62, -H * (shape === 'deep' ? 0.55 : 0.85));
  ctx.lineTo(-L * 0.55, 0);
  ctx.lineTo(-L * 0.62, H * (shape === 'deep' ? 0.55 : 0.85));
  ctx.closePath();
  ctx.fill();

  // Body: a tapered lens, head to the right.
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.5, 0);
  ctx.quadraticCurveTo(L * 0.18, -H * 0.62, -L * 0.30, -H * 0.30);
  ctx.quadraticCurveTo(-L * 0.48, -H * 0.10, -L * 0.46, 0);
  ctx.quadraticCurveTo(-L * 0.48, H * 0.10, -L * 0.30, H * 0.30);
  ctx.quadraticCurveTo(L * 0.18, H * 0.62, L * 0.5, 0);
  ctx.fill();

  // Dorsal fin and side fin.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.08, -H * 0.85, L * 0.22, -H * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(L * 0.08, H * 0.18, L * 0.13, H * 0.20, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (!silhouette) drawPattern(ctx, species, L, H);

  // Gill curve, eye and mouth at the hook point.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = Math.max(1.5, L * 0.012);
  ctx.beginPath();
  ctx.arc(L * 0.30, 0, H * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.14, Math.max(2.5, L * 0.035), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.arc(L * 0.37, -H * 0.14, Math.max(1.4, L * 0.02), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.arc(L * 0.47, H * 0.05, L * 0.045, 0.4, 2.4);
  ctx.stroke();
  ctx.restore();
}

function drawPattern(ctx, species, L, H) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(L * 0.5, 0);
  ctx.quadraticCurveTo(L * 0.18, -H * 0.62, -L * 0.30, -H * 0.30);
  ctx.quadraticCurveTo(-L * 0.48, 0, -L * 0.30, H * 0.30);
  ctx.quadraticCurveTo(L * 0.18, H * 0.62, L * 0.5, 0);
  ctx.clip();
  if (species.draw === 'stripes') {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let i = 0; i < 5; i += 1) {
      const sx = -L * 0.34 + i * L * 0.16;
      ctx.beginPath();
      ctx.moveTo(sx, -H * 0.6);
      ctx.lineTo(sx + L * 0.07, -H * 0.6);
      ctx.lineTo(sx + L * 0.02, H * 0.6);
      ctx.lineTo(sx - L * 0.05, H * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species.draw === 'spots') {
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    const spots = [[-0.3, -0.12], [-0.16, 0.14], [-0.02, -0.2], [0.1, 0.08], [0.22, -0.1], [-0.24, 0.24], [0.04, 0.28]];
    for (const [fx, fy] of spots) {
      ctx.beginPath();
      ctx.arc(fx * L, fy * H, L * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.draw === 'scales') {
    ctx.strokeStyle = 'rgba(120,80,10,0.45)';
    ctx.lineWidth = Math.max(1.2, L * 0.01);
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 7; col += 1) {
        ctx.beginPath();
        ctx.arc(-L * 0.36 + col * L * 0.12 + (row % 2) * L * 0.06, -H * 0.22 + row * H * 0.22, L * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255,240,180,0.35)';
    ctx.fillRect(-L * 0.5, -H * 0.12, L, H * 0.1);
  }
  ctx.restore();
}

function drawEel(ctx, L, H, body, belly, fin, silhouette, phase) {
  ctx.strokeStyle = body;
  ctx.lineWidth = H;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const px = -L * 0.5 + t * L;
    const py = Math.sin(t * Math.PI * 2.2 + phase) * H * 0.9 * (1 - t * 0.4);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.strokeStyle = belly;
  ctx.lineWidth = H * 0.35;
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const px = -L * 0.5 + t * L;
    const py = Math.sin(t * Math.PI * 2.2 + phase) * H * 0.9 * (1 - t * 0.4) + H * 0.28;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  if (!silhouette) {
    ctx.strokeStyle = '#ffe66d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(L * 0.28, -H * 0.9);
    ctx.lineTo(L * 0.18, -H * 0.2);
    ctx.lineTo(L * 0.30, -H * 0.2);
    ctx.lineTo(L * 0.2, H * 0.5);
    ctx.stroke();
  }
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.arc(L * 0.44, -H * 0.2, Math.max(2, L * 0.02), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.ellipse(-L * 0.1, -H * 0.75, L * 0.16, H * 0.3, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawSeahorse(ctx, L, body, belly, fin, silhouette) {
  const s = L / 100;
  ctx.strokeStyle = body;
  ctx.lineWidth = 17 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18 * s, -42 * s);
  ctx.quadraticCurveTo(-16 * s, -30 * s, -14 * s, 2 * s);
  ctx.quadraticCurveTo(-12 * s, 30 * s, 12 * s, 34 * s);
  ctx.quadraticCurveTo(30 * s, 36 * s, 24 * s, 20 * s);
  ctx.stroke();
  ctx.strokeStyle = belly;
  ctx.lineWidth = 7 * s;
  ctx.beginPath();
  ctx.moveTo(-4 * s, -24 * s);
  ctx.quadraticCurveTo(-2 * s, 8 * s, 14 * s, 24 * s);
  ctx.stroke();
  // Snout, coronet and fluttering back fin.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(30 * s, -44 * s, 15 * s, 7 * s, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fin;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc((6 + i * 7) * s, (-56 + (i % 2) * 4) * s, 4.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.ellipse(-26 * s, -6 * s, 14 * s, 22 * s, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (!silhouette) {
    ctx.fillStyle = '#10222b';
    ctx.beginPath(); ctx.arc(20 * s, -47 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
  }
}

// A dark shape gliding under the surface while the bobber waits.
export function drawFishShadow(ctx, x, y, length, species, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  drawFish(ctx, x, y, length, 0, species, { silhouette: true });
  ctx.restore();
}
