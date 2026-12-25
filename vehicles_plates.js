// NAMMA BENGALURU 360 — drivable vehicles + fictional Karnataka-style number plates
import * as THREE from 'three';
import { heightAt, collide, DISTRICTS, districtGridLines, nearestRoad, rng, WORLD, ROAD_LINES } from './bengaluru_corridor.js';
import { KN_FONT } from './kannada_signage_flags.js';

// ---------- Fictional plates: random combos, never real registrations ----------
const RTO = { blr: ['01', '02', '03', '04', '05', '41', '50', '51', '53'], mys: ['09', '55'], route: ['11', '42'] };
const LET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const used = new Set();
export function makePlateNumber(city = 'blr', R = Math.random) {
  for (;;) {
    const codes = RTO[city] || RTO.blr;
    const n = `KA-${codes[Math.floor(R() * codes.length)]}-${LET[Math.floor(R() * LET.length)]}${LET[Math.floor(R() * LET.length)]}-${String(1000 + Math.floor(R() * 9000))}`;
    if (!used.has(n)) { used.add(n); return n; }
  }
}
export function plateTexture(text, commercial) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
  c.fillStyle = commercial ? '#ffd200' : '#fbfbf6'; c.fillRect(0, 0, 256, 64);
  c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeRect(3, 3, 250, 58);
  c.fillStyle = '#1b3fa0'; c.fillRect(6, 6, 22, 52); c.fillStyle = '#fff'; c.font = 'bold 11px Arial'; c.textAlign = 'center'; c.fillText('IND', 17, 50);
  c.fillStyle = '#111'; c.font = 'bold 34px "Arial Narrow",Arial,sans-serif'; c.textBaseline = 'middle'; c.fillText(text, 142, 34);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function plate(text, commercial) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.16), new THREE.MeshStandardMaterial({ map: plateTexture(text, commercial), roughness: 0.4 })); return m; }

// ---------- shared materials ----------
const S = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.3, ...o });
const VM = { tyre: S(0x151515, { roughness: 0.9, metalness: 0 }), rim: S(0xb0b0b0, { metalness: 0.9, roughness: 0.25 }), glass: S(0x203040, { roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.7 }), black: S(0x1a1a1a), chrome: S(0xdddddd, { metalness: 1, roughness: 0.15 }), seat: S(0x5a3020, { roughness: 0.8 }),
  head: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.5, 2.2), toneMapped: false }), tail: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.1, 0.1), toneMapped: false }) };
const wheelGeo = new THREE.CylinderGeometry(1, 1, 1, 14); wheelGeo.rotateZ(Math.PI / 2);
function wheel(g, r, w, x, y, z) { const wh = new THREE.Group(); const t = new THREE.Mesh(wheelGeo, VM.tyre); t.scale.set(w, r, r); wh.add(t); const rim = new THREE.Mesh(wheelGeo, VM.rim); rim.scale.set(w * 1.05, r * 0.55, r * 0.55); wh.add(rim); wh.position.set(x, y, z); g.add(wh); return wh; }
function box(g, w, h, d, m, x, y, z) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; }
export function personMesh(shirt = 0x2e86de, pants = 0x333333, skin = 0x8d5a3b, opts = {}) {
  const g = new THREE.Group(); const sm = S(skin, { metalness: 0, roughness: 0.8 }), shm = S(shirt, { metalness: 0, roughness: 0.85 }), pm = S(pants, { metalness: 0, roughness: 0.85 });
  const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group();
  const lg = new THREE.BoxGeometry(0.2, 0.85, 0.22); lg.translate(0, -0.42, 0);
  const ag = new THREE.BoxGeometry(0.15, 0.72, 0.16); ag.translate(0, -0.36, 0);
  legL.add(new THREE.Mesh(lg, opts.saree ? shm : pm)); legR.add(new THREE.Mesh(lg, opts.saree ? shm : pm)); legL.position.set(-0.13, 0.88, 0); legR.position.set(0.13, 0.88, 0);
  armL.add(new THREE.Mesh(ag, shm)); armR.add(new THREE.Mesh(ag, shm)); armL.position.set(-0.33, 1.5, 0); armR.position.set(0.33, 1.5, 0);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.28), shm); torso.position.y = 1.22; torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), sm); head.position.y = 1.72; head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), S(0x111111, { metalness: 0 })); hair.position.y = 1.74;
  g.add(legL, legR, armL, armR, torso, head, hair);
  if (opts.saree) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.9, 10), shm); sk.position.y = 0.5; g.add(sk); const drape = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.3), S(opts.accent || 0xffd200, { metalness: 0 })); drape.position.set(0.22, 1.25, 0); drape.rotation.z = 0.3; g.add(drape); }
  if (opts.helmet) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), S(opts.helmet)); h.position.y = 1.74; g.add(h); }
  g.userData = { legL, legR, armL, armR, phase: 0 };
  return g;
}
export function animatePerson(p, speed, dt) {
  const u = p.userData; u.phase += dt * Math.min(12, speed * 2.4);
  const a = Math.sin(u.phase) * Math.min(0.7, speed * 0.18);
  u.legL.rotation.x = a; u.legR.rotation.x = -a; u.armL.rotation.x = -a * 0.8; u.armR.rotation.x = a * 0.8;
}

