// Exemple 2 — armure complexe : ailes articulées (épaule, coude, poignet) qui battent, auréole qui tourne,
// particules, lumière, traînées, et niveaux 1-3 posés à la main (facultatif : on pourrait aussi ne rien poser).
const { Armure, F, M, compose } = require('../../scripts/kit.js');
const C = require('../../scripts/communs.js');
const Z = require('../../scripts/formes.js');
const { add, sub, mul, nrm, cadreY, cercle } = Z;

const P = { sous: [50, 44, 40], acier: [230, 226, 214], plaque: [244, 240, 230], lis: [226, 184, 90], sombre: [40, 34, 30], neon: [255, 236, 180], gemme: [120, 220, 255] };

function construire() {
  const A = new Armure('Ailes d\'exemple');
  const st = C.styles(P);
  st.plume = { col: [246, 244, 238], mat: M.Smooth, role: 'o', niv: 2 };
  st.lumiere = { col: P.neon, mat: M.Neon, role: 'n', niv: 3 };
  C.sousCouche(A, st);
  C.torse(A, st, {});
  A.sur('UpperTorso');
  for (const s of [-1, 1]) {
    const sf = s > 0 ? 'D' : 'G';
    const B = [s * 0.46, 0.8, 0.84], E = add(B, mul(nrm([s * 0.6, 0.78, 0.22]), 2.2)), W = add(E, mul(nrm([s * 0.86, 0.3, 0.3]), 2.6));
    const fE = A.articulation('E' + sf, '-', F(B), s * 0.2, 1.1, 0);          // épaule
    const fC = A.articulation('C' + sf, 'E' + sf, F(E), s * 0.15, 1.1, -0.7); // coude, suit l'épaule avec un retard
    A.effets(fE); A.segment('Os', B, E, 0.25, 0.25, { ...st.lis, niv: 2 }, [0, 0, 1], 'cyl');
    A.effets(fC); A.segment('Os', E, W, 0.2, 0.2, { ...st.lis, niv: 2 }, [0, 0, 1], 'cyl');
    for (let i = 0; i < 9; i++) {                                              // plumes de l'avant-bras, qui pendent
      const t = (i + 0.5) / 9, base = add(E, mul(sub(W, E), t));
      A.effets(fC + (i === 8 ? '~wAube' : ''));
      C.lame(A, 'Plume', cadreY(base, nrm([s * 0.4 * t, -1, 0.1]), [0, 0, 1]), 0.45, 1.6 + t * 1.2, 0.4, 0.05, st.plume);
    }
  }
  A.pivot('H', F([0, 2.0, 0.6]));                                              // auréole qui tourne derrière la tête
  A.effets('~rH:0.6');
  cercle(A, 'Aureole', F([0, 2.0, 0.6], [90, 0, 0]), 0.9, 20, 0.1, 0.08, { ...st.lis, niv: 3 });
  A.effets('~pEtoile~lChaude~s0.08');
  A.boule('Coeur', 0.3, [0, 0.3, -0.7], st.lumiere);
  A.effets();
  return { A };
}
module.exports = { construire };
