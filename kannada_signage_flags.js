// NAMMA BENGALURU 360 — Kannada signage, sign atlas, Karnataka flags & bunting
import * as THREE from 'three';

export const KN_FONT = '"Noto Sans Kannada","Nirmala UI","Tunga","Kannada Sangam MN","Kannada MN",sans-serif';

export async function loadKannadaFont() {
  try {
    const faces = [
      new FontFace('Noto Sans Kannada', 'url(assets/fonts/noto-sans-kannada-kannada-400-normal.woff2)', { weight: '400' }),
      new FontFace('Noto Sans Kannada', 'url(assets/fonts/noto-sans-kannada-kannada-700-normal.woff2)', { weight: '700' }),
    ];
    await Promise.all(faces.map(f => f.load().then(ff => document.fonts.add(ff))));
    await document.fonts.load('700 40px "Noto Sans Kannada"', 'ಕನ್ನಡ');
    return true;
  } catch (e) { console.warn('Kannada font fallback', e); return false; }
}

// Shop signs: Kannada first, English sub-label. Generic names only (no real brands).
export const SHOP_SIGNS = [
  ['ದರ್ಶಿನಿ ಹೋಟೆಲ್', 'Darshini Hotel', 'food'], ['ಫಿಲ್ಟರ್ ಕಾಫಿ', 'Filter Coffee', 'food'],
  ['ಬೇಕರಿ ಮತ್ತು ಸ್ವೀಟ್ಸ್', 'Bakery & Sweets', 'food'], ['ಬಿರಿಯಾನಿ ಮನೆ', 'Biryani House', 'food'],
  ['ಉಡುಪಿ ಉಪಾಹಾರ', 'Udupi Tiffin', 'food'], ['ತಟ್ಟೆ ಇಡ್ಲಿ', 'Thatte Idli', 'food'],
  ['ಮದ್ದೂರು ವಡೆ', 'Maddur Vada', 'food'], ['ಚಾಟ್ ಸೆಂಟರ್', 'Chaat Centre', 'food'],
  ['ಜ್ಯೂಸ್ ಸೆಂಟರ್', 'Juice Centre', 'food'], ['ಟೀ ಸ್ಟಾಲ್', 'Tea Stall', 'food'],
  ['ಎಳನೀರು', 'Tender Coconut', 'food'], ['ಕಾಂಡಿಮೆಂಟ್ಸ್', 'Condiments', 'shop'],
  ['ದಿನಸಿ ಅಂಗಡಿ', 'Grocery', 'shop'], ['ಸೂಪರ್ ಮಾರ್ಕೆಟ್', 'Supermarket', 'shop'],
  ['ಮೆಡಿಕಲ್ ಸ್ಟೋರ್', 'Medical Store', 'shop'], ['ಬಟ್ಟೆ ಅಂಗಡಿ', 'Clothing', 'shop'],
  ['ರೇಷ್ಮೆ ಸೀರೆಗಳು', 'Silk Sarees', 'shop'], ['ಮೊಬೈಲ್ ಅಂಗಡಿ', 'Mobile Shop', 'shop'],
  ['ಹೂವಿನ ಅಂಗಡಿ', 'Flower Shop', 'shop'], ['ಹಣ್ಣಿನ ಅಂಗಡಿ', 'Fruit Stall', 'shop'],
  ['ಚಿನ್ನದ ಮಳಿಗೆ', 'Jewellers', 'shop'], ['ಪುಸ್ತಕ ಮಳಿಗೆ', 'Book Store', 'shop'],
  ['ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್', 'Electronics', 'shop'], ['ಹಾರ್ಡ್‌ವೇರ್', 'Hardware', 'shop'],
  ['ಸ್ಟೇಷನರಿ', 'Stationery', 'shop'], ['ಸಲೂನ್', 'Salon', 'shop'],
  ['ಬ್ಯಾಂಕ್', 'Bank', 'civic'], ['ಆಸ್ಪತ್ರೆ', 'Hospital', 'civic'],
  ['ಕೆಫೆ', 'Cafe', 'pub'], ['ಪಬ್', 'Pub', 'pub'], ['ಬ್ರೂ ಪಬ್', 'Brew Pub', 'pub'],
  ['ಲೈವ್ ಮ್ಯೂಸಿಕ್', 'Live Music', 'pub'], ['ಮೈಸೂರು ಪಾಕ್', 'Mysore Pak', 'food'],
  ['ಮೈಸೂರು ಸಿಲ್ಕ್', 'Mysore Silk', 'shop'], ['ಶ್ರೀಗಂಧ', 'Sandalwood', 'shop'],
  ['ಮೈಸೂರು ಮಲ್ಲಿಗೆ', 'Mysuru Jasmine', 'shop'], ['ಅಗರಬತ್ತಿ', 'Incense', 'shop'],
  ['ಚನ್ನಪಟ್ಟಣ ಗೊಂಬೆಗಳು', 'Channapatna Toys', 'shop'], ['ಬೆಲ್ಲ ಮತ್ತು ಕಬ್ಬು', 'Jaggery & Cane', 'shop'],
  ['ಮಸಾಲೆ ದೋಸೆ', 'Masala Dosa', 'food'], ['ಮಾಲ್', 'Mall', 'shop'], ['ಟೆಕ್ ಪಾರ್ಕ್', 'Tech Park', 'tech'],
  ['ಮೆಟ್ರೋ ನಿಲ್ದಾಣ', 'Metro Station', 'civic'], ['ವಿಮಾನ ನಿಲ್ದಾಣ', 'Airport', 'civic'],
  ['ಪೆಟ್ರೋಲ್ ಬಂಕ್', 'Petrol Bunk', 'shop'], ['ಸೈಬರ್ ಕೆಫೆ', 'Cyber Cafe', 'shop'],
  ['ಹೋಳಿಗೆ ಮನೆ', 'Obbattu House', 'food'], ['ರಾಗಿ ಮುದ್ದೆ ಊಟ', 'Ragi Mudde Meals', 'food'],
];