// ---------- Vehicle specs ----------
export const SPECS = {
  auto: { kn: 'ಆಟೋ', en: 'Auto-rickshaw', max: 17, acc: 7, turn: 1.9, len: 2.7, wid: 1.4, commercial: true, horn: 'auto' },
  car: { kn: 'ಕಾರು', en: 'Car', max: 34, acc: 10, turn: 1.6, len: 4.2, wid: 1.8, horn: 'car' },
  suv: { kn: 'ಎಸ್‌ಯುವಿ', en: 'SUV', max: 32, acc: 9, turn: 1.45, len: 4.7, wid: 2.0, horn: 'car' },
  bus: { kn: 'ಬಿಎಂಟಿಸಿ ಬಸ್', en: 'BMTC Bus', max: 20, acc: 4, turn: 0.9, len: 11, wid: 2.6, commercial: true, horn: 'bus' },
  bike: { kn: 'ಬೈಕ್', en: 'Motorbike', max: 30, acc: 12, turn: 2.3, len: 2.0, wid: 0.8, horn: 'bike' },
  cycle: { kn: 'ಸೈಕಲ್', en: 'Bicycle', max: 9, acc: 4, turn: 2.4, len: 1.8, wid: 0.6, horn: 'bell', noPlate: true },
  tonga: { kn: 'ಟಾಂಗಾ', en: 'Tonga (horse cart)', max: 10, acc: 3, turn: 1.4, len: 5.0, wid: 1.6, horn: 'bell', noPlate: true },
  intercity: { kn: 'ಇಂಟರ್‌ಸಿಟಿ ಬಸ್', en: 'Intercity Bus', max: 30, acc: 5, turn: 0.85, len: 12, wid: 2.6, commercial: true, horn: 'bus' },
};

