// NAMMA BENGALURU 360 — procedural landmarks, malls, enterable places (Bengaluru + corridor + Mysuru)
import * as THREE from 'three';
import { DIST, heightAt, addCollider, addExclusion, nearestRoad, EXCLUDE, HILLS, chamundiSpiral, LAKES } from './bengaluru_corridor.js';
import { makeSignMesh, createFlag, createBunting, createArch, SIGN_PALETTES } from './kannada_signage_flags.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
export const MAT = {
  granite: std(0xd8c9a8, { roughness: 0.85 }), cream: std(0xf1e4c6), red: std(0xa8402f), white: std(0xf4f4f0),
  gold: std(0xd4a537, { metalness: 1, roughness: 0.28 }), glass: std(0x89b4cc, { metalness: 0.6, roughness: 0.08, transparent: true, opacity: 0.55 }),
  dark: std(0x2a2a2e), concrete: std(0xb9b6ae, { roughness: 0.95 }), steel: std(0x9aa3ab, { metalness: 0.7, roughness: 0.35 }),
  green: std(0x3d7f3a), bronze: std(0x8c6239, { metalness: 0.8, roughness: 0.4 }), yellow: std(0xf2c230), pink: std(0xe9b9a0),
  terracotta: std(0xb5653d), black: std(0x151515), water: std(0x3a8fb0, { roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.9 }),
  purple: std(0x7a3fa0), stoneGrey: std(0x8f8a80, { roughness: 0.95 }), palace: std(0xe8d6b8, { roughness: 0.7 }), palaceRoof: std(0xb8402e, { roughness: 0.6 }),
};

export const ENTRANCES = [];
export const LANDMARK_UPDATERS = [];
export const NIGHT_LIGHTS = []; // materials whose emissive depends on night
export const POIS = []; // map labels {kn,en,x,z,icon}

function B(g, w, h, d, mat, x, y, z, ry = 0, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); m.rotation.y = ry;
  m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m;
}
function C(g, rt, rb, h, mat, x, y, z, seg = 16) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function dome(g, r, mat, x, y, z, onion = false) {
  let geo;
  if (onion) {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; const rr = r * (Math.sin(t * Math.PI * 0.95) * (1.15 - t * 0.6) + (t < 0.15 ? 0.15 : 0)); pts.push(new THREE.Vector2(Math.max(0.01, rr), t * r * 2.1)); }
    geo = new THREE.LatheGeometry(pts, 20);
  } else geo = new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(r * 0.08, r * 0.6, 8), MAT.gold); fin.position.set(x, y + (onion ? r * 2.1 : r) + r * 0.25, z); g.add(fin);
  return m;
}
function columns(g, n, span, h, r, mat, x, y, z) { for (let i = 0; i < n; i++) C(g, r, r * 1.1, h, mat, x - span / 2 + span * i / (n - 1), y, z, 10); }
function gopuram(g, base, tiers, mat, x, y, z) {
  let w = base, d = base * 0.6, yy = y;
  const tierCols = [MAT.terracotta, MAT.cream, MAT.yellow, MAT.pink, MAT.cream, MAT.terracotta, MAT.cream];
  for (let i = 0; i < tiers; i++) { const h = i === 0 ? base * 0.45 : base * 0.22; B(g, w, h, d, i === 0 ? mat : tierCols[i % tierCols.length], x, yy, z); if (i > 0) for (const sx of [-1, 1]) B(g, w * 0.12, h * 0.6, d * 0.12, MAT.red, sx * w * 0.44 + x, yy + h * 0.2, z + d * 0.5); yy += h; w *= 0.82; d *= 0.85; }
  const top = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.15, w * 0.5, base * 0.22, 4, 1), MAT.gold); top.rotation.y = Math.PI / 4; top.position.set(x, yy + base * 0.11, z); g.add(top);
  for (let k = -2; k <= 2; k++) { const kal = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 8), MAT.gold); kal.position.set(x + k * w * 0.18, yy + base * 0.26, z); g.add(kal); }
  return yy;
}
function place(g, x, z, ry = 0) { g.position.set(x, heightAt(x, z), z); g.rotation.y = ry; return g; }
// world-space collider from group-local rectangle
function col(g, lx, lz, hw, hd) {
  const c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y);
  const wx = g.position.x + lx * c + lz * s, wz = g.position.z - lx * s + lz * c;
  addCollider(wx, wz, hw, hd, g.rotation.y);
}
function excl(x, z, hw, hd) { addExclusion(x, z, hw, hd); }
export function findFreeSpot(x, z, r, avoidExcl = true) {
  for (let rr = 0; rr <= 420; rr += 12) for (let k = 0; k < (rr ? 16 : 1); k++) {
    const a = k / 16 * Math.PI * 2; const px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
    if (nearestRoad(px, pz).d < r) continue;
    if (avoidExcl && EXCLUDE.some(e => px + r > e[0] && px - r < e[2] && pz + r > e[1] && pz - r < e[3])) continue;
    if (LAKES.some(L => ((px - L.p[0]) / (L.rx + r)) ** 2 + ((pz - L.p[1]) / (L.rz + r)) ** 2 < 1)) continue;
    return [px, pz];
  }
  return [x, z];
}
// rotation so that the front (+z local) faces the nearest road
function faceRoad(x, z) {
  const { seg } = nearestRoad(x, z); if (!seg) return 0;
  const [a, b] = seg; const vx = b[0] - a[0], vz = b[1] - a[1]; const L = vx * vx + vz * vz;
  let t = ((x - a[0]) * vx + (z - a[1]) * vz) / L; t = Math.max(0, Math.min(1, t));
  const qx = a[0] + vx * t - x, qz = a[1] + vz * t - z; return Math.atan2(qx, qz);
}

// Entrance (enterable place) with marker
const markerGeo = new THREE.TorusGeometry(1.4, 0.12, 8, 32);
const markerMat = new THREE.MeshBasicMaterial({ color: 0xffd200, toneMapped: false });
const diaGeo = new THREE.OctahedronGeometry(0.5);
function entrance(scene, kind, kn, en, x, z, ry, district) {
  const y = heightAt(x, z);
  const ring = new THREE.Mesh(markerGeo, markerMat); ring.rotation.x = Math.PI / 2; ring.position.set(x, y + 0.15, z); scene.add(ring);
  const dia = new THREE.Mesh(diaGeo, markerMat); dia.position.set(x, y + 3.2, z); scene.add(dia);
  dia.userData.dyn = true;
  const e = { id: kind + ENTRANCES.length, kind, kn, en, x, z, y, ry, district, dia };
  ENTRANCES.push(e); POIS.push({ kn, en, x, z, icon: kind });
  return e;
}
LANDMARK_UPDATERS.push((G, dt, t) => { for (const e of ENTRANCES) { e.dia.rotation.y = t * 2; e.dia.position.y = e.y + 3.2 + Math.sin(t * 3 + e.x) * 0.25; } });

// Generic enterable building with a big Kannada sign
function shopBuilding(scene, kind, kn, en, x, z, opt = {}) {
  const w = opt.w || 16, d = opt.d || 12, h = opt.h || 9;
  [x, z] = findFreeSpot(x, z, Math.max(w, d) * 0.75 + 2);
  const ry = faceRoad(x, z);
  const g = place(new THREE.Group(), x, z, ry);
  B(g, w, h, d, opt.mat || std(opt.color || 0xf3e2c0), 0, 0, 0);
  B(g, w + 0.6, 0.5, d + 0.6, MAT.dark, 0, h, 0);
  // glass front & awning
  B(g, w * 0.8, h * 0.42, 0.2, MAT.glass, 0, 0.2, d / 2 + 0.05, 0, false);
  const aw = new THREE.Mesh(new THREE.BoxGeometry(w, 0.15, 2.4), std(opt.awning || 0xc8102e)); aw.position.set(0, h * 0.5, d / 2 + 1.2); aw.rotation.x = 0.18; g.add(aw);
  const pal = opt.pal || SIGN_PALETTES[(ENTRANCES.length * 3) % SIGN_PALETTES.length];
  const s = makeSignMesh(kn, en, Math.min(w * 0.92, 15), Math.min(w * 0.92, 15) / 4.2, pal, { flagStripe: true }); s.position.set(0, h * 0.76, d / 2 + 0.12); g.add(s);
  scene.add(g); col(g, 0, 0, w / 2, d / 2); excl(x, z, Math.max(w, d) / 2 + 2, Math.max(w, d) / 2 + 2);
  const fx = x + Math.sin(ry) * (d / 2 + 3.2), fz = z + Math.cos(ry) * (d / 2 + 3.2);
  return entrance(scene, kind, kn, en, fx, fz, ry, opt.district);
}

