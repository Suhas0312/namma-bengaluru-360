// NAMMA BENGALURU 360 — world map: Bengaluru (N/S/E/W) + Expressway corridor + Mysuru 360
// Compressed scale: real geography kept by direction & order, distances shortened for play.
import * as THREE from 'three';
import { ATLAS, pushSignQuad, buildMergedSigns, SHOP_SIGNS } from './kannada_signage_flags.js';

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const M = [-11600, 7800]; // Mysuru palace origin
const m = (dx, dz) => [M[0] + dx, M[1] + dz];

// type: commercial | residential | tech | town | rural | park | civic | airport | hill
export const DISTRICTS = [
  // ---------- BENGALURU ----------
  { id: 'mg', city: 'blr', kn: 'ಎಂ.ಜಿ. ರಸ್ತೆ / ಬ್ರಿಗೇಡ್ ರಸ್ತೆ', en: 'MG Road / Brigade Rd', hi: 'एमजी रोड', p: [0, 0], r: 260, type: 'commercial', grid: 4, block: 95 },
  { id: 'church', city: 'blr', kn: 'ಚರ್ಚ್ ಸ್ಟ್ರೀಟ್', en: 'Church Street', hi: 'चर्च स्ट्रीट', p: [60, 260], r: 120, type: 'commercial', grid: 2, block: 90 },
  { id: 'cubbon', city: 'blr', kn: 'ಕಬ್ಬನ್ ಉದ್ಯಾನವನ', en: 'Cubbon Park', hi: 'कब्बन पार्क', p: [-380, -40], r: 200, type: 'park' },
  { id: 'vidhana', city: 'blr', kn: 'ವಿಧಾನ ಸೌಧ', en: 'Vidhana Soudha', hi: 'विधान सौध', p: [-700, -300], r: 180, type: 'civic' },
  { id: 'majestic', city: 'blr', kn: 'ಮೆಜೆಸ್ಟಿಕ್ (ಕೆಂಪೇಗೌಡ)', en: 'Majestic / KSR Station', hi: 'मैजेस्टिक', p: [-1250, -120], r: 260, type: 'commercial', grid: 3, block: 100 },
  { id: 'malleswaram', city: 'blr', kn: 'ಮಲ್ಲೇಶ್ವರಂ', en: 'Malleswaram', hi: 'मल्लेश्वरम', p: [-1150, -950], r: 260, type: 'residential', grid: 4, block: 90 },
  { id: 'rajajinagar', city: 'blr', kn: 'ರಾಜಾಜಿನಗರ', en: 'Rajajinagar', hi: 'राजाजीनगर', p: [-1800, -700], r: 240, type: 'residential', grid: 4, block: 90 },
  { id: 'vijayanagar', city: 'blr', kn: 'ವಿಜಯನಗರ', en: 'Vijayanagar', hi: 'विजयनगर', p: [-2200, -50], r: 240, type: 'residential', grid: 4, block: 90 },
  { id: 'kengeri', city: 'blr', kn: 'ಕೆಂಗೇರಿ', en: 'Kengeri', hi: 'केंगेरी', p: [-3200, 1200], r: 250, type: 'town', grid: 3, block: 100 },
  { id: 'bidadi', city: 'blr', kn: 'ಬಿಡದಿ', en: 'Bidadi', hi: 'बिडदी', p: [-4600, 2400], r: 230, type: 'rural', grid: 2, block: 110 },
  { id: 'lalbagh', city: 'blr', kn: 'ಲಾಲ್‌ಬಾಗ್', en: 'Lalbagh', hi: 'लालबाग', p: [-650, 820], r: 210, type: 'park' },
  { id: 'jayanagar', city: 'blr', kn: 'ಜಯನಗರ', en: 'Jayanagar', hi: 'जयनगर', p: [-700, 1550], r: 260, type: 'residential', grid: 4, block: 95 },
  { id: 'koramangala', city: 'blr', kn: 'ಕೋರಮಂಗಲ', en: 'Koramangala', hi: 'कोरमंगला', p: [550, 1350], r: 270, type: 'commercial', grid: 4, block: 95 },
  { id: 'indiranagar', city: 'blr', kn: 'ಇಂದಿರಾನಗರ (100 ಅಡಿ ರಸ್ತೆ)', en: 'Indiranagar 100 Ft Rd', hi: 'इंदिरानगर', p: [950, -120], r: 250, type: 'commercial', grid: 4, block: 95 },
  { id: 'krpuram', city: 'blr', kn: 'ಕೆ.ಆರ್. ಪುರಂ', en: 'KR Puram', hi: 'केआर पुरम', p: [1950, -350], r: 180, type: 'town', grid: 2, block: 100 },
  { id: 'orr', city: 'blr', kn: 'ಹೊರ ವರ್ತುಲ ರಸ್ತೆ (ಮಾರತ್ತಹಳ್ಳಿ)', en: 'Outer Ring Road', hi: 'आउटर रिंग रोड', p: [1950, 650], r: 260, type: 'tech', grid: 3, block: 130 },
  { id: 'whitefield', city: 'blr', kn: 'ವೈಟ್‌ಫೀಲ್ಡ್', en: 'Whitefield', hi: 'व्हाइटफ़ील्ड', p: [3050, 0], r: 300, type: 'tech', grid: 3, block: 140 },
  { id: 'hebbal', city: 'blr', kn: 'ಹೆಬ್ಬಾಳ', en: 'Hebbal', hi: 'हेब्बाल', p: [-350, -1850], r: 230, type: 'town', grid: 3, block: 100 },
  { id: 'yelahanka', city: 'blr', kn: 'ಯಲಹಂಕ', en: 'Yelahanka', hi: 'येलहंका', p: [-350, -3200], r: 260, type: 'town', grid: 3, block: 100 },
  { id: 'kia', city: 'blr', kn: 'ಕೆಂಪೇಗೌಡ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣ', en: 'Kempegowda Intl Airport', hi: 'केम्पेगौड़ा एयरपोर्ट', p: [1300, -4700], r: 520, type: 'airport' },
  { id: 'devanahalli', city: 'blr', kn: 'ದೇವನಹಳ್ಳಿ', en: 'Devanahalli', hi: 'देवनहल्ली', p: [300, -4400], r: 200, type: 'town', grid: 2, block: 100 },
  // ---------- EXPRESSWAY CORRIDOR ----------
  { id: 'ramanagara', city: 'route', kn: 'ರಾಮನಗರ', en: 'Ramanagara', hi: 'रामनगर', p: [-6000, 3250], r: 200, type: 'rural', grid: 2, block: 110 },
  { id: 'channapatna', city: 'route', kn: 'ಚನ್ನಪಟ್ಟಣ', en: 'Channapatna (Toy Town)', hi: 'चन्नपटना', p: [-7250, 4000], r: 200, type: 'town', grid: 2, block: 100 },
  { id: 'maddur', city: 'route', kn: 'ಮದ್ದೂರು', en: 'Maddur', hi: 'मद्दूर', p: [-8300, 4700], r: 170, type: 'rural', grid: 2, block: 100 },
  { id: 'mandya', city: 'route', kn: 'ಮಂಡ್ಯ (ಸಕ್ಕರೆ ನಾಡು)', en: 'Mandya (Sugar Land)', hi: 'मंड्या', p: [-9300, 5400], r: 220, type: 'town', grid: 3, block: 100 },
  { id: 'srirangapatna', city: 'route', kn: 'ಶ್ರೀರಂಗಪಟ್ಟಣ', en: 'Srirangapatna', hi: 'श्रीरंगपट्टण', p: [-10600, 6300], r: 220, type: 'civic' },
  // ---------- MYSURU 360 ----------
  { id: 'palace', city: 'mys', kn: 'ಮೈಸೂರು ಅರಮನೆ', en: 'Mysuru Palace', hi: 'मैसूर पैलेस', p: m(0, 0), r: 230, type: 'civic' },
  { id: 'devaraja', city: 'mys', kn: 'ದೇವರಾಜ ಮಾರುಕಟ್ಟೆ', en: 'Devaraja Market', hi: 'देवराज मार्केट', p: m(-380, -380), r: 220, type: 'commercial', grid: 3, block: 90 },
  { id: 'mysstation', city: 'mys', kn: 'ಮೈಸೂರು ರೈಲು ನಿಲ್ದಾಣ', en: 'Mysuru Railway Stn', hi: 'मैसूर स्टेशन', p: m(-820, -700), r: 170, type: 'civic' },
  { id: 'philomena', city: 'mys', kn: 'ಸಂತ ಫಿಲೋಮಿನಾ ಚರ್ಚ್', en: "St. Philomena's Church", hi: 'सेंट फिलोमिना चर्च', p: m(420, -800), r: 160, type: 'residential', grid: 2, block: 90 },
  { id: 'zoo', city: 'mys', kn: 'ಮೈಸೂರು ಮೃಗಾಲಯ / ಕಾರಂಜಿ ಕೆರೆ', en: 'Mysuru Zoo & Karanji', hi: 'मैसूर चिड़ियाघर', p: m(820, 200), r: 230, type: 'park' },
  { id: 'chamundi', city: 'mys', kn: 'ಚಾಮುಂಡಿ ಬೆಟ್ಟ', en: 'Chamundi Hills', hi: 'चामुंडी हिल्स', p: m(1250, 1750), r: 420, type: 'hill' },
  { id: 'saraswathipuram', city: 'mys', kn: 'ಸರಸ್ವತಿಪುರಂ / ಕುಕ್ಕರಹಳ್ಳಿ', en: 'Saraswathipuram', hi: 'सरस्वतीपुरम', p: m(-1050, 450), r: 250, type: 'residential', grid: 4, block: 90 },
  { id: 'gokulam', city: 'mys', kn: 'ಗೋಕುಲಂ', en: 'Gokulam (Yoga Hub)', hi: 'गोकुलम', p: m(-450, -1250), r: 220, type: 'residential', grid: 3, block: 95 },
  { id: 'mysvijayanagar', city: 'mys', kn: 'ವಿಜಯನಗರ (ಮೈಸೂರು)', en: 'Vijayanagar Mysuru', hi: 'विजयनगर मैसूर', p: m(-1950, -450), r: 230, type: 'residential', grid: 3, block: 95 },
  { id: 'mystech', city: 'mys', kn: 'ಮೈಸೂರು ಟೆಕ್ ಪಾರ್ಕ್', en: 'Mysuru Tech Park', hi: 'मैसूर टेक पार्क', p: m(-1250, -1850), r: 230, type: 'tech', grid: 2, block: 140 },
  { id: 'krs', city: 'mys', kn: 'ಕೆ.ಆರ್.ಎಸ್. ಬೃಂದಾವನ ಉದ್ಯಾನ', en: 'KRS Brindavan Gardens', hi: 'वृंदावन गार्डन', p: m(-2100, -2700), r: 330, type: 'park' },
];
export const DIST = Object.fromEntries(DISTRICTS.map(d => [d.id, d]));

