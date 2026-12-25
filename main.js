// NAMMA BENGALURU 360 — main engine: renderer, atmosphere (real-time clock & weather), player, camera, game loop
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { DISTRICTS, DIST, CITIES, LAKES, WORLD, heightAt, collide, prepareRoads, generateWorld, buildStatic, updateChunks, rebuildAllChunks, streaming, bldUniforms, lampMats, poolMat, roadMats, nearestRoad, districtAt, cityAt } from './bengaluru_corridor.js';
import { loadKannadaFont, createSignAtlas, ATLAS, allSignMaterials, updateFlags } from './kannada_signage_flags.js';
import { buildLandmarks, updateLandmarks, ENTRANCES, NIGHT_LIGHTS } from './landmarks_malls.js';
import { buildMetro, updateMetro, startRide, skipRide, metro } from './metro_trains.js';
import { spawnParked, spawnNear, personMesh, animatePerson } from './vehicles_plates.js';
import { initTraffic, updateTraffic, nearestPed } from './npcs_traffic.js';
import { enterInterior, exitInterior, interiorCollide, nearestInteriorPoint, updateInterior, updateMissions, missionEvent, currentTarget, interior, MENUS } from './interiors_missions.js';
import { UI, tr } from './ui_wellness.js';
import { AudioEngine } from './audio.js';
import { Input } from './controls.js';

const $ = id => document.getElementById(id);
const G = window.NB360 = {
  scene: null, camera: null, renderer: null, lang: 'kn', paused: true, started: false, inside: false, driving: null, riding: false,
  vehicles: [], flags: {}, settings: null, save: null, camYaw: Math.PI, camPitch: 0.25, camDist: 7, playerYawWorld: Math.PI, view: 0,
};
const DEFAULT_SETTINGS = { lang: 'kn', city: 'blr', quality: 'auto', timeMode: 'live', customHour: 17.8, timeSpeed: 1, weather: 'auto', control: 'auto', sens: 1, invertY: false, music: 'carnatic', musicVol: 0.5, sfxVol: 0.8, rideSpeed: 1, showFps: false };
const DEFAULT_SAVE = () => ({ money: 2000, energy: 80, discovered: [], missions: [], inventory: [], started: false });
function load(key, def) { try { const v = JSON.parse(localStorage.getItem(key)); return v ? { ...def, ...v } : { ...def }; } catch (e) { return { ...def }; } }
G.settings = load('nb360_settings', DEFAULT_SETTINGS); G.lang = G.settings.lang;
G.save = load('nb360_save', DEFAULT_SAVE());
G.saveSettings = () => { try { localStorage.setItem('nb360_settings', JSON.stringify(G.settings)); } catch (e) { } };
G.saveGame = () => { try { const P = G.player && G.player.pos; localStorage.setItem('nb360_save', JSON.stringify({ ...G.save, pos: P && !G.inside && !G.riding ? [P.x, P.z] : G.save.pos })); } catch (e) { } };

const progress = (p, msg) => { $('bootBar').style.width = (p * 100).toFixed(0) + '%'; $('bootMsg').textContent = msg; return new Promise(r => setTimeout(r, 16)); };

// ---------------- quality ----------------
const isMobile = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
const QUALITY = {
  low: { pr: 0.75, shadow: 0, bloom: false, chunkR: 2, far: 1100, traffic: 10, trafficRadius: 280, q: 1 },
  medium: { pr: 1, shadow: 1024, bloom: true, chunkR: 2, far: 1600, traffic: 16, trafficRadius: 380, q: 2 },
  high: { pr: 1.5, shadow: 2048, bloom: true, chunkR: 3, far: 2200, traffic: 24, trafficRadius: 480, q: 3 },
  ultra: { pr: 2, shadow: 4096, bloom: true, chunkR: 4, far: 3000, traffic: 32, trafficRadius: 600, q: 4 },
};
function resolveQuality() { const q = G.settings.quality; if (q !== 'auto') return q; return G.autoQ || (isMobile ? 'low' : 'high'); }

// ---------------- boot ----------------
async function boot() {
  G.ui = new UI(G); G.audio = new AudioEngine(); G.input = new Input();
  await progress(0.05, '…');
  const canvas = $('c');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance', stencil: false }); }
  catch (e) { $('bootMsg').textContent = 'WebGL is not available on this device/browser. Please enable hardware acceleration.'; throw e; }
  G.renderer = renderer;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = G.scene = new THREE.Scene();
  const camera = G.camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.2, 12000);
  G.ui.init(); G.input.attach(canvas);
  G.input.onPad = id => G.ui.toast('🎮 ' + id.slice(0, 40));
  await progress(0.1, tr(G, 'loading') + ' — ಕನ್ನಡ ಅಕ್ಷರಗಳು');
  await loadKannadaFont();
  createSignAtlas(renderer);
  await progress(0.2, tr(G, 'loading') + ' — ರಸ್ತೆಗಳು / roads');
  prepareRoads();
  await progress(0.3, tr(G, 'loading') + ' — ಹೆಗ್ಗುರುತುಗಳು / landmarks');
  buildLandmarks(scene, G);
  await progress(0.45, tr(G, 'loading') + ' — ಕಟ್ಟಡಗಳು / buildings');
  generateWorld();
  buildStatic(scene);
  await progress(0.6, tr(G, 'loading') + ' — ನಮ್ಮ ಮೆಟ್ರೋ');
  buildMetro(scene);
  await progress(0.7, tr(G, 'loading') + ' — ವಾಹನಗಳು / vehicles');
  freezeStatic(scene);
  G.vehicles = spawnParked(G);
  setupAtmosphere();
  setupPlayer();
  await progress(0.85, tr(G, 'loading') + ' — ಆಕಾಶ / sky');
  G.applySettings();
  const sp = CITIES[G.settings.city].spawn; G.player.pos.set(sp[0], 0, sp[1]);
  updateChunks(scene, sp[0], sp[1], G.quality.q, true);
  await progress(1, '✓');
  $('boot').hidden = true; $('title').hidden = false;
  G.titleMode = true;
  addEventListener('resize', onResize); onResize();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|claudeusercontent/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {});
  $('playBtn').onclick = startGame; $('titleSettings').onclick = () => { G.audio.init(); G.ui.openSettings(); };
  $('settingsClose').onclick = () => { $('settings').hidden = true; G.paused = !G.started || G.ui.anyPanel(); };
  $('pResume').onclick = () => G.ui.togglePause(false); $('pSettings').onclick = () => { $('pauseMenu').hidden = true; G.ui.openSettings(); };
  $('pMap').onclick = () => G.ui.toggleMap(true); $('pMissions').onclick = () => G.ui.toggleMissions(true); $('pFull').onclick = () => G.ui.fullscreen();
  $('pQuit').onclick = () => { G.saveGame(); $('pauseMenu').hidden = true; $('hud').hidden = true; $('title').hidden = false; G.started = false; G.paused = true; G.titleMode = true; G.input.showTouch(false); G.audio.setMood('title'); G.ui.buildTitle(); };
  requestAnimationFrame(loop);
}

