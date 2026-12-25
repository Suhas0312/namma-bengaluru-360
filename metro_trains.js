// NAMMA BENGALURU 360 — Namma Metro (Purple, Green, Airport Blue) + Bengaluru⇄Mysuru intercity rail
import * as THREE from 'three';
import { DIST, heightAt } from './bengaluru_corridor.js';
import { makeSignMesh } from './kannada_signage_flags.js';
import { ENTRANCES, POIS } from './landmarks_malls.js';

const STN_KN = { majestic: 'ನಾಡಪ್ರಭು ಕೆಂಪೇಗೌಡ (ಮೆಜೆಸ್ಟಿಕ್)', vidhana: 'ವಿಧಾನ ಸೌಧ', cubbon: 'ಕಬ್ಬನ್ ಪಾರ್ಕ್', mg: 'ಎಂ.ಜಿ. ರಸ್ತೆ', kia: 'ವಿಮಾನ ನಿಲ್ದಾಣ (KIA)', orr: 'ಮಾರತ್ತಹಳ್ಳಿ (ORR)', mysstation: 'ಮೈಸೂರು ಜಂಕ್ಷನ್', indiranagar: 'ಇಂದಿರಾನಗರ' };
const STN_EN = { majestic: 'Majestic (Kempegowda)', kia: 'Airport (KIA)', orr: 'Marathahalli ORR', mysstation: 'Mysuru Junction', mg: 'MG Road', indiranagar: 'Indiranagar' };

export const LINES = [
  { id: 'purple', kn: 'ನೇರಳೆ ಮಾರ್ಗ', en: 'Purple Line', hi: 'बैंगनी लाइन', color: 0x8e44ad, css: '#8e44ad', y: 11, stations: ['kengeri', 'vijayanagar', 'majestic', 'vidhana', 'cubbon', 'mg', 'indiranagar', 'krpuram', 'whitefield'] },
  { id: 'green', kn: 'ಹಸಿರು ಮಾರ್ಗ', en: 'Green Line', hi: 'हरी लाइन', color: 0x27ae60, css: '#27ae60', y: 13, stations: ['rajajinagar', 'malleswaram', 'majestic', 'lalbagh', 'jayanagar'] },
  { id: 'blue', kn: 'ನೀಲಿ ಮಾರ್ಗ (ವಿಮಾನ ನಿಲ್ದಾಣ)', en: 'Blue Line (Airport)', hi: 'ब्लू लाइन (एयरपोर्ट)', color: 0x2e86de, css: '#2e86de', y: 12, stations: ['koramangala', 'orr', 'krpuram', 'hebbal', 'yelahanka', 'kia'] },
  { id: 'rail', kn: 'ಬೆಂಗಳೂರು–ಮೈಸೂರು ರೈಲು', en: 'Bengaluru–Mysuru Rail', hi: 'बेंगलुरु–मैसूरु रेल', color: 0x1f4f9c, css: '#c0392b', y: 7, rail: true, stations: ['majestic', 'kengeri', 'bidadi', 'ramanagara', 'channapatna', 'maddur', 'mandya', 'srirangapatna', 'mysstation'] },
];
const OFFSET = { // station position tweaks (off road intersections)
  purple: { kengeri: [30, -40], vijayanagar: [30, 30], majestic: [40, -40], vidhana: [0, -35], cubbon: [0, -20], mg: [0, -48], indiranagar: [0, -48], krpuram: [40, 0], whitefield: [-60, 70] },
  green: { majestic: [-40, 40], rajajinagar: [48, 30], malleswaram: [48, 40], lalbagh: [-80, -100], jayanagar: [48, -40] },
  blue: { koramangala: [48, -48], orr: [65, 30], krpuram: [-40, 40], hebbal: [60, -60], yelahanka: [50, 50], kia: [-300, 330] },
  rail: { majestic: [0, -330], kengeri: [-60, 60], bidadi: [40, 70], ramanagara: [40, 60], channapatna: [40, 60], maddur: [30, 60], mandya: [50, 60], srirangapatna: [80, 60], mysstation: [-60, -80] },
};

export const metro = { lines: [], trains: [], ride: null, stations: {} };
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();

