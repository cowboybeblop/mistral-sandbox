// Terres Pliées — « Sous la Feuille », côté joueur : régions, dangers, charges, lumières à lancer, diapason.
import { T } from './engine.js';
import { el } from './ui.js';
const TP = globalThis.TP, { blocks, B, items, mobs, H } = TP;
const R = Math.random, rr = (a, b) => a + R() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, damp = (k, dt) => 1 - Math.exp(-k * dt);
const CHAUD = [1, .592, .288];
// ce que répond chaque minerai : couleur de sa lueur, nom court
export const ORES = {
  ore_graphite: { n: 'graphite', c: 0x8f98c8 }, ore_iron: { n: 'fer', c: 0xffb48a }, ore_gold: { n: 'or', c: 0xffd23c }, ore_jade: { n: 'jade', c: 0x3cf09a }, ore_amber: { n: 'ambre', c: 0xff9a28 }, ore_cinnabar: { n: 'cinabre', c: 0xff3c34 }, ore_pigment: { n: 'pigment', c: 0xe070ff }, env_crystal: { n: 'cristal', c: 0x50f0f0 },
};
const FONDU = { iron_raw: 'iron_ingot', gold_raw: 'gold_ingot' };

export class Dessous {
  constructor(g) { this.g = g; this.reset(); this.fog = [.01, .011, .02]; this.min = [.02, .02, .03]; this.nv = 0; this.lum = new T.Vector3(...CHAUD); }
  reset() { for (const f of this.falls || []) this.g.e.scEnt.remove(f.o); for (const v of this.vols || []) this.g.e.scEnt.remove(v.o); this.tais(); this.k = 0; this.reg = null; this.charges = []; this.vols = []; this.falls = []; this.events = []; this.melts = []; this.st = 0; this.rt = 0; this.sT = 0; this.chant = 0; this.crT = 0; }
  get S() { const s = this.g.save; return s.under || (s.under = { reg: {}, ore: {}, blast: 0 }); }

  /* ---------------- où suis-je ? ---------------- */
  sonde() {
    const { g } = this, w = g.world, p = g.p; if (g.dim !== 'over' || g.state !== 'play' || g.flight) { this.reg = null; return; }
    const X = Math.floor(w.wx(p.x)), Z = Math.floor(w.wz(p.z)), dark = w.light(p.x, p.eyeY, p.z)[0] < .12, top = w.gen.heightAt(X, Z); if (!dark || p.y > top - 5) { this.reg = null; return; }
    const r = this.reg = w.gen.underAt(X, p.y, Z); { const S = this.S; if (!S.reg[r.key] && this.k > .6) { S.reg[r.key] = g.day; g.ui.place(r.name, r.line); g.sfx('discover', { vol: .8 }); g.event('region', 1, { region: r.key }); g.stepChecks(); } }
  }
  /* brume, lumière propre et poussières de la région */
  ciel(dt, snap, U, R0) {
    const r = this.reg, k = this.k = snap ? r ? 1 : 0 : this.k + ((r ? 1 : 0) - this.k) * damp(1.6, dt), q = snap ? 1 : damp(1.2, dt), nv = Math.min(1, this.nv / 4); if (r) for (let i = 0; i < 3; i++) { this.fog[i] += (r.fog[i] * .8 - this.fog[i]) * q; this.min[i] += (r.min[i] * 2.3 - this.min[i]) * q; }
    U.uMin.value.set(lerp(.02, this.min[0], k) + nv * .14, lerp(.02, this.min[1], k) + nv * .16, lerp(.03, this.min[2], k) + nv * .20); U.uSous.value = k; if (k < .01) return;
    const F = U.uFogP.value, D = this._f || (this._f = new T.Vector3()); D.set(...this.fog); F.x = lerp(F.x, 9, k); F.y = lerp(F.y, Math.min(82, R0 * .94), k); U.uHor.value.lerp(D, k); U.uZen.value.lerp(D, k); U.uGlow.value.multiplyScalar(1 - k); U.uMist.value *= 1 - k;
  }
  poussiere() { const r = this.reg; return r && this.k > .4 ? { kind: r.key === 'givre' ? 1 : 2, amt: r.amt * .8, c1: r.a1, c2: r.a2, fall: r.fall || 1 } : null; }

