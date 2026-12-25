// Terres Pliées — ambiance sonore, entièrement synthétisée (aucun fichier audio).
//
// Principe : chaque bruitage est calculé une fois, en JavaScript, dans quelques tampons
// (variantes), par petites tranches après unlock(). À la lecture il ne reste qu'une source,
// un gain et un panoramique : très léger pour un téléphone.
// Matière commune : du papier. Un froissement est une pluie de micro-claquements d'énergies
// très inégales (loi de puissance), un pli est un claquement net suivi d'une résonance de carton.

const SR = 32000;               // fréquence des bruitages
const MAX_VOICES = 24;          // voix de bruitage simultanées
const MAX_EVENTS = 8;           // petits événements d'ambiance simultanés
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const pick = (a) => a[(Math.random() * a.length) | 0];
const between = (a, b) => a + Math.random() * (b - a);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/* ==================================================================== */
/* ATELIER DE SYNTHÈSE                                                   */
/* ==================================================================== */
// Enveloppes, x de 0 à 1
const ENV = {
  dec: (x, c) => Math.exp(-c * x) * (1 - x),              // percussif
  bell: (x, c) => Math.pow(Math.sin(Math.PI * x), c),     // cloche
  swell: (x, c) => Math.pow(x, c) * (x > .94 ? (1 - x) / .06 : 1), // qui se tend
  flat: () => 1,
  hold: (x) => Math.min(1, x / .08, (1 - x) / .25),       // tenu
};
// Interpolation d'une liste de points (hauteurs, formants)
function track(p, x) {
  if (typeof p === 'number') return p;
  const n = p.length - 1, k = Math.min(n - 1, (x * n) | 0);
  return p[k] + (p[k + 1] - p[k]) * (x * n - k);
}

// Les couches sont des générateurs : on peut les calculer par tranches sans bloquer l'image.
class Synth {
  constructor(dur, seed, rate = SR) {
    this.rate = rate; this.o = new Float32Array(Math.ceil(dur * rate)); this.r = rng(seed); this.ops = [];
  }
  rnd(a = 0, b = 1) { return a + this.r() * (b - a); }
  step() { while (this.ops.length) { if (!this.ops[0].next().done) return true; this.ops.shift(); } return false; }
  run() { while (this.step()); return this.o; }

  // Bruit filtré. m : 'lp' | 'bp' | 'hp' ; f : hauteur ou points ; am : modulation (secondes) -> gain
  noise(p) { this.ops.push(this._noise(p)); return this; }
  * _noise({ t = 0, d, a = 1, at = .0015, f = 1000, q = .7, m = 'bp', e = 'dec', c = 4, am = null }) {
    const { o, r, rate } = this, n0 = Math.max(0, (t * rate) | 0), n = Math.min(o.length - n0, (d * rate) | 0);
    const env = ENV[e], an = at * rate, k = 1 / q;
    // Une bande étroite porte peu d'énergie : on compense, pour que `a` se compare à celui d'un sinus
    if (m === 'bp') { const fm = typeof f === 'number' ? f : f.reduce((u, v) => u + v, 0) / f.length; a *= clamp(Math.pow(rate * q / (3.14 * fm), .4), 1, 3); }
    let s1 = 0, s2 = 0, g = 0, a1 = 0, a2 = 0, a3 = 0, ev = 0, de = 0;
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) {
        const x = i / n, x2 = Math.min(1, (i + 32) / n);
        g = Math.tan(Math.PI * clamp(track(f, x), 20, rate * .45) / rate);
        a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
        ev = env(x, c); let e2 = env(x2, c);
        if (am) { ev *= am(i / rate); e2 *= am((i + 32) / rate); }
        de = (e2 - ev) / 32;
      }
      const v0 = r() * 2 - 1, v3 = v0 - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
      s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
      const y = m === 'lp' ? v2 : m === 'hp' ? v0 - k * v1 - v2 : v1 * k;
      o[n0 + i] += y * ev * a * (i < an ? i / an : 1);
      ev += de;
      if ((i & 4095) === 4095) yield;
    }
  }

  // Froissement : n micro-claquements résonants entre f0 et f1. pw : inégalité des énergies.
  crackle(p) { this.ops.push(this._crackle(p)); return this; }
  * _crackle({ t = 0, d, n, a = 1, f0 = 1500, f1 = 7000, e = 'dec', c = 3, pw = 4, len = .004, tone = .5, wrap = false }) {
    const { o, r, rate } = this, env = ENV[e], N = o.length;
    for (let j = 0; j < n; j++) {
      const x = r(), amp = a * env(x, c) * (.12 + Math.pow(r(), pw));
      const pos = ((t + x * d) * rate) | 0;
      const w = TAU * f0 * Math.pow(f1 / f0, r()) / rate, ph = r() * TAU;
      const L = (len * (.4 + r() * 1.4) * rate) | 0, k = 5 / L;
      let g = amp * 1.5, l1 = 0, l2 = 0;
      const dec = Math.exp(-k), lk = Math.min(1, w * 1.1), lg = (1 - tone) * Math.pow(lk, -.6); // le bruit du grain suit sa hauteur
      for (let i = 0; i < L; i++) {
        let q = pos + i;
        if (q >= N) { if (!wrap) break; q -= N; }
        l1 += (r() * 2 - 1 - l1) * lk; l2 += (l1 - l2) * lk;
        o[q] += g * (i < 6 ? i / 6 : 1) * (tone * Math.sin(ph + w * i) + lg * l2);
        g *= dec;
      }
      if ((j & 63) === 63) yield;
    }
  }

  // Résonances amorties : [[fréquence, gain, durée à -60 dB], …]
  modes(list, p) { this.ops.push(this._modes(list, p)); return this; }
  * _modes(list, { t = 0, a = 1, at = .0008, k = 1 } = {}) {
    const { o, rate } = this, n0 = (t * rate) | 0, an = at * rate;
    for (const [f, g, d] of list) {
      const n = Math.min(o.length - n0, (d * rate) | 0), rr = Math.exp(-6.9 / (d * rate)), w = TAU * f * k / rate;
      const b1 = 2 * Math.cos(w) * rr, b2 = rr * rr;
      let y1 = 0, y2 = -Math.sin(w) / rr;
      for (let i = 0; i < n; i++) {
        const y = b1 * y1 - b2 * y2; y2 = y1; y1 = y;
        o[n0 + i] += y * g * a * (i < an ? i / an : 1);
      }
      yield;
    }
  }

  // Coup sourd : sinus dont la hauteur tombe de f0 à f1
  thump({ t = 0, d = .12, a = 1, f0 = 180, f1 = 70, c = 4, dr = 30 }) {
    return this.tone({ t, d, a: a * .55, c, at: .0015, f: (x) => f1 + (f0 - f1) * Math.exp(-dr * x * d) });
  }

  // Oscillateur. w : 'sin' | 'tri' | 'saw' ; f : hauteur, points ou fonction de x ; vib [Hz, demi-tons]
  tone(p) { this.ops.push(this._tone(p)); return this; }
  * _tone({ t = 0, d, a = 1, f, w = 'sin', at = .004, e = 'dec', c = 4, vib = null, jit = 0, am = null }) {
    const { o, r, rate } = this, n0 = Math.max(0, (t * rate) | 0), n = Math.min(o.length - n0, (d * rate) | 0);
    const env = ENV[e], an = at * rate, fn = typeof f === 'function' ? f : (x) => track(f, x);
    let ph = 0, inc = 0, ev = 0, de = 0, jt = 0;
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) {
        const x = i / n;
        jt += (r() * 2 - 1 - jt) * .3;
        inc = fn(x) * (1 + jit * jt) * (vib ? 1 + vib[1] * .0578 * Math.sin(TAU * vib[0] * i / rate) : 1) / rate;
        ev = env(x, c); let e2 = env(Math.min(1, (i + 32) / n), c);
        if (am) { ev *= am(i / rate); e2 *= am((i + 32) / rate); }
        de = (e2 - ev) / 32;
      }
      ph += inc; if (ph >= 1) ph -= 1;
      let y;
      if (w === 'sin') y = Math.sin(TAU * ph);
      else if (w === 'tri') y = 4 * Math.abs(ph - .5) - 1;
      else { y = 2 * ph - 1; if (ph < inc) { const z = ph / inc; y -= z + z - z * z - 1; } else if (ph > 1 - inc) { const z = (ph - 1) / inc; y -= z * z + z + z + 1; } }
      o[n0 + i] += y * ev * a * (i < an ? i / an : 1);
      ev += de;
      if ((i & 4095) === 4095) yield;
    }
  }

  // Gorge de papier : source (dent de scie irrégulière + souffle) à travers des formants
  // form : [[hauteur ou points, q, gain], …] ; rough : rugosité ; breath : part de souffle
  voice(p) { this.ops.push(this._voice(p)); return this; }
  * _voice({ t = 0, d, a = 1, f, form, breath = .3, rough = .3, rr = 34, jit = .04, at = .02, e = 'hold', c = 2, vib = null, am = null }) {
    const sub = new Synth(d, (this.r() * 1e9) | 0, this.rate), { rate } = this, r = this.r;
    sub.tone({ d, f, w: 'saw', a: 1 - breath * .7, at, e, c, jit, vib, am });
    sub.noise({ d, a: breath * 1.6, f: 2600, q: .4, m: 'lp', at, e, c, am });
    while (sub.step()) yield;
    const s = sub.o, n0 = (t * rate) | 0, n = Math.min(s.length, this.o.length - n0);
    let g = 1, gt = 1;
    const hold = (rate / rr) | 0;
    for (let i = 0; i < n; i++) { if (i % hold === 0) gt = 1 - rough * r(); g += (gt - g) * .02; s[i] *= g; }
    for (const [ff, q, gain] of form) {
      let s1 = 0, s2 = 0, gg = 0, a1 = 0, a2 = 0, a3 = 0; const k = 1 / q;
      for (let i = 0; i < n; i++) {
        if ((i & 63) === 0) { gg = Math.tan(Math.PI * clamp(track(ff, i / n), 40, rate * .45) / rate); a1 = 1 / (1 + gg * (gg + k)); a2 = gg * a1; a3 = gg * a2; }
        const v3 = s[i] - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
        s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
        this.o[n0 + i] += v1 * k * gain * a;
        if ((i & 8191) === 8191) yield;
      }
      yield;
    }
  }
}

// Mise au propre : sans composante continue, niveau perçu réglé, crêtes arrondies, bords fondus
function finish(o, level, rate, loop) {
  const n = o.length, hpk = 1 - TAU * 38 / rate, wk = 1 - Math.exp(-TAU * 420 / rate), win = (rate * .035) | 0;
  let x1 = 0, y1 = 0, lp = 0, hs = 0, acc = 0, cnt = 0, best = 1e-9;
  for (let i = 0; i < n; i++) {
    const x = o[i]; let y = x - x1 + hpk * y1; x1 = x; y1 = y;
    hs += (y - hs) * .82;               // aigus extrêmes adoucis
    o[i] = hs;
    lp += (hs - lp) * wk;               // pondération : le grave s'entend moins
    const p = hs - lp * .8; acc += p * p;
    if (++cnt === win) { if (acc / win > best) best = acc / win; acc = 0; cnt = 0; }
  }
  if (cnt > win / 3 && acc / win > best) best = acc / win;
  let g = level / Math.sqrt(best), pk = 0;
  for (let i = 0; i < n; i++) { const v = Math.abs(o[i]); if (v > pk) pk = v; }
  g = Math.min(g, 1.5 / (pk || 1));     // au-delà, l'arrondi des crêtes deviendrait audible
  const fi = loop ? 0 : (rate * .0012) | 0, fo = loop ? 0 : Math.min(n >> 2, (rate * .025) | 0);
  for (let i = 0; i < n; i++) {
    let v = o[i] * g; const m = Math.abs(v);
    if (m > .5) v = Math.sign(v) * (.5 + .32 * Math.tanh((m - .5) / .32));
    if (i < fi) v *= i / fi;
    if (i >= n - fo) v *= (n - 1 - i) / fo;
    o[i] = v;
  }
  return o;
}