const CAR_COLS = [0xffffff, 0xc0c0c0, 0x1c1c1c, 0xa31c1c, 0x1f4f9c, 0x8a8f96, 0xe8e2d0, 0x2c6e49, 0xf39c12];
export function buildVehicleMesh(type, plateNo, R = Math.random) {
  const g = new THREE.Group(); const wheels = []; let driver = null;
  const sp = SPECS[type];
  if (type === 'auto') {
    const green = S(0x1f8a3b), yellow = S(0xf5c400, { roughness: 0.6 });
    box(g, 1.3, 0.55, 2.3, green, 0, 0.7, -0.1); box(g, 1.2, 0.7, 0.3, green, 0, 1.25, 0.95);
    box(g, 1.36, 0.12, 2.0, yellow, 0, 2.02, -0.25); box(g, 1.32, 0.9, 0.08, yellow, 0, 1.55, -1.2);
    for (const sx of [-1, 1]) box(g, 0.06, 1.0, 0.06, VM.black, sx * 0.62, 1.5, 0.8);
    box(g, 1.15, 0.55, 0.05, VM.glass, 0, 1.75, 1.02);
    box(g, 1.15, 0.25, 0.6, VM.seat, 0, 1.1, -0.75);
    box(g, 0.9, 0.18, 0.06, VM.black, 0, 1.9, 1.02);
    wheels.push(wheel(g, 0.3, 0.16, 0, 0.3, 1.0), wheel(g, 0.3, 0.16, -0.6, 0.3, -0.9), wheel(g, 0.3, 0.16, 0.6, 0.3, -0.9));
    box(g, 0.2, 0.12, 0.05, VM.head, 0, 1.0, 1.12);
    for (const sx of [-1, 1]) box(g, 0.12, 0.08, 0.05, VM.tail, sx * 0.5, 0.75, -1.27);
    driver = personMesh(0x8b6d3f, 0x3a3a3a); driver.position.set(0, 0.45, 0.35); driver.scale.setScalar(0.92); g.add(driver);
  } else if (type === 'car' || type === 'suv') {
    const col = S(CAR_COLS[Math.floor(R() * CAR_COLS.length)], { metalness: 0.6, roughness: 0.3 });
    const H = type === 'suv' ? 0.25 : 0;
    box(g, 1.8, 0.65 + H, sp.len, col, 0, 0.62 + H / 2, 0);
    box(g, 1.6, 0.55 + H * 0.6, sp.len * 0.55, col, 0, 1.2 + H, -0.15);
    box(g, 1.62, 0.45 + H * 0.5, sp.len * 0.52, VM.glass, 0, 1.22 + H, -0.15);
    for (const sx of [-1, 1]) { box(g, 0.35, 0.14, 0.05, VM.head, sx * 0.6, 0.8 + H / 2, sp.len / 2 + 0.01); box(g, 0.35, 0.12, 0.05, VM.tail, sx * 0.62, 0.85 + H / 2, -sp.len / 2 - 0.01); }
    box(g, 1.82, 0.2, 0.15, VM.black, 0, 0.42, sp.len / 2); box(g, 1.82, 0.2, 0.15, VM.black, 0, 0.42, -sp.len / 2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) wheels.push(wheel(g, 0.36 + H * 0.3, 0.24, sx * 0.86, 0.36 + H * 0.3, sz * sp.len * 0.32));
    if (type === 'suv') box(g, 1.4, 0.06, sp.len * 0.4, VM.black, 0, 1.62 + H, -0.2);
    driver = personMesh(0xffffff, 0x223355); driver.position.set(-0.4, 0.3 + H, 0.1); driver.scale.setScalar(0.85); g.add(driver);
  } else if (type === 'bus' || type === 'intercity') {
    const isI = type === 'intercity';
    const body = S(isI ? 0xf4f4f4 : (R() < 0.5 ? 0x2e6db4 : 0x2f8f4e), { metalness: 0.4 }); const white = S(0xf4f4f4);
    box(g, 2.6, 2.8, sp.len, isI ? white : body, 0, 1.9, 0);
    box(g, 2.62, 0.9, sp.len - 0.6, VM.glass, 0, 2.6, 0);
    box(g, 2.62, 0.35, sp.len, isI ? S(0xc8102e) : white, 0, 1.15, 0);
    box(g, 2.2, 0.3, 1.5, VM.black, 0, 3.4, -sp.len * 0.3);
    // destination LED board (Kannada)
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#111'; c.fillRect(0, 0, 512, 64); c.fillStyle = '#ff9a1f'; c.font = `700 40px ${KN_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const dests = isI ? ['ಬೆಂಗಳೂರು ⇄ ಮೈಸೂರು', 'ಮೈಸೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್'] : ['335E ಮೆಜೆಸ್ಟಿಕ್', '500D ಹೆಬ್ಬಾಳ', 'KIA-8 ವಿಮಾನ ನಿಲ್ದಾಣ', '201 ಜಯನಗರ', '401K ಕೆಂಗೇರಿ', 'V-500 ವೈಟ್‌ಫೀಲ್ಡ್', '45 ಮಲ್ಲೇಶ್ವರಂ'];
    c.fillText(dests[Math.floor(R() * dests.length)], 256, 34);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const led = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.32), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); led.position.set(0, 3.05, sp.len / 2 + 0.02); g.add(led);
    // side logo
    const cv2 = document.createElement('canvas'); cv2.width = 512; cv2.height = 96; const c2 = cv2.getContext('2d'); c2.fillStyle = 'rgba(0,0,0,0)'; c2.clearRect(0, 0, 512, 96); c2.fillStyle = isI ? '#c8102e' : '#ffffff'; c2.font = `700 54px ${KN_FONT}`; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(isI ? 'ಇಂಟರ್‌ಸಿಟಿ' : 'ಬಿಎಂಟಿಸಿ', 256, 50);
    const t2 = new THREE.CanvasTexture(cv2); t2.colorSpace = THREE.SRGBColorSpace;
    for (const sx of [-1, 1]) { const lg = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.75), new THREE.MeshStandardMaterial({ map: t2, transparent: true })); lg.position.set(sx * 1.32, 1.65, 0); lg.rotation.y = sx * Math.PI / 2; g.add(lg); }
    for (const sx of [-1, 1]) { box(g, 0.3, 0.2, 0.05, VM.head, sx * 0.9, 0.9, sp.len / 2 + 0.01); box(g, 0.3, 0.2, 0.05, VM.tail, sx * 1.0, 1.0, -sp.len / 2 - 0.01); }
    for (const sx of [-1, 1]) for (const sz of [-0.33, 0.3]) wheels.push(wheel(g, 0.52, 0.32, sx * 1.15, 0.52, sz * sp.len));
    driver = personMesh(0x7c8a9a, 0x2a2a2a); driver.position.set(-0.75, 0.9, sp.len / 2 - 1.3); g.add(driver);
  } else if (type === 'bike' || type === 'cycle') {
    const isC = type === 'cycle'; const col = S(isC ? 0x2e86de : [0xc0392b, 0x111111, 0x1f4f9c, 0xe67e22][Math.floor(R() * 4)]);
    if (!isC) { box(g, 0.35, 0.4, 1.0, col, 0, 0.75, 0); box(g, 0.3, 0.15, 0.7, VM.seat, 0, 1.0, -0.2); box(g, 0.6, 0.06, 0.06, VM.chrome, 0, 1.15, 0.55); box(g, 0.15, 0.12, 0.05, VM.head, 0, 1.0, 0.75); }
    else { box(g, 0.06, 0.06, 1.0, col, 0, 0.75, 0); box(g, 0.06, 0.6, 0.06, col, 0, 0.75, -0.25); box(g, 0.2, 0.06, 0.3, VM.seat, 0, 1.05, -0.3); box(g, 0.5, 0.04, 0.04, VM.chrome, 0, 1.1, 0.45); box(g, 0.4, 0.2, 0.3, S(0xf2c230), 0, 0.9, 0.6); }
    wheels.push(wheel(g, isC ? 0.34 : 0.32, 0.1, 0, isC ? 0.34 : 0.32, 0.62), wheel(g, isC ? 0.34 : 0.32, 0.1, 0, isC ? 0.34 : 0.32, -0.62));
    driver = personMesh(0x34495e, 0x2c3e50, 0x8d5a3b, isC ? {} : { helmet: 0xffd200 }); driver.position.set(0, 0.35, -0.15); driver.userData.legL.rotation.x = -1.1; driver.userData.legR.rotation.x = -1.1; g.add(driver);
  } else if (type === 'tonga') {
    const wood = S(0x7a4b25, { roughness: 0.8, metalness: 0 }); const horse = S(0x5c3a21, { metalness: 0, roughness: 0.8 });
    box(g, 1.5, 0.15, 2.0, wood, 0, 1.2, -1.0); box(g, 1.5, 0.08, 1.8, S(0xa31c1c), 0, 2.4, -1.0);
    for (const sx of [-1, 1]) for (const sz of [-1.8, -0.2]) box(g, 0.06, 1.2, 0.06, wood, sx * 0.7, 1.8, sz);
    box(g, 1.2, 0.4, 0.8, VM.seat, 0, 1.45, -1.3);
    for (const sx of [-1, 1]) { const w = wheel(g, 0.75, 0.08, sx * 0.85, 0.75, -1.0); wheels.push(w); box(g, 0.05, 0.05, 2.4, wood, sx * 0.4, 1.15, 0.9); }
    const hb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 1.6), horse); hb.position.set(0, 1.45, 1.6); hb.castShadow = true; g.add(hb);
    const hn = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, 0.35), horse); hn.position.set(0, 2.0, 2.4); hn.rotation.x = 0.5; g.add(hn);
    const hh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.6), horse); hh.position.set(0, 2.35, 2.7); g.add(hh);
    const legs = []; for (const sx of [-1, 1]) for (const sz of [1.0, 2.2]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), horse); l.geometry.translate(0, -0.55, 0); l.position.set(sx * 0.2, 1.1, sz); g.add(l); legs.push(l); }
    g.userData.horseLegs = legs;
    driver = personMesh(0xffffff, 0xffffff); driver.position.set(0, 0.6, -0.3); driver.scale.setScalar(0.9); g.add(driver);
  }
  driver.visible = false;
  if (!sp.noPlate) {
    const pf = plate(plateNo, sp.commercial); const pb = plate(plateNo, sp.commercial);
    const fz = sp.len / 2 + 0.03, y = type === 'bike' ? 0.75 : type === 'auto' ? 0.55 : type.includes('bus') || type === 'intercity' ? 0.75 : 0.5;
    pf.position.set(0, y, fz); pb.position.set(0, y + (type === 'bike' ? 0.1 : 0), -fz - 0.02); pb.rotation.y = Math.PI;
    if (type !== 'bike') g.add(pf); g.add(pb);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { group: g, wheels, driver };
}