  /* ---------------- à chaque image ---------------- */
  tick(dt) {
    const { g } = this, p = g.p; if ((this.rt -= dt) < 0) { this.rt = .35; this.sonde(); if (p.alive) this.pics(); } if ((this.st -= dt) < 0) { this.st = 1.3; this.releve(); } this.nv = Math.max(0, this.nv - dt); if (this.chantT > 0 && (this.chantT -= dt) <= 0) this.chant = 0;
    this.braises(dt); this.souffle(dt); this.sol(dt); this.meches(dt); this.jets(dt); this.chutes(dt); this.echo(dt); this.brulures(dt);
    if (g.world.fold) this.tais();
  }
  // évents et cire en fusion autour du joueur
  releve() {
    const { g } = this, w = g.world, p = g.p; this.events = []; this.melts = []; if (g.dim !== 'over' || p.y > 60) return; const x0 = Math.floor(p.x), y0 = Math.floor(p.y), z0 = Math.floor(p.z);
    for (let y = Math.max(1, y0 - 16); y <= y0 + 7; y++) for (let z = z0 - 15; z <= z0 + 15; z++) for (let x = x0 - 15; x <= x0 + 15; x++) { const id = w.get(x, y, z); if (id === B.melt) { if ((x * 7 + z * 13 & 3) === 0 && !w.get(x, y + 1, z)) this.melts.push([x, y, z]); } else if (id === B.vent && !blocks[w.get(x, y + 1, z)].solid) this.events.push([x, y, z]); }
  }
  braises(dt) {
    const { g } = this, e = g.e, M = this.melts; if (M.length) { const n = Math.min(26, M.length * .5) * dt; for (let i = 0; i < Math.ceil(n); i++) { if (R() > n - i) break; const m = M[R() * M.length | 0]; e.particle(m[0] + R(), m[1] + .95, m[2] + R(), rr(-.3, .3), rr(.8, 2.6), rr(-.3, .3), [2.6, rr(.6, 1.2), .12], rr(.05, .12), rr(1.4, 3), -.35, 1, 1); } if (R() < dt * .9) { const m = M[R() * M.length | 0]; g.sfx('bulle_cire', { x: m[0], y: m[1], z: m[2], vol: .5 }); for (let i = 0; i < 6; i++) e.particle(m[0] + .5, m[1] + 1, m[2] + .5, rr(-1.4, 1.4), rr(2, 4), rr(-1.4, 1.4), [2.8, 1, .2], .12, .8, 9, 1, 1); } }
    for (const v of this.events) if (R() < dt * 13) e.particle(v[0] + rr(.2, .8), v[1] + 1, v[2] + rr(.2, .8), rr(-.2, .2), rr(6, 10), rr(-.2, .2), R() < .3 ? [2.2, 1, .3] : [.55, .50, .52], rr(.10, .24), rr(.9, 1.5), -.5, 1, R() < .3 ? 1 : 0);
  }
  // la colonne d'air d'un évent porte jusqu'à quatorze blocs
  souffle(dt) {
    const { g } = this, w = g.world, p = g.p; if (!this.events.length || p.fly || p.ride || !p.alive) return; for (const v of this.events) { const h = p.y - v[1] - 1; if (h < -.3 || h > 13 || Math.abs(p.x - v[0] - .5) > .85 || Math.abs(p.z - v[2] - .5) > .85) continue; let ok = true; for (let y = v[1] + 1; ok && y < p.y; y++) if (blocks[w.get(v[0], y, v[2])].solid) ok = false; if (!ok) continue; const s = g.inp.sneak; p.vy += ((s ? -2.5 : Math.min(10.5, 3 + (13 - h) * 1.1)) - p.vy) * damp(7, dt); p.topY = p.y; p.ground = false; if ((this.vT = (this.vT || 0) - dt) < 0) { this.vT = .8; g.sfx('event_air', { vol: .6 }); } return; }
  }
  feu() { const a = this.g.armor; return !!(a && items[a.k].fire); }
  // cire en fusion et croûte brûlante
  sol(dt) {
    const { g } = this, w = g.world, p = g.p; if (!p.alive || g.mode === 'creative' || p.fly) return; const fire = this.feu(); this.crT -= dt;
    if (w.liquidAt(p.x, p.y + .2, p.z) === 3) { if (this.crT < 0) { this.crT = .55; g.hurt(fire ? 1 : 4, 'melt'); g.sfx('gresille', { vol: .8 }); for (let i = 0; i < 9; i++) g.e.particle(p.x + rr(-.4, .4), p.y + .4, p.z + rr(-.4, .4), rr(-1, 1), rr(2, 5), rr(-1, 1), [2.8, 1, .15], .13, .8, 6, 1, 1); } }
    else if (p.ground && !fire && !g.p.sneaking && w.get(Math.floor(p.x), Math.floor(p.y - .1), Math.floor(p.z)) === B.crust && this.crT < 0) { this.crT = .8; g.hurt(1, 'melt'); g.sfx('gresille', { vol: .45 }); if (!g.save.seen.crust) { g.save.seen.crust = 1; g.toast('La croûte brûle : marche accroupi, ou ne traîne pas.'); } }
  }
  brulures(dt) { const { g } = this; for (const e of g.ents.list) if (e.brule > 0 && !e.dead) { e.brule -= dt; if (R() < dt * 14) g.e.particle(e.x + rr(-.3, .3), e.y + R() * e.h, e.z + rr(-.3, .3), 0, rr(1, 2.4), 0, [2.6, 1, .2], .13, .6, -1, 1, 1); if ((e.brT = (e.brT || 0) - dt) < 0) { e.brT = .5; g.ents.hit(e, 2, 0, 0, true); } } }

