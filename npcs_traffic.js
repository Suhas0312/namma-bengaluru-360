// NAMMA BENGALURU 360 — traffic (keep-left, Indian style), pedestrians, street animals
import * as THREE from 'three';
import { ALL_LINES, heightAt, districtAt, cityAt } from './bengaluru_corridor.js';
import { Vehicle, personMesh, animatePerson, SPECS } from './vehicles_plates.js';

const TRAFFIC_TYPES = { blr: ['car', 'car', 'auto', 'auto', 'auto', 'bike', 'bike', 'suv', 'bus'], mys: ['auto', 'car', 'bike', 'bike', 'cycle', 'tonga', 'bus'], route: ['car', 'suv', 'intercity', 'car', 'bike', 'auto'] };
export const traffic = { cars: [], peds: [], animals: [], segs: [] };

function allSegments() {
  if (traffic.segs.length) return traffic.segs;
  for (const L of ALL_LINES) for (let i = 0; i < L.pts.length - 1; i++) traffic.segs.push({ L, i, a: L.pts[i], b: L.pts[i + 1] });
  return traffic.segs;
}
function pickSegNear(px, pz, minD, maxD) {
  const segs = allSegments();
  for (let k = 0; k < 60; k++) {
    const s = segs[Math.floor(Math.random() * segs.length)];
    const t = Math.random(); const x = s.a[0] + (s.b[0] - s.a[0]) * t, z = s.a[1] + (s.b[1] - s.a[1]) * t;
    const d = Math.hypot(x - px, z - pz); if (d > minD && d < maxD) return { s, t };
  }
  return null;
}

function laneTarget(c) {
  const L = c.L; const a = L.pts[c.i], b = L.pts[c.i + c.dir] || L.pts[c.i];
  return { a, b };
}

export function initTraffic(G, count) {
  for (const c of traffic.cars) if (c.v) G.scene.remove(c.v.mesh);
  traffic.cars = [];
  for (let k = 0; k < count; k++) traffic.cars.push({ v: null, L: null, i: 0, dir: 1, t: 0, honk: 5 + Math.random() * 20 });
  for (const p of traffic.peds) G.scene.remove(p.m);
  traffic.peds = [];
  const shirts = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0x9b59b6, 0xffffff, 0xe67e22, 0x1abc9c, 0xff6fa8, 0x34495e];
  for (let k = 0; k < Math.round(count * 1.4); k++) {
    const saree = Math.random() < 0.35; const sc = shirts[k % shirts.length];
    const m = personMesh(sc, saree ? sc : [0x222233, 0x3b3b3b, 0x6b5b45, 0xf5f5f5][k % 4], [0x8d5a3b, 0x6e4a2f, 0xa8754f, 0x5a3a22][k % 4], saree ? { saree: true, accent: shirts[(k + 3) % shirts.length] } : {});
    m.visible = false; G.scene.add(m);
    traffic.peds.push({ m, x: 0, z: 0, hd: 0, sp: 1 + Math.random() * 0.6, active: false, L: null, a: null, b: null, t: 0, dir: 1, talk: 0 });
  }
  for (const a of traffic.animals) G.scene.remove(a.m);
  traffic.animals = [];
  for (let k = 0; k < 10; k++) { const isCow = k < 5; const m = isCow ? cowMesh() : dogMesh(); m.visible = false; G.scene.add(m); traffic.animals.push({ m, cow: isCow, x: 0, z: 0, hd: Math.random() * 6, active: false, t: 0 }); }
}

function cowMesh() {
  const g = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: 0xeeeae2, roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 1.9), w); b.position.y = 1.2; b.castShadow = true; g.add(b);
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.6), w); h.position.set(0, 1.5, 1.2); g.add(h);
  const hump = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.35), w); hump.position.set(0, 1.75, 0.6); g.add(hump);
  for (const s of [-1, 1]) { const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 6), new THREE.MeshStandardMaterial({ color: s > 0 ? 0xffd200 : 0xd4101d })); horn.position.set(s * 0.18, 1.9, 1.25); horn.rotation.z = -s * 0.5; g.add(horn); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.8, 0.16), w); l.position.set(sx * 0.3, 0.4, sz * 0.7); g.add(l); }
  return g;
}
function dogMesh() {
  const g = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: 0xb07a3c, roughness: 0.9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.8), w); b.position.y = 0.5; g.add(b);
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.35), w); h.position.set(0, 0.72, 0.5); g.add(h);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.08), w); l.position.set(sx * 0.12, 0.17, sz * 0.3); g.add(l); }
  const t = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.35), w); t.position.set(0, 0.7, -0.5); t.rotation.x = -0.6; g.add(t);
  return g;
}