/* ==================================================================== */
/* MATIÈRES : corps (résonance) + texture (froissement)                   */
/* ==================================================================== */
const MAT = {
  // brins de washi : souffle doux, presque sans corps
  grass: {
    lvl: .115,
    body: (s, t, k) => s.thump({ t, d: .05, a: .3 * k, f0: 190, f1: 110 }).noise({ t, d: .05, a: .45 * k, f: 1100, q: .7, at: .003, c: 4 }),
    tex: (s, t, k, d) => s.noise({ t, d: d * .9, a: .5 * k, f: [1700, 2500, 1900], q: .8, at: .008, c: 4 })
      .crackle({ t, d, n: 34 * d / .1, a: .45 * k, f0: 1100, f1: 3000, len: .003, tone: .3, pw: 3, c: 2.5 }),
  },
  // pâte pressée : choc sec et mat, gravillons
  stone: {
    lvl: .15,
    body: (s, t, k) => s.modes([[310, .8, .09], [505, .6, .07], [870, .45, .05], [1390, .3, .03]], { t, a: k, k: s.rnd(.94, 1.06) })
      .noise({ t, d: .022, a: 1.3 * k, f: 1300, q: .8, at: .0008, c: 5 }).thump({ t, d: .08, a: .8 * k, f0: 210, f1: 95 }),
    tex: (s, t, k, d) => s.crackle({ t, d, n: 20 * d / .1, a: .9 * k, f0: 700, f1: 2300, len: .008, tone: .55, pw: 3 }),
  },
  // tube de carton : creux et chaleureux
  wood: {
    lvl: .15,
    body: (s, t, k) => s.modes([[196, 1, .16], [428, .85, .12], [705, .4, .07], [1130, .22, .04]], { t, a: k, k: s.rnd(.94, 1.06) })
      .noise({ t, d: .012, a: .8 * k, f: 1900, q: .9, at: .0008, c: 5 }),
    tex: (s, t, k, d) => s.crackle({ t, d, n: 9 * d / .1, a: .75 * k, f0: 500, f1: 1700, len: .012, tone: .8, pw: 2.5 }),
  },
  // confettis : grain fin qui s'écoule, sans hauteur
  sand: {
    lvl: .1,
    body: (s, t, k) => s.noise({ t, d: .06, a: .5 * k, f: 420, q: .6, m: 'lp', at: .008, c: 4 }),
    tex: (s, t, k, d) => s.noise({ t, d: d * 1.1, a: .55 * k, f: [5200, 6400, 4300], q: .7, at: .012, c: 3 })
      .crackle({ t, d: d * 1.1, n: 90 * d / .1, a: .3 * k, f0: 4000, f1: 9500, len: .0014, tone: .15, pw: 2, c: 2 }),
  },
  // feuille franche : pli craquant, claquement net
  paper: {
    lvl: .13,
    body: (s, t, k) => s.noise({ t, d: .016, a: 1.7 * k, f: 2700, q: .9, at: .0008, c: 5 }).modes([[640, .5, .05], [1480, .35, .035]], { t, a: k, k: s.rnd(.9, 1.1) }),
    tex: (s, t, k, d) => s.crackle({ t: t + .004, d, n: 42 * d / .1, a: 1.3 * k, f0: 2300, f1: 8200, len: .0042, tone: .4, pw: 5, c: 2 }),
  },
  // papier de riz verni : tintements fins
  glass: {
    lvl: .1,
    body: (s, t, k) => s.modes([[2130, .6, .2], [3370, .5, .16], [4890, .3, .11], [6350, .15, .07]], { t, a: .8 * k, k: s.rnd(.92, 1.08) })
      .noise({ t, d: .006, a: .7 * k, f: 4000, q: .7, at: .0008, c: 5 }),
    tex: (s, t, k, d) => { for (let i = 0, n = Math.round(6 * d / .1); i < n; i++) s.modes([[s.rnd(2600, 6800), 1, s.rnd(.04, .13)]], { t: t + s.r() * s.r() * d, a: k * s.rnd(.08, .4) }); return s; },
  },
  // ouate : tassement sourd et grinçant
  snow: {
    lvl: .12,
    body: (s, t, k) => s.noise({ t, d: .1, a: .9 * k, f: [900, 480], q: .8, at: .01, c: 3 }),
    tex: (s, t, k, d) => s.crackle({ t, d: d * 1.15, n: 60 * d / .1, a: .9 * k, f0: 650, f1: 1700, len: .005, tone: .25, pw: 2, c: 1.6 }),
  },
  // feuille souple et humide : coup de fouet léger
  plant: {
    lvl: .105,
    body: (s, t, k) => s.noise({ t, d: .055, a: .9 * k, f: [900, 2600], q: 2, at: .006, c: 2.5 }).tone({ t: t + .012, d: .05, a: .35 * k, f: [380, 760], c: 4 }),
    tex: (s, t, k, d) => s.crackle({ t, d, n: 14 * d / .1, a: .55 * k, f0: 900, f1: 3000, len: .008, tone: .6, pw: 3 }),
  },
  // feuille d'or : plaque mince, partiels inharmoniques
  metal: {
    lvl: .115,
    body: (s, t, k) => s.modes([[587, .7, .28], [1043, .6, .24], [1721, .5, .18], [2764, .35, .12], [4110, .2, .07]], { t, a: .8 * k, k: s.rnd(.95, 1.05) })
      .noise({ t, d: .008, a: .8 * k, f: 3000, q: .7, at: .0008, c: 5 }),
    tex: (s, t, k, d) => s.crackle({ t, d, n: 12 * d / .1, a: .45 * k, f0: 1600, f1: 5200, len: .016, tone: .9, pw: 3 }),
  },
};

/* ==================================================================== */
/* RECETTES : nom -> { d durée, l niveau perçu, v variantes, r portée, f } */
/* ==================================================================== */
const SFX = {};
const def = (name, d, l, v, f, r = 40) => { SFX[name] = { d, l, v, f, r }; };

for (const m in MAT) {
  const M = MAT[m], L = M.lvl;
  def('step_' + m, .17, L * .5, 5, (s) => {
    M.tex(s, .002, .8, .07); M.body(s, .002, .4); M.tex(s, s.rnd(.04, .055), .45, .07);
  }, 24);
  def('dig_' + m, .22, L * .75, 4, (s) => { M.body(s, .001, .75); M.tex(s, .003, .7, .11); }, 30);
  def('break_' + m, .5, L * 1.25, 5, (s) => {
    M.body(s, .001, 1.1); M.tex(s, .002, 1.1, .2);
    for (let i = 0; i < 4; i++) { const t = .06 + i * .055 + s.rnd(0, .035), k = .42 - i * .08; M.body(s, t, k * .7); M.tex(s, t, k, .08); }
  });
  def('place_' + m, .26, L * 1.1, 4, (s) => {
    M.body(s, .001, 1.15); s.noise({ t: .001, d: .01, a: .5, f: 1100, q: .7, at: .0008, c: 5 });
    M.tex(s, .006, .3, .06); M.body(s, s.rnd(.05, .065), .22);
  });
}

/* --- joueur --- */
def('jump', .2, .055, 3, (s) => s.noise({ d: .16, f: [600, 1500, 2300], q: 1.1, at: .02, c: 2.5 }).crackle({ d: .09, n: 16, a: .5 }));
def('land', .26, .12, 3, (s) => { s.thump({ d: .16, a: 1.2, f0: 170, f1: 62 }).noise({ d: .1, a: .9, f: 700, q: .6, c: 5 }).crackle({ t: .01, d: .16, n: 45, a: .7, f0: 1000, f1: 4500 }); });
def('hurt', .32, .15, 4, (s) => {   // une déchirure brève sur un choc mat
  s.thump({ d: .14, a: .9, f0: 260, f1: 110 }).noise({ t: .01, d: .17, a: .9, f: [1500, 3100, 2100], q: 1.3, at: .004, c: 2.5, am: (t) => .55 + .45 * Math.sin(TAU * 95 * t) })
    .crackle({ t: .01, d: .22, n: 40, a: .8, f0: 1500, f1: 5000 });
});
def('eat', .52, .11, 3, (s) => { for (let i = 0; i < 3; i++) { const t = .002 + i * .15 + s.rnd(0, .02); s.crackle({ t, d: .1, n: 34, a: 1 - i * .18, f0: 750, f1: 2900, len: .007, pw: 3 }).noise({ t, d: .06, a: .5, f: 900, q: 1, at: .004 }); } });
def('pickup', .17, .085, 4, (s) => s.tone({ d: .11, a: .8, f: [560, 980, 1150], w: 'tri', c: 5 }).crackle({ d: .05, n: 9, a: .5, f0: 2500, f1: 6500 }));
def('throw', .24, .075, 3, (s) => s.noise({ d: .22, f: [800, 2600, 1300], q: 1.6, e: 'bell', c: 1.6 }));
def('swing', .22, .07, 4, (s) => s.noise({ d: .2, f: [700, s.rnd(1900, 2500), 900], q: 1.8, e: 'bell', c: 2 }).crackle({ t: .05, d: .1, n: 10, a: .25 }));
def('hit', .24, .16, 5, (s) => s.thump({ d: .1, a: .6, f0: 260, f1: 110 }).noise({ d: .035, a: 2.2, f: 1700, q: .8, at: .0008, c: 5 }).crackle({ t: .006, d: .14, n: 50, a: 1.3, f0: 1400, f1: 5500 }));
def('crit', .42, .18, 3, (s) => {
  s.thump({ d: .18, a: 1.1, f0: 300, f1: 75 }).noise({ d: .03, a: 2, f: 2300, q: .8, at: .0008, c: 5 }).crackle({ t: .01, d: .28, n: 90, a: 1, f0: 1500, f1: 6500 })
    .modes([[880, .4, .3], [1320, .3, .25], [2210, .15, .2]], { t: .012 });
});
def('sleep', 1.9, .06, 1, (s) => {
  s.noise({ d: 1.5, a: .8, f: [1700, 700, 380], q: .7, e: 'bell', c: 1.4 }).crackle({ d: .7, n: 60, a: .5, f0: 900, f1: 3200, c: 2 });
  [330, 247, 196].forEach((f, i) => s.modes([[f, .5, 1.1], [f * 2, .1, .6]], { t: .25 + i * .3, at: .03 }));
});
def('death', 1.8, .15, 1, (s) => {
  s.crackle({ d: .9, n: 330, a: 1, f0: 900, f1: 5200, c: 2.2, pw: 5 }).noise({ d: 1.4, a: .6, f: [2100, 700, 250], q: .8, at: .03, c: 2.5 })
    .thump({ t: .02, d: .5, a: 1.1, f0: 150, f1: 48, dr: 9 });
  [220, 185, 147].forEach((f, i) => s.modes([[f, .55, .9], [f * 2.01, .2, .6]], { t: .25 + i * .24, at: .01 }));
});
def('levelup', 1.1, .1, 1, (s) => { arp(s, [392, 523, 659, 784], .085, .7); s.crackle({ d: .3, n: 30, a: .15, f0: 3000, f1: 7500 }); });