  /* ---------------- stalactites ---------------- */
  pics() {
    const { g } = this, w = g.world, p = g.p; if (!this.reg || g.mode === 'creative' || g.peace && !g.save.seen.pic || p.sneaking || this.falls.length > 2 || Math.hypot(p.vx, p.vz) < 1 || R() > .22) return; const dx = p.vx * .7, dz = p.vz * .7, x = Math.floor(p.x + dx), z = Math.floor(p.z + dz); for (let y = Math.floor(p.y) + 3; y < p.y + 13; y++) { const id = w.get(x, y, z); if (id === B.stalac || id === B.icicle) { this.lache(x, y, z, .55); return; } if (blocks[id].solid) return; }
  }
  lache(x, y, z, t = .4) { if (this.falls.some(f => f.x === x + .5 && f.z === z + .5)) return; this.g.sfx('craque', { x, y, z }); this.falls.push({ x: x + .5, y, z: z + .5, vy: 0, t, id: this.g.world.get(x, y, z), o: null }); }
  bloc(id) { const o = new T.Group(), m = this.g.models.item(blocks[id].key); if (m) o.add(m); o.traverse(q => { if (q.userData.block) q.L = this.g.world.light(this.g.p.x, this.g.p.eyeY, this.g.p.z); }); return o; }
  chutes(dt) {
    const { g } = this, w = g.world, p = g.p; if (!this.falls.length) return; for (const f of this.falls) {
      if (f.t > 0) { f.t -= dt; if (R() < dt * 40) g.e.particle(f.x + rr(-.3, .3), f.y + 1, f.z + rr(-.3, .3), 0, -1, 0, [.85, .85, .9], .07, .8, 9); if (f.t <= 0) { if (w.get(Math.floor(f.x), f.y, Math.floor(f.z)) !== f.id) { f.gone = 1; continue; } w.set(Math.floor(f.x), f.y, Math.floor(f.z), 0, true); f.o = this.bloc(f.id); const L = w.light(f.x, f.y, f.z); f.o.traverse(q => { if (q.L) q.L = L; }); g.e.scEnt.add(f.o); f.y += .5; } continue; }
      f.vy -= 24 * dt; f.y += f.vy * dt; f.o.position.set(f.x, f.y, f.z); let hit = blocks[w.get(Math.floor(f.x), Math.floor(f.y - .5), Math.floor(f.z))].solid || f.y < 1; const near = (q, h) => Math.abs(q.x - f.x) < .75 && Math.abs(q.z - f.z) < .75 && f.y - .5 < q.y + h && f.y > q.y; if (p.alive && near(p, p.h)) { g.hurt(5, 'stalac', { x: f.x + .01, z: f.z }); hit = true; } for (const e of g.ents.list) if (!e.npc && !e.dead && near(e, e.h)) { g.ents.hit(e, 12, 0, 0); hit = true; }
      if (hit) { f.gone = 1; g.sfx(f.id === B.icicle ? 'break_glass' : 'break_stone', { x: f.x, y: f.y, z: f.z }); for (let i = 0; i < 14; i++) g.e.particle(f.x, f.y, f.z, rr(-3, 3), rr(1, 4), rr(-3, 3), f.id === B.icicle ? [.7, .9, 1.1] : [.85, .82, .75], rr(.08, .18), .8); if (!g.save.seen.pic) { g.save.seen.pic = 1; g.toast('Attention à la tête : certains pics se décrochent quand on court dessous.'); } }
    }
    for (const f of this.falls) if (f.gone && f.o) g.e.scEnt.remove(f.o); this.falls = this.falls.filter(f => !f.gone);
  }