export const CITIES = {
  blr: { kn: 'ಬೆಂಗಳೂರು', en: 'Bengaluru', hi: 'बेंगलुरु', spawn: [-730, -45, Math.PI], center: [-300, -400] },
  mys: { kn: 'ಮೈಸೂರು', en: 'Mysuru', hi: 'मैसूरु', spawn: [M[0] + 8, M[1] + 250, Math.PI], center: [M[0] - 300, M[1] - 400] },
};

// Highways & arterial roads: [name kn, en, width, ...district ids or raw points]
export const ROADS = [
  ['ಮೈಸೂರು ರಸ್ತೆ', 'Mysore Road', 22, 'bidadi', [-3900, 1800], 'kengeri', [-2700, 600], 'vijayanagar', 'majestic'],
  ['ಬೆಂಗಳೂರು–ಮೈಸೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ', 'BLR–Mysuru Expressway', 28, 'bidadi', 'ramanagara', 'channapatna', 'maddur', 'mandya', 'srirangapatna', [-11000, 7000], m(245, -245)],
  ['ಕಾರ್ಡ್ ರಸ್ತೆ', 'Chord Road', 18, 'vijayanagar', 'rajajinagar', 'malleswaram'],
  ['ಕೆ.ಜಿ. ರಸ್ತೆ', 'KG Road', 18, 'majestic', 'vidhana', [-520, -120], 'mg'],
  ['ಅಂಬೇಡ್ಕರ್ ವೀದಿ', 'Ambedkar Veedhi', 16, 'vidhana', 'cubbon', 'church'],
  ['ಹಳೆ ಮದ್ರಾಸ್ ರಸ್ತೆ', 'Old Madras Road', 20, 'mg', 'indiranagar', 'krpuram', [2600, -250], 'whitefield'],
  ['ಹೊರ ವರ್ತುಲ ರಸ್ತೆ', 'Outer Ring Road', 24, 'koramangala', [1300, 1100], 'orr', 'krpuram', [1200, -1200], 'hebbal'],
  ['ಹೊಸೂರು ರಸ್ತೆ', 'Hosur Road', 20, 'church', 'koramangala'],
  ['ಲಾಲ್‌ಬಾಗ್ ರಸ್ತೆ', 'Lalbagh Road', 18, 'majestic', [-900, 400], 'lalbagh', 'jayanagar', [0, 1500], 'koramangala'],
  ['ಬಳ್ಳಾರಿ ರಸ್ತೆ', 'Bellary Road', 22, 'vidhana', [-600, -900], [-450, -1450], 'hebbal'],
  ['ಸ್ಯಾಂಕಿ ರಸ್ತೆ', 'Sankey Road', 16, 'malleswaram', [-800, -1350], 'hebbal'],
  ['ವಿಮಾನ ನಿಲ್ದಾಣ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ', 'Airport Expressway', 28, 'hebbal', [-380, -2600], 'yelahanka', [-200, -3800], 'devanahalli', [800, -4400], [1150, -4350]],
  ['ವರ್ತೂರು ರಸ್ತೆ', 'Varthur Road', 16, 'orr', [2600, 450], 'whitefield'],
  // Mysuru
  ['ಅರಮನೆ ಸುತ್ತು ರಸ್ತೆ', 'Palace Circle Road', 16, m(-245, -245), m(245, -245), m(245, 245), m(-245, 245), m(-245, -245)],
  ['ಸಯ್ಯಾಜಿ ರಾವ್ ರಸ್ತೆ', 'Sayyaji Rao Road', 18, m(-120, -245), 'devaraja', 'mysstation'],
  ['ಇರ್ವಿನ್ ರಸ್ತೆ', 'Irwin Road', 14, 'mysstation', 'gokulam', 'mystech'],
  ['ಚಾಮರಾಜ ಜೋಡಿ ರಸ್ತೆ', 'Chamaraja Double Rd', 18, m(-245, 60), 'saraswathipuram', 'mysvijayanagar'],
  ['ಲೋಕರಂಜನ್ ಮಹಲ್ ರಸ್ತೆ', 'Lokaranjan Mahal Rd', 14, m(245, 100), 'zoo'],
  ['ಅಶೋಕ ರಸ್ತೆ', 'Ashoka Road', 14, m(120, -245), 'philomena', 'gokulam'],
  ['ಕೆ.ಆರ್.ಎಸ್. ರಸ್ತೆ', 'KRS Road', 18, 'mysstation', 'mystech', [-1700, -2350].map((v, i) => v + M[i]), 'krs'],
  ['ಚಾಮುಂಡಿ ಬೆಟ್ಟ ರಸ್ತೆ', 'Chamundi Hill Road', 14, 'zoo', [M[0] + 1100, M[1] + 1050]],
];