/* --- interface et objets --- */
// Lame de papier pincée : attaque de carton, note courte et boisée
function arp(s, notes, gap, len, a = .5) {
  notes.forEach((f, i) => s.modes([[f, 1, len], [f * 2.76, .22, len * .3], [f * 5.4, .06, len * .12]], { t: .002 + i * gap, a, at: .0015 })
    .noise({ t: .002 + i * gap, d: .008, a: a * .4, f: 2200, q: .8, c: 5 }));
}
def('click', .06, .06, 3, (s) => s.noise({ d: .012, a: 1, f: 2100, q: 1.2, at: .001, c: 5 }).modes([[930, .6, .035]], { k: s.rnd(.95, 1.05) }));
def('open', .24, .07, 2, (s) => s.noise({ d: .2, f: [900, 2700], q: 1, e: 'bell', c: 1.3 }).crackle({ d: .16, n: 28, a: .7, e: 'bell', c: 1 }));
def('close', .22, .07, 2, (s) => s.noise({ d: .13, f: [2500, 900], q: 1, e: 'bell', c: 1.2 }).noise({ t: .12, d: .02, a: 1.5, f: 1100, q: .9, c: 5 }).modes([[340, .7, .07]], { t: .12 }));
def('craft', .62, .12, 3, (s) => {   // trois plis précis puis un tapotement de sceau
  for (let i = 0; i < 3; i++) { const t = .002 + i * .115; s.noise({ t, d: .07, a: .5, f: [1800, 3900], q: 1.4, e: 'swell', c: 1.5 }).noise({ t: t + .066, d: .012, a: 1.3, f: 2500 + i * 300, q: .9, c: 5 }).crackle({ t, d: .08, n: 12, a: .5 }); }
  s.modes([[262, 1, .16], [530, .6, .12], [880, .2, .08]], { t: .4 }).noise({ t: .4, d: .02, a: .9, f: 1100, c: 5 });
});
def('door', .42, .11, 2, (s) => {    // cloison qui coulisse
  s.noise({ d: .27, a: .6, f: [700, 1300, 1000], q: 1.3, e: 'bell', c: .8, am: (t) => .7 + .3 * Math.sin(TAU * 37 * t) }).crackle({ d: .25, n: 20, a: .35, f0: 700, f1: 2400, e: 'bell', c: 1 });
  MAT.wood.body(s, .27, .9);
});
def('chest', .5, .11, 2, (s) => {
  MAT.wood.body(s, .002, .6);
  s.tone({ t: .06, d: .24, a: .22, f: [210, 330, 290], w: 'saw', jit: .08, e: 'bell', c: 1, am: (t) => .5 + .5 * Math.sin(TAU * 31 * t) });
  s.crackle({ t: .1, d: .3, n: 45, a: .6, f0: 1600, f1: 5000 }); MAT.wood.body(s, .3, .4);
});
def('torch', .5, .08, 2, (s) => s.noise({ d: .45, f: [500, 1500, 800], q: .7, at: .03, c: 3 }).crackle({ t: .05, d: .4, n: 26, a: .9, f0: 900, f1: 3800, pw: 6 }), 16);
def('furnace', 1.3, .07, 2, (s) => s.noise({ d: 1.3, a: .5, f: [260, 380, 240], q: .7, e: 'bell', c: .7 }).crackle({ d: 1.2, n: 55, a: 1.2, f0: 600, f1: 3300, pw: 8, len: .006, e: 'bell', c: .5 }), 16);
def('page', .34, .09, 3, (s) => s.noise({ d: .27, a: .8, f: [1500, 3600, 2300], q: 1, e: 'bell', c: 1.3 }).crackle({ t: .03, d: .24, n: 40, a: .7, e: 'bell', c: 1 }).noise({ t: .25, d: .03, a: .7, f: 1300, c: 5 }));
def('quest', 1, .1, 1, (s) => { s.noise({ d: .2, a: .3, f: [1500, 3400], q: 1, e: 'bell' }); arp(s, [440, 587, 659], .15, .6); });
def('quest_done', 1.6, .115, 1, (s) => {
  s.thump({ d: .14, a: .8, f0: 200, f1: 90 }).noise({ d: .03, a: .9, f: 1000, c: 5 });     // coup de sceau
  arp(s, [440, 554, 659, 880], .13, .95);
  s.modes([[220, .3, 1], [330, .2, .9]], { t: .4, at: .02 });
});
def('discover', 2, .085, 1, (s) => {
  s.noise({ d: 1.5, a: .5, f: [600, 2200, 3200], q: .8, e: 'bell', c: 1.5 }).crackle({ d: 1.3, n: 80, a: .3, f0: 2500, f1: 7000, e: 'bell', c: 1.2 });
  [294, 440, 587, 880].forEach((f, i) => s.modes([[f, .5, 1.3], [f * 2.76, .06, .4]], { t: .12 + i * .17, at: .008 }));
});
def('error', .24, .07, 1, (s) => { MAT.wood.body(s, .001, .7); s.modes([[165, .9, .12]], { t: .1 }).noise({ t: .1, d: .02, a: .5, f: 700, c: 5 }); });
def('relay', .9, .11, 2, (s) => { MAT.wood.body(s, .001, 1); s.crackle({ d: .2, n: 26, a: .5 }); s.modes([[392, .5, .75], [588, .35, .65], [1181, .12, .4]], { t: .05, at: .004 }); });
def('portal', 2, .1, 1, (s) => {
  s.noise({ d: 1.9, a: .9, f: [300, 900, 3000, 800], q: 1.6, e: 'bell', c: 1.2, am: (t) => .7 + .3 * Math.sin(TAU * (4 + 5 * t) * t) })
    .tone({ d: 1.8, a: .35, f: [98, 147, 196, 147], e: 'bell', c: 1.2, vib: [5, .3] }).tone({ d: 1.8, a: .22, f: [197, 296, 394, 295], e: 'bell', c: 1.2 }).crackle({ d: 1.7, n: 170, a: .55, e: 'bell', c: 1.5 });
});

/* --- Entracte : lumière, scène, sceau, photo --- */
def('glow_on', .7, .06, 2, (s) => { s.noise({ d: .05, a: .7, f: 1500, q: .8, at: .001, c: 5 }).noise({ t: .02, d: .5, a: .4, f: [900, 3200], q: 1, e: 'bell', c: 1.5 }); s.modes([[523, .4, .5], [784, .3, .45], [1318, .12, .3]], { t: .05, at: .02 }); });
def('glow_off', .5, .05, 2, (s) => { s.noise({ d: .03, a: .8, f: 1100, q: .8, at: .001, c: 5 }).noise({ t: .01, d: .4, a: .5, f: [2400, 500], q: .9, at: .01, c: 2.5 }); s.modes([[392, .3, .3], [262, .3, .3]], { t: .02, at: .01 }); });
def('proj_on', .9, .12, 2, (s) => { MAT.metal.body(s, .001, .8); s.thump({ d: .12, a: .7, f0: 210, f1: 80 }).noise({ t: .06, d: .75, a: .35, f: [400, 1300, 900], q: 1.2, e: 'bell', c: 1.4 }); s.tone({ t: .06, d: .7, a: .2, f: [98, 104], e: 'bell', c: 1.3, vib: [9, .1] }); });
def('blow_out', 1.4, .15, 2, (s) => { s.noise({ d: 1.1, a: 1.2, f: [500, 1700, 380], q: .8, e: 'bell', c: 1.2, am: (t) => .7 + .3 * Math.sin(TAU * 13 * t) }).crackle({ d: .9, n: 90, a: .4, f0: 1200, f1: 5200, e: 'bell' }).thump({ t: .4, d: .3, a: .6, f0: 120, f1: 46 }); });
def('spring', .55, .12, 3, (s) => { MAT.wood.body(s, .001, .9); s.tone({ d: .42, a: .5, f: [150, 420, 330, 360], w: 'tri', at: .003, c: 3, vib: [26, .9] }).noise({ t: .01, d: .2, a: .6, f: [700, 2400], q: 1.2, at: .01, c: 3 }); });
def('seal', .7, .15, 2, (s) => { s.crackle({ d: .16, n: 26, a: .4, f0: 700, f1: 2400 }); s.thump({ t: .12, d: .2, a: 1.2, f0: 190, f1: 58 }).noise({ t: .12, d: .04, a: 1.2, f: 900, q: .7, at: .001, c: 5 }); MAT.wood.body(s, .12, .7); s.noise({ t: .2, d: .35, a: .35, f: [2600, 700], q: .8, at: .02, c: 2 }); });
def('photo_on', .5, .06, 1, (s) => { MAT.wood.body(s, .001, .5); s.crackle({ t: .05, d: .25, n: 34, a: .7, f0: 1500, f1: 5200 }); MAT.metal.body(s, .24, .3); });
def('photo', .5, .12, 2, (s) => { for (const [t, k] of [[.001, 1], [.11, .7]]) { s.noise({ t, d: .018, a: 1.5 * k, f: 3200, q: .8, at: .0006, c: 5 }).modes([[740, .4, .03], [1900, .3, .02]], { t, a: k }); MAT.wood.body(s, t, .35 * k); } s.crackle({ t: .16, d: .3, n: 30, a: .5, f0: 1800, f1: 6000 }); });
def('coups', 1.7, .2, 1, (s) => { for (const t of [.001, .5, 1]) { MAT.wood.body(s, t, 1.3); s.thump({ t, d: .24, a: 1.4, f0: 150, f1: 52 }).noise({ t, d: .02, a: 1, f: 1000, q: .8, at: .001, c: 5 }); } });
def('bravo', 3.6, .11, 1, (s) => { s.noise({ d: 3.4, a: .35, f: [1500, 1900, 1400], q: .5, e: 'bell', c: 1.1 }); for (let i = 0; i < 260; i++) { const x = s.r(), t = .05 + x * 3.2, k = Math.sin(Math.PI * Math.min(1, x * .9 + .12)); s.noise({ t, d: .022, a: s.rnd(.3, 1) * k, f: s.rnd(900, 2300), q: 1.2, at: .0008, c: 5 }); } });

/* --- eau --- */
const bub = (s, t, f, a = .5, d = .07) => s.tone({ t, d, a, f: [f, f * 1.25, f * 1.9], c: 3, at: .004 });
def('splash', .75, .13, 3, (s) => {
  s.noise({ d: .5, a: 1, f: [1100, 2300, 1100], q: .6, at: .008, c: 4 }).thump({ d: .16, a: .7, f0: 220, f1: 90 }).crackle({ t: .02, d: .4, n: 60, a: .5, f0: 1200, f1: 4500, tone: .7 });
  for (let i = 0; i < 8; i++) bub(s, .06 + s.r() * .5, s.rnd(420, 1250), s.rnd(.1, .4));
});
def('cast', .6, .08, 2, (s) => { s.noise({ d: .3, a: 1, f: [600, 2600, 1200], q: 1.6, e: 'bell', c: 1.6 }); for (let i = 0; i < 9; i++) MAT.wood.tex(s, .12 + i * .045, .3 - i * .02, .012); });
def('plop', .32, .09, 4, (s) => { bub(s, .002, s.rnd(300, 420), .9, .12); s.noise({ d: .06, a: .5, f: 1500, q: .7, at: .002, c: 4 }); bub(s, .09, s.rnd(520, 760), .4, .07); }, 26);
def('bite', .5, .13, 3, (s) => { s.noise({ d: .12, a: .8, f: [900, 1900], q: .7, at: .004, c: 4 }); for (let i = 0; i < 4; i++) bub(s, .01 + i * .07, s.rnd(260, 520), .8, .08); s.modes([[659, .5, .22], [988, .35, .2]], { t: .02, at: .004 }); }, 34);
def('reel', .16, .06, 4, (s) => { for (let i = 0; i < 3; i++) { MAT.wood.body(s, .002 + i * .045, .4); s.noise({ t: .002 + i * .045, d: .006, a: .7, f: 2600, q: 1, at: .0006, c: 5 }); } }, 24);
def('snap', .4, .14, 2, (s) => { s.noise({ d: .02, a: 1.6, f: 3000, q: .8, at: .0006, c: 5 }).tone({ d: .22, a: .6, f: [900, 240], w: 'tri', at: .001, c: 4 }).noise({ t: .02, d: .25, a: .4, f: [2200, 700], q: 1, at: .01, c: 3 }); });
def('swim', .55, .07, 4, (s) => { s.noise({ d: .5, f: [450, 1150, 600], q: .8, e: 'bell', c: 1.5 }); for (let i = 0; i < 4; i++) bub(s, .1 + s.r() * .3, s.rnd(350, 850), .25); }, 24);
def('bubble', .36, .07, 4, (s) => { for (let i = 0; i < 5; i++) bub(s, .002 + i * .05 + s.r() * .03, s.rnd(320, 980), s.rnd(.3, .8), .075); }, 24);
def('boat', .8, .08, 3, (s) => { s.noise({ d: .65, f: [380, 900, 500], q: .8, e: 'bell', c: 1.3 }); MAT.wood.body(s, .03, .35); for (let i = 0; i < 5; i++) bub(s, .2 + s.r() * .45, s.rnd(380, 900), .22); }, 30);
def('glide', 1.1, .06, 3, (s) => s.noise({ d: 1.1, f: [500, 950, 700], q: 1, e: 'bell', c: 1 }).noise({ d: 1.1, a: .3, f: 3300, q: .7, e: 'bell', c: 1, am: (t) => .5 + .5 * Math.sin(TAU * 17 * t) }));

