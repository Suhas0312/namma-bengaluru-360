// NAMMA BENGALURU 360 — enterable interiors, shops, life-sim economy & missions
import * as THREE from 'three';
import { DIST, DISTRICTS } from './bengaluru_corridor.js';
import { makeSignMesh, KN_FONT, createFlag } from './kannada_signage_flags.js';
import { personMesh, animatePerson } from './vehicles_plates.js';
import { ENTRANCES } from './landmarks_malls.js';

export const IO = [-18000, 0, -9000]; // interior origin (far outside the map)

// item: [kn, en, price, energy, tag]
export const MENUS = {
  darshini: [['ಇಡ್ಲಿ ವಡೆ', 'Idli Vada', 45, 20, 'idli'], ['ಮಸಾಲೆ ದೋಸೆ', 'Masala Dosa', 70, 30, 'dosa'], ['ಫಿಲ್ಟರ್ ಕಾಫಿ', 'Filter Coffee', 25, 12, 'coffee'], ['ಕೇಸರಿ ಬಾತ್', 'Kesari Bath', 40, 15, 'kesari'], ['ಖಾರಾ ಬಾತ್', 'Khara Bath', 40, 18, 'khara'], ['ಬಿಸಿಬೇಳೆ ಬಾತ್', 'Bisibele Bath', 60, 28, 'bisibele'], ['ತಟ್ಟೆ ಇಡ್ಲಿ', 'Thatte Idli', 50, 24, 'thatte'], ['ಮದ್ದೂರು ವಡೆ', 'Maddur Vada', 35, 16, 'maddur'], ['ರಾಗಿ ಮುದ್ದೆ ಊಟ', 'Ragi Mudde Meal', 90, 40, 'mudde']],
  bakery: [['ಮೈಸೂರು ಪಾಕ್', 'Mysore Pak', 60, 15, 'mysorepak'], ['ದಿಲ್‌ಪಸಂದ್', 'Dilpasand', 30, 12, 'dilpasand'], ['ಬೆಣ್ಣೆ ಬಿಸ್ಕತ್', 'Butter Biscuits', 40, 8, 'biscuit'], ['ವೆಜ್ ಪಫ್', 'Veg Puff', 25, 12, 'puff'], ['ಹನಿ ಕೇಕ್', 'Honey Cake', 30, 10, 'cake'], ['ಟೀ', 'Tea', 15, 8, 'tea']],
  cafe: [['ಕೋಲ್ಡ್ ಕಾಫಿ', 'Cold Coffee', 120, 12, 'coldcoffee'], ['ಕ್ಯಾಪುಚಿನೋ', 'Cappuccino', 150, 12, 'cappuccino'], ['ಫಿಲ್ಟರ್ ಕಾಫಿ', 'Filter Coffee', 60, 12, 'coffee'], ['ಸ್ಯಾಂಡ್‌ವಿಚ್', 'Sandwich', 140, 25, 'sandwich'], ['ರಾಗಿ ಕುಕೀಸ್', 'Ragi Cookies', 80, 10, 'cookies'], ['ಎಳನೀರು', 'Tender Coconut', 50, 14, 'coconut']],
  pub: [['ಮಾಕ್‌ಟೇಲ್', 'Mocktail', 180, 8, 'mocktail'], ['ಲೈಮ್ ಸೋಡಾ', 'Lime Soda', 90, 6, 'soda'], ['ನಾಚೋಸ್', 'Nachos', 220, 18, 'nachos'], ['ಪಿಜ್ಜಾ', 'Pizza', 350, 35, 'pizza'], ['ಪನೀರ್ ಟಿಕ್ಕಾ', 'Paneer Tikka', 280, 28, 'paneer'], ['ಲೈವ್ ಮ್ಯೂಸಿಕ್ ಪ್ರವೇಶ', 'Live Music Entry', 300, 5, 'gig']],
  mall: [['ಬಿರಿಯಾನಿ (ಫುಡ್ ಕೋರ್ಟ್)', 'Biryani (Food Court)', 220, 38, 'biryani'], ['ಪಾನಿಪುರಿ', 'Pani Puri', 60, 12, 'panipuri'], ['ಐಸ್‌ಕ್ರೀಮ್', 'Ice Cream', 90, 8, 'icecream'], ['ಕನ್ನಡ ಸಿನಿಮಾ ಟಿಕೆಟ್', 'Kannada Movie Ticket', 250, 5, 'movie'], ['ಟಿ-ಶರ್ಟ್ "ನಮ್ಮ ಬೆಂಗಳೂರು"', 'T-shirt "Namma Bengaluru"', 499, 0, 'tshirt'], ['ಸನ್‌ಗ್ಲಾಸ್', 'Sunglasses', 799, 0, 'sunglasses'], ['ಹೆಡ್‌ಫೋನ್', 'Headphones', 1299, 0, 'headphones']],
  store: [['ರೇಷ್ಮೆ ಸೀರೆ', 'Silk Saree', 4999, 0, 'saree'], ['ಶ್ರೀಗಂಧದ ಸೋಪು', 'Sandalwood Soap', 120, 0, 'soap'], ['ಅಗರಬತ್ತಿ', 'Incense Sticks', 80, 0, 'incense'], ['ಚನ್ನಪಟ್ಟಣ ಗೊಂಬೆ', 'Channapatna Toy', 350, 0, 'toy'], ['ಮಲ್ಲಿಗೆ ಹೂವು', 'Jasmine Flowers', 50, 0, 'jasmine'], ['ಮೊಬೈಲ್ ಕವರ್', 'Mobile Cover', 199, 0, 'cover'], ['ಕೊಡೆ (ಛತ್ರಿ)', 'Umbrella', 250, 0, 'umbrella']],
  station: [['ಚಹಾ', 'Tea', 15, 8, 'tea'], ['ಸಮೋಸಾ', 'Samosa', 20, 12, 'samosa'], ['ಕನ್ನಡ ದಿನಪತ್ರಿಕೆ', 'Kannada Newspaper', 10, 0, 'paper'], ['ಕೂಲ್ ಡ್ರಿಂಕ್', 'Cool Drink', 40, 6, 'drink']],
  airport: [['ಕಾಫಿ', 'Coffee', 180, 12, 'coffee'], ['ಸ್ಯಾಂಡ್‌ವಿಚ್', 'Sandwich', 300, 25, 'sandwich'], ['ಕರ್ನಾಟಕ ಸ್ಮರಣಿಕೆ', 'Karnataka Souvenir', 999, 0, 'souvenir'], ['ಮೈಸೂರು ಪಾಕ್ ಬಾಕ್ಸ್', 'Mysore Pak Box', 400, 15, 'mysorepak']],
  office: [['ಕ್ಯಾಂಟೀನ್ ಊಟ', 'Canteen Meal', 80, 35, 'meal'], ['ಕಾಫಿ', 'Coffee', 20, 10, 'coffee']],
  temple: [['ಹೂವು ಅರ್ಪಣೆ', 'Flower Offering', 20, 0, 'offering'], ['ಪ್ರಸಾದ', 'Prasada', 10, 15, 'prasada']],
  palace: [['ಆಡಿಯೋ ಗೈಡ್', 'Audio Guide', 50, 0, 'guide'], ['ಮೈಸೂರು ಪೇಟ (ಸ್ಮರಣಿಕೆ)', 'Mysuru Peta (souvenir)', 650, 0, 'peta']],
};
const THEME = {
  darshini: { floor: '#d9d2c3', wall: 0xf3e8cf, accent: 0x1f8a3b, size: [22, 5, 16], light: 0xfff2d6 },
  bakery: { floor: '#e8dcc6', wall: 0xfff1d6, accent: 0xc8102e, size: [18, 5, 14], light: 0xfff0d0 },
  cafe: { floor: '#6b4a3a', wall: 0xe9d9c4, accent: 0x0d5c2e, size: [20, 5, 16], light: 0xffd9a0 },
  pub: { floor: '#2a2420', wall: 0x2b2b33, accent: 0x7a3fa0, size: [28, 7, 22], light: 0xff9e5e },
  mall: { floor: '#e9e9ee', wall: 0xf6f6f8, accent: 0x13315c, size: [60, 14, 40], light: 0xffffff },
  store: { floor: '#e6dfd2', wall: 0xf5eee0, accent: 0x5b1a6b, size: [20, 5, 14], light: 0xfff4e0 },
  station: { floor: '#c9c3b6', wall: 0xe9dcc0, accent: 0x9e1b1b, size: [56, 12, 28], light: 0xfff6e0 },
  airport: { floor: '#dfe3e8', wall: 0xeef2f5, accent: 0x13315c, size: [80, 16, 44], light: 0xffffff },
  office: { floor: '#c9d1d8', wall: 0xeef2f5, accent: 0x13315c, size: [34, 6, 24], light: 0xffffff },
  temple: { floor: '#8f8a80', wall: 0xc9b99a, accent: 0xc8102e, size: [26, 9, 30], light: 0xffc06a },
  palace: { floor: '#7a2a1a', wall: 0xe9d6a8, accent: 0xd4a537, size: [60, 16, 34], light: 0xffe2a0 },
};