function startGame() {
  G.audio.init(); G.audio.setVolumes(G.settings.musicVol, G.settings.sfxVol); G.audio.setStyle(G.settings.music);
  $('title').hidden = true; $('hud').hidden = false; G.titleMode = false;
  const city = G.settings.city; const sp = CITIES[city].spawn;
  if (G.driving) leaveVehicle(true);
  if (G.inside) exitInterior(G);
  if (G.save.started && G.save.pos && cityAt(G.save.pos[0], G.save.pos[1]) === city) G.player.pos.set(G.save.pos[0], 0, G.save.pos[1]);
  else { G.player.pos.set(sp[0], 0, sp[1]); }
  G.player.yaw = sp[2]; G.camYaw = sp[2];
  G.player.pos.y = heightAt(G.player.pos.x, G.player.pos.z);
  if (!G.started) {
    // starter vehicles right next to you
    const x = G.player.pos.x, z = G.player.pos.z; const nr = nearestRoad(x, z);
    const types = city === 'mys' ? ['auto', 'tonga', 'cycle'] : ['auto', 'bike', 'car'];
    types.forEach((t, i) => { const v = spawnNear(G, t, x + 6 + i * 4, z + 4, sp[2] + Math.PI / 2); if (collide(v.x, v.z, 1.5).hit) { v.x = x - 6 - i * 4; v.sync(); } });
  }
  G.save.started = true; G.saveGame();
  G.started = true; G.paused = false; G.input.allowLock = true; G.applySettings();
  updateChunks(G.scene, G.player.pos.x, G.player.pos.z, G.quality.q, true);
  G.ui.toast((G.lang === 'kn' ? '🙏 ನಮಸ್ಕಾರ! ಸ್ವಾಗತ — ' : '🙏 Namaskara! Welcome to ') + CITIES[city][G.lang === 'kn' ? 'kn' : 'en'] + ' 360', 4500);
  setTimeout(() => G.ui.toast(G.lang === 'kn' ? 'J = ಕಾರ್ಯಗಳು · M = ನಕ್ಷೆ · E = ಆಟೋ ಹತ್ತಿ' : 'J = missions · M = map · E = hop into the auto next to you', 5000), 1800);
}

G.applySettings = () => {
  const s = G.settings; G.lang = s.lang;
  const qn = resolveQuality(); const Q = QUALITY[qn]; G.qualityName = qn; const prevQ = G.quality; G.quality = Q;
  const r = G.renderer;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, Q.pr) * (qn === 'ultra' ? 1 : 1));
  r.shadowMap.enabled = Q.shadow > 0;
  if (G.sun) { G.sun.castShadow = Q.shadow > 0; if (Q.shadow && G.sun.shadow.mapSize.x !== Q.shadow) { G.sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (G.sun.shadow.map) { G.sun.shadow.map.dispose(); G.sun.shadow.map = null; } } }
  G.camera.far = Math.max(Q.far * 3, 5000); G.camera.updateProjectionMatrix();
  streaming.radius = Q.chunkR;
  if (prevQ && prevQ !== Q) { rebuildAllChunks(G.scene, Q.q); updateChunks(G.scene, G.player.pos.x, G.player.pos.z, Q.q, true); initTraffic(G, Q.traffic); }
  else if (!prevQ) initTraffic(G, Q.traffic);
  setupComposer();
  G.input.scheme = s.control; G.input.sens = s.sens; G.input.invertY = s.invertY;
  const sch = G.input.resolved(); G.input.showTouch(G.started && (sch === 'touch' || sch === 'tilt' || (sch === 'auto' && G.input.isTouch) || (G.input.isTouch && sch !== 'kbm' && sch !== 'gamepad')), sch === 'tilt');
  G.audio.setVolumes(s.musicVol, s.sfxVol); G.audio.setStyle(s.music);
  $('fps').hidden = !s.showFps;
  if (s.timeMode === 'custom' && G.atmo) G.atmo.hour = s.customHour;
  G.snapWeather = true;
  onResize();
};