/* --- LE PLI, son signature --- */
def('fold_ready', .8, .1, 2, (s) => {   // un ongle qui marque la ligne, puis le fil se tend
  s.noise({ d: .2, a: .55, f: [1500, 4200], q: 2, e: 'swell', c: 1.3 }).noise({ t: .19, d: .014, a: 1.5, f: 2900, q: .9, at: .0008, c: 5 });
  s.modes([[294, .6, .55], [441, .4, .5], [884, .15, .3]], { t: .19 }).crackle({ d: .24, n: 22, a: .5, f0: 2500, f1: 7000, e: 'swell', c: 1 });
}, 90);
def('fold_start', 1.7, .17, 2, (s) => { // la Feuille se froisse largement et se tend
  s.noise({ d: 1.65, a: .8, f: [240, 420, 900, 2100], q: .75, e: 'swell', c: 1.3, am: (t) => .75 + .25 * Math.sin(TAU * (3 + 7 * t) * t) })
    .noise({ d: 1.65, a: .35, f: [1500, 2600, 5200], q: 1.1, e: 'swell', c: 1.8 })
    .crackle({ d: .7, n: 150, a: .75, f0: 600, f1: 2600, len: .009, e: 'bell', c: .8, pw: 5 })
    .crackle({ d: 1.62, n: 760, a: 1, f0: 1300, f1: 6200, e: 'swell', c: 1.1, pw: 6 })
    .tone({ t: .1, d: 1.55, a: .28, f: [44, 52, 74, 128], w: 'tri', e: 'swell', c: 1, jit: .03 })
    .tone({ t: .3, d: 1.35, a: .13, f: [150, 190, 300, 520], w: 'saw', e: 'swell', c: 1.6, jit: .12, am: (t) => .5 + .5 * Math.sin(TAU * (14 + 22 * t) * t) });
}, 90);
def('fold_end', 2.1, .24, 2, (s) => {   // le claquement, puis le grave qui reste dans l'air
  s.noise({ d: .035, a: 2.4, f: 1500, q: .6, at: .0008, c: 5 }).noise({ t: .011, d: .05, a: 1.5, f: 3200, q: .8, at: .001, c: 5 })
    .thump({ d: .5, a: 2, f0: 190, f1: 54, c: 3.2, dr: 20 })
    .modes([[55, 1.1, 1.9], [82.5, .6, 1.6], [110, .75, 1.5], [165, .55, 1.2], [221, .45, 1], [331, .28, .7]], { t: .004, at: .004 })
    .modes([[415, .5, .14], [690, .35, .1]], { t: .001 })
    .noise({ t: .02, d: 1.2, a: .5, f: [1500, 500, 260], q: .6, at: .01, c: 4 })
    .crackle({ t: .03, d: 1.3, n: 260, a: .85, f0: 1200, f1: 5200, c: 4, pw: 5 });
}, 110);
def('unfold', 2.2, .17, 2, (s) => {     // relâchement, grande ouverture, la terre se repose
  s.noise({ d: .025, a: 1.2, f: 2300, q: .8, at: .001, c: 5 })
    .noise({ t: .01, d: 1.5, a: .9, f: [2600, 1500, 700, 330], q: .75, at: .06, c: 2.2, am: (t) => .7 + .3 * Math.sin(TAU * (11 - 3 * t) * t) })
    .crackle({ t: .01, d: 1.4, n: 520, a: .95, f0: 1100, f1: 6000, c: 2.4, pw: 5 })
    .tone({ d: 1.1, a: .45, f: [132, 84, 58, 50], w: 'tri', at: .03, c: 1.6 })
    .thump({ t: 1.12, d: .5, a: .9, f0: 120, f1: 50, dr: 14 }).modes([[110, .35, .8], [165, .22, .7], [220, .16, .6]], { t: 1.12, at: .006 })
    .noise({ t: 1.12, d: .3, a: .5, f: 600, q: .6, at: .006 }).crackle({ t: 1.13, d: .5, n: 50, a: .4, f0: 900, f1: 3400 });
}, 90);

/* --- créatures --- */
// Froissé : un souffle rauque dont chaque frisson fait craquer la boule de papier
def('crumple_idle', 1.25, .085, 4, (s) => {
  const f = s.rnd(66, 84);
  s.voice({ t: .02, d: 1.05, f: [f, f * 1.22, f * .82], breath: .62, rough: .75, rr: 21, jit: .09, at: .12, e: 'bell', c: .8, form: [[[330, 520, 300], 4, 1], [[1050, 1350, 880], 5, .6], [2500, 4, .25]] })
    .crackle({ d: 1.1, n: 85, a: .55, f0: 900, f1: 4200, e: 'bell', c: 1.2, pw: 6 });
}, 30);
def('crumple_hurt', .5, .14, 3, (s) => {
  const f = s.rnd(150, 190);
  s.voice({ d: .36, f: [f * 1.5, f * 1.1, f * .7], breath: .5, rough: .6, rr: 60, jit: .08, at: .008, e: 'dec', c: 2, form: [[[900, 480], 3, 1], [[2100, 1300], 4, .7]] })
    .crackle({ d: .36, n: 120, a: 1.1, f0: 1200, f1: 5500, pw: 4 }).thump({ d: .1, a: .5, f0: 220, f1: 90 });
}, 34);
def('crumple_die', 1.5, .14, 2, (s) => {
  s.voice({ d: 1.1, f: [210, 150, 88, 48], breath: .6, rough: .8, rr: 26, jit: .1, at: .015, e: 'dec', c: 1.5, form: [[[820, 500, 260], 3.5, 1], [[1900, 1200, 700], 4, .6]] })
    .crackle({ d: .9, n: 300, a: 1.1, f0: 1000, f1: 5500, c: 2, pw: 5 }).crackle({ t: .9, d: .5, n: 34, a: .35, f0: 1800, f1: 5000 }).noise({ t: .2, d: 1.1, a: .13, f: [1800, 600], q: .8, e: 'bell' });
}, 34);
def('spit', .42, .12, 3, (s) => { s.noise({ d: .1, a: 1, f: [500, 1900], q: 2, at: .01, c: 2 }).tone({ d: .15, a: .8, f: [190, 420, 130], c: 3 }); for (let i = 0; i < 5; i++) bub(s, .08 + s.r() * .22, s.rnd(240, 620), .4); }, 34);
def('scissor', .34, .1, 4, (s) => {     // deux lames qui glissent puis se ferment
  s.noise({ d: .11, a: .5, f: [2500, 4400], q: 3, e: 'swell', c: 1.4 });
  for (const t of [.11, .19]) s.modes([[1890, .5, .13], [2810, .45, .1], [4270, .22, .06]], { t, a: t < .15 ? 1 : .5, k: s.rnd(.95, 1.05) }).noise({ t, d: .012, a: 1, f: 2700, q: .8, at: .001, c: 5 });
}, 34);
def('flap', .3, .08, 4, (s) => { for (const t of [0, .13]) s.noise({ t, d: .11, a: t ? .7 : 1, f: [420, 1500, 500], q: .9, e: 'bell', c: 1.6 }).crackle({ t: t + .03, d: .06, n: 14, a: .5, f0: 1600, f1: 4800 }); }, 34);
def('hare', .22, .05, 3, (s) => { for (const t of [0, .09]) s.tone({ t, d: .07, a: .8, f: [1150, 1650, 1250], w: 'tri', e: 'bell', c: 1.2 }).noise({ t, d: .06, a: .4, f: 2400, q: 1, e: 'bell' }); }, 24);
def('deer', .95, .075, 3, (s) => { const f = s.rnd(230, 270); s.voice({ d: .9, f: [f, f * 1.5, f * 1.35, f * .85], breath: .35, rough: .25, at: .05, e: 'bell', c: .8, vib: [6, .25], form: [[[560, 780, 540], 4, 1], [[1500, 1800, 1400], 5, .5]] }); }, 44);
def('crane', .85, .075, 3, (s) => { for (let i = 0; i < 2; i++) { const f = s.rnd(620, 700); s.voice({ t: i * .36, d: .34, a: 1 - i * .25, f: [f, f * 1.22, f * 1.1], breath: .2, rough: .55, rr: 75, at: .02, e: 'bell', c: .7, form: [[1350, 3, 1], [2600, 4, .5]] }); } }, 56);
def('fox', .42, .08, 3, (s) => { for (let i = 0; i < 2; i++) { const f = s.rnd(420, 480); s.voice({ t: i * .19, d: .15, a: 1 - i * .2, f: [f, f * 1.6, f * .85], breath: .35, rough: .3, at: .01, e: 'dec', c: 1.6, form: [[[900, 1300, 800], 3, 1], [2600, 4, .35]] }); } }, 40);
def('boar', .6, .1, 3, (s) => { for (let i = 0; i < 2; i++) { const f = s.rnd(78, 96); s.voice({ t: i * .26, d: .26, f: [f, f * 1.3, f * .9], breath: .5, rough: .7, rr: 28, jit: .07, at: .02, e: 'bell', c: .7, form: [[[380, 520, 340], 3, 1], [[1150, 1500, 1100], 4, .5]] }); } }, 36);
def('boss_roar', 2.6, .22, 2, (s) => {
  s.voice({ d: 2.4, a: 1.1, f: [58, 92, 84, 46], breath: .45, rough: .7, rr: 24, jit: .06, at: .12, e: 'hold', form: [[[260, 620, 520, 230], 3, 1.1], [[800, 1500, 1200, 650], 4, .7], [[2300, 3000, 2300], 4, .25]] })
    .voice({ d: 2.3, a: .5, f: [87, 139, 124, 67], breath: .3, rough: .8, rr: 31, jit: .08, at: .15, e: 'hold', form: [[[420, 900, 700, 330], 3, 1]] })
    .tone({ d: 2.3, a: .14, f: [48, 62, 58, 40], at: .1, e: 'hold' }).crackle({ d: 2.4, n: 620, a: .9, f0: 700, f1: 4600, e: 'bell', c: .7, pw: 5, len: .006 });
}, 100);
def('boss_hit', .8, .2, 3, (s) => s.thump({ d: .4, a: 1.7, f0: 170, f1: 48, dr: 16 }).noise({ d: .05, a: 1.7, f: 900, q: .6, at: .001, c: 5 }).modes([[92, .6, .6], [184, .5, .5], [277, .25, .35]], {}).crackle({ d: .55, n: 170, a: 1, f0: 700, f1: 4200, pw: 5 }), 70);