function trainModel(line, cars = 3) {
  const g = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: line.rail ? 0x1f4f9c : 0xdfe3e6, metalness: 0.5, roughness: 0.35 });
  const stripe = new THREE.MeshStandardMaterial({ color: line.rail ? 0xf2c230 : line.color, roughness: 0.4 });
  const win = new THREE.MeshStandardMaterial({ color: 0x1a2430, emissive: 0xfff1c9, emissiveIntensity: 0, roughness: 0.1, metalness: 0.4 });
  g.userData.win = win;
  const L = line.rail ? 22 : 20;
  for (let i = 0; i < cars; i++) {
    const z = (i - (cars - 1) / 2) * (L + 0.8);
    const b = new THREE.Mesh(new THREE.BoxGeometry(3.1, 3.4, L), body); b.position.set(0, 2.3, z); b.castShadow = true; g.add(b);
    const s = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.45, L), stripe); s.position.set(0, 1.25, z); g.add(s);
    const w = new THREE.Mesh(new THREE.BoxGeometry(3.16, 1.0, L * 0.86), win); w.position.set(0, 2.8, z); g.add(w);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, L * 0.9), body); roof.position.set(0, 4.1, z); g.add(roof);
  }
  const nose = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.0, 1.2), stripe); nose.position.set(0, 2.2, (cars / 2) * (L + 0.8) - 0.2); g.add(nose);
  const hl = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 2.5), toneMapped: false })); hl.position.set(0, 1.6, (cars / 2) * (L + 0.8) + 0.45); g.add(hl);
  g.userData.length = cars * (L + 0.8);
  return g;
}