function onResize() {
  const r = G.renderer; if (!r) return; r.setSize(innerWidth, innerHeight); G.camera.aspect = innerWidth / innerHeight; G.camera.updateProjectionMatrix();
  if (G.composer) { G.composer.setSize(innerWidth, innerHeight); G.composer.setPixelRatio(r.getPixelRatio()); }
  const mm = $('minimap'); const sz = Math.round(Math.min(200, Math.max(120, innerWidth * 0.16))); mm.width = mm.height = sz * Math.min(2, devicePixelRatio || 1); mm.style.width = mm.style.height = sz + 'px';
}
function setupComposer() {
  const Q = G.quality;
  if (!Q.bloom) { G.composer = null; return; }
  if (G.composer) return;
  const c = new EffectComposer(G.renderer);
  c.addPass(new RenderPass(G.scene, G.camera));
  G.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.45, 0.55, 0.88);
  c.addPass(G.bloom); c.addPass(new OutputPass());
  G.composer = c; c.setPixelRatio(G.renderer.getPixelRatio()); c.setSize(innerWidth, innerHeight);
}

// ---------------- atmosphere: real-time sun, sky, fog, weather ----------------
function setupAtmosphere() {
  const scene = G.scene;
  const sky = new Sky(); sky.scale.setScalar(9000); scene.add(sky); G.sky = sky;
  const u = sky.material.uniforms; u.turbidity.value = 6; u.rayleigh.value = 1.6; u.mieCoefficient.value = 0.006; u.mieDirectionalG.value = 0.82;
  const sun = G.sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -140; sc.right = 140; sc.top = 140; sc.bottom = -140; sc.near = 10; sc.far = 900; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6;
  scene.add(sun); scene.add(sun.target);
  G.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x5b4a32, 1.0); scene.add(G.hemi);
  scene.fog = new THREE.FogExp2(0xc9d8e6, 0.0011);
  // stars
  const sp = []; for (let i = 0; i < 2500; i++) { const a = Math.random() * Math.PI * 2, b = Math.acos(Math.random() * 0.95); sp.push(Math.sin(b) * Math.cos(a) * 8000, Math.cos(b) * 8000, Math.sin(b) * Math.sin(a) * 8000); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  G.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(G.stars);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(120, 16, 12), new THREE.MeshBasicMaterial({ color: 0xf4f1e0, fog: false, transparent: true })); scene.add(moon); G.moon = moon;
  // rain
  const N = 6000; const rp = new Float32Array(N * 6); for (let i = 0; i < N; i++) { const x = (Math.random() - 0.5) * 120, y = Math.random() * 60, z = (Math.random() - 0.5) * 120; rp.set([x, y, z, x + 0.15, y - 1.1, z], i * 6); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  G.rainMesh = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xaab8c8, transparent: true, opacity: 0, depthWrite: false })); G.rainMesh.frustumCulled = false; scene.add(G.rainMesh);
  // light shafts (golden hour / morning)
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const c = cv.getContext('2d'); const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,230,180,0)'); gr.addColorStop(0.3, 'rgba(255,230,180,0.7)'); gr.addColorStop(1, 'rgba(255,230,180,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 256);
  const hg = c.createLinearGradient(0, 0, 64, 0); hg.addColorStop(0, 'rgba(0,0,0,1)'); hg.addColorStop(0.5, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = hg; c.fillRect(0, 0, 64, 256);
  const shaftTex = new THREE.CanvasTexture(cv);
  G.shafts = new THREE.Group(); const sm = new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(10 + Math.random() * 14, 220), sm); m.position.set((Math.random() - 0.5) * 160, 60, (Math.random() - 0.5) * 160); m.userData.r = Math.random() * 6; G.shafts.add(m); }
  G.shaftMat = sm; scene.add(G.shafts);
  G.pmrem = new THREE.PMREMGenerator(G.renderer);
  G.atmo = { hour: 12, night: 0, rain: 0, rainTarget: 0, fogBoost: 0, cloud: 0, lastEnv: -1, envT: 0, golden: 0, flash: 0, weather: 'clear' };
  G.envScene = new THREE.Scene(); G.envSky = new Sky(); G.envSky.scale.setScalar(1000); G.envScene.add(G.envSky);
}
function seededRand(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function autoWeather(h) {
  const d = new Date(); const day = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
  const rainy = seededRand(day) < 0.45; // Bengaluru: frequent late-afternoon showers
  const start = 15 + seededRand(day + 1) * 3, dur = 1 + seededRand(day + 2) * 2.5;
  if (rainy && h > start && h < start + dur) return 'rain';
  if (h > 5.3 && h < 8.4 && seededRand(day + 3) < 0.7) return 'mist';
  if (rainy && h > start - 2 && h < start + dur + 1) return 'cloudy';
  return 'clear';
}
const _sunDir = new THREE.Vector3(), _c1 = new THREE.Color(), _c2 = new THREE.Color();
function updateAtmosphere(dt) {
  const A = G.atmo, s = G.settings;
  if (s.timeMode === 'live') { const d = new Date(); A.hour = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
  else { A.hour = (A.hour + dt * s.timeSpeed / 3600) % 24; s.customHour = A.hour; }
  const h = A.hour;
  const w = s.weather === 'auto' ? autoWeather(h) : s.weather; A.weather = w;
  A.rainTarget = w === 'rain' ? 1 : 0; const snap = G.snapWeather ? 1 : 0; G.snapWeather = false; A.rain += (A.rainTarget - A.rain) * Math.min(1, dt * 0.25 + snap);
  const fogT = w === 'mist' ? 1 : 0; A.fogBoost += (fogT - A.fogBoost) * Math.min(1, dt * 0.3 + snap);
  const cloudT = w === 'rain' ? 1 : w === 'cloudy' ? 0.7 : w === 'mist' ? 0.35 : 0.05; A.cloud += (cloudT - A.cloud) * Math.min(1, dt * 0.3 + snap);
  // sun path for ~13°N (Bengaluru/Mysuru): rises ~6:15, sets ~18:15
  const t = (h - 6.15) / 12.1; const elev = Math.sin(Math.PI * t) * 1.32; // rad (~76° max)
  const az = Math.PI * t;
  _sunDir.set(Math.cos(az), Math.sin(elev), 0.28).normalize();
  if (t < 0 || t > 1) _sunDir.set(Math.cos(az), -Math.abs(Math.sin(Math.PI * (t - Math.floor(t)))) * 0.6 - 0.05, 0.28).normalize();
  const sy = _sunDir.y;
  A.night = THREE.MathUtils.smoothstep(-sy, -0.02, 0.18);
  A.golden = (1 - A.night) * THREE.MathUtils.smoothstep(0.35 - sy, 0, 0.3) * (1 - A.cloud);
  const sky = G.sky.material.uniforms;
  sky.sunPosition.value.copy(_sunDir); sky.turbidity.value = 4 + A.cloud * 10 + A.fogBoost * 6; sky.rayleigh.value = 1.2 + A.golden * 1.6 - A.cloud * 0.8; sky.mieCoefficient.value = 0.004 + A.cloud * 0.02;
  // sun light
  const P = G.player.pos;
  const day = 1 - A.night;
  G.sun.position.set(P.x + _sunDir.x * 400, P.y + Math.max(0.05, _sunDir.y) * 400, P.z + _sunDir.z * 400); G.sun.target.position.copy(P);
  _c1.setHSL(0.09 + 0.04 * (1 - A.golden), 0.9 * A.golden + 0.15, 0.65 + 0.25 * (1 - A.golden));
  G.sun.color.copy(A.night > 0.6 ? _c2.set(0x9db4ff) : _c1);
  G.sun.intensity = day * (2.6 - A.cloud * 1.7) * (G.inside ? 0.2 : 1) + A.night * 0.35;
  if (A.night > 0.6) G.sun.position.set(P.x - _sunDir.x * 400, P.y + 300, P.z - _sunDir.z * 400);
  G.hemi.intensity = (0.22 + day * 0.5) * (G.inside ? 0.3 : 1);
  G.hemi.color.setHSL(0.6, 0.4, 0.45 + day * 0.35); G.hemi.groundColor.setHSL(0.08, 0.3, 0.12 + day * 0.18);
  // fog
  const fogDay = _c1.setHSL(0.58, 0.32 - A.cloud * 0.15, 0.72 - A.cloud * 0.16);
  if (A.golden > 0) fogDay.lerp(_c2.setHSL(0.07, 0.55, 0.68), A.golden * 0.7);
  const fogNight = _c2.set(0x0c1424);
  G.scene.fog.color.copy(fogDay).lerp(fogNight, A.night);
  const far = G.quality.far;
  G.scene.fog.density = (1.5 / far) + A.fogBoost * 0.0032 + A.rain * 0.0016 + (A.night * 0.0002);
  G.renderer.toneMappingExposure = 0.78 + A.night * 0.4 + A.golden * 0.08;
  if (G.inside) { G.scene.fog.density = 0.00002; G.renderer.toneMappingExposure = 0.9; }
  G.renderer.setClearColor(G.scene.fog.color);
  G.sky.visible = A.night < 0.97; G.sky.position.copy(G.camera.position);
  G.stars.material.opacity = Math.max(0, A.night - A.cloud * 0.8); G.stars.position.copy(G.camera.position);
  G.moon.position.set(G.camera.position.x - _sunDir.x * 7000, G.camera.position.y + Math.max(800, -_sunDir.y * 7000), G.camera.position.z - _sunDir.z * 7000); G.moon.material.opacity = A.night * (1 - A.cloud * 0.7);
  // night lights
  bldUniforms.uNight.value = A.night * 1.4 + A.cloud * 0.25 * day;
  if (lampMats.head) lampMats.head.emissiveIntensity = A.night * 6 + A.rain * 1.5;
  poolMat.opacity = A.night * 0.45;
  if (ATLAS.mat) ATLAS.mat.emissiveIntensity = 0.04 + A.night * 1.1;
  for (const m of allSignMaterials()) m.emissiveIntensity = 0.04 + A.night * 0.9;
  for (const f of NIGHT_LIGHTS) f(A.night);
  if (G.bloom) { G.bloom.strength = 0.25 + A.night * 0.6 + A.golden * 0.15; G.bloom.threshold = 0.9 - A.night * 0.15; }
  // wet roads (reflective asphalt)
  for (const m of roadMats) { m.roughness = 0.92 - A.rain * 0.72; m.metalness = A.rain * 0.25; m.color.setScalar(1 - A.rain * 0.35); }
  // rain particles
  G.rainMesh.material.opacity = G.inside ? 0 : A.rain * 0.55; G.rainMesh.visible = A.rain > 0.02 && !G.inside;
  if (G.rainMesh.visible) { G.rainMesh.position.set(G.camera.position.x, G.camera.position.y - 25 - ((performance.now() * 0.035) % 30), G.camera.position.z); }
  if (A.rain > 0.8 && Math.random() < dt * 0.04) { A.flash = 1; G.audio.thunder(); }
  if (A.flash > 0) { A.flash -= dt * 4; G.hemi.intensity += Math.max(0, A.flash) * 4; }
  // light shafts
  G.shaftMat.opacity = (A.golden * 0.08 + A.fogBoost * (1 - A.night) * 0.07) * (G.inside ? 0 : 1);
  G.shafts.visible = G.shaftMat.opacity > 0.002;
  if (G.shafts.visible) { G.shafts.position.set(P.x, 0, P.z); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), _sunDir.clone().setY(Math.max(0.25, _sunDir.y)).normalize()); G.shafts.children.forEach(m => { m.quaternion.copy(q); m.rotateY(m.userData.r); }); }
  // environment map refresh (for reflections on glass, water, wet roads)
  A.envT -= dt; const key = Math.round(sy * 30) + '|' + Math.round(A.cloud * 5);
  if (A.envT <= 0 && key !== A.lastEnv) { A.envT = 2; A.lastEnv = key; const eu = G.envSky.material.uniforms; for (const k of ['sunPosition', 'turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG']) { if (eu[k].value.copy) eu[k].value.copy(sky[k].value); else eu[k].value = sky[k].value; } if (G.envRT) G.envRT.dispose(); G.envRT = G.pmrem.fromScene(G.envScene, 0.02); G.scene.environment = G.envRT.texture; G.scene.environmentIntensity = 0.06 + day * 0.22; }
  // ambience
  G.audio.setAmbience(day * 0.8 + 0.3, A.rain, G.inside);
  if (!G.inside && h > 5.5 && h < 9.5 && A.rain < 0.2 && Math.random() < dt * 0.3) G.audio.bird();
  const mood = G.inside && interior.kind === 'pub' ? 'pub' : A.night > 0.6 ? 'night' : 'day'; if (G.started) G.audio.setMood(mood);
}

