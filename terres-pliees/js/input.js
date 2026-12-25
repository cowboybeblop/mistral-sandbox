// Terres Pliées — commandes : clavier/souris et tactile, avec bascule à la volée sur les machines hybrides.
const R = 52, MOVE = /^(Key[WASDEFMJ]|Arrow|Space|Shift)/;
export class Input {
  constructor(cv, opts) {
    this.cv = cv; this.o = opts; this.k = new Set(); this.dx = this.dy = 0; this.jump = false; this.jumpEdge = 0; this.sneak = false; this.sneakT = false; this.sprintT = false; this.mx = this.mz = 0; this.breaking = false; this.using = false; this.useEdge = 0; this.hitEdge = 0; this.wheel = 0; this.active = false; this.locked = false; this.touch = matchMedia('(pointer: coarse)').matches; this.aim = null; this.keyFn = () => { }; this.noLock = false; this.stick = null; this.run = false; this.looks = new Map(); this.sens = 1; this.tapMode = true; this.fails = 0; this.asked = false; this.freeT = -1e4; this.edge = [0, 0]; this.pt = performance.now();
    addEventListener('keydown', (e) => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.repeat) { if (this.active) e.preventDefault(); return; } if (this.touch && MOVE.test(e.code)) this.mode(false); this.k.add(e.code); if (this.active) { if (e.code === 'Space') { this.jump = true; this.jumpEdge++; } if (/^(Space|Tab|Arrow|Slash|Quote|F[1-9]$)/.test(e.code) || e.ctrlKey) e.preventDefault(); } this.keyFn(e.code, e); });
    addEventListener('keyup', (e) => { this.k.delete(e.code); if (e.code === 'Space') this.jump = false; });
    addEventListener('blur', () => { const a = this.active && !this.touch && !this.locked && this.noLock; this.clear(); if (a) opts.unlocked(); });
    // le dernier pointeur utilisé décide : une souris sur tablette, un doigt sur portable
    addEventListener('touchstart', () => { this.lastTouch = performance.now(); if (!this.touch) this.mode(true); }, { capture: true, passive: true });
    addEventListener('pointermove', (e) => { if (this.touch && e.pointerType === 'mouse' && (e.movementX || e.movementY) && performance.now() - (this.lastTouch || -1e4) > 900) this.mode(false); }, { passive: true });
    cv.addEventListener('mousedown', (e) => { if (!this.active || this.touch) return; if (!this.locked && !this.noLock) { this.lock(true); return; } if (e.button === 0) { this.breaking = true; this.hitEdge++; } if (e.button === 2) { this.using = true; this.useEdge++; } if (e.button === 1) { e.preventDefault(); this.keyFn('Pick'); } });
    addEventListener('mouseup', (e) => { if (e.button === 0 && !this.touching) this.breaking = false; if (e.button === 2) this.using = false; });
    addEventListener('mousemove', (e) => { if (!this.active || this.touch) return; if (this.locked || this.noLock) { const m = Math.hypot(e.movementX, e.movementY); if (m > 500) return; this.dx += e.movementX * .0023 * this.sens; this.dy += e.movementY * .0023 * this.sens; if (this.noLock && !this.locked) { const f = (v) => v < .12 ? (v - .12) / .12 : v > .88 ? (v - .88) / .12 : 0; this.edge = [f(e.clientX / innerWidth), f(e.clientY / innerHeight)]; } } });
    document.documentElement.addEventListener('mouseleave', () => { this.edge = [0, 0]; });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('wheel', (e) => { if (this.active) this.wheel += Math.sign(e.deltaY); }, { passive: true });
    document.addEventListener('pointerlockchange', () => { const was = this.locked; this.locked = document.pointerLockElement === cv; if (this.locked) { this.fails = 0; this.asked = false; } if (was && !this.locked) { this.freeT = performance.now(); this.clear(); if (this.active) opts.unlocked(); } });
    document.addEventListener('pointerlockerror', () => this.failed());
    const opt = { passive: false };
    cv.addEventListener('touchstart', (e) => { if (!this.active) return; if (e.cancelable) e.preventDefault(); for (const t of e.changedTouches) this.tStart(t); }, opt);
    cv.addEventListener('touchmove', (e) => { if (!this.active) return; if (e.cancelable) e.preventDefault(); for (const t of e.changedTouches) this.tMove(t); }, opt);
    const end = (e) => { for (const t of e.changedTouches) this.tEnd(t, e.type === 'touchcancel'); }; cv.addEventListener('touchend', end, opt); cv.addEventListener('touchcancel', end, opt);
  }
  mode(t) { if (this.touch === t) return; this.touch = t; this.clear(); this.sneakT = this.sprintT = false; if (t) this.unlock(); this.o.touchMode(t); }
  /* Un refus juste après Échap est normal ; seuls des clics répétés sans effet font renoncer au verrou. */
  lock(click) { if (this.touch || this.noLock || this.locked) return; this.asked = !!click && performance.now() - this.freeT > 1600; try { const p = this.cv.requestPointerLock(); if (p && p.catch) p.catch(() => this.failed()); } catch (e) { this.failed(); } }
  failed() { if (!this.asked) return; this.asked = false; if (++this.fails >= 2) { this.noLock = true; document.body.classList.add('nolock'); } }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  clear() { this.k.clear(); this.jump = this.breaking = this.using = this.run = false; this.mx = this.mz = 0; this.stick = null; this.looks.clear(); this.touching = false; this.aim = null; this.edge = [0, 0]; this.o.stick(null); }
  /* Doigt gauche : indécis au départ. Il glisse → manche ; il repart vite → toucher ; il reste → casse. */
  tStart(t) {
    const l = { id: t.identifier, x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, t: performance.now(), moved: 0, hold: false };
    if (!this.stick && t.clientX < innerWidth * .42 && t.clientY > innerHeight * .32) { this.stick = l; l.live = false; return; }
    this.looks.set(t.identifier, l); this.touching = true;
  }
  tMove(t) {
    const S = this.stick; if (S && S.id === t.identifier) {
      if (!S.live) { if (Math.hypot(t.clientX - S.x0, t.clientY - S.y0) < 8) return; S.live = true; if (S.hold) { S.hold = false; this.breaking = false; this.aim = null; } }
      let dx = t.clientX - S.x, dy = t.clientY - S.y; const d = Math.hypot(dx, dy); this.run = dy < -Math.abs(dx) * .7 && d > R * (this.run ? .95 : 1.3); if (d > R * 1.45) { S.x += dx * (1 - R * 1.45 / d); S.y += dy * (1 - R * 1.45 / d); } const k = Math.min(1, d / R) / (d || 1); dx *= k; dy *= k; const dead = Math.hypot(dx, dy) < .14; this.mx = dead ? 0 : dx; this.mz = dead ? 0 : dy; this.o.stick(S, dx * R, dy * R, this.run); return;
    }
    const l = this.looks.get(t.identifier); if (!l) return; const dx = t.clientX - l.x, dy = t.clientY - l.y; l.x = t.clientX; l.y = t.clientY; l.moved += Math.hypot(dx, dy); const s = .0062 * this.sens * (l.hold ? .55 : 1); if (l.moved > 7) { this.dx += dx * s; this.dy += dy * s; } if (l.hold && this.tapMode) this.aim = [l.x, l.y];
  }
  tEnd(t, cancel) {
    let l = this.stick; const left = !!l && l.id === t.identifier; if (left) { this.stick = null; if (l.live) { this.mx = this.mz = 0; this.run = false; this.o.stick(null); return; } } else { l = this.looks.get(t.identifier); if (!l) return; this.looks.delete(t.identifier); if (!this.looks.size) this.touching = false; }
    if (l.hold) { this.breaking = false; this.aim = null; } else if (!cancel && l.moved < 14 && performance.now() - l.t < 320) { this.aim = this.tapMode ? [l.x, l.y] : null; this.tap = true; this.tapLeft = left; }
  }
  poll() { // appelé à chaque image
    const n = performance.now(), dt = Math.min(.1, (n - this.pt) / 1000); this.pt = n;
    if (this.touch) { const h = (l, ms) => { if (!l.hold && l.moved < 14 && n - l.t > ms) { l.hold = true; this.aim = this.tapMode ? [l.x, l.y] : null; this.breaking = true; this.hitEdge++; } }; for (const l of this.looks.values()) h(l, 230); if (this.stick && !this.stick.live) h(this.stick, this.slow ? 700 : 420); this.sneak = this.sneakT; this.sprint = this.sprintT || this.run; return; }
    const k = this.k; this.mx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0); this.mz = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0); this.sneak = k.has('ShiftLeft') || k.has('ShiftRight'); this.sprint = k.has('ControlLeft') || k.has('KeyR');
    if (this.noLock && this.active && !this.locked) { this.dx += this.edge[0] * 2.4 * dt * this.sens; this.dy += this.edge[1] * 1.3 * dt * this.sens; }
  }
}
