// market-shop.js — Toko Pasar Apung: twelve named items (rods, reels,
// lines and bait packs) plus six market orders a day. Selling into a
// rising tide pays more, so the shop and the tide clock argue with each
// other in the player's head, which is exactly the game.

import { SPECIES } from './data-species.js';
import { formatRupiah } from './tide-clock.js';
import { roundRect } from './fight.js';

export const SHOP_ITEMS = [
  { id: 'rod1', name: 'Joran Bambu Lentur', price: 60000, kind: 'rod', level: 1, effect: 'Gulungan lebih stabil' },
  { id: 'rod2', name: 'Joran Kayu Ulin', price: 180000, kind: 'rod', level: 2, effect: 'Tarik ikan berat lebih cepat' },
  { id: 'rod3', name: 'Joran Arwana Master', price: 450000, kind: 'rod', level: 3, effect: 'Kelas legendaris' },
  { id: 'reel1', name: 'Reel Kayu Pasar', price: 50000, kind: 'reel', level: 1, effect: 'Gulung +30%' },
  { id: 'reel2', name: 'Reel Kuningan Muara', price: 160000, kind: 'reel', level: 2, effect: 'Gulung +65%' },
  { id: 'reel3', name: 'Reel Badai Karang', price: 420000, kind: 'reel', level: 3, effect: 'Gulung +110%' },
  { id: 'line1', name: 'Senar Nilon Kuat', price: 40000, kind: 'line', level: 1, effect: 'Tegangan naik lebih lambat' },
  { id: 'line2', name: 'Senar Serat Bakau', price: 140000, kind: 'line', level: 2, effect: 'Tahan surge besar' },
  { id: 'line3', name: 'Senar Sutra Danau', price: 380000, kind: 'line', level: 3, effect: 'Nyaris tak putus' },
  { id: 'bait-udang', name: 'Udang Kecil x10', price: 45000, kind: 'bait', bait: 1, amount: 10, effect: 'Umpan kakap & bawal' },
  { id: 'bait-pelet', name: 'Pelet Pasar x10', price: 27000, kind: 'bait', bait: 2, amount: 10, effect: 'Umpan bandeng & patin' },
  { id: 'bait-emas', name: 'Umpan Emas x3', price: 68000, kind: 'bait', bait: 5, amount: 3, effect: 'Memanggil arwana' },
];

export function gearStats(owned) {
  // owned: { rod: 0..3, reel: 0..3, line: 0..3 }
  return {
    rod: 1 + owned.rod * 0.35,
    reel: 1 + owned.reel * 0.55,
    line: 1 + owned.line * 0.45,
  };
}

export function buyItem(state, item) {
  if (state.coins < item.price) return 'Uang tidak cukup!';
  if (item.kind === 'bait') {
    state.baitStock[item.bait] += item.amount;
  } else {
    if (state.gearOwned[item.kind] >= item.level) return 'Sudah punya yang lebih baik';
    state.gearOwned[item.kind] = item.level;
  }
  state.coins -= item.price;
  return `${item.name} dibeli!`;
}

// Six orders a day: catch N of a species before a tide phase, for a bonus.
export function createOrders(rng, day) {
  const phases = ['SURUT', 'NAIK', 'PASANG'];
  const orders = [];
  const used = new Set();
  while (orders.length < 6) {
    const species = SPECIES[Math.floor(rng() * SPECIES.length)];
    if (used.has(species.id) || species.rarity >= 5) continue;
    used.add(species.id);
    const count = species.rarity >= 3 ? 1 : 2 + Math.floor(rng() * 2);
    orders.push({
      id: `order-${day}-${orders.length}`,
      species,
      need: count,
      got: 0,
      beforePhase: phases[Math.floor(rng() * 3)],
      bonus: Math.round(species.price * count * 0.9),
      done: false,
    });
  }
  return orders;
}

export function noteCatchForOrders(orders, species) {
  const finished = [];
  for (const order of orders) {
    if (order.done || order.species.id !== species.id) continue;
    order.got += 1;
    if (order.got >= order.need) {
      order.done = true;
      finished.push(order);
    }
  }
  return finished;
}

export function drawShop(ctx, state, x, y, w, h, buttons) {
  ctx.save();
  ctx.fillStyle = 'rgba(43,26,8,0.95)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOKO PASAR APUNG — 12 barang', x + 20, y + 38);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'right';
  ctx.fillText(`Uang: ${formatRupiah(state.coins)}`, x + w - 20, y + 38);
  ctx.textAlign = 'left';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#f2d492';
  ctx.fillText(`Harga jual sekarang x${state.tide.priceMult.toFixed(2)} (${state.tide.name}) — klik barang untuk beli, B/Esc tutup`, x + 20, y + 62);

  const cols = 2;
  const cellW = (w - 48) / cols;
  const cellH = 62;
  SHOP_ITEMS.forEach((item, i) => {
    const cx = x + 16 + (i % cols) * (cellW + 16);
    const cy = y + 76 + Math.floor(i / cols) * (cellH + 8);
    const ownedGear = item.kind !== 'bait' && state.gearOwned[item.kind] >= item.level;
    const afford = state.coins >= item.price;
    ctx.fillStyle = ownedGear ? 'rgba(47,191,113,0.25)' : afford ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, cx, cy, cellW, cellH, 10); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(item.name, cx + 12, cy + 24);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#e8dcc0';
    ctx.fillText(item.effect, cx + 12, cy + 46);
    ctx.textAlign = 'right';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillStyle = ownedGear ? '#7be495' : afford ? '#ffd166' : '#c9a86a';
    ctx.fillText(ownedGear ? 'DIMILIKI' : formatRupiah(item.price), cx + cellW - 12, cy + 24);
    ctx.textAlign = 'left';
    buttons.push({ x: cx, y: cy, w: cellW, h: cellH, action: 'buy', item });
  });

  const ordersY = y + 76 + 6 * (cellH + 8) + 6;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('PESANAN PASAR HARI INI (6):', x + 20, ordersY);
  ctx.font = '16px system-ui, sans-serif';
  state.orders.forEach((order, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ox = x + 20 + col * ((w - 40) / 2);
    const oy = ordersY + 26 + row * 24;
    ctx.fillStyle = order.done ? '#7be495' : '#f7ead0';
    const mark = order.done ? 'SELESAI' : `${order.got}/${order.need}`;
    const bonusShort = `+Rp ${Math.round(order.bonus / 1000)}rb`;
    ctx.fillText(`${order.species.short} x${order.need} sblm ${order.beforePhase} ${bonusShort} [${mark}]`, ox, oy);
  });
  ctx.restore();
}