const PALETTES = [
  ['#c8102e', '#ffd200', '#ffffff'], ['#0d5c2e', '#ffe08a', '#ffffff'], ['#13315c', '#ffffff', '#ffcf3f'],
  ['#ffd200', '#a30d1f', '#3a1a00'], ['#5b1a6b', '#ffd6f5', '#ffffff'], ['#f6f1e1', '#9b1c1c', '#333333'],
  ['#e25c12', '#ffffff', '#fff3c4'], ['#0a6e78', '#ffffff', '#c7fff6'], ['#1d1d1d', '#ffcc00', '#ffffff'],
];

export function drawSign(ctx, x, y, w, h, kn, en, pal, opt = {}) {
  const [bg, fg, sub] = pal;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, shade(bg, 18)); g.addColorStop(1, shade(bg, -18));
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = fg; ctx.lineWidth = Math.max(3, h * 0.05);
  ctx.strokeRect(x + h * 0.06, y + h * 0.06, w - h * 0.12, h - h * 0.12);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let fs = h * (en ? 0.5 : 0.62);
  ctx.font = `700 ${fs}px ${KN_FONT}`;
  while (ctx.measureText(kn).width > w * 0.88 && fs > 8) { fs *= 0.92; ctx.font = `700 ${fs}px ${KN_FONT}`; }
  ctx.fillText(kn, x + w / 2, y + h * (en ? 0.42 : 0.52));
  if (en) {
    ctx.fillStyle = sub; let s2 = h * 0.17;
    ctx.font = `600 ${s2}px "Segoe UI",Roboto,Arial,sans-serif`;
    while (ctx.measureText(en).width > w * 0.85 && s2 > 6) { s2 *= 0.92; ctx.font = `600 ${s2}px Arial,sans-serif`; }
    ctx.fillText(en.toUpperCase(), x + w / 2, y + h * 0.8);
  }
  if (opt.flagStripe) { ctx.fillStyle = '#ffd200'; ctx.fillRect(x, y, w, h * 0.06); ctx.fillStyle = '#d0021b'; ctx.fillRect(x, y + h * 0.94, w, h * 0.06); }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