// ---------------- player ----------------
function setupPlayer() {
  const mesh = personMesh(0xc8102e, 0x22303f, 0x8d5a3b);
  // Karnataka scarf (yellow/red)
  const sc = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.32), new THREE.MeshStandardMaterial({ color: 0xffd200 })); sc.position.y = 1.52; mesh.add(sc);
  G.scene.add(mesh);
  G.player = { pos: new THREE.Vector3(), vy: 0, yaw: Math.PI, mesh, onGround: true, speed: 0 };
  // mission waypoint beam
  const bm = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 300, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 0.5, 0.3), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  bm.visible = false; G.scene.add(bm); G.beam = bm;
}
function freezeStatic(root) {
  root.updateMatrixWorld(true); let n = 0;
  const walk = (o) => { if (o.userData.dyn) return; if (o !== root) { o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; n++; } for (const c of o.children) walk(c); };
  for (const c of root.children) { if (c.isLight || c === G.sky || c === G.stars || c === G.moon || c === G.rainMesh || c === G.shafts) continue; walk(c); }
  G.frozen = n;
}
function inLake(x, z) { for (const L of LAKES) { const dx = (x - L.p[0]) / L.rx, dz = (z - L.p[1]) / L.rz; if (dx * dx + dz * dz < 1) return true; } return false; }