/* --- sous la Feuille --- */
def('boum', 2.2, .34, 3, (s) => s.thump({ d: .9, a: 2.6, f0: 150, f1: 30, dr: 9 }).noise({ d: .09, a: 2.4, f: 1100, q: .5, at: .0008, c: 5 }).noise({ t: .02, d: 1.5, a: 1.1, f: [900, 420, 160], q: .6, m: 'lp', at: .01, c: 2 }).crackle({ t: .08, d: 1.9, n: 420, a: 1, f0: 380, f1: 2600, pw: 4, len: .012, tone: .5, c: 1.6 }), 110);
def('meche', 2.4, .06, 2, (s) => s.noise({ d: 2.3, a: .5, f: [4200, 5600, 7000], q: 1.2, e: 'flat', am: (t) => .6 + .4 * Math.sin(TAU * 23 * t) }).crackle({ d: 2.3, n: 420, a: .9, f0: 2600, f1: 9000, e: 'flat', pw: 5, len: .003 }), 34);
def('tic', .09, .09, 2, (s) => s.modes([[1250, .9, .03], [2480, .4, .02]], { at: .0008 }), 34);
def('lueur', .5, .07, 3, (s) => s.crackle({ d: .06, n: 24, a: 1.2, f0: 1800, f1: 7000, pw: 3 }).modes([[1320, .3, .3], [1980, .2, .24]], { t: .05, at: .02 }), 24);
def('craque', .7, .15, 4, (s) => { for (const t of [.002, .16, .3, .37]) s.noise({ t, d: .02, a: 1.3 * (1 - t), f: 2100, q: .9, at: .0008, c: 5 }).crackle({ t, d: .14, n: 26, a: .8, f0: 900, f1: 3800, len: .006, tone: .5, pw: 3 }); }, 30);
def('gresille', .8, .12, 4, (s) => s.noise({ d: .75, a: 1, f: [5200, 3600, 2400], q: .7, at: .01, c: 2.2 }).crackle({ d: .7, n: 210, a: .9, f0: 2400, f1: 8000, pw: 4, len: .003, c: 2 }), 28);
def('bulle_cire', .6, .1, 5, (s) => { const f = s.rnd(80, 130); bub(s, .003, f, 1.2, .16); bub(s, .13, f * 1.6, .6, .1); s.noise({ t: .02, d: .3, a: .35, f: 600, q: 1, m: 'lp', e: 'bell' }); }, 26);
def('event_air', 1.1, .09, 3, (s) => s.noise({ d: 1.05, a: 1, f: [500, 1100, 700], q: .8, e: 'bell', c: .9 }).noise({ d: 1, a: .3, f: [2400, 3400, 2600], q: 1.4, e: 'bell' }), 30);
def('diapason', 3.4, .12, 1, (s) => s.modes([[528, 1, 3], [1056, .24, 1.8], [1584, .1, 1.1], [3310, .16, .35]], { at: .002 }).noise({ d: .01, a: .7, f: 3800, q: .8, at: .0008, c: 5 }).tone({ d: 3.2, a: .12, f: 264, e: 'dec', c: 1.4 }), 40);
def('echo', .9, .075, 3, (s) => s.modes([[792, .8, .7], [1584, .3, .4], [2376, .12, .25]], { at: .012 }), 30);
def('filon', .8, .12, 3, (s) => s.modes([[784, .8, .6], [1568, .35, .4], [2352, .16, .25], [3920, .07, .12]], { at: .002 }).noise({ d: .008, a: .6, f: 5000, q: .7, at: .0008, c: 5 }), 30);
def('snail', .6, .05, 3, (s) => { const f = s.rnd(300, 380); s.tone({ d: .5, a: .7, f: [f, f * 1.4, f * 1.1], w: 'tri', e: 'bell', c: 1.1, vib: [7, .3] }); }, 24);
def('geodin', .9, .15, 3, (s) => { for (let i = 0; i < 3; i++) { MAT.stone.body(s, .004 + i * .2, 1.1 - i * .2); MAT.stone.tex(s, .01 + i * .2, 1, .14); } s.modes([[1170, .16, .4], [1740, .1, .3]], { t: .05 }); }, 34);
def('_goutte', 1.5, .06, 5, (s) => { const f = s.rnd(700, 1500); for (let i = 0; i < 3; i++) { bub(s, .003 + i * .34, f, .9 * Math.pow(.42, i), .06); s.modes([[f * 1.7, .3 * Math.pow(.4, i), .35]], { t: .03 + i * .34, at: .004 }); } });
def('_spore', 1.6, .035, 4, (s) => { const b = s.rnd(900, 1500); s.tone({ d: 1.3, a: .7, f: [b, b * 1.5], e: 'bell', c: 1.4 }).tone({ t: .2, d: 1.2, a: .4, f: [b * 1.5, b * 2.2], e: 'bell', c: 1.4 }); });
def('_verre', 2.4, .04, 5, (s) => { const b = [523, 659, 784, 988, 1175][(s.r() * 5) | 0]; s.modes([[b, .7, 2], [b * 2.01, .25, 1.4], [b * 3.02, .1, .8]], { t: .01, at: .03 }).modes([[b * 1.5, .3, 1.4]], { t: .35, at: .05 }); });
def('_grillon_bas', 1.1, .03, 3, (s) => { const b = s.rnd(1900, 2500); for (let i = 0; i < 6; i++) s.tone({ t: .01 + i * .16, d: .09, a: .8, f: [b, b * 1.1], e: 'bell', c: .8 }); });
def('_glace', 1.3, .06, 4, (s) => { s.modes([[s.rnd(180, 260), .5, .5], [s.rnd(700, 900), .3, .3]], { t: .01 }).crackle({ d: .5, n: 34, a: .9, f0: 1800, f1: 7000, pw: 3, len: .005, tone: .6 }); });
def('_sable', 1.8, .04, 3, (s) => s.noise({ d: 1.7, a: .7, f: [5200, 4100, 5600], q: .8, e: 'bell', c: 1 }).crackle({ d: 1.6, n: 240, a: .3, f0: 4000, f1: 9000, e: 'bell', len: .0015 }));
def('_braise', 1.4, .06, 4, (s) => { s.crackle({ d: 1.2, n: 60, a: 1, f0: 900, f1: 5200, e: 'bell', pw: 5, len: .006 }); const f = s.rnd(70, 110); bub(s, .2, f, 1, .2); bub(s, .5, f * 1.4, .6, .14); });

/* --- moments du jour --- */
def('night_fall', 3.2, .1, 1, (s) => {  // la Feuille gémit, un gong étouffé
  s.modes([[73.4, .5, 3], [110, .35, 2.6], [147.4, .5, 2.4], [221, .5, 1.8], [311, .35, 1.4], [442, .15, 1]], { t: .05, at: .05 })
    .noise({ d: 3, a: .5, f: [1300, 600, 260], q: 1, e: 'bell', c: 1.2 }).crackle({ t: .2, d: 2.4, n: 130, a: .35, f0: 700, f1: 3000, e: 'bell', c: 1, pw: 6, len: .008 });
});
def('dawn', 3, .075, 1, (s) => {
  [294, 370, 440, 587].forEach((f, i) => s.modes([[f, .4, 1.8], [f * 2, .1, 1]], { t: .1 + i * .28, at: .04 }));
  s.noise({ d: 2.8, a: .35, f: [700, 2200, 3200], q: .8, e: 'bell', c: 1.4 }).crackle({ t: .3, d: 2, n: 50, a: .2, f0: 2500, f1: 7000, e: 'bell', c: 1 });
});

/* --- événements d'ambiance (noms internes) --- */
const chirp = (s, t, d, f, a = 1) => s.tone({ t, d, a, f, e: 'bell', c: 1.1 }).tone({ t, d, a: a * .1, f: f.map((v) => v * 2), e: 'bell', c: 1.1 });
def('_bird1', 1, .05, 4, (s) => { const b = s.rnd(2500, 3100), n = 3 + ((s.r() * 3) | 0); for (let i = 0; i < n; i++) chirp(s, .01 + i * .14, .1, [b * s.rnd(.95, 1.1), b * 1.35, b * s.rnd(.8, 1.05)]); });
def('_bird2', 1.2, .045, 3, (s) => { const b = s.rnd(1750, 2100); chirp(s, .01, .32, [b, b * 1.02, b * .98]); chirp(s, .42, .22, [b * 1.26, b * 1.3, b * 1.2]); chirp(s, .7, .4, [b * .95, b * .92, b * .88], .8); });
def('_bird3', .8, .04, 3, (s) => { const b = s.rnd(3300, 3900); for (let i = 0; i < 9; i++) chirp(s, .01 + i * .07, .05, [b, b * .86], .5 + .05 * i); });
def('_owl', 1.6, .05, 2, (s) => { const b = s.rnd(330, 380); for (const [t, d] of [[.02, .28], [.55, .16], [.8, .6]]) s.tone({ t, d, a: .8, f: [b * .95, b * 1.04, b * .93], e: 'bell', c: .8, vib: [5, .2] }).noise({ t, d, a: .12, f: 700, q: 1, e: 'bell' }); });
def('_cricket', .9, .03, 4, (s) => { const b = s.rnd(3900, 4700); for (let i = 0; i < 4; i++) s.tone({ t: .01 + i * .2, d: .13, a: .8, f: b, e: 'bell', c: .7, am: (t) => .5 + .5 * Math.sin(TAU * 58 * t) }); });
def('_frog', .7, .05, 3, (s) => { const f = s.rnd(120, 180); for (let i = 0; i < 2; i++) s.voice({ t: .01 + i * .28, d: .24, f: [f, f * 1.15], breath: .1, rough: .5, rr: 40, e: 'bell', c: .8, form: [[640, 5, 1], [1500, 6, .5]], am: (t) => .5 + .5 * Math.sin(TAU * 34 * t) }); });
def('_bamboo', .5, .07, 5, (s) => { const b = s.rnd(330, 620), n = 1 + ((s.r() * 3) | 0); for (let i = 0; i < n; i++) s.modes([[b * s.rnd(.97, 1.06), 1, .16], [b * 2.4, .4, .08], [b * 4.1, .15, .04]], { t: .003 + i * s.rnd(.08, .13), a: 1 - i * .28, at: .0015 }); });
def('_drop', .5, .05, 4, (s) => { const f = s.rnd(600, 1300); bub(s, .003, f, .9, .06); s.modes([[f * 1.7, .25, .3]], { t: .03, at: .004 }); });
def('_ink', .7, .06, 3, (s) => { const f = s.rnd(190, 330); bub(s, .003, f, 1, .13); bub(s, .16, f * 1.3, .4, .09); s.modes([[f, .25, .45]], { t: .06, at: .01 }); });
def('_gull', .95, .045, 3, (s) => { const b = s.rnd(950, 1150); for (let i = 0; i < 2; i++) s.voice({ t: .01 + i * .42, d: .38, a: 1 - .2 * i, f: [b, b * 1.35, b * .85], breath: .2, rough: .3, e: 'bell', c: .7, form: [[1900, 2, 1], [3100, 3, .3]] }); });
def('_leaf', .6, .045, 4, (s) => s.crackle({ d: .5, n: 45, a: .8, f0: 1500, f1: 5000, e: 'bell', c: 1.2 }).noise({ d: .5, a: .35, f: [1700, 3200, 2000], q: 1, e: 'bell' }));
def('_pencil', .9, .05, 5, (s) => { let t = .01; const n = 3 + ((s.r() * 3) | 0); for (let i = 0; i < n && t < .75; i++) { const d = s.rnd(.07, .2); s.noise({ t, d, a: s.rnd(.6, 1), f: i & 1 ? [2900, 2100] : [2100, 3000], q: 1.6, e: 'bell', c: .5, am: (u) => .6 + .4 * Math.sin(TAU * 140 * u) }); t += d + s.rnd(.01, .05); } });
def('_eraser', .8, .04, 2, (s) => { for (let i = 0; i < 4; i++) s.noise({ t: .01 + i * .17, d: .16, f: i & 1 ? [900, 600] : [600, 950], q: 1.4, e: 'bell', c: .8 }); });
def('_creak', 1, .045, 3, (s) => { const f = s.rnd(95, 150); s.voice({ d: .95, f: [f, f * 1.35, f * 1.1], breath: .1, rough: .5, rr: 22, jit: .1, at: .08, e: 'bell', c: .8, form: [[520, 6, 1], [1240, 7, .6]] }); });
def('_groan', 2.6, .05, 2, (s) => s.tone({ d: 2.5, a: .35, f: [62, 78, 55], w: 'tri', e: 'bell', c: 1.2, jit: .04 }).tone({ d: 2.5, a: .5, f: [186, 236, 163], e: 'bell', c: 1.5, jit: .03 }).noise({ d: 2.4, a: .3, f: [300, 520, 260], q: 2, e: 'bell', c: 1.4 }));
def('_tap', .5, .05, 3, (s) => { for (let i = 0; i < 3; i++) MAT.wood.body(s, .003 + i * .14 + s.r() * .02, .8 - i * .15); });
def('_furin', 1.3, .03, 3, (s) => { const b = s.rnd(1700, 2300); s.modes([[b, .6, 1.1], [b * 2.71, .2, .5]], { t: .003, at: .002 }).modes([[b * 1.02, .35, .8]], { t: .22, at: .002 }); });
// Notes du fond discret : longue, soufflée, sans attaque (référence la = 220 Hz)
def('_note', 6, .045, 1, (s) => s.tone({ d: 5.9, a: 1, f: 220, e: 'bell', c: 1.6, vib: [.7, .04] }).tone({ d: 5.6, a: .5, f: 220.7, e: 'bell', c: 1.8 }).tone({ d: 4.6, a: .22, f: 440.4, e: 'bell', c: 2 }).tone({ d: 3.6, a: .07, f: 661, e: 'bell', c: 2 }).noise({ d: 5.5, a: .08, f: 900, q: 2, e: 'bell', c: 1.5 }));
def('_dread', 5, .05, 1, (s) => s.tone({ d: 4.9, a: .8, f: 220, w: 'tri', e: 'bell', c: 1.3, jit: .008, am: (t) => .75 + .25 * Math.sin(TAU * 5.5 * t) }).tone({ d: 4.8, a: .5, f: 226, e: 'bell', c: 1.3 }).noise({ d: 4.9, a: .5, f: [260, 480, 240], q: 3, e: 'bell', c: 1.4 }));

