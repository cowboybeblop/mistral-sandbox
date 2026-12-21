// Collection 1 — Ordres de chevalerie
const { M } = require('../materiaux.js');
module.exports = { id: 'Chevalerie', titre: 'Ordres de chevalerie', couleur: [200, 170, 90], armures: [
  { id: 'LysArgent', nom: "Lys d'Argent", idee: "paladin d'argent et de bleu roi, fleurs de lys d'or",
    P: { p: [206, 212, 224], p2: [232, 236, 244], a: [120, 128, 148], l: [226, 184, 86], t: [36, 64, 150], n: [130, 200, 255], o: [240, 200, 96] },
    torse: 'arete', epaule: 'etages', jupe: 'tassettes', coiffe: ['casque', { nasal: true }], embleme: ['lys', 0.34, 0.3], cape: { motif: (i, j) => (j === 5 ? 'l' : (i + j * 2) % 5 === 0 ? 'o' : 't') },
    plus(g) { g.crete({ s: 't', s2: 'o', n: 9, h: 0.55 }); g.halo({ R: 0.85, n: 8, h: 0.35, s2: 'o' }); g.souffle('Eclat', 'Froide', [0, 0.3, -0.95]); } },
  { id: 'TemplierSoleil', nom: 'Templier du Soleil', idee: 'tabard blanc, soleil d’or au cœur, disque rayonnant',
    P: { p: [226, 186, 84], p2: [246, 214, 120], a: [130, 96, 46], l: [250, 224, 140], t: [240, 234, 220], t2: [216, 204, 182], n: [255, 214, 110], o: [255, 206, 84] },
    torse: 'maille', epaule: 'disque', jupe: ['pagne', { w: 0.9, L: 1.6 }], coiffe: ['casque', { s: 'p', s2: 'p2' }], embleme: ['soleil', 0.42, 0.28],
    plus(g) { g.halo({ R: 1.15, n: 16, h: 0.62, l: 0.2, v: 0.35 }); g.crete({ travers: true, n: 11, s: 'o', s2: 'p2', h: 0.5, e0: 20, e1: 160 }); g.souffle('Poussiere', 'Chaude', [0, 0.3, -1.05]); } },
  { id: 'ChevalierCorbeau', nom: 'Chevalier Corbeau', idee: 'acier noir, plumes aux épaules, cape de plumes',
    P: { p: [44, 46, 58], p2: [66, 70, 88], a: [30, 30, 38], l: [150, 156, 176], t: [28, 28, 40], t2: [48, 48, 68], n: [170, 120, 255], o: [186, 190, 208], x: [36, 38, 52], x2: [62, 60, 92] },
    torse: 'ecailles', epaule: ['ailee', { s: 'x', s2: 'x2', L: 1.35, nv: 2 }], bras: ['griffes', { s: 'l' }], jupe: ['feuilles', { s: 'x', s2: 'x2', L: 1.0 }], coiffe: 'casque', embleme: ['losange', 0.3, 0.35],
    plus(g) {
      g.A.sur('Head'); g.niv(2, () => { g.pic('Bec', [0, 0.52, -0.6], [0, -0.35, -1], 0.42, 0.75, 0.2, 'l', [0, 1, 0]); g.cotes(s => g.boule('OeilCorbeau', 0.13, [s * 0.3, 0.52, -0.62], 'n')); });
      g.A.sur('UpperTorso'); g.niv(4, () => { for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) { const u = (k - 2.5 + (r % 2 ? 0.25 : -0.25)) / 3; g.plume('CapePlume', [u * (0.95 + r * 0.07), 0.8 - r * 0.62, 0.72 + r * 0.09 - 0.1 * u * u], [u * 0.25, -1, 0.14], 1.15, 0.42, (r + k) % 2 ? 'x' : 'x2', { rachis: false }); } });
      g.souffle('Plume', '', [0, 1.0, 1.0]); g.veines([[[0.25, 0.6], [0.5, 0.15], [0.35, -0.35]]]);
    } },
  { id: 'CroiseCendre', nom: 'Croisé de Cendre', idee: 'plaques calcinées, croix ardente, cape brûlée',
    P: { p: [92, 88, 90], p2: [118, 112, 112], a: [48, 44, 46], l: [150, 60, 40], t: [122, 30, 26], t2: [70, 22, 22], n: [255, 110, 40], o: [196, 176, 150] }, mat: { p: M.Slate, a: M.Slate },
    torse: 'bandes', epaule: ['pointes', { n: 1, h: 0.9 }], jupe: ['pagne', { w: 0.8 }], coiffe: ['casque', { nasal: true }], embleme: ['croix', 0.4, 0.2, 'o'], cape: { dechiree: true, bord: 't2' },
    plus(g) { g.veines([[[0.3, 0.75], [0.62, 0.4], [0.5, 0.05], [0.8, -0.3]], [[0.2, -0.45], [0.55, -0.7]]]); g.crete({ travers: false, n: 5, s: 'l', h: 0.35, e0: 60, e1: 130 }); g.souffle('Cendre', '', [0, 1.4, 0.8]); g.souffle('Braise', 'Chaude', [0, 0.2, -1.1]); } },
  { id: 'GardeLion', nom: 'Garde du Lion', idee: 'crinière d’or autour du col, têtes de lion aux épaules',
    P: { p: [196, 60, 44], p2: [220, 84, 58], a: [96, 40, 36], l: [240, 190, 80], t: [140, 28, 30], n: [255, 190, 80], o: [240, 184, 70], x: [222, 160, 62], x2: [168, 104, 40] },
    torse: 'plein', epaule: ['bete', { s: 'o', museau: 'x', w: 0.86, yeux: 'n' }], jupe: 'tassettes', coiffe: ['couronne', { n: 8, h: 0.4 }], embleme: ['griffes', 0.36, 0.25], cape: { w1: 1.5 },
    plus(g) { g.A.sur('UpperTorso'); for (let r = 0; r < 2; r++) for (let k = 0; k < 14; k++) { const e = k * 360 / 14 + r * 13; g.niv(r ? 4 : 3, () => g.pic('Criniere', [0.55 * g.cos(e), 0.88 + r * 0.06, 0.5 * g.sin(e)], [g.cos(e), 0.35 + r * 0.35 - (g.sin(e) < -0.4 ? 0.75 : 0), g.sin(e)], 0.42, 0.78 - r * 0.12, 0.13, (k + r) % 2 ? 'x' : 'x2', [0, 1, 0])); } g.souffle('Poussiere', 'Chaude', [0, 0.25, -1]); } },
  { id: 'ChevalierRonces', nom: 'Chevalier des Ronces', idee: 'rosier grimpant sur armure verte, roses écarlates',
    P: { p: [58, 92, 66], p2: [78, 118, 84], a: [36, 52, 42], l: [186, 196, 160], t: [150, 26, 48], n: [255, 90, 130], o: [206, 34, 62], x: [66, 104, 52], x2: [214, 40, 72] },
    torse: 'arete', epaule: ['feuilles', { s: 'p', s2: 'p2' }], jupe: ['feuilles', { L: 0.9 }], coiffe: 'casque', cape: { w1: 1.2, L: 3.2 },
    plus(g) {
      const { A } = g, rose = (p, d, n) => { g.niv(n, () => { for (let k = 0; k < 6; k++) g.pic('Petale', p, [g.cos(k * 60), g.sin(k * 60), -0.25], d * 0.9, d * 0.85, 0.07, k % 2 ? 'x2' : 'o'); g.boule('RoseCoeur', d * 0.7, g.add(p, [0, 0, -0.05]), 'o'); }); };
      A.sur('UpperTorso'); g.niv(3, () => g.cotes(s => g.ligne('Ronce', g.suite(0, 1, 9).map(t => g.av(s * (0.95 - 0.8 * t + 0.1 * Math.sin(t * 12)), -0.8 + 1.5 * t, 0.1)), 0.1, 0.1, 'x')));
      g.niv(3, () => g.cotes(s => { for (let k = 0; k < 5; k++) g.clou('Epine', g.av(s * (0.9 - 0.15 * k), -0.65 + k * 0.28, 0.12), [s * (k % 2 ? 1 : -1), 0.3, -0.8], 0.08, 0.24, 'l'); }));
      rose(g.av(0, 0.35, 0.2), 0.36, 4); g.cotes(s => rose(g.av(s * 0.68, 0.62, 0.16), 0.24, 4)); g.paire(() => { A.sur('RightUpperArm'); rose([0.3, 0.75, -0.5], 0.3, 4); });
      A.sur('Head'); for (let k = 0; k < 9; k++) g.niv(4, () => g.clou('Epine', [0.6 * g.cos(k * 40), 0.48, 0.6 * g.sin(k * 40)], [g.cos(k * 40), 1, g.sin(k * 40)], 0.12, 0.45, 'l')); g.niv(4, () => g.cotes(s => rose([s * 0.55, 0.42, -0.4], 0.22, 4)));
      g.niv(5, () => { A.sur('UpperTorso'); g.boule('RoseeLueur', 0.18, g.av(0, 0.35, 0.4), 'n'); }); g.souffle('Plume', 'Faible', [0, 0.35, -1.2]);
    } },
  { id: 'VeilleurLune', nom: 'Veilleur de la Lune', idee: 'acier bleu nuit, croissant d’argent derrière la tête',
    P: { p: [60, 74, 122], p2: [82, 98, 152], a: [38, 44, 74], l: [212, 220, 240], t: [30, 36, 78], t2: [48, 56, 108], n: [190, 215, 255], o: [226, 232, 248] },
    torse: 'plein', epaule: ['dome', { r: 0.82 }], jupe: ['basques', { L: 1.6 }], coiffe: 'casque', embleme: ['lune', 0.38, 0.3, 'o'], cape: { w1: 1.4 },
    plus(g) { g.A.sur('UpperTorso'); g.niv(4, () => { g.A.arc('Croissant', g.F([0, 1.75, 0.8], [0, 0, 90]), 1.2, 35, 325, 16, 0.24, 0.12, g.st.o); g.pic('CroissantPointe', [-0.68, 2.66, 0.8], [0.8, 0.45, 0], 0.24, 0.4, 0.12, 'o'); g.pic('CroissantPointe', [0.68, 2.66, 0.8], [-0.8, 0.45, 0], 0.24, 0.4, 0.12, 'o'); }); g.niv(5, () => { for (let k = 0; k < 7; k++) g.boule('Etoile', 0.12, [1.02 * g.cos(200 + k * 23), 1.75 + 1.02 * g.sin(200 + k * 23), 0.68], 'n'); }); g.crete({ n: 7, s: 'l', h: 0.35 }); g.souffle('Etoile', 'Froide', [0, 2.7, 0.8]); } },
  { id: 'GardienCerf', nom: 'Gardien du Cerf', idee: 'grande ramure, cuir de forêt et vert mousse',
    P: { p: [104, 122, 74], p2: [128, 146, 92], a: [84, 62, 42], l: [200, 164, 96], t: [70, 88, 54], t2: [94, 70, 46], n: [180, 255, 140], o: [214, 176, 104], x: [206, 184, 148], x2: [150, 116, 78] }, brut: { cuir: [112, 82, 54] },
    torse: 'harnais', epaule: ['fourrure', { s: 'x2', s2: 'x' }], jambes: ['fourrure', { s: 'x2', s2: 'x' }], jupe: ['pagne', { w: 0.8 }], coiffe: 'casque',
    plus(g) { g.bois('x', { L: 1.05 }); g.A.sur('Head'); g.niv(3, () => g.cotes(s => g.pic('OreilleCerf', [s * 0.6, 0.25, 0.1], [s, 0.35, 0.2], 0.26, 0.5, 0.1, 'x2'))); g.A.sur('UpperTorso'); g.niv(4, () => g.embleme('feuille', g.av(0, 0, 0.24), 0.32, 'o', 'a')); g.niv(4, () => g.cape({ w0: 0.9, w1: 1.1, L: 2.7, bord: false, dechiree: true })); g.A.sur('Head'); g.niv(5, () => g.cotes(s => { for (const q of [[0.95, 1.5], [1.35, 1.75], [0.75, 2.2]]) g.boule('RamureLueur', 0.14, [s * q[0], q[1], 0], 'n'); })); g.souffle('Luciole', 'Faible', [0, 1.6, 0], 'Head'); } },
  { id: 'PorteLanterne', nom: 'Porte-Lanterne', idee: 'gardien des routes, lanternes aux hanches et à l’épaule',
    P: { p: [122, 104, 86], p2: [146, 126, 104], a: [62, 54, 50], l: [198, 142, 72], t: [64, 78, 92], t2: [46, 58, 72], n: [255, 196, 96], o: [214, 156, 78] },
    torse: 'manteau', epaule: 'etages', bras: 'bandes', jambes: 'bottes', jupe: ['basques', { L: 1.7 }], coiffe: 'capuche',
    plus(g) {
      const lant = (p, w, fx) => { const [x, y, z] = p; g.niv(4, () => { for (const k of [-1, 1]) g.bloc('LanternePlateau', [w * 1.2, w * 0.16, w * 1.2], [x, y + k * w * 0.62, z], [0, 0, 0], 'o'); for (const a of [-1, 1]) for (const b of [-1, 1]) g.bloc('LanterneMontant', [0.06, w * 1.2, 0.06], [x + a * w * 0.5, y, z + b * w * 0.5], [0, 0, 0], 'o'); g.clou('LanterneToit', [x, y + w * 0.7, z], [0, 1, 0], w, w * 0.6, 'o'); g.bloc('LanterneVerre', [w * 0.86, w * 1.05, w * 0.86], [x, y, z], [0, 0, 0], g.col([120, 90, 60], M.Glass, 'o', 0.5)); }); g.niv(5, () => g.fx(fx || '', () => g.boule('Flamme', w * 0.62, [x, y, z], 'n'))); };
      g.A.sur('LowerTorso'); lant([1.35, -0.45, -0.35], 0.34); lant([-1.35, -0.55, -0.3], 0.28);
      g.A.sur('UpperTorso'); g.niv(3, () => { g.seg('Potence', [0.55, 0.6, 0.85], [0.95, 2.6, 0.9], 0.13, 0.13, 'l', [0, 0, 1], 'cyl'); g.seg('Potence', [0.95, 2.6, 0.9], [1.5, 2.75, 0.55], 0.11, 0.11, 'l', [0, 0, 1], 'cyl'); }); lant([1.5, 2.2, 0.5], 0.46, '~lChaude~pLuciole'); g.niv(3, () => g.seg('Chaine', [1.5, 2.75, 0.5], [1.5, 2.5, 0.5], 0.06, 0.06, 'a'));
      g.niv(4, () => g.bloc('Sac', [1.3, 0.8, 0.5], [-0.1, 0.05, 0.95], [0, 0, 0], 't2')); g.niv(4, () => g.cyl('Couverture', 1.4, 0.42, [-0.1, 0.62, 0.98], [0, 0, 0], 't'));
    } },
  { id: 'DragonnierEcarlate', nom: 'Dragonnier Écarlate', idee: 'écailles rouges, cornes arrière, ailes de dragon',
    P: { p: [172, 34, 36], p2: [204, 56, 46], a: [62, 26, 30], l: [226, 164, 72], t: [120, 24, 32], t2: [160, 44, 44], n: [255, 130, 50], o: [232, 170, 76], x: [72, 48, 48] },
    torse: ['ecailles', { pas: 4 }], epaule: ['pointes', { n: 3, h: 0.7, s: 'x' }], bras: ['griffes', { s: 'x' }], jambes: ['pattes', { s: 'x' }], jupe: 'plaques', coiffe: 'casque', embleme: ['oeil', 0.3, 0.32],
    plus(g) { g.cornes({ type: 'arriere', s: 'x', bague: 'a' }); g.ailes({ type: 'membrane', L: 2.1, os: 'a', s: 't', s2: 't2', amp: 0.16 }); g.A.sur('Head'); g.niv(4, () => { for (let k = 0; k < 5; k++) g.pic('EpineTete', [0, 0.72 - k * 0.12, -0.2 + k * 0.22], [0, 1, 0.5], 0.24, 0.4, 0.1, 'x', [1, 0, 0]); }); g.souffle('Braise', 'Chaude', [0, 0.32, -1.1]); } },
] };