function updatePlayer(dt, inp) {
  const P = G.player;
  if (G.driving) {
    const v = G.driving; v.update(dt, inp, G);
    P.pos.set(v.x, v.y, v.z); G.playerYawWorld = v.heading;
    G.audio.engine(v.type, Math.abs(v.speed) / v.spec.max, Math.max(0, inp.moveY), true);
    if (inp.hornEdge) G.audio.horn(v.spec.horn, 1);
    G.save.energy = Math.max(0, G.save.energy - dt * 0.008);
    return;
  }
  G.audio.engine('car', 0, 0, false);
  const run = inp.run; const sp = (run ? 7.5 : 3.6) * (G.save.energy < 10 ? 0.7 : 1);
  const fx = Math.sin(G.camYaw), fz = Math.cos(G.camYaw); const rx = -fz, rz = fx;
  let mx = fx * inp.moveY + rx * inp.moveX, mz = fz * inp.moveY + rz * inp.moveX; const L = Math.hypot(mx, mz);
  if (L > 1) { mx /= L; mz /= L; }
  const moving = L > 0.08;
  if (moving) { const want = Math.atan2(mx, mz); let d = want - P.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; P.yaw += d * Math.min(1, dt * 12); }
  const nx = P.pos.x + mx * sp * dt, nz = P.pos.z + mz * sp * dt;
  if (G.inside) { P.pos.x = nx; P.pos.z = nz; interiorCollide(P.pos); P.pos.y = Math.max(0, P.pos.y); }
  else {
    if (!inLake(nx, nz)) { const c = collide(nx, nz, 0.4); P.pos.x = c.x; P.pos.z = c.z; }
    P.pos.x = Math.max(WORLD.minX, Math.min(WORLD.maxX, P.pos.x)); P.pos.z = Math.max(WORLD.minZ, Math.min(WORLD.maxZ, P.pos.z));
  }
  const ground = G.inside ? 0 : heightAt(P.pos.x, P.pos.z);
  if (inp.jump && P.onGround) { P.vy = 5.2; P.onGround = false; }
  P.vy -= 15 * dt; P.pos.y += P.vy * dt; if (P.pos.y <= ground) { P.pos.y = ground; P.vy = 0; P.onGround = true; }
  P.mesh.position.copy(P.pos); P.mesh.rotation.y = P.yaw; P.speed = moving ? sp * L : 0;
  animatePerson(P.mesh, P.speed, dt); G.playerYawWorld = P.yaw;
  G.save.energy = Math.max(0, G.save.energy - dt * (run ? 0.04 : 0.02));
}

