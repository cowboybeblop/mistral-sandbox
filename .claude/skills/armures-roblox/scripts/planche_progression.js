// planche_progression.js — tous les niveaux d'une armure côte à côte, du plus bas (à gauche) au plus haut.
//   node planche_progression.js <armure.js> <sortie.png> [cinquiemes] [t=0.6]
//   cinquiemes : découpe d'abord l'armure en niveaux 1 à 5 (progression.js) ; sinon, les niveaux posés à la conception.
// À regarder : chaque niveau doit se lire comme une armure finie (pas une armure « à moitié chargée »), et l'écart
// entre deux niveaux doit se voir de loin. Si un niveau ne change presque rien, déplacer des pièces vers lui.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { mannequin, OS, HRP_SOL } = require('./kit.js');
const { scene } = require('./apercu.js');
const { niveauxParCinquiemes } = require('./progression.js');
const [, , fichier, out, mode, tS = '0.6'] = process.argv;
const { A } = require(path.resolve(fichier)).construire();
if (mode === 'cinquiemes') niveauxParCinquiemes(A);
const niveaux = [...new Set(A.pieces.map(p => p.niv))].sort((a, b) => a - b);
// largeur de l'armure complète, pour l'écart entre les copies
let xmin = -1.5, xmax = 1.5, ymax = 2;
for (const p of A.pieces) {
  const x = p.p[0] + OS[p.os].pos[0], y = p.p[1] + OS[p.os].pos[1] + HRP_SOL, d = Math.max(...p.taille) / 2;
  xmin = Math.min(xmin, x - d); xmax = Math.max(xmax, x + d); ymax = Math.max(ymax, y + d);
}
const ecart = Math.max(5, xmax - xmin + 1.5), n = niveaux.length;
const parts = [], lumieres = [];
niveaux.forEach((L, k) => {
  const ox = ((n - 1) / 2 - k) * ecart; // le premier niveau à gauche à l'écran (la caméra regarde vers +Z)
  const B = Object.assign(Object.create(Object.getPrototypeOf(A)), A, { pieces: A.pieces.filter(p => p.niv <= L) });
  const s = scene(B, +tS, ox);
  parts.push(...s.parts, ...mannequin().map(m => ({ ...m, cf: [[m.cf[0][0] + ox, m.cf[0][1], m.cf[0][2]], m.cf[1]] })));
  lumieres.push(...s.lumieres);
});
// cadrage : la largeur de la rangée tient dans le champ horizontal, la hauteur dans le champ vertical
const largeurImg = Math.min(3200, 520 * n + 400), aspect = largeurImg / 820, tanV = Math.tan(15 * Math.PI / 180);
const dist = Math.max((n * ecart / 2 + 1) / (tanV * aspect) * 1.25, (ymax + 1) / (2 * tanV) * 1.3, 8);
const comptes = niveaux.map(L => A.pieces.filter(p => p.niv <= L).length).join(' / ');
const vues = [{ az: 8, el: 8, dist, cible: [0, Math.max(2.75, ymax * 0.45), 0], titre: `${A.nom} — niveaux ${niveaux.join(' → ')} (${comptes} pièces)` }];
const sc = path.join(path.dirname(path.resolve(out)), '.scene_' + path.basename(out) + '.json');
fs.writeFileSync(sc, JSON.stringify({ parts, lumieres, vues, fov: 30, colonnes: 1, bloom: 0.5, seuil: 1.25, exposition: 1.0, ombre: Math.max(10, ecart * n / 1.5), solR: ecart * n }));
execFileSync('node', [path.join(__dirname, 'render.js'), sc, out, String(largeurImg), '820'], { stdio: 'inherit' });
fs.rmSync(sc);
