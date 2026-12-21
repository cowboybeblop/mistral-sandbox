// progression.js — découpage FACULTATIF d'une armure en niveaux 1 à 5 par cinquièmes, du corps vers l'extérieur.
// Le niveau 5 est l'armure complète ; chaque niveau inférieur retire environ un cinquième des pièces (les plus éloignées
// du corps). Les pièces d'un même groupe animé restent ensemble. Appelé par exporter.js si "progression": "cinquiemes".
const { OS } = require('./kit.js');

function distanceAuCorps(p) {
  const o = OS[p.os].pos, w = [p.p[0] + o[0], p.p[1] + o[1], p.p[2] + o[2]];
  let d = Infinity;
  for (const b of Object.values(OS)) {
    const q = [0, 1, 2].map(i => Math.max(0, Math.abs(w[i] - b.pos[i]) - b.taille[i] / 2));
    d = Math.min(d, Math.hypot(...q));
  }
  return d;
}

function cleGroupe(p) {
  const j = (p.fx || '').match(/~j(\w+):/);
  if (j) return p.os + '|j' + j[1];
  const t = (p.fx || '').match(/~[roh][^~]*/g);
  return t ? p.os + '|' + t.join('') : null;
}

function niveauxParCinquiemes(A) {
  // unités : un groupe animé entier, ou une pièce seule
  const unites = new Map();
  A.pieces.forEach((p, i) => {
    const g = cleGroupe(p) || ('#' + i);
    const d = distanceAuCorps(p);
    const u = unites.get(g) || { d: Infinity, pieces: [] };
    u.d = Math.min(u.d, d);
    u.pieces.push(p);
    unites.set(g, u);
  });
  const ordre = [...unites.values()].sort((a, b) => a.d - b.d);
  const n = A.pieces.length;
  let cumul = 0;
  for (const u of ordre) {
    const niv = Math.min(5, 1 + Math.floor(5 * cumul / n));
    for (const p of u.pieces) p.niv = niv;
    cumul += u.pieces.length;
  }
  return A;
}

module.exports = { niveauxParCinquiemes, distanceAuCorps };
