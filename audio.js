// NAMMA BENGALURU 360 — Web Audio: procedural background music, engines, horns & ambience (no audio files)
export class AudioEngine {
  constructor() { this.ctx = null; this.style = 'carnatic'; this.mood = 'title'; this.musicVol = 0.5; this.sfxVol = 0.8; this.step = 0; this.started = false; this.scene = 'outdoor'; this.rain = 0; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = 0.9; this.master.connect(c.destination);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(this.master);
    this.music = c.createGain(); this.music.gain.value = this.musicVol * 0.55; this.music.connect(comp);
    this.sfx = c.createGain(); this.sfx.gain.value = this.sfxVol; this.sfx.connect(comp);
    this.amb = c.createGain(); this.amb.gain.value = this.sfxVol * 0.5; this.amb.connect(comp);
    // reverb (synthetic impulse)
    this.verb = c.createConvolver(); const len = c.sampleRate * 2.2; const ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    this.verb.buffer = ir; this.verbGain = c.createGain(); this.verbGain.gain.value = 0.28; this.verb.connect(this.verbGain); this.verbGain.connect(this.music);
    // noise buffers
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const nd = this.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.brown = c.createBuffer(1, c.sampleRate * 4, c.sampleRate); const bd = this.brown.getChannelData(0); let last = 0; for (let i = 0; i < bd.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = last * 3.5; }
    // ambience loops
    this.cityAmb = this.loopNoise(this.brown, 'lowpass', 380, 0.0); this.rainAmb = this.loopNoise(this.noise, 'bandpass', 2400, 0.0, 0.6);
    this.engineSetup();
    this.nextTime = c.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 40);
    this.started = true;
  }
  loopNoise(buf, type, freq, gain, q = 0.7) {
    const c = this.ctx; const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = c.createGain(); g.gain.value = gain; s.connect(f); f.connect(g); g.connect(this.amb); s.start(); return g;
  }
  setVolumes(m, s) { this.musicVol = m; this.sfxVol = s; if (!this.ctx) return; this.music.gain.setTargetAtTime(m * 0.55, this.ctx.currentTime, 0.2); this.sfx.gain.setTargetAtTime(s, this.ctx.currentTime, 0.2); this.amb.gain.setTargetAtTime(s * 0.5, this.ctx.currentTime, 0.2); }
  setStyle(st) { this.style = st; }
  setMood(m) { this.mood = m; }
  setScene(s) { this.scene = s; }
  setAmbience(city, rain, inside) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    this.cityAmb.gain.setTargetAtTime(inside ? 0.03 : city * 0.22, t, 0.5);
    this.rainAmb.gain.setTargetAtTime(inside ? rain * 0.04 : rain * 0.35, t, 0.5);
  }
  // ---------- music ----------
  schedule() {
    if (!this.ctx) return; const c = this.ctx;
    while (this.nextTime < c.currentTime + 0.15) { this.playStep(this.nextTime, this.step); this.step++; this.nextTime += this.stepDur(); }
  }
  stepDur() { const bpm = this.mood === 'night' ? 66 : this.mood === 'pub' ? 104 : this.style === 'lofi' ? 78 : 84; return 60 / bpm / 2; }
  playStep(t, step) {
    if (this.style === 'off' || this.musicVol <= 0.001) return;
    const s16 = step % 16; const bar = Math.floor(step / 16);
    const Sa = 146.83; const note = (semi) => Sa * Math.pow(2, semi / 12);
    if (this.style === 'carnatic' && this.mood !== 'pub') {
      const scale = this.mood === 'night' || this.scene === 'temple' ? [0, 3, 5, 8, 10] : [0, 2, 4, 7, 9]; // Hindolam (night) / Mohanam (day)
      // tanpura cycle
      if (s16 % 4 === 0) { const tp = [7 - 12, 12 - 12, 12 - 12, 0 - 12][(s16 / 4) | 0]; this.tanpura(t, note(tp)); }
      // melody (veena-like plucks with gamaka)
      this.mi = this.mi ?? 5;
      const dens = this.mood === 'night' ? 0.32 : this.mood === 'title' ? 0.5 : 0.45;
      if (Math.random() < dens || s16 === 0) {
        this.mi = Math.max(0, Math.min(11, this.mi + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        const oct = Math.floor(this.mi / 5), deg = scale[this.mi % 5]; this.veena(t, note(deg + oct * 12), s16 % 8 === 0 ? 0.9 : 0.6);
      }
      // mridangam (adi talam feel)
      if (this.mood !== 'title' || bar % 2) {
        if ([0, 6, 8, 12].includes(s16)) this.thom(t, 0.7);
        if ([2, 4, 10, 14].includes(s16)) this.tha(t, 0.45);
        if (s16 % 2 === 1 && Math.random() < 0.35) this.tha(t, 0.15);
      }
      if (this.mood === 'title' && s16 === 0 && bar % 4 === 0) this.bellTone(t, note(24), 0.2);
    } else {
      // lo-fi Bengaluru beat
      const chords = [[2, 5, 9, 12, 16], [9, 13, 16, 19, 23], [2, 6, 9, 13, 16], [-1, 2, 6, 9, 13]]; // Em9 A13 Dmaj9 Bm9 (rel. D)
      const ch = chords[bar % 4];
      if (s16 === 0) ch.forEach((n, i) => this.epiano(t + i * 0.012, note(n), 0.16, this.stepDur() * 15));
      if (s16 === 8 && Math.random() < 0.6) this.epiano(t, note(ch[2] + 12), 0.1, this.stepDur() * 4);
      if (s16 % 8 === 0 || s16 === 11) this.kick(t, 0.8);
      if (s16 === 4 || s16 === 12) this.snare(t, 0.35);
      if (s16 % 2 === 0) this.hat(t, s16 % 4 === 2 ? 0.12 : 0.07);
      if (Math.random() < 0.18) { const sc = [0, 2, 4, 7, 9, 12, 14]; this.veena(t, note(sc[Math.floor(Math.random() * sc.length)] + 12), 0.35); }
      if (s16 === 0) this.crackle(t, this.stepDur() * 16);
    }
  }
  env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  veena(t, f, v = 0.6) {
    const c = this.ctx; const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'sine'; lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(700, t + 0.6);
    o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.07); o2.frequency.value = f * 2;
    this.env(g, t, 0.006, 0.12 * v, 0.9); o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.music); g.connect(this.verb);
    o.start(t); o2.start(t); o.stop(t + 1); o2.stop(t + 1);
  }
  tanpura(t, f) {
    const c = this.ctx; const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f * 1.003; lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 2;
    this.env(g, t, 0.03, 0.05, 2.2); o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.music); g.connect(this.verb); o.start(t); o2.start(t); o.stop(t + 2.4); o2.stop(t + 2.4);
  }
  thom(t, v) { const c = this.ctx; const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.25); this.env(g, t, 0.004, 0.5 * v, 0.35); o.connect(g); g.connect(this.music); o.start(t); o.stop(t + 0.45); }
  tha(t, v) { const c = this.ctx; const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 3; const g = c.createGain(); this.env(g, t, 0.002, 0.6 * v, 0.09); s.connect(f); f.connect(g); g.connect(this.music); s.start(t, Math.random()); s.stop(t + 0.15);
    const o = c.createOscillator(), g2 = c.createGain(); o.frequency.value = 520; this.env(g2, t, 0.002, 0.12 * v, 0.12); o.connect(g2); g2.connect(this.music); o.start(t); o.stop(t + 0.15); }
  epiano(t, f, v, dur) { const c = this.ctx; const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2.001; const g2 = c.createGain(); g2.gain.value = 0.25; this.env(g, t, 0.01, v, dur); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(this.music); g.connect(this.verb); o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1); }
  kick(t, v) { const c = this.ctx; const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.18); this.env(g, t, 0.003, 0.7 * v, 0.3); o.connect(g); g.connect(this.music); o.start(t); o.stop(t + 0.4); }
  snare(t, v) { const c = this.ctx; const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200; const g = c.createGain(); this.env(g, t, 0.002, v, 0.16); s.connect(f); f.connect(g); g.connect(this.music); g.connect(this.verb); s.start(t, Math.random()); s.stop(t + 0.25); }
  hat(t, v) { const c = this.ctx; const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const g = c.createGain(); this.env(g, t, 0.001, v, 0.04); s.connect(f); f.connect(g); g.connect(this.music); s.start(t, Math.random()); s.stop(t + 0.08); }
  crackle(t, dur) { const c = this.ctx; for (let i = 0; i < 10; i++) { const tt = t + Math.random() * dur; const s = c.createBufferSource(); s.buffer = this.noise; const g = c.createGain(); this.env(g, tt, 0.001, 0.03, 0.01); s.connect(g); g.connect(this.music); s.start(tt, Math.random()); s.stop(tt + 0.02); } }
  bellTone(t, f, v) { const c = this.ctx; for (const [m, a] of [[1, 1], [2.76, 0.5], [5.4, 0.25]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; this.env(g, t, 0.003, v * a * 0.3, 2.5); o.connect(g); g.connect(this.sfx); g.connect(this.verb); o.start(t); o.stop(t + 2.6); } }
  // ---------- SFX ----------
  now() { return this.ctx ? this.ctx.currentTime : 0; }
  tone(f, type, dur, v, f2) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime; const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); this.env(g, t, 0.005, v, dur); o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + dur + 0.05); }
  click() { this.tone(880, 'sine', 0.06, 0.08); }
  coin() { this.tone(1320, 'square', 0.08, 0.06); setTimeout(() => this.tone(1760, 'square', 0.18, 0.06), 80); }
  success() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 'triangle', 0.25, 0.12), i * 110)); }
  fail() { [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, 'sawtooth', 0.3, 0.06), i * 160)); }
  chime() { [659, 523, 392].forEach((f, i) => setTimeout(() => this.tone(f, 'sine', 0.6, 0.12), i * 260)); }
  bell() { if (this.ctx) this.bellTone(this.ctx.currentTime, 880, 1.2); }
  crash(v) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime; const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const g = c.createGain(); this.env(g, t, 0.002, Math.min(0.8, v / 30), 0.35); s.connect(f); f.connect(g); g.connect(this.sfx); s.start(t); s.stop(t + 0.5); }
  thunder() { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + 0.3 + Math.random(); const s = c.createBufferSource(); s.buffer = this.brown; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.5); s.connect(f); f.connect(g); g.connect(this.amb); s.start(t); s.stop(t + 3.6); }
  bird() { if (!this.ctx) return; const c = this.ctx, t = c.currentTime; for (let i = 0; i < 3; i++) { const o = c.createOscillator(), g = c.createGain(); const tt = t + i * 0.12; o.frequency.setValueAtTime(3000 + Math.random() * 1500, tt); o.frequency.exponentialRampToValueAtTime(2200 + Math.random() * 800, tt + 0.08); this.env(g, tt, 0.005, 0.025, 0.08); o.connect(g); g.connect(this.amb); o.start(tt); o.stop(tt + 0.12); } }
  horn(kind = 'car', vol = 1) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime; const v = 0.12 * vol;
    const beep = (tt, fr, dur, type = 'square') => { for (const f of fr) { const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(v, tt + 0.01); g.gain.setValueAtTime(v, tt + dur - 0.03); g.gain.exponentialRampToValueAtTime(0.0001, tt + dur); o.connect(lp); lp.connect(g); g.connect(this.sfx); o.start(tt); o.stop(tt + dur + 0.02); } };
    if (kind === 'auto') { beep(t, [520, 640], 0.12); beep(t + 0.17, [520, 640], 0.12); }
    else if (kind === 'bus') { beep(t, [233, 294], 0.6, 'sawtooth'); }
    else if (kind === 'bike') { beep(t, [740], 0.18); beep(t + 0.24, [740], 0.18); }
    else if (kind === 'bell') { this.bellTone(t, 1800, 0.35); this.bellTone(t + 0.15, 1800, 0.3); }
    else beep(t, [420, 520], 0.35);
  }
  engineSetup() {
    const c = this.ctx; this.eng = { o: c.createOscillator(), o2: c.createOscillator(), lp: c.createBiquadFilter(), g: c.createGain(), am: c.createGain(), lfo: c.createOscillator() };
    const e = this.eng; e.o.type = 'sawtooth'; e.o2.type = 'square'; e.lp.type = 'lowpass'; e.lp.frequency.value = 600; e.g.gain.value = 0;
    e.lfo.frequency.value = 18; const lg = c.createGain(); lg.gain.value = 0.5; e.lfo.connect(lg); lg.connect(e.am.gain); e.am.gain.value = 0.6;
    e.o.connect(e.lp); e.o2.connect(e.lp); e.lp.connect(e.am); e.am.connect(e.g); e.g.connect(this.sfx); e.o.start(); e.o2.start(); e.lfo.start();
  }
  engine(type, speed01, throttle, on) {
    if (!this.ctx || !this.eng) return; const e = this.eng, t = this.ctx.currentTime;
    const base = { auto: 48, bike: 70, car: 42, suv: 38, bus: 30, intercity: 32, cycle: 0, tonga: 0 }[type] ?? 40;
    if (!on || !base) { e.g.gain.setTargetAtTime(0, t, 0.1); return; }
    const f = base * (1 + speed01 * 2.4 + throttle * 0.3);
    e.o.frequency.setTargetAtTime(f, t, 0.05); e.o2.frequency.setTargetAtTime(f * (type === 'auto' ? 0.5 : 1.01), t, 0.05);
    e.lfo.frequency.setTargetAtTime(type === 'auto' ? 9 + speed01 * 20 : 25 + speed01 * 40, t, 0.1);
    e.lp.frequency.setTargetAtTime(400 + speed01 * 1600 + throttle * 400, t, 0.1);
    e.g.gain.setTargetAtTime(type === 'bus' ? 0.12 : 0.09, t, 0.1);
  }
}