export function buildMetro(scene) {
  const concrete = new THREE.MeshStandardMaterial({ color: 0xb7b3ab, roughness: 0.9 });
  const pillarGeo = new THREE.CylinderGeometry(0.9, 1.1, 1, 10); pillarGeo.translate(0, 0.5, 0);
  for (const line of LINES) {
    const pts = line.stations.map(id => { const o = (OFFSET[line.id] || {})[id] || [0, 0]; const p = DIST[id].p; return new THREE.Vector3(p[0] + o[0], 0, p[1] + o[1]); });
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    const len = curve.getLength();
    const N = Math.ceil(len / 12);
    const samples = curve.getSpacedPoints(N);
    const yAt = (p) => Math.max(line.y, heightAt(p.x, p.z) + line.y * 0.8);
    // deck
    const deckPos = [], deckIdx = [];
    const railPos = [], railIdx = [];
    const W = line.rail ? 7 : 8.5;
    const quad = (arr, idx, a, b, c, d) => { const base = arr.length / 3; arr.push(...a, ...b, ...c, ...d); idx.push(base, base + 1, base + 2, base, base + 2, base + 3); };
    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i], b = samples[i + 1]; const dx = b.x - a.x, dz = b.z - a.z; const l = Math.hypot(dx, dz) || 1; const nx = -dz / l, nz = dx / l;
      const ya = yAt(a), yb = yAt(b);
      quad(deckPos, deckIdx, [a.x + nx * W / 2, ya, a.z + nz * W / 2], [b.x + nx * W / 2, yb, b.z + nz * W / 2], [b.x - nx * W / 2, yb, b.z - nz * W / 2], [a.x - nx * W / 2, ya, a.z - nz * W / 2]);
      quad(deckPos, deckIdx, [a.x + nx * W / 2, ya - 1.6, a.z + nz * W / 2], [b.x + nx * W / 2, yb - 1.6, b.z + nz * W / 2], [b.x + nx * W / 2, yb + 0.9, b.z + nz * W / 2], [a.x + nx * W / 2, ya + 0.9, a.z + nz * W / 2]);
      quad(deckPos, deckIdx, [a.x - nx * W / 2, ya + 0.9, a.z - nz * W / 2], [b.x - nx * W / 2, yb + 0.9, b.z - nz * W / 2], [b.x - nx * W / 2, yb - 1.6, b.z - nz * W / 2], [a.x - nx * W / 2, ya - 1.6, a.z - nz * W / 2]);
      quad(deckPos, deckIdx, [a.x - nx * W / 2, ya - 1.6, a.z - nz * W / 2], [b.x - nx * W / 2, yb - 1.6, b.z - nz * W / 2], [b.x + nx * W / 2, yb - 1.6, b.z + nz * W / 2], [a.x + nx * W / 2, ya - 1.6, a.z + nz * W / 2]);
      for (const off of [-0.75, 0.75]) quad(railPos, railIdx, [a.x + nx * (off - 0.06), ya + 0.12, a.z + nz * (off - 0.06)], [a.x + nx * (off + 0.06), ya + 0.12, a.z + nz * (off + 0.06)], [b.x + nx * (off + 0.06), yb + 0.12, b.z + nz * (off + 0.06)], [b.x + nx * (off - 0.06), yb + 0.12, b.z + nz * (off - 0.06)]);
    }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(deckPos, 3)); dg.setIndex(deckIdx); dg.computeVertexNormals();
    const deck = new THREE.Mesh(dg, concrete); deck.castShadow = true; deck.receiveShadow = true; scene.add(deck);
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(railPos, 3)); rg.setIndex(railIdx); rg.computeVertexNormals();
    scene.add(new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.9, roughness: 0.3 })));
    // line colour stripe along deck edge
    // pillars
    const pil = []; const PN = Math.floor(len / 36);
    for (let i = 0; i <= PN; i++) { curve.getPointAt(i / PN, tmp); pil.push([tmp.x, tmp.z, yAt(tmp) - 1.6]); }
    const pm = new THREE.InstancedMesh(pillarGeo, concrete, pil.length); const M4 = new THREE.Matrix4();
    pil.forEach((p, i) => { M4.makeScale(1, p[2] - heightAt(p[0], p[1]) + 0.5, 1).setPosition(p[0], heightAt(p[0], p[1]) - 0.5, p[1]); pm.setMatrixAt(i, M4); });
    pm.castShadow = true; scene.add(pm);
    // stations
    const L = { ...line, curve, len, yAt, stationU: [] };
    line.stations.forEach((id, si) => {
      // find u
      let best = 0, bd = 1e9; const target = pts[si];
      for (let k = 0; k <= 4000; k++) { curve.getPointAt(k / 4000, tmp); const d = tmp.distanceToSquared(target); if (d < bd) { bd = d; best = k / 4000; } }
      L.stationU.push(best);
      curve.getPointAt(best, tmp); curve.getTangentAt(best, tmp2);
      const y = yAt(tmp); const rot = Math.atan2(tmp2.x, tmp2.z);
      const g = new THREE.Group(); g.position.set(tmp.x, y, tmp.z); g.rotation.y = rot;
      const plat = new THREE.MeshStandardMaterial({ color: 0xd9d4ca, roughness: 0.8 });
      for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 80), plat); p.position.set(s * (W / 2 + 2), 0, 0); p.receiveShadow = true; g.add(p); }
      const roof = new THREE.Mesh(new THREE.BoxGeometry(W + 12, 0.6, 84), new THREE.MeshStandardMaterial({ color: line.color, roughness: 0.5 })); roof.position.y = 7; roof.castShadow = true; g.add(roof);
      for (let k = -3; k <= 3; k++) for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.5, 0.4), concrete); c.position.set(s * (W / 2 + 3.6), 3.5, k * 12); g.add(c); }
      const kn = STN_KN[id] || DIST[id].kn.split(' (')[0], en = STN_EN[id] || DIST[id].en;
      const signTxt = line.rail ? 'ರೈಲು ನಿಲ್ದಾಣ: ' + kn : 'ಮೆಟ್ರೋ ನಿಲ್ದಾಣ: ' + kn;
      const sg = makeSignMesh(signTxt, (line.rail ? 'Railway Stn — ' : 'Namma Metro — ') + en, 24, 3, [line.css, '#ffffff', '#ffffff'], { flagStripe: true });
      sg.position.set(W / 2 + 6.2, 4.5, 0); sg.rotation.y = Math.PI / 2; g.add(sg);
      const sg2 = sg.clone(); sg2.position.x = -(W / 2 + 6.2); sg2.rotation.y = -Math.PI / 2; g.add(sg2);
      // stair/lift tower down to ground on the +x side
      const tw = new THREE.Mesh(new THREE.BoxGeometry(6, y, 10), concrete); tw.position.set(W / 2 + 11, -y / 2 + 0.5, 0); tw.castShadow = true; g.add(tw);
      const ts = makeSignMesh(line.rail ? 'ರೈಲು' : 'ಮೆಟ್ರೋ', line.rail ? 'RAIL' : 'METRO', 5, 1.4, [line.css, '#ffffff', '#ffffff']); ts.position.set(W / 2 + 14.05, 3 - y + 0.5, 0); ts.rotation.y = Math.PI / 2; g.add(ts);
      scene.add(g);
      const gx = tmp.x + Math.cos(rot) * (W / 2 + 18), gz = tmp.z - Math.sin(rot) * (W / 2 + 18);
      const e = { kind: 'metro', id: line.id + ':' + id, kn: (line.rail ? 'ರೈಲು: ' : 'ಮೆಟ್ರೋ: ') + kn, en: (line.rail ? 'Rail: ' : 'Metro: ') + en, x: gx, z: gz, y: heightAt(gx, gz), station: id, line: line.id };
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.14, 8, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(line.color).multiplyScalar(2), toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.position.set(gx, e.y + 0.15, gz); scene.add(ring);
      e.dia = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), ring.material); e.dia.position.set(gx, e.y + 3, gz); e.dia.userData.dyn = true; scene.add(e.dia);
      ENTRANCES.push(e);
      metro.stations[id] = metro.stations[id] || { id, kn, en, lines: [], ground: {} };
      metro.stations[id].lines.push(line.id); metro.stations[id].ground[line.id] = [gx, gz];
      POIS.push({ kn: e.kn, en: e.en, x: tmp.x, z: tmp.z, icon: line.rail ? 'train' : 'metro', color: line.css });
    });
    metro.lines.push(L);
    // ambient trains
    for (let k = 0; k < (line.rail ? 2 : 3); k++) {
      const tm = trainModel(line, line.rail ? 6 : 3); tm.userData.dyn = true; scene.add(tm);
      metro.trains.push({ line: L, mesh: tm, u: (k + 0.3) / 3, dir: k % 2 ? 1 : -1, wait: 0, speed: line.rail ? 32 : 22 });
    }
  }
}