// One shared atlas: 4 columns x 16 rows of 512x128 sign slots
export const ATLAS = { cols: 4, rows: 16, tex: null, mat: null, count: 0 };
export function createSignAtlas(renderer) {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 2048;
  const ctx = cv.getContext('2d');
  const n = ATLAS.cols * ATLAS.rows;
  for (let i = 0; i < n; i++) {
    const s = SHOP_SIGNS[i % SHOP_SIGNS.length];
    const pal = PALETTES[(i * 7 + Math.floor(i / SHOP_SIGNS.length) * 3) % PALETTES.length];
    const cx = (i % ATLAS.cols) * 512, cy = Math.floor(i / ATLAS.cols) * 128;
    drawSign(ctx, cx + 2, cy + 2, 508, 124, s[0], s[1], pal, { flagStripe: i % 5 === 0 });
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  ATLAS.tex = tex; ATLAS.count = n;
  ATLAS.mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.05, roughness: 0.6, side: THREE.DoubleSide });
  return ATLAS;
}
export function atlasUV(slot) {
  const c = slot % ATLAS.cols, r = Math.floor(slot / ATLAS.cols) % ATLAS.rows;
  const u0 = c / ATLAS.cols, u1 = (c + 1) / ATLAS.cols;
  const v1 = 1 - r / ATLAS.rows, v0 = 1 - (r + 1) / ATLAS.rows;
  return [u0, v0, u1, v1];
}
// Append a sign quad to arrays (for merged per-chunk sign meshes)
export function pushSignQuad(arr, cx, cy, cz, rotY, w, h, slot) {
  const [u0, v0, u1, v1] = atlasUV(slot);
  const c = Math.cos(rotY), s = Math.sin(rotY);
  const hw = w / 2, hh = h / 2;
  const P = (lx, ly) => [cx + lx * c, cy + ly, cz - lx * s];
  const a = P(-hw, -hh), b = P(hw, -hh), d = P(hw, hh), e = P(-hw, hh);
  const base = arr.pos.length / 3;
  arr.pos.push(...a, ...b, ...d, ...e);
  const nx = s, nz = c;
  for (let i = 0; i < 4; i++) arr.nrm.push(nx, 0, nz);
  arr.uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
  arr.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
export function buildMergedSigns(arr) {
  if (!arr.pos.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(arr.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(arr.nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(arr.uv, 2));
  g.setIndex(arr.idx);
  const m = new THREE.Mesh(g, ATLAS.mat); m.renderOrder = 1;
  return m;
}

// Individual big landmark sign (own texture)
const signCache = new Map();
export function makeSignMesh(kn, en, w, h, pal = PALETTES[0], opt = {}) {
  const key = kn + '|' + en + '|' + pal.join() + (opt.flagStripe ? 'f' : '');
  let mat = signCache.get(key);
  if (!mat) {
    const cv = document.createElement('canvas');
    const ratio = w / h; cv.width = 1024; cv.height = Math.max(64, Math.round(1024 / ratio));
    drawSign(cv.getContext('2d'), 0, 0, cv.width, cv.height, kn, en, pal, opt);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    mat = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.05, roughness: 0.55, side: THREE.DoubleSide });
    mat.userData.isSign = true;
    signCache.set(key, mat);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  return m;
}
export function allSignMaterials() { return [...signCache.values()]; }
export const SIGN_PALETTES = PALETTES;

// ---------- Karnataka flag (ಕನ್ನಡ ಬಾವುಟ): yellow over red, waving ----------
export const flagUniforms = { uTime: { value: 0 } };
let flagMat = null, poleMat = null, flagGeo = null;
function getFlagMat() {
  if (flagMat) return flagMat;
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 84;
  const c = cv.getContext('2d');
  c.fillStyle = '#ffd200'; c.fillRect(0, 0, 128, 42); c.fillStyle = '#d4101d'; c.fillRect(0, 42, 128, 42);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  flagMat = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8 });
  flagMat.onBeforeCompile = sh => {
    sh.uniforms.uTime = flagUniforms.uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float k = (position.x + 1.5) / 3.0;
      float ph = (modelMatrix[3].x + modelMatrix[3].z) * 0.1;
      transformed.z += sin(position.x * 2.2 - uTime * 5.0 + ph) * 0.22 * k + sin(position.y*3.0 + uTime*3.0)*0.05*k;
      transformed.y -= k * k * 0.12;`);
  };
  poleMat = new THREE.MeshStandardMaterial({ color: 0xdedede, metalness: 0.8, roughness: 0.3 });
  flagGeo = new THREE.PlaneGeometry(3, 2, 14, 6);
  flagGeo.translate(1.5, 0, 0);
  return flagMat;
}
export function createFlag(scale = 1, poleH = 9) {
  getFlagMat();
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * scale, 0.1 * scale, poleH * scale, 8), poleMat);
  pole.position.y = poleH * scale / 2; pole.castShadow = true; g.add(pole);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.16 * scale, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1, roughness: 0.25 }));
  knob.position.y = poleH * scale + 0.1; g.add(knob);
  const f = new THREE.Mesh(flagGeo, flagMat);
  f.scale.setScalar(scale); f.position.set(0.08 * scale, poleH * scale - 1.05 * scale, 0); f.castShadow = true;
  f.position.x = 0; f.position.z = 0;
  g.add(f);
  return g;
}

// Bunting strings of alternating yellow/red pennants between points
let buntMat = null;
export function createBunting(points, sag = 1.2, spacing = 0.9) {
  if (!buntMat) buntMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 });
  const pos = [], col = [];
  const yel = new THREE.Color(0xffd200), red = new THREE.Color(0xd4101d);
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const L = a.distanceTo(b), n = Math.max(2, Math.floor(L / spacing));
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 0.6) / n;
      const p0 = a.clone().lerp(b, t0); p0.y -= Math.sin(Math.PI * t0) * sag;
      const p1 = a.clone().lerp(b, t1); p1.y -= Math.sin(Math.PI * t1) * sag;
      const tip = p0.clone().lerp(p1, 0.5); tip.y -= 0.55;
      pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, tip.x, tip.y, tip.z);
      const c = k % 2 ? red : yel; for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, buntMat);
}

// Welcome arch: "ಬೆಂಗಳೂರಿಗೆ ಸ್ವಾಗತ" style gateway with flags
export function createArch(kn, en, width = 22) {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xd9c7a3, roughness: 0.85 });
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, 10, 1.6), stone); p.position.set(s * width / 2, 5, 0); p.castShadow = true; g.add(p);
    const fl = createFlag(0.8, 4); fl.position.set(s * width / 2, 10, 0); g.add(fl);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(width + 2, 2.6, 1.2), stone); beam.position.y = 9; g.add(beam);
  const sign = makeSignMesh(kn, en, width - 1, 2.2, ['#a30d1f', '#ffd200', '#ffffff'], { flagStripe: true });
  sign.position.set(0, 9, 0.65); g.add(sign);
  const back = sign.clone(); back.rotation.y = Math.PI; back.position.z = -0.65; g.add(back);
  return g;
}

export function updateFlags(t) { flagUniforms.uTime.value = t; }