// Mysuru Outer Ring Road (ellipse)
(() => {
  const pts = [];
  for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; pts.push([M[0] - 200 + Math.cos(a) * 2350, M[1] - 500 + Math.sin(a) * 1700]); }
  ROADS.push(['ಮೈಸೂರು ವರ್ತುಲ ರಸ್ತೆ', 'Mysuru Ring Road', 20, ...pts]);
})();

export const LAKES = [
  { kn: 'ಹೆಬ್ಬಾಳ ಕೆರೆ', en: 'Hebbal Lake', p: [-120, -2050], rx: 150, rz: 90 },
  { kn: 'ಹಲಸೂರು ಕೆರೆ', en: 'Ulsoor Lake', p: [520, -420], rx: 120, rz: 85 },
  { kn: 'ಲಾಲ್‌ಬಾಗ್ ಕೆರೆ', en: 'Lalbagh Lake', p: [-520, 960], rx: 70, rz: 45 },
  { kn: 'ಕೆಂಗೇರಿ ಕೆರೆ', en: 'Kengeri Lake', p: [-3450, 1500], rx: 120, rz: 80 },
  { kn: 'ಯಲಹಂಕ ಕೆರೆ', en: 'Yelahanka Lake', p: [-650, -3350], rx: 130, rz: 80 },
  { kn: 'ಕುಕ್ಕರಹಳ್ಳಿ ಕೆರೆ', en: 'Kukkarahalli Lake', p: m(-950, -50), rx: 150, rz: 95 },
  { kn: 'ಕಾರಂಜಿ ಕೆರೆ', en: 'Karanji Lake', p: m(820, 420), rx: 130, rz: 80 },
  { kn: 'ಕಾವೇರಿ ನದಿ', en: 'Kaveri River (KRS)', p: m(-2100, -3050), rx: 520, rz: 170 },
  { kn: 'ಕಾವೇರಿ ನದಿ', en: 'Kaveri River', p: [-10600, 6050], rx: 420, rz: 45 },
  { kn: 'ಶಿಂಷಾ ನದಿ', en: 'Shimsha River', p: [-8000, 4550], rx: 30, rz: 220 },
];

// Hills: gaussian bumps
export const HILLS = [
  { id: 'chamundi', p: m(1250, 1750), h: 150, s: 330 },
  { id: 'nandi', p: [-1100, -4900], h: 170, s: 300 },
  { id: 'ramadevara', p: [-6100, 2750], h: 70, s: 160 },
  { id: 'savandurga', p: [-5300, 1900], h: 90, s: 170 },
];
export function heightAt(x, z) {
  let h = 0;
  for (const H of HILLS) {
    const dx = x - H.p[0], dz = z - H.p[1]; const d2 = dx * dx + dz * dz;
    if (d2 > 9 * H.s * H.s) continue;
    h += H.h * Math.exp(-d2 / (2 * H.s * H.s));
  }
  return h < 0.08 ? 0 : h;
}

export const WORLD = { minX: -14500, maxX: 3800, minZ: -5600, maxZ: 10000 };
export const CHUNK = 400;

// Exclusion zones (landmark footprints) — set by landmarks module
export const EXCLUDE = [];
export function addExclusion(x, z, hw, hd) { EXCLUDE.push([x - hw, z - hd, x + hw, z + hd]); }

// ---------- road polylines resolved ----------
export const ROAD_LINES = [];
function resolvePt(p) { return typeof p === 'string' ? DIST[p].p : p; }
export function resolveRoads() {
  ROAD_LINES.length = 0;
  for (const r of ROADS) {
    const [kn, en, w, ...pts] = r;
    ROAD_LINES.push({ kn, en, w, pts: pts.map(resolvePt).map(p => [p[0], p[1]]), major: true });
  }
  const sp = chamundiSpiral();
  const cr = ROAD_LINES.find(r => r.en === 'Chamundi Hill Road'); cr.pts[cr.pts.length - 1] = sp[0];
  ROAD_LINES.push({ kn: 'ಚಾಮುಂಡಿ ಬೆಟ್ಟದ ಘಾಟ್ ರಸ್ತೆ', en: 'Chamundi Ghat Road', w: 12, pts: sp, major: true });
}

// district street grids
export function districtGridLines(d) {
  const lines = [];
  if (!d.grid) return lines;
  const n = d.grid, b = d.block, half = n * b / 2;
  const [cx, cz] = d.p;
  for (let i = 0; i <= n; i++) {
    const o = -half + i * b;
    lines.push({ w: 11, pts: [[cx - half - 8, cz + o], [cx + half + 8, cz + o]], kn: d.kn, en: d.en });
    lines.push({ w: 11, pts: [[cx + o, cz - half - 8], [cx + o, cz + half + 8]], kn: d.kn, en: d.en });
  }
  return lines;
}

