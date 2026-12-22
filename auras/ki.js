// ki.js — six auras de combat, volontairement simples : des flammes pointues autour du corps, une lumière au sol, un seul symbole.
// Chacune doit se reconnaître en noir et blanc : par son symbole, la forme de ses langues (A, B du shader « ki ») et son rythme (souffle).
import * as X from './textures.js';
const TAU = 6.2831853, coup = (ph, n) => { const u = (ph * n) % 1; return Math.exp(-u * 5) * Math.min(1, u * 14); }; // montée sèche, retour doux
const doux = t => t * t * (3 - 2 * t), leve = u => { const v = u % 1; return v < .1 ? 0 : v < .68 ? doux((v - .1) / .58) : v < .84 ? 1 : 1 - Math.pow((v - .84) / .16, 2); }; // marteau : au sol, remonte, attend, tombe
const grain = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
const ki = (id, nom, idee, pal, A, B, souffle, extra = () => []) => ({ id, nom, idee, pal, rim: pal[2], couches: P => [
  { t: 'plan', fx: 'lueur', w: 17, h: 18, y: 4.8, z: -4, add: 1, alpha: .42, c: [[0, 0, 0], pal[1], pal[2], pal[3]], anim: ph => ({ alpha: .85 + .6 * ((souffle(ph).s || 1) - 1) * 8 }) },
  { t: 'sol', fx: 'lueur', d: 11, add: 1, alpha: .75, c: [[0, 0, 0], pal[1], pal[2], pal[3]] },
  { t: 'plan', fx: 'ki', w: 15.6, h: 15.6, bas: -.52, z: -1.5, A, B: [...B, 0], seed: id.length, anim: souffle },
  { t: 'plan', fx: 'ki', w: 14.6, h: 14.6, bas: -.5, z: 1.9, A, B: [...B, 1], seed: id.length + 5, alpha: .95, anim: souffle },
  { t: 'montee', tex: X.braise([pal[1], pal[2], pal[3]], pal[0]), n: 16, r0: 2, r1: 3.8, h: 9, s: .3, vs: .5, tours: 2, niv: 2 },
  ...extra(pal, P) ] });
