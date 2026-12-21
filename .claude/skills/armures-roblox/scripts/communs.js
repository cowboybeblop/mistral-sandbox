// communs.js — pièces d'armure réutilisées par les six armures (paramétrées par une palette et des options).
const { F, compose, M } = require('./kit.js');

const smooth = x => x * x * (3 - 2 * x);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const gauss = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));

// Pal : { sous, acier, plaque, liseré, sombre, neon, gemme } -> styles {col, mat}
function styles(P) {
  return {
    sous: { col: P.sous, mat: M.Fabric, role: 's' },
    acier: { col: P.acier, mat: M.Metal, role: 'a' },
    plaque: { col: P.plaque, mat: P.plaqueMat ?? M.Smooth, role: 'p' },
    lis: { col: P.lis, mat: M.Metal, role: 'l' },
    sombre: { col: P.sombre, mat: M.Smooth, role: 'a' },
    neon: { col: P.neon, mat: M.Neon, role: 'n' },
    gemme: { col: P.gemme, mat: M.Neon, role: 'n' },
    cuir: { col: P.cuir || [58, 40, 34], mat: M.Smooth, role: 'o' },
    tissu: { col: P.tissu || P.plaque, mat: M.Fabric, role: 't' },
    doublure: { col: P.doublure || P.sombre, mat: M.Fabric, role: 't' },
  };
}

// Sous-couche : un bloc de tissu par os (le corps d'origine est masqué : pas de trou sous les plaques)
function sousCouche(A, st, sauf = []) {
  // volontairement plus étroite que l'os (invisible) : ses angles ne doivent jamais percer les tubes arrondis
  const T = {
    UpperTorso: [1.96, 1.7, 1.0], LowerTorso: [1.98, 0.42, 1.0], Head: null,
    RightUpperArm: [0.86, 1.24, 0.86], RightLowerArm: [0.86, 1.12, 0.86], RightHand: [0.98, 0.33, 1.02],
    LeftUpperArm: [0.86, 1.24, 0.86], LeftLowerArm: [0.86, 1.12, 0.86], LeftHand: [0.98, 0.33, 1.02],
    RightUpperLeg: [0.86, 1.36, 0.86], RightLowerLeg: [0.86, 1.3, 0.86], RightFoot: [1.0, 0.32, 1.0],
    LeftUpperLeg: [0.86, 1.36, 0.86], LeftLowerLeg: [0.86, 1.3, 0.86], LeftFoot: [1.0, 0.32, 1.0],
  };

  for (const [os, t] of Object.entries(T)) {
    if (!t || sauf.includes(os)) continue;
    A.sur(os).bloc('SousCouche', t, [0, 0, 0], [0, 0, 0], st.sous);
  }
}

// Pointe triangulaire (deux WedgeParts dos à dos) dans le plan XY du repère f, pointant vers +Y.
function pointe(A, nom, f, largeur, hauteur, epais, style) {
  A.piece(nom, 'wedge', [epais, hauteur, largeur / 2], compose(f, F([largeur / 4, 0, 0], [0, -90, 0])), style);
  A.piece(nom, 'wedge', [epais, hauteur, largeur / 2], compose(f, F([-largeur / 4, 0, 0], [0, 90, 0])), style);
}
// Lame biseautée : un bloc prolongé par une pointe (épines, rayons, plumes)
function lame(A, nom, f, largeur, long, pointeH, epais, style) {
  A.piece(nom, 'block', [largeur, long, epais], compose(f, F([0, long / 2, 0])), style);
  pointe(A, nom + 'Pointe', compose(f, F([0, long + pointeH / 2, 0])), largeur, pointeH, epais, style);
}