// segment distance helper
export function distToSeg(px, pz, ax, az, bx, bz) {
  const vx = bx - ax, vz = bz - az, wx = px - ax, wz = pz - az;
  const L = vx * vx + vz * vz; let t = L ? (wx * vx + wz * vz) / L : 0; t = Math.max(0, Math.min(1, t));
  const dx = ax + vx * t - px, dz = az + vz * t - pz; return Math.sqrt(dx * dx + dz * dz);
}
export let ALL_LINES = [];
let segGrid = new Map();
const SG = 200;
function sgKey(x, z) { return (Math.floor(x / SG)) + ',' + (Math.floor(z / SG)); }
function indexSegments() {
  segGrid = new Map();
  for (const L of ALL_LINES) for (let i = 0; i < L.pts.length - 1; i++) {
    const a = L.pts[i], b = L.pts[i + 1];
    const minx = Math.min(a[0], b[0]) - L.w, maxx = Math.max(a[0], b[0]) + L.w, minz = Math.min(a[1], b[1]) - L.w, maxz = Math.max(a[1], b[1]) + L.w;
    for (let gx = Math.floor(minx / SG); gx <= Math.floor(maxx / SG); gx++) for (let gz = Math.floor(minz / SG); gz <= Math.floor(maxz / SG); gz++) {
      const k = gx + ',' + gz; if (!segGrid.has(k)) segGrid.set(k, []); segGrid.get(k).push([a, b, L.w, L]);
    }
  }
}
export function nearestRoad(x, z) {
  let best = 1e9, seg = null;
  for (let ox = -1; ox <= 1; ox++) for (let oz = -1; oz <= 1; oz++) {
    const arr = segGrid.get((Math.floor(x / SG) + ox) + ',' + (Math.floor(z / SG) + oz)); if (!arr) continue;
    for (const s of arr) { const d = distToSeg(x, z, s[0][0], s[0][1], s[1][0], s[1][1]) - s[2] / 2; if (d < best) { best = d; seg = s; } }
  }
  return { d: best, seg };
}
function overlapsRoad(x, z, rad) { return nearestRoad(x, z).d < rad + 2.5; }
function footprintClear(x, z, w, d, rot) {
  const c = Math.cos(rot), s = Math.sin(rot);
  for (const [lx, lz] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const px = lx * w / 2, pz = lz * d / 2; const wx = x + px * c + pz * s, wz = z - px * s + pz * c;
    if (nearestRoad(wx, wz).d < 1.2) return false;
  }
  return true;
}
function excluded(x, z, rad) { for (const e of EXCLUDE) if (x + rad > e[0] && x - rad < e[2] && z + rad > e[1] && z - rad < e[3]) return true; return false; }
function inLake(x, z, rad) { for (const L of LAKES) { const dx = (x - L.p[0]) / (L.rx + rad), dz = (z - L.p[1]) / (L.rz + rad); if (dx * dx + dz * dz < 1) return true; } return false; }

// ---------- collision (oriented boxes, spatial hash) ----------
const CG = 40; const colGrid = new Map();
export function addCollider(x, z, hw, hd, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  const ex = Math.abs(c) * hw + Math.abs(s) * hd, ez = Math.abs(s) * hw + Math.abs(c) * hd;
  const box = { x, z, hw, hd, c, s };
  for (let gx = Math.floor((x - ex) / CG); gx <= Math.floor((x + ex) / CG); gx++) for (let gz = Math.floor((z - ez) / CG); gz <= Math.floor((z + ez) / CG); gz++) {
    const k = gx * 100000 + gz; let a = colGrid.get(k); if (!a) colGrid.set(k, a = []); a.push(box);
  }
}
export function collide(x, z, r) {
  const a = colGrid.get(Math.floor(x / CG) * 100000 + Math.floor(z / CG));
  const out = { hit: false, nx: 0, nz: 0, x, z };
  if (!a) return out;
  for (const b of a) {
    const dx = x - b.x, dz = z - b.z;
    const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; // inverse rotate
    const qx = Math.max(-b.hw, Math.min(b.hw, lx)), qz = Math.max(-b.hd, Math.min(b.hd, lz));
    let ddx = lx - qx, ddz = lz - qz; const d2 = ddx * ddx + ddz * ddz;
    if (d2 < r * r) {
      let d = Math.sqrt(d2), nlx, nlz;
      if (d < 1e-4) { // inside: push out along smallest axis
        const px = b.hw - Math.abs(lx), pz = b.hd - Math.abs(lz);
        if (px < pz) { nlx = Math.sign(lx) || 1; nlz = 0; d = -px; } else { nlx = 0; nlz = Math.sign(lz) || 1; d = -pz; }
      } else { nlx = ddx / d; nlz = ddz / d; }
      const push = r - d;
      const nx = nlx * b.c + nlz * b.s, nz = -nlx * b.s + nlz * b.c; // rotate back
      out.hit = true; out.nx = nx; out.nz = nz; out.x += nx * push; out.z += nz * push; x = out.x; z = out.z;
    }
  }
  return out;
}

export function districtAt(x, z) {
  let best = null, bd = 1e9;
  for (const d of DISTRICTS) { const dx = x - d.p[0], dz = z - d.p[1]; const dd = Math.sqrt(dx * dx + dz * dz) - d.r; if (dd < bd) { bd = dd; best = d; } }
  return { d: best, inside: bd < 120 };
}
export function cityAt(x, z) { return x < -10200 ? 'mys' : x < -5000 ? 'route' : 'blr'; }

// ---------- building generation (deterministic), stored per chunk ----------
const chunks = new Map(); // key -> {buildings:[], trees:[], lamps:[], signs:[], mesh:null}
function ckey(x, z) { return Math.floor(x / CHUNK) + ',' + Math.floor(z / CHUNK); }
function chunkOf(x, z) { const k = ckey(x, z); let c = chunks.get(k); if (!c) chunks.set(k, c = { k, b: [], t: [], l: [], s: [], group: null }); return c; }

const STYLE = {
  commercial: { h: [9, 34], w: [10, 18], cols: ['#e8d9c0', '#d4b48c', '#f2efe6', '#c9d6df', '#e0c3a0', '#b7c4c9', '#f4e3b5', '#d9a6a1'], sign: 0.9, per: 4 },
  residential: { h: [6, 15], w: [8, 13], cols: ['#f2e6c9', '#e9c9a6', '#cfe0c8', '#f5d5d0', '#dde4f0', '#f7efd8', '#e8d1f0', '#ffe2a8', '#c6e3e8'], sign: 0.35, per: 4 },
  town: { h: [5, 12], w: [8, 13], cols: ['#efe0c0', '#e6c49c', '#dcd2bd', '#f4d9a8', '#cfd8c4', '#f0c9b8'], sign: 0.6, per: 4 },
  rural: { h: [4, 7], w: [7, 11], cols: ['#e9d6b0', '#d8b48a', '#f0e6cc', '#c79f74', '#e3c890'], sign: 0.6, per: 3 },
  tech: { h: [30, 85], w: [26, 44], cols: ['#8fb3c9', '#6f93ad', '#a7c4d6', '#7ea6b8', '#b9cbd6', '#5f8197'], sign: 0.25, per: 2 },
};

function addTree(c, x, z, kind, r) {
  // kind 0 raintree, 1 palm, 2 pink tabebuia, 3 jacaranda, 4 gulmohar
  c.t.push([x, z, kind, 0.8 + r * 0.6]);
}