function flagsAround(scene, cx, cz, r, n, scale = 1) {
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const f = createFlag(scale, 9); const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; f.position.set(x, heightAt(x, z), z); f.rotation.y = -a; scene.add(f); }
}
// Traffic circle with a central flag + garden
function circle(scene, d, r = 9) {
  const [x, z] = d.p; const y = heightAt(x, z);
  const g = new THREE.Group(); g.position.set(x, y, z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.3, 0.5, 32), MAT.green); base.position.y = 0.25; base.receiveShadow = true; g.add(base);
  const kerb = new THREE.Mesh(new THREE.TorusGeometry(r, 0.25, 6, 40), std(0xf2f2f2)); kerb.rotation.x = Math.PI / 2; kerb.position.y = 0.4; g.add(kerb);
  for (let i = 0; i < 6; i++) { const kk = i % 2 ? MAT.red : MAT.yellow; const k = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.4), kk); const a = i / 6 * Math.PI * 2; k.position.set(Math.cos(a) * (r + 0.35), 0.4, Math.sin(a) * (r + 0.35)); k.rotation.y = -a; g.add(k); }
  const f = createFlag(1.4, 14); f.position.y = 0.5; g.add(f);
  scene.add(g); addCollider(x, z, r * 0.7, r * 0.7, 0);
}

