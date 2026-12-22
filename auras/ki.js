// ki.js — six auras de combat, volontairement simples : des flammes pointues autour du corps, une lumière au sol, un seul détail.
// Ce qui les distingue : la couleur, la forme des langues (A, B du shader « ki ») et le rythme (souffle).
import * as X from './textures.js';
const TAU = 6.2831853, coup = (ph, n) => { const u = (ph * n) % 1; return Math.exp(-u * 5) * Math.min(1, u * 14); }; // montée sèche, retour doux
const grain = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
const ki = (id, nom, idee, pal, A, B, souffle, extra = () => []) => ({ id, nom, idee, pal, rim: pal[2], couches: () => [
  { t: 'plan', fx: 'lueur', w: 17, h: 18, y: 4.8, z: -4, add: 1, alpha: .42, c: [[0, 0, 0], pal[1], pal[2], pal[3]], anim: ph => ({ alpha: .85 + .6 * ((souffle(ph).s || 1) - 1) * 8 }) },
  { t: 'sol', fx: 'lueur', d: 11, add: 1, alpha: .75, c: [[0, 0, 0], pal[1], pal[2], pal[3]] },
  { t: 'plan', fx: 'ki', w: 15.6, h: 15.6, bas: -.52, z: -1.5, A, B: [...B, 0], seed: id.length, anim: souffle },
  { t: 'plan', fx: 'ki', w: 14.6, h: 14.6, bas: -.5, z: 1.9, A, B: [...B, 1], seed: id.length + 5, alpha: .95, anim: souffle },
  { t: 'montee', tex: X.braise([pal[1], pal[2], pal[3]], pal[0]), n: 16, r0: 2, r1: 3.8, h: 9, s: .3, vs: .5, tours: 2, niv: 2 },
  ...extra(pal) ] });
const pierres = (n, s) => ({ t: 'montee', tex: X.roche([[70, 60, 62], [120, 106, 104], [176, 160, 150]], [28, 22, 28], 2), n, r0: 2.4, r1: 4.4, h: 6, s, vs: .5, tours: 1, incl: 6, niv: 2 });
export const KI = [
  // haute, large, lente : elle occupe toute la place
  ki('KiEcarlate', 'Écarlate', 'Haute et lente, de grandes langues droites : une présence qui domine.', [[92, 6, 22], [220, 38, 44], [255, 130, 66], [255, 236, 170]], [8.6, 3.5, 3.1, 1], [.5, 0, 0], ph => ({ s: 1 + .025 * Math.sin(TAU * ph) }), () => [pierres(8, .55)]),
  // trapue, frappe quatre fois par boucle, soulève des pierres
  ki('KiAmbre', 'Ambre', 'Trapue et dense, elle pousse à chaque coup et soulève des pierres.', [[110, 40, 4], [240, 128, 24], [255, 202, 70], [255, 250, 206]], [7.4, 3.5, 2.7, 2], [.7, .1, 0], ph => ({ sx: 1 + .07 * coup(ph, 4), sy: 1 + .14 * coup(ph, 4) }), () => [pierres(18, .85), { t: 'sol', fx: 'onde', d: 12, A: [2, .07, 2, .12], niv: 3 }]),
  // parfaitement symétrique, lames droites
  ki('KiAzur', 'Azur', 'Symétrique au trait près, des lames droites et un souffle régulier.', [[8, 44, 104], [30, 142, 232], [110, 220, 255], [240, 254, 255]], [8, 2.9, 2.6, 1], [0, 0, 1], ph => ({ s: 1 + .03 * Math.sin(TAU * ph * 2) })),
  // zigzag, tremble, éclairs
  ki('KiViolet', 'Violet', 'Nerveuse et déchirée : elle tremble et des éclairs lui échappent.', [[42, 6, 82], [134, 44, 214], [212, 120, 255], [252, 232, 255]], [7.8, 3, 2.7, 2], [.5, .75, 0], ph => { const q = Math.floor(ph * 40) % 40; return { x: (grain(q) - .5) * .14, sy: 1 + .05 * (grain(q + 60) - .5) }; }, () => [{ t: 'plan', fx: 'eclairs', w: 10.5, h: 10.5, y: 4.6, z: 2.2, A: [5, .3, 20, .016], B: [1, 0, 0, 0], niv: 3 }]),
  // penche d'un côté puis de l'autre, paillettes d'or
  ki('KiEmeraude', 'Émeraude', 'Imprévisible : elle penche d’un côté puis de l’autre et lâche des paillettes d’or.', [[4, 70, 50], [24, 176, 106], [122, 240, 150], [255, 250, 190]], [7.6, 3, 2.9, 1], [1.3, .1, 0], ph => ({ rot: .055 * Math.sin(TAU * ph) + .03 * Math.sin(TAU * ph * 3 + 1), sy: 1 + .04 * Math.sin(TAU * ph * 2) }), () => [{ t: 'montee', tex: X.etincelle([[200, 130, 20], [255, 214, 90], [255, 255, 230]]), n: 26, r0: 1.6, r1: 4.8, h: 10, s: 1, vs: .6, tours: 1, add: 1, etinc: 1, vrille: .3, niv: 2 }]),
  // longues courbes souples
  ki('KiArgent', 'Argent', 'Souple et sans effort : de longues langues qui ondulent comme de la soie.', [[62, 70, 146], [140, 156, 232], [206, 216, 255], [255, 255, 255]], [8.4, 2.8, 3.5, 1], [1.9, 0, 0], ph => ({ sx: 1 + .03 * Math.sin(TAU * ph), sy: 1 - .02 * Math.sin(TAU * ph) })),
];