/* ==================================================================== */
/* NAPPES D'AMBIANCE (boucles) : { d, rate, l, f }                       */
/* ==================================================================== */
// Modulation lente qui retombe juste à la fin de la boucle
const gust = (D, k, depth, ph = 0) => (t) => 1 - depth * (.5 + .3 * Math.sin(TAU * k * t / D + ph) + .2 * Math.sin(TAU * (k * 2 + 1) * t / D + ph * 2.3));
const wob = (list) => list.concat(list[0]);
const LOOPS = {
  wind: { d: 7, rate: 16000, l: .05, f: (s, D) => s.noise({ d: D, a: 1, f: wob([300, 430, 340, 520, 380]), q: .8, e: 'flat', am: gust(D, 1, .7) }).noise({ d: D, a: .4, f: 1000, q: .8, e: 'flat', am: gust(D, 2, .8, 1) }) },
  leaves: { d: 6, rate: 24000, l: .04, f: (s, D) => s.noise({ d: D, a: .5, f: wob([3100, 3800, 3300]), q: .8, e: 'flat', am: gust(D, 1, .85) }).crackle({ d: D - .02, n: 1100, a: .6, f0: 1800, f1: 6000, e: 'flat', pw: 5, len: .003 }) },
  sandy: { d: 6, rate: 24000, l: .03, f: (s, D) => s.noise({ d: D, a: .7, f: wob([2300, 3400, 2700]), q: 1, e: 'flat', am: gust(D, 1, .9) }).noise({ d: D, a: .9, f: wob([420, 610, 480]), q: 1.6, e: 'flat', am: gust(D, 1, .7, .4) }) },
  sea: { d: 9, rate: 16000, l: .06, f: (s, D) => s.noise({ d: D, a: 1, f: wob([420, 800, 480]), q: .5, e: 'flat', am: (t) => .3 + .7 * Math.pow(.5 + .5 * Math.sin(TAU * t / D), 2) }).noise({ d: D, a: .45, f: 2600, q: .6, e: 'flat', am: (t) => .08 + .9 * Math.pow(.5 + .5 * Math.sin(TAU * t / D - .7), 4) }).noise({ d: D, a: .6, f: 300, q: .6, m: 'lp', e: 'flat', am: gust(D, 2, .6, 2) }) },
  rain: { d: 5, rate: 24000, l: .06, f: (s, D) => s.noise({ d: D, a: .3, f: 3000, q: .5, e: 'flat' }).crackle({ d: D - .03, n: 1700, a: .7, f0: 1300, f1: 5200, e: 'flat', pw: 4, len: .004 }).crackle({ d: D - .05, n: 260, a: .8, f0: 420, f1: 1100, e: 'flat', pw: 3, len: .016, tone: .9 }) },
  crowd: { d: 8, rate: 16000, l: .04, f: (s, D) => { for (let v = 0; v < 6; v++) { const b = s.rnd(100, 215); let t = s.rnd(0, .8); while (t < D - .4) { const d = s.rnd(.1, .26); s.voice({ t, d, a: s.rnd(.35, 1), f: [b * s.rnd(.9, 1.2), b * s.rnd(.85, 1.1)], breath: .35, rough: .1, e: 'bell', c: .7, form: [[s.rnd(330, 650), 4, 1], [s.rnd(900, 1500), 5, .35]] }); t += d * s.rnd(.8, 1.2) + (s.r() < .22 ? s.rnd(.4, 1.3) : 0); } } s.noise({ d: D, a: .06, f: 600, q: .5, e: 'flat' }); } },
  cave: { d: 7, rate: 16000, l: .04, f: (s, D) => s.noise({ d: D, a: 1.2, f: wob([130, 170, 140]), q: 1.6, e: 'flat', am: gust(D, 1, .5) }).noise({ d: D, a: .35, f: wob([360, 460, 330, 410]), q: 5, e: 'flat', am: gust(D, 1, .9, 2) }) },
  under: { d: 6, rate: 16000, l: .05, f: (s, D) => s.noise({ d: D, a: 1.4, f: wob([210, 330, 240, 290]), q: 1.1, m: 'lp', e: 'flat', am: gust(D, 2, .5) }).noise({ d: D, a: .25, f: wob([480, 640, 520]), q: 4, e: 'flat', am: gust(D, 1, .8, 1) }) },
  blank: { d: 6, rate: 24000, l: .02, f: (s, D) => s.noise({ d: D, a: .5, f: 5200, q: .5, e: 'flat', am: gust(D, 1, .25) }).noise({ d: D, a: .35, f: wob([1150, 1300, 1200]), q: 5, e: 'flat', am: gust(D, 1, .9, 1) }) },
  ink: { d: 8, rate: 16000, l: .05, f: (s, D) => { for (const [f, a, k] of [[55, .55, 1], [82.5, .35, 2], [110.25, .55, 1], [165.25, .45, 3], [220.5, .35, 2], [330.25, .12, 1]]) s.tone({ d: D, a, f: Math.round(f * D) / D, e: 'flat', at: 0, am: gust(D, k, .6, f) }); s.noise({ d: D, a: .4, f: wob([260, 420, 300]), q: 3, e: 'flat', am: gust(D, 1, .8) }); } },
  insects: { d: 6, rate: 24000, l: .022, f: (s, D) => { for (const [f, r, k, a] of [[4150, 41, 9, .5], [3420, 33, 7, .35], [4980, 52, 14, .22]]) s.tone({ d: D, a, f, e: 'flat', at: 0, am: (t) => Math.pow(Math.max(0, Math.sin(TAU * k * t / D)), .6) * (.5 + .5 * Math.sin(TAU * r * t)) }); s.crackle({ d: D - .02, n: 140, a: .25, f0: 2500, f1: 6000, e: 'flat' }); } },
  high: { d: 7, rate: 16000, l: .05, f: (s, D) => s.noise({ d: D, a: 1, f: wob([520, 830, 610, 960, 680]), q: 5, e: 'flat', am: gust(D, 1, .85) }).noise({ d: D, a: .7, f: wob([330, 460, 360]), q: 1, e: 'flat', am: gust(D, 2, .6, 1) }) },
};
const XF = .5;                          // fondu de raccord des boucles, en secondes

/* ==================================================================== */
/* PAYSAGES : nappes (niveau) et événements (nombre par minute)          */
/* ==================================================================== */
const LAND = {
  plains: { day: [{ wind: .45, leaves: .35 }, { _bird1: 7, _bird2: 4, _leaf: 4 }], night: [{ wind: .35, insects: .7 }, { _cricket: 9, _owl: 1.5, _leaf: 2 }] },
  cherry: { day: [{ wind: .25, leaves: .65 }, { _bird2: 6, _bird3: 5, _leaf: 7 }], night: [{ leaves: .4, insects: .5 }, { _cricket: 6, _owl: 2, _leaf: 4 }] },
  desert: { day: [{ sandy: .8, wind: .3 }, { _creak: .8 }], night: [{ sandy: .45, wind: .45 }, { _cricket: 3, _groan: .5 }] },
  cliffs: { day: [{ wind: .7, high: .3 }, { _bird3: 2, _gull: 1, _creak: 1.5 }], night: [{ wind: .7, high: .3 }, { _owl: 1, _cricket: 2, _creak: 1.5 }] },
  bamboo: { day: [{ leaves: .55, wind: .25 }, { _bamboo: 17, _bird2: 4, _creak: 3 }], night: [{ leaves: .35, insects: .55 }, { _bamboo: 12, _creak: 3, _cricket: 5, _owl: 1 }] },
  marsh: { day: [{ wind: .3, under: .15 }, { _frog: 6, _ink: 6, _bird3: 2 }], night: [{ wind: .25, insects: .7, under: .15 }, { _frog: 14, _ink: 7, _groan: .6 }] },
  autumn: { day: [{ leaves: .8, wind: .35 }, { _leaf: 12, _bird1: 3, _creak: 1.5 }], night: [{ leaves: .5, wind: .3, insects: .25 }, { _leaf: 7, _owl: 3, _cricket: 3 }] },
  peaks: { day: [{ high: .75, wind: .6 }, { _gull: .5, _creak: 1 }], night: [{ high: .85, wind: .55 }, { _groan: .8, _creak: 1 }] },
  ocean: { day: [{ sea: 1, wind: .25 }, { _gull: 4 }], night: [{ sea: .85, wind: .3 }, { _groan: .4 }] },
  draft: { day: [{ blank: 1 }, { _pencil: 9, _eraser: 2.5, _leaf: 2 }], night: [{ blank: .8, high: .15 }, { _pencil: 6, _eraser: 3, _groan: .7 }] },
  reverse: { day: [{ ink: .45, cave: .3 }, { _ink: 9, _groan: 2 }], night: [{ ink: .5, cave: .4 }, { _ink: 7, _groan: 3 }] },
  library: { day: [{ blank: .7, high: .12 }, { _leaf: 9, _pencil: 3, _creak: 2.5 }], night: [{ blank: .7, high: .12 }, { _leaf: 8, _creak: 3 }] },
};
LAND.theatre = { day: [{ blank: .5, cave: .22 }, { _creak: 5, _leaf: 2.5, _tap: 1.4 }], night: [{ blank: .5, cave: .3 }, { _creak: 4, _leaf: 2, _tap: .8 }] };
// les régions du dessous : ce qui s'ajoute au souffle des grottes
const SOUS = {
  racines: [{ cave: .55 }, { _goutte: 4, _creak: 3 }], craie: [{ cave: .8, under: .12 }, { _goutte: 14, _groan: .8 }], champi: [{ cave: .4, insects: .22 }, { _spore: 8, _goutte: 5, _frog: 2 }], cristal: [{ cave: .5, high: .16 }, { _verre: 11, _goutte: 2 }],
  jungle: [{ cave: .3, leaves: .3, insects: .4 }, { _grillon_bas: 8, _goutte: 6, _leaf: 4, _frog: 3 }], givre: [{ cave: .5, high: .55 }, { _glace: 6, _groan: .8 }], sable: [{ cave: .5, sandy: .4 }, { _sable: 7, _creak: 2, _groan: .7 }], forge: [{ cave: 1, under: .35 }, { _braise: 16, _groan: 2.4 }],
};
LAND.water = LAND.beach = LAND.ocean;

