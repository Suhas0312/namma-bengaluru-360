// NAMMA BENGALURU 360 — UI, i18n (ಕನ್ನಡ / English / हिन्दी), settings, maps, shops, metro booking & wellness alerts
import { DISTRICTS, DIST, ROAD_LINES, ALL_LINES, LAKES, WORLD, CITIES, districtAt, cityAt, HILLS } from './bengaluru_corridor.js';
import { POIS, ENTRANCES } from './landmarks_malls.js';
import { LINES, metro, planRoute } from './metro_trains.js';
import { MISSIONS, missionState, startMission, stepText, currentTarget, MENUS } from './interiors_missions.js';
import { PED_LINES } from './npcs_traffic.js';

export const T = {
  play: ['ಆಟ ಆರಂಭಿಸಿ', 'Play', 'खेलें'], cont: ['ಮುಂದುವರಿಸಿ', 'Continue', 'जारी रखें'], settings: ['ಸೆಟ್ಟಿಂಗ್ಸ್', 'Settings', 'सेटिंग्स'],
  controls: ['ನಿಯಂತ್ರಣಗಳು', 'Controls', 'नियंत्रण'], about: ['ಆಟದ ಬಗ್ಗೆ', 'About', 'जानकारी'], language: ['ಭಾಷೆ', 'Language', 'भाषा'],
  city: ['ನಗರ ಆಯ್ಕೆ ಮಾಡಿ', 'Choose your city', 'शहर चुनें'], graphics: ['ಗ್ರಾಫಿಕ್ಸ್', 'Graphics', 'ग्राफ़िक्स'], quality: ['ಗುಣಮಟ್ಟ', 'Quality', 'गुणवत्ता'],
  auto: ['ಸ್ವಯಂ', 'Auto', 'ऑटो'], low: ['ಕಡಿಮೆ', 'Low', 'कम'], medium: ['ಮಧ್ಯಮ', 'Medium', 'मध्यम'], high: ['ಹೆಚ್ಚು', 'High', 'उच्च'], ultra: ['ಅಲ್ಟ್ರಾ 4K', 'Ultra 4K', 'अल्ट्रा 4K'],
  time: ['ಸಮಯ ಮತ್ತು ಹವಾಮಾನ', 'Time & weather', 'समय और मौसम'], live: ['ನೈಜ ಸಮಯ (ಲೈವ್)', 'Real time (live)', 'असली समय (लाइव)'], custom: ['ನಿಮ್ಮ ಆಯ್ಕೆ', 'Custom', 'कस्टम'],
  tod: ['ದಿನದ ಸಮಯ', 'Time of day', 'दिन का समय'], speed: ['ಸಮಯದ ವೇಗ', 'Time speed', 'समय की गति'], weather: ['ಹವಾಮಾನ', 'Weather', 'मौसम'],
  clear: ['ಶುಭ್ರ', 'Clear', 'साफ़'], mist: ['ಬೆಳಗಿನ ಮಂಜು', 'Morning mist', 'सुबह की धुंध'], rain: ['ಮಳೆ', 'Rain', 'बारिश'], cloudy: ['ಮೋಡ', 'Cloudy', 'बादल'],
  presets: ['ತ್ವರಿತ ದೃಶ್ಯಗಳು', 'Quick scenes', 'त्वरित दृश्य'], pMorning: ['ಮಂಜಿನ ಮುಂಜಾನೆ', 'Misty morning', 'धुंधली सुबह'], pNoon: ['ಮಧ್ಯಾಹ್ನ', 'Bright afternoon', 'दोपहर'], pGolden: ['ಸಂಜೆ ಸೂರ್ಯಾಸ್ತ', 'Golden hour', 'सुनहरी शाम'], pRain: ['ಬೆಂಗಳೂರು ಮಳೆ', 'Bengaluru rain', 'बेंगलुरु बारिश'], pNight: ['ರಾತ್ರಿ ನಗರ', 'Night city', 'रात का शहर'],
  ctrlScheme: ['ನಿಯಂತ್ರಣ ವಿಧಾನ', 'Control method', 'नियंत्रण तरीका'], kbm: ['ಕೀಬೋರ್ಡ್ + ಮೌಸ್', 'Keyboard + Mouse', 'कीबोर्ड + माउस'], gamepad: ['ಜಾಯ್‌ಸ್ಟಿಕ್ / ಗೇಮ್‌ಪ್ಯಾಡ್', 'Joystick / Gamepad', 'जॉयस्टिक / गेमपैड'], touch: ['ಟಚ್ ಸ್ಕ್ರೀನ್', 'Touch screen', 'टच स्क्रीन'], tilt: ['ಟಿಲ್ಟ್ (ಫೋನ್ ಬಾಗಿಸಿ)', 'Tilt (motion)', 'टिल्ट (मोशन)'],
  sens: ['ನೋಟದ ಸಂವೇದನೆ', 'Look sensitivity', 'लुक संवेदनशीलता'], invert: ['Y ಅಕ್ಷ ತಿರುಗಿಸಿ', 'Invert Y', 'Y उल्टा'], enableTilt: ['ಟಿಲ್ಟ್ ಸಕ್ರಿಯಗೊಳಿಸಿ', 'Enable tilt', 'टिल्ट चालू करें'], calibrate: ['ಮಾಪನ ಮಾಡಿ', 'Calibrate', 'कैलिब्रेट'],
  audio: ['ಸಂಗೀತ ಮತ್ತು ಧ್ವನಿ', 'Music & sound', 'संगीत और ध्वनि'], musicStyle: ['ಹಿನ್ನೆಲೆ ಸಂಗೀತ', 'Background music', 'पृष्ठभूमि संगीत'], carnatic: ['ಕರ್ನಾಟಕ ಫ್ಯೂಷನ್', 'Carnatic fusion', 'कर्नाटक फ्यूज़न'], lofi: ['ಲೋ-ಫೈ ಬೆಂಗಳೂರು', 'Lo-fi Bengaluru', 'लो-फ़ाई बेंगलुरु'], off: ['ಆಫ್', 'Off', 'बंद'],
  musicVol: ['ಸಂಗೀತ ಧ್ವನಿ', 'Music volume', 'संगीत वॉल्यूम'], sfxVol: ['ಪರಿಣಾಮ ಧ್ವನಿ', 'Effects volume', 'इफ़ेक्ट वॉल्यूम'], wellness: ['ಆರೋಗ್ಯ ಜ್ಞಾಪನೆ', 'Wellness reminders', 'स्वास्थ्य अनुस्मारक'],
  test1: ['1-ಗಂಟೆ ಎಚ್ಚರಿಕೆ ಪರೀಕ್ಷಿಸಿ', 'Test 1-Hour Alert', '1-घंटा अलर्ट टेस्ट'], test2: ['2-ಗಂಟೆ ಎಚ್ಚರಿಕೆ ಪರೀಕ್ಷಿಸಿ', 'Test 2-Hour Alert', '2-घंटे अलर्ट टेस्ट'], close: ['ಮುಚ್ಚಿ', 'Close', 'बंद करें'], resume: ['ಆಟಕ್ಕೆ ಹಿಂತಿರುಗಿ', 'Resume', 'वापस खेलें'],
  map: ['ನಕ್ಷೆ', 'Map', 'नक्शा'], missions: ['ಕಾರ್ಯಗಳು', 'Missions', 'मिशन'], travel: ['ಶೀಘ್ರ ಪ್ರಯಾಣ', 'Fast travel', 'फ़ास्ट ट्रैवल'], discovered: ['ಅನ್ವೇಷಿಸಿದ ಪ್ರದೇಶಗಳು', 'Areas discovered', 'खोजे गए क्षेत्र'],
  enter: ['ಒಳಗೆ ಹೋಗಿ', 'Enter', 'अंदर जाएँ'], drive: ['ಹತ್ತಿ ಓಡಿಸಿ', 'Get in & drive', 'बैठें और चलाएँ'], exitV: ['ಇಳಿಯಿರಿ', 'Get out', 'उतरें'], talk: ['ಮಾತಾಡಿ', 'Talk', 'बात करें'], board: ['ಪ್ರಯಾಣ ಆರಂಭಿಸಿ', 'Board', 'सवार हों'],
  start: ['ಆರಂಭಿಸಿ', 'Start', 'शुरू करें'], done: ['ಮುಗಿದಿದೆ', 'Done', 'पूरा'], active: ['ಸಕ್ರಿಯ', 'Active', 'सक्रिय'], reward: ['ಬಹುಮಾನ', 'Reward', 'इनाम'],
  metroTitle: ['ನಮ್ಮ ಮೆಟ್ರೋ / ರೈಲು ಟಿಕೆಟ್', 'Namma Metro / Rail ticket', 'नम्मा मेट्रो / रेल टिकट'], dest: ['ಗಮ್ಯಸ್ಥಾನ ಆಯ್ಕೆ ಮಾಡಿ', 'Choose destination', 'गंतव्य चुनें'], fare: ['ದರ', 'Fare', 'किराया'], skip: ['ತಲುಪಿ (ಸ್ಕಿಪ್)', 'Arrive (skip)', 'पहुँचें (स्किप)'],
  next: ['ಮುಂದಿನ ನಿಲ್ದಾಣ', 'Next station', 'अगला स्टेशन'], buy: ['ಖರೀದಿಸಿ', 'Buy', 'खरीदें'], poor: ['ಸಾಕಷ್ಟು ಹಣ ಇಲ್ಲ!', 'Not enough money!', 'पैसे कम हैं!'], bought: ['ಖರೀದಿಸಲಾಗಿದೆ', 'Bought', 'खरीदा'],
  r1: ['ನೀವು 1 ಗಂಟೆಯಿಂದ ಆಡುತ್ತಿದ್ದೀರಿ. ದಯವಿಟ್ಟು ನಿಲ್ಲಿಸಿ ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳಿ.', 'You have been playing for 1 hour. Please stop and take a rest.', 'आप 1 घंटे से खेल रहे हैं। कृपया रुकें और आराम करें।'],
  r2t: ['2 ಗಂಟೆಗಳು ಆಯಿತು — ಈಗ ವಿರಾಮ ಅಗತ್ಯ!', '2 hours of play — time for a real break!', '2 घंटे हो गए — अब ब्रेक ज़रूरी है!'],
  r2: ['ನೀವು 2 ಗಂಟೆಗಳಿಂದ ನಿರಂತರವಾಗಿ ಆಡುತ್ತಿದ್ದೀರಿ. ಪರದೆಯಿಂದ ದೂರ ಸರಿಯಿರಿ, ಕಣ್ಣುಗಳಿಗೆ ವಿಶ್ರಾಂತಿ ನೀಡಿ, ದೇಹವನ್ನು ಸ್ಟ್ರೆಚ್ ಮಾಡಿ ಮತ್ತು ನೀರು ಕುಡಿಯಿರಿ.', 'You have been playing continuously for 2 hours. Please step away from the screen, rest your eyes, stretch your body, and drink some water.', 'आप लगातार 2 घंटे से खेल रहे हैं। स्क्रीन से दूर जाएँ, आँखों को आराम दें, स्ट्रेच करें और पानी पिएँ।'],
  takeBreak: ['ವಿರಾಮ ತೆಗೆದುಕೊಳ್ಳುತ್ತೇನೆ', 'I’ll take a break', 'ब्रेक लूँगा'], keep: ['ಸ್ವಲ್ಪ ಸಮಯ ಮುಂದುವರಿಸಿ', 'Continue for now', 'अभी जारी रखें'], breakOn: ['ವಿರಾಮ ಸಮಯ — ಕಣ್ಣು ಮುಚ್ಚಿ, ಸ್ಟ್ರೆಚ್ ಮಾಡಿ, ನೀರು ಕುಡಿಯಿರಿ', 'Break time — close your eyes, stretch, hydrate', 'ब्रेक — आँखें बंद करें, स्ट्रेच करें, पानी पिएँ'], back: ['ನಾನು ಹಿಂತಿರುಗಿದ್ದೇನೆ', 'I’m back', 'मैं वापस आ गया'],
  newArea: ['ಹೊಸ ಪ್ರದೇಶ', 'New area', 'नया क्षेत्र'], energyLow: ['ಶಕ್ತಿ ಕಡಿಮೆ — ದರ್ಶಿನಿಯಲ್ಲಿ ಏನಾದರೂ ತಿನ್ನಿ!', 'Low energy — grab a bite at a darshini!', 'ऊर्जा कम — दर्शिनी में कुछ खाएँ!'],
  loading: ['ನಗರವನ್ನು ನಿರ್ಮಿಸಲಾಗುತ್ತಿದೆ…', 'Building the city…', 'शहर बन रहा है…'], tagline: ['ಬೆಂಗಳೂರು ⇄ ಮೈಸೂರು · 360° ಮುಕ್ತ ಜಗತ್ತು', 'Bengaluru ⇄ Mysuru · 360° open world', 'बेंगलुरु ⇄ मैसूरु · 360° ओपन वर्ल्ड'],
  pause: ['ವಿರಾಮ', 'Paused', 'रुका हुआ'], fullscreen: ['ಪೂರ್ಣ ಪರದೆ', 'Fullscreen', 'फ़ुल स्क्रीन'], quit: ['ಮುಖ್ಯ ಮೆನು', 'Main menu', 'मुख्य मेनू'], work: ['ಕೆಲಸ ಮುಗಿಯಿತು! +₹800', 'Shift done! +₹800', 'शिफ्ट पूरी! +₹800'],
  rideSpeed: ['ಪ್ರಯಾಣ ವೇಗ', 'Ride speed', 'यात्रा गति'], fps: ['FPS ತೋರಿಸಿ', 'Show FPS', 'FPS दिखाएँ'], shadows: ['ನೆರಳುಗಳು', 'Shadows', 'छाया'], bloom: ['ಬೆಳಕಿನ ಹೊಳಪು (ಬ್ಲೂಮ್)', 'Bloom glow', 'ब्लूम'], viewDist: ['ದೃಷ್ಟಿ ದೂರ', 'View distance', 'दृश्य दूरी'],
};
const LI = { kn: 0, en: 1, hi: 2 };
export function tr(G, key) { const v = T[key]; return v ? v[LI[G.lang] ?? 1] : key; }
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const name = (G, o) => G.lang === 'en' ? o.en : G.lang === 'hi' ? (o.hi || o.en) : o.kn;