// ======================= BENGALURU =======================
function vidhanaSoudha(scene) {
  const d = DIST.vidhana; const x = d.p[0] - 30, z = d.p[1] + 130;
  const g = place(new THREE.Group(), x, z, 0);
  const s = MAT.granite;
  B(g, 120, 4, 50, MAT.stoneGrey, 0, 0, 0);
  B(g, 110, 18, 36, s, 0, 4, -2);
  for (const sx of [-1, 1]) { B(g, 16, 24, 16, s, sx * 52, 4, -2); dome(g, 6, s, sx * 52, 28, -2); }
  B(g, 40, 16, 30, s, 0, 22, -2); C(g, 11, 11, 7, s, 0, 38, -2, 32); dome(g, 11, s, 0, 45, -2);
  const em = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 3.2, 8), MAT.gold); em.position.set(0, 58.5, -2); g.add(em);
  for (const sx of [-1, 1]) { C(g, 4, 4, 4, s, sx * 16, 38, 8, 16); dome(g, 4, s, sx * 16, 42, 8); }
  // portico with 12 columns
  B(g, 50, 3, 12, s, 0, 18.5, 22); columns(g, 12, 46, 14.5, 0.75, MAT.cream, 0, 4, 26); B(g, 50, 3, 3, s, 0, 18.5, 26);
  for (let i = 0; i < 8; i++) B(g, 56 - i * 0.2, 0.5, 2, MAT.cream, 0, i * 0.5, 30 + i * 1.6 - 14, 0);
  const st = makeSignMesh('ವಿಧಾನ ಸೌಧ', 'VIDHANA SOUDHA', 26, 4, ['#f6efe0', '#7b1c12', '#5a3b12']); st.position.set(0, 16.2, 28.6); g.add(st);
  const ins = makeSignMesh('ಸರ್ಕಾರದ ಕೆಲಸ ದೇವರ ಕೆಲಸ', 'Government work is God’s work', 30, 3, ['#d8c9a8', '#3d2a10', '#3d2a10']); ins.position.set(0, 20.7, 27.6); g.add(ins);
  for (const sx of [-1, 1]) { const f = createFlag(1.2, 8); f.position.set(sx * 20, 22, 6); g.add(f); }
  scene.add(g); col(g, 0, -2, 60, 26); col(g, 0, 22, 26, 8); excl(x, z, 75, 45);
  // forecourt, lawns & fountain
  const fc = new THREE.Mesh(new THREE.PlaneGeometry(150, 120), std(0xcbbf9f, { roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1 })); fc.rotation.x = -Math.PI / 2; fc.position.set(x, 0.04, z + 95); fc.receiveShadow = true; scene.add(fc);
  for (const sx of [-1, 1]) { const lawn = new THREE.Mesh(new THREE.PlaneGeometry(55, 80), std(0x4e9a3c, { polygonOffset: true, polygonOffsetFactor: -2 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(x + sx * 42, 0.06, z + 100); scene.add(lawn); }
  const fnt = place(new THREE.Group(), x, z + 95); C(fnt, 7, 7.5, 0.8, MAT.granite, 0, 0, 0, 24); const fw = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 0.2, 24), MAT.water); fw.position.y = 0.75; fnt.add(fw); C(fnt, 0.6, 1, 3, MAT.granite, 0, 0.8, 0, 10); scene.add(fnt); addCollider(x, z + 95, 7, 7, 0);
  for (let i = -3; i <= 3; i++) { if (!i) continue; const f = createFlag(1.1, 11); f.position.set(x + i * 14, 0, z + 62); scene.add(f); }
  POIS.push({ kn: 'ವಿಧಾನ ಸೌಧ', en: 'Vidhana Soudha', x, z, icon: 'landmark' });
}
function cubbon(scene, G) {
  const d = DIST.cubbon; excl(d.p[0], d.p[1], 160, 140);
  // State Central Library (red)
  const [x, z] = findFreeSpot(d.p[0] - 10, d.p[1] + 10, 30);
  const g = place(new THREE.Group(), x, z, faceRoad(x, z));
  B(g, 44, 10, 20, MAT.red, 0, 0, 0); B(g, 12, 16, 12, MAT.red, 0, 0, 2); dome(g, 4, MAT.white, 0, 16, 2); columns(g, 6, 14, 8, 0.45, MAT.white, 0, 0, 11);
  const s = makeSignMesh('ರಾಜ್ಯ ಕೇಂದ್ರ ಗ್ರಂಥಾಲಯ', 'State Central Library', 16, 2.5, ['#f6efe0', '#7b1c12', '#5a3b12']); s.position.set(0, 10.8, 11.2); g.add(s);
  scene.add(g); col(g, 0, 0, 22, 10);
  // bandstand + jogging paths
  const bs = new THREE.Group(); place(bs, x + 60, z + 40); C(bs, 7, 7, 1, MAT.cream, 0, 0, 0, 8); columns(bs, 2, 10, 4, 0.2, MAT.white, 0, 1, 0); const roof = new THREE.Mesh(new THREE.ConeGeometry(8, 3, 8), MAT.green); roof.position.y = 6.5; bs.add(roof); scene.add(bs);
  const arch = createArch('ಕಬ್ಬನ್ ಉದ್ಯಾನವನ', 'CUBBON PARK', 16); const [ax, az] = findFreeSpot(d.p[0] + 150, d.p[1] - 40, 12); place(arch, ax, az, faceRoad(ax, az)); scene.add(arch);
  POIS.push({ kn: 'ಕಬ್ಬನ್ ಉದ್ಯಾನವನ', en: 'Cubbon Park', x: d.p[0], z: d.p[1], icon: 'park' });
}
function ksrStation(scene) {
  const d = DIST.majestic; const [x, z] = findFreeSpot(d.p[0], d.p[1] - 235, 70);
  const g = place(new THREE.Group(), x, z, 0);
  B(g, 150, 14, 34, MAT.cream, 0, 0, 0); B(g, 150, 1.2, 36, MAT.red, 0, 14, 0);
  B(g, 30, 24, 30, MAT.cream, 0, 0, 2); dome(g, 7, MAT.red, 0, 24, 2);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(3, 24), std(0xffffff, { emissive: 0xfff4d0, emissiveIntensity: 0.3 })); clk.position.set(0, 19, 17.1); g.add(clk);
  const s = makeSignMesh('ಕ್ರಾಂತಿವೀರ ಸಂಗೊಳ್ಳಿ ರಾಯಣ್ಣ ರೈಲು ನಿಲ್ದಾಣ', 'KSR Bengaluru City Railway Station', 60, 5, ['#9e1b1b', '#ffd200', '#ffffff'], { flagStripe: true }); s.position.set(0, 11.5, 17.2); g.add(s);
  // platforms & train behind
  for (let i = 0; i < 4; i++) { B(g, 200, 1, 8, MAT.concrete, 0, 0, -30 - i * 14); const roof = B(g, 200, 0.4, 9, MAT.steel, 0, 6, -30 - i * 14); }
  for (let k = 0; k < 10; k++) { B(g, 19, 4, 3.2, std(0x1f4f9c), -95 + k * 20, 1, -37); B(g, 19, 0.6, 3.4, MAT.white, -95 + k * 20, 3.2, -37, 0, false); }
  scene.add(g); col(g, 0, 0, 75, 17); col(g, 0, -50, 100, 30); excl(x, z - 30, 105, 60);
  for (let i = -2; i <= 2; i++) { const f = createFlag(1, 9); f.position.set(x + i * 25, 0, z + 30); scene.add(f); }
  POIS.push({ kn: 'ಕೆ.ಎಸ್.ಆರ್. ರೈಲು ನಿಲ್ದಾಣ', en: 'KSR Railway Station', x, z, icon: 'train' });
  entrance(scene, 'station', 'ರೈಲು ನಿಲ್ದಾಣ ಸಭಾಂಗಣ', 'Station Concourse', x, z + 22, 0, 'majestic');
  // Majestic bus stand
  const [bx, bz] = findFreeSpot(d.p[0] - 230, d.p[1] + 190, 45);
  const b = place(new THREE.Group(), bx, bz, faceRoad(bx, bz));
  B(b, 80, 0.6, 50, MAT.concrete, 0, 0, 0); for (let i = 0; i < 5; i++) { columns(b, 6, 70, 7, 0.4, MAT.steel, 0, 0, -20 + i * 10); }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(84, 0.6, 54), std(0x2f6b9a)); roof.position.y = 7.2; roof.castShadow = true; b.add(roof);
  const bs = makeSignMesh('ಕೆಂಪೇಗೌಡ ಬಸ್ ನಿಲ್ದಾಣ', 'Kempegowda Bus Station (Majestic)', 30, 3, ['#ffd200', '#a30d1f', '#3a1a00']); bs.position.set(0, 8.8, 27.4); b.add(bs);
  scene.add(b); excl(bx, bz, 46, 46);
  POIS.push({ kn: 'ಕೆಂಪೇಗೌಡ ಬಸ್ ನಿಲ್ದಾಣ', en: 'Majestic Bus Stand', x: bx, z: bz, icon: 'bus' });
}
function mall(scene, kn, en, x, z, district, color = 0xdfe6ea) {
  [x, z] = findFreeSpot(x, z, 50);
  const ry = faceRoad(x, z);
  const g = place(new THREE.Group(), x, z, ry);
  B(g, 80, 22, 50, std(color), 0, 0, 0); B(g, 60, 18, 1, MAT.glass, 0, 2, 25.2, 0, false); B(g, 84, 1, 54, MAT.dark, 0, 22, 0);
  B(g, 24, 10, 6, MAT.glass, 0, 0, 28, 0, false); B(g, 26, 0.6, 8, MAT.steel, 0, 10, 28);
  const s = makeSignMesh(kn, en, 36, 6, ['#13315c', '#ffffff', '#ffcf3f'], { flagStripe: true }); s.position.set(0, 16.5, 25.8); g.add(s);
  for (const sx of [-1, 1]) { const f = createFlag(1, 7); f.position.set(sx * 38, 22, 20); g.add(f); }
  scene.add(g); col(g, 0, 0, 40, 25); col(g, 0, 28, 12, 3); excl(x, z, 55, 55);
  const fx = x + Math.sin(ry) * 34, fz = z + Math.cos(ry) * 34;
  return entrance(scene, 'mall', kn, en, fx, fz, ry, district);
}
function lalbagh(scene) {
  const d = DIST.lalbagh; excl(d.p[0], d.p[1], 160, 150);
  const [x, z] = findFreeSpot(d.p[0] - 20, d.p[1] - 30, 35);
  const g = place(new THREE.Group(), x, z, faceRoad(x, z));
  const frame = std(0xf4f4f4, { metalness: 0.3, roughness: 0.4 });
  B(g, 50, 1, 22, MAT.concrete, 0, 0, 0);
  const hall = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 46, 24, 1, true, 0, Math.PI), MAT.glass); hall.rotation.z = Math.PI / 2; hall.position.y = 1; g.add(hall);
  const cross = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 30, 24, 1, true, 0, Math.PI), MAT.glass); cross.rotation.z = Math.PI / 2; cross.rotation.y = Math.PI / 2; cross.position.y = 1; g.add(cross);
  for (let i = -5; i <= 5; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(11, 0.18, 6, 24, Math.PI), frame); rib.rotation.y = Math.PI / 2; rib.position.set(i * 4.4, 1, 0); g.add(rib); }
  const s = makeSignMesh('ಗಾಜಿನ ಮನೆ — ಲಾಲ್‌ಬಾಗ್', 'Glass House, Lalbagh', 18, 2.6, ['#0d5c2e', '#ffe08a', '#ffffff']); s.position.set(0, 2.5, 12.5); g.add(s);
  scene.add(g); col(g, 0, 0, 24, 11);
  // Kempegowda watch tower on the rock
  const [rx, rz] = findFreeSpot(d.p[0] + 90, d.p[1] + 60, 16);
  const r = place(new THREE.Group(), rx, rz);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(14, 1), MAT.stoneGrey); rock.scale.set(1.3, 0.45, 1); rock.position.y = 1; rock.castShadow = true; r.add(rock);
  B(r, 4, 6, 4, MAT.stoneGrey, 0, 6, 0); const t = new THREE.Mesh(new THREE.ConeGeometry(3.2, 3, 4), MAT.stoneGrey); t.position.y = 13.5; t.rotation.y = Math.PI / 4; r.add(t);
  scene.add(r); addCollider(rx, rz, 14, 10, 0);
  const arch = createArch('ಲಾಲ್‌ಬಾಗ್ ಸಸ್ಯೋದ್ಯಾನ', 'LALBAGH BOTANICAL GARDEN', 18); const [ax, az] = findFreeSpot(d.p[0], d.p[1] - 150, 12); place(arch, ax, az, faceRoad(ax, az)); scene.add(arch);
  POIS.push({ kn: 'ಲಾಲ್‌ಬಾಗ್', en: 'Lalbagh Glass House', x, z, icon: 'park' });
}
function hebbalFlyover(scene) {
  const d = DIST.hebbal; const [x, z] = [d.p[0] + 140, d.p[1] + 140];
  const g = place(new THREE.Group(), x, z);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(70, 6, 4, 64), MAT.concrete); ring.rotation.x = Math.PI / 2; ring.scale.z = 0.2; ring.position.y = 9; ring.castShadow = true; g.add(ring);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; C(g, 1, 1.2, 9, MAT.concrete, Math.cos(a) * 70, 0, Math.sin(a) * 70, 8); }
  const s = makeSignMesh('ಹೆಬ್ಬಾಳ ಮೇಲ್ಸೇತುವೆ', 'Hebbal Flyover', 20, 2.5, ['#0d5c2e', '#ffffff', '#c7fff6']); s.position.set(0, 12, 70); g.add(s);
  scene.add(g);
  POIS.push({ kn: 'ಹೆಬ್ಬಾಳ ಮೇಲ್ಸೇತುವೆ', en: 'Hebbal Flyover', x, z, icon: 'landmark' });
}
function airport(scene, G) {
  const d = DIST.kia; const [cx, cz] = d.p;
  excl(cx, cz, 520, 520);
  // Terminal
  const g = place(new THREE.Group(), cx - 120, cz + 220, 0);
  B(g, 260, 18, 70, std(0xe9ecef), 0, 0, 0);
  B(g, 240, 14, 1, MAT.glass, 0, 1, 35.3, 0, false);
  const roofGeo = new THREE.PlaneGeometry(280, 90, 40, 6); roofGeo.rotateX(-Math.PI / 2);
  const p = roofGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.045) * 2.5);
  roofGeo.computeVertexNormals();
  const roof = new THREE.Mesh(roofGeo, std(0xcfd6dc, { metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide })); roof.position.y = 21; roof.castShadow = true; g.add(roof);
  columns(g, 14, 260, 3, 0.6, MAT.steel, 0, 18, 40);
  const s = makeSignMesh('ಕೆಂಪೇಗೌಡ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣ', 'Kempegowda International Airport, Bengaluru', 110, 8, ['#13315c', '#ffffff', '#ffcf3f'], { flagStripe: true }); s.position.set(0, 15, 35.8); g.add(s);
  // terminal garden (terminal in a garden)
  for (let i = 0; i < 18; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(2.2, 7, 6), MAT.green); tr.position.set(-120 + i * 14, 3.5, 52); g.add(tr); }
  scene.add(g); col(g, 0, 0, 130, 35);
  entrance(scene, 'airport', 'ವಿಮಾನ ನಿಲ್ದಾಣ ಟರ್ಮಿನಲ್', 'Airport Terminal', cx - 120, cz + 262, 0, 'kia');
  for (let i = 0; i < 10; i++) { const f = createFlag(1.1, 12); f.position.set(cx - 240 + i * 26, 0, cz + 300); scene.add(f); }
  // Statue of Prosperity (stylised bronze founder statue)
  const st = place(new THREE.Group(), cx + 70, cz + 330);
  B(st, 14, 5, 14, MAT.granite, 0, 0, 0); C(st, 2.2, 3, 16, MAT.bronze, 0, 5, 0); const head = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 10), MAT.bronze); head.position.y = 23; st.add(head);
  const turban = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.2, 2, 12), MAT.bronze); turban.position.y = 25; st.add(turban);
  const sword = new THREE.Mesh(new THREE.BoxGeometry(0.4, 10, 0.4), MAT.bronze); sword.position.set(3, 22, 0); sword.rotation.z = -0.1; st.add(sword);
  const ps = makeSignMesh('ಸಮೃದ್ಧಿಯ ಪ್ರತಿಮೆ', 'Statue of Prosperity', 12, 2, ['#3d2a10', '#ffd200', '#ffffff']); ps.position.set(0, 2.5, 7.1); st.add(ps);
  scene.add(st); addCollider(cx + 70, cz + 330, 7, 7, 0);
  POIS.push({ kn: 'ಸಮೃದ್ಧಿಯ ಪ್ರತಿಮೆ', en: 'Statue of Prosperity', x: cx + 70, z: cz + 330, icon: 'landmark' });
  // Runways
  const rwTex = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 1024; const c = cv.getContext('2d'); c.fillStyle = '#2f3136'; c.fillRect(0, 0, 128, 1024); c.fillStyle = '#fff'; for (let y = 0; y < 1024; y += 64) c.fillRect(62, y, 4, 34); c.fillRect(4, 0, 3, 1024); c.fillRect(121, 0, 3, 1024); const t = new THREE.CanvasTexture(cv); t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 6); t.anisotropy = 8; return t; })();
  const rwMat = new THREE.MeshStandardMaterial({ map: rwTex, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const ox of [-200, 260]) { const rw = new THREE.Mesh(new THREE.PlaneGeometry(45, 900), rwMat); rw.rotation.x = -Math.PI / 2; rw.position.set(cx + ox, 0.08, cz - 120); rw.receiveShadow = true; scene.add(rw); }
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(320, 110), std(0x6b6d70, { polygonOffset: true, polygonOffsetFactor: -1 })); apron.rotation.x = -Math.PI / 2; apron.position.set(cx - 120, 0.06, cz + 130); scene.add(apron);
  // ATC tower
  const atc = place(new THREE.Group(), cx + 80, cz + 120); C(atc, 3, 4, 40, MAT.white, 0, 0, 0); C(atc, 7, 5, 6, MAT.glass, 0, 40, 0); C(atc, 7.5, 7.5, 1, MAT.dark, 0, 46, 0); scene.add(atc); addCollider(cx + 80, cz + 120, 4, 4, 0);
  // Aircraft
  const planes = [];
  for (let i = 0; i < 5; i++) { const pl = makePlane(); pl.position.set(cx - 230 + i * 55, 0, cz + 140); pl.rotation.y = Math.PI; scene.add(pl); }
  const flyer = makePlane(); flyer.userData.dyn = true; scene.add(flyer);
  let ft = Math.random() * 90;
  LANDMARK_UPDATERS.push((G, dt) => {
    ft = (ft + dt) % 90; const L = 900; const x0 = cx - 200;
    if (ft < 25) { const s = ft / 25; flyer.position.set(x0, 2.3 + (s > 0.65 ? (s - 0.65) * 40 : 0), cz + 330 - s * s * L); flyer.rotation.set(s > 0.65 ? 0.18 : 0, 0, 0); }
    else { const s = (ft - 25) / 65; flyer.position.set(x0 - s * 600, 16 + s * 700, cz - 570 - s * 2200); flyer.rotation.set(0.25, 0.2, 0); }
  });
  POIS.push({ kn: 'ಕೆಂಪೇಗೌಡ ವಿಮಾನ ನಿಲ್ದಾಣ', en: 'KIA Airport', x: cx, z: cz, icon: 'airport' });
}
export function makePlane() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(2, 28, 6, 12), MAT.white); body.rotation.x = Math.PI / 2; body.position.y = 2.3; body.castShadow = true; g.add(body);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(2.03, 2.03, 26, 12, 1, true, Math.PI * 0.4, Math.PI * 0.2), MAT.yellow); stripe.rotation.x = Math.PI / 2; stripe.position.y = 2.3; g.add(stripe);
  const stripe2 = stripe.clone(); stripe2.material = MAT.red; stripe2.rotation.z = 0.3; g.add(stripe2);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(32, 0.4, 5), MAT.white); wing.position.set(0, 1.8, 1); wing.castShadow = true; g.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6, 4), MAT.red); tail.position.set(0, 5.5, 14); g.add(tail);
  const ht = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 3), MAT.white); ht.position.set(0, 3, 14); g.add(ht);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 4, 10), MAT.steel); e.rotation.x = Math.PI / 2; e.position.set(s * 7, 0.9, 0); g.add(e); }
  return g;
}