export const PED_LINES = {
  kn: ['ನಮಸ್ಕಾರ! ಹೇಗಿದ್ದೀರಾ?', 'ಊಟ ಆಯ್ತಾ?', 'ಸ್ವಲ್ಪ ಅಡ್ಜಸ್ಟ್ ಮಾಡ್ಕೊಳ್ಳಿ ಗುರು!', 'ಟ್ರಾಫಿಕ್ ಜಾಸ್ತಿ ಇದೆ ಗುರು', 'ಬನ್ನಿ ಸಾರ್, ಕಾಫಿ ಕುಡಿಯೋಣ', 'ಮೆಟ್ರೋ ಹತ್ತಿ, ಬೇಗ ಹೋಗ್ತೀರ', 'ಮೈಸೂರು ಪಾಕ್ ತಿಂದ್ರಾ?', 'ಏನ್ ಗುರು, ಸಮಾಚಾರ?', 'ಮಳೆ ಬರೋ ಹಾಗಿದೆ, ಛತ್ರಿ ಇಟ್ಕೊಳ್ಳಿ'],
  en: ['Namaskara! How are you?', 'Had lunch?', 'Adjust maadi, guru!', 'Too much traffic, guru', 'Come sir, let’s have coffee', 'Take the metro, you’ll reach faster', 'Tried Mysore Pak?', 'What’s the news, guru?', 'Looks like rain — keep an umbrella'],
  hi: ['नमस्कार! कैसे हैं?', 'खाना हो गया?', 'थोड़ा एडजस्ट कर लीजिए गुरु!', 'बहुत ट्रैफ़िक है गुरु', 'आइए सर, कॉफ़ी पीते हैं', 'मेट्रो लीजिए, जल्दी पहुँचेंगे', 'मैसूर पाक खाया?', 'क्या हाल है गुरु?', 'बारिश होने वाली है, छाता रखिए'],
};

export function updateTraffic(G, dt) {
  const P = G.player.pos; const pv = G.driving;
  const viewR = G.quality.trafficRadius;
  for (const c of traffic.cars) {
    if (!c.v || Math.hypot(c.v.x - P.x, c.v.z - P.z) > viewR) {
      if (c.v) { G.scene.remove(c.v.mesh); c.v = null; }
      const pick = pickSegNear(P.x, P.z, 90, viewR * 0.85); if (!pick) continue;
      const city = cityAt(pick.s.a[0], pick.s.a[1]); const types = TRAFFIC_TYPES[city];
      const type = pick.s.L.major && city === 'route' ? types[Math.floor(Math.random() * types.length)] : types[Math.floor(Math.random() * types.length)];
      c.L = pick.s.L; c.i = pick.s.i; c.dir = Math.random() < 0.5 ? 1 : -1; if (c.dir < 0) c.i = pick.s.i + 1;
      const a = c.L.pts[c.i]; const b = c.L.pts[c.i + c.dir];
      if (!b) continue;
      const hd = Math.atan2(b[0] - a[0], b[1] - a[1]);
      const t = c.dir > 0 ? pick.t : 1 - pick.t;
      c.v = new Vehicle(type, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, hd, city === 'mys' ? 'mys' : 'blr');
      c.v.driver.visible = true; c.v.speed = c.v.spec.max * 0.5; c.cruise = c.v.spec.max * (c.L.major ? 0.62 : 0.38) * (0.8 + Math.random() * 0.3);
      G.scene.add(c.v.mesh);
    }
    const v = c.v; const a = c.L.pts[c.i], b = c.L.pts[c.i + c.dir];
    if (!b) { c.dir *= -1; continue; }
    const dx = b[0] - a[0], dz = b[1] - a[1]; const len = Math.hypot(dx, dz) || 1; const fx = dx / len, fz = dz / len;
    const lane = c.L.w * 0.25; const lx = fz, lz = -fx; // keep LEFT
    const tx = b[0] + lx * lane, tz = b[1] + lz * lane;
    const toT = Math.hypot(tx - v.x, tz - v.z);
    if (toT < 6) { c.i += c.dir; if (c.i + c.dir < 0 || c.i + c.dir >= c.L.pts.length) { c.dir *= -1; } continue; }
    // obstacle ahead: player, player's car, other traffic
    let target = c.cruise;
    const ahead = (ox, oz, rad) => { const rx = ox - v.x, rz = oz - v.z; const fwd = rx * Math.sin(v.heading) + rz * Math.cos(v.heading); const lat = Math.abs(rx * Math.cos(v.heading) - rz * Math.sin(v.heading)); return fwd > 0 && fwd < 16 + v.spec.len && lat < rad; };
    if (ahead(P.x, P.z, pv ? 2.6 : 2.0)) { target = 0; c.honk -= dt * 6; }
    for (const o of traffic.cars) if (o !== c && o.v && ahead(o.v.x, o.v.z, 1.8)) { target = Math.min(target, o.v.speed * 0.8); }
    const want = Math.atan2(tx - v.x, tz - v.z);
    let dh = want - v.heading; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
    v.heading += Math.max(-1, Math.min(1, dh * 2)) * v.spec.turn * dt * 1.4;
    v.speed += Math.max(-12 * dt, Math.min(v.spec.acc * 0.6 * dt, target - v.speed));
    v.x += Math.sin(v.heading) * v.speed * dt; v.z += Math.cos(v.heading) * v.speed * dt;
    v.wheelRot += v.speed * dt / 0.35; v.wheels.forEach(w => w.rotation.x = v.wheelRot);
    if (v.type === 'tonga') v.mesh.userData.horseLegs.forEach((l, i) => l.rotation.x = Math.sin(v.wheelRot * 0.8 + (i % 2) * Math.PI) * 0.4);
    v.sync();
    // honk
    c.honk -= dt; if (c.honk < 0) { c.honk = 8 + Math.random() * 25; const d = Math.hypot(v.x - P.x, v.z - P.z); if (d < 90 && G.audio) G.audio.horn(v.spec.horn, Math.max(0, 1 - d / 90) * 0.5); }
    // bump into player's car
    if (pv) { const d = Math.hypot(v.x - pv.x, v.z - pv.z); const rr = (v.spec.len + pv.spec.len) * 0.35; if (d < rr) { const nx = (pv.x - v.x) / (d || 1), nz = (pv.z - v.z) / (d || 1); pv.x += nx * (rr - d); pv.z += nz * (rr - d); if (Math.abs(pv.speed) > 6) G.onCrash && G.onCrash(Math.abs(pv.speed)); pv.speed *= 0.5; v.speed = 0; } }
  }
  updatePeds(G, dt);
}