export class UI {
  constructor(G) { this.G = G; this.toasts = []; this.mapView = { cx: -400, cz: -400, scale: 0.08 }; this.lastArea = null; }
  init() {
    const G = this.G;
    // top buttons
    $('btnMap').onclick = () => this.toggleMap(); $('btnMissions').onclick = () => this.toggleMissions(); $('btnPause').onclick = () => this.togglePause();
    $('btnFull').onclick = () => this.fullscreen();
    this.buildSettings(); this.buildTitle();
    // wellness: continuous play tracking
    G.wellness = { played: 0, shown1: false, shown2: false, nextStrong: 7200, hiddenAt: 0 };
    document.addEventListener('visibilitychange', () => {
      const W = G.wellness;
      if (document.hidden) W.hiddenAt = performance.now();
      else if (W.hiddenAt && performance.now() - W.hiddenAt > 10 * 60 * 1000) { W.played = 0; W.shown1 = W.shown2 = false; W.nextStrong = 7200; }
    });
    $('restBreak').onclick = () => this.startBreak(); $('restKeep').onclick = () => this.closeRest();
    $('breakBack').onclick = () => { $('breakScr').hidden = true; G.wellness.played = 0; G.wellness.shown1 = G.wellness.shown2 = false; G.wellness.nextStrong = 7200; G.paused = false; };
    this.mm = $('minimap').getContext('2d');
    const mc = $('mapCanvas'); this.mc = mc.getContext('2d');
    let drag = null;
    mc.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: this.mapView.cx, cz: this.mapView.cz, moved: false }; mc.setPointerCapture(e.pointerId); });
    mc.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; this.mapView.cx = drag.cx - dx / this.mapView.scale; this.mapView.cz = drag.cz - dy / this.mapView.scale; this.drawMap(); });
    mc.addEventListener('pointerup', e => { if (drag && !drag.moved) this.mapClick(e); drag = null; });
    mc.addEventListener('wheel', e => { e.preventDefault(); this.mapView.scale *= e.deltaY > 0 ? 0.85 : 1.18; this.mapView.scale = Math.max(0.02, Math.min(1.5, this.mapView.scale)); this.drawMap(); }, { passive: false });
    $('mapZoomIn').onclick = () => { this.mapView.scale = Math.min(1.5, this.mapView.scale * 1.4); this.drawMap(); };
    $('mapZoomOut').onclick = () => { this.mapView.scale = Math.max(0.02, this.mapView.scale / 1.4); this.drawMap(); };
    $('mapBlr').onclick = () => { this.mapView = { cx: -500, cz: -1000, scale: 0.09 }; this.drawMap(); };
    $('mapMys').onclick = () => { this.mapView = { cx: CITIES.mys.center[0], cz: CITIES.mys.center[1], scale: 0.13 }; this.drawMap(); };
    $('mapAll').onclick = () => { this.mapView = { cx: -5500, cz: 2200, scale: 0.042 }; this.drawMap(); };
    $('mapClose').onclick = () => this.toggleMap(false);
    $('missionsClose').onclick = () => this.toggleMissions(false);
    $('shopClose').onclick = () => this.closeShop(); $('metroClose').onclick = () => this.closeMetro();
    $('rideSkip').onclick = () => G.skipRide();
    $('bigOk').onclick = () => { $('bigMsg').hidden = true; };
    this.applyLang();
  }
  applyLang() {
    const G = this.G; document.documentElement.lang = G.lang;
    document.querySelectorAll('[data-t]').forEach(el => el.textContent = tr(G, el.dataset.t));
    this.buildSettings(); this.buildTitle();
  }
  // ---------- Title ----------
  buildTitle() {
    const G = this.G; const box = $('cityCards'); if (!box) return;
    box.innerHTML = ['blr', 'mys'].map(c => `<button class="city ${G.settings.city === c ? 'sel' : ''}" data-city="${c}"><b>${CITIES[c].kn}</b><span>${CITIES[c].en} 360</span><small>${c === 'blr' ? 'Vidhana Soudha · Metro · MG Road · KIA' : 'Palace · Chamundi · KRS · Devaraja'}</small></button>`).join('');
    box.querySelectorAll('.city').forEach(b => b.onclick = () => { G.settings.city = b.dataset.city; G.saveSettings(); this.buildTitle(); G.audio.click(); });
    $('langSel').innerHTML = [['kn', 'ಕನ್ನಡ'], ['en', 'English'], ['hi', 'हिन्दी']].map(([k, n]) => `<button class="${G.lang === k ? 'sel' : ''}" data-l="${k}">${n}</button>`).join('');
    $('langSel').querySelectorAll('button').forEach(b => b.onclick = () => { G.lang = G.settings.lang = b.dataset.l; G.saveSettings(); this.applyLang(); });
    $('playBtn').textContent = G.save && G.save.started ? tr(G, 'cont') : tr(G, 'play');
    $('tagline').textContent = tr(G, 'tagline');
    $('controlsHelp').innerHTML = this.helpHTML();
  }
  helpHTML() {
    const G = this.G; const k = G.lang === 'kn';
    const rows = [
      ['W A S D / ← ↑ → ↓', k ? 'ನಡೆಯಿರಿ / ಓಡಿಸಿ' : 'Walk / drive'], ['Mouse / ಮೌಸ್', k ? 'ಸುತ್ತ ನೋಡಿ (ಕ್ಲಿಕ್ ಮಾಡಿ ಲಾಕ್)' : 'Look around (click to lock)'], ['Shift', k ? 'ಓಡಿ / ಬೂಸ್ಟ್' : 'Run / boost'], ['Space', k ? 'ಜಿಗಿಯಿರಿ / ಹ್ಯಾಂಡ್‌ಬ್ರೇಕ್' : 'Jump / handbrake'],
      ['E', k ? 'ಹತ್ತು / ಒಳಗೆ ಹೋಗು / ಖರೀದಿ' : 'Enter vehicle / building / interact'], ['H', k ? 'ಹಾರ್ನ್' : 'Horn'], ['M', k ? 'ಪೂರ್ಣ ನಕ್ಷೆ' : 'Full map'], ['J', k ? 'ಕಾರ್ಯಗಳು' : 'Missions'], ['C', k ? 'ಕ್ಯಾಮೆರಾ ದೃಷ್ಟಿ' : 'Camera view'], ['T', k ? 'ಜನರೊಂದಿಗೆ ಮಾತಾಡಿ' : 'Talk to people'], ['P / Esc', k ? 'ವಿರಾಮ' : 'Pause'],
      ['🎮', k ? 'ಎಡ ಸ್ಟಿಕ್ ಚಲನೆ · ಬಲ ಸ್ಟಿಕ್ ನೋಟ · RT/LT ವೇಗ/ಬ್ರೇಕ್ · X ಹತ್ತು · B ಹಾರ್ನ್ · Start ವಿರಾಮ' : 'L-stick move · R-stick look · RT/LT throttle/brake · X/Y interact · B horn · Start pause · Back map'],
      ['📱', k ? 'ಎಡ ಜಾಯ್‌ಸ್ಟಿಕ್ · ಬಲ ಭಾಗ ಸ್ವೈಪ್ ನೋಟ · ಬಟನ್‌ಗಳು · ಟಿಲ್ಟ್ ಮೋಡ್‌ನಲ್ಲಿ ಫೋನ್ ಬಾಗಿಸಿ ಸ್ಟೀರ್ ಮಾಡಿ' : 'Left joystick · swipe right side to look · action buttons · in Tilt mode steer by tilting the phone'],
    ];
    return '<table>' + rows.map(r => `<tr><td><kbd>${esc(r[0])}</kbd></td><td>${esc(r[1])}</td></tr>`).join('') + '</table>';
  }
  // ---------- Settings ----------
  buildSettings() {
    const G = this.G; const s = G.settings; const el = $('settingsBody'); if (!el) return;
    const sel = (id, val, opts) => `<div class="seg" id="${id}">${opts.map(([v, t]) => `<button data-v="${v}" class="${String(val) === String(v) ? 'sel' : ''}">${esc(t)}</button>`).join('')}</div>`;
    const hh = Math.floor(s.customHour), mm = Math.round((s.customHour % 1) * 60);
    el.innerHTML = `
      <section><h3>${tr(G, 'language')}</h3>${sel('sLang', G.lang, [['kn', 'ಕನ್ನಡ'], ['en', 'English'], ['hi', 'हिन्दी']])}</section>
      <section><h3>${tr(G, 'graphics')}</h3><label>${tr(G, 'quality')}</label>${sel('sQual', s.quality, [['auto', tr(G, 'auto')], ['low', tr(G, 'low')], ['medium', tr(G, 'medium')], ['high', tr(G, 'high')], ['ultra', tr(G, 'ultra')]])}
        <label><input type="checkbox" id="sFps" ${s.showFps ? 'checked' : ''}> ${tr(G, 'fps')}</label></section>
      <section><h3>${tr(G, 'time')}</h3>${sel('sTimeMode', s.timeMode, [['live', tr(G, 'live')], ['custom', tr(G, 'custom')]])}
        <label>${tr(G, 'tod')}: <b id="todVal">${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}</b></label><input type="range" id="sTod" min="0" max="23.99" step="0.05" value="${s.customHour}">
        <label>${tr(G, 'speed')}</label>${sel('sSpeed', s.timeSpeed, [[1, '×1'], [10, '×10'], [60, '×60'], [300, '×300']])}
        <label>${tr(G, 'weather')}</label>${sel('sWeather', s.weather, [['auto', tr(G, 'auto')], ['clear', tr(G, 'clear')], ['cloudy', tr(G, 'cloudy')], ['mist', tr(G, 'mist')], ['rain', tr(G, 'rain')]])}
        <label>${tr(G, 'presets')}</label><div class="seg" id="sPreset"><button data-v="morning">${tr(G, 'pMorning')}</button><button data-v="noon">${tr(G, 'pNoon')}</button><button data-v="golden">${tr(G, 'pGolden')}</button><button data-v="rain">${tr(G, 'pRain')}</button><button data-v="night">${tr(G, 'pNight')}</button></div></section>
      <section><h3>${tr(G, 'controls')}</h3><label>${tr(G, 'ctrlScheme')}</label>${sel('sCtrl', s.control, [['auto', tr(G, 'auto')], ['kbm', tr(G, 'kbm')], ['gamepad', tr(G, 'gamepad')], ['touch', tr(G, 'touch')], ['tilt', tr(G, 'tilt')]])}
        <div id="ctrlNote" class="note"></div>
        <div class="row"><button id="sTiltOn">${tr(G, 'enableTilt')}</button><button id="sTiltCal">${tr(G, 'calibrate')}</button></div>
        <label>${tr(G, 'sens')}</label><input type="range" id="sSens" min="0.3" max="2.5" step="0.1" value="${s.sens}">
        <label><input type="checkbox" id="sInv" ${s.invertY ? 'checked' : ''}> ${tr(G, 'invert')}</label></section>
      <section><h3>${tr(G, 'audio')}</h3><label>${tr(G, 'musicStyle')}</label>${sel('sMusic', s.music, [['carnatic', tr(G, 'carnatic')], ['lofi', tr(G, 'lofi')], ['off', tr(G, 'off')]])}
        <label>${tr(G, 'musicVol')}</label><input type="range" id="sMVol" min="0" max="1" step="0.05" value="${s.musicVol}">
        <label>${tr(G, 'sfxVol')}</label><input type="range" id="sSVol" min="0" max="1" step="0.05" value="${s.sfxVol}">
        <label>${tr(G, 'rideSpeed')}</label>${sel('sRide', s.rideSpeed, [[1, '×1'], [2, '×2'], [4, '×4']])}</section>
      <section><h3>${tr(G, 'wellness')}</h3><div class="row"><button id="sTest1" class="warn">${tr(G, 'test1')}</button><button id="sTest2" class="warn">${tr(G, 'test2')}</button></div><div class="note" id="playNote"></div></section>`;
    const seg = (id, fn) => el.querySelectorAll('#' + id + ' button').forEach(b => b.onclick = () => { fn(b.dataset.v); G.audio.click(); G.saveSettings(); G.applySettings(); this.buildSettings(); });
    seg('sLang', v => { G.lang = s.lang = v; this.applyLang(); });
    seg('sQual', v => s.quality = v); seg('sTimeMode', v => s.timeMode = v); seg('sSpeed', v => s.timeSpeed = +v); seg('sWeather', v => s.weather = v);
    seg('sPreset', v => { s.timeMode = 'custom'; s.timeSpeed = 1; ({ morning: () => { s.customHour = 6.6; s.weather = 'mist'; }, noon: () => { s.customHour = 14; s.weather = 'clear'; }, golden: () => { s.customHour = 18.05; s.weather = 'clear'; }, rain: () => { s.customHour = 16.5; s.weather = 'rain'; }, night: () => { s.customHour = 21.5; s.weather = 'clear'; } })[v](); G.atmo.hour = s.customHour; });
    seg('sCtrl', v => s.control = v); seg('sMusic', v => s.music = v); seg('sRide', v => s.rideSpeed = +v);
    $('sTod').oninput = e => { s.customHour = +e.target.value; s.timeMode = 'custom'; G.atmo.hour = s.customHour; const h = Math.floor(s.customHour), m = Math.round((s.customHour % 1) * 60); $('todVal').textContent = `${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; G.saveSettings(); G.applySettings(); };
    $('sSens').oninput = e => { s.sens = +e.target.value; G.saveSettings(); G.applySettings(); };
    $('sMVol').oninput = e => { s.musicVol = +e.target.value; G.saveSettings(); G.applySettings(); };
    $('sSVol').oninput = e => { s.sfxVol = +e.target.value; G.saveSettings(); G.applySettings(); };
    $('sInv').onchange = e => { s.invertY = e.target.checked; G.saveSettings(); G.applySettings(); };
    $('sFps').onchange = e => { s.showFps = e.target.checked; G.saveSettings(); G.applySettings(); };
    $('sTiltOn').onclick = async () => { const ok = await G.input.enableTilt(); s.control = 'tilt'; G.saveSettings(); G.applySettings(); this.buildSettings(); setTimeout(() => this.toast(G.input.tilt.ok ? '📱 Tilt ✓' : (G.lang === 'kn' ? 'ಈ ಸಾಧನದಲ್ಲಿ ಟಿಲ್ಟ್ ಲಭ್ಯವಿಲ್ಲ (ಫೋನ್‌ನಲ್ಲಿ HTTPS ಲಿಂಕ್ ಬಳಸಿ)' : 'Tilt not available here — open the game link on a phone (HTTPS)')), 600); };
    $('sTiltCal').onclick = () => { G.input.calibrateTilt(); this.toast('📱 ' + tr(G, 'calibrate') + ' ✓'); };
    $('sTest1').onclick = () => { this.closePanels(); this.showRest(1); };
    $('sTest2').onclick = () => { this.closePanels(); this.showRest(2); };
    const notes = { auto: G.lang === 'kn' ? 'ಸ್ವಯಂ: ಸಾಧನವನ್ನು ಪತ್ತೆ ಮಾಡುತ್ತದೆ (PC = ಕೀಬೋರ್ಡ್+ಮೌಸ್, ಫೋನ್ = ಟಚ್, ಗೇಮ್‌ಪ್ಯಾಡ್ ಸಂಪರ್ಕಿಸಿದರೆ ಜಾಯ್‌ಸ್ಟಿಕ್)' : 'Auto-detects: PC = keyboard + mouse, phone/tablet = touch, a connected gamepad = joystick.', kbm: 'WASD + mouse · E · H · M · J · Shift · Space', gamepad: G.lang === 'kn' ? 'USB / ಬ್ಲೂಟೂತ್ ಗೇಮ್‌ಪ್ಯಾಡ್ ಸಂಪರ್ಕಿಸಿ ಯಾವುದೇ ಬಟನ್ ಒತ್ತಿ' : 'Connect a USB/Bluetooth gamepad or joystick and press any button.', touch: G.lang === 'kn' ? 'ಎಡ ಜಾಯ್‌ಸ್ಟಿಕ್, ಬಲ ಸ್ವೈಪ್, ಬಟನ್‌ಗಳು' : 'On-screen joystick, swipe to look, action buttons.', tilt: G.lang === 'kn' ? 'ಫೋನ್ ಎಡ/ಬಲ ಬಾಗಿಸಿ ಸ್ಟೀರ್ ಮಾಡಿ; GAS/BRAKE ಬಟನ್ ಬಳಸಿ. ಮೊದಲು "ಟಿಲ್ಟ್ ಸಕ್ರಿಯಗೊಳಿಸಿ" ಒತ್ತಿ.' : 'Tilt the phone left/right to steer; use GAS/BRAKE buttons. Tap "Enable tilt" first.' };
    $('ctrlNote').textContent = notes[s.control] + (G.input.pad ? ' · 🎮 ' + G.input.pad.id.slice(0, 40) : '');
    this.updatePlayNote();
  }
  updatePlayNote() { const G = this.G; const n = $('playNote'); if (n && G.wellness) { const m = Math.floor(G.wellness.played / 60); n.textContent = (G.lang === 'kn' ? 'ನಿರಂತರ ಆಟದ ಸಮಯ: ' : 'Continuous play: ') + m + ' min · ' + (G.lang === 'kn' ? '60 ನಿಮಿಷ ಮತ್ತು 120 ನಿಮಿಷದಲ್ಲಿ ವಿರಾಮ ಜ್ಞಾಪನೆ' : 'break reminders at 60 and 120 minutes'); } }
  // ---------- panels ----------
  closePanels() { for (const id of ['settings', 'mapScreen', 'missionsScreen', 'pauseMenu', 'shop', 'metroUI']) $(id).hidden = true; this.G.paused = !!this.G.restOpen; }
  anyPanel() { return ['settings', 'mapScreen', 'missionsScreen', 'pauseMenu', 'shop', 'metroUI', 'restAlert', 'breakScr', 'title'].some(id => !$(id).hidden); }
  togglePause(force) {
    const G = this.G; const el = $('pauseMenu'); const open = force ?? el.hidden;
    if (open && this.anyPanel() && el.hidden) { this.closePanels(); return; }
    el.hidden = !open; G.paused = open; if (open) { document.exitPointerLock && document.exitPointerLock(); }
  }
  openSettings() { $('settings').hidden = false; this.buildSettings(); this.G.paused = true; }
  toggleMap(force) { const G = this.G; const el = $('mapScreen'); const open = force ?? el.hidden; if (open) { this.closePanels(); this.mapView.cx = G.player.pos.x; this.mapView.cz = G.player.pos.z; this.mapView.scale = 0.09; document.exitPointerLock && document.exitPointerLock(); } el.hidden = !open; G.paused = open; if (open) { this.sizeMap(); this.drawMap(); this.buildTravel(); } }
  toggleMissions(force) {
    const G = this.G; const el = $('missionsScreen'); const open = force ?? el.hidden; if (open) this.closePanels(); el.hidden = !open; G.paused = open; if (!open) return;
    document.exitPointerLock && document.exitPointerLock();
    $('missionList').innerHTML = MISSIONS.map(m => { const done = G.save.missions.includes(m.id), act = missionState.active === m; return `<div class="mcard ${done ? 'done' : ''}"><div><b>${esc(m[G.lang])}</b><small>${esc(m.steps.map(s => s[G.lang]).join(' → '))}</small></div><div class="mr"><span>₹${m.reward}</span><button data-m="${m.id}" ${act ? 'disabled' : ''}>${act ? tr(G, 'active') : done ? '↻ ' + tr(G, 'start') : tr(G, 'start')}</button></div></div>`; }).join('');
    $('missionList').querySelectorAll('button[data-m]').forEach(b => b.onclick = () => { startMission(G, b.dataset.m); G.audio.click(); this.toggleMissions(false); });
  }
  // ---------- HUD ----------
  toast(msg, ms = 3200) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; $('toasts').appendChild(el); setTimeout(() => el.classList.add('out'), ms); setTimeout(() => el.remove(), ms + 500); while ($('toasts').children.length > 4) $('toasts').firstChild.remove(); }
  bigMessage(a, b) { $('bigA').textContent = a; $('bigB').textContent = b; $('bigMsg').hidden = false; setTimeout(() => $('bigMsg').hidden = true, 4500); }
  prompt(text) { const p = $('prompt'); if (!text) { p.hidden = true; return; } p.hidden = false; p.innerHTML = text; }
  rideInfo(st, leg) { const G = this.G; const L = LINES.find(l => l.id === leg.line); $('rideInfo').hidden = false; $('rideLine').textContent = name(G, L); $('rideLine').style.background = L.css; $('rideNext').textContent = tr(G, 'next') + ': ' + (G.lang === 'en' ? st.en : st.kn); }
  rideEnd() { $('rideInfo').hidden = true; }
  updateHUD(G, dt) {
    const P = G.player.pos;
    const { d, inside } = districtAt(P.x, P.z);
    const area = G.inside ? G.flags.lastEnter : (inside ? d : null);
    const key = area ? area.kn : '—';
    if (key !== this.lastArea) {
      this.lastArea = key;
      const city = CITIES[cityAt(P.x, P.z)];
      $('areaKn').textContent = area ? area.kn.split(' (')[0] : (city ? city.kn : 'ಬೆಂಗಳೂರು–ಮೈಸೂರು ಹೆದ್ದಾರಿ');
      $('areaEn').textContent = area ? (G.lang === 'hi' ? (area.hi || area.en) : area.en) : (city ? city.en : 'BLR–Mysuru Highway');
      if (!G.inside && inside && d && !G.save.discovered.includes(d.id)) { G.save.discovered.push(d.id); this.toast('📍 ' + tr(G, 'newArea') + ': ' + d.kn + ' · ' + d.en); G.audio.success(); G.saveGame(); }
    }
    const h = G.atmo.hour; const hh = Math.floor(h), mm = Math.floor((h % 1) * 60);
    $('time').textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    $('wIcon').textContent = G.atmo.rain > 0.3 ? '🌧' : G.atmo.fogBoost > 0.3 ? '🌫' : G.atmo.night > 0.5 ? '🌙' : G.atmo.cloud > 0.5 ? '⛅' : '☀️';
    $('money').textContent = G.save.money.toLocaleString('en-IN'); $('energy').textContent = Math.round(G.save.energy);
    $('energyBar').style.width = G.save.energy + '%';
    const pm = Math.floor(G.wellness.played / 60); $('playtime').textContent = `${Math.floor(pm / 60)}:${String(pm % 60).padStart(2, '0')}`;
    const v = G.driving; $('speedo').hidden = !v;
    if (v) { $('spd').textContent = Math.round(Math.abs(v.speed) * 3.6); $('vname').textContent = (G.lang === 'en' ? v.spec.en : v.spec.kn); $('plate').textContent = v.plate || '—'; $('plate').className = v.spec.commercial ? 'yellow' : ''; }
    const st = stepText(G); $('mission').hidden = !st;
    if (st) { $('mTitle').textContent = '🎯 ' + st.title; $('mText').textContent = st.text; $('mTime').textContent = st.time ? '⏱ ' + Math.floor(st.time / 60) + ':' + String(Math.floor(st.time % 60)).padStart(2, '0') : ''; const tg = currentTarget(); $('mDist').textContent = tg ? Math.round(Math.hypot(tg.x - P.x, tg.z - P.z)) + ' m' : ''; }
    this.drawMinimap(G);
  }
  drawMinimap(G) {
    const c = this.mm, cv = c.canvas; const W = cv.width, H = cv.height; const P = G.player.pos; const R = G.driving ? 420 : 260; const s = (W / 2) / R;
    c.save(); c.clearRect(0, 0, W, H); c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#2f4a2c'; c.fillRect(0, 0, W, H);
    c.translate(W / 2, H / 2); c.rotate(G.camYaw + Math.PI); c.scale(s, s); c.translate(-P.x, -P.z);
    c.fillStyle = '#2d6f86'; for (const L of LAKES) { if (Math.abs(L.p[0] - P.x) > R + L.rx || Math.abs(L.p[1] - P.z) > R + L.rz) continue; c.beginPath(); c.ellipse(L.p[0], L.p[1], L.rx, L.rz, 0, 0, 7); c.fill(); }
    for (const d of DISTRICTS) if (d.grid && Math.abs(d.p[0] - P.x) < R + 300 && Math.abs(d.p[1] - P.z) < R + 300) { const sz = d.grid * d.block; c.fillStyle = '#5a5850'; c.fillRect(d.p[0] - sz / 2, d.p[1] - sz / 2, sz, sz); }
    c.lineCap = 'round';
    for (const L of ALL_LINES) { c.strokeStyle = L.major ? '#e8d9a8' : '#c9c4b8'; c.lineWidth = L.w; c.beginPath(); let started = false; for (const p of L.pts) { if (!started) { c.moveTo(p[0], p[1]); started = true; } else c.lineTo(p[0], p[1]); } c.stroke(); }
    for (const L of metro.lines) { c.strokeStyle = L.css; c.lineWidth = 5; c.beginPath(); const pts = L.curve.getSpacedPoints(120); pts.forEach((p, i) => i ? c.lineTo(p.x, p.z) : c.moveTo(p.x, p.z)); c.stroke(); }
    for (const e of ENTRANCES) { if (Math.abs(e.x - P.x) > R || Math.abs(e.z - P.z) > R) continue; c.fillStyle = e.kind === 'metro' ? '#b06ad6' : '#ffd200'; c.beginPath(); c.arc(e.x, e.z, 5, 0, 7); c.fill(); }
    const tg = currentTarget(); if (tg) { c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(tg.x, tg.z, 9, 0, 7); c.fill(); }
    for (const v of G.vehicles) { if (Math.abs(v.x - P.x) > R || Math.abs(v.z - P.z) > R) continue; c.fillStyle = v.type === 'auto' ? '#f5c400' : '#9fd3ff'; c.fillRect(v.x - 3, v.z - 3, 6, 6); }
    c.restore();
    // edge marker for target
    if (tg) { const dx = tg.x - P.x, dz = tg.z - P.z, ca = Math.cos(G.camYaw), sa = Math.sin(G.camYaw); const sx = -dx * ca + dz * sa, sy = -dx * sa - dz * ca; const L = Math.hypot(sx, sy) || 1; const r = Math.min(W / 2 - 8, L * s); c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(W / 2 + sx / L * r, H / 2 + sy / L * r, 5, 0, 7); c.fill(); }
    // player arrow
    c.save(); c.translate(W / 2, H / 2); c.rotate(-(G.playerYawWorld - G.camYaw)); c.fillStyle = '#fff'; c.strokeStyle = '#c8102e'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 7); c.lineTo(0, 3); c.lineTo(-6, 7); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(255,210,0,0.9)'; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, 7); c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.fillText('N', W / 2 + Math.sin(-G.camYaw - Math.PI) * (W / 2 - 12), H / 2 - Math.cos(-G.camYaw - Math.PI) * (W / 2 - 12) + 4);
  }
  // ---------- full map ----------
  sizeMap() { const cv = $('mapCanvas'); const r = cv.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; this.mapDpr = dpr; }
  w2s(x, z) { const cv = $('mapCanvas'); return [(x - this.mapView.cx) * this.mapView.scale * this.mapDpr + cv.width / 2, (z - this.mapView.cz) * this.mapView.scale * this.mapDpr + cv.height / 2]; }
  drawMap() {
    const G = this.G; const c = this.mc, cv = c.canvas; const sc = this.mapView.scale * this.mapDpr;
    c.fillStyle = '#26402a'; c.fillRect(0, 0, cv.width, cv.height);
    c.save(); c.translate(cv.width / 2, cv.height / 2); c.scale(sc, sc); c.translate(-this.mapView.cx, -this.mapView.cz);
    for (const H of HILLS) { const g = c.createRadialGradient(H.p[0], H.p[1], 0, H.p[0], H.p[1], H.s * 2.2); g.addColorStop(0, 'rgba(140,120,80,0.9)'); g.addColorStop(1, 'rgba(140,120,80,0)'); c.fillStyle = g; c.beginPath(); c.arc(H.p[0], H.p[1], H.s * 2.2, 0, 7); c.fill(); }
    c.fillStyle = '#2d6f86'; for (const L of LAKES) { c.beginPath(); c.ellipse(L.p[0], L.p[1], L.rx, L.rz, 0, 0, 7); c.fill(); }
    for (const d of DISTRICTS) { c.fillStyle = d.type === 'park' ? 'rgba(60,140,60,0.6)' : d.type === 'airport' ? 'rgba(150,150,160,0.5)' : 'rgba(90,88,80,0.65)'; c.beginPath(); c.arc(d.p[0], d.p[1], d.r, 0, 7); c.fill(); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const L of ALL_LINES) { c.strokeStyle = L.major ? '#f1dfa0' : '#c9c4b8'; c.lineWidth = Math.max(L.w, 2.2 / sc); c.beginPath(); L.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
    for (const L of metro.lines) { c.strokeStyle = L.css; c.lineWidth = Math.max(6, 3 / sc); c.setLineDash(L.rail ? [20 / sc, 10 / sc] : []); c.beginPath(); L.curve.getSpacedPoints(200).forEach((p, i) => i ? c.lineTo(p.x, p.z) : c.moveTo(p.x, p.z)); c.stroke(); }
    c.setLineDash([]);
    c.restore();
    // labels in screen space
    c.textAlign = 'center'; const fs = 13 * this.mapDpr;
    for (const d of DISTRICTS) { const [x, y] = this.w2s(d.p[0], d.p[1]); if (x < -100 || y < -50 || x > cv.width + 100 || y > cv.height + 50) continue; const known = G.save.discovered.includes(d.id);
      c.font = `700 ${fs}px "Noto Sans Kannada",sans-serif`; c.fillStyle = known ? '#ffd200' : 'rgba(255,255,255,0.75)'; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.lineWidth = 4; const n1 = (G.lang === 'en' ? d.en : G.lang === 'hi' ? d.hi : d.kn.split(' (')[0]); c.strokeText(n1, x, y); c.fillText(n1, x, y);
      if (G.lang === 'kn') { c.font = `500 ${fs * 0.78}px sans-serif`; c.fillStyle = 'rgba(255,255,255,0.8)'; c.strokeText(d.en, x, y + fs); c.fillText(d.en, x, y + fs); } }
    if (this.mapView.scale > 0.12) for (const p of POIS) { const [x, y] = this.w2s(p.x, p.z); if (x < 0 || y < 0 || x > cv.width || y > cv.height) continue; c.fillStyle = p.color || '#ff8c3b'; c.beginPath(); c.arc(x, y, 4 * this.mapDpr, 0, 7); c.fill(); c.font = `600 ${fs * 0.75}px "Noto Sans Kannada",sans-serif`; c.fillStyle = '#fff'; c.fillText(G.lang === 'en' ? p.en : p.kn, x, y - 7 * this.mapDpr); }
    const tg = currentTarget(); if (tg) { const [x, y] = this.w2s(tg.x, tg.z); c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x, y, 9 * this.mapDpr, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillText('🎯', x, y - 12 * this.mapDpr); }
    const [px, py] = this.w2s(G.player.pos.x, G.player.pos.z); c.save(); c.translate(px, py); c.rotate(-G.playerYawWorld + Math.PI); c.fillStyle = '#fff'; c.strokeStyle = '#c8102e'; c.lineWidth = 3; c.beginPath(); const k = this.mapDpr; c.moveTo(0, -12 * k); c.lineTo(8 * k, 9 * k); c.lineTo(0, 4 * k); c.lineTo(-8 * k, 9 * k); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  mapClick(e) {
    const G = this.G; const cv = $('mapCanvas'); const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) * this.mapDpr, y = (e.clientY - r.top) * this.mapDpr;
    let best = null, bd = 30 * this.mapDpr; for (const d of DISTRICTS) { const [sx, sy] = this.w2s(d.p[0], d.p[1]); const dd = Math.hypot(sx - x, sy - y); if (dd < bd) { bd = dd; best = d; } }
    if (best) this.travelTo(best);
  }
  buildTravel() {
    const G = this.G; const list = $('travelList');
    const group = (city, label) => `<h4>${label}</h4>` + DISTRICTS.filter(d => d.city === city).map(d => `<button data-d="${d.id}" class="${G.save.discovered.includes(d.id) ? 'known' : ''}">${esc(G.lang === 'en' ? d.en : d.kn.split(' (')[0])}</button>`).join('');
    list.innerHTML = `<p class="note">${tr(G, 'discovered')}: <b>${G.save.discovered.length}/${DISTRICTS.length}</b></p>` + group('blr', 'ಬೆಂಗಳೂರು · Bengaluru') + group('route', 'ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ · Corridor') + group('mys', 'ಮೈಸೂರು · Mysuru');
    list.querySelectorAll('button[data-d]').forEach(b => b.onclick = () => this.travelTo(DIST[b.dataset.d]));
  }
  travelTo(d) { const G = this.G; G.teleport(d); this.toggleMap(false); this.toast('🚀 ' + d.kn + ' · ' + d.en); }
  // ---------- shop ----------
  openShop(items, title) {
    const G = this.G; $('shop').hidden = false; G.paused = true; document.exitPointerLock && document.exitPointerLock();
    $('shopTitle').textContent = title;
    const render = () => { $('shopMoney').textContent = '₹' + G.save.money.toLocaleString('en-IN');
      $('shopList').innerHTML = items.map((it, i) => `<div class="item"><div><b>${esc(it[0])}</b><small>${esc(it[1])}${it[3] ? ' · ⚡+' + it[3] : ''}</small></div><button data-i="${i}">₹${it[2]}</button></div>`).join('');
      $('shopList').querySelectorAll('button').forEach(b => b.onclick = () => { const it = items[+b.dataset.i]; if (G.buy(it)) { this.toast('🛍 ' + tr(G, 'bought') + ': ' + it[0]); render(); } else { this.toast('💸 ' + tr(G, 'poor')); G.audio.fail(); } }); };
    render();
  }
  closeShop() { $('shop').hidden = true; this.G.paused = false; }
  // ---------- metro ----------
  openMetro(e) {
    const G = this.G; $('metroUI').hidden = false; G.paused = true; document.exitPointerLock && document.exitPointerLock();
    const from = e.station; const st = metro.stations[from];
    $('metroFrom').textContent = (G.lang === 'en' ? st.en : st.kn);
    $('metroList').innerHTML = LINES.map(L => `<div class="mline"><h4 style="border-color:${L.css}"><i style="background:${L.css}"></i>${esc(name(G, L))}</h4>` + L.stations.filter(s => s !== from).map(s => { const r = planRoute(from, s); if (!r) return ''; const S = metro.stations[s]; return `<button data-s="${s}"><span>${esc(G.lang === 'en' ? S.en : S.kn)}</span><small>${r.stops} ${G.lang === 'kn' ? 'ನಿಲ್ದಾಣ' : 'stops'}${r.legs.length > 1 ? ' · 🔁' : ''} · ₹${r.fare}</small></button>`; }).join('') + '</div>').join('');
    $('metroList').querySelectorAll('button[data-s]').forEach(b => b.onclick = () => { const r = planRoute(from, b.dataset.s); if (G.save.money < r.fare) { this.toast('💸 ' + tr(G, 'poor')); return; } G.save.money -= r.fare; G.audio.coin(); this.closeMetro(); G.beginRide(r); });
  }
  closeMetro() { $('metroUI').hidden = true; this.G.paused = false; }
  talk() { const G = this.G; const arr = PED_LINES[G.lang] || PED_LINES.en; const i = Math.floor(Math.random() * arr.length); this.toast('💬 ' + arr[i] + (G.lang !== 'kn' ? '' : ' · ' + PED_LINES.en[i])); }
  // ---------- wellness ----------
  tickWellness(G, realDt) {
    const W = G.wellness; if (document.hidden || !G.started) return;
    W.played += realDt;
    if (!W.shown1 && W.played >= 3600) { W.shown1 = true; this.showRest(1); }
    else if (!W.shown2 && W.played >= 7200) { W.shown2 = true; W.nextStrong = 7200 + 1800; this.showRest(2); }
    else if (W.shown2 && W.played >= W.nextStrong) { W.nextStrong += 1800; this.showRest(2); }
  }
  showRest(level) {
    const G = this.G; G.restOpen = true; G.paused = true; document.exitPointerLock && document.exitPointerLock();
    const el = $('restAlert'); el.hidden = false; el.className = 'screen rest lvl' + level;
    $('restIcon').textContent = level === 1 ? '⏰' : '🧘';
    $('restTitle').textContent = level === 1 ? (G.lang === 'kn' ? '1 ಗಂಟೆ ಆಯಿತು' : G.lang === 'hi' ? '1 घंटा हो गया' : '1 hour of play') : tr(G, 'r2t');
    $('restLocal').textContent = level === 1 ? T.r1[LI[G.lang]] : T.r2[LI[G.lang]];
    $('restEn').textContent = level === 1 ? 'You have been playing for 1 hour. Please stop and take a rest.' : 'You have been playing for 2 hours. Please step away from the screen, rest your eyes, stretch, and hydrate.';
    $('restEn').hidden = G.lang === 'en' && level === 1 ? true : false;
    $('restTips').innerHTML = level === 2 ? ['👀 20-20-20: ' + (G.lang === 'kn' ? '20 ಅಡಿ ದೂರ 20 ಸೆಕೆಂಡ್ ನೋಡಿ' : 'look 20 ft away for 20 s'), '🤸 ' + (G.lang === 'kn' ? 'ಕುತ್ತಿಗೆ, ಭುಜ, ಬೆನ್ನು ಸ್ಟ್ರೆಚ್ ಮಾಡಿ' : 'Stretch neck, shoulders and back'), '💧 ' + (G.lang === 'kn' ? 'ಒಂದು ಲೋಟ ನೀರು ಕುಡಿಯಿರಿ' : 'Drink a glass of water'), '🚶 ' + (G.lang === 'kn' ? 'ಸ್ವಲ್ಪ ನಡೆಯಿರಿ' : 'Take a short walk')].map(t => `<li>${esc(t)}</li>`).join('') : '';
    $('restBreak').textContent = tr(G, 'takeBreak'); $('restKeep').textContent = tr(G, 'keep');
    G.audio.chime();
  }
  closeRest() { $('restAlert').hidden = true; this.G.restOpen = false; this.G.paused = this.anyPanel(); }
  startBreak() {
    const G = this.G; $('restAlert').hidden = true; G.restOpen = false; $('breakScr').hidden = false; G.paused = true;
    $('breakTxt').textContent = tr(G, 'breakOn'); $('breakBack').textContent = tr(G, 'back');
    let left = 300; clearInterval(this.bt); const tick = () => { $('breakTimer').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; if (left-- <= 0) clearInterval(this.bt); }; tick(); this.bt = setInterval(tick, 1000);
  }
  fullscreen() { try { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else document.exitFullscreen(); } catch (e) { } }
}