// ======================= CORRIDOR =======================
function corridor(scene) {
  // Welcome arches on expressway
  const exA = createArch('ಬೆಂಗಳೂರು–ಮೈಸೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ', 'BENGALURU – MYSURU EXPRESSWAY', 34); const a = DIST.bidadi.p, b = DIST.ramanagara.p;
  const ax = a[0] + (b[0] - a[0]) * 0.25, az = a[1] + (b[1] - a[1]) * 0.25; place(exA, ax, az, Math.atan2(b[0] - a[0], b[1] - a[1])); scene.add(exA);
  const my = createArch('ಮೈಸೂರಿಗೆ ಸ್ವಾಗತ', 'WELCOME TO MYSURU', 34); const s = DIST.srirangapatna.p; const pp = [-11000, 7000];
  place(my, (s[0] + pp[0]) / 2, (s[1] + pp[1]) / 2, Math.atan2(pp[0] - s[0], pp[1] - s[1])); scene.add(my);
  const bl = createArch('ಬೆಂಗಳೂರಿಗೆ ಸ್ವಾಗತ', 'WELCOME TO BENGALURU', 26); const k = DIST.kengeri.p; place(bl, (a[0] + k[0]) / 2, (a[1] + k[1]) / 2, Math.atan2(k[0] - a[0], k[1] - a[1])); scene.add(bl);
  // Toll plaza gantry on expressway (Kaniminike-style)
  const c = DIST.channapatna.p, md = DIST.maddur.p; const tx = (c[0] + md[0]) / 2, tz = (c[1] + md[1]) / 2;
  const tg = place(new THREE.Group(), tx, tz, Math.atan2(md[0] - c[0], md[1] - c[1]));
  B(tg, 40, 1.2, 10, MAT.steel, 0, 6.5, 0); for (let i = -2; i <= 2; i++) { B(tg, 2, 6.5, 3, MAT.cream, i * 9, 0, 0); }
  const ts = makeSignMesh('ಟೋಲ್ ಪ್ಲಾಜಾ — ಶುಭ ಪ್ರಯಾಣ', 'TOLL PLAZA — HAPPY JOURNEY', 34, 3, ['#ffd200', '#a30d1f', '#3a1a00']); ts.position.set(0, 9.2, 5.1); tg.add(ts);
  const ts2 = ts.clone(); ts2.rotation.y = Math.PI; ts2.position.z = -5.1; tg.add(ts2);
  scene.add(tg);
  // Mandya sugar factory chimney
  const [fx, fz] = findFreeSpot(DIST.mandya.p[0] + 260, DIST.mandya.p[1] - 140, 30);
  const f = place(new THREE.Group(), fx, fz, faceRoad(fx, fz)); B(f, 50, 14, 30, std(0xc9b48a), 0, 0, 0); C(f, 2.5, 3.5, 40, MAT.red, 18, 0, -8); C(f, 2, 3, 32, MAT.red, 24, 0, -8);
  const fs = makeSignMesh('ಸಕ್ಕರೆ ಕಾರ್ಖಾನೆ', 'Sugar Factory', 24, 3.5, SIGN_PALETTES[1]); fs.position.set(0, 10, 15.1); f.add(fs); scene.add(f); col(f, 0, 0, 25, 15); excl(fx, fz, 35, 35);
  // Srirangapatna: Ranganathaswamy temple + fort walls
  const sr = DIST.srirangapatna.p; const [gx, gz] = findFreeSpot(sr[0] - 40, sr[1] - 60, 40);
  const tp = place(new THREE.Group(), gx, gz, faceRoad(gx, gz));
  B(tp, 60, 7, 50, MAT.stoneGrey, 0, 0, 0); gopuram(tp, 22, 6, MAT.cream, 0, 7, 22);
  const tsn = makeSignMesh('ಶ್ರೀ ರಂಗನಾಥಸ್ವಾಮಿ ದೇವಸ್ಥಾನ', 'Sri Ranganathaswamy Temple', 22, 3, ['#7b1c12', '#ffd200', '#ffffff']); tsn.position.set(0, 4.5, 25.2); tp.add(tsn);
  scene.add(tp); col(tp, 0, 0, 30, 25); excl(gx, gz, 40, 40);
  for (let i = 0; i < 14; i++) { const wx = sr[0] + 120 + i * 18, wz = sr[1] + 110; if (nearestRoad(wx, wz).d > 6) { const w = new THREE.Mesh(new THREE.BoxGeometry(18, 7, 4), MAT.stoneGrey); w.position.set(wx, 3.5, wz); w.castShadow = true; scene.add(w); addCollider(wx, wz, 9, 2, 0); } }
  POIS.push({ kn: 'ಶ್ರೀರಂಗಪಟ್ಟಣ ದೇವಸ್ಥಾನ', en: 'Srirangapatna Temple', x: gx, z: gz, icon: 'temple' });
  // Ramanagara silk cocoon market
  shopBuilding(scene, 'store', 'ರೇಷ್ಮೆ ಗೂಡು ಮಾರುಕಟ್ಟೆ', 'Silk Cocoon Market', DIST.ramanagara.p[0] + 120, DIST.ramanagara.p[1] + 120, { w: 26, d: 16, color: 0xf2d9a0, district: 'ramanagara' });
  shopBuilding(scene, 'store', 'ಚನ್ನಪಟ್ಟಣ ಗೊಂಬೆ ಅಂಗಡಿ', 'Channapatna Toy Shop', DIST.channapatna.p[0] + 30, DIST.channapatna.p[1] - 140, { color: 0xff9f43, awning: 0x2e86de, district: 'channapatna' });
  shopBuilding(scene, 'darshini', 'ಮದ್ದೂರು ವಡೆ ಹೋಟೆಲ್', 'Maddur Vada Hotel', DIST.maddur.p[0] - 120, DIST.maddur.p[1] + 80, { district: 'maddur' });
  shopBuilding(scene, 'darshini', 'ಬಿಡದಿ ತಟ್ಟೆ ಇಡ್ಲಿ ಹೋಟೆಲ್', 'Bidadi Thatte Idli Hotel', DIST.bidadi.p[0] + 140, DIST.bidadi.p[1] - 110, { district: 'bidadi' });
}