export function prepareRoads() {
  resolveRoads();
  ALL_LINES = [...ROAD_LINES];
  for (const d of DISTRICTS) for (const L of districtGridLines(d)) ALL_LINES.push(L);
  indexSegments();
}
export function generateWorld() {
  const R = rng(360);
  let slotCounter = 0;
  const place = (d, x, z, w, dd, h, rot, col, signChance, style) => {
    const rad = Math.max(w, dd) * 0.72;
    if (!footprintClear(x, z, w, dd, rot) || excluded(x, z, Math.max(w, dd) * 0.5) || inLake(x, z, rad) || heightAt(x, z) > 1) return false;
    const c = chunkOf(x, z);
    c.b.push([x, z, w, dd, h, rot, col]);
    addCollider(x, z, w / 2, dd / 2, rot);
    if (R() < signChance) {
      const sw = Math.min(w * 0.88, 9), sh = sw / 4;
      const fx = x + Math.sin(rot) * (dd / 2 + 0.08), fz = z + Math.cos(rot) * (dd / 2 + 0.08);
      let slot = Math.floor(R() * ATLAS.cols * ATLAS.rows);
      if (style === 'tech') slot = SHOP_SIGNS.findIndex(s => s[2] === 'tech');
      if (d && d.city === 'mys' && R() < 0.5) slot = SHOP_SIGNS.findIndex(s => s[1] === ['Mysore Pak', 'Mysore Silk', 'Sandalwood', 'Mysuru Jasmine', 'Incense', 'Masala Dosa'][Math.floor(R() * 6)]);
      if (d && d.id === 'channapatna' && R() < 0.6) slot = SHOP_SIGNS.findIndex(s => s[1] === 'Channapatna Toys');
      if (d && (d.id === 'maddur') && R() < 0.6) slot = SHOP_SIGNS.findIndex(s => s[1] === 'Maddur Vada');
      if (d && (d.id === 'bidadi') && R() < 0.6) slot = SHOP_SIGNS.findIndex(s => s[1] === 'Thatte Idli');
      if (d && (d.id === 'mandya') && R() < 0.5) slot = SHOP_SIGNS.findIndex(s => s[1] === 'Jaggery & Cane');
      if (d && (d.id === 'indiranagar' || d.id === 'church' || d.id === 'koramangala') && R() < 0.5) slot = SHOP_SIGNS.findIndex(s => s[2] === 'pub') + Math.floor(R() * 4);
      if (slot < 0) slot = 0;
      c.s.push([fx, Math.min(h - 1, style === 'tech' ? h - 3 : 4.2), fz, rot, sw, sh, slot]);
      slotCounter++;
    }
    return true;
  };

  // District blocks
  for (const d of DISTRICTS) {
    const st = STYLE[d.type]; if (!st || !d.grid) continue;
    const n = d.grid, b = d.block, half = n * b / 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const bx0 = d.p[0] - half + i * b + 8, bz0 = d.p[1] - half + j * b + 8, inner = b - 16;
      // small park in some blocks
      if (R() < 0.12) { const c = chunkOf(bx0 + inner / 2, bz0 + inner / 2); for (let k = 0; k < 8; k++) addTree(c, bx0 + R() * inner, bz0 + R() * inner, Math.floor(R() * 5) % 5, R()); continue; }
      const per = st.per;
      const side = inner / per;
      for (let s = 0; s < 4; s++) for (let k = 0; k < per; k++) {
        const w = Math.min(side * 0.92, st.w[0] + R() * (st.w[1] - st.w[0]));
        const dep = Math.min(inner * 0.42, st.w[0] + R() * (st.w[1] - st.w[0]) * 0.9);
        let h = st.h[0] + Math.pow(R(), 1.6) * (st.h[1] - st.h[0]);
        if (d.id === 'mg' && R() < 0.15) h += 30; if (d.type === 'tech' && R() < 0.3) h *= 1.3;
        const o = side * (k + 0.5);
        let x, z, rot;
        if (s === 0) { x = bx0 + o; z = bz0 + dep / 2; rot = Math.PI; }
        else if (s === 1) { x = bx0 + o; z = bz0 + inner - dep / 2; rot = 0; }
        else if (s === 2) { x = bx0 + dep / 2; z = bz0 + o; rot = -Math.PI / 2; }
        else { x = bx0 + inner - dep / 2; z = bz0 + o; rot = Math.PI / 2; }
        if ((s >= 2) && (k === 0 || k === per - 1)) continue; // corners
        const col = st.cols[Math.floor(R() * st.cols.length)];
        place(d, x, z, w, dep, h, rot, col, st.sign, d.type);
      }
      // trees on block edges (avenue trees)
      const c = chunkOf(bx0, bz0);
      for (let k = 0; k < 3; k++) addTree(c, bx0 - 2.5, bz0 + R() * inner, d.city === 'mys' ? (R() < .5 ? 0 : 4) : [0, 2, 3, 0][Math.floor(R() * 4)], R());
    }
  }
  // Roadside development along highways (outside districts)
  for (const L of ROAD_LINES) {
    for (let i = 0; i < L.pts.length - 1; i++) {
      const a = L.pts[i], b2 = L.pts[i + 1];
      const dx = b2[0] - a[0], dz = b2[1] - a[1]; const len = Math.hypot(dx, dz); const ux = dx / len, uz = dz / len;
      const rotL = Math.atan2(-uz, ux) ; // facing perpendicular
      for (let t = 10; t < len; t += 14 + R() * 18) {
        const px = a[0] + ux * t, pz = a[1] + uz * t;
        const { d, inside } = districtAt(px, pz);
        const rural = !inside;
        for (const side of [-1, 1]) {
          // perpendicular (left normal = (-uz, ux))
          const nx = -uz * side, nz = ux * side;
          if (R() < (rural ? 0.22 : 0.0)) {
            const st = STYLE[cityAt(px, pz) === 'route' ? 'rural' : 'town'];
            const w = st.w[0] + R() * (st.w[1] - st.w[0]), dep = 8 + R() * 5, h = st.h[0] + R() * (st.h[1] - st.h[0]);
            const off = L.w / 2 + 5 + dep / 2;
            const rot = Math.atan2(-nx, -nz); // front faces road
            place(d, px + nx * off, pz + nz * off, w, dep, h, rot, st.cols[Math.floor(R() * st.cols.length)], 0.75, 'rural');
          }
          // trees & lamps
          if (R() < 0.55) { const off = L.w / 2 + 2 + R() * 25; const tx = px + nx * off, tz = pz + nz * off; if (!overlapsRoad(tx, tz, 1.5) && !inLake(tx, tz, 2) && !excluded(tx, tz, 2)) addTree(chunkOf(tx, tz), tx, tz, cityAt(px, pz) === 'blr' ? [0, 0, 2, 3, 4][Math.floor(R() * 5)] : (R() < 0.6 ? 1 : 0), R()); }
        }
      }
      // lamps every 36m both sides
      for (let t = 0; t < len; t += 36) {
        const px = a[0] + ux * t, pz = a[1] + uz * t;
        for (const side of [-1, 1]) {
          const nx = -uz * side, nz = ux * side, off = L.w / 2 + 1.2;
          chunkOf(px + nx * off, pz + nz * off).l.push([px + nx * off, pz + nz * off, Math.atan2(-nx, -nz)]);
        }
      }
    }
  }
  // Fields for rural corridor: sugarcane / ragi patches stored as trees kind 5 (crop rows)
  for (let k = 0; k < 900; k++) {
    const t = R(); const a = DIST.bidadi.p, b2 = DIST.srirangapatna.p;
    const px = a[0] + (b2[0] - a[0]) * t + (R() - 0.5) * 900, pz = a[1] + (b2[1] - a[1]) * t + (R() - 0.5) * 900;
    if (overlapsRoad(px, pz, 4) || inLake(px, pz, 4) || heightAt(px, pz) > 0.5 || districtAt(px, pz).inside) continue;
    addTree(chunkOf(px, pz), px, pz, R() < 0.55 ? 1 : 0, R());
  }
  // Scattered trees in park-type districts (Cubbon / Lalbagh / Zoo / KRS)
  for (const d of DISTRICTS) if (d.type === 'park' || d.type === 'hill') {
    const cnt = d.type === 'hill' ? 260 : 220;
    for (let k = 0; k < cnt; k++) {
      const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * d.r;
      const px = d.p[0] + Math.cos(a) * rr, pz = d.p[1] + Math.sin(a) * rr;
      if (overlapsRoad(px, pz, 2) || inLake(px, pz, 3) || excluded(px, pz, 3)) continue;
      addTree(chunkOf(px, pz), px, pz, [0, 0, 2, 3, 4][Math.floor(R() * 5)], R());
    }
  }
  return { chunks: chunks.size };
}