// Gantelet (main droite ; le miroir fait la gauche). Main R15 : 0.984 x 0.316 x 1.028, doigts vers -Y.
function gantelet(A, st, o = {}) {
  A.sur('RightHand');
  A.bloc('Gant', [1.04, 0.36, 1.08], [0, 0, 0], [0, 0, 0], st[o.gant || 'cuir']);
  // dos de la main (côté extérieur +X) : plaque + lames
  A.bloc('DosMain', [0.08, 0.3, 0.9], [0.55, 0.03, 0], [0, 0, 0], st[o.plaque || 'plaque']);
  A.bloc('DosMainLis', [0.1, 0.05, 0.92], [0.56, 0.17, 0], [0, 0, 0], st.lis);
  for (let k = 0; k < 4; k++) A.bloc('Phalange', [0.09, 0.09, 0.2], [0.55, -0.15, -0.36 + k * 0.24], [0, 0, -12], st.acier);
  for (let k = 0; k < 4; k += 3) A.boule('Jointure', 0.07, [0.6, -0.12, -0.36 + k * 0.24], st.lis);
  // paume / pouce côté intérieur
  A.bloc('Pouce', [0.12, 0.26, 0.2], [-0.4, -0.05, -0.5], [0, 0, 0], st.acier);
  // manchette évasée (sur l'avant-bras, au poignet)
  A.sur('RightLowerArm');
  A.tube('Manchette', F([0, -0.45, 0]), v => 0.6 + (-v) * 0.5, v => 0.6 + (-v) * 0.5, -0.16, 0.0, 8, 1, 0.06, st[o.manchette || 'plaque'], { e: 3.2 });
  A.tube('ManchetteLis', F([0, -0.45, 0]), 0.69, 0.69, -0.2, -0.16, 8, 1, 0.07, st.lis, { e: 3.2 });
}

// Soleret (pied droit) : lames articulées + pointe
function soleret(A, st, o = {}) {
  A.sur('RightFoot');
  A.bloc('Semelle', [1.06, 0.1, 1.12], [0, -0.13, -0.03], [0, 0, 0], st.sombre);
  A.bloc('Cheville', [1.08, 0.3, 0.5], [0, 0.02, 0.26], [0, 0, 0], st.acier);
  for (let k = 0; k < 3; k++) {
    A.bloc('LameSoleret', [1.06 - k * 0.04, 0.08, 0.2], [0, 0.12 - k * 0.05, -0.08 - k * 0.17], [-14, 0, 0], st[k % 2 ? 'acier' : (o.plaque || 'plaque')]);
    A.bloc('LameSoleretLis', [1.07 - k * 0.04, 0.025, 0.04], [0, 0.17 - k * 0.05, -0.16 - k * 0.17], [-14, 0, 0], st.lis);
  }
  A.coin('Pointe', [0.9, 0.22, 0.3], [0, -0.02, -0.62], [0, 0, 0], st[o.plaque || 'plaque']);
}