// ======================= MYSURU =======================
function mysorePalace(scene, G) {
  const d = DIST.palace; const [x, z] = d.p;
  excl(x, z, 225, 225);
  const g = place(new THREE.Group(), x, z - 40, 0);
  const P = MAT.palace, R = MAT.palaceRoof;
  B(g, 120, 4, 56, MAT.stoneGrey, 0, 0, 0);
  B(g, 112, 20, 44, P, 0, 4, 0);
  // arcade arches front
  for (let i = 0; i < 13; i++) { const ar = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 8), std(0x3b2a1e)); ar.position.set(-48 + i * 8, 10, 22.1); g.add(ar); const cap = new THREE.Mesh(new THREE.CircleGeometry(2.75, 16, 0, Math.PI), std(0x3b2a1e)); cap.position.set(-48 + i * 8, 14, 22.1); g.add(cap); }
  for (let i = 0; i < 13; i++) { const ar = new THREE.Mesh(new THREE.PlaneGeometry(4, 5), std(0x3b2a1e)); ar.position.set(-48 + i * 8, 19.5, 22.1); g.add(ar); }
  // central tower
  B(g, 26, 18, 26, P, 0, 24, 0); B(g, 20, 10, 20, P, 0, 42, 0); C(g, 7, 8, 6, P, 0, 52, 0, 24); dome(g, 8, MAT.gold, 0, 58, 0, true);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { C(g, 1.6, 1.6, 6, P, sx * 9, 42, sz * 9, 10); dome(g, 1.8, MAT.gold, sx * 9, 48, sz * 9, true); }
  // corner towers with red-pink domes
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { B(g, 14, 30, 14, P, sx * 50, 4, sz * 17); dome(g, 6, R, sx * 50, 34, sz * 17, true); }
  for (const sx of [-1, 0.5, -0.5, 1]) dome(g, 3.2, R, sx * 30, 24, 18, true);
  const s = makeSignMesh('ಮೈಸೂರು ಅರಮನೆ', 'MYSURU PALACE — AMBA VILAS', 34, 4.5, ['#7b1c12', '#ffd200', '#ffffff'], { flagStripe: true }); s.position.set(0, 2.2, 28.1); g.add(s);
  for (const sx of [-1, 1]) { const f = createFlag(1.4, 10); f.position.set(sx * 50, 40, 17); g.add(f); }
  scene.add(g); col(g, 0, 0, 60, 28);
  // Illumination bulbs (lights up at night — like Sunday/Dasara illumination)
  const pts = [];
  const edge = (x0, y0, z0, x1, y1, z1, step = 1.4) => { const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0); const n = Math.ceil(L / step); for (let i = 0; i <= n; i++) pts.push(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, z0 + (z1 - z0) * i / n); };
  const box = (cx, cy, cz, w, h, dd) => { const X = [cx - w / 2, cx + w / 2], Z = [cz - dd / 2, cz + dd / 2]; const yb = cy, yt = cy + h; edge(X[0], yt, Z[1], X[1], yt, Z[1]); edge(X[0], yt, Z[0], X[1], yt, Z[0]); edge(X[0], yt, Z[0], X[0], yt, Z[1]); edge(X[1], yt, Z[0], X[1], yt, Z[1]); for (const xx of X) for (const zz of Z) edge(xx, yb, zz, xx, yt, zz); };
  box(0, 4, 0, 112.2, 20, 44.2); box(0, 24, 0, 26.2, 18, 26.2); box(0, 42, 0, 20.2, 10, 20.2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(sx * 50, 4, sz * 17, 14.2, 30, 14.2);
  for (let i = 0; i < 13; i++) { const cx = -48 + i * 8; for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10; pts.push(cx + Math.cos(a) * 2.9, 14 + Math.sin(a) * 2.9, 22.3); } }
  for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2; for (const [rr, yy] of [[8.2, 58], [6.5, 63], [4, 67]]) pts.push(Math.cos(a) * rr, yy, Math.sin(a) * rr); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const bulbMat = new THREE.PointsMaterial({ color: new THREE.Color(3.2, 2.2, 0.9), size: 0.55, sizeAttenuation: true, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const bulbs = new THREE.Points(bg, bulbMat); g.add(bulbs);
  NIGHT_LIGHTS.push(n => { bulbMat.opacity = n; });
  // Fort wall & gates
  const W = 210;
  for (const [ax, az, len, rot] of [[0, -W, 2 * W, 0], [0, W, 2 * W, 0], [-W, 0, 2 * W, Math.PI / 2], [W, 0, 2 * W, Math.PI / 2]]) {
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      if (i === segs / 2 || i === segs / 2 - 1) continue; // gate gap
      const t = -len / 2 + (i + 0.5) * len / segs; const wx = x + (rot ? 0 : t) + ax, wz = z + (rot ? t : 0) + az;
      const w = new THREE.Mesh(new THREE.BoxGeometry(rot ? 3 : len / segs, 6, rot ? len / segs : 3), MAT.palace); w.position.set(wx, 3, wz); w.castShadow = true; scene.add(w);
      addCollider(wx, wz, rot ? 1.5 : len / segs / 2, rot ? len / segs / 2 : 1.5, 0);
    }
    const gate = new THREE.Group(); gate.position.set(x + ax, 0, z + az); gate.rotation.y = rot;
    for (const s of [-1, 1]) { B(gate, 6, 16, 6, MAT.palace, s * 12, 0, 0); dome(gate, 3, R, s * 12, 16, 0, true); }
    B(gate, 30, 4, 6, MAT.palace, 0, 12, 0);
    scene.add(gate);
  }
  const gs = makeSignMesh('ಜಯಮಾರ್ತಾಂಡ ದ್ವಾರ', 'Jayamarthanda Gate', 22, 3, ['#7b1c12', '#ffd200', '#ffffff']); gs.position.set(x, 13.5, z + W + 3.1); scene.add(gs);
  // Temples inside fort
  for (const [ox, oz] of [[-150, -150], [150, -150]]) { const tg = place(new THREE.Group(), x + ox, z + oz); B(tg, 16, 6, 16, MAT.stoneGrey, 0, 0, 0); gopuram(tg, 10, 4, MAT.cream, 0, 6, 0); scene.add(tg); addCollider(x + ox, z + oz, 8, 8, 0); }
  // Dasara elephant procession (Jamboo Savari) circling inside the fort
  const eles = [];
  for (let i = 0; i < 3; i++) { const e = makeElephant(i === 0); e.userData.dyn = true; scene.add(e); eles.push(e); }
  let et = 0;
  LANDMARK_UPDATERS.push((G, dt) => { et += dt * 0.018; eles.forEach((e, i) => { const a = et - i * 0.1; e.position.set(x + Math.cos(a) * 160, 0, z + Math.sin(a) * 160); e.rotation.y = -a; e.userData.legs.forEach((l, k) => l.rotation.x = Math.sin(et * 90 + k * Math.PI) * 0.3); }); });
  for (let i = 0; i < 12; i++) { const f = createFlag(1, 9); f.position.set(x - 110 + i * 20, 0, z + 120); scene.add(f); }
  POIS.push({ kn: 'ಮೈಸೂರು ಅರಮನೆ', en: 'Mysuru Palace', x, z, icon: 'landmark' });
  entrance(scene, 'palace', 'ಅರಮನೆ ದರ್ಬಾರ್ ಸಭಾಂಗಣ', 'Palace Durbar Hall', x, z - 6, 0, 'palace');
}
export function makeElephant(decorated) {
  const g = new THREE.Group(); const sk = std(0x6f6a66, { roughness: 0.95 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), sk); body.scale.set(1.6, 1.5, 2.4); body.position.y = 3.4; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.2, 14, 10), sk); head.position.set(0, 4.2, 2.6); g.add(head);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 3, 8), sk); trunk.position.set(0, 2.6, 3.4); trunk.rotation.x = 0.25; g.add(trunk);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.CircleGeometry(1.1, 12), sk); ear.position.set(s * 1.1, 4.3, 2.3); ear.rotation.y = s * 1.2; ear.material.side = THREE.DoubleSide; g.add(ear); }
  const legs = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.6, 8), sk); l.geometry.translate(0, -1.3, 0); l.position.set(sx * 0.9, 2.6, sz * 1.4); g.add(l); legs.push(l); }
  g.userData.legs = legs;
  if (decorated) {
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 3), MAT.red); cloth.position.set(0, 4.3, 0); g.add(cloth);
    const howdah = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.6, 10), MAT.gold); howdah.position.set(0, 5.9, 0); g.add(howdah);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.gold); top.position.y = 6.7; g.add(top);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), MAT.gold); face.position.set(0, 4.3, 3.75); g.add(face);
  }
  return g;
}
function mysuruMore(scene) {
  // Devaraja market + clock tower
  const dv = DIST.devaraja;
  { const [x, z] = findFreeSpot(dv.p[0] + 170, dv.p[1] + 180, 12); const g = place(new THREE.Group(), x, z); B(g, 6, 18, 6, MAT.palace, 0, 0, 0); C(g, 2.8, 3.4, 4, MAT.palace, 0, 18, 0, 8); dome(g, 2.8, MAT.palaceRoof, 0, 22, 0, true);
    for (let i = 0; i < 4; i++) { const ck = new THREE.Mesh(new THREE.CircleGeometry(1.6, 20), std(0xffffff, { emissive: 0xfff0c0, emissiveIntensity: 0.3 })); ck.position.set(Math.sin(i * Math.PI / 2) * 3.02, 15, Math.cos(i * Math.PI / 2) * 3.02); ck.rotation.y = i * Math.PI / 2; g.add(ck); }
    scene.add(g); addCollider(x, z, 3, 3, 0); POIS.push({ kn: 'ದೊಡ್ಡ ಗಡಿಯಾರ', en: 'Big Clock Tower', x, z, icon: 'landmark' }); }
  { const [x, z] = findFreeSpot(dv.p[0] - 170, dv.p[1] - 180, 40); const g = place(new THREE.Group(), x, z, faceRoad(x, z)); B(g, 70, 9, 26, std(0xf1d27a), 0, 0, 0);
    for (let i = 0; i < 14; i++) { const ar = new THREE.Mesh(new THREE.PlaneGeometry(3, 5), std(0x5a3b12)); ar.position.set(-32 + i * 4.9, 3, 13.05); g.add(ar); }
    const s = makeSignMesh('ದೇವರಾಜ ಮಾರುಕಟ್ಟೆ', 'Devaraja Market', 26, 3.6, ['#7b1c12', '#ffd200', '#ffffff']); s.position.set(0, 7.2, 13.1); g.add(s);
    for (let i = 0; i < 6; i++) { const pile = new THREE.Mesh(new THREE.ConeGeometry(1, 0.9, 8), [MAT.yellow, MAT.red, std(0xff8800), std(0xffffff), std(0xe91e63), MAT.green][i]); pile.position.set(-25 + i * 10, 0.45, 16); g.add(pile); }
    scene.add(g); col(g, 0, 0, 35, 13); excl(x, z, 45, 45); POIS.push({ kn: 'ದೇವರಾಜ ಮಾರುಕಟ್ಟೆ', en: 'Devaraja Market', x, z, icon: 'shop' }); }
  // St. Philomena's twin spires
  { const ph = DIST.philomena; const [x, z] = findFreeSpot(ph.p[0], ph.p[1], 30); const g = place(new THREE.Group(), x, z, faceRoad(x, z));
    const st = std(0xbfb8b0, { roughness: 0.9 }); B(g, 26, 18, 50, st, 0, 0, -8); const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 15, 8, 4, 1), std(0x6a6058)); roof.rotation.y = Math.PI / 4; roof.scale.z = 3; roof.position.set(0, 22, -8); g.add(roof);
    for (const s of [-1, 1]) { B(g, 8, 38, 8, st, s * 9, 0, 16); const sp = new THREE.Mesh(new THREE.ConeGeometry(4.8, 20, 8), st); sp.position.set(s * 9, 48, 16); sp.castShadow = true; g.add(sp); const cr = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, 0.3), MAT.gold); cr.position.set(s * 9, 59, 16); g.add(cr); }
    const ro = new THREE.Mesh(new THREE.CircleGeometry(4, 24), std(0x2a4c8c, { emissive: 0x3355aa, emissiveIntensity: 0.4 })); ro.position.set(0, 14, 17.1); g.add(ro);
    const s = makeSignMesh('ಸಂತ ಫಿಲೋಮಿನಾ ಚರ್ಚ್', "St. Philomena's Church", 16, 2.4, ['#f6efe0', '#13315c', '#13315c']); s.position.set(0, 4, 20.1); g.add(s);
    scene.add(g); col(g, 0, -4, 14, 30); excl(x, z, 35, 40); POIS.push({ kn: 'ಸಂತ ಫಿಲೋಮಿನಾ ಚರ್ಚ್', en: "St. Philomena's", x, z, icon: 'landmark' }); }
  // Zoo with animals
  { const zd = DIST.zoo; excl(zd.p[0], zd.p[1], 170, 120);
    const arch = createArch('ಶ್ರೀ ಚಾಮರಾಜೇಂದ್ರ ಮೃಗಾಲಯ', 'MYSURU ZOO', 18); const [ax, az] = findFreeSpot(zd.p[0] - 140, zd.p[1] - 60, 12); place(arch, ax, az, faceRoad(ax, az)); scene.add(arch);
    const animals = [];
    for (let i = 0; i < 4; i++) { const e = makeElephant(false); e.scale.setScalar(0.8); scene.add(e); animals.push({ o: e, cx: zd.p[0] - 60, cz: zd.p[1] - 40, r: 25, sp: 0.05, ph: i * 1.6 }); }
    for (let i = 0; i < 4; i++) { const gf = makeGiraffe(); scene.add(gf); animals.push({ o: gf, cx: zd.p[0] + 40, cz: zd.p[1] - 50, r: 22, sp: 0.07, ph: i * 1.5 }); }
    for (let i = 0; i < 4; i++) { const tg = makeTiger(); scene.add(tg); animals.push({ o: tg, cx: zd.p[0] + 50, cz: zd.p[1] + 40, r: 16, sp: 0.12, ph: i * 1.5 }); }
    const fence = std(0x5b4a32);
    for (const a of animals.filter((v, i) => i % 4 === 0)) { const f = new THREE.Mesh(new THREE.TorusGeometry(a.r + 6, 0.15, 4, 48), fence); f.rotation.x = Math.PI / 2; f.position.set(a.cx, 1.2, a.cz); scene.add(f); }
    for (const a of animals) a.o.userData.dyn = true;
    let t = 0; LANDMARK_UPDATERS.push((G, dt) => { t += dt; for (const a of animals) { const ang = t * a.sp + a.ph; a.o.position.set(a.cx + Math.cos(ang) * a.r, 0, a.cz + Math.sin(ang) * a.r); a.o.rotation.y = -ang; } });
    POIS.push({ kn: 'ಮೈಸೂರು ಮೃಗಾಲಯ', en: 'Mysuru Zoo', x: zd.p[0], z: zd.p[1], icon: 'park' }); }
  // Chamundi hill: temple at summit + Nandi
  { const H = HILLS[0]; const sp = chamundiSpiral(); const top = sp[sp.length - 1];
    const tx = H.p[0] + (top[0] - H.p[0]) * 0.1, tz = H.p[1] + (top[1] - H.p[1]) * 0.1;
    const g = place(new THREE.Group(), tx, tz, Math.atan2(top[0] - tx, top[1] - tz));
    B(g, 30, 6, 40, MAT.stoneGrey, 0, -1, -6); gopuram(g, 18, 7, MAT.cream, 0, 5, 10);
    const s = makeSignMesh('ಶ್ರೀ ಚಾಮುಂಡೇಶ್ವರಿ ದೇವಸ್ಥಾನ', 'Sri Chamundeshwari Temple', 20, 3, ['#7b1c12', '#ffd200', '#ffffff']); s.position.set(0, 4, 14.2); g.add(s);
    const f = createFlag(1.2, 10); f.position.set(12, 5, 12); g.add(f);
    scene.add(g); col(g, 0, -6, 15, 20);
    const mid = sp[Math.floor(sp.length * 0.45)]; const nx = mid[0] + 14, nz = mid[1] + 14;
    const n = place(new THREE.Group(), nx, nz); const blk = std(0x262626, { roughness: 0.5, metalness: 0.2 });
    B(n, 8, 1.5, 12, MAT.stoneGrey, 0, -0.5, 0); const nb = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), blk); nb.scale.set(2.2, 2, 4); nb.position.y = 3; n.add(nb); const nh = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10), blk); nh.position.set(0, 5, 4); n.add(nh); const hump = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), blk); hump.position.set(0, 5.2, 1.8); n.add(hump);
    const ns = makeSignMesh('ನಂದಿ ವಿಗ್ರಹ', 'Monolithic Nandi', 8, 1.4, ['#3d2a10', '#ffd200', '#ffffff']); ns.position.set(0, 1.3, 6.1); n.add(ns);
    scene.add(n); addCollider(nx, nz, 4, 6, 0);
    POIS.push({ kn: 'ಚಾಮುಂಡೇಶ್ವರಿ ದೇವಸ್ಥಾನ', en: 'Chamundi Temple', x: tx, z: tz, icon: 'temple' }, { kn: 'ನಂದಿ', en: 'Nandi Statue', x: nx, z: nz, icon: 'temple' });
    entrance(scene, 'temple', 'ಚಾಮುಂಡೇಶ್ವರಿ ದೇವಸ್ಥಾನ', 'Chamundeshwari Temple', tx + Math.sin(g.rotation.y) * 20, tz + Math.cos(g.rotation.y) * 20, g.rotation.y, 'chamundi'); }
  // KRS dam + Brindavan Gardens musical fountain
  { const k = DIST.krs; excl(k.p[0], k.p[1], 300, 220);
    const L = LAKES.find(l => l.en === 'Kaveri River (KRS)');
    const dam = new THREE.Mesh(new THREE.BoxGeometry(L.rx * 2.1, 14, 10), MAT.stoneGrey); dam.position.set(L.p[0], 7, L.p[1] + L.rz + 6); dam.castShadow = true; scene.add(dam);
    for (let i = 0; i < 20; i++) { const gt = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 0.6), std(0x4a5560)); gt.position.set(L.p[0] - 300 + i * 32, 8, L.p[1] + L.rz + 11.4); scene.add(gt); }
    addCollider(L.p[0], L.p[1] + L.rz + 6, L.rx * 1.05, 5, 0);
    const ds = makeSignMesh('ಕೃಷ್ಣರಾಜ ಸಾಗರ ಅಣೆಕಟ್ಟು', 'Krishna Raja Sagara Dam', 34, 4, ['#0a6e78', '#ffffff', '#c7fff6']); ds.position.set(L.p[0], 11, L.p[1] + L.rz + 11.6); scene.add(ds);
    // terraces
    for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(220 - i * 20, 0.8, 26), i % 2 ? MAT.green : std(0x58a24a)); t.position.set(k.p[0], 0.4 + (4 - i) * 0.8, k.p[1] + 20 + i * 26); t.receiveShadow = true; scene.add(t); }
    const pool = new THREE.Mesh(new THREE.BoxGeometry(120, 0.3, 24), MAT.water); pool.position.set(k.p[0], 0.3, k.p[1] + 160); scene.add(pool);
    const jets = []; const jetGeo = new THREE.ConeGeometry(0.6, 1, 8, 1, true); jetGeo.translate(0, 0.5, 0);
    for (let i = 0; i < 24; i++) { const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }); const j = new THREE.Mesh(jetGeo, m); j.position.set(k.p[0] - 56 + i * 4.9, 0.3, k.p[1] + 160); j.userData.dyn = true; scene.add(j); jets.push(j); }
    let t = 0; LANDMARK_UPDATERS.push((G, dt) => { t += dt; const n = G.atmo ? G.atmo.night : 0; jets.forEach((j, i) => { const h = 4 + 6 * (0.5 + 0.5 * Math.sin(t * 2 + i * 0.5)) * (0.6 + 0.4 * Math.sin(t * 0.7)); j.scale.set(1, h, 1); j.material.color.setHSL(n > 0.3 ? (t * 0.05 + i / 24) % 1 : 0.55, n > 0.3 ? 1 : 0.1, n > 0.3 ? 0.6 : 0.9).multiplyScalar(n > 0.3 ? 2.4 : 1); }); });
    const arch = createArch('ಬೃಂದಾವನ ಉದ್ಯಾನ', 'BRINDAVAN GARDENS', 20); const [ax, az] = findFreeSpot(k.p[0], k.p[1] + 230, 12, false); place(arch, ax, az, faceRoad(ax, az)); scene.add(arch);
    POIS.push({ kn: 'ಕೆ.ಆರ್.ಎಸ್. ಬೃಂದಾವನ', en: 'KRS Brindavan Gardens', x: k.p[0], z: k.p[1], icon: 'park' }); }
  // Mysuru railway station
  { const st = DIST.mysstation; const [x, z] = findFreeSpot(st.p[0] - 90, st.p[1] + 20, 45); const g = place(new THREE.Group(), x, z, faceRoad(x, z));
    B(g, 90, 12, 26, std(0xe9c986), 0, 0, 0); B(g, 20, 20, 20, std(0xe9c986), 0, 0, 2); dome(g, 5.5, MAT.palaceRoof, 0, 20, 2, true);
    const s = makeSignMesh('ಮೈಸೂರು ರೈಲು ನಿಲ್ದಾಣ', 'Mysuru Junction', 30, 4, ['#9e1b1b', '#ffd200', '#ffffff'], { flagStripe: true }); s.position.set(0, 9.5, 13.2); g.add(s);
    scene.add(g); col(g, 0, 0, 45, 13); excl(x, z, 55, 55);
    entrance(scene, 'station', 'ಮೈಸೂರು ರೈಲು ನಿಲ್ದಾಣ', 'Mysuru Station Concourse', x + Math.sin(g.rotation.y) * 18, z + Math.cos(g.rotation.y) * 18, g.rotation.y, 'mysstation');
    POIS.push({ kn: 'ಮೈಸೂರು ರೈಲು ನಿಲ್ದಾಣ', en: 'Mysuru Station', x, z, icon: 'train' }); }
}
export function makeGiraffe() {
  const g = new THREE.Group(); const m = std(0xd9a441); const sp = std(0x7a4a1a);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 2.6), m); body.position.y = 3; g.add(body);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.4, 0.5), m); neck.position.set(0, 5, 1.2); neck.rotation.x = 0.3; g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 1.1), m); head.position.set(0, 6.8, 1.9); g.add(head);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.4, 0.25), m); l.position.set(sx * 0.5, 1.2, sz * 1); g.add(l); }
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.05), sp); s.position.set(0.71, 2.6 + (i % 2) * 0.6, -1 + i * 0.28); s.rotation.y = Math.PI / 2; g.add(s); }
  return g;
}
export function makeTiger() {
  const g = new THREE.Group(); const m = std(0xe08a2a);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 2.2), m); body.position.y = 1; g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.6), m); head.position.set(0, 1.3, 1.3); g.add(head);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 0.08), MAT.black); s.position.set(0, 1, -0.9 + i * 0.35); g.add(s); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.2), m); l.position.set(sx * 0.3, 0.35, sz * 0.8); g.add(l); }
  return g;
}