// Fond très discret : gammes en demi-tons autour de 220 Hz, écart entre notes, silence entre phrases (s)
const MOODS = {
  title: { n: '_note', scale: [-12, -5, 0, 2, 7], count: [3, 4], gap: [2.6, 4], rest: [16, 30], v: .9, first: 2 },
  day: { n: '_note', scale: [-5, 0, 2, 4, 7], count: [2, 3], gap: [3, 5], rest: [70, 150], v: .6, first: 25 },
  night: { n: '_note', scale: [-12, -9, -5, 0, 3], count: [1, 3], gap: [4, 6], rest: [80, 160], v: .6, first: 20 },
  city: { n: '_note', scale: [-5, -3, 0, 4, 7], count: [2, 4], gap: [2.4, 4], rest: [60, 120], v: .6, first: 15 },
  draft: { n: '_note', scale: [0, 2, 6, 7, 11], count: [1, 2], gap: [4, 7], rest: [55, 110], v: .5, first: 12 },
  theatre: { n: '_note', scale: [-9, -5, -2, 3, 7], count: [3, 3], gap: [1.1, 1.3], rest: [40, 85], v: .55, first: 10 },
  reverse: { n: '_dread', scale: [-17, -12, -10, -5], count: [1, 2], gap: [4, 6], rest: [45, 90], v: .6, first: 10 },
  sous_racines: { n: '_note', scale: [-17, -12, -10, -5], count: [2, 3], gap: [3.4, 5.4], rest: [40, 80], v: .55, first: 8 },
  sous_craie: { n: '_note', scale: [-12, -10, -5, -3, 2], count: [2, 4], gap: [3, 5], rest: [32, 64], v: .6, first: 5 },
  sous_champi: { n: '_note', scale: [-8, -5, -1, 2, 6], count: [3, 4], gap: [2.2, 3.4], rest: [26, 52], v: .6, first: 4 },
  sous_cristal: { n: '_verre', scale: [-12, -7, -5, 0, 2, 7], count: [4, 7], gap: [.7, 1.4], rest: [14, 30], v: .9, first: 2 },
  sous_jungle: { n: '_note', scale: [-7, -5, 0, 2, 5], count: [2, 4], gap: [2.4, 3.8], rest: [28, 60], v: .6, first: 4 },
  sous_givre: { n: '_note', scale: [-5, 2, 7, 9, 14], count: [2, 3], gap: [3.6, 5.6], rest: [32, 64], v: .5, first: 5 },
  sous_sable: { n: '_note', scale: [-17, -16, -12, -9, -5], count: [2, 4], gap: [2.6, 4], rest: [32, 60], v: .6, first: 5 },
  sous_forge: { n: '_dread', scale: [-24, -17, -16, -12], count: [2, 3], gap: [3, 4.6], rest: [20, 40], v: .75, first: 3 },
  boss: { n: '_dread', scale: [-17, -16, -12, -11], count: [3, 5], gap: [1.6, 2.6], rest: [5, 9], v: 1, first: .5 },
};

/* ==================================================================== */
/* MOTEUR                                                                 */
/* ==================================================================== */
// Les plus entendus d'abord : ils sont prêts en premier après unlock()
function buildOrder() {
  const first = ['click', 'open', 'close', 'pickup', 'jump', 'land'];
  for (const m of ['grass', 'wood', 'stone', 'sand', 'paper', 'plant', 'snow', 'metal', 'glass']) for (const a of ['step_', 'dig_', 'break_', 'place_']) first.push(a + m);
  first.push('fold_ready', 'fold_start', 'fold_end', 'unfold', 'hit', 'hurt', 'swing');
  return [...new Set([...first, ...Object.keys(SFX)])];
}

export class Sound {
  constructor() {
    this.ctx = null;
    this.vol = { master: .8, sfx: 1, amb: .7, music: .5 };
    this.pos = { x: 0, y: 0, z: 0, yaw: 0 };
    this._bufs = new Map(); this._loopBufs = new Map(); this._jobs = [];
    this._voices = []; this._events = []; this._notes = []; this._loops = new Map();
    this._recent = new Map(); this._env = null; this._mood = 'none'; this._moodSt = null;
    this._timer = 0; this._buildTimer = 0; this._want = false; this._grace = 0; this._offline = false;
  }

  static get names() { return Object.keys(SFX).filter((n) => n[0] !== '_'); }
  static get internalNames() { return Object.keys(SFX).filter((n) => n[0] === '_'); }
  static get loopNames() { return Object.keys(LOOPS); }
  static info(name) { return SFX[name] || null; }