function updatePeds(G, dt) {
  const P = G.player.pos;
  const R = Math.min(260, G.quality.trafficRadius * 0.6);
  for (const p of traffic.peds) {
    if (!p.active || Math.hypot(p.x - P.x, p.z - P.z) > R) {
      p.active = false; p.m.visible = false;
      const pick = pickSegNear(P.x, P.z, 20, R * 0.9); if (!pick) continue;
      const { s, t } = pick; const { inside } = districtAt(s.a[0], s.a[1]); if (!inside && Math.random() < 0.85) continue;
      const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1]; const len = Math.hypot(dx, dz) || 1;
      const side = Math.random() < 0.5 ? 1 : -1; const off = s.L.w / 2 + 1.6;
      p.a = [s.a[0] - dz / len * off * side, s.a[1] + dx / len * off * side]; p.b = [s.b[0] - dz / len * off * side, s.b[1] + dx / len * off * side];
      p.t = t; p.dir = Math.random() < 0.5 ? 1 : -1; p.len = len; p.active = true; p.m.visible = true;
    }
    const near = G.driving && Math.hypot(G.driving.x - p.x, G.driving.z - p.z) < 5;
    p.t += p.dir * p.sp * dt / p.len * (near ? 2.5 : 1);
    if (p.t > 1 || p.t < 0) { p.dir *= -1; p.t = Math.max(0, Math.min(1, p.t)); }
    p.x = p.a[0] + (p.b[0] - p.a[0]) * p.t; p.z = p.a[1] + (p.b[1] - p.a[1]) * p.t;
    p.hd = Math.atan2((p.b[0] - p.a[0]) * p.dir, (p.b[1] - p.a[1]) * p.dir);
    p.m.position.set(p.x, heightAt(p.x, p.z), p.z); p.m.rotation.y = p.hd;
    animatePerson(p.m, p.sp, dt);
  }
  for (const a of traffic.animals) {
    if (!a.active || Math.hypot(a.x - P.x, a.z - P.z) > 200) {
      a.active = false; a.m.visible = false;
      const pick = pickSegNear(P.x, P.z, 30, 180); if (!pick) continue;
      const { s, t } = pick; const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1]; const len = Math.hypot(dx, dz) || 1;
      const off = (Math.random() - 0.5) * s.L.w * 0.6;
      a.x = s.a[0] + dx * t - dz / len * off; a.z = s.a[1] + dz * t + dx / len * off; a.hd = Math.atan2(dx, dz); a.active = true; a.m.visible = true;
    }
    a.t += dt; const sp = a.cow ? 0.25 : 0.9;
    if (Math.sin(a.t * 0.3 + a.x) > 0.3) { a.x += Math.sin(a.hd) * sp * dt; a.z += Math.cos(a.hd) * sp * dt; } else a.hd += dt * 0.15;
    a.m.position.set(a.x, heightAt(a.x, a.z), a.z); a.m.rotation.y = a.hd;
  }
}

export function nearestPed(x, z, r = 3) {
  let best = null, bd = r;
  for (const p of traffic.peds) if (p.active) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = p; } }
  return best;
}