// ======================= ENTERABLE PLACES =======================
function enterables(scene) {
  const E = (kind, kn, en, dId, dx, dz, opt = {}) => shopBuilding(scene, kind, kn, en, DIST[dId].p[0] + dx, DIST[dId].p[1] + dz, { district: dId, ...opt });
  // Bengaluru
  mall(scene, 'ಸಂಪಿಗೆ ಮಾಲ್', 'Sampige Mall', DIST.mg.p[0] + 20, DIST.mg.p[1] - 250, 'mg');
  mall(scene, 'ಕಾವೇರಿ ಮಾಲ್', 'Kaveri Mall', DIST.koramangala.p[0] + 230, DIST.koramangala.p[1] + 180, 'koramangala', 0xe7dccb);
  mall(scene, 'ಹೊರವರ್ತುಲ ಮಾಲ್', 'Ring Road Mall', DIST.orr.p[0] - 230, DIST.orr.p[1] + 120, 'orr', 0xd4dfe9);
  mall(scene, 'ಚಾಮುಂಡಿ ಮಾಲ್', 'Chamundi Mall', DIST.saraswathipuram.p[0] + 230, DIST.saraswathipuram.p[1] + 150, 'saraswathipuram', 0xf0e2c8);
  E('darshini', 'ಮಲ್ಲೇಶ್ವರಂ ದರ್ಶಿನಿ', 'Malleswaram Darshini', 'malleswaram', 30, 30);
  E('darshini', 'ಜಯನಗರ ದರ್ಶಿನಿ ಹೋಟೆಲ್', 'Jayanagar Darshini', 'jayanagar', -30, 30);
  E('darshini', 'ಮೆಜೆಸ್ಟಿಕ್ ಉಪಾಹಾರ ಮಂದಿರ', 'Majestic Tiffin Room', 'majestic', 40, 60);
  E('darshini', 'ಹೆಬ್ಬಾಳ ದರ್ಶಿನಿ', 'Hebbal Darshini', 'hebbal', -40, 40);
  E('darshini', 'ಯಲಹಂಕ ಉಡುಪಿ ಹೋಟೆಲ್', 'Yelahanka Udupi Hotel', 'yelahanka', 40, -40);
  E('darshini', 'ಕೆಂಗೇರಿ ದರ್ಶಿನಿ', 'Kengeri Darshini', 'kengeri', 40, -40);
  E('darshini', 'ವಿಜಯನಗರ ದೋಸೆ ಕ್ಯಾಂಪ್', 'Vijayanagar Dosa Camp', 'vijayanagar', 40, 40);
  E('bakery', 'ಅಯ್ಯಂಗಾರ್ ಬೇಕರಿ', 'Iyengar Bakery', 'rajajinagar', 30, -30, { color: 0xffe9b0 });
  E('bakery', 'ಬೇಕರಿ ಮತ್ತು ಸ್ವೀಟ್ಸ್', 'Bakery & Sweets', 'indiranagar', -60, 60, { color: 0xffe9b0 });
  E('pub', 'ನೂರು ಅಡಿ ಪಬ್', '100 Ft Pub', 'indiranagar', 40, -30, { color: 0x2b2b33, awning: 0x7a3fa0, pal: ['#1d1d1d', '#ffcc00', '#ffffff'] });
  E('pub', 'ಚರ್ಚ್ ಸ್ಟ್ರೀಟ್ ಸಂಗೀತ ಪಬ್', 'Church St Music Pub', 'church', 30, 30, { color: 0x30303a, awning: 0x0a6e78, pal: ['#1d1d1d', '#ffcc00', '#ffffff'] });
  E('pub', 'ಕೋರಮಂಗಲ ಬ್ರೂ ಪಬ್', 'Koramangala Brew Pub', 'koramangala', -40, -40, { color: 0x3a2e26, awning: 0xe25c12, pal: ['#1d1d1d', '#ffcc00', '#ffffff'] });
  E('cafe', 'ಬ್ರಿಗೇಡ್ ಕಾಫಿ ಕೆಫೆ', 'Brigade Coffee Cafe', 'mg', -40, 40, { color: 0x6b4a3a, awning: 0x0d5c2e });
  E('cafe', 'ಕೋರಮಂಗಲ ಕೆಫೆ', 'Koramangala Cafe', 'koramangala', 60, 60, { color: 0x6b4a3a, awning: 0x0d5c2e });
  E('store', 'ಮೊಬೈಲ್ ಮತ್ತು ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್', 'Mobile & Electronics', 'mg', 60, -40);
  E('store', 'ರೇಷ್ಮೆ ಸೀರೆ ಮಳಿಗೆ', 'Silk Saree Emporium', 'malleswaram', -60, -40);
  E('store', 'ಜಯನಗರ 4ನೇ ಬ್ಲಾಕ್ ಮಾರುಕಟ್ಟೆ', 'Jayanagar 4th Block Market', 'jayanagar', 60, -60);
  E('office', 'ವೈಟ್‌ಫೀಲ್ಡ್ ಟೆಕ್ ಪಾರ್ಕ್', 'Whitefield Tech Park', 'whitefield', 0, 0, { w: 30, d: 20, h: 26, color: 0x8fb3c9, awning: 0x13315c });
  E('office', 'ಹೊರ ವರ್ತುಲ ಟೆಕ್ ಪಾರ್ಕ್', 'ORR Tech Park', 'orr', 0, 0, { w: 30, d: 20, h: 26, color: 0x7ea6b8, awning: 0x13315c });
  // Mysuru
  E('darshini', 'ಮೈಸೂರು ಮಸಾಲೆ ದೋಸೆ ಹೋಟೆಲ್', 'Mysuru Masala Dosa Hotel', 'devaraja', 40, 40);
  E('bakery', 'ಮೈಸೂರು ಪಾಕ್ ಸ್ವೀಟ್ಸ್', 'Mysore Pak Sweets', 'devaraja', -40, 40, { color: 0xffe9b0 });
  E('store', 'ಮೈಸೂರು ಸಿಲ್ಕ್ ಮಳಿಗೆ', 'Mysore Silk Showroom', 'devaraja', 40, -40);
  E('store', 'ಶ್ರೀಗಂಧ ಮತ್ತು ಅಗರಬತ್ತಿ', 'Sandalwood & Incense', 'mysvijayanagar', 0, 30);
  E('cafe', 'ಗೋಕುಲಂ ಯೋಗ ಕೆಫೆ', 'Gokulam Yoga Cafe', 'gokulam', 20, 20, { color: 0x9fc9a3, awning: 0x5b1a6b });
  E('darshini', 'ಸರಸ್ವತಿಪುರಂ ದರ್ಶಿನಿ', 'Saraswathipuram Darshini', 'saraswathipuram', -40, -40);
  E('office', 'ಮೈಸೂರು ಟೆಕ್ ಕ್ಯಾಂಪಸ್', 'Mysuru Tech Campus', 'mystech', 0, 0, { w: 30, d: 20, h: 22, color: 0xa7c4d6, awning: 0x13315c });
}