  /* --- mise en route ------------------------------------------------ */
  // Un contexte peut être fourni (OfflineAudioContext, pour les tests et rendus).
  unlock(given) {
    if (this.ctx) { this._want = true; this._wake(); return; }
    let ctx = given || null;
    try {
      if (!ctx) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AC) return;
        try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = new AC(); }
      }
      this._graph(ctx);
      this.ctx = ctx;
    } catch (e) { this.ctx = null; return; }
    this._offline = typeof ctx.startRendering === 'function';
    this._want = true;
    this._order = buildOrder();
    if (this._offline) return;          // hors ligne : pas de minuterie, _tick() est appelée à la main
    this._grace = Date.now() + 1500;
    try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch (e) { /* iOS ancien */ }
    this._wake();
    // Après un appel ou un passage en arrière-plan, iOS exige un nouveau geste
    ctx.onstatechange = () => { if (this._want && ctx.state !== 'running') this._armGesture(); };
    this._startTimers();
  }

  _wake() {
    const c = this.ctx;
    if (!c || this._offline || c.state === 'running' || c.state === 'closed') return;
    try { const p = c.resume(); if (p && p.catch) p.catch(() => this._armGesture()); } catch (e) { this._armGesture(); }
  }

  _armGesture() {
    if (this._armed || typeof window === 'undefined') return;
    this._armed = true;
    const ev = ['pointerdown', 'touchend', 'keydown'];
    const go = () => { this._armed = false; ev.forEach((n) => window.removeEventListener(n, go, true)); if (this._want) this._wake(); };
    ev.forEach((n) => window.addEventListener(n, go, true));
  }

  _graph(ctx) {
    const G = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const v = this.vol, comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 3.5; comp.attack.value = .004; comp.release.value = .18;
    const master = G(v.master), out = G(.9), water = ctx.createBiquadFilter();
    water.type = 'lowpass'; water.frequency.value = Math.min(18000, ctx.sampleRate * .45); water.Q.value = .4;
    const sfx = G(v.sfx), amb = G(v.amb), dry = G(v.amb), music = G(v.music), ui = G(v.sfx), wet = G(.1);
    // Réverbération courte : bruit décroissant, de plus en plus sombre
    const n = (ctx.sampleRate * .8) | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c), r = rng(77 + c); let y = 0; for (let i = 0; i < n; i++) { const x = i / n; y += (r() * 2 - 1 - y) * (.7 - .58 * x); d[i] = y * Math.exp(-6.5 * x) * (1 - x) * Math.min(1, i / 200); } }
    const rev = ctx.createConvolver(); rev.buffer = ir;
    sfx.connect(water); amb.connect(water); sfx.connect(wet); wet.connect(rev); rev.connect(water);
    water.connect(master); ui.connect(master); dry.connect(master); music.connect(master);
    // Garde-fou : linéaire jusqu'à 0,55, puis arrondi, jamais au-dessus de 0,95 (entrée utile : +/- 3)
    const pre = G(1 / 3), lim = ctx.createWaveShaper(), curve = new Float32Array(3073);
    for (let i = 0; i < 3073; i++) { const x = (i / 1536 - 1) * 3, m = Math.abs(x); curve[i] = m < .55 ? x : Math.sign(x) * (.55 + .4 * Math.tanh((m - .55) / .4)); }
    lim.curve = curve;
    master.connect(comp); comp.connect(pre); pre.connect(lim); lim.connect(out); out.connect(ctx.destination);
    this.bus = { master, out, water, sfx, amb, dry, music, ui, wet };
  }

  _startTimers() {
    if (this._offline || !this.ctx) return;
    if (!this._timer) this._timer = setInterval(() => this._tick(), 250);
    if (!this._buildTimer) this._buildLoop();
  }

  _stopTimers() {
    clearInterval(this._timer); this._timer = 0;
    clearTimeout(this._buildTimer); this._buildTimer = 0;
  }

  // Fabrication des tampons par tranches de 4 ms environ
  _buildLoop() {
    this._buildTimer = setTimeout(() => {
      this._buildTimer = 0;
      const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()), end = now() + 4;
      try { while (now() < end) if (!this._buildStep()) { this._built = true; return; } } catch (e) { this._job = null; }
      this._buildLoop();
    }, 12);
  }

  _buildStep() {
    if (!this._job) {
      if (this._jobs.length) this._job = this._jobs.shift();       // nappes demandées
      else {
        let name = null;
        while (this._order.length) { const c = this._order[0]; if ((this._bufs.get(c) || []).length < SFX[c].v) { name = c; break; } this._order.shift(); }
        if (!name) return false;
        this._job = this._sfxJob(name);
      }
    }
    const j = this._job;
    if (j.s.step()) return true;
    this._job = null; j.done();
    return true;
  }

  _sfxJob(name) {
    const R = SFX[name], list = this._bufs.get(name) || [], i = list.length;
    this._bufs.set(name, list);
    const s = new Synth(R.d, hash(name) + i * 7919); R.f(s);
    return { s, done: () => {
      if (list.length > i) return;      // déjà fait entre-temps, à la demande
      finish(s.o, R.l, s.rate); list.push(this._toBuffer([s.o], s.rate));
    } };
  }

  _toBuffer(chans, rate) {
    const b = this.ctx.createBuffer(chans.length, chans[0].length, rate);
    chans.forEach((c, i) => b.getChannelData(i).set(c));
    return b;
  }

  _loopJob(name) {
    const L = LOOPS[name], D = L.d, s = new Synth(D + XF, hash('loop_' + name), L.rate);
    L.f(s, D);
    return { s, done: () => {
      // Raccord : la fin en trop est fondue sous le début (puissance constante)
      const n = Math.round(D * L.rate), x = s.o.length - n, o = s.o.slice(0, n), tonal = name === 'ink' || name === 'insects';
      for (let i = 0; i < x; i++) { const k = i / x, a = tonal ? k : Math.sqrt(k), b = tonal ? 1 - k : Math.sqrt(1 - k); o[i] = o[i] * a + s.o[n + i] * b; }
      finish(o, L.l, L.rate, true);
      const r = new Float32Array(n), h = n >> 1;                     // canal droit décalé : largeur gratuite
      r.set(o.subarray(h)); r.set(o.subarray(0, h), n - h);
      this._loopBufs.set(name, this._toBuffer([o, r], L.rate));
    } };
  }

  _buffer(name) {
    let list = this._bufs.get(name);
    if (!list || !list.length) {        // pas encore prêt : on le calcule tout de suite (quelques ms)
      const j = this._sfxJob(name); j.s.run(); j.done(); list = this._bufs.get(name);
    }
    let i = (Math.random() * list.length) | 0;
    if (list.length > 1 && i === list.last) i = (i + 1) % list.length;
    list.last = i;
    return list[i];
  }

  _live() { const c = this.ctx; return !!c && (this._offline || c.state === 'running' || (c.state === 'suspended' && this._want && Date.now() < this._grace)); }

  /* --- réglages ------------------------------------------------------ */
  setVolumes(o = {}) {
    const v = this.vol;
    for (const k in v) if (o && o[k] !== undefined) v[k] = clamp(num(+o[k], v[k]), 0, 1);
    if (!this.ctx) return;
    const b = this.bus, t = this.ctx.currentTime, set = (g, x) => g.gain.setTargetAtTime(x, t, .03);
    set(b.master, v.master); set(b.sfx, v.sfx); set(b.ui, v.sfx); set(b.amb, v.amb); set(b.dry, v.amb); set(b.music, v.music);
  }

  // yaw : rotation.y de la caméra Three.js (0 = regarde vers -Z)
  listener(x, y, z, yaw) { const p = this.pos; p.x = num(x, p.x); p.y = num(y, p.y); p.z = num(z, p.z); p.yaw = num(yaw, p.yaw); }

  suspend() {
    this._want = false;
    if (!this.ctx || this._offline) return;
    this._stopTimers();
    try { const p = this.ctx.suspend(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* déjà fermé */ }
  }

  resume() {
    if (!this.ctx) return;
    this._want = true;
    if (this._offline) return;
    this._wake(); this._startTimers();
  }

  /* --- bruitages ----------------------------------------------------- */
  sfx(name, o) {
    if (!this._live()) return;
    let R = SFX[name];
    if (!R) {                           // matière inconnue : on se rabat sur la pierre
      const m = /^(step|dig|break|place)_/.exec(name || ''); if (!m) return;
      name = m[1] + '_stone'; R = SFX[name];
    }
    o = o || {};
    let gain = clamp(num(o.vol, 1), 0, 2), pan = 0, dist = 0;
    if (gain <= 0) return;
    const placed = typeof o.x === 'number' && isFinite(o.x);
    if (placed) {
      const p = this.pos, dx = o.x - p.x, dy = num(o.y, p.y) - p.y, dz = num(o.z, p.z) - p.z;
      dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist >= R.r) return;
      const ref = R.r / 7;
      gain *= (ref / (ref + Math.max(0, dist - 2))) * Math.min(1, (1 - dist / R.r) * 4);
      pan = clamp((dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) / Math.max(dist, 2.5), -1, 1) * .8;
    }
    if (gain < .004) return;
    // Rafales du même bruit : au plus 4 départs par tranche de 60 ms
    const t = this.ctx.currentTime, rc = this._recent.get(name);
    if (rc && t - rc.t < .06) { if (++rc.n > 4) return; } else this._recent.set(name, { t, n: 1 });
    // Le claquement du Pli coupe net le froissement qui le précède
    if (name === 'fold_end') for (const v of this._voices.slice()) if (v.name === 'fold_start') this._kill(v, this._voices, .05);
    // Voix pleines : la plus faible cède sa place, ou le nouveau son est ignoré
    const power = gain * R.l;
    if (this._voices.length >= MAX_VOICES) {
      let w = null, wp = power;
      for (const v of this._voices) { const p = v.power * Math.max(.05, 1 - (t - v.t) / v.d); if (p < wp) { wp = p; w = v; } }
      if (!w) return;
      this._kill(w, this._voices, .012);
    }
    const spread = /^(step|dig|break|place|hit|pick|swi|cru)/.test(name) ? .09 : .035;
    const rate = clamp(num(o.pitch, 1), .25, 4) * (1 + (Math.random() * 2 - 1) * spread);
    const ui = !placed && /^(click|open|close|error|page|quest|craft|levelup|pickup)/.test(name);
    this._play(name, { gain: gain * between(.88, 1), pan, rate, dist, range: R.r, out: ui ? this.bus.ui : this.bus.sfx, list: this._voices, power });
  }

  _play(name, { gain, pan = 0, rate = 1, dist = 0, range = 40, out, list, power = 0, when = 0 }) {
    const c = this.ctx, buf = this._buffer(name);
    const src = c.createBufferSource(), g = c.createGain(), nodes = [src];
    src.buffer = buf; src.playbackRate.value = rate; g.gain.value = gain;
    let last = src;
    if (dist > range * .25) {           // le lointain perd ses aigus
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .3; f.frequency.value = 9000 * Math.pow(.13, dist / range) + 500;
      last.connect(f); last = f; nodes.push(f);
    }
    last.connect(g); last = g; nodes.push(g);
    if (Math.abs(pan) > .02 && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; last.connect(p); last = p; nodes.push(p); }
    last.connect(out);
    const t = Math.max(c.currentTime, when), v = { name, src, g, nodes, t, d: buf.duration / rate, power };
    list.push(v);
    src.onended = () => { const i = list.indexOf(v); if (i >= 0) list.splice(i, 1); src.onended = null; for (const n of nodes) n.disconnect(); };
    src.start(t);
    return v;
  }

  _kill(v, list, fade) {
    const i = list.indexOf(v); if (i >= 0) list.splice(i, 1);
    const t = this.ctx.currentTime;
    try { v.g.gain.setTargetAtTime(0, t, fade / 3); v.src.stop(Math.max(t, v.t) + fade * 1.8); } catch (e) { /* déjà finie */ }
  }

  /* --- ambiance ------------------------------------------------------ */
  // region : clé de la région du dessous, ou rien
  // { biome, night, cave, underwater, rain, height, dim, city } ; night, rain, cave et city : booléen ou 0..1 ; height : altitude y
  ambience(e) { this._env = e || null; }

  _scene() {
    const e = this._env, loops = {}, ev = {};
    if (!e) return { loops, ev, under: 0, cave: 0 };
    const lv = (v) => (v ? clamp(num(v, 1), 0, 1) : 0);
    const under = lv(e.underwater), cave = lv(e.cave), rain = lv(e.rain), night = lv(e.night), city = lv(e.city);
    const key = LAND[e.dim] ? e.dim : e.biome, L = LAND[key] || LAND.plains;
    const open = (1 - cave * .92) * (1 - under), add = (o, k, v) => { if (v > 0) o[k] = (o[k] || 0) + v; };
    for (const [part, w] of [[L.day, 1 - night], [L.night, night]]) {
      for (const k in part[0]) add(loops, k, part[0][k] * w * open * (1 - rain * .3));
      for (const k in part[1]) add(ev, k, part[1][k] * w * (cave > .5 ? 0 : 1) * (1 - under) * (1 - city * .5) * (/bird|cricket|gull|owl/.test(k) ? 1 - rain * .85 : 1));
    }
    if (!e.dim || e.dim === 'over') {
      const up = smooth(82, 118, num(e.height, 0));
      add(loops, 'high', up * .5 * open); add(loops, 'wind', up * .25 * open);
    }
    add(loops, 'rain', rain * (1 - cave * .85) * (1 - under * .8));
    const reg = SOUS[e.region]; if (reg) { for (const k in reg[0]) add(loops, k, reg[0][k] * (1 - under)); for (const k in reg[1]) add(ev, k, reg[1][k] * (1 - under)); }
    else if (cave) { add(loops, 'cave', cave * .9 * (1 - under)); add(ev, '_drop', 9 * cave); add(ev, '_groan', .8 * cave); add(ev, '_creak', .8 * cave); }
    if (under) { add(loops, 'under', under); add(ev, 'bubble', 7 * under); }
    if (city) {
      add(loops, 'crowd', city * (.75 - .5 * night) * open);
      add(ev, '_tap', city * 5 * (1 - night) * open); add(ev, '_furin', city * 3 * open); add(ev, '_creak', city * 1.2 * open);
    }
    return { loops, ev, under, cave };
  }

  _tick() {
    if (!this._live()) return;
    const c = this.ctx, t = c.currentTime, dt = clamp(t - (this._lastTick ?? t - .25), 0, 1), S = this._scene();
    this._lastTick = t;
    // Nappes
    for (const k in S.loops) {
      if (S.loops[k] < .01 || this._loops.has(k)) continue;
      const buf = this._loopBufs.get(k);
      if (!buf) {
        if (this._offline) { const j = this._loopJob(k); j.s.run(); j.done(); }
        else { if (!(this._asked ||= new Set()).has(k)) { this._asked.add(k); this._jobs.push(this._loopJob(k)); if (!this._buildTimer) this._buildLoop(); } continue; }
      }
      const src = c.createBufferSource(), g = c.createGain();
      src.buffer = this._loopBufs.get(k); src.loop = true; g.gain.value = 0;
      src.connect(g); g.connect(k === 'under' ? this.bus.dry : this.bus.amb);
      src.start(t, Math.random() * src.buffer.duration);
      this._loops.set(k, { src, g, v: 0, idle: 0 });
    }
    for (const [k, l] of this._loops) {
      const v = Math.min(1.2, S.loops[k] || 0);
      if (Math.abs(v - l.v) > .004 || (v === 0 && l.v !== 0)) { l.v = v; l.g.gain.setTargetAtTime(v, t, k === 'under' ? .15 : v ? 1.1 : .8); }
      l.idle = v ? 0 : l.idle + dt;
      if (l.idle > 6) { l.src.stop(); l.src.disconnect(); l.g.disconnect(); this._loops.delete(k); }
    }
    // Filtre d'immersion et réverbération
    if (S.under !== this._under) { this._under = S.under; this.bus.water.frequency.setTargetAtTime(S.under ? 520 : Math.min(18000, c.sampleRate * .45), t, S.under ? .06 : .12); }
    const wet = S.cave > .3 ? .55 : S.under ? .3 : .1;
    if (wet !== this._wet) { this._wet = wet; this.bus.wet.gain.setTargetAtTime(wet, t, .4); }
    // Événements : tirage au sort selon leur fréquence
    for (const k in S.ev) {
      if (Math.random() < S.ev[k] / 60 * dt && this._events.length < MAX_EVENTS)
        this._play(k, { gain: between(.3, 1), pan: between(-.85, .85), rate: between(.92, 1.08), out: this.bus.amb, list: this._events });
    }
    this._tickMood(t);
  }

  /* --- fond discret --------------------------------------------------- */
  mood(name) {
    name = MOODS[name] ? name : 'none';
    if (name === this._mood) return;
    this._mood = name; this._moodSt = null;
    if (this.ctx) for (const v of this._notes.slice()) this._kill(v, this._notes, 1.2);
  }

  _tickMood(t) {
    const M = MOODS[this._mood];
    if (!M || this.vol.music <= 0) return;
    const st = this._moodSt || (this._moodSt = { next: t + M.first, left: 0, at: 1 });
    if (t < st.next || this._notes.length > 5) return;
    if (st.left <= 0) { st.left = Math.round(between(M.count[0], M.count[1])); st.at = (Math.random() * M.scale.length) | 0; }
    this._play(M.n, { gain: M.v * between(.75, 1), pan: between(-.3, .3), rate: Math.pow(2, M.scale[st.at] / 12), out: this.bus.music, list: this._notes });
    st.at = clamp(st.at + pick([-2, -1, 1, 2]), 0, M.scale.length - 1);
    st.left--;
    st.next = t + (st.left > 0 ? between(M.gap[0], M.gap[1]) : between(M.rest[0], M.rest[1]));
  }

  /* --- rendu dans un contexte fourni ---------------------------------- */
  // Joue un son, brut (sans bus ni variation aléatoire), dans n'importe quel BaseAudioContext.
  static renderInto(ctx, name, { variant = 0, when = 0, vol = 1, pitch = 1, out = ctx.destination } = {}) {
    let data, rate;
    if (LOOPS[name]) {
      const h = Object.create(Sound.prototype); h.ctx = ctx; h._loopBufs = new Map();
      const j = h._loopJob(name); j.s.run(); j.done(); data = h._loopBufs.get(name);
    } else {
      const R = SFX[name]; if (!R) return null;
      const s = new Synth(R.d, hash(name) + variant * 7919); R.f(s); s.run(); finish(s.o, R.l, s.rate); rate = s.rate;
      data = ctx.createBuffer(1, s.o.length, rate); data.getChannelData(0).set(s.o);
    }
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = data; src.loop = !!LOOPS[name]; src.playbackRate.value = pitch; g.gain.value = vol;
    src.connect(g); g.connect(out); src.start(when);
    return src;
  }
}