  /* ---------------- charges pliées ---------------- */
  arme(x, y, z, t = 2.8) {
    const { g } = this, w = g.world; if (g.cityZone(x, z)) { g.toast('Pas d’explosifs ici, on y habite.'); return false; } const wx = Math.floor(w.wx(x)), wz = Math.floor(w.wz(z)); if (this.charges.some(c => c.wx === wx && c.y === y && c.wz === wz)) return false; this.charges.push({ wx, y, wz, t, n: 0 }); g.sfx('meche', { x: x + .5, y: y + .5, z: z + .5 }); if (!g.save.seen.charge) { g.save.seen.charge = 1; g.toast('Mèche allumée : recule d’une dizaine de pas. Accroupi, tu la poses sans l’allumer.', 'big'); } return true;
  }
  meches(dt) {
    const { g } = this, w = g.world; if (!this.charges.length || w.fold) return; const boum = []; for (const c of this.charges) { const D = w.dpos(c.wx, c.wz); if (!D) { c.gone = 1; continue; } const x = Math.floor(D[0]), z = Math.floor(D[1]); if (w.get(x, c.y, z) !== B.charge) { c.gone = 1; continue; } c.t -= dt; if (R() < dt * 60) g.e.particle(x + .62, c.y + .95, z + .6, rr(-1.6, 1.6), rr(1, 3.4), rr(-1.6, 1.6), [3, 1.9, .5], .07, .4, 8, 1, 1); if ((c.n -= dt) < 0) { c.n = Math.max(.09, c.t * .16); g.sfx('tic', { x, y: c.y, z, vol: .7, pitch: 1.6 - Math.min(.7, c.t * .22) }); } if (c.t <= 0) { c.gone = 1; boum.push([x, c.y, z]); } } this.charges = this.charges.filter(c => !c.gone); for (const b of boum) this.explose(...b);
  }
  explose(x, y, z) {
    const { g } = this, w = g.world, p = g.p, e = g.e, cre = g.mode === 'creative', got = {}, r = 3.35; w.set(x, y, z, 0); const L = [];
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (let c = -4; c <= 4; c++) { const d = Math.hypot(a, b, c); if (d > r + (TP.hash(x + a, y + b, z + c) & 7) * .09) continue; const X = x + a, Y = y + b, Z = z + c, id = w.get(X, Y, Z); if (!id) continue; const q = blocks[id]; if (id === B.charge) { this.arme(X, Y, Z, .1 + d * .06); continue; } if (q.hard < 0 || q.shape === 'liquid' || q.use || q.shape === 'door') continue; L.push([d, X, Y, Z, q]); }
    L.sort((a, b) => b[0] - a[0]); for (const [, X, Y, Z, q] of L) { w.set(X, Y, Z, 0); if (q.key === 'pot') { this.jarre(X, Y, Z, true); continue; } const ore = /^ore_/.test(q.key); if (ore) { this.note(q.key, 1, true); g.event('break', 1, { block: q.key }); } if (!cre && q.drop) { const n = ore ? q.dropN * (R() < .3 ? 2 : 1) : R() < .38 ? q.dropN : 0; if (n) got[q.drop] = (got[q.drop] || 0) + n; } if (R() < .30) { const c = g.colOf(q); e.particle(X + .5, Y + .5, Z + .5, (X - x) * 2.6 + rr(-2, 2), (Y - y) * 2 + rr(3, 9), (Z - z) * 2.6 + rr(-2, 2), c.map(v => v * rr(.7, 1.2)), rr(.14, .34), rr(.9, 1.8), 13); } }
    for (const k in got) g.ents.drop(k, got[k], x + .5 + rr(-.6, .6), y + .6, z + .5 + rr(-.6, .6));
    for (let i = 0; i < 46; i++) { const a = R() * 6.28, b = rr(-1, 1), s = rr(4, 13), c = Math.sqrt(1 - b * b); e.particle(x + .5, y + .5, z + .5, Math.cos(a) * c * s, b * s, Math.sin(a) * c * s, i % 3 ? [3, rr(.9, 1.9), .25] : [3, 2.6, 1.6], rr(.22, .6), rr(.25, .6), 1, 1, 1); } for (let i = 0; i < 26; i++) { const v = rr(.16, .4); e.particle(x + rr(-1.5, 2.5), y + rr(-1, 2), z + rr(-1.5, 2.5), rr(-1.4, 1.4), rr(.6, 2.6), rr(-1.4, 1.4), [v, v * .94, v * .96], rr(.7, 1.6), rr(1.2, 2.6), -.6); }
    g.sfx('boum', { x, y, z }); g.ents.wave(x + .5, y + .2, z + .5, 0, 7); const dp = Math.hypot(p.x - x - .5, p.y + .9 - y - .5, p.z - z - .5); g.shake(clamp(1.7 - dp * .05, .2, 1.6)); if (dp < 5.6 && p.alive) { const k = 1 - dp / 5.6, l = dp || 1; g.hurt(Math.ceil(k * 17), 'blast'); p.vx += (p.x - x - .5) / l * k * 15; p.vz += (p.z - z - .5) / l * k * 15; p.vy = Math.max(p.vy, k * 9); }
    for (const q of [...g.ents.list]) { if (q.npc || q.dead || q.pal) continue; const dx = q.x - x - .5, dz = q.z - z - .5, d = Math.hypot(dx, q.y + q.h * .5 - y - .5, dz); if (d < 6) g.ents.hit(q, (1 - d / 6) * 34, dx / (d || 1) * 1.6, dz / (d || 1) * 1.6); }
    for (let a = -9; a <= 9; a++) for (let c = -9; c <= 9; c++) if (R() < .5) for (let b = 1; b < 12; b++) { const id = w.get(x + a, y + b, z + c); if (id === B.stalac || id === B.icicle) { this.lache(x + a, y + b, z + c, .1 + Math.hypot(a, c) * .05); break; } if (blocks[id].solid) break; } if (!cre) { this.S.blast = (this.S.blast || 0) + 1; g.event('blast', 1); }
  }

