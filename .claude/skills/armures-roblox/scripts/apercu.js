// apercu.js — scène d'aperçu d'une armure à l'instant t : tous les mouvements (~r ~o ~h ~j ~f ~c ~t ~s), particules simulées, lumières.
const { OS, HRP_SOL, F, compose, mul3, app3, ang } = require('./kit.js');
const { alea } = require('./kit.js');

// mêmes préréglages que le module Luau (couleur, quantité, rayon, taille, dérive verticale) — pour l'aperçu seulement
const PARTICULES = {
  Poussiere: { col: [255, 214, 140], n: 7, r: 0.7, d: 0.06, dy: 0.3 },
  Luciole: { col: [190, 255, 120], n: 6, r: 0.9, d: 0.08, dy: 0.2 },
  Eclat: { col: [210, 235, 255], n: 7, r: 0.6, d: 0.06, dy: 0.1 },
  Brume: { col: [230, 236, 244], n: 5, r: 0.6, d: 0.3, dy: 0.2, tr: 0.75 },
  Vide: { col: [190, 90, 255], n: 7, r: 0.7, d: 0.07, dy: 0 },
  Cendre: { col: [236, 230, 220], n: 7, r: 0.8, d: 0.05, dy: -0.4 },
  Vent: { col: [220, 250, 255], n: 6, r: 0.9, d: 0.05, dy: 0 },
  Etoile: { col: [255, 250, 220], n: 8, r: 1.0, d: 0.06, dy: -0.3 },
  // niveau 10
  Tenebres: { col: [40, 22, 50], n: 6, r: 0.9, d: 0.4, dy: 0.6, tr: 0.7, mat: 272 },
  Ame: { col: [170, 245, 255], n: 7, r: 1.2, d: 0.09, dy: 0.8 },
  Braise: { col: [255, 120, 60], n: 7, r: 0.8, d: 0.06, dy: 0.7 },
  Eclair: { col: [200, 220, 255], n: 6, r: 0.9, d: 0.05, dy: 0 },
  Bulle: { col: [200, 240, 255], n: 7, r: 0.9, d: 0.12, dy: 0.9, tr: 0.45 },
  Plume: { col: [255, 250, 235], n: 6, r: 1.1, d: 0.1, dy: -0.4 },
  Rune: { col: [150, 210, 255], n: 7, r: 1.0, d: 0.07, dy: 0.5 },
};
const LUMIERES = { Chaude: { i: 5, portee: 7 }, Froide: { i: 5, portee: 7 }, Faible: { i: 2.5, portee: 5 } };

// rotation de teinte (même calcul que Color3:ToHSV / fromHSV)
function teinter(c, dh) {
  const [r, g, b] = c.map(x => x / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (((h / 6 + dh) % 1) + 1) % 1;
  const s = mx ? d / mx : 0, v = mx, i = Math.floor(h * 6), f = h * 6 - i, P = v * (1 - s), Q = v * (1 - f * s), T = v * (1 - (1 - f) * s);
  const rgb = [[v, T, P], [Q, v, P], [P, v, T], [P, Q, v], [T, P, v], [v, P, Q]][i % 6];
  return rgb.map(x => Math.round(x * 255));
}
function inv(r) { return [r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]]; }
function lireFx(fx) {
  const o = {};
  for (const tok of (fx || '').split('~').filter(Boolean)) {
    const k = tok[0], v = tok.slice(1);
    if (k === 'r') { const [g, vit] = v.split(':'); o.rot = { g, v: +vit }; }
    else if (k === 'f') o.flotte = +v;
    else if (k === 'p') o.part = v;
    else if (k === 'l') o.lum = v;
    else if (k === 'c') o.teinte = +v;
    else if (k === 't') o.pulse = +v;
    else if (k === 's') o.echelle = +v;
    else if (k === 'o') { const [g, amp, fr] = v.split(':'); o.osc = { g, a: +amp, f: +fr }; }
    else if (k === 'h') { const [amp, fr] = v.split(':'); o.houle = { a: +amp, f: +fr }; }
    else if (k === 'j') { const [g, par, amp, fr, ph] = v.split(':'); o.joint = { g, par, a: +amp, f: +fr, ph: +(ph || 0) }; }
    else if (k === 'w') o.trainee = v;
  }
  return o;
}