// ---------- building material with procedural windows (world-space) ----------
export const bldUniforms = { uNight: { value: 0 }, uWet: { value: 0 } };
let bldMat = null, boxGeo = null;
function getBuildingMaterial() {
  if (bldMat) return bldMat;
  bldMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0.05 });
  bldMat.onBeforeCompile = sh => {
    sh.uniforms.uNight = bldUniforms.uNight;
    sh.vertexShader = 'varying vec3 vWP; varying vec3 vWN; varying vec3 vSeed;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp4 = vec4(transformed,1.0);
      mat4 nbIM = mat4(1.0);
      #ifdef USE_INSTANCING
        nbIM = instanceMatrix;
      #endif
      vWP = (modelMatrix * nbIM * wp4).xyz;
      vWN = normalize(mat3(modelMatrix) * mat3(nbIM) * objectNormal);
      vSeed = (modelMatrix * nbIM * vec4(0.0,0.0,0.0,1.0)).xyz;`);
    sh.fragmentShader = 'uniform float uNight; varying vec3 vWP; varying vec3 vWN; varying vec3 vSeed;\nfloat h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float isWall = 1.0 - step(0.5, abs(vWN.y));
        vec2 wc = abs(vWN.x) > 0.5 ? vec2(vWP.z, vWP.y) : vec2(vWP.x, vWP.y);
        float fh = 3.3; float ww = 2.8;
        vec2 cell = vec2(wc.x / ww, (wc.y - vSeed.y) / fh);
        vec2 f = fract(cell);
        vec2 fw = fwidth(cell) * 1.2;
        float wx = smoothstep(0.2 - fw.x, 0.2 + fw.x, f.x) * (1.0 - smoothstep(0.8 - fw.x, 0.8 + fw.x, f.x));
        float wy = smoothstep(0.28 - fw.y, 0.28 + fw.y, f.y) * (1.0 - smoothstep(0.82 - fw.y, 0.82 + fw.y, f.y));
        float far = smoothstep(0.25, 0.7, max(fw.x, fw.y));
        float win = mix(wx * wy, 0.33, far) * isWall * step(1.0, cell.y);
        float hh = h21(floor(cell) + vSeed.xz*0.013);
        float tierBand = step(0.92, fract(cell.y*0.25+0.1))*isWall*0.12;
        diffuseColor.rgb *= 1.0 - tierBand;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.09,0.12,0.16)+vec3(0.05)*hh, win*0.88);
        diffuseColor.rgb *= mix(1.0, 0.72, (1.0-isWall));
        diffuseColor.rgb *= 0.86 + 0.14*smoothstep(0.0, 6.0, vWP.y - vSeed.y);
        float gWin = win;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.12, gWin);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float lit = step(0.42, hh);
        totalEmissiveRadiance += gWin * lit * uNight * mix(vec3(1.0,0.75,0.42), vec3(0.75,0.85,1.0), step(0.8,hh)) * (0.7 + 1.1*fract(hh*13.0));`);
  };
  boxGeo = new THREE.BoxGeometry(1, 1, 1); boxGeo.translate(0, 0.5, 0);
  return bldMat;
}

// Trees: trunk + canopy instanced
let treeAssets = null;
function getTreeAssets() {
  if (treeAssets) return treeAssets;
  const trunk = new THREE.CylinderGeometry(0.35, 0.6, 1, 6); trunk.translate(0, 0.5, 0);
  const canopy = new THREE.IcosahedronGeometry(1, 1); canopy.scale(1, 0.62, 1);
  const palmTop = new THREE.ConeGeometry(1, 0.75, 9, 2, true); { const pp = palmTop.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i); const a = Math.atan2(z, x); const r = Math.hypot(x, z); const k = 0.55 + 0.45 * Math.abs(Math.cos(a * 4.5)); pp.setXYZ(i, x * k, pp.getY(i) - r * r * 0.35, z * k); } palmTop.computeVertexNormals(); }
  treeAssets = {
    trunk, canopy, palmTop,
    trunkMat: new THREE.MeshStandardMaterial({ color: 0x5b4330, roughness: 1 }),
    leafMat: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true }),
    palmMat: new THREE.MeshStandardMaterial({ color: 0x4f8a2a, roughness: 0.9, side: THREE.DoubleSide, flatShading: true }),
  };
  return treeAssets;
}
const LEAF = [new THREE.Color('#3f7a2f'), new THREE.Color('#4c8c34'), new THREE.Color('#f08cc0'), new THREE.Color('#9b7fd6'), new THREE.Color('#d9472b')];

