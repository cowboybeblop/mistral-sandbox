// Terres Pliées — le joueur : déplacements, nage, planeur, bateau, vue.
const TP = globalThis.TP, { blocks, B } = TP;
const damp = (k, dt) => 1 - Math.exp(-k * dt);

export class Player {
  constructor() { Object.assign(this, { x: 0, y: 80, z: 0, vx: 0, vy: 0, vz: 0, w: .6, h: 1.8, yaw: 0, pitch: 0, hp: 20, food: 20, sat: 5, air: 10, crumple: 0, ground: false, fly: false, glide: false, boat: false, ride: null, alive: true, eye: 1.62, eyeOff: 0, bob: 0, bobA: 0, fov: 0, dip: 0, coyote: 0, jumpBuf: 0, topY: 80, inv: 0, hurtT: 0, shake: 0, stepN: 0, swimT: 0, roll: 0, spawn: null }); this.lastSpace = 0; this.jumpSeen = 0; }
  get eyeY() { return this.y + this.eye + this.eyeOff; }
  update(dt, inp, g) {
    const w = g.world; if (!w.loaded(Math.floor(this.x), Math.floor(this.z))) { this.vx = this.vy = this.vz = 0; return; }
    const cre = g.mode === 'creative', slow = g.dim === 'draft' ? .42 : g.dim === 'reverse' ? .82 : 1;
    // regard
    this.yaw -= inp.dx; this.pitch = Math.max(-1.55, Math.min(1.55, this.pitch - inp.dy)); inp.dx = inp.dy = 0;
    const jumpEdge = inp.jumpEdge !== this.jumpSeen; this.jumpSeen = inp.jumpEdge; const now = performance.now();
    if (jumpEdge) { if (cre && !this.ride && now - this.lastSpace < 290) { this.fly = !this.fly; this.vy = 0; this.lastSpace = 0; } else this.lastSpace = now; this.jumpBuf = .13; } else this.jumpBuf -= dt;
    let mx = inp.mx, mz = inp.mz; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), dx = mx * cy + mz * sy, dz = -mx * sy + mz * cy;
    const feet = w.liquidAt(this.x, this.y + .35, this.z), body = w.liquidAt(this.x, this.y + 1, this.z), head = w.liquidAt(this.x, this.eyeY, this.z); this.inWater = !!(feet || body); this.under = head; const inLiq = this.inWater && !this.fly;
    const cl = (y) => { const b = blocks[w.get(Math.floor(this.x), Math.floor(y), Math.floor(this.z))]; return b.climb ? 2 : b.shape === 'ladder' ? 1 : 0; }, cq = cl(this.y + .1) || cl(this.y + 1), lad = cq > 0, corde = cq === 2; this.ladder = lad && !this.fly;
    w.slip(this); const sneak = (inp.sneak || this.sneaking && w.hits(this.x, this.y + .02, this.z, this.w, 1.78)) && !this.fly && !inLiq && !this.boat && !this.ride, sprint = inp.sprint && mz < -.2 && !sneak && (cre || this.ride || this.food > 5); this.sprinting = sprint && ml > .3;
    const koi = g.has && g.has('mask_koi');
    let sp = sneak ? 1.75 : sprint ? 6.7 : 4.55; if (this.fly) sp = sprint ? 22 : 11; if (inLiq) sp = koi ? 7 : sprint ? 4.4 : 3; if (this.crumple > .6) sp *= .82; if (!this.fly && g.sealA('pas')) sp *= 1.15; const deer = this.ride === 'pal_deer'; if (this.ride) sp = inLiq ? 3.4 : deer ? (sprint ? 14 : 8.6) : 3.6;
    // planeur
    if (jumpEdge && !this.ground && !inLiq && !this.fly && !this.boat && !this.ride && this.coyote <= 0 && !lad) { if (this.glide) this.glide = false; else if (g.has('glider') && this.vy < 2) { this.glide = true; this.gs = Math.max(7, Math.hypot(this.vx, this.vz)); this.jumpBuf = 0; g.sfx('glide'); } }
    if (this.glide && (this.ground || inLiq || lad)) this.glide = false;
    if (this.ride && inp.sneak && (this.ground || inLiq)) g.pals.dismount(); if (this.boat) this.sail(dt, mx, mz, g, jumpEdge || inp.sneak); else if (this.ride === 'pal_crane' && (inp.jump || !inLiq && !this.ground)) this.soar(dt, mx, mz, g, inp, sprint);
    else if (this.glide) {
      const p = this.pitch - .08; this.gs += (-Math.sin(p) * 13 - this.gs * this.gs * .011) * dt; this.gs = Math.max(3.5, Math.min(30, this.gs)); const c = Math.cos(p), tx = -sy * c * this.gs, tz = -cy * c * this.gs, stall = this.gs < 6 ? (6 - this.gs) * 1.6 : 0, ty = Math.sin(p) * this.gs - 1.1 - stall; const k = damp(4.5, dt); this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k; this.vy += (ty - this.vy) * k; this.topY = Math.min(this.topY, this.y + 3 + Math.max(0, -this.vy - 6) * 1.2);
      if ((this.windT = (this.windT || 0) - dt) < 0) { this.windT = 1; g.sfx('glide', { vol: .35 }); }
    } else {
      const k = damp(this.fly ? 9 : inLiq ? 5 : this.ride ? this.ground ? 6.5 : 1.7 : this.ground ? 15 : 3.4, dt); this.vx += (dx * sp - this.vx) * k; this.vz += (dz * sp - this.vz) * k;
      if (this.fly) { const ty = ((inp.jump ? 1 : 0) - (inp.sneak ? 1 : 0)) * (sprint ? 14 : 8.5); this.vy += (ty - this.vy) * damp(10, dt); }
      else if (inLiq) { let ty = -1.5; if (this.ride) ty = body ? 3.4 : inp.jump ? 4 : -.2; else if (inp.jump) ty = koi ? 5 : 3.3; else if (inp.sneak) ty = -4; else if (ml > .2 && head) ty = Math.sin(this.pitch) * -mz * sp * .9; this.vy += (ty - this.vy) * damp(5, dt); if (inp.jump && !body && (this.hitX || this.hitZ)) this.vy = 7.2; else if ((this.hitX || this.hitZ) && ml > .2 && !head) this.vy = Math.max(this.vy, 5.4); }
      else if (this.ladder) { const push = !corde && (this.hitX || this.hitZ) || inp.jump; this.vy = push || ml > .2 && this.pitch > .15 ? 3.4 : inp.sneak ? 0 : ml > .2 && this.pitch < -.5 ? -3.4 : -1.7; this.topY = this.y; if (!ml && !inp.jump && !inp.sneak && this.vy < -1) this.vy = -1.2; }
      else { this.vy -= 27 * slow * dt; if (this.vy < -52) this.vy = -52; }
      if (this.ground) this.coyote = .1; else this.coyote -= dt;
      // trappe à ressort : douze blocs, et la réception ne fait pas mal
      const res = this.ground && !this.ride && !sneak ? w.get(Math.floor(this.x), Math.floor(this.y - .1), Math.floor(this.z)) : 0; if (res && (res === B.trap || res === B.cap_spring)) { this.vy = (res === B.trap ? 26 : 21) * (slow < .5 ? .7 : 1); this.soft = true; this.ground = false; this.coyote = 0; this.jumpBuf = 0; this.dip = .2; g.sfx('spring'); g.dust(this.x, this.y, this.z, res); }
      if (this.jumpBuf > 0 && this.coyote > 0 && !inLiq && !this.ladder && !this.fly) { this.vy = (deer ? 11.7 : g.sealA('ressort') ? 10.7 : 8.35) * (slow < .5 ? .86 : 1); this.coyote = 0; this.jumpBuf = 0; this.ground = false; g.sfx('jump', { vol: .5 }); if (sprint) { this.vx += dx * 1.1; this.vz += dz * 1.1; } g.hunger(.012); }
      if (inp.jump && this.ground && this.jumpBuf <= 0 && !inp.touch) this.jumpBuf = .01;
    }
    // bord : accroupi, on ne tombe pas
    if (sneak && this.ground) { for (const ax of ['x', 'z']) { const v = ax === 'x' ? 'vx' : 'vz', o = this[ax]; const nx = ax === 'x' ? o + this.vx * dt : this.x, nz = ax === 'z' ? o + this.vz * dt : this.z; if (!w.hits(nx, this.y - .6, nz, this.w, .55)) this[v] = 0; } }
    const px = this.x, pz = this.z, wasG = this.ground, vy0 = this.vy; if (!this.ride) this.h = sneak ? 1.5 : 1.8;
    if (this.ride === 'pal_crane' && this.y > 158) { this.y = 158; this.vy = Math.min(0, this.vy); } if (!this.boat) w.move(this, dt, this.ladder ? 0 : this.ride ? 1.05 : g.opt.autojump && !sneak && !this.fly && !inLiq && ml > .3 ? 1.02 : .56); if (this.fly && this.ground && !inp.jump) { if (vy0 < -1) this.fly = false; }
    if (this.stepped) { this.eyeOff = Math.max(-1.3, this.eyeOff - this.stepped); if (this.stepped > .6) { this.vx *= .8; this.vz *= .8; } } this.eyeOff += (0 - this.eyeOff) * damp(this.eyeOff < -.6 ? 11 : 9.5, dt);
    // chute
    if (this.fly || inLiq || this.ladder || this.boat) this.topY = this.y; else if (!this.ground) this.topY = Math.max(this.topY, this.y);
    if (this.ground && !wasG) {
      const f = (this.topY - this.y) * (slow < .5 ? .4 : 1) - (deer ? 5 : 0), id = w.get(Math.floor(this.x), Math.floor(this.y - .1), Math.floor(this.z)), soft = blocks[id].extra === 'leaves' || blocks[id].key === 'hay' || blocks[id].shape === 'low'; if (f > 1.15) { this.dip = Math.min(.34, f * .05 + .04); g.sfx('land', { vol: Math.min(1, .2 + f * .08) }); } if (f > 1.5) g.dust(this.x, this.y, this.z, id);
      if (f > 3.6 && !cre && !soft && !this.soft && !g.nofall(f)) g.hurt(Math.floor((f - 3) * 1.05), 'fall'); this.soft = false;
    } if (this.ground) this.topY = this.y; this.dip += (0 - this.dip) * damp(9, dt);
    if (this.inWater && !this.wasW && vy0 < -4) { g.sfx('splash'); g.splash(this.x, this.y + .5, this.z); } this.wasW = this.inWater;
    // pas et balancement
    const mv = Math.hypot(this.x - px, this.z - pz); if (this.ground && mv > 0 && !this.fly) { const sn = Math.floor((this.bob + Math.PI / 2) / Math.PI); if (sn !== this.stepN) { this.stepN = sn; const id = w.get(Math.floor(this.x), Math.floor(this.y - .15), Math.floor(this.z)); if (id) g.sfx('step_' + blocks[id].snd, { vol: sneak ? .12 : .38 }); } if (!this.ride) g.hunger(mv * (sprint ? .0052 : .0011)); } else if (inLiq && mv > 0) { this.swimT += mv; if (this.swimT > 2.4) { this.swimT = 0; g.sfx('swim', { vol: .4 }); } g.hunger(mv * .002); }
    const spd = Math.hypot(this.vx, this.vz); this.bobA += ((this.ground && spd > .6 ? Math.min(1, spd / 5) : 0) - this.bobA) * damp(8, dt); this.bob += spd * dt * (sprint ? 1.52 : 1.75);
    this.eye += ((sneak ? 1.32 : this.boat ? 1.05 : this.ride ? (deer ? 2.36 : 2.62) : 1.62) - this.eye) * damp(14, dt); this.fov += ((this.sprinting && spd > 5 ? 7 : 0) + (this.glide ? Math.min(16, this.gs * .6) : 0) + (this.fly && sprint ? 9 : 0) + (this.ride && spd > 11 ? 6 : 0) - this.fov) * damp(7, dt); this.roll += ((this.glide ? inp.mx * -.12 : 0) + (this.hurtT > 0 ? this.hurtT * .25 : 0) - this.roll) * damp(9, dt); this.hurtT = Math.max(0, this.hurtT - dt); this.inv = Math.max(0, this.inv - dt); this.shake = Math.max(0, this.shake - dt * 1.6); this.sneaking = sneak;
  }
  /* la grande grue : elle grimpe tant qu'elle a du souffle, plane ensuite */
  soar(dt, mx, mz, g, inp, sprint) {
    const r = g.pals.rec('pal_crane'), cre = g.mode === 'creative', sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), f = -mz, c = Math.max(.35, Math.cos(this.pitch)), tired = !cre && r.breath <= 0, sp = (tired ? 11 : sprint ? 21 : 14), k = damp(1.9, dt); const up = inp.jump && !tired, down = inp.sneak; this.flap = up || f > .2 && this.pitch > .1 && !tired;
    if (this.ground && up) { this.vy = 7; this.ground = false; this.coyote = 0; g.sfx('flap', { vol: .8, pitch: .5 }); g.dust(this.x, this.y, this.z, 0, 14); } const tx = (-sy * f * c + cy * mx * .5) * sp, tz = (-cy * f * c - sy * mx * .5) * sp; this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k;
    let ty = -1.3; if (f > .2) ty = Math.sin(this.pitch) * sp * (this.pitch > 0 ? tired ? 0 : .6 : .85) - (tired ? 2.2 : .5); if (up) ty = Math.max(ty, 0) + 6.5; if (down) ty = -9.5; this.vy += (ty - this.vy) * damp(3.2, dt); this.topY = this.y; this.jumpBuf = 0;
    if (!cre) { r.breath = Math.max(0, r.breath - dt * (up ? .045 : this.flap ? .03 : sprint ? .02 : .009)); if (r.breath <= 0 && !this.told) { this.told = 1; g.toast('La grue est essoufflée : elle plane. Pose-toi pour qu’elle récupère.'); } }
  }
  sail(dt, mx, mz, g, out) {
    const w = g.world; const lv = w.liquidAt(this.x, this.y + .1, this.z), sy = Math.sin(this.yaw), cy = Math.cos(this.yaw); const sp = 9.5, k = damp(1.6, dt), f = -mz; this.vx += (-sy * f * sp + cy * mx * 4 - this.vx) * k; this.vz += (-cy * f * sp - sy * mx * 4 - this.vz) * k;
    if (lv) { const top = Math.floor(this.y + .1) + .875; const up = w.liquidAt(this.x, this.y + 1.1, this.z); this.vy += ((up ? 4 : (top - .12 - this.y) * 6) - this.vy) * damp(10, dt); } else this.vy -= 22 * dt;
    w.move(this, dt, 0); const s = Math.hypot(this.vx, this.vz); if ((this.boatT = (this.boatT || 0) - dt) < 0 && s > 2) { this.boatT = 1; g.sfx('boat', { vol: .5 }); }
    if (out || this.ground && !lv && s < .3) { g.dock(); this.vy = 6.5; g.sfx('splash', { vol: .4 }); }
  }
  camera(cam, shift, t) {
    const b = this.bobA * (this.noBob ? 0 : 1), s = this.shake; cam.position.set(this.x + shift[0], this.eyeY - this.dip + Math.abs(Math.cos(this.bob)) * .055 * b, this.z + shift[1]); cam.rotation.set(this.pitch + (s ? (Math.sin(t * 61) * .02 + Math.sin(t * 37) * .015) * s : 0), this.yaw + (s ? Math.sin(t * 53) * .018 * s : 0), this.roll + Math.sin(this.bob) * .004 * b); const fx = Math.cos(this.yaw) * Math.sin(this.bob) * .035 * b; cam.position.x += fx; cam.position.z -= Math.sin(this.yaw) * Math.sin(this.bob) * .035 * b;
  }
  look() { const c = Math.cos(this.pitch); return { x: -Math.sin(this.yaw) * c, y: Math.sin(this.pitch), z: -Math.cos(this.yaw) * c }; }
}