function placeOnCurve(L, mesh, u, dir) {
  u = Math.max(0, Math.min(1, u));
  L.curve.getPointAt(u, tmp); L.curve.getTangentAt(u, tmp2);
  mesh.position.set(tmp.x, L.yAt(tmp) + 0.15, tmp.z);
  mesh.rotation.set(0, Math.atan2(tmp2.x * dir, tmp2.z * dir), 0);
}

export function updateMetro(G, dt) {
  const night = G.atmo ? G.atmo.night : 0;
  for (const t of metro.trains) {
    t.mesh.userData.win.emissiveIntensity = 0.15 + night * 1.6;
    const L = t.line;
    if (t.wait > 0) { t.wait -= dt; placeOnCurve(L, t.mesh, t.u, t.dir); continue; }
    const du = t.speed * dt / L.len * t.dir; const nu = t.u + du;
    // station stop detection
    for (const su of L.stationU) if ((t.u - su) * (nu - su) < 0) { t.u = su; t.wait = 7; break; }
    if (t.wait <= 0) t.u = nu;
    if (t.u >= 1) { t.u = 1; t.dir = -1; t.wait = 10; } if (t.u <= 0) { t.u = 0; t.dir = 1; t.wait = 10; }
    placeOnCurve(L, t.mesh, t.u, t.dir);
    t.mesh.visible = G.player ? t.mesh.position.distanceToSquared(G.player.pos) < 1500 * 1500 : true;
  }
  if (metro.ride) updateRide(G, dt);
}

// ---------- route planning (BFS on station graph) ----------
export function planRoute(from, to) {
  if (from === to) return null;
  return planOn(from, to, false) || planOn(from, to, true);
}
function planOn(from, to, allowRail) {
  const adj = {};
  for (const L of LINES) if (allowRail || !L.rail) for (let i = 0; i < L.stations.length - 1; i++) {
    const a = L.stations[i], b = L.stations[i + 1];
    (adj[a] = adj[a] || []).push([b, L.id, i, i + 1]); (adj[b] = adj[b] || []).push([a, L.id, i + 1, i]);
  }
  const prev = { [from]: null }; const q = [from];
  while (q.length) { const c = q.shift(); if (c === to) break; for (const [n, lid, ia, ib] of adj[c] || []) if (!(n in prev)) { prev[n] = [c, lid, ia, ib]; q.push(n); } }
  if (!(to in prev)) return null;
  const edges = []; let c = to; while (prev[c]) { edges.unshift({ from: prev[c][0], to: c, line: prev[c][1], ia: prev[c][2], ib: prev[c][3] }); c = prev[c][0]; }
  const legs = [];
  for (const e of edges) { const last = legs[legs.length - 1]; if (last && last.line === e.line && Math.sign(e.ib - e.ia) === last.dir) { last.toIdx = e.ib; last.to = e.to; last.stops++; } else legs.push({ line: e.line, fromIdx: e.ia, toIdx: e.ib, from: e.from, to: e.to, dir: Math.sign(e.ib - e.ia), stops: 1 }); }
  const stops = edges.length; const hasRail = legs.some(l => l.line === 'rail');
  const fare = hasRail ? 120 + legs.filter(l => l.line !== 'rail').reduce((s, l) => s + 10 + l.stops * 4, 0) : Math.min(60, 10 + stops * 5);
  return { legs, stops, fare, from, to };
}