// Street lamps
let lampAssets = null;
export const lampMats = { head: null };
function getLampAssets() {
  if (lampAssets) return lampAssets;
  const pole = new THREE.CylinderGeometry(0.09, 0.14, 8, 5); pole.translate(0, 4, 0);
  const arm = new THREE.BoxGeometry(0.12, 0.12, 2.2); arm.translate(0, 8, -1.0);
  const head = new THREE.BoxGeometry(0.5, 0.18, 0.9); head.translate(0, 7.9, -2.0);
  lampMats.head = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffc777, emissiveIntensity: 0 });
  lampAssets = { pole, arm, head, poleMat: new THREE.MeshStandardMaterial({ color: 0x777b80, metalness: 0.6, roughness: 0.5 }) };
  return lampAssets;
}
let poolGeo = null; export const poolMat = new THREE.MeshBasicMaterial({ color: 0xffb35c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
function getPoolGeo() {
  if (poolGeo) return poolGeo;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  poolMat.map = new THREE.CanvasTexture(cv);
  poolGeo = new THREE.PlaneGeometry(9, 9); poolGeo.rotateX(-Math.PI / 2);
  return poolGeo;
}

const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3(), tmpC = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
function buildChunk(c, quality) {
  const g = new THREE.Group(); g.name = 'chunk ' + c.k;
  if (c.b.length) {
    const mat = getBuildingMaterial();
    const im = new THREE.InstancedMesh(boxGeo, mat, c.b.length);
    c.b.forEach((b, i) => {
      tmpQ.setFromAxisAngle(up, b[5]); tmpS.set(b[2], b[4], b[3]); tmpP.set(b[0], 0, b[1]);
      tmpM.compose(tmpP, tmpQ, tmpS); im.setMatrixAt(i, tmpM); im.setColorAt(i, tmpC.set(b[6]));
    });
    im.castShadow = quality >= 2; im.receiveShadow = true; g.add(im);
    // rooftop water tanks (very Bengaluru!) on low buildings
    const tanks = c.b.filter(b => b[4] < 18);
    if (tanks.length) {
      const tg = new THREE.CylinderGeometry(0.7, 0.7, 1.4, 8); tg.translate(0, 0.7, 0);
      const ti = new THREE.InstancedMesh(tg, tankMat, tanks.length);
      tanks.forEach((b, i) => { tmpQ.identity(); tmpS.set(1, 1, 1); tmpP.set(b[0] + b[2] * 0.25, b[4], b[1] - b[3] * 0.2); tmpM.compose(tmpP, tmpQ, tmpS); ti.setMatrixAt(i, tmpM); });
      g.add(ti);
    }
  }
  if (c.t.length) {
    const A = getTreeAssets();
    const nonPalm = c.t.filter(t => t[2] !== 1), palm = c.t.filter(t => t[2] === 1);
    const all = c.t;
    const tr = new THREE.InstancedMesh(A.trunk, A.trunkMat, all.length);
    all.forEach((t, i) => { const s = t[3]; const isP = t[2] === 1; tmpQ.identity(); tmpS.set(isP ? 0.5 * s : s, isP ? 11 * s : 4.5 * s, isP ? 0.5 * s : s); tmpP.set(t[0], heightAt(t[0], t[1]), t[1]); tmpM.compose(tmpP, tmpQ, tmpS); tr.setMatrixAt(i, tmpM); });
    tr.castShadow = quality >= 3; g.add(tr);
    if (nonPalm.length) {
      const cn = new THREE.InstancedMesh(A.canopy, A.leafMat, nonPalm.length);
      nonPalm.forEach((t, i) => { const s = t[3] * (t[2] === 0 ? 5.2 : 3.6); tmpQ.setFromAxisAngle(up, t[0]); tmpS.set(s, s, s); tmpP.set(t[0], heightAt(t[0], t[1]) + 4.2 * t[3] + s * 0.25, t[1]); tmpM.compose(tmpP, tmpQ, tmpS); cn.setMatrixAt(i, tmpM); cn.setColorAt(i, tmpC.copy(LEAF[t[2] === 0 ? (Math.abs(Math.floor(t[0])) % 2) : t[2]])); });
      cn.castShadow = quality >= 2; cn.receiveShadow = true; g.add(cn);
    }
    if (palm.length) {
      const pm = new THREE.InstancedMesh(A.palmTop, A.palmMat, palm.length);
      palm.forEach((t, i) => { const s = t[3] * 3.0; tmpQ.setFromAxisAngle(up, t[1]); tmpS.set(s, s, s); tmpP.set(t[0], heightAt(t[0], t[1]) + 11 * t[3], t[1]); tmpM.compose(tmpP, tmpQ, tmpS); pm.setMatrixAt(i, tmpM); });
      g.add(pm);
    }
  }
  if (c.l.length) {
    const A = getLampAssets(); const pg = getPoolGeo();
    const meshes = [new THREE.InstancedMesh(A.pole, A.poleMat, c.l.length), new THREE.InstancedMesh(A.arm, A.poleMat, c.l.length), new THREE.InstancedMesh(A.head, lampMats.head, c.l.length), new THREE.InstancedMesh(pg, poolMat, c.l.length)];
    c.l.forEach((l, i) => {
      tmpQ.setFromAxisAngle(up, l[2]); tmpS.set(1, 1, 1); tmpP.set(l[0], heightAt(l[0], l[1]), l[1]); tmpM.compose(tmpP, tmpQ, tmpS);
      for (let k = 0; k < 3; k++) meshes[k].setMatrixAt(i, tmpM);
      const off = new THREE.Vector3(0, 0, -2.4).applyQuaternion(tmpQ); tmpP.set(l[0] + off.x, heightAt(l[0], l[1]) + 0.09, l[1] + off.z); tmpM.compose(tmpP, tmpQ, tmpS); meshes[3].setMatrixAt(i, tmpM);
    });
    meshes[3].renderOrder = 2; meshes.forEach(x => g.add(x));
  }
  if (c.s.length) {
    const arr = { pos: [], nrm: [], uv: [], idx: [] };
    for (const s of c.s) pushSignQuad(arr, s[0], s[1], s[2], s[3], s[4], s[5], s[6]);
    const sm = buildMergedSigns(arr); if (sm) g.add(sm);
  }
  return g;
}
const tankMat = new THREE.MeshStandardMaterial({ color: 0x1f1f1f, roughness: 0.6 });

export const streaming = { loaded: new Set(), radius: 2 };
export function updateChunks(scene, px, pz, quality, force = false) {
  const R = streaming.radius;
  const cx = Math.floor(px / CHUNK), cz = Math.floor(pz / CHUNK);
  const want = new Set();
  for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { if (i * i + j * j > R * R + 1) continue; const k = (cx + i) + ',' + (cz + j); if (chunks.has(k)) want.add(k); }
  let built = 0;
  for (const k of want) if (!streaming.loaded.has(k)) {
    if (built >= (force ? 999 : 2)) break;
    const c = chunks.get(k); c.group = buildChunk(c, quality); scene.add(c.group); c.group.updateMatrixWorld(true); c.group.traverse(o => { o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; }); streaming.loaded.add(k); built++;
  }
  for (const k of [...streaming.loaded]) if (!want.has(k)) {
    const c = chunks.get(k); if (c.group) { scene.remove(c.group); c.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isMesh && o.geometry && o.geometry.attributes.uv && o.material === ATLAS.mat) o.geometry.dispose(); }); c.group = null; }
    streaming.loaded.delete(k);
  }
}
export function rebuildAllChunks(scene, quality) {
  for (const k of [...streaming.loaded]) { const c = chunks.get(k); if (c.group) scene.remove(c.group); c.group = null; streaming.loaded.delete(k); }
}

