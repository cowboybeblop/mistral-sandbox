// chaines.js — chaînes articulées (ailes, queues, cous, tentacules, bras) : chaineArticulee, chemin, tourne.
const { F, compose } = require('./kit.js');
const { add, sub, mul, nrm, crs, dot, cadreZ } = require('./formes.js');

// rotation de v autour de l'axe unitaire k (Rodrigues)
function tourne(v, k, a) {
  const c = Math.cos(a), s = Math.sin(a), kv = crs(k, v), kd = dot(k, v);
  return add(add(mul(v, c), mul(kv, s)), mul(k, kd * (1 - c)));
}

// Chaîne articulée : pts = [P0 … Pn] dans le repère de l'os courant ; l'articulation k est au point Pk et porte le
// segment [Pk, Pk+1]. Les axes alternent (k pair : l'axe horizontal perpendiculaire au segment = ondulation verticale ;
// k impair : l'axe perpendiculaire aux deux = ondulation latérale), sauf opts.axe(k, t) fourni.
// opts : { parent ('-' par défaut), amp(k), freq, phase(k), axe(k, t) }.
// Renvoie les jetons d'effet de chaque segment (à poser avec A.effets avant de construire le segment).
function chaineArticulee(A, nom, pts, opts) {
  const toks = [];
  for (let k = 0; k < pts.length - 1; k++) {
    const t = nrm(sub(pts[k + 1], pts[k]));
    let lat = crs(t, [0, 1, 0]);
    lat = Math.hypot(...lat) < 1e-3 ? [1, 0, 0] : nrm(lat);
    const axe = opts.axe ? opts.axe(k, t, lat) : (k % 2 === 0 ? lat : nrm(crs(t, lat)));
    const g = nom + 'n' + k;
    const par = k === 0 ? (opts.parent || '-') : nom + 'n' + (k - 1);
    toks.push(A.articulation(g, par, cadreZ(pts[k], axe), opts.amp(k), opts.freq, opts.phase(k)));
  }
  return toks;
}

// Chemin courbe : part de p0 dans la direction d0, se courbe vers `vers` (direction) d'un pas `courbure` par segment
function chemin(p0, d0, longueurs, vers, courbure) {
  const pts = [p0];
  let d = nrm(d0), p = p0;
  for (const L of longueurs) {
    d = nrm(add(d, mul(nrm(vers), courbure)));
    p = add(p, mul(d, L));
    pts.push(p);
  }
  return pts;
}

module.exports = { tourne, chaineArticulee, chemin };
