// Exemple 1 — armure simple : plates d'acier, liserés de laiton, épaulières en dôme. Aucun effet, aucun niveau.
// Copier ce fichier à côté des scripts du skill (ou adapter le chemin de require) pour s'en servir comme base.
const { Armure, F, M } = require('../../scripts/kit.js');
const C = require('../../scripts/communs.js');

const P = { sous: [40, 36, 34], acier: [150, 154, 162], plaque: [120, 126, 136], lis: [196, 160, 90], sombre: [30, 30, 34], neon: [255, 220, 140], gemme: [255, 220, 140] };

function construire() {
  const A = new Armure('Garde de fer');
  const st = C.styles(P);
  C.sousCouche(A, st);                                       // corps couvert : pas de trou sous les plaques
  C.torse(A, st, { plastron: (i, j, ni, nj) => (j === nj - 1 ? st.lis : st.plaque) });
  const d0 = A.n;
  A.sur('RightUpperArm');
  C.dome(A, 'Epauliere', [0.05, 0.42, 0], 0.8, 0.6, 0.78, [-110, -60, -10, 40, 90, 110], [-25, 15, 55, 89], (i, j) => (j === 0 ? st.lis : st.plaque));
  C.membres(A, st, {});                                       // brassard, canon, gantelet, cuissard, grève, soleret (côté droit)
  A.miroir(d0, true);                                         // recopie le côté droit à gauche
  A.sur('LowerTorso');
  A.tube('Ceinture', F(), 1.12, 0.66, -0.1, 0.12, 12, 1, 0.1, st.lis, { e: 3.2 });
  for (let k = 0; k < 8; k++) {
    const a = k * 45, ar = a * Math.PI / 180;
    A.piece('Tassette', 'block', [0.55, 0.8, 0.08], F([1.18 * Math.cos(ar), -0.55, 0.72 * Math.sin(ar)], [0, -a + 90, 0]), k % 2 ? st.plaque : st.acier);
  }
  return { A };
}
module.exports = { construire };