// ---------- static world: ground, roads, lakes, hills ----------
function canvasTex(w, h, fn, rep) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.repeat.set(rep, rep); return t;
}
function noise(c, w, h, base, amp, n = 4000, s = 2) {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const v = (Math.random() - 0.5) * amp; c.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v)})`; c.fillRect(Math.random() * w, Math.random() * h, s, s); }
}
export const roadMats = [];
export function buildStatic(scene) {
  // Ground
  const groundTex = canvasTex(512, 512, (c, w, h) => {
    noise(c, w, h, '#6f8a4a', 0.12, 9000, 3);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${120 + Math.random() * 60},${100 + Math.random() * 40},60,0.18)`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 0, 7); c.fill(); }
  });
  groundTex.repeat.set(900, 900);
  const W = WORLD.maxX - WORLD.minX + 4000, H = WORLD.maxZ - WORLD.minZ + 4000;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set((WORLD.minX + WORLD.maxX) / 2, 0, (WORLD.minZ + WORLD.maxZ) / 2);
  ground.receiveShadow = true; scene.add(ground);
  // paved district plazas
  const paveTex = canvasTex(256, 256, (c, w, h) => { noise(c, w, h, '#a39a8c', 0.15, 3000, 2); c.strokeStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } });
  const paveMat = new THREE.MeshStandardMaterial({ map: paveTex, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  roadMats.push(paveMat);
  for (const d of DISTRICTS) if (d.grid) {
    const s = d.grid * d.block + 10;
    const geo = new THREE.PlaneGeometry(s, s); geo.rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * s / 12, uv.getY(i) * s / 12);
    const p = new THREE.Mesh(geo, paveMat); p.position.set(d.p[0], 0.02, d.p[1]); p.receiveShadow = true; scene.add(p);
  }
  // field patches along corridor (sugarcane green/yellow ragi)
  const fieldMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -0.5 });
  { const pos = [], col = []; const R = rng(77); const cols = ['#7cae3e', '#9cbc4a', '#c9b45a', '#5f9b38', '#b5a24c', '#8fbf5a'].map(c => new THREE.Color(c));
    for (let i = 0; i < 520; i++) {
      const t = R(); const a = DIST.kengeri.p, b = DIST.srirangapatna.p;
      const x = a[0] + (b[0] - a[0]) * t + (R() - 0.5) * 1400, z = a[1] + (b[1] - a[1]) * t + (R() - 0.5) * 1400;
      const w = 40 + R() * 80, h = 30 + R() * 70; const rot = R() * 0.6;
      if (nearestRoad(x, z).d < Math.max(w, h) * 0.75 || districtAt(x, z).inside || heightAt(x, z) > 0.5) continue;
      const c = cols[Math.floor(R() * cols.length)];
      const cs = Math.cos(rot), sn = Math.sin(rot);
      const P = (lx, lz) => [x + lx * cs - lz * sn, 0.03, z + lx * sn + lz * cs];
      const q = [P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)];
      for (const k of [0, 2, 1, 0, 3, 2]) { pos.push(...q[k]); col.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const fm = new THREE.Mesh(g, fieldMat); fm.receiveShadow = true; scene.add(fm);
  }

  // Roads
  const asphalt = (lines) => canvasTex(256, 512, (c, w, h) => {
    noise(c, w, h, '#3d3f43', 0.18, 6000, 2);
    c.fillStyle = '#e8e8e8'; c.fillRect(6, 0, 6, h); c.fillRect(w - 12, 0, 6, h);
    if (lines === 2) { c.fillStyle = '#f2c230'; c.fillRect(w / 2 - 6, 0, 4, h); c.fillRect(w / 2 + 2, 0, 4, h); c.fillStyle = '#eee'; for (let y = 0; y < h; y += 128) { c.fillRect(w * 0.25 - 2, y, 4, 64); c.fillRect(w * 0.75 - 2, y, 4, 64); } }
    else { c.fillStyle = '#eee'; for (let y = 0; y < h; y += 128) c.fillRect(w / 2 - 3, y, 6, 70); }
    // tyre wear
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(w * 0.18, 0, 14, h); c.fillRect(w * 0.62, 0, 14, h);
  });
  const hwTex = asphalt(2), stTex = asphalt(1);
  const mkMat = (t) => { const mm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); roadMats.push(mm); return mm; };
  const hwMat = mkMat(hwTex), stMat = mkMat(stTex);
  const jointMat = mkMat(canvasTex(128, 128, (c, w, h) => noise(c, w, h, '#3d3f43', 0.18, 1500, 2)));
  const buildLines = (lines, mat, y0) => {
    const pos = [], uv = [], idx = [], jpos = [];
    for (const L of lines) {
      // subdivide for height following
      const pts = [];
      for (let i = 0; i < L.pts.length - 1; i++) {
        const a = L.pts[i], b = L.pts[i + 1]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.ceil(len / 30));
        for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
      }
      pts.push(L.pts[L.pts.length - 1]);
      let v = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1]; const dx = b[0] - a[0], dz = b[1] - a[1]; const len = Math.hypot(dx, dz); if (len < 0.01) continue;
        const nx = -dz / len * L.w / 2, nz = dx / len * L.w / 2;
        const ya = heightAt(a[0], a[1]) + y0, yb = heightAt(b[0], b[1]) + y0;
        const base = pos.length / 3;
        pos.push(a[0] + nx, ya, a[1] + nz, a[0] - nx, ya, a[1] - nz, b[0] - nx, yb, b[1] - nz, b[0] + nx, yb, b[1] + nz);
        const v2 = v + len / (L.w * 2);
        uv.push(0, v, 1, v, 1, v2, 0, v2); v = v2;
        idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
      }
      for (const p of L.pts) jpos.push([p[0], p[1], L.w / 2]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, mat); mesh.receiveShadow = true; scene.add(mesh);
    // joints (circular fills)
    const jg = []; for (const [x, z, r] of jpos) { const c = new THREE.CircleGeometry(r, 28); c.rotateX(-Math.PI / 2); c.translate(x, heightAt(x, z) + y0 - 0.01, z); jg.push(c); }
    return jg;
  };
  const j1 = buildLines(ROAD_LINES, hwMat, 0.07);
  const gridLines = ALL_LINES.filter(l => !l.major);
  const j2 = buildLines(gridLines, stMat, 0.06);
  const merged = mergeGeos([...j1, ...j2]); const jm = new THREE.Mesh(merged, jointMat); jm.receiveShadow = true; scene.add(jm);

  // Lakes
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x2d6f86, roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.92 });
  for (const L of LAKES) { const g = new THREE.CircleGeometry(1, 48); g.rotateX(-Math.PI / 2); const w = new THREE.Mesh(g, waterMat); w.scale.set(L.rx, 1, L.rz); w.position.set(L.p[0], 0.1, L.p[1]); scene.add(w);
    const bank = new THREE.Mesh(new THREE.RingGeometry(1, 1.06, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9a8a6a, roughness: 1 })); bank.scale.set(L.rx, 1, L.rz); bank.position.set(L.p[0], 0.11, L.p[1]); scene.add(bank); }
  // Hills
  const rockTex = canvasTex(256, 256, (c, w, h) => { noise(c, w, h, '#6d7d45', 0.25, 7000, 3); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(140,130,110,${0.25 + Math.random() * 0.3})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 12, 0, 7); c.fill(); } }, 30);
  const hillMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 1, flatShading: false });
  for (const H of HILLS) {
    const S = H.s * 6; const g = new THREE.PlaneGeometry(S, S, 90, 90); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + H.p[0], z = p.getZ(i) + H.p[1]; const n = Math.sin(x * 0.05) * Math.cos(z * 0.06) * 2.5; let h = heightAt(x, z); h = h > 0.5 ? h + n * Math.min(1, h / 20) : -0.3; p.setY(i, h); }
    g.computeVertexNormals();
    const mm = new THREE.Mesh(g, hillMat); mm.position.set(H.p[0], 0, H.p[1]); mm.receiveShadow = true; mm.castShadow = false; scene.add(mm);
  }
  // Chamundi hill spiral road (drivable thanks to heightAt)
  return { hwMat, stMat };
}

export function chamundiSpiral() {
  const H = HILLS[0]; const pts = [];
  const start = Math.atan2(DIST.zoo.p[1] - H.p[1], DIST.zoo.p[0] - H.p[0]);
  for (let i = 0; i <= 64; i++) { const t = i / 64; const a = start + t * Math.PI * 3.2; const r = 900 - t * 860; pts.push([H.p[0] + Math.cos(a) * r, H.p[1] + Math.sin(a) * r]); }
  return pts;
}

function mergeGeos(geos) {
  let total = 0, itotal = 0; for (const g of geos) { total += g.attributes.position.count; itotal += g.index.count; }
  const pos = new Float32Array(total * 3), nrm = new Float32Array(total * 3), uv = new Float32Array(total * 2), idx = new Uint32Array(itotal);
  let o = 0, io = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o * 3); nrm.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); for (let i = 0; i < g.index.count; i++) idx[io + i] = g.index.array[i] + o; o += g.attributes.position.count; io += g.index.count; g.dispose(); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); m.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); m.setIndex(new THREE.BufferAttribute(idx, 1)); return m;
}
export { mergeGeos };
