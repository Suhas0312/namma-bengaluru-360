// NAMMA BENGALURU 360 — unified input: Keyboard+Mouse, Gamepad/Joystick, Touch, Tilt (device motion)
export class Input {
  constructor() {
    this.keys = new Set(); this.edges = new Set(); this.scheme = 'auto';
    this.look = { x: 0, y: 0 }; this.zoom = 0; this.sens = 1; this.invertY = false;
    this.isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.joy = { x: 0, y: 0, id: null }; this.lookTouch = { id: null, x: 0, y: 0 };
    this.btn = {}; this.tilt = { ok: false, x: 0, y: 0, calX: 0, calY: 0, raw: [0, 0] }; this.pad = null; this.padPrev = [];
    this.locked = false;
  }
  resolved() {
    if (this.scheme !== 'auto') return this.scheme;
    if (this.pad) return 'gamepad';
    return this.isTouch ? 'touch' : 'kbm';
  }
  attach(canvas) {
    this.canvas = canvas;
    addEventListener('keydown', e => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      const k = e.code; if (!this.keys.has(k)) this.edges.add(k); this.keys.add(k);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault();
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    canvas.addEventListener('click', () => { if (this.resolved() === 'kbm' && this.allowLock && !this.locked) { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { } } });
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === canvas; });
    let drag = false, lx = 0, ly = 0;
    canvas.addEventListener('mousedown', e => { drag = true; lx = e.clientX; ly = e.clientY; });
    addEventListener('mouseup', () => drag = false);
    addEventListener('mousemove', e => {
      if (this.locked) { this.look.x += e.movementX * 0.0025 * this.sens; this.look.y += e.movementY * 0.0025 * this.sens; }
      else if (drag && !this.isTouch) { this.look.x += (e.clientX - lx) * 0.004 * this.sens; this.look.y += (e.clientY - ly) * 0.004 * this.sens; lx = e.clientX; ly = e.clientY; }
    });
    canvas.addEventListener('wheel', e => { this.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    addEventListener('gamepadconnected', e => { this.pad = e.gamepad; this.onPad && this.onPad(e.gamepad.id); });
    addEventListener('gamepaddisconnected', () => { this.pad = null; });
    this.buildTouch();
    addEventListener('deviceorientation', e => {
      if (e.gamma == null) return; this.tilt.ok = true;
      const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      let x, y; if (ang === 90) { x = e.beta; y = -e.gamma; } else if (ang === -90 || ang === 270) { x = -e.beta; y = e.gamma; } else { x = e.gamma; y = e.beta - 45; }
      this.tilt.raw = [x, y]; this.tilt.x = Math.max(-1, Math.min(1, (x - this.tilt.calX) / 28)); this.tilt.y = Math.max(-1, Math.min(1, -(y - this.tilt.calY) / 25));
    });
  }
  async enableTilt() {
    try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); return r === 'granted'; } return true; } catch (e) { return false; }
  }
  calibrateTilt() { this.tilt.calX = this.tilt.raw[0]; this.tilt.calY = this.tilt.raw[1]; }
  buildTouch() {
    const root = document.getElementById('touch'); if (!root) return; this.touchRoot = root;
    const stick = root.querySelector('#stick'), knob = root.querySelector('#knob'), lookpad = root.querySelector('#lookpad');
    const stickStart = (e) => { const t = e.changedTouches[0]; this.joy.id = t.identifier; const r = stick.getBoundingClientRect(); this.joy.cx = r.left + r.width / 2; this.joy.cy = r.top + r.height / 2; this.joy.r = r.width / 2; stickMove(e); e.preventDefault(); };
    const stickMove = (e) => { for (const t of e.changedTouches) if (t.identifier === this.joy.id) { let dx = (t.clientX - this.joy.cx) / this.joy.r, dy = (t.clientY - this.joy.cy) / this.joy.r; const L = Math.hypot(dx, dy); if (L > 1) { dx /= L; dy /= L; } this.joy.x = dx; this.joy.y = -dy; knob.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; } e.preventDefault(); };
    const stickEnd = (e) => { for (const t of e.changedTouches) if (t.identifier === this.joy.id) { this.joy.id = null; this.joy.x = this.joy.y = 0; knob.style.transform = ''; } };
    stick.addEventListener('touchstart', stickStart, { passive: false }); stick.addEventListener('touchmove', stickMove, { passive: false }); stick.addEventListener('touchend', stickEnd); stick.addEventListener('touchcancel', stickEnd);
    lookpad.addEventListener('touchstart', e => { const t = e.changedTouches[0]; this.lookTouch = { id: t.identifier, x: t.clientX, y: t.clientY }; e.preventDefault(); }, { passive: false });
    lookpad.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === this.lookTouch.id) { this.look.x += (t.clientX - this.lookTouch.x) * 0.006 * this.sens; this.look.y += (t.clientY - this.lookTouch.y) * 0.006 * this.sens; this.lookTouch.x = t.clientX; this.lookTouch.y = t.clientY; } e.preventDefault(); }, { passive: false });
    lookpad.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === this.lookTouch.id) this.lookTouch.id = null; });
    root.querySelectorAll('[data-btn]').forEach(b => {
      const name = b.dataset.btn;
      const on = e => { e.preventDefault(); if (!this.btn[name]) this.edges.add('T_' + name); this.btn[name] = true; b.classList.add('on'); };
      const off = e => { this.btn[name] = false; b.classList.remove('on'); };
      b.addEventListener('touchstart', on, { passive: false }); b.addEventListener('touchend', off); b.addEventListener('touchcancel', off);
      b.addEventListener('mousedown', on); b.addEventListener('mouseup', off); b.addEventListener('mouseleave', off);
    });
  }
  showTouch(v, tiltMode) { if (!this.touchRoot) return; this.touchRoot.classList.toggle('show', v); this.touchRoot.classList.toggle('tilt', !!tiltMode); }
  pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : []; let p = null; for (const g of pads) if (g) { p = g; break; }
    this.pad = p; if (!p) return null;
    const dz = v => Math.abs(v) < 0.15 ? 0 : v; const b = i => p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5);
    const out = { lx: dz(p.axes[0] || 0), ly: dz(p.axes[1] || 0), rx: dz(p.axes[2] || 0), ry: dz(p.axes[3] || 0), rt: p.buttons[7] ? p.buttons[7].value : 0, lt: p.buttons[6] ? p.buttons[6].value : 0, b: [] };
    for (let i = 0; i < 17; i++) { out.b[i] = b(i); if (out.b[i] && !this.padPrev[i]) this.edges.add('P_' + i); }
    this.padPrev = out.b; return out;
  }
  poll(driving) {
    const k = this.keys, has = c => k.has(c); const e = this.edges;
    const s = this.resolved();
    let mx = (has('KeyD') || has('ArrowRight') ? 1 : 0) - (has('KeyA') || has('ArrowLeft') ? 1 : 0);
    let my = (has('KeyW') || has('ArrowUp') ? 1 : 0) - (has('KeyS') || has('ArrowDown') ? 1 : 0);
    let run = has('ShiftLeft') || has('ShiftRight'), jump = has('Space');
    const pad = this.pollPad();
    if (pad) {
      mx += pad.lx; if (driving) { my += pad.rt - pad.lt; if (!pad.rt && !pad.lt) my -= pad.ly; } else my -= pad.ly;
      this.look.x += pad.rx * 0.045 * this.sens; this.look.y += pad.ry * 0.035 * this.sens;
      run = run || pad.b[10] || pad.b[5]; jump = jump || pad.b[0];
    }
    if (s === 'touch' || s === 'tilt' || this.isTouch) { mx += this.joy.x; my += this.joy.y; run = run || this.btn.run; jump = jump || this.btn.jump; }
    if (s === 'tilt' && this.tilt.ok) { mx += this.tilt.x * 1.2; if (!driving) my += this.tilt.y; if (this.btn.gas) my += 1; if (this.btn.brakeP) my -= 1; }
    mx = Math.max(-1, Math.min(1, mx)); my = Math.max(-1, Math.min(1, my));
    const ed = (...names) => names.some(n => e.has(n));
    const out = {
      moveX: mx, moveY: my, run, boost: run, jump, brake: jump,
      lookX: this.look.x, lookY: this.look.y * (this.invertY ? -1 : 1), zoom: this.zoom,
      interact: ed('KeyE', 'Enter', 'P_2', 'P_3', 'T_use'), horn: has('KeyH') || (pad && pad.b[1]) || this.btn.horn, hornEdge: ed('KeyH', 'P_1', 'T_horn'),
      map: ed('KeyM', 'P_8', 'T_map'), pause: ed('Escape', 'KeyP', 'P_9', 'T_menu'), missions: ed('KeyJ', 'P_12', 'T_missions'), cam: ed('KeyC', 'P_11', 'T_cam'), talk: ed('KeyT', 'P_13'),
      fullscreen: ed('KeyF'),
    };
    this.look.x = 0; this.look.y = 0; this.zoom = 0; this.edges.clear();
    return out;
  }
}