// repère animé d'un groupe articulé (dans le repère de l'os) : A.joints[os][g] = { par, a, f, ph }
function repereJoint(A, os, g, t) {
  const P = A.pivots[os] && A.pivots[os][g], J = A.joints && A.joints[os] && A.joints[os][g];
  if (!P || !J) return null;
  const R = { p: P.p, r: mul3(P.r, ang(0, 0, J.a * Math.sin(t * J.f + J.ph) * 180 / Math.PI)) };
  if (J.par === '-') return R;
  const T = repereJoint(A, os, J.par, t), Q = A.pivots[os][J.par];
  if (!T) return R;
  // T * Q⁻¹ * R
  const relP = app3(inv(Q.r), [R.p[0] - Q.p[0], R.p[1] - Q.p[1], R.p[2] - Q.p[2]]), relR = mul3(inv(Q.r), R.r);
  const q = app3(T.r, relP);
  return { p: [T.p[0] + q[0], T.p[1] + q[1], T.p[2] + q[2]], r: mul3(T.r, relR) };
}

// pièces -> scène (positions monde), à l'instant t ; ox = décalage en X de la figure
function scene(A, t = 0, ox = 0, opts = {}) {
  const parts = [], lumieres = [];
  const rnd = alea(99);
  A.pieces.forEach((p, idx) => {
    const fx = lireFx(p.fx);
    let pos = p.p, rot = p.r;
    const mvt = fx.rot ? { g: fx.rot.g, angle: t * fx.rot.v } : fx.osc ? { g: fx.osc.g, angle: fx.osc.a * Math.sin(t * fx.osc.f) } : null;
    if (mvt) {
      const P = A.pivots[p.os] && A.pivots[p.os][mvt.g];
      if (P) {
        const relP = app3(inv(P.r), [pos[0] - P.p[0], pos[1] - P.p[1], pos[2] - P.p[2]]);
        const relR = mul3(inv(P.r), rot);
        const R = ang(0, 0, mvt.angle * 180 / Math.PI);
        const q = app3(mul3(P.r, R), relP);
        pos = [P.p[0] + q[0], P.p[1] + q[1], P.p[2] + q[2]];
        rot = mul3(mul3(P.r, R), relR);
      }
    }
    // articulation (~j) : repère du groupe = repère du parent * (pivot parent⁻¹ * pivot) * rotation ; récursif
    if (fx.joint) {
      const T = repereJoint(A, p.os, fx.joint.g, t);
      const P = A.pivots[p.os] && A.pivots[p.os][fx.joint.g];
      if (T && P) {
        const relP = app3(inv(P.r), [pos[0] - P.p[0], pos[1] - P.p[1], pos[2] - P.p[2]]);
        const relR = mul3(inv(P.r), rot);
        const q = app3(T.r, relP);
        pos = [T.p[0] + q[0], T.p[1] + q[1], T.p[2] + q[2]];
        rot = mul3(T.r, relR);
      }
    }
    if (fx.flotte) pos = [pos[0], pos[1] + fx.flotte * Math.sin(t * 1.6 + idx * 0.7), pos[2]];
    if (fx.houle) pos = [pos[0], pos[1] + fx.houle.a * Math.sin(t * fx.houle.f), pos[2]];
    const o = OS[p.os].pos;
    const w = [pos[0] + o[0] + ox, pos[1] + o[1] + HRP_SOL, pos[2] + o[2]];
    let col = p.col, tr = p.tr, size = p.taille;
    const phase = idx * 0.7;
    if (fx.teinte) col = teinter(col, t * fx.teinte);
    if (fx.pulse) tr = Math.min(1, Math.max(0, (tr || 0) + fx.pulse * (0.5 + 0.5 * Math.sin(t * 2 + phase))));
    if (fx.echelle) size = size.map(x => x * (1 + fx.echelle * Math.sin(t * 2 + phase)));
    parts.push({ shape: p.forme, size, cf: [w, rot], col, mat: p.mat, tr, refl: p.refl });
    if (fx.part && PARTICULES[fx.part] && opts.particules !== false) {
      const pr = PARTICULES[fx.part];
      for (let k = 0; k < pr.n; k++) {
        const ph = (t * 0.35 + k / pr.n) % 1;
        const q = [w[0] + (rnd() - 0.5) * 2 * pr.r, w[1] + (rnd() - 0.5) * pr.r + pr.dy * ph * 2, w[2] + (rnd() - 0.5) * 2 * pr.r];
        const d = pr.d * (0.6 + rnd() * 0.8);
        parts.push({ shape: 'ball', size: [d, d, d], cf: [q, [1, 0, 0, 0, 1, 0, 0, 0, 1]], col: pr.col, mat: pr.mat ?? 288, tr: pr.tr ?? (0.15 + ph * 0.6) });
      }
    }
    if (fx.lum && LUMIERES[fx.lum]) lumieres.push({ pos: w, col: p.col, ...LUMIERES[fx.lum] });
  });
  for (const sp of A.skin || []) parts.push({ ...sp, cf: [[sp.cf[0][0] + ox, sp.cf[0][1], sp.cf[0][2]], sp.cf[1]] });
  return { parts, lumieres };
}
module.exports = { scene, sceneMythe: scene, lireFx, PARTICULES, repereJoint };