// Temples in residential areas (Malleswaram, Jayanagar, Gokulam…)
function temples(scene) {
  for (const [id, kn, en] of [['malleswaram', 'ಕಾಡು ಮಲ್ಲೇಶ್ವರ ದೇವಸ್ಥಾನ', 'Kadu Malleshwara Temple'], ['jayanagar', 'ಗಣಪತಿ ದೇವಸ್ಥಾನ', 'Ganapathi Temple'], ['rajajinagar', 'ಆಂಜನೇಯ ದೇವಸ್ಥಾನ', 'Anjaneya Temple'], ['yelahanka', 'ವೇಣುಗೋಪಾಲ ದೇವಸ್ಥಾನ', 'Venugopala Temple'], ['saraswathipuram', 'ರಾಮ ಮಂದಿರ', 'Rama Mandira'], ['devanahalli', 'ವೇಣುಗೋಪಾಲಸ್ವಾಮಿ ದೇವಸ್ಥಾನ', 'Devanahalli Temple']]) {
    const d = DIST[id]; const [x, z] = findFreeSpot(d.p[0] - 60, d.p[1] + 60, 16);
    const g = place(new THREE.Group(), x, z, faceRoad(x, z)); B(g, 18, 5, 22, MAT.stoneGrey, 0, 0, -3); gopuram(g, 11, 5, MAT.cream, 0, 0, 8);
    const s = makeSignMesh(kn, en, 11, 1.7, ['#7b1c12', '#ffd200', '#ffffff']); s.position.set(0, 2.4, 11.6); g.add(s);
    scene.add(g); col(g, 0, 0, 9, 12); excl(x, z, 16, 16);
    POIS.push({ kn, en, x, z, icon: 'temple' });
  }
}

