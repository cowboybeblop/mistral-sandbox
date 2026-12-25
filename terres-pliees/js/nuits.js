// Terres Pliées — les nuits qui sortent de l'ordinaire : tempête d'encre et fête des lanternes. Et l'éventail.
import * as T from '../lib/three.bundle.js';
const TP = globalThis.TP, { blocks } = TP; const R = Math.random, rr = (a, b) => a + R() * (b - a);
const MAX = 170;
const VOEUX = [['jade', 3, 'Trois éclats de jade'], ['gold_ingot', 4, 'Quatre lingots d’or'], ['mochi', 3, 'Trois mochis encore tièdes'], ['stakes', 6, 'Six paires de piquets'], ['foldstone', 2, 'Deux pierres de pli'], ['dart_iron', 16, 'Seize fléchettes en fer'], ['carpet', 24, 'Un très long tapis'], ['leather', 6, 'Six cuirs bien pliés']];

export class Nuits {
  constructor(g) { this.g = g; this.k = 0; this.f = 0; this.list = []; this.mesh = null; this.t = 0; }
  get s() { const S = this.g.save; return S.nuits || (S.nuits = { soir: null, der: 0 }); }
  /* la nuit qui vient, décidée une seule fois par jour */
  soir() { const g = this.g, s = this.s; if (s.jour !== g.day) { s.jour = g.day; s.dit = 0; const d = g.day; s.soir = d % 7 === 0 ? 'fete' : d >= 5 && d - (s.der || 0) >= 4 && (d + 1) % 7 !== 0 && (d - (s.der || 0) > 8 || R() < .34) ? 'encre' : null; if (s.soir === 'encre') s.der = d; } return s.soir; }
  get encre() { const g = this.g; return g.dim === 'over' && this.s.soir === 'encre' && this.actif(); }
  get fete() { const g = this.g; return g.dim === 'over' && this.s.soir === 'fete' && this.actif(); }
  actif() { const t = this.g.time; return t > .585 && t < .985; }
  clear() { this.list.length = 0; if (this.mesh) this.mesh.count = 0; this.fete1 = this.encre1 = false; }

