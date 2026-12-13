// data-species.js — the 24 named fish of the floating market.
// Every species carries its own weight range, market price per kilo, home
// spot, favourite tide phase and bait, a surge pattern for the fight, and
// the colours/shape the canvas painter uses, so no two fish read alike.

export const SURGE_PATTERNS = {
  steady: { label: 'Tarik stabil', every: [2.6, 3.6], lasts: 0.9, power: 0.75 },
  dash: { label: 'Lari pendek', every: [1.9, 2.8], lasts: 0.7, power: 1.0 },
  burst: { label: 'Ledakan tenaga', every: [3.2, 4.4], lasts: 1.25, power: 1.45 },
  deep: { label: 'Menyelam dalam', every: [2.8, 3.8], lasts: 1.5, power: 1.1 },
  zigzag: { label: 'Zig-zag liar', every: [1.6, 2.4], lasts: 0.6, power: 1.15 },
  heavy: { label: 'Beban raksasa', every: [3.6, 4.8], lasts: 1.7, power: 1.6 },
};

// spot: 0 Dermaga Bambu, 1 Muara Bakau, 2 Karang Senja, 3 Danau Kawah,
// 4 Pasar Apung. bait: 0 Cacing, 1 Udang, 2 Pelet, 3 Jangkrik, 4 Teri,
// 5 Umpan Emas. tide: SURUT / NAIK / PASANG. price is rupiah per kilo.
function fish(id, name, short, en, kg, price, spot, tide, bait, surge, shape, draw, body, belly, fin, rarity) {
  return { id, name, short, en, kg, price, spot, tide, bait, surge, shape, draw, body, belly, fin, rarity };
}