// ---------- briques pour les nouvelles armures ----------
// Dôme (épaulière, casque d'épaule...) : centre c, rayons rx/ry/rz, azimuts et élévations en degrés
function dome(A, nom, c, rx, ry, rz, azs, els, styleFn, opts = {}) {
  const S = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [c[0] + rx * Math.cos(e) * Math.cos(a), c[1] + ry * Math.sin(e), c[2] + rz * Math.cos(e) * Math.sin(a)]; };
  A.coque(nom, F(), S, azs, els, opts.t ?? 0.08, styleFn, { recouvre: opts.recouvre ?? 1.08, finesse: opts.finesse });
  return S;
}
// Torse standard (demi-torse droit puis miroir) : plastron facetté, flanc, dessus d'épaules, dossière.
// o.front(x,y) facultatif ; o.plastron / o.dossiere / o.flanc / o.spalliere = styles ou fonctions (i,j,ni,nj)
function torse(A, st, o = {}) {
  A.sur('UpperTorso');
  const d0 = A.n;
  const front = o.front || ((x, y) => [x * (1 + 0.06 * smooth(clamp((y + 0.85) / 1.3, 0, 1))), y, -(0.57 + 0.12 * gauss(y, 0.3, 0.6) + 0.03 - Math.pow(Math.min(1, x / 1.1), 4) * 0.3)]);
  const ys = o.ys || [-0.84, -0.5, -0.16, 0.18, 0.5, 0.78, 0.9];
  A.coque('Plastron', F(), front, o.xs || [0, 0.34, 0.7, 0.95, 1.1], ys, 0.09, o.plastron || st.plaque, { recouvre: 1.05 });
  A.bloc('Flanc', [0.09, 1.6, 0.66], [1.1, 0.02, 0.04], [0, 0, 0], o.flanc || st.acier);
  A.bloc('Spalliere', [1.0, 0.08, 1.18], [0.55, 0.88, 0.0], [0, 0, -6], o.spalliere || st.acier);
  const dos = (x, y) => [x * 1.03, y, 0.58 + 0.06 * gauss(y, 0.4, 0.5) - Math.pow(x / 1.12, 4) * 0.2];
  A.coque('Dossiere', F(), dos, [0, 0.55, 0.92, 1.1], o.ysDos || [-0.84, -0.3, 0.3, 0.9], 0.08, o.dossiere || st.acier, { recouvre: 1.05 });
  if (o.avantMiroir) o.avantMiroir(front, dos);
  A.miroir(d0);
  return { front, dos };
}
// Membres standard côté droit (à symétriser par l'appelant) : brassard, cubitière, canon, gantelet, cuissard, genouillère, grève, soleret
function membres(A, st, o = {}) {
  const s = k => (typeof o[k] === 'object' ? o[k] : st[o[k] || 'plaque']);
  A.sur('RightUpperArm');
  A.tube('Brassard', F(), 0.59, 0.59, -0.62, -0.2, 8, 1, 0.07, s('brassard'), { e: 3.4 });
  A.sur('RightLowerArm');
  A.tube('Cubitiere', F([0, 0.42, 0]), 0.62, 0.66, -0.18, 0.18, 6, 1, 0.08, s('cubitiere'), { e: 2.6, a0: -40, a1: 220 });
  A.tube('Canon', F(), 0.57, 0.57, -0.42, 0.22, 8, 1, 0.07, s('canon'), { e: 3.4 });
  if (!o.sansGant) gantelet(A, st, { plaque: o.gantPlaque || 'plaque', manchette: o.manchette || 'plaque', gant: o.gant || 'cuir' });
  A.sur('RightUpperLeg');
  A.tube('Cuissard', F(), 0.57, 0.56, -0.62, o.cuissardHaut ?? 0.1, 8, 1, 0.07, s('cuissard'), { e: 3.4 });
  A.sur('RightLowerLeg');
  A.tube('Genouillere', F([0, 0.56, 0]), 0.6, 0.62, -0.18, 0.2, 5, 1, 0.08, s('genou'), { e: 2.4, a0: 190, a1: 350 });
  A.tube('Greve', F(), 0.56, 0.57, -0.62, 0.36, 8, 1, 0.07, s('greve'), { e: 3.2 });
  soleret(A, st, { plaque: o.soleret || 'plaque' });
}
// Engrenage (dans le plan XY du repère f, axe Z) : disque + dents
function engrenage(A, nom, f, r, dents, ep, style, styleCentre) {
  A.piece(nom, 'cyl', [ep, r * 2, r * 2], compose(f, F([0, 0, 0], [0, 90, 0])), style);
  for (let k = 0; k < dents; k++) {
    const a = k * 360 / dents;
    A.piece(nom + 'Dent', 'block', [r * 0.32, r * 0.3, ep * 0.9], compose(f, F([0, 0, 0], [0, 0, a])).p ? compose(compose(f, F([0, 0, 0], [0, 0, a])), F([0, r + r * 0.12, 0])) : f, style);
  }
  if (styleCentre) A.piece(nom + 'Moyeu', 'cyl', [ep * 1.4, r * 0.7, r * 0.7], compose(f, F([0, 0, 0], [0, 90, 0])), styleCentre);
}

module.exports = { dome, torse, membres, engrenage, styles, sousCouche, pointe, lame, gantelet, soleret, smooth, clamp, gauss };
