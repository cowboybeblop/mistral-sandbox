// chaines.js — chaînes articulées (ailes, queues, cous, tentacules, bras) et leur revêtement :
//   chaineArticulee, chemin, parAngles (ossature), plume, meches (revêtement en tuiles), tourne.
const { F, compose } = require('./kit.js');
const { add, sub, mul, nrm, crs, dot, cadreZ, cadreY } = require('./formes.js');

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

// Ossature par angles : chaque segment k part du point précédent, d'azimut az[k] (degrés, 0 = vers l'arrière +Z,
// 90 = vers le côté +X ; multiplié par le côté s = ±1) et d'élévation el[k] (degrés, 0 = horizontal, 90 = vers le haut).
// C'est la façon la plus sûre d'obtenir une belle courbe : queue en S (élévations -12, 10, 30, 50, 66, 78 avec un
// azimut fixe), arc de cobra (azimut qui tourne de 40 à 128 pendant que l'élévation passe de 68 à -10).
function parAngles(base, az, el, longueurs, s = 1) {
  const pts = [base];
  longueurs.forEach((L, k) => {
    const a = (Array.isArray(az) ? az[k] : az) * Math.PI / 180, e = el[k] * Math.PI / 180;
    pts.push(add(pts[k], mul([s * Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], L)));
  });
  return pts;
}

// Plume : vexille (bloc), pointe en coin, rachis dessus et dessous. base, dir (unitaire), L longueur, w largeur.
// opts : dos (normale du dessus de l'aile, [0, 0, 1] par défaut), ep (épaisseur 0.06), courbe (degrés : deux tronçons,
// le second tourné dans le plan de la plume — les grandes rémiges en ont besoin pour ne pas faire « éventail de
// règles »), pointe (style de la pointe), rachis (style, ou false), bord (style d'un liseré), trainee (préréglage ~w :
// posé sur UNE petite boule au bout, pas sur toute la plume), lumiere (style de cette boule).
function plume(A, nom, base, dir, L, w, sty, opts = {}) {
  const { pointe } = require('./communs.js');
  const f = cadreY(base, dir, opts.dos || [0, 0, 1]);
  const ep = opts.ep ?? 0.06;
  const rachis = (fr, l) => {
    if (opts.rachis === false) return;
    const sr = opts.rachis || sty;
    A.piece(nom + 'Rachis', 'block', [Math.max(0.05, w * 0.1), l, 0.03], compose(fr, F([0, l / 2, ep / 2 + 0.01])), sr);
    A.piece(nom + 'Rachis', 'block', [Math.max(0.05, w * 0.1), l, 0.03], compose(fr, F([0, l / 2, -ep / 2 - 0.01])), sr);
  };
  let fin, lFin;
  if (opts.courbe) {
    const l1 = L * 0.46, l2 = L * 0.36, lp = L * 0.18;
    A.piece(nom, 'block', [w, l1 + 0.04, ep], compose(f, F([0, l1 / 2, 0])), sty);
    const f2 = compose(f, F([0, l1, 0], [0, 0, opts.courbe]));
    A.piece(nom, 'block', [w * 0.94, l2 + 0.04, ep], compose(f2, F([0, l2 / 2, 0])), sty);
    pointe(A, nom + 'Pointe', compose(f2, F([0, l2 + lp / 2, 0])), w * 0.94, lp, ep, opts.pointe || sty);
    rachis(f, l1); rachis(f2, l2 + lp * 0.5);
    if (opts.bord) A.piece(nom + 'Bord', 'block', [0.05, l2 + lp * 0.6, ep + 0.02], compose(f2, F([w * 0.47, (l2 + lp * 0.6) / 2, 0])), opts.bord);
    fin = f2; lFin = l2 + lp * 0.8;
  } else {
    A.piece(nom, 'block', [w, L * 0.8, ep], compose(f, F([0, L * 0.4, 0])), sty);
    pointe(A, nom + 'Pointe', compose(f, F([0, L * 0.9, 0])), w, L * 0.2, ep, opts.pointe || sty);
    rachis(f, L * 0.86);
    if (opts.bord) A.piece(nom + 'Bord', 'block', [0.05, L * 0.74, ep + 0.02], compose(f, F([w / 2, L * 0.42, 0])), opts.bord);
    fin = f; lFin = L * 0.95;
  }
  if (opts.trainee) {
    const fx = A.fx;
    A.effets(fx + '~w' + opts.trainee);
    A.piece(nom + 'Trainee', 'ball', [0.08, 0.08, 0.08], compose(fin, F([0, lFin, 0])), opts.lumiere || sty);
    A.effets(fx);
  }
}

// Revêtement en tuiles d'une chaîne (queue, crinière, tentacule fourré) : sur chaque segment [pts[k], pts[k+1]], un
// noyau (cylindre et boule de raccord, caché) puis une couronne de n mèches (coins effilés) décalée d'un demi-pas,
// couchées le long de la chaîne vers le bout. toks = jetons de chaineArticulee (ou null). rayons[k] = rayon au point k.
// opts : n (6), style(k, j) des mèches, noyau (style), sautPremier (true : pas de mèches sur le premier segment, qui
// rentre dans le corps), epais (0.22). Empiler des boules donne une chenille, des cylindres un foret : les tuiles non.
function meches(A, nom, pts, toks, rayons, opts) {
  const { pointe } = require('./communs.js');
  const n = opts.n ?? 6;
  for (let k = 0; k < pts.length - 1; k++) {
    if (toks) A.effets(toks[k]);
    const a = pts[k], b = pts[k + 1], t = nrm(sub(b, a)), L = Math.hypot(...sub(b, a));
    const r0 = rayons[k], r1 = rayons[k + 1], rm = (r0 + r1) / 2;
    A.segment(nom + 'Noyau', a, b, rm * 1.75, rm * 1.75, opts.noyau, [0, 1, 0], 'cyl');
    A.boule(nom + 'Noyau', r1 * 1.8, b, opts.noyau);
    if (k === 0 && opts.sautPremier !== false) continue;
    let u = crs(t, [0, 1, 0]); u = Math.hypot(...u) < 1e-3 ? [1, 0, 0] : nrm(u);
    const v = crs(t, u);
    for (let j = 0; j < n; j++) {
      const ang = (j + (k % 2) * 0.5) / n * Math.PI * 2;
      const radial = add(mul(u, Math.cos(ang)), mul(v, Math.sin(ang)));
      const pied = add(a, mul(radial, Math.max(r0, 0.18) * 0.8));
      const dir = nrm(add(t, mul(radial, (r1 - r0) / L * 0.75 + 0.04))); // les mèches suivent l'enveloppe
      const largeur = 2 * Math.PI * Math.max(rm, 0.3) / n * 1.5;
      pointe(A, nom, cadreY(add(pied, mul(dir, L * 0.72)), dir, radial), largeur, L * 1.5, opts.epais ?? 0.22, opts.style(k, j));
    }
  }
}

module.exports = { tourne, chaineArticulee, chemin, parAngles, plume, meches };