function enterVehicle(v) {
  G.driving = v; v.occupied = true; v.driver.visible = true; G.player.mesh.visible = false; G.audio.horn(v.spec.horn, 0.4);
  G.camDist = { bus: 17, intercity: 18, car: 8.5, suv: 9, auto: 7, bike: 5.5, cycle: 5, tonga: 10 }[v.type] || 8;
  G.ui.toast('🚗 ' + (G.lang === 'en' ? v.spec.en : v.spec.kn) + (v.plate ? ' · ' + v.plate : ''));
}
function leaveVehicle(force) {
  const v = G.driving; if (!v) return; if (!force && Math.abs(v.speed) > 4) { G.ui.toast(G.lang === 'kn' ? 'ಮೊದಲು ನಿಲ್ಲಿಸಿ' : 'Stop first'); return; }
  v.occupied = false; v.speed = 0; v.driver.visible = false; G.driving = null; G.player.mesh.visible = true; G.camDist = 7;
  const side = v.heading + Math.PI / 2; let x = v.x + Math.sin(side) * (v.spec.wid + 0.8), z = v.z + Math.cos(side) * (v.spec.wid + 0.8);
  if (collide(x, z, 0.4).hit) { x = v.x - Math.sin(side) * (v.spec.wid + 0.8); z = v.z - Math.cos(side) * (v.spec.wid + 0.8); }
  G.player.pos.set(x, heightAt(x, z), z); G.player.yaw = v.heading; G.audio.engine('car', 0, 0, false);
}

// interactable selection
function findInteract() {
  const P = G.player.pos;
  if (G.riding) return null;
  if (G.driving) return { kind: 'exitV', label: tr(G, 'exitV') };
  if (G.inside) { const p = nearestInteriorPoint(P); return p ? { kind: 'ipoint', p, label: p.label[G.lang] || p.label.en } : null; }
  let best = null, bd = 3.6;
  for (const v of G.vehicles) { if (v.occupied) continue; const d = Math.hypot(v.x - P.x, v.z - P.z) - v.spec.len * 0.3; if (d < bd) { bd = d; best = { kind: 'vehicle', v, label: tr(G, 'drive') + ' — ' + (G.lang === 'en' ? v.spec.en : v.spec.kn) + (v.plate ? ` <span class="pl ${v.spec.commercial ? 'y' : ''}">${v.plate}</span>` : '') }; } }
  for (const e of ENTRANCES) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < Math.min(bd, 3.4)) { bd = d; best = { kind: e.kind === 'metro' ? 'metro' : 'entrance', e, label: (e.kind === 'metro' ? tr(G, 'board') : tr(G, 'enter')) + ' — ' + (G.lang === 'en' ? e.en : e.kn) }; } }
  if (!best) { const ped = nearestPed(P.x, P.z, 2.5); if (ped) best = { kind: 'ped', label: tr(G, 'talk') }; }
  return best;
}
function doInteract(it) {
  if (!it) return;
  G.audio.click();
  if (it.kind === 'exitV') leaveVehicle();
  else if (it.kind === 'vehicle') enterVehicle(it.v);
  else if (it.kind === 'entrance') { fade(() => enterInterior(G, it.e)); }
  else if (it.kind === 'metro') G.ui.openMetro(it.e);
  else if (it.kind === 'ped') G.ui.talk();
  else if (it.kind === 'ipoint') {
    const p = it.p;
    switch (p.action) {
      case 'exit': fade(() => exitInterior(G)); break;
      case 'shop': G.ui.openShop(p.items, (G.flags.lastEnter ? (G.lang === 'en' ? G.flags.lastEnter.en : G.flags.lastEnter.kn) : '')); break;
      case 'talk': G.ui.talk(); break;
      case 'checkin': missionEvent('checkin'); G.ui.bigMessage('✈ ' + (G.lang === 'kn' ? 'ಚೆಕ್-ಇನ್ ಪೂರ್ಣ — ಗೇಟ್ 12' : 'Checked in — Gate 12'), G.lang === 'kn' ? 'ಶುಭ ಪ್ರಯಾಣ!' : 'Have a pleasant flight!'); G.audio.chime(); break;
      case 'rest': G.save.energy = 100; G.ui.toast(G.lang === 'kn' ? '🧘 ಯೋಗ ಮುಗಿಯಿತು — ಶಕ್ತಿ ಪೂರ್ಣ!' : '🧘 Yoga done — energy full!'); break;
      case 'work': fade(() => { G.save.money += 800; G.save.energy = Math.max(10, G.save.energy - 25); missionEvent('work'); if (G.settings.timeMode === 'custom') G.atmo.hour = (G.atmo.hour + 4) % 24; G.ui.bigMessage('💻 ' + tr(G, 'work'), G.lang === 'kn' ? 'ಸಂಬಳ ಜಮೆ ಆಯಿತು' : 'Salary credited'); G.audio.coin(); G.saveGame(); }); break;
      case 'bell': G.audio.bell(); missionEvent('bell'); G.ui.toast(G.lang === 'kn' ? '🔔 ಶುಭವಾಗಲಿ!' : '🔔 Blessings!'); break;
      case 'metro': { const le = G.flags.lastEnter; let best = null, bd = 1e9; for (const e of ENTRANCES) if (e.kind === 'metro') { const d = Math.hypot(e.x - le.x, e.z - le.z); if (d < bd) { bd = d; best = e; } } if (best) { exitInterior(G); G.ui.openMetro(best); } break; }
    }
  }
}
G.buy = (it) => {
  if (G.save.money < it[2]) return false;
  G.save.money -= it[2]; G.save.energy = Math.min(100, G.save.energy + (it[3] || 0)); G.save.inventory.push(it[4]); if (G.save.inventory.length > 60) G.save.inventory.shift();
  missionEvent('buy', it[4]); G.audio.coin();
  if (it[4] === 'movie') G.ui.bigMessage('🎬 ' + (G.lang === 'kn' ? 'ಕನ್ನಡ ಸಿನಿಮಾ ಸೂಪರ್ ಆಗಿತ್ತು!' : 'The Kannada movie was superb!'), '⭐⭐⭐⭐⭐');
  G.saveGame(); return true;
};
function fade(fn) { const f = $('fade'); f.classList.add('on'); setTimeout(() => { fn(); updateChunks(G.scene, G.player.pos.x, G.player.pos.z, G.quality.q, true); setTimeout(() => f.classList.remove('on'), 80); }, 260); }
G.teleport = (d) => {
  if (G.inside) exitInterior(G);
  let x = d.p[0], z = d.p[1];
  const nr = nearestRoad(x, z); if (nr.seg) { const [a, b] = nr.seg; const vx = b[0] - a[0], vz = b[1] - a[1]; const L = vx * vx + vz * vz; let t = ((x - a[0]) * vx + (z - a[1]) * vz) / L; t = Math.max(0, Math.min(1, t)); x = a[0] + vx * t; z = a[1] + vz * t; }
  fade(() => { if (G.driving) { G.driving.x = x; G.driving.z = z; G.driving.speed = 0; G.driving.sync(); } G.player.pos.set(x, heightAt(x, z), z); });
};
G.beginRide = (route) => {
  G.riding = true; G.player.mesh.visible = false; G.audio.chime();
  startRide(G, route, (ground) => {
    G.riding = false; G.player.mesh.visible = true; G.player.pos.set(ground[0], heightAt(ground[0], ground[1]), ground[1]);
    missionEvent('metro', route.to); G.ui.rideEnd(); G.ui.toast('🚉 ' + (metro.stations[route.to] ? metro.stations[route.to].kn + ' · ' + metro.stations[route.to].en : '')); G.audio.chime();
    updateChunks(G.scene, ground[0], ground[1], G.quality.q, true);
  });
};
G.skipRide = () => skipRide(G);
G.onCrash = (v) => { G.audio.crash(v); G.shake = Math.min(1, v / 25); };

