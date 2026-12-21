// equivalence.js — prouve que le jeu et l'aperçu calculent les mêmes positions, mouvements compris.
//   lune run tester.luau Armures.rbxmx Armures.attendus.json positions.json   (le vrai module, animé à l'instant t)
//   node equivalence.js armures.json positions.json [tolérance = 0.01]
// Pour chaque armure, chaque pièce posée par le module est comparée à la même pièce dans scene(A, t) (même ordre
// de création) ; on affiche l'écart le plus grand. Au-delà de la tolérance, un mouvement est mal traduit (pivot sur le
// mauvais os, signe d'un angle, chaîne d'articulations mal remontée). Les pièces ~f (phase propre) sont ignorées.
const fs = require('fs'), path = require('path');
const { OS, HRP_SOL } = require('./kit.js');
const { scene } = require('./apercu.js');
const { niveauxParCinquiemes } = require('./progression.js');
const [, , cfgS, posS, tolS = '0.01'] = process.argv;
const cfgPath = path.resolve(cfgS), cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const pos = JSON.parse(fs.readFileSync(posS, 'utf8')), tol = +tolS;
const ref = [OS.UpperTorso.pos[0], OS.UpperTorso.pos[1] + HRP_SOL, OS.UpperTorso.pos[2]];
let faute = 0;
for (const def of cfg.armures) {
  const luau = pos[def.nom];
  if (!luau) { console.log(`${def.nom.padEnd(28)} absente de ${posS}`); faute++; continue; }
  const { A } = require(path.resolve(path.dirname(cfgPath), def.fichier)).construire();
  if (def.progression === 'cinquiemes') niveauxParCinquiemes(A);
  const { parts } = scene(A, pos.t, 0, { particules: false });
  // le module pose les os dans l'ordre du gabarit, et les pièces d'un os dans leur ordre de création
  const ordreOs = Object.keys(OS);
  const idx = A.pieces.map((p, i) => i).filter(i => !/~f/.test(A.pieces[i].fx || ''))
    .sort((a, b) => ordreOs.indexOf(A.pieces[a].os) - ordreOs.indexOf(A.pieces[b].os) || a - b);
  const rel = i => { const c = parts[i].cf[0]; return [c[0] - ref[0], c[1] - ref[1], c[2] - ref[2]]; };
  let pire = 0, nomPire = '', manquantes = 0;
  const memeOrdre = idx.length === luau.length && idx.every((i, k) => A.pieces[i].nom === luau[k][0]);
  if (memeOrdre) {
    idx.forEach((i, k) => {
      const c = rel(i), [, x, y, z] = luau[k], d = Math.hypot(c[0] - x, c[1] - y, c[2] - z);
      if (d > pire) { pire = d; nomPire = luau[k][0]; }
    });
  } else {
    // ordre différent (module modifié ?) : chaque pièce est rapprochée de la plus proche de même nom, test plus faible
    const parNom = {};
    for (const i of idx) (parNom[A.pieces[i].nom] = parNom[A.pieces[i].nom] || []).push(rel(i));
    for (const [nom, x, y, z] of luau) {
      const cands = parNom[nom];
      if (!cands) { manquantes++; continue; }
      const d = Math.min(...cands.map(c => Math.hypot(c[0] - x, c[1] - y, c[2] - z)));
      if (d > pire) { pire = d; nomPire = nom; }
    }
    console.log(`  (${def.nom} : ordre des pièces différent, comparaison à la plus proche de même nom)`);
  }
  const ok = pire <= tol && !manquantes;
  if (!ok) faute++;
  console.log(`${def.nom.padEnd(28)} ${luau.length} pièces · écart max ${pire.toFixed(4)} stud${manquantes ? ` · ${manquantes} sans équivalent` : ''} ${ok ? 'ok' : 'ÉCART : ' + nomPire}`);
}
process.exit(faute ? 1 : 0);