// Celebration bunting over key avenues + flags at circles
function celebrations(scene) {
  for (const id of ['mg', 'majestic', 'church', 'malleswaram', 'jayanagar', 'devaraja', 'indiranagar', 'koramangala']) {
    const d = DIST[id]; if (!d.grid) continue; const half = d.grid * d.block / 2;
    for (let i = 0; i <= d.grid; i += 2) {
      const o = -half + i * d.block; const pts = [];
      for (let k = 0; k <= d.grid; k++) pts.push(new THREE.Vector3(d.p[0] - half + k * d.block + 4, 7.5, d.p[1] + o + 6));
      scene.add(createBunting(pts));
      const pts2 = []; for (let k = 0; k <= d.grid; k++) pts2.push(new THREE.Vector3(d.p[0] + o + 6, 7.5, d.p[1] - half + k * d.block + 4));
      scene.add(createBunting(pts2));
    }
  }
  // Rajyotsava banners
  const banner = (id, dx, dz) => { const d = DIST[id]; const [x, z] = findFreeSpot(d.p[0] + dx, d.p[1] + dz, 8); const g = place(new THREE.Group(), x, z, faceRoad(x, z));
    for (const s of [-1, 1]) B(g, 0.3, 7, 0.3, MAT.steel, s * 6, 0, 0);
    const b = makeSignMesh('ಸಿರಿಗನ್ನಡಂ ಗೆಲ್ಗೆ', 'Long live Kannada', 12, 3, ['#ffd200', '#c8102e', '#7a0a14'], { flagStripe: true }); b.position.y = 5.5; g.add(b); const b2 = b.clone(); b2.rotation.y = Math.PI; b2.position.z = -0.02; g.add(b2); scene.add(g); };
  for (const id of ['mg', 'majestic', 'kengeri', 'hebbal', 'yelahanka', 'devaraja', 'mandya', 'vijayanagar', 'koramangala', 'whitefield']) banner(id, 120, -120);
  for (const id of ['majestic', 'malleswaram', 'jayanagar', 'koramangala', 'indiranagar', 'yelahanka', 'kengeri', 'hebbal', 'krpuram', 'mandya', 'channapatna', 'devaraja', 'saraswathipuram', 'gokulam', 'rajajinagar', 'vijayanagar', 'bidadi', 'devanahalli']) {
    const d = DIST[id]; if (d.grid && d.grid % 2 === 0) circle(scene, d); else { const [x, z] = findFreeSpot(d.p[0], d.p[1], 6); flagsAround(scene, x, z, 4, 3, 1); }
  }
  // Area welcome arches
  for (const id of ['kengeri', 'yelahanka', 'devanahalli', 'mandya', 'channapatna', 'whitefield', 'jayanagar', 'malleswaram', 'gokulam']) {
    const d = DIST[id]; const [x, z] = findFreeSpot(d.p[0] + d.r * 0.9, d.p[1] - d.r * 0.3, 12);
    const a = createArch(d.kn.split(' (')[0] + ' — ಸುಸ್ವಾಗತ', 'WELCOME TO ' + d.en.toUpperCase(), 14); place(a, x, z, faceRoad(x, z)); scene.add(a);
  }
}

export function buildLandmarks(scene, G) {
  vidhanaSoudha(scene); cubbon(scene, G); ksrStation(scene); lalbagh(scene); hebbalFlyover(scene); airport(scene, G);
  corridor(scene); mysorePalace(scene, G); mysuruMore(scene); enterables(scene); temples(scene); celebrations(scene);
}
export function updateLandmarks(G, dt, t) { for (const f of LANDMARK_UPDATERS) f(G, dt, t); }