  /* ---------------- bâtons de lueur, à poser ou à lancer ---------------- */
  lance() { const { g } = this, p = g.p, [, d] = g.aimRay(), o = this.bloc(B.glowstick); o.scale.setScalar(1); g.e.scEnt.add(o); this.vols.push({ x: p.x + d.x * .5, y: p.eyeY - .1, z: p.z + d.z * .5, vx: d.x * 17 + p.vx * .5, vy: d.y * 17 + 2.4, vz: d.z * 17 + p.vz * .5, t: 0, o }); g.sfx('throw'); g.sfx('lueur', { vol: .6 }); g.swing = 1; }
  jets(dt) {
    const { g } = this, w = g.world; if (!this.vols.length) return; for (const v of this.vols) { v.t += dt; v.vy -= 19 * dt; const l = Math.hypot(v.vx, v.vy, v.vz) || 1e-3, d = { x: v.vx / l, y: v.vy / l, z: v.vz / l }, h = w.ray(v, d, l * dt + .05); v.o.position.set(v.x, v.y, v.z); v.o.rotation.set(v.t * 9, v.t * 5, 0); if (R() < dt * 50) g.e.particle(v.x, v.y, v.z, rr(-.4, .4), rr(-.4, .4), rr(-.4, .4), [.6, 2.4, 1.8], .1, .5, 0, 1, 1);
      if (w.liquidAt(v.x, v.y, v.z) === 3) { v.gone = 1; g.sfx('gresille', { x: v.x, y: v.y, z: v.z }); continue; } if (v.t > 8 || v.y < -5) { v.gone = 1; continue; } if (!h) { v.x += v.vx * dt; v.y += v.vy * dt; v.z += v.vz * dt; continue; }
      const X = h.x + h.n[0], Y = h.y + h.n[1], Z = h.z + h.n[2], fr = blocks[w.get(X, Y, Z)].replace, tb = blocks[h.id]; if (h.n[1] > 0 || !tb.solid) { v.gone = 1; const q = !tb.solid && tb.replace ? [h.x, h.y, h.z] : [X, Y, Z]; if ((fr || q[0] === h.x && q[1] === h.y) && w.set(q[0], q[1], q[2], B.glowstick)) g.sfx('place_glass', { x: v.x, y: v.y, z: v.z, vol: .5 }); else g.ents.drop('glowstick', 1, v.x, v.y + .2, v.z); continue; }
      const k = v.vx * h.n[0] + v.vy * h.n[1] + v.vz * h.n[2]; v.vx = (v.vx - 2 * k * h.n[0]) * .42; v.vy = (v.vy - 2 * k * h.n[1]) * .42; v.vz = (v.vz - 2 * k * h.n[2]) * .42; g.sfx('place_glass', { x: v.x, y: v.y, z: v.z, vol: .3 }); } for (const v of this.vols) if (v.gone) g.e.scEnt.remove(v.o); this.vols = this.vols.filter(v => !v.gone);
  }

