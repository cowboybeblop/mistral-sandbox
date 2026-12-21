// Exemple 3 — formes organiques : cinq queues en S qui ondulent (ossature par angles, chaîne articulée, revêtement
// de mèches en tuiles), col de plumes courbes, feu au bout des queues. Voir references/recettes.md.
const { Armure, F, M } = require('../../scripts/kit.js');
const C = require('../../scripts/communs.js');
const { add, mul, nrm } = require('../../scripts/formes.js');
const { chaineArticulee, parAngles, plume, meches } = require('../../scripts/chaines.js');

const P = { sous: [44, 30, 28], acier: [236, 232, 224], plaque: [250, 246, 240], lis: [222, 176, 84], sombre: [120, 30, 26], neon: [255, 150, 70], gemme: [255, 120, 60] };

function construire() {
  const A = new Armure('Renarde des braises');
  const st = C.styles(P);
  const fourrure = { col: [246, 240, 232], mat: M.Smooth }, ombre = { col: [214, 204, 192], mat: M.Smooth };
  const or = { col: [232, 178, 82], mat: M.Metal }, feu = { col: [255, 140, 60], mat: M.Neon };
  C.sousCouche(A, st);
  C.torse(A, st, {});
  C.membres(A, st, {});

  // col de plumes courbes, en éventail derrière la nuque
  A.sur('UpperTorso');
  for (let i = 0; i < 9; i++) {
    const a = (-60 + i * 15) * Math.PI / 180;
    plume(A, 'Col', [Math.sin(a) * 0.7, 0.75, 0.45], nrm([Math.sin(a) * 0.6, 1, 0.35]), 1.3 + 0.3 * Math.cos(a), 0.32,
      i % 2 ? fourrure : ombre, { dos: [0, 0, 1], courbe: -Math.sign(Math.sin(a) || 1) * 8, pointe: or, rachis: or });
  }

  // cinq queues : S vers l'arrière puis vers le haut, chacune six segments articulés en vague
  A.sur('LowerTorso');
  const rayons = [0.16, 0.34, 0.5, 0.56, 0.48, 0.32, 0.08]; // fin à la racine, ventre au milieu, pointe fine
  for (let q = 0; q < 5; q++) {
    const az = -60 + q * 30; // éventail : -60° à +60° autour de l'arrière
    const pts = parAngles([Math.sin(az * Math.PI / 180) * 0.3, 0.1, 0.55], az, [-12, 10, 30, 50, 66, 78], [0.8, 1.2, 1.35, 1.3, 1.15, 0.9], 1);
    const toks = chaineArticulee(A, 'Q' + q, pts, { amp: k => 0.1 + 0.025 * k, freq: 1.2 + (q % 3) * 0.07, phase: k => q * 0.75 - k * 0.55 });
    meches(A, 'Queue', pts, toks, rayons, { noyau: fourrure, style: (k, j) => (k >= 5 ? or : j % 3 === 0 ? ombre : fourrure) });
    // le bout : une boule de feu (une seule traînée et une seule lumière pour toutes les queues)
    A.effets(toks[toks.length - 1] + (q === 2 ? '~lChaude~pBraise' : '') + (q % 2 ? '~wRenard' : ''));
    A.boule('QueueFeu', 0.36, add(pts[pts.length - 1], mul(nrm([0, 1, 0]), 0.1)), feu);
    A.effets();
  }
  return { A };
}
module.exports = { construire };