// ---------------- camera ----------------
let lookIdle = 0;
function updateCamera(dt, inp) {
  if (G.riding) return;
  const P = G.player.pos;
  if (inp) {
    G.camYaw -= inp.lookX; G.camPitch = Math.max(-0.35, Math.min(1.2, G.camPitch + inp.lookY));
    if (inp.zoom) G.camDist = Math.max(2.5, Math.min(30, G.camDist * (inp.zoom > 0 ? 1.12 : 0.89)));
    if (Math.abs(inp.lookX) + Math.abs(inp.lookY) > 0.0001) lookIdle = 0; else lookIdle += dt;
    if (inp.cam) G.view = (G.view + 1) % 2;
  }
  if (G.driving) {
    const v = G.driving;
    if (lookIdle > 1.2 && Math.abs(v.speed) > 1) { let d = (v.heading + (v.speed < -0.5 ? Math.PI : 0)) - G.camYaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; G.camYaw += d * Math.min(1, dt * 2.5); G.camPitch += (0.22 - G.camPitch) * Math.min(1, dt * 1.5); }
  }
  const fx = Math.sin(G.camYaw), fz = Math.cos(G.camYaw);
  let dist = G.camDist, hgt = G.driving ? (G.driving.type.includes('bus') || G.driving.type === 'intercity' ? 3.5 : 1.6) : 1.6;
  const target = new THREE.Vector3(P.x, P.y + hgt, P.z);
  if (G.view === 1) { // first person / hood
    const yaw = G.driving ? G.driving.heading : G.player.yaw; const f2 = G.driving ? G.driving.spec.len * 0.2 : 0.2;
    G.camera.position.set(P.x + Math.sin(yaw) * f2, P.y + (G.driving ? (G.driving.type.includes('bus') || G.driving.type === 'intercity' ? 3 : 1.5) : 1.7), P.z + Math.cos(yaw) * f2);
    G.camera.lookAt(G.camera.position.x + fx * 10, G.camera.position.y - G.camPitch * 6 + 1.2, G.camera.position.z + fz * 10);
  } else {
    const cp = Math.cos(G.camPitch), spp = Math.sin(G.camPitch);
    const want = new THREE.Vector3(P.x - fx * dist * cp, P.y + hgt + dist * spp + 0.6, P.z - fz * dist * cp);
    if (!G.inside) { // camera collision: pull in front of buildings
      const tx = P.x, tz = P.z; let k = 1;
      for (let i = 1; i <= 10; i++) { const f = i / 10; if (collide(tx + (want.x - tx) * f, tz + (want.z - tz) * f, 0.35).hit) { k = Math.max(0.12, (i - 1) / 10); break; } }
      if (k < 1) { want.x = tx + (want.x - tx) * k; want.z = tz + (want.z - tz) * k; want.y = P.y + hgt + (want.y - P.y - hgt) * k + 0.4; }
    }
    const gh = G.inside ? 0.3 : heightAt(want.x, want.z) + 0.8; if (want.y < gh) want.y = gh;
    if (G.inside) { want.x = Math.max(-18000 - interior.bounds[0] + 0.3, Math.min(-18000 + interior.bounds[0] - 0.3, want.x)); want.z = Math.max(-9000 - interior.bounds[1] + 0.3, Math.min(-9000 + interior.bounds[1] - 0.3, want.z)); want.y = Math.min(want.y, 4.2); }
    G.camera.position.lerp(want, Math.min(1, dt * (G.driving ? 8 : 12)));
    G.camera.lookAt(target);
  }
  if (G.shake > 0) { G.shake -= dt * 2; G.camera.position.x += (Math.random() - 0.5) * G.shake * 0.6; G.camera.position.y += (Math.random() - 0.5) * G.shake * 0.6; }
  const fov = 62 + (G.driving ? Math.min(14, Math.abs(G.driving.speed) * 0.35) : 0); if (Math.abs(G.camera.fov - fov) > 0.1) { G.camera.fov += (fov - G.camera.fov) * Math.min(1, dt * 3); G.camera.updateProjectionMatrix(); }
}
let titleT = 0;
function titleCamera(dt) {
  titleT += dt * 0.05; const c = G.settings.city === 'mys' ? [DIST.palace.p[0], DIST.palace.p[1] - 40] : [DIST.vidhana.p[0] - 30, DIST.vidhana.p[1] + 130];
  G.player.pos.set(c[0], 0, c[1]);
  G.camera.position.set(c[0] + Math.sin(titleT) * 170, 55 + Math.sin(titleT * 0.7) * 12, c[1] + Math.cos(titleT) * 170);
  G.camera.lookAt(c[0], 22, c[1]);
}