export function startRide(G, route, onDone) {
  const legs = route.legs.map(l => { const L = metro.lines.find(x => x.id === l.line); return { ...l, L, u0: L.stationU[l.fromIdx], u1: L.stationU[l.toIdx] }; });
  const mesh = trainModel(LINES.find(l => l.id === legs[0].line), legs[0].line === 'rail' ? 6 : 3);
  G.scene.add(mesh);
  metro.ride = { legs, li: 0, u: legs[0].u0, wait: 1.5, mesh, onDone, route, announced: -1, t: 0 };
}
export function skipRide(G) { const r = metro.ride; if (!r) return; r.li = r.legs.length - 1; r.u = r.legs[r.li].u1; r.wait = 0.1; r.finish = true; }

function updateRide(G, dt) {
  const r = metro.ride; const leg = r.legs[r.li]; const L = leg.L;
  r.t += dt;
  const dir = Math.sign(leg.u1 - leg.u0) || 1;
  if (r.wait > 0) { r.wait -= dt; }
  else {
    const speed = (L.rail ? 70 : 38) * (G.settings.rideSpeed || 1);
    const nu = r.u + speed * dt / L.len * dir;
    // intermediate stations
    for (const su of L.stationU) if ((r.u - su) * (nu - su) < 0 && Math.abs(su - leg.u1) > 1e-6) { r.u = su; r.wait = 1.2; G.audio && G.audio.chime(); const sid = L.stations[L.stationU.indexOf(su)]; G.ui && G.ui.toast('🚉 ' + (metro.stations[sid].kn) + ' · ' + metro.stations[sid].en); break; }
    if (r.wait <= 0) r.u = nu;
    if ((r.u - leg.u1) * dir >= 0) {
      r.u = leg.u1;
      if (r.li < r.legs.length - 1) { r.li++; r.u = r.legs[r.li].u0; r.wait = 2; G.audio && G.audio.chime(); const nl = r.legs[r.li]; G.ui && G.ui.toast('🔁 ' + (G.lang === 'kn' ? 'ಬದಲಾಯಿಸಿ: ' : 'Change to: ') + LINES.find(l => l.id === nl.line)[G.lang === 'kn' ? 'kn' : 'en']); G.scene.remove(r.mesh); r.mesh = trainModel(LINES.find(l => l.id === nl.line), nl.line === 'rail' ? 6 : 3); G.scene.add(r.mesh); }
      else { finishRide(G); return; }
    }
  }
  const cur = r.legs[r.li];
  placeOnCurve(cur.L, r.mesh, r.u, Math.sign(cur.u1 - cur.u0) || 1);
  r.mesh.userData.win.emissiveIntensity = 0.2 + (G.atmo ? G.atmo.night : 0) * 1.6;
  // announcement of next stop
  const nextName = metro.stations[cur.to];
  if (r.announced !== r.li) { r.announced = r.li; G.ui && G.ui.rideInfo(nextName, cur); }
  // cinematic camera: side-chase
  const m = r.mesh; const fwd = new THREE.Vector3(Math.sin(m.rotation.y), 0, Math.cos(m.rotation.y));
  const side = new THREE.Vector3(fwd.z, 0, -fwd.x);
  const camT = m.position.clone().addScaledVector(fwd, -28).addScaledVector(side, 14 + Math.sin(r.t * 0.2) * 6); camT.y += 9;
  G.camera.position.lerp(camT, Math.min(1, dt * 3)); G.camera.lookAt(m.position.x + fwd.x * 10, m.position.y + 2, m.position.z + fwd.z * 10);
  G.player.pos.copy(m.position);
}
function finishRide(G) {
  const r = metro.ride; G.scene.remove(r.mesh);
  const last = r.legs[r.legs.length - 1];
  const g = metro.stations[last.to].ground[last.line];
  metro.ride = null;
  r.onDone && r.onDone(g, r.route);
}