const pierres = (n, s) => ({ t: 'montee', tex: X.roche([[70, 60, 62], [120, 106, 104], [176, 160, 150]], [28, 22, 28], 2), n, r0: 2.4, r1: 4.4, h: 6, s, vs: .5, tours: 1, incl: 6, niv: 2 });
export const KI = [
  // haute, large, lente : elle occupe toute la place
  ki('KiEcarlate', 'Écarlate', 'Haute et lente, de grandes langues droites : une présence qui domine.', [[92, 6, 22], [220, 38, 44], [255, 130, 66], [255, 236, 170]], [8.6, 3.5, 3.1, 1], [.5, 0, 0], ph => ({ s: 1 + .025 * Math.sin(TAU * ph) }), () => [
    { t: 'plan', tex: X.couronne([[150, 76, 16], [236, 160, 48], [255, 232, 150]], [60, 14, 12], [214, 40, 60]), w: 2.7, h: 2, y: 7.05, z: .3, anim: ph => ({ y: .14 * Math.sin(TAU * ph) }) }]),
  // trapue, un marteau frappe le sol deux fois par boucle ; l'aura et l'onde partent à l'impact
  ki('KiAmbre', 'Ambre', 'Trapue et dense, elle pousse à chaque coup et soulève des pierres.', [[110, 40, 4], [240, 128, 24], [255, 202, 70], [255, 250, 206]], [7.4, 3.5, 2.7, 2], [.7, .1, 0], ph => ({ sx: 1 + .07 * coup(ph, 2), sy: 1 + .14 * coup(ph, 2) }), () => [pierres(12, .75),
    { t: 'plan', tex: X.marteau([[96, 62, 44], [206, 142, 84], [255, 226, 168]], [46, 18, 10]), w: 2.9, h: 3.87, x: 2.75, y: 2.1, z: 2.3, pivot: [.5, .06], niv: 1, anim: ph => ({ rot: -1.72 + 1.42 * leve(ph * 2) }) }, { t: 'sol', fx: 'onde', d: 12, A: [2, .07, 2, .12], niv: 3 }]),
  // parfaitement symétrique, lames droites
  ki('KiAzur', 'Azur', 'Symétrique au trait près, des lames droites et un souffle régulier.', [[8, 44, 104], [30, 142, 232], [110, 220, 255], [240, 254, 255]], [8, 2.9, 2.6, 1], [0, 0, 1], ph => ({ s: 1 + .03 * Math.sin(TAU * ph * 2) }), (pal, { cran }) => { const c = [[24, 110, 170], [80, 200, 240], [214, 250, 255]], enc = [8, 26, 52]; return [
    { t: 'plan', tex: X.cadran(c, enc), w: 8.6, y: 4.7, z: -1.3 }, { t: 'plan', tex: X.aiguille(c, enc), w: 1, h: 8, y: 4.7, z: -1.2, ordre: 1, anim: ph => ({ rot: -TAU * cran(ph, 12) }) }]; }),
  // zigzag, tremble, éclairs
  ki('KiViolet', 'Violet', 'Nerveuse et déchirée : elle tremble et des éclairs lui échappent.', [[42, 6, 82], [134, 44, 214], [212, 120, 255], [252, 232, 255]], [7.8, 3, 2.7, 2], [.5, .75, 0], ph => { const q = Math.floor(ph * 40) % 40; return { x: (grain(q) - .5) * .14, sy: 1 + .05 * (grain(q + 60) - .5) }; }, () => { const c = [[70, 24, 120], [150, 74, 220], [240, 200, 255]], enc = [20, 6, 36]; return [
    { t: 'plan', tex: X.oeil([[90, 24, 150], [196, 96, 240], [255, 210, 120]], enc, true), w: 3.7, h: 2.05, y: 7.7, z: .3, anim: ph => ({ x: (grain(Math.floor(ph * 24) % 24) - .5) * .1, sy: ph > .55 && ph < .63 ? Math.abs(1 - (ph - .55) / .04) : 1 }) },
    { t: 'orbite', tex: [X.maillon(c, enc), X.maillon(c, enc, false)], n: 28, r: 2.9, y: 2.9, inc: .9, tours: 1 / 14, s: .66, trem: .04 },
    { t: 'plan', fx: 'eclairs', w: 10.5, h: 10.5, y: 4.6, z: 2.2, A: [5, .3, 20, .016], B: [1, 0, 0, 0], niv: 3 }]; }),
  // penche d'un côté puis de l'autre, paillettes d'or
  ki('KiEmeraude', 'Émeraude', 'Imprévisible : elle penche d’un côté puis de l’autre et lâche des paillettes d’or.', [[4, 70, 50], [24, 176, 106], [122, 240, 150], [255, 250, 190]], [7.6, 3, 2.9, 1], [1.3, .1, 0], ph => ({ rot: .055 * Math.sin(TAU * ph) + .03 * Math.sin(TAU * ph * 3 + 1), sy: 1 + .04 * Math.sin(TAU * ph * 2) }), () => { const cs = [[18, 92, 66], [214, 156, 50], [196, 40, 58]], or = [[150, 90, 16], [238, 176, 54], [255, 236, 150]]; return [
    { t: 'orbite', tex: ['♣', '♦', '♠', '♥'].map(m => X.carte(m, cs, [22, 12, 26])), n: 4, r: 3.9, y: 3.1, inc: .5, osc: .2, tours: 1, s: 1.75, incl: .5 },
    { t: 'plan', tex: X.piece(or, [84, 40, 10], '♣'), w: 1.9, y: 7.6, z: .3, anim: ph => ({ sx: Math.cos(TAU * ph * 2), y: .15 * Math.sin(TAU * ph) }) },
    { t: 'montee', tex: X.etincelle([[200, 130, 20], [255, 214, 90], [255, 255, 230]]), n: 26, r0: 1.6, r1: 4.8, h: 10, s: 1, vs: .6, tours: 1, add: 1, etinc: 1, vrille: .3, niv: 2 }]; }),
  // longues courbes souples
  ki('KiArgent', 'Argent', 'Souple et sans effort : de longues langues qui ondulent comme de la soie.', [[62, 70, 146], [140, 156, 232], [206, 216, 255], [255, 255, 255]], [8.4, 2.8, 3.5, 1], [1.9, 0, 0], ph => ({ sx: 1 + .03 * Math.sin(TAU * ph), sy: 1 - .02 * Math.sin(TAU * ph) }), pal => [
    ...[-1, 1].map(q => ({ t: 'echo', dx: q * 4.3, dep: q > 0 ? .5 : 0 })),
    { t: 'ruban', fx: 'ruban', courbe: (u, ph) => { const a = TAU * (u * 1.6 + ph), r = 3.3 + .5 * u; return [r * Math.cos(a), .5 + 7.6 * (u + .8 * Math.sin(2 * a) / 20.1), r * Math.sin(a)]; }, l: .62, A: [1, 7, .34, 0], B: [2, 0, 0, 0], c: [[44, 50, 120], ...pal.slice(1)] }]),
];