  /* ---------------- diapason : les minerais répondent ---------------- */
  sonne() {
    const { g } = this, w = g.world, p = g.p; if (this.ping && this.ping.t < 2.5) return; this.tais(); const x0 = Math.floor(p.x), y0 = Math.floor(p.eyeY), z0 = Math.floor(p.z), L = [], n = {}; for (let y = Math.max(1, y0 - 14); y <= Math.min(H - 1, y0 + 14); y++) for (let z = z0 - 16; z <= z0 + 16; z++) for (let x = x0 - 16; x <= x0 + 16; x++) { const q = ORES[blocks[w.get(x, y, z)].key]; if (!q) continue; const d = Math.hypot(x - p.x, y - p.eyeY, z - p.z); if (d < 17) L.push([d, x, y, z, q]); } L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, 140); for (const q of L) n[q[4].n] = (n[q[4].n] || 0) + 1;
    g.sfx('diapason'); g.swing = .8; g.wear(1); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; g.e.particle(p.x + Math.cos(a) * .8, p.eyeY - .4, p.z + Math.sin(a) * .8, Math.cos(a) * 15, 0, Math.sin(a) * 15, [1.4, 1.9, 2.4], .14, .9, 0, 1, 1); } g.event('ping', 1);
    if (!L.length) { g.toast('Le diapason sonne seul. Rien ne répond.'); this.ping = { t: 0, m: null, L }; return; } const m = new T.InstancedMesh(this.go || (this.go = new T.OctahedronGeometry(.26, 0)), new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, opacity: .9 }), L.length), c = new T.Color(); m.frustumCulled = false; m.renderOrder = 90; L.forEach((q, i) => m.setColorAt(i, c.setHex(q[4].c))); g.e.scFx.add(m); this.ping = { t: 0, m, L, M: new T.Matrix4(), Q: new T.Quaternion(), E: new T.Euler(), P: new T.Vector3(), V: new T.Vector3(), s: 0 };
    g.toast('Réponses : ' + Object.keys(n).sort((a, b) => n[b] - n[a]).map(k => k + ' × ' + n[k]).join(', ') + '.');
  }
  echo(dt) {
    const P = this.ping, { g } = this; if (!P) return; P.t += dt; if (!P.m) { if (P.t > 3) this.ping = null; return; } if (P.t > 8) { this.tais(); return; } P.m.material.opacity = Math.min(.92, (8 - P.t) * .6); while (P.s < P.L.length && P.L[P.s][0] < P.t * 15) { if (P.s < 9) g.sfx('echo', { x: P.L[P.s][1], y: P.L[P.s][2], z: P.L[P.s][3], vol: .5, pitch: .8 + P.s * .08 }); P.s++; } P.L.forEach((q, i) => { const a = P.t - q[0] / 15, s = a < 0 ? 0 : Math.min(1, a * 5) * (1 + .5 * Math.exp(-a * 5) + .12 * Math.sin(P.t * 5 + i)); P.V.setScalar(Math.max(.0001, s)); P.P.set(q[1] + .5, q[2] + .5, q[3] + .5); P.Q.setFromEuler(P.E.set(0, P.t * 1.4 + i, 0)); P.m.setMatrixAt(i, P.M.compose(P.P, P.Q, P.V)); }); P.m.instanceMatrix.needsUpdate = true;
  }
  tais() { if (this.ping && this.ping.m) { this.g.e.scFx.remove(this.ping.m); this.ping.m.material.dispose(); this.ping.m.dispose(); } this.ping = null; }

  /* page « Dessous » du carnet */
  page() {
    const g = this.g, S = this.S, K = TP.underKeys, n = K.filter(k => S.reg[k]).length, OU = { racines: 'juste sous l’herbe', craie: 'sous les plaines et la mer', champi: 'sous les cerisiers et les marais', cristal: 'un peu partout, plus rarement', jungle: 'sous les bambous', givre: 'sous les pics', sable: 'sous les dunes et les falaises', forge: 'tout au fond' }, ic = { racines: 'root', craie: 'chalk', champi: 'glowcap', cristal: 'crystal', jungle: 'fruit_lamp', givre: 'rime', sable: 'pot', forge: 'cinnabar_block' };
    return [el('p', 'hint', n ? n + ' région' + (n > 1 ? 's' : '') + ' sur ' + K.length : 'Tu n’as encore rien vu du dessous. Un trou, une échelle, une torche : c’est par là.'), el('div', 'viv', K.map(k => el('article', 'po' + (S.reg[k] ? '' : ' no'), g.ui.icon(ic[k], 'xl'), el('h3', '', S.reg[k] ? TP.under[k].name : '…'), el('p', '', S.reg[k] ? 'Vue le jour ' + S.reg[k] : OU[k]), S.reg[k] ? el('p', 'hint', TP.under[k].line) : null))), el('h4', '', 'Minerais sortis de la roche'), el('div', 'viv', Object.keys(ORES).filter(k => k !== 'env_crystal').map(k => el('article', 'po' + (S.ore[k] ? '' : ' no'), g.ui.icon(k, 'xl'), el('h3', '', S.ore[k] ? blocks[B[k]].name : '…'), el('p', '', S.ore[k] ? S.ore[k] + ' extrait' + (S.ore[k] > 1 ? 's' : '') : { ore_graphite: 'partout', ore_iron: 'partout', ore_gold: 'profond', ore_jade: 'profond, près des géodes', ore_amber: 'jardin et kraft, surtout', ore_cinnabar: 'au bord de la cire', ore_pigment: 'partout' }[k]))))];
  }

  /* ---------------- ce qui se casse ---------------- */
  // un filon chante : chaque bloc de la même veine monte d'une note
  note(key, n = 1, muet) { const S = this.S; S.ore[key] = (S.ore[key] || 0) + n; if (muet) return; this.chant = this.chantT > 0 ? Math.min(11, this.chant + 1) : 0; this.chantT = 4; const G = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26]; this.g.sfx('filon', { vol: .5, pitch: Math.pow(2, G[this.chant] / 12 - .6) }); }
  casse(x, y, z, b, it) {
    const { g } = this; if (b.key === 'pot') { this.jarre(x, y, z); return true; } if (/^ore_/.test(b.key) && !g.pose(x, y, z)) { this.note(b.key); const c = new T.Color((ORES[b.key] || { c: 0xffffff }).c); for (let i = 0; i < 9; i++) g.e.particle(x + R(), y + R(), z + R(), rr(-2, 2), rr(1.5, 4.5), rr(-2, 2), [c.r * 2.2, c.g * 2.2, c.b * 2.2], .09, .8, 7, 1, 1); } if (it && it.smelt && FONDU[b.drop]) { for (let i = 0; i < 6; i++) g.e.particle(x + R(), y + R(), z + R(), 0, rr(1, 3), 0, [2.8, 1.1, .2], .1, .6, -1, 1, 1); g.sfx('gresille', { vol: .3 }); } return false;
  }
  fond(k, it) { return it && it.smelt && FONDU[k] || k; }
  // jarre : du butin, et parfois quelqu'un
  jarre(x, y, z, muet) {
    const { g } = this; if (g.mode === 'creative') return; if (g.pose(x, y, z) && !muet) { g.ents.drop('clay', 1, x + .5, y + .4, z + .5); return; } g.event('pot', 1); if (R() < .09 && !g.peace) { g.ents.add('jarling', x + .5, y + .1, z + .5, { mad: 6 }); g.sfx('crumple_idle', { x, y, z }); if (!g.save.seen.jarling) { g.save.seen.jarling = 1; g.toast('Celle-ci était habitée.'); } return; }
    const D = (k, n) => g.ents.drop(k, n, x + .5, y + .4, z + .5), r = this.reg ? this.reg.key : 'racines', T0 = [['glowstick', 1, 3, 3], ['torch', 1, 3, 3], ['graphite', 1, 4, 3], ['string', 1, 2, 2], ['bread', 1, 1, 2], ['dart', 2, 5, 2], ['iron_raw', 1, 2, 2], ['gold_raw', 1, 1, y < 30 ? 2 : .6], ['charge', 1, 2, 1.4], ['seeds', 1, 3, 1], ['stakes', 1, 1, .7]].concat({ champi: [['glowcap', 2, 4, 3], ['velvet_soup', 1, 1, .8]], cristal: [['prism', 1, 3, 4]], jungle: [['fruit_lamp', 1, 2, 3], ['berries', 2, 5, 2]], givre: [['prism', 1, 2, 2]], sable: [['gold_raw', 1, 3, 3], ['bone', 1, 3, 2], ['jade', 1, 1, .6]], forge: [['cinnabar', 1, 1, 1.4], ['amber', 1, 2, 2.4], ['wax', 1, 3, 2]], craie: [['amber', 1, 1, 1.2]], racines: [['stick', 1, 3, 2]] }[r] || []); let s = 0; for (const q of T0) s += q[3]; for (let i = 0; i < 1 + (R() < .35 ? 1 : 0); i++) { let v = R() * s; for (const q of T0) if ((v -= q[3]) < 0) { D(q[0], q[1] + (R() * (q[2] - q[1] + 1) | 0)); break; } }
  }
  /* butin des coffres enterrés */
  coffre(put, n, r, reg, y) {
    const deep = y < 17; for (const [q, pr, a, b] of [['glowstick', .55, 3, 8], ['charge', .45, 1, 4], ['amber', deep ? .7 : .35, 1, deep ? 4 : 2], ['prism', reg.key === 'cristal' ? .9 : .25, 1, 4], ['cinnabar', deep ? .6 : .04, 1, 3], ['velvet_soup', reg.key === 'champi' ? .6 : .15, 1, 2], ['lamp_miner', .22, 1, 2], ['bone', reg.key === 'sable' ? .8 : .1, 2, 6], ['diapason', .05, 1, 1]]) if (r() < pr) put(q, n(a, b));
  }
  apparition(q) { // qui rôde, selon la région
    const r = this.reg ? this.reg.key : null; return { forge: q < .5 ? 'wick' : q < .8 ? 'geodin' : 'crumpler', cristal: q < .55 ? 'geodin' : q < .8 ? 'bat' : 'scissor', champi: q < .4 ? 'spitter' : q < .7 ? 'crumpler' : 'bat', craie: q < .4 ? 'geodin' : q < .7 ? 'scissor' : 'bat', givre: q < .35 ? 'geodin' : q < .7 ? 'crumpler' : 'scissor', sable: q < .4 ? 'crumpler' : q < .65 ? 'jarling' : 'scissor', jungle: q < .45 ? 'scissor' : q < .75 ? 'crumpler' : 'bat' }[r] || (q < .4 ? 'scissor' : q < .75 ? 'crumpler' : 'bat');
  }
  /* escargots-lampions : la petite vie tranquille */
  peuple() {
    const { g } = this, w = g.world, p = g.p; if (!this.reg || !['champi', 'jungle', 'craie', 'cristal'].includes(this.reg.key) || g.ents.list.filter(e => e.type === 'snail').length > 4) return; for (let t = 0; t < 6; t++) { const a = R() * 6.28, d = rr(14, 34), x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d); if (!w.loaded(x, z)) continue; let y = Math.floor(p.y + rr(-4, 9)), k = 0; while (k++ < 16 && y > 3 && !blocks[w.get(x, y - 1, z)].solid) y--; if (!blocks[w.get(x, y - 1, z)].solid || blocks[w.get(x, y, z)].solid || blocks[w.get(x, y, z)].shape === 'liquid' || w.light(x, y, z)[0] > .2) continue; g.ents.add('snail', x + .5, y, z + .5); return; }
  }
}