// ---------------- loop ----------------
let last = performance.now(), fpsAcc = 0, fpsN = 0, lowFpsT = 0, chunkT = 0, energyWarn = 0, saveT = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const realDt = Math.min(0.25, (now - last) / 1000); last = now; const dt = Math.min(0.05, realDt);
  const t = now / 1000;
  fpsAcc += realDt; fpsN++; if (fpsAcc > 0.5) { const fps = fpsN / fpsAcc; $('fps').textContent = fps.toFixed(0) + ' FPS · ' + G.qualityName; fpsAcc = 0; fpsN = 0;
    if (G.settings.quality === 'auto' && G.started && !G.paused) { if (fps < 26) lowFpsT += 0.5; else lowFpsT = 0; if (lowFpsT > 6) { lowFpsT = 0; const order = ['ultra', 'high', 'medium', 'low']; const i = order.indexOf(G.qualityName); if (i < order.length - 1) { G.autoQ = order[i + 1]; G.applySettings(); G.ui.toast('⚙ Auto quality → ' + G.autoQ); } } } }
  if (G.started) G.ui.tickWellness(G, realDt);
  const inp = G.input.poll(!!G.driving);
  if (G.started && !G.titleMode) {
    if (inp.pause) G.ui.togglePause(); if (inp.map && !G.riding) G.ui.toggleMap(); if (inp.missions) G.ui.toggleMissions(); if (inp.fullscreen) G.ui.fullscreen();
  }
  updateAtmosphere(G.paused && !G.titleMode ? 0 : dt);
  updateFlags(t);
  if (G.titleMode) { titleCamera(dt); updateLandmarks(G, dt, t); updateMetro(G, dt); chunkT -= dt; if (chunkT < 0) { chunkT = 0.5; updateChunks(G.scene, G.player.pos.x, G.player.pos.z, G.quality.q); } render(); return; }
  if (!G.paused) {
    if (!G.riding) updatePlayer(dt, inp);
    const it = findInteract();
    G.ui.prompt(it ? `<kbd>${G.input.resolved() === 'gamepad' ? 'X' : G.input.resolved() === 'kbm' ? 'E' : '👆'}</kbd> ${it.label}` : null);
    if (inp.interact) doInteract(it);
    if (inp.talk) { const ped = nearestPed(G.player.pos.x, G.player.pos.z, 4); if (ped) G.ui.talk(); }
    if (!G.driving && inp.hornEdge && !G.inside) G.audio.horn('bell', 0.5);
    updateMetro(G, dt); updateLandmarks(G, dt, t);
    if (!G.inside) updateTraffic(G, dt); else updateInterior(G, dt, t);
    updateMissions(G, dt);
    chunkT -= dt; if (chunkT < 0) { chunkT = 0.35; if (!G.inside) updateChunks(G.scene, G.player.pos.x, G.player.pos.z, G.quality.q); }
    if (G.save.energy < 15) { energyWarn -= dt; if (energyWarn < 0) { energyWarn = 120; G.ui.toast('⚡ ' + tr(G, 'energyLow')); } }
    saveT -= dt; if (saveT < 0) { saveT = 20; G.saveGame(); }
  } else if (G.riding) { updateMetro(G, dt); updateLandmarks(G, dt, t); chunkT -= dt; if (chunkT < 0) { chunkT = 0.35; updateChunks(G.scene, G.player.pos.x, G.player.pos.z, G.quality.q); } }
  updateCamera(G.paused ? 0 : dt, G.paused ? null : inp);
  // mission beam
  const tg = currentTarget(); G.beam.visible = !!tg && !G.inside;
  if (tg) { G.beam.position.set(tg.x, heightAt(tg.x, tg.z) + 150, tg.z); G.beam.material.opacity = 0.25 + Math.sin(t * 3) * 0.08; }
  if (G.started) G.ui.updateHUD(G, dt);
  render();
}
function render() { if (G.composer) G.composer.render(); else G.renderer.render(G.scene, G.camera); }

boot().catch(e => { console.error(e); const m = $('bootMsg'); if (m) m.textContent = 'Error: ' + e.message; });