  make() {
    // lanterne : six pans évasés, base ouverte où l'on voit la flamme
    const P = [], C = [], n = 6, ring = (r, y) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.283) * r, y, Math.sin(i / n * 6.283) * r]), A = ring(.26, 0), M = ring(.4, .34), H = ring(.22, .78), top = [0, .9, 0], tri = (a, b, c, k) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) C.push(...k); };
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, s = i % 2 ? 1 : .86, lo = [1.0 * s, .40 * s, .06 * s], hi = [.92 * s, .19 * s, .035 * s]; tri(A[i], M[i], M[j], lo); tri(A[i], M[j], A[j], lo); tri(M[i], H[i], H[j], hi); tri(M[i], H[j], M[j], hi); tri(H[i], top, H[j], [.5, .07, .03]); tri(A[i], A[j], [0, .12, 0], [1, .80, .32]); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const m = this.mesh = new T.InstancedMesh(G, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), MAX); m.frustumCulled = false; m.count = 0; this.g.e.scEnt.add(m); this.M = new T.Matrix4(); this.Q = new T.Quaternion(); this.E = new T.Euler(); this.V = new T.Vector3(); this.S = new T.Vector3();
  }
  add(x, y, z, o = {}) { if (this.list.length >= MAX) this.list.shift(); this.list.push(Object.assign({ x, y, z, vy: rr(.7, 1.3), a: R() * 6.28, s: rr(.9, 1.5), t: 0, life: rr(45, 75) }, o)); }
  /* objet « lanterne volante » */
  lache() {
    const g = this.g, p = g.p; const d = [-Math.sin(p.yaw), -Math.cos(p.yaw)]; this.add(p.x + d[0] * 1.1, p.y + 1.3, p.z + d[1] * 1.1, { vy: .9, s: 1, life: 80 }); g.sfx('unfold', { vol: .6, pitch: 1.3 }); for (let i = 0; i < 12; i++) g.e.particle(p.x + d[0], p.y + 1.4, p.z + d[1], rr(-1, 1), rr(.3, 2), rr(-1, 1), [2, 1.3, .4], .08, 1.4, -.4, 1, 1);
    if (this.fete && this.s.voeu !== g.day) { this.s.voeu = g.day; g.toast('Ton vœu monte avec elle. Le ciel fera de son mieux.', 'big'); g.event('wish', 1); } return true;
  }
  /* éventail : une bourrasque devant soi, ou une relance en vol */
  souffle() {
    const g = this.g, p = g.p; if ((this.cd || 0) > g.t) return; this.cd = g.t + 1.5; const cp = Math.cos(p.pitch), d = [-Math.sin(p.yaw) * cp, Math.sin(p.pitch), -Math.cos(p.yaw) * cp]; g.swing = 1; g.sfx('swing', { pitch: .55 }); g.sfx('unfold', { vol: .8, pitch: .7 });
    for (let i = 0; i < 44; i++) { const s = rr(7, 17); g.e.particle(p.x + d[0] + rr(-.6, .6), p.eyeY - .3 + rr(-.5, .5), p.z + d[2] + rr(-.6, .6), d[0] * s + rr(-3, 3), d[1] * s + rr(-1.5, 2.5), d[2] * s + rr(-3, 3), R() < .7 ? [.95, .96, 1] : [.5, .7, 1.2], rr(.08, .2), rr(.4, .9), 1.5, 1, 1); }
    let n = 0; for (const e of g.ents.list) { if (!e.d.hostile || e.dead) continue; const x = e.x - p.x, z = e.z - p.z, l = Math.hypot(x, z); if (l > 9.5 || Math.abs(e.y - p.y) > 5 || l > 1.5 && (x * d[0] + z * d[2]) / l < .35) continue; const q = l || 1; g.ents.hit(e, e.d.boss ? 6 : 3, x / q, z / q); if (!e.d.boss) { e.vx = x / q * 17; e.vz = z / q * 17; e.vy = 7.5; e.kb = .75; e.fear = 3; } n++; }
    if (p.glide) { p.vx += d[0] * 9; p.vz += d[2] * 9; p.vy = Math.max(p.vy, 9); } else if (!p.ground && !p.ride) { p.vy = Math.max(p.vy, 5.5); p.topY = p.y; } return n;
  }
  kill(e) { const g = this.g; if (!this.encre || !e.d.hostile || e.d.boss) return; g.event('tuer', 1); if (R() < .75) g.ents.drop('ink_sac', 1, e.x, e.y + .5, e.z); if (R() < .22) g.ents.drop(R() < .6 ? 'gold_ingot' : 'jade', 1, e.x, e.y + .5, e.z); }

  update(dt) {
    const g = this.g, p = g.p; if (g.dim !== 'over') { this.k = this.f = 0; g.fete = false; if (this.list.length) this.clear(); return; }
    const s = this.soir(), st = this.s; if (s && !st.dit && g.time > .34 && g.time < .55) { st.dit = 1; g.toast(s === 'fete' ? 'Ce soir, c’est la Fête des lanternes.' : 'Le ciel a mauvaise mine : une tempête d’encre approche.', s === 'fete' ? 'big' : 'night'); }
    const E = this.encre, F = this.fete, ap = (a, b, r) => a + (b - a) * (1 - Math.exp(-dt * r)); this.k = ap(this.k, E ? 1 : 0, .35); this.f = ap(this.f, F ? 1 : 0, .4); g.fete = F;
    if (F && !this.fete1) { this.fete1 = true; if (st.don !== g.day) { st.don = g.day; g.giveOrDrop('sky_lantern', 3); g.ui.place('La Fête des lanternes', 'Lâche la tienne, et fais un vœu.'); g.sfx('quest'); } } if (!F && this.fete1) this.fete1 = false;
    if (E && !this.encre1) { this.encre1 = true; g.ui.place('Tempête d’encre', 'Le ciel a renversé son encrier.'); g.sfx('boss_roar', { vol: .4, pitch: .7 }); st.tenu = 0; } if (!E && this.encre1) { this.encre1 = false; if (st.tenu > 25) { g.event('tempete', 1); g.toast('La tempête est passée. Ça sent la page neuve.', 'big'); } }
    if (E) { g.rainOn = true; g.rainT = 20; const L = g.world.light(p.x, p.eyeY, p.z)[0]; if (L > .8) { st.tenu = (st.tenu || 0) + dt; if (st.tenu > 60 && !st.fait) { st.fait = 1; g.event('tempete', 1); } } if (R() < dt * 26) { const x = p.x + rr(-13, 13), z = p.z + rr(-13, 13), y = g.world.surface(Math.floor(x), Math.floor(z)) + 1; for (let i = 0; i < 4; i++) g.e.particle(x, y + .05, z, rr(-1.4, 1.4), rr(1, 2.6), rr(-1.4, 1.4), [.13, .05, .25], .09, .5, 8); } } else if (st.fait) st.fait = 0;
    // lanternes au ciel
    if (F && this.f > .2 && (this.t -= dt) < 0) { const n0 = this.list.length < 125; this.t = n0 ? .05 : .45; const a = R() * 6.28, d = 12 + 78 * Math.sqrt(R()), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, y = Math.max(g.world.loaded(Math.floor(x), Math.floor(z)) ? g.world.surface(Math.floor(x), Math.floor(z)) + 2 : p.y, p.y - 6); this.add(x, y + (n0 ? rr(0, 1) ** 1.4 * 40 : 0), z, { s: rr(1.1, 2.1) }); }
    if (!this.list.length) { if (this.mesh) this.mesh.count = 0; return; } if (!this.mesh) this.make(); let i = 0; for (const l of this.list) { l.t += dt; l.y += l.vy * dt; l.x += Math.sin(l.t * .4 + l.a) * .35 * dt + .25 * dt; l.z += Math.cos(l.t * .33 + l.a) * .35 * dt; const k = Math.min(1, l.t * 1.5) * Math.min(1, (l.life - l.t) / 6) * l.s; if (k <= 0) continue; this.V.set(l.x, l.y, l.z); this.Q.setFromEuler(this.E.set(Math.sin(l.t + l.a) * .08, l.a + l.t * .2, Math.cos(l.t * .8 + l.a) * .08)); this.S.set(k, k, k); this.mesh.setMatrixAt(i++, this.M.compose(this.V, this.Q, this.S)); } this.mesh.count = i; this.mesh.instanceMatrix.needsUpdate = true; this.list = this.list.filter(l => l.t < l.life);
  }
  /* au matin : le vœu retombe */
  matin() { const g = this.g, s = this.s; if (s.voeu && s.voeu !== s.rendu && s.voeu === g.day - 1) { s.rendu = s.voeu; const v = VOEUX[R() * VOEUX.length | 0]; g.giveOrDrop(v[0], v[1]); g.ui.pick(v[0], v[1]); g.toast('Ton vœu est retombé dans la rosée : ' + v[2].toLowerCase() + '.', 'big'); } }
  /* teintes du ciel (appelé par updateSky) */
  ciel(z, h, sc, am) { const m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), k = this.k, f = this.f; return k < .01 && f < .01 ? [z, h, sc, am] : [m(m(z, [.10, .025, .19], k * .95), [.07, .06, .20], f * .5), m(m(h, [.50, .17, .50], k * .92), [.42, .24, .26], f * .55), m(sc, [.26, .13, .40], k * .8), m(m(am, [.14, .08, .23], k * .8), [.13, .10, .15], f * .6)]; }
}
void blocks;