export class Vehicle {
  constructor(type, x, z, heading, city = 'blr', R = Math.random) {
    this.type = type; this.spec = SPECS[type];
    this.plate = this.spec.noPlate ? '' : makePlateNumber(city, R);
    const b = buildVehicleMesh(type, this.plate, R);
    this.mesh = b.group; this.wheels = b.wheels; this.driver = b.driver;
    this.x = x; this.z = z; this.heading = heading; this.speed = 0; this.steer = 0; this.y = heightAt(x, z); this.lean = 0; this.wheelRot = 0; this.occupied = false;
    this.sync();
  }
  sync() {
    const s = this.spec; const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
    const hf = heightAt(this.x + fx * s.len * 0.4, this.z + fz * s.len * 0.4), hb = heightAt(this.x - fx * s.len * 0.4, this.z - fz * s.len * 0.4);
    this.y = (hf + hb) / 2;
    this.mesh.position.set(this.x, this.y, this.z);
    this.mesh.rotation.set(0, 0, 0); this.mesh.rotateY(this.heading); this.mesh.rotateX(-Math.atan2(hf - hb, s.len * 0.8)); this.mesh.rotateZ(this.lean);
  }
  update(dt, inp, G) {
    const s = this.spec; const thr = inp ? inp.moveY : 0; const steerIn = inp ? -inp.moveX : 0; const hb = inp ? inp.brake : false;
    const max = s.max * (inp && inp.boost ? 1.15 : 1);
    if (thr > 0.05) this.speed += (this.speed < 0 ? s.acc * 2.2 : s.acc) * thr * dt;
    else if (thr < -0.05) this.speed += (this.speed > 0 ? -s.acc * 2.2 : -s.acc * 0.6) * -thr * dt;
    else this.speed -= Math.sign(this.speed) * Math.min(Math.abs(this.speed), (1.6 + Math.abs(this.speed) * 0.05) * dt);
    if (hb) this.speed -= Math.sign(this.speed) * Math.min(Math.abs(this.speed), 18 * dt);
    this.speed = Math.max(-max * 0.35, Math.min(max, this.speed));
    this.steer += (steerIn - this.steer) * Math.min(1, dt * 6);
    const sf = Math.min(1, Math.abs(this.speed) / 6) * (1 - Math.min(0.55, Math.abs(this.speed) / max * 0.55));
    this.heading += this.steer * s.turn * sf * Math.sign(this.speed) * dt * (hb ? 1.5 : 1);
    const nx = this.x + Math.sin(this.heading) * this.speed * dt, nz = this.z + Math.cos(this.heading) * this.speed * dt;
    // collision with two circles along body
    let px = nx, pz = nz, hit = false;
    const r = s.wid * 0.55; const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
    for (const o of [s.len * 0.32, -s.len * 0.32, 0]) { const c = collide(px + fx * o, pz + fz * o, r); if (c.hit) { hit = true; px += c.x - (px + fx * o); pz += c.z - (pz + fz * o); } }
    if (hit) { if (Math.abs(this.speed) > 7 && G) G.onCrash && G.onCrash(Math.abs(this.speed)); this.speed *= -0.25; }
    px = Math.max(WORLD.minX, Math.min(WORLD.maxX, px)); pz = Math.max(WORLD.minZ, Math.min(WORLD.maxZ, pz));
    this.x = px; this.z = pz;
    // visuals
    this.wheelRot += this.speed * dt / 0.35;
    this.wheels.forEach((w, i) => { w.rotation.x = this.wheelRot; if ((this.type === 'car' || this.type === 'suv') && i % 2 === 1) w.rotation.y = this.steer * 0.45; });
    if (this.type === 'auto') this.wheels[0].rotation.y = this.steer * 0.5;
    if (this.type === 'bike' || this.type === 'cycle') { this.wheels[0].rotation.y = this.steer * 0.35; const tl = -this.steer * Math.min(1, Math.abs(this.speed) / 12) * 0.35; this.lean += (tl - this.lean) * Math.min(1, dt * 5); if (this.type === 'cycle' && this.driver) { this.driver.userData.legL.rotation.x = -1.1 + Math.sin(this.wheelRot) * 0.5; this.driver.userData.legR.rotation.x = -1.1 - Math.sin(this.wheelRot) * 0.5; } }
    if (this.type === 'tonga') this.mesh.userData.horseLegs.forEach((l, i) => l.rotation.x = Math.sin(this.wheelRot * 0.8 + (i % 2) * Math.PI) * Math.min(0.6, Math.abs(this.speed) * 0.1));
    this.sync();
  }
}