function tileTex(col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = col; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(0,0,0,0.15)'; c.lineWidth = 2;
  for (let i = 0; i <= 128; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function menuBoard(items, title) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const c = cv.getContext('2d');
  c.fillStyle = '#163a2a'; c.fillRect(0, 0, 1024, 640); c.strokeStyle = '#ffd200'; c.lineWidth = 10; c.strokeRect(10, 10, 1004, 620);
  c.fillStyle = '#ffd200'; c.font = `700 56px ${KN_FONT}`; c.textAlign = 'center'; c.fillText(title, 512, 80);
  c.textAlign = 'left'; c.font = `600 40px ${KN_FONT}`;
  items.slice(0, 8).forEach((it, i) => { c.fillStyle = '#fff'; c.fillText(it[0], 60, 150 + i * 60); c.fillStyle = '#ffd200'; c.textAlign = 'right'; c.fillText('₹' + it[2], 964, 150 + i * 60); c.textAlign = 'left'; });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const interior = { group: null, kind: null, entrance: null, bounds: null, points: [], npcs: [], lights: [] };

export function enterInterior(G, e) {
  exitCleanup(G);
  const th = THEME[e.kind] || THEME.store; const [W, H, D] = th.size;
  const g = new THREE.Group(); g.position.set(IO[0], IO[1], IO[2]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: tileTex(th.floor), roughness: e.kind === 'mall' || e.kind === 'airport' ? 0.15 : 0.6, metalness: 0.05 }));
  floor.material.map.repeat.set(W / 2, D / 2); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const room = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), new THREE.MeshStandardMaterial({ color: th.wall, side: THREE.BackSide, roughness: 0.8 })); room.position.y = H / 2; g.add(room);
  const trimMat = new THREE.MeshStandardMaterial({ color: th.accent, roughness: 0.7 });
  for (const [w, x, z, ry] of [[W, 0, -D / 2 + 0.03, 0], [W, 0, D / 2 - 0.03, Math.PI], [D, -W / 2 + 0.03, 0, Math.PI / 2], [D, W / 2 - 0.03, 0, -Math.PI / 2]]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.2), trimMat); t.position.set(x, 0.6, z); t.rotation.y = ry; g.add(t); }
  // lights
  const amb = new THREE.HemisphereLight(0xffffff, 0x554433, 0.9); g.add(amb);
  const n = e.kind === 'mall' || e.kind === 'airport' || e.kind === 'station' || e.kind === 'palace' ? 4 : 2;
  for (let i = 0; i < n; i++) { const L = new THREE.PointLight(th.light, e.kind === 'pub' ? 40 : 60, Math.max(W, D), 1.6); L.position.set(-W / 2 + W * (i + 0.5) / n, H - 0.6, 0); g.add(L); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(th.light).multiplyScalar(2.5), toneMapped: false })); lamp.position.copy(L.position); g.add(lamp); }
  const pts = []; const cols = []; const npcs = [];
  const box = (w, h, d, col, x, y, z, collide = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); if (collide) cols.push([x, z, w / 2 + 0.3, d / 2 + 0.3]); return m; };
  const npc = (x, z, ry, shirt, opts = {}, anim = 'idle') => { const p = personMesh(shirt, 0x333344, [0x8d5a3b, 0x6e4a2f, 0xa8754f][npcs.length % 3], opts); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p); npcs.push({ p, anim, ph: Math.random() * 6 }); return p; };
  const sign = (kn, en, w, h, x, y, z, ry = 0, pal) => { const s = makeSignMesh(kn, en, w, h, pal || ['#' + th.accent.toString(16).padStart(6, '0'), '#ffffff', '#ffd200']); s.position.set(x, y, z); s.rotation.y = ry; g.add(s); return s; };
  const menu = MENUS[e.kind] || MENUS.store;
  // signage over back wall
  sign(e.kn, e.en, Math.min(W * 0.6, 16), Math.min(W * 0.6, 16) / 5, 0, H - 1.6, -D / 2 + 0.06);
  const counter = (x, z, label, action, items, kind) => { box(4.5, 1.1, 1.2, th.accent, x, 0, z); box(4.6, 0.08, 1.3, 0x222222, x, 1.1, z, false); npc(x, z - 1.4, 0, 0xffffff); pts.push({ x, z: z + 1.5, label, action, items, kind }); };
  const exitPt = { x: 0, z: D / 2 - 1.2, label: { kn: 'ಹೊರಗೆ ಹೋಗಿ', en: 'Exit', hi: 'बाहर जाएँ' }, action: 'exit' };
  // door frame
  box(3, 3, 0.2, 0x5a3b12, 0, 0, D / 2 - 0.05, false); const dl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.8), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); dl.position.set(0, 1.4, D / 2 - 0.2); dl.rotation.y = Math.PI; g.add(dl);
  pts.push(exitPt);
  const tables = (n, z0, chairs = true) => { for (let i = 0; i < n; i++) { const x = -W / 2 + 3 + i * ((W - 6) / Math.max(1, n - 1)); box(1.4, 0.8, 1.4, 0x7a5230, x, 0, z0); if (chairs) { box(0.5, 0.5, 0.5, 0x333333, x - 1, 0, z0, false); box(0.5, 0.5, 0.5, 0x333333, x + 1, 0, z0, false); } if (Math.random() < 0.6) { const p = npc(x - 1, z0, Math.PI / 2, [0xe74c3c, 0x3498db, 0xf1c40f, 0x9b59b6][i % 4], i % 3 === 0 ? { saree: true } : {}); p.position.y = -0.35; } } };
  switch (e.kind) {
    case 'darshini': case 'bakery': {
      counter(0, -D / 2 + 3, { kn: 'ಆರ್ಡರ್ ಮಾಡಿ', en: 'Order food', hi: 'ऑर्डर करें' }, 'shop', menu, e.kind);
      const mb = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.4), new THREE.MeshBasicMaterial({ map: menuBoard(menu, e.kind === 'bakery' ? 'ಬೇಕರಿ ಪಟ್ಟಿ' : 'ಇಂದಿನ ಉಪಾಹಾರ') })); mb.position.set(-W / 2 + 0.06, 2.6, -1); mb.rotation.y = Math.PI / 2; g.add(mb);
      // standing tables (darshini style)
      for (let i = 0; i < 4; i++) { const x = -W / 2 + 4 + i * 4.5; box(1, 1.15, 1, 0xb0b0b0, x, 0, 2); const p = npc(x + 0.9, 2, -Math.PI / 2, [0x2ecc71, 0xe67e22, 0x3498db, 0xffffff][i]); }
      sign('ಸ್ವಸಹಾಯ', 'Self Service', 4, 0.9, W / 2 - 0.06, 3.2, 0, -Math.PI / 2);
      break; }
    case 'cafe': counter(0, -D / 2 + 3, { kn: 'ಆರ್ಡರ್ ಮಾಡಿ', en: 'Order', hi: 'ऑर्डर' }, 'shop', menu, e.kind); tables(4, 1); tables(4, 4.5); if (e.en.includes('Yoga')) pts.push({ x: W / 2 - 3, z: 4, label: { kn: 'ಯೋಗ ಮಾಡಿ', en: 'Do yoga (rest)', hi: 'योग करें' }, action: 'rest' }); break;
    case 'pub': {
      counter(-W / 2 + 5, -D / 2 + 3, { kn: 'ಆರ್ಡರ್ ಮಾಡಿ', en: 'Order', hi: 'ऑर्डर' }, 'shop', menu, e.kind);
      box(10, 0.6, 5, 0x3a2a1a, W / 2 - 7, 0, -D / 2 + 4); for (let i = 0; i < 3; i++) npc(W / 2 - 10 + i * 3, -D / 2 + 4.5, 0, [0xc0392b, 0x111111, 0xf1c40f][i], {}, 'band');
      sign('ಲೈವ್ ಮ್ಯೂಸಿಕ್ ಇಂದು ರಾತ್ರಿ', 'Live Music Tonight', 8, 1.6, W / 2 - 7, 5.2, -D / 2 + 0.06, 0, ['#1d1d1d', '#ffcc00', '#ffffff']);
      tables(5, 3); for (let i = 0; i < 6; i++) npc(-4 + i * 2, 7, Math.PI, [0xe74c3c, 0x3498db, 0x9b59b6, 0x1abc9c][i % 4], i % 3 ? {} : { saree: true }, 'dance');
      const disco = []; for (let i = 0; i < 6; i++) { const L = new THREE.PointLight([0xff3366, 0x33ccff, 0xffcc00][i % 3], 30, 18); L.position.set(-W / 2 + 4 + i * 4, H - 1, 4); g.add(L); disco.push(L); }
      interior.disco = disco; break; }
    case 'mall': {
      const stores = [['ಬಟ್ಟೆ ಮಳಿಗೆ', 'Fashion'], ['ಮೊಬೈಲ್ ಅಂಗಡಿ', 'Mobiles'], ['ಪುಸ್ತಕ ಮಳಿಗೆ', 'Books'], ['ಆಟಿಕೆ ಅಂಗಡಿ', 'Toys'], ['ಶೂ ಮಳಿಗೆ', 'Shoes'], ['ಸಿನಿಮಾ', 'Cinema']];
      stores.forEach((s, i) => { const x = -W / 2 + 6 + (i % 3) * ((W - 12) / 2); const z = i < 3 ? -D / 2 + 4 : D / 2 - 9; const ry = i < 3 ? 0 : Math.PI; box(12, 6, 0.3, 0xdddddd, x, 0, i < 3 ? -D / 2 + 1 : D / 2 - 6, false); sign(s[0], s[1], 8, 1.6, x, 5, i < 3 ? -D / 2 + 1.2 : D / 2 - 6.2, ry); pts.push({ x, z: i < 3 ? z : z - 1, label: { kn: s[0] + ' — ಖರೀದಿಸಿ', en: s[1] + ' — Shop', hi: s[1] + ' — खरीदें' }, action: 'shop', items: menu, kind: 'mall' }); npc(x + 2, i < 3 ? z - 1 : z + 1, ry, 0xffffff); });
      // escalator & atrium
      const esc = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.3, 14), new THREE.MeshStandardMaterial({ color: 0x9aa3ab, metalness: 0.7 })); esc.position.set(0, 3, 0); esc.rotation.x = -0.4; g.add(esc); cols.push([0, 0, 1.6, 7]);
      const fountain = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 0.6, 24), new THREE.MeshStandardMaterial({ color: 0x2d6f86, roughness: 0.05 })); fountain.position.set(-14, 0.3, 2); g.add(fountain); cols.push([-14, 2, 3.2, 3.2]);
      for (let i = 0; i < 10; i++) npc(-20 + i * 4.5, -2 + (i % 3) * 3, Math.random() * 6, [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0x9b59b6][i % 5], i % 3 ? {} : { saree: true }, 'walk');
      const f = createFlag(0.6, 6); f.position.set(14, 0, 2); g.add(f);
      break; }
    case 'store': counter(0, -D / 2 + 3, { kn: 'ಖರೀದಿಸಿ', en: 'Buy items', hi: 'खरीदें' }, 'shop', menu, 'store'); for (let i = 0; i < 4; i++) box(1.5, 2.2, 3, [0xc8102e, 0xffd200, 0x5b1a6b, 0x1f8a3b][i], -W / 2 + 2, 0, -4 + i * 3.2); break;
    case 'station': {
      counter(-12, -D / 2 + 3, { kn: 'ಟಿಕೆಟ್ / ಉಪಾಹಾರ', en: 'Ticket & snacks', hi: 'टिकट / नाश्ता' }, 'shop', menu, 'station');
      pts.push({ x: 12, z: -D / 2 + 4, label: { kn: 'ರೈಲು / ಮೆಟ್ರೋ ಪ್ರಯಾಣ', en: 'Board train / metro', hi: 'ट्रेन / मेट्रो' }, action: 'metro' });
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), new THREE.MeshBasicMaterial({ map: departuresBoard(['ಮೈಸೂರು', 'ಚನ್ನಪಟ್ಟಣ', 'ಮಂಡ್ಯ', 'ಬೆಂಗಳೂರು', 'ಶ್ರೀರಂಗಪಟ್ಟಣ', 'ಕೆಂಗೇರಿ'], 'ರೈಲುಗಳ ವೇಳಾಪಟ್ಟಿ'), toneMapped: false })); bd.position.set(0, H - 4, -D / 2 + 0.08); g.add(bd);
      for (let i = 0; i < 12; i++) npc(-20 + i * 3.6, 2 + (i % 3) * 2.5, Math.random() * 6, [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0xffffff][i % 5], i % 4 ? {} : { saree: true }, 'walk');
      for (let i = 0; i < 4; i++) box(5, 0.5, 1, 0x555555, -15 + i * 10, 0, 8);
      break; }
    case 'airport': {
      for (let i = 0; i < 4; i++) { counter(-24 + i * 16, -D / 2 + 4, { kn: 'ಚೆಕ್-ಇನ್ ಕೌಂಟರ್ ' + (i + 1), en: 'Check-in counter ' + (i + 1), hi: 'चेक-इन काउंटर ' + (i + 1) }, i === 3 ? 'shop' : 'checkin', menu, 'airport'); }
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(22, 6), new THREE.MeshBasicMaterial({ map: departuresBoard(['ದೆಹಲಿ', 'ಮುಂಬೈ', 'ಚೆನ್ನೈ', 'ಮಂಗಳೂರು', 'ದುಬೈ', 'ಸಿಂಗಾಪುರ'], 'ನಿರ್ಗಮನಗಳು · DEPARTURES'), toneMapped: false })); bd.position.set(0, H - 4, -D / 2 + 0.08); g.add(bd);
      for (let i = 0; i < 14; i++) npc(-30 + i * 4.5, 4 + (i % 3) * 3, Math.random() * 6, [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0x34495e][i % 5], i % 4 ? {} : { saree: true }, 'walk');
      for (let i = 0; i < 6; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.2, 5, 6), new THREE.MeshStandardMaterial({ color: 0x3d7f3a })); tr.position.set(-30 + i * 12, 2.5, 14); g.add(tr); cols.push([-30 + i * 12, 14, 1.4, 1.4]); }
      break; }
    case 'office': {
      counter(W / 2 - 6, -D / 2 + 3, { kn: 'ಕ್ಯಾಂಟೀನ್', en: 'Canteen', hi: 'कैंटीन' }, 'shop', menu, 'office');
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = -W / 2 + 4 + i * 5, z = -4 + r * 5; box(3, 0.8, 1.5, 0xf0f0f0, x, 0, z); const mon = new THREE.Mesh(new THREE.BoxGeometry(1, 0.7, 0.08), new THREE.MeshBasicMaterial({ color: 0x66aaff, toneMapped: false })); mon.position.set(x, 1.3, z - 0.4); g.add(mon); if ((r + i) % 3) npc(x, z + 1, Math.PI, [0xffffff, 0x3498db, 0x34495e][i % 3], {}, 'type'); }
      pts.push({ x: -W / 2 + 4, z: 11, label: { kn: 'ಕೆಲಸದ ಶಿಫ್ಟ್ ಮಾಡಿ (₹800)', en: 'Work a shift (+₹800)', hi: 'शिफ्ट करें (₹800)' }, action: 'work' });
      sign('ಸ್ವಾಗತ — ಟೆಕ್ ಪಾರ್ಕ್', 'Reception', 6, 1.2, 0, 4.2, D / 2 - 0.1, Math.PI);
      break; }
    case 'temple': {
      box(6, 4, 4, 0x6b5b45, 0, 0, -D / 2 + 3); const idol = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.5 })); idol.position.set(0, 5.2, -D / 2 + 3); g.add(idol);
      const lampL = new THREE.PointLight(0xffa040, 30, 14); lampL.position.set(0, 3, -D / 2 + 6); g.add(lampL);
      for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, H, 8), new THREE.MeshStandardMaterial({ color: 0x8f8a80 })); c.position.set(i % 2 ? 6 : -6, H / 2, -10 + Math.floor(i / 2) * 6); g.add(c); cols.push([c.position.x, c.position.z, 0.6, 0.6]); }
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), new THREE.MeshStandardMaterial({ color: 0xd4a537, metalness: 1, roughness: 0.3 })); bell.position.set(0, 3.2, -4); bell.rotation.x = Math.PI; g.add(bell);
      pts.push({ x: 0, z: -2, label: { kn: 'ಗಂಟೆ ಬಾರಿಸಿ ಮತ್ತು ಪ್ರಾರ್ಥಿಸಿ', en: 'Ring the bell & pray', hi: 'घंटी बजाएँ' }, action: 'bell' });
      pts.push({ x: 4, z: 6, label: { kn: 'ಅರ್ಪಣೆ / ಪ್ರಸಾದ', en: 'Offering / Prasada', hi: 'प्रसाद' }, action: 'shop', items: menu, kind: 'temple' });
      for (let i = 0; i < 6; i++) npc(-4 + i * 1.6, 2, Math.PI, [0xffd200, 0xc8102e, 0xff8800][i % 3], i % 2 ? { saree: true } : {});
      break; }
    case 'palace': {
      for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, H - 1, 12), new THREE.MeshStandardMaterial({ color: 0xd4a537, metalness: 0.8, roughness: 0.3 })); c.position.set(-25 + (i % 6) * 10, (H - 1) / 2, i < 6 ? -8 : 8); g.add(c); cols.push([c.position.x, c.position.z, 0.9, 0.9]); }
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color: 0x2a6f8f, emissive: 0x112233 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = H - 0.1; g.add(ceil);
      const throne = new THREE.Group(); const tm = new THREE.MeshStandardMaterial({ color: 0xd4a537, metalness: 1, roughness: 0.25 }); const b1 = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 2), tm); b1.position.y = 0.5; throne.add(b1); const b2 = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 0.4), tm); b2.position.set(0, 2, -0.8); throne.add(b2); const um = new THREE.Mesh(new THREE.ConeGeometry(2, 1.5, 12), tm); um.position.y = 5; throne.add(um); throne.position.set(0, 0, -D / 2 + 4); g.add(throne); cols.push([0, -D / 2 + 4, 1.8, 1.4]);
      sign('ಅಂಬಾ ವಿಲಾಸ ದರ್ಬಾರ್ ಸಭಾಂಗಣ', 'Amba Vilas Durbar Hall', 14, 2.4, 0, H - 3, -D / 2 + 0.07, 0, ['#7b1c12', '#ffd200', '#ffffff']);
      pts.push({ x: -10, z: 12, label: { kn: 'ಸ್ಮರಣಿಕೆ ಕೌಂಟರ್', en: 'Souvenir counter', hi: 'स्मारिका काउंटर' }, action: 'shop', items: menu, kind: 'palace' });
      for (let i = 0; i < 10; i++) npc(-20 + i * 4.4, 3 + (i % 3) * 2, Math.random() * 6, [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0xffffff][i % 5], i % 3 ? {} : { saree: true }, 'walk');
      break; }
  }
  // talkative customer
  pts.push({ x: W / 2 - 3, z: D / 2 - 4, label: { kn: 'ಮಾತಾಡಿ', en: 'Talk', hi: 'बात करें' }, action: 'talk' }); npc(W / 2 - 3, D / 2 - 5, Math.PI * 0.8, 0x16a085);
  G.scene.add(g);
  interior.group = g; interior.kind = e.kind; interior.entrance = e; interior.bounds = [W / 2 - 0.6, D / 2 - 0.6]; interior.points = pts; interior.cols = cols; interior.npcs = npcs;
  G.inside = true; G.flags.lastEnter = e;
  G.player.pos.set(IO[0], 0, IO[2] + D / 2 - 2.2); G.player.yaw = Math.PI;
  G.audio && G.audio.setScene(e.kind);
}
function departuresBoard(cities, title) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 300; const c = cv.getContext('2d');
  c.fillStyle = '#0b0f14'; c.fillRect(0, 0, 1024, 300); c.fillStyle = '#ffcf3f'; c.font = `700 40px ${KN_FONT}`; c.fillText(title, 24, 50);
  c.font = `600 30px ${KN_FONT}`;
  cities.forEach((ct, i) => { const y = 100 + (i % 3) * 64, x = i < 3 ? 24 : 530; c.fillStyle = '#e8f0ff'; c.fillText(ct, x, y); c.fillStyle = '#7CFC00'; c.fillText(`${String(6 + i * 2).padStart(2, '0')}:${i % 2 ? '45' : '15'}  ${i % 3 === 1 ? 'ತಡವಾಗಿದೆ' : 'ಸಮಯಕ್ಕೆ'}`, x + 230, y); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function exitCleanup(G) {
  if (!interior.group) return;
  G.scene.remove(interior.group);
  interior.group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  interior.group = null; interior.disco = null;
}
export function exitInterior(G) {
  const e = interior.entrance; exitCleanup(G); G.inside = false;
  if (e) { G.player.pos.set(e.x + Math.sin(e.ry || 0) * 2, e.y, e.z + Math.cos(e.ry || 0) * 2); G.player.yaw = (e.ry || 0); }
  G.audio && G.audio.setScene('outdoor');
}
// collision clamp inside the room (local coords)
export function interiorCollide(pos) {
  const lx = pos.x - IO[0], lz = pos.z - IO[2];
  let x = Math.max(-interior.bounds[0], Math.min(interior.bounds[0], lx)), z = Math.max(-interior.bounds[1], Math.min(interior.bounds[1], lz));
  for (const c of interior.cols || []) { const dx = x - c[0], dz = z - c[1]; if (Math.abs(dx) < c[2] && Math.abs(dz) < c[3]) { const px = c[2] - Math.abs(dx), pz = c[3] - Math.abs(dz); if (px < pz) x += Math.sign(dx) * px; else z += Math.sign(dz) * pz; } }
  pos.x = x + IO[0]; pos.z = z + IO[2];
}
export function nearestInteriorPoint(pos) {
  let best = null, bd = 2.6;
  for (const p of interior.points) { const d = Math.hypot(pos.x - IO[0] - p.x, pos.z - IO[2] - p.z); if (d < bd) { bd = d; best = p; } }
  return best;
}
export function updateInterior(G, dt, t) {
  if (!interior.group) return;
  for (const n of interior.npcs) {
    n.ph += dt;
    if (n.anim === 'dance') { n.p.position.y = Math.abs(Math.sin(n.ph * 6)) * 0.25; n.p.rotation.y += dt * 1.5; n.p.userData.armL.rotation.z = Math.sin(n.ph * 6) * 1.2; n.p.userData.armR.rotation.z = -Math.sin(n.ph * 6) * 1.2; }
    else if (n.anim === 'band') { n.p.userData.armR.rotation.x = -1 + Math.sin(n.ph * 10) * 0.4; }
    else if (n.anim === 'walk') { const sp = 1.1; n.p.position.x += Math.sin(n.p.rotation.y) * sp * dt; n.p.position.z += Math.cos(n.p.rotation.y) * sp * dt; const b = interior.bounds; if (Math.abs(n.p.position.x) > b[0] - 2 || Math.abs(n.p.position.z) > b[1] - 2) n.p.rotation.y += Math.PI; animatePerson(n.p, sp, dt); }
    else if (n.anim === 'type') { n.p.userData.armL.rotation.x = -1.2 + Math.sin(n.ph * 14) * 0.1; n.p.userData.armR.rotation.x = -1.2 - Math.sin(n.ph * 14) * 0.1; }
  }
  if (interior.disco) interior.disco.forEach((L, i) => { L.intensity = 20 + 25 * Math.max(0, Math.sin(t * 4 + i * 1.3)); });
}

// =================== MISSIONS ===================
const ent = (pred) => () => ENTRANCES.find(pred);
export const MISSIONS = [
  { id: 'coffee', reward: 100, kn: 'ಮೊದಲ ಫಿಲ್ಟರ್ ಕಾಫಿ', en: 'First Filter Coffee', hi: 'पहली फ़िल्टर कॉफ़ी',
    steps: [{ type: 'reach', target: ent(e => e.en === 'Malleswaram Darshini'), kn: 'ಮಲ್ಲೇಶ್ವರಂ ದರ್ಶಿನಿಗೆ ಹೋಗಿ', en: 'Go to Malleswaram Darshini', hi: 'मल्लेश्वरम दर्शिनी जाएँ' }, { type: 'buy', tag: 'coffee', kn: 'ಒಳಗೆ ಹೋಗಿ ಫಿಲ್ಟರ್ ಕಾಫಿ ಆರ್ಡರ್ ಮಾಡಿ', en: 'Go inside and order a Filter Coffee', hi: 'अंदर जाकर फ़िल्टर कॉफ़ी लें' }] },
  { id: 'auto', reward: 350, kn: 'ಆಟೋ ಅಣ್ಣ', en: 'Auto Anna', hi: 'ऑटो अन्ना', time: 420,
    steps: [{ type: 'vehicle', vtype: 'auto', kn: 'ಯಾವುದಾದರೂ ಆಟೋ ಹತ್ತಿ (E)', en: 'Get into any auto-rickshaw (E)', hi: 'कोई भी ऑटो लें (E)' }, { type: 'reach', target: () => ({ x: DIST.majestic.p[0] - 230, z: DIST.majestic.p[1] + 150 }), vtype: 'auto', kn: 'ಮೆಜೆಸ್ಟಿಕ್ ಬಸ್ ನಿಲ್ದಾಣದಲ್ಲಿ ಪ್ರಯಾಣಿಕರನ್ನು ಹತ್ತಿಸಿ', en: 'Pick up a passenger at Majestic bus stand', hi: 'मैजेस्टिक बस स्टैंड पर यात्री लें' }, { type: 'reach', target: () => ({ x: DIST.koramangala.p[0], z: DIST.koramangala.p[1] }), vtype: 'auto', timed: true, kn: 'ಕೋರಮಂಗಲಕ್ಕೆ ಇಳಿಸಿ — ಮೀಟರ್ ಓಡುತ್ತಿದೆ!', en: 'Drop at Koramangala — meter is running!', hi: 'कोरमंगला छोड़ें — मीटर चालू है!' }] },
  { id: 'metro', reward: 150, kn: 'ನಮ್ಮ ಮೆಟ್ರೋ ಸವಾರಿ', en: 'Namma Metro Ride', hi: 'नम्मा मेट्रो सवारी',
    steps: [{ type: 'reach', target: ent(e => e.kind === 'metro' && e.station === 'kengeri' && e.line === 'purple'), kn: 'ಕೆಂಗೇರಿ ಮೆಟ್ರೋ ನಿಲ್ದಾಣಕ್ಕೆ ಹೋಗಿ', en: 'Go to Kengeri Metro station', hi: 'केंगेरी मेट्रो स्टेशन जाएँ' }, { type: 'metro', to: 'mg', kn: 'ಎಂ.ಜಿ. ರಸ್ತೆಗೆ ಮೆಟ್ರೋದಲ್ಲಿ ಪ್ರಯಾಣಿಸಿ', en: 'Ride the metro to MG Road', hi: 'मेट्रो से एमजी रोड जाएँ' }] },
  { id: 'flight', reward: 500, kn: 'ವಿಮಾನ ಹಿಡಿಯಿರಿ!', en: 'Catch the Flight!', hi: 'फ़्लाइट पकड़ो!', time: 360,
    steps: [{ type: 'reach', target: () => ({ x: DIST.hebbal.p[0], z: DIST.hebbal.p[1] }), kn: 'ಹೆಬ್ಬಾಳಕ್ಕೆ ಹೋಗಿ', en: 'Go to Hebbal', hi: 'हेब्बाल जाएँ' }, { type: 'enter', kind: 'airport', timed: true, kn: 'ವಿಮಾನ ನಿಲ್ದಾಣ ಟರ್ಮಿನಲ್ ತಲುಪಿ ಒಳಗೆ ಹೋಗಿ!', en: 'Reach the airport terminal and go inside!', hi: 'एयरपोर्ट टर्मिनल पहुँचें!' }, { type: 'checkin', kn: 'ಚೆಕ್-ಇನ್ ಮಾಡಿ', en: 'Check in at a counter', hi: 'चेक-इन करें' }] },
  { id: 'idli', reward: 400, kn: 'ಬಿಡದಿ ತಟ್ಟೆ ಇಡ್ಲಿ ಡೆಲಿವರಿ', en: 'Bidadi Thatte Idli Delivery', hi: 'बिडदी तट्टे इडली डिलीवरी',
    steps: [{ type: 'buy', tag: 'thatte', target: ent(e => e.en === 'Bidadi Thatte Idli Hotel'), kn: 'ಬಿಡದಿ ಹೋಟೆಲ್‌ನಲ್ಲಿ ತಟ್ಟೆ ಇಡ್ಲಿ ಖರೀದಿಸಿ', en: 'Buy Thatte Idli at Bidadi hotel', hi: 'बिडदी होटल में तट्टे इडली लें' }, { type: 'reach', target: () => ({ x: DIST.vidhana.p[0] - 30, z: DIST.vidhana.p[1] + 210 }), vtype: 'bike', kn: 'ಬೈಕ್‌ನಲ್ಲಿ ವಿಧಾನ ಸೌಧಕ್ಕೆ ತಲುಪಿಸಿ', en: 'Deliver to Vidhana Soudha on a bike', hi: 'बाइक से विधान सौध पहुँचाएँ' }] },
  { id: 'mysuru', reward: 600, kn: 'ಮೈಸೂರು ದಸರಾ ಪ್ರವಾಸ', en: 'Mysuru Dasara Trip', hi: 'मैसूर दशहरा यात्रा',
    steps: [{ type: 'reach', target: () => ({ x: DIST.palace.p[0], z: DIST.palace.p[1] + 250 }), kn: 'ಮೈಸೂರು ಅರಮನೆಗೆ ಪ್ರಯಾಣಿಸಿ (ರೈಲು ಅಥವಾ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ)', en: 'Travel to Mysuru Palace (rail or expressway)', hi: 'मैसूर पैलेस जाएँ (रेल या एक्सप्रेसवे)' }, { type: 'enter', kind: 'palace', kn: 'ದರ್ಬಾರ್ ಸಭಾಂಗಣ ನೋಡಿ', en: 'Visit the Durbar Hall', hi: 'दरबार हॉल देखें' }] },
  { id: 'chamundi', reward: 300, kn: 'ಚಾಮುಂಡಿ ಬೆಟ್ಟ ಏರಿ', en: 'Climb Chamundi Hills', hi: 'चामुंडी हिल्स चढ़ें',
    steps: [{ type: 'enter', kind: 'temple', target: ent(e => e.kind === 'temple'), kn: 'ಬೆಟ್ಟದ ಮೇಲಿನ ಚಾಮುಂಡೇಶ್ವರಿ ದೇವಸ್ಥಾನ ತಲುಪಿ', en: 'Reach Chamundeshwari Temple on the hill', hi: 'पहाड़ी पर चामुंडेश्वरी मंदिर पहुँचें' }, { type: 'bell', kn: 'ಗಂಟೆ ಬಾರಿಸಿ', en: 'Ring the temple bell', hi: 'घंटी बजाएँ' }] },
  { id: 'krs', reward: 300, kn: 'ಬೃಂದಾವನ ಸಂಗೀತ ಕಾರಂಜಿ', en: 'Brindavan Musical Fountain', hi: 'वृंदावन संगीत फव्वारा',
    steps: [{ type: 'reach', target: () => ({ x: DIST.krs.p[0], z: DIST.krs.p[1] + 175 }), night: true, kn: 'ಸಂಜೆ 7ರ ನಂತರ ಕೆ.ಆರ್.ಎಸ್. ಕಾರಂಜಿ ನೋಡಿ', en: 'Watch the KRS fountain after 7 PM', hi: 'शाम 7 बजे के बाद KRS फव्वारा देखें' }] },
  { id: 'techie', reward: 800, kn: 'ಟೆಕ್ಕಿ ದಿನ', en: 'A Techie’s Day', hi: 'टेकी का दिन',
    steps: [{ type: 'enter', kind: 'office', target: ent(e => e.en === 'Whitefield Tech Park'), kn: 'ವೈಟ್‌ಫೀಲ್ಡ್ ಟೆಕ್ ಪಾರ್ಕ್‌ಗೆ ಹೋಗಿ', en: 'Go to Whitefield Tech Park', hi: 'व्हाइटफ़ील्ड टेक पार्क जाएँ' }, { type: 'work', kn: 'ಒಂದು ಕೆಲಸದ ಶಿಫ್ಟ್ ಮಾಡಿ', en: 'Work one shift', hi: 'एक शिफ्ट करें' }] },
  { id: 'pak', reward: 500, kn: 'ಮೈಸೂರು ಪಾಕ್ ಉಡುಗೊರೆ', en: 'Mysore Pak Gift', hi: 'मैसूर पाक उपहार',
    steps: [{ type: 'buy', tag: 'mysorepak', target: ent(e => e.en === 'Mysore Pak Sweets'), kn: 'ಮೈಸೂರಿನಲ್ಲಿ ಮೈಸೂರು ಪಾಕ್ ಖರೀದಿಸಿ', en: 'Buy Mysore Pak in Mysuru', hi: 'मैसूर में मैसूर पाक खरीदें' }, { type: 'reach', target: () => ({ x: DIST.jayanagar.p[0], z: DIST.jayanagar.p[1] }), kn: 'ಜಯನಗರದ ಸ್ನೇಹಿತನಿಗೆ ಕೊಡಿ', en: 'Give it to your friend in Jayanagar', hi: 'जयनगर में दोस्त को दें' }] },
  { id: 'explorer', reward: 1000, kn: 'ಕರ್ನಾಟಕ ಅನ್ವೇಷಕ', en: 'Karnataka Explorer', hi: 'कर्नाटक खोजकर्ता',
    steps: [{ type: 'discover', count: 15, kn: '15 ಪ್ರದೇಶಗಳನ್ನು ಅನ್ವೇಷಿಸಿ', en: 'Discover 15 areas', hi: '15 क्षेत्र खोजें' }] },
];

export const missionState = { active: null, step: 0, timeLeft: 0, done: new Set(), stepFlag: null };
export function startMission(G, id) {
  const m = MISSIONS.find(x => x.id === id); if (!m) return;
  missionState.active = m; missionState.step = 0; missionState.timeLeft = m.time || 0; missionState.mark = { buy: null, metro: null, enter: null, checkin: false, work: false, bell: false };
  G.ui.toast('🎯 ' + m[G.lang] + ' — ' + (G.lang === 'kn' ? 'ಆರಂಭ!' : G.lang === 'hi' ? 'शुरू!' : 'started!'));
}
export function missionEvent(type, data) { if (!missionState.active) return; missionState.mark[type] = data === undefined ? true : data; }
export function currentTarget() {
  const m = missionState.active; if (!m) return null; const s = m.steps[missionState.step];
  if (!s || !s.target) return null; const t = s.target(); return t ? { x: t.x, z: t.z } : null;
}
export function updateMissions(G, dt) {
  const m = missionState.active; if (!m) return;
  const s = m.steps[missionState.step]; const P = G.player.pos; const mk = missionState.mark;
  if (m.time && (s.timed || missionState.step > 0)) { missionState.timeLeft -= dt; if (missionState.timeLeft <= 0) { G.ui.toast('⏱ ' + (G.lang === 'kn' ? 'ಸಮಯ ಮುಗಿಯಿತು! ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Time up! Try again')); G.audio && G.audio.fail(); missionState.active = null; return; } }
  let ok = false; const vt = G.driving ? G.driving.type : null;
  const tgt = s.target ? s.target() : null;
  switch (s.type) {
    case 'reach': ok = tgt && !G.inside && Math.hypot(P.x - tgt.x, P.z - tgt.z) < (s.vtype ? 14 : 10) && (!s.vtype || vt === s.vtype) && (!s.night || G.atmo.night > 0.5); break;
    case 'vehicle': ok = vt === s.vtype; break;
    case 'buy': ok = mk.buy === s.tag; break;
    case 'enter': ok = G.inside && G.flags.lastEnter && G.flags.lastEnter.kind === s.kind; break;
    case 'metro': ok = mk.metro === s.to; break;
    case 'checkin': ok = mk.checkin; break;
    case 'work': ok = mk.work; break;
    case 'bell': ok = mk.bell; break;
    case 'discover': ok = G.save.discovered.length >= s.count; break;
  }
  if (ok) {
    missionState.step++; missionState.mark = { buy: null, metro: null, enter: null, checkin: false, work: false, bell: false };
    G.audio && G.audio.success();
    if (missionState.step >= m.steps.length) {
      G.save.money += m.reward; if (!G.save.missions.includes(m.id)) G.save.missions.push(m.id); missionState.active = null;
      G.ui.bigMessage('✅ ' + m[G.lang], (G.lang === 'kn' ? 'ಬಹುಮಾನ' : G.lang === 'hi' ? 'इनाम' : 'Reward') + ': ₹' + m.reward);
      G.saveGame();
    } else G.ui.toast('➡ ' + m.steps[missionState.step][G.lang]);
  }
}
export function stepText(G) { const m = missionState.active; if (!m) return null; const s = m.steps[missionState.step]; return { title: m[G.lang], text: s ? s[G.lang] : '', time: m.time ? missionState.timeLeft : 0 }; }
