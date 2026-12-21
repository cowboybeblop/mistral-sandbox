// apercu_planche.js — rend une armure (avec ses effets à l'instant t) sur un mannequin gris, en 4 vues.
//   node apercu_planche.js <armure.js> <sortie.png> [t=0.6] [zoom=1] [niveau]
//   zoom : 1 pour une armure collée au corps ; 2 à 4 pour les grandes ailes, queues, géants.
//   niveau : facultatif, ne garde que les pièces de niveau <= niveau.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { mannequin, OS } = require('./kit.js');
const { scene } = require('./apercu.js');
const [, , fichier, out, t = '0.6', zoomS = '1', nivS] = process.argv;
const { A } = require(path.resolve(fichier)).construire();
if (nivS) A.pieces = A.pieces.filter(p => p.niv <= +nivS);
const s = scene(A, +t);
const parts = [...s.parts, ...mannequin()];
let ymax = 0;
for (const p of A.pieces) ymax = Math.max(ymax, p.p[1] + OS[p.os].pos[1] + 3);
const Z = +zoomS, cible = [0, Math.max(2.75, ymax * 0.45), 0], D = 15 * Z;
const vues = [{ az: 0, el: 6, dist: D, cible, titre: `${A.nom} — face` }, { az: 35, el: 10, dist: D, cible, titre: '3/4 avant' },
  { az: 100, el: 6, dist: D, cible, titre: 'Profil' }, { az: 180, el: 10, dist: D, cible, titre: `Dos · ${A.pieces.length} pièces` }];
const sc = path.join(path.dirname(path.resolve(out)), '.scene_' + path.basename(out) + '.json');
fs.writeFileSync(sc, JSON.stringify({ parts, lumieres: s.lumieres, vues, fov: 28, colonnes: 4, bloom: 0.5, seuil: 1.25, exposition: 1.0, ombre: 8 * Z, solR: 14 * Z }));
execFileSync('node', [path.join(__dirname, 'render.js'), sc, out, '2080', '900'], { stdio: 'inherit' });
fs.rmSync(sc);
