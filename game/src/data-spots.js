// data-spots.js — the five named fishing spots, six baits and four weathers
// of the canal. Depth, current and bite rate differ per spot, so moving
// with keys 1-5 is a real decision, not a backdrop swap.

export const SPOTS = [
  {
    name: 'Dermaga Bambu', en: 'Bamboo Dock', depth: 2.2, current: 0.3, bite: 1.15,
    desc: 'Air dangkal, ikan rawa jinak', sky: '#bfe6f2', water: '#2e8f86', deep: '#17635e',
  },
  {
    name: 'Muara Bakau', en: 'Mangrove Mouth', depth: 3.6, current: 0.8, bite: 1.0,
    desc: 'Akar bakau, kakap & bandeng', sky: '#c4ecd9', water: '#2a9d8f', deep: '#14594f',
  },
  {
    name: 'Karang Senja', en: 'Dusk Reef', depth: 5.4, current: 1.1, bite: 0.85,
    desc: 'Karang dalam, ikan mahal', sky: '#f6d9b8', water: '#2b7fa3', deep: '#174e6b',
  },
  {
    name: 'Danau Kawah', en: 'Crater Lake', depth: 7.8, current: 0.2, bite: 0.75,
    desc: 'Sangat dalam, belut listrik', sky: '#d9e8f5', water: '#35618e', deep: '#1c3a5c',
  },
  {
    name: 'Pasar Apung', en: 'Floating Market', depth: 3.0, current: 0.6, bite: 1.05,
    desc: 'Perahu dagang, arwana emas', sky: '#cdeef7', water: '#1f9e8a', deep: '#0f5f52',
  },
];

export const BAITS = [
  { name: 'Cacing Tanah', en: 'Earthworm', price: 2000, desc: 'Ikan dasar & rawa' },
  { name: 'Udang Kecil', en: 'Small Shrimp', price: 5000, desc: 'Kakap, bawal, kuda laut' },
  { name: 'Pelet Pasar', en: 'Market Pellets', price: 3000, desc: 'Bandeng, patin, mujair' },
  { name: 'Jangkrik', en: 'Cricket', price: 4000, desc: 'Sepat, nila, jelawat' },
  { name: 'Ikan Teri', en: 'Anchovy', price: 6000, desc: 'Kerapu, belut, toman' },
  { name: 'Umpan Emas', en: 'Golden Bait', price: 25000, desc: 'Memanggil arwana langka' },
];

export const WEATHERS = [
  { name: 'Cerah', en: 'Sunny', bite: 1.0, wind: 0.2, rain: 0, cloud: 0.25 },
  { name: 'Berawan', en: 'Overcast', bite: 1.2, wind: 0.4, rain: 0, cloud: 0.8 },
  { name: 'Hujan Ringan', en: 'Light Rain', bite: 1.35, wind: 0.5, rain: 1, cloud: 1 },
  { name: 'Angin Kencang', en: 'Strong Wind', bite: 0.7, wind: 1.4, rain: 0, cloud: 0.55 },
];

export function spotDepthNow(spot, tideDepthOffset) {
  return Math.max(0.8, Math.round((spot.depth + tideDepthOffset) * 10) / 10);
}