export const SPECIES = [
  fish('gabus', 'Ikan Gabus Rawa', 'Gabus Rawa', 'Swamp Snakehead', [0.6, 2.8], 42000, 0, 'SURUT', 0, 'dash', 'long', 'spots', '#5d6b3a', '#c9cf9e', '#3d4726', 1),
  fish('lele', 'Lele Sungai Bambu', 'Lele Sungai', 'Bamboo Catfish', [0.5, 3.4], 38000, 0, 'NAIK', 0, 'deep', 'long', 'plain', '#4a4a55', '#9a97a3', '#2e2e38', 1),
  fish('mujair', 'Mujair Dermaga', 'Mujair', 'Dock Tilapia', [0.3, 1.4], 30000, 0, 'PASANG', 2, 'steady', 'deep', 'stripes', '#7a8b6f', '#d8ddc2', '#55663f', 1),
  fish('sepat', 'Sepat Rawa Pelangi', 'Sepat Pelangi', 'Rainbow Gourami', [0.15, 0.7], 65000, 0, 'NAIK', 3, 'zigzag', 'deep', 'stripes', '#3f7f8c', '#f2c14e', '#c75146', 2),
  fish('bandeng', 'Bandeng Muara', 'Bandeng', 'Estuary Milkfish', [0.8, 3.2], 45000, 1, 'PASANG', 2, 'dash', 'sleek', 'plain', '#9fb6bd', '#eef3f0', '#5f7d88', 1),
  fish('kakap', 'Kakap Merah Bakau', 'Kakap Merah', 'Mangrove Snapper', [1.0, 5.5], 95000, 1, 'NAIK', 1, 'burst', 'deep', 'plain', '#c0392b', '#f0b49a', '#7e2418', 2),
  fish('kerapu-bakau', 'Kerapu Bakau', 'Kerapu Bakau', 'Mangrove Grouper', [1.2, 6.0], 110000, 1, 'SURUT', 4, 'deep', 'round', 'spots', '#6e5136', '#c8a97e', '#453120', 2),
  fish('belanak', 'Belanak Muara', 'Belanak', 'Estuary Mullet', [0.4, 1.8], 34000, 1, 'PASANG', 2, 'zigzag', 'sleek', 'stripes', '#8fa3a8', '#e6ecea', '#5a6e73', 1),
  fish('sembilang', 'Sembilang Lumpur', 'Sembilang', 'Mud Catfish', [0.7, 4.2], 52000, 1, 'SURUT', 1, 'heavy', 'long', 'plain', '#5c4a3a', '#b09a7d', '#382a1f', 2),
  fish('kerapu-karang', 'Kerapu Karang Senja', 'Kerapu Karang', 'Dusk Reef Grouper', [1.5, 7.5], 135000, 2, 'NAIK', 4, 'deep', 'round', 'spots', '#a8542f', '#e8b07d', '#6d3319', 3),
  fish('kakap-batu', 'Kakap Batu Karang', 'Kakap Batu', 'Reef Rock Snapper', [1.0, 4.8], 98000, 2, 'PASANG', 1, 'burst', 'deep', 'stripes', '#b03a48', '#eec39a', '#701f2a', 2),
  fish('ekor-kuning', 'Ekor Kuning Senja', 'Ekor Kuning', 'Yellowtail Fusilier', [0.5, 2.2], 72000, 2, 'PASANG', 4, 'dash', 'sleek', 'stripes', '#3e6f9e', '#f7d154', '#274a6b', 2),
  fish('baronang', 'Baronang Karang', 'Baronang', 'Reef Rabbitfish', [0.4, 1.9], 58000, 2, 'SURUT', 2, 'zigzag', 'deep', 'spots', '#8c7a4a', '#e3d3a1', '#5d4f2c', 1),
  fish('kuda-laut', 'Kuda Laut Emas', 'Kuda Laut', 'Golden Seahorse', [0.05, 0.25], 380000, 2, 'NAIK', 1, 'steady', 'seahorse', 'plain', '#e0a83c', '#f7dd8f', '#a97a24', 4),
  fish('belut', 'Belut Listrik Kawah', 'Belut Listrik', 'Crater Electric Eel', [1.0, 5.0], 150000, 3, 'SURUT', 4, 'burst', 'eel', 'stripes', '#2f4f4f', '#8fd0c2', '#17302e', 3),
  fish('arwana-perak', 'Arwana Perak Danau', 'Arwana Perak', 'Silver Arowana', [1.5, 6.5], 320000, 3, 'PASANG', 5, 'burst', 'long', 'scales', '#c7d3d8', '#f4f7f5', '#8fa5ad', 4),
  fish('mas-kawah', 'Ikan Mas Kawah', 'Mas Kawah', 'Crater Carp', [0.8, 4.0], 48000, 3, 'NAIK', 2, 'steady', 'round', 'scales', '#c98a3d', '#f2d492', '#8f5c22', 1),
  fish('nila', 'Nila Danau Biru', 'Nila Danau', 'Blue Lake Tilapia', [0.4, 2.0], 36000, 3, 'PASANG', 3, 'steady', 'deep', 'stripes', '#5d7d8c', '#cfdde2', '#3a525e', 1),
  fish('patin-danau', 'Patin Danau Dalam', 'Patin Danau', 'Deep Lake Pangasius', [1.5, 8.0], 56000, 3, 'SURUT', 0, 'heavy', 'sleek', 'plain', '#7d8a99', '#dde3e8', '#4d5866', 2),
  fish('patin-pasar', 'Patin Pasar Apung', 'Patin Pasar', 'Floating-Market Pangasius', [1.2, 7.0], 54000, 4, 'NAIK', 2, 'heavy', 'sleek', 'plain', '#8b93a1', '#e4e8ec', '#565e6b', 1),
  fish('bawal', 'Bawal Apung', 'Bawal Apung', 'Floating Pomfret', [0.5, 2.6], 68000, 4, 'PASANG', 1, 'dash', 'deep', 'plain', '#a8b8c4', '#f0f3f2', '#6d8291', 2),
  fish('jelawat', 'Jelawat Sungai Besar', 'Jelawat', 'Great River Carp', [1.0, 5.8], 88000, 4, 'NAIK', 3, 'burst', 'sleek', 'scales', '#b5894a', '#efd9a7', '#7c5a2b', 3),
  fish('toman', 'Toman Raksasa Kanal', 'Toman Raksasa', 'Giant Canal Snakehead', [2.5, 11.0], 125000, 4, 'SURUT', 4, 'heavy', 'long', 'stripes', '#4d3b63', '#b8a6cc', '#2c2138', 3),
  fish('arwana-emas', 'Arwana Emas Pasar', 'Arwana Emas', 'Golden Market Arowana', [2.0, 7.2], 450000, 4, 'PASANG', 5, 'burst', 'long', 'scales', '#e8b23a', '#fbe8a6', '#b07f1e', 5),
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function rarityLabel(rarity) {
  return ['', 'Umum', 'Lumayan', 'Langka', 'Sangat langka', 'LEGENDARIS'][rarity] || 'Umum';
}

// Pick a species for a cast: home spot, tide phase and bait all pull the
// weights, rarity pushes back, so where and when you fish really matters.
export function pickSpecies(rng, spotIndex, tidePhase, baitIndex, goldenBoost) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    let w = 10 / (s.rarity * s.rarity);
    if (s.spot === spotIndex) w *= 6; else w *= 0.35;
    if (s.tide === tidePhase) w *= 2.4;
    if (s.bait === baitIndex) w *= 2.8;
    if (baitIndex === 5 && s.rarity >= 4) w *= 3 + goldenBoost;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[SPECIES.length - 1];
}

export function rollWeightKg(rng, species) {
  const [lo, hi] = species.kg;
  const skew = Math.pow(rng(), 1.6); // big fish stay a story, not a routine
  return Math.round((lo + (hi - lo) * skew) * 10) / 10;
}