// ---------- Parked vehicle spawning ----------
export function spawnParked(G) {
  const R = rng(4242); const list = [];
  const kindsFor = (d) => d.city === 'mys' ? ['auto', 'auto', 'car', 'bike', 'cycle', 'tonga', 'suv', 'bus'] : d.city === 'route' ? ['car', 'suv', 'bike', 'intercity', 'auto'] : d.type === 'tech' ? ['car', 'suv', 'bike', 'bus', 'auto'] : ['auto', 'auto', 'car', 'bike', 'suv', 'bus', 'cycle'];
  for (const d of DISTRICTS) {
    const lines = districtGridLines(d);
    const n = d.grid ? 7 : 4;
    for (let i = 0; i < n; i++) {
      let x, z, hd;
      if (lines.length) { const L = lines[Math.floor(R() * lines.length)]; const [a, b] = L.pts; const t = 0.15 + R() * 0.7; const dx = b[0] - a[0], dz = b[1] - a[1]; const len = Math.hypot(dx, dz); x = a[0] + dx * t + (-dz / len) * 3.6; z = a[1] + dz * t + (dx / len) * 3.6; hd = Math.atan2(dx, dz); }
      else { const ang = R() * Math.PI * 2; x = d.p[0] + Math.cos(ang) * d.r * 0.9; z = d.p[1] + Math.sin(ang) * d.r * 0.9; const nr = nearestRoad(x, z); if (!nr.seg) continue; const [a, b] = nr.seg; const dx = b[0] - a[0], dz = b[1] - a[1]; const len = Math.hypot(dx, dz); const vx = dx / len, vz = dz / len; const t = ((x - a[0]) * vx + (z - a[1]) * vz); x = a[0] + vx * t - vz * (nr.seg[2] / 2 - 2); z = a[1] + vz * t + vx * (nr.seg[2] / 2 - 2); hd = Math.atan2(dx, dz); }
      if (collide(x, z, 1.5).hit) continue;
      const kinds = kindsFor(d); const type = kinds[Math.floor(R() * kinds.length)];
      const v = new Vehicle(type, x, z, hd, d.city, R); G.scene.add(v.mesh); list.push(v);
    }
  }
  return list;
}
export function spawnNear(G, type, x, z, heading) {
  const v = new Vehicle(type, x, z, heading, x < -10200 ? 'mys' : 'blr'); G.scene.add(v.mesh); G.vehicles.push(v); return v;
}
