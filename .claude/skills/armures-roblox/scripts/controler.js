// controler.js — contrôle automatique d'une armure animée, sur un cycle complet (48 instants) :
//   point le plus bas (sol = 0), pièces animées qui entrent dans le corps, nombre de pièces, d'effets et de groupes.
//   node controler.js <armure.js> [durée du cycle en s = 6]
const path = require('path');
const { OS, HRP_SOL } = require('./kit.js');
const { scene } = require('./apercu.js');
const [, , fichier, dureeS = '6'] = process.argv;
const { A } = require(path.resolve(fichier)).construire();
const anim = new Set(A.pieces.map((p, i) => (/~[jroh]/.test(p.fx) ? i : -1)).filter(i => i >= 0));
const boites = Object.entries(OS).map(([n, o]) => ({ c: [o.pos[0], o.pos[1] + HRP_SOL, o.pos[2]], h: o.taille.map(x => x / 2 * 0.95) }));
let bas = 99, chocs = 0, n = 0; const fautifs = {};
for (let k = 0; k < 48; k++) {
  const { parts } = scene(A, k / 48 * +dureeS, 0, { particules: false });
  A.pieces.forEach((p, i) => {
    const q = parts[i].cf[0], r = parts[i].cf[1], t = parts[i].size;
    bas = Math.min(bas, q[1] - (Math.abs(r[3]) * t[0] + Math.abs(r[4]) * t[1] + Math.abs(r[5]) * t[2]) / 2);
    if (!anim.has(i)) return;
    n++;
    if (boites.some(b => Math.abs(q[0] - b.c[0]) < b.h[0] && Math.abs(q[1] - b.c[1]) < b.h[1] && Math.abs(q[2] - b.c[2]) < b.h[2])) { chocs++; fautifs[p.nom] = (fautifs[p.nom] || 0) + 1; }
  });
}
const fx = A.pieces.map(p => p.fx || '');
console.log(`${A.nom} : ${A.pieces.length} pièces · ${anim.size} animées · ${fx.filter(x => /~p/.test(x)).length} émetteurs · ${fx.filter(x => /~l/.test(x)).length} lumières · ${fx.filter(x => /~w/.test(x)).length} traînées`);
console.log(`point le plus bas : ${bas.toFixed(2)} stud(s) au-dessus du sol (négatif = sous le sol)`);
console.log(`pièces animées dans le corps : ${n ? (100 * chocs / n).toFixed(2) : 0} % ${Object.keys(fautifs).length ? JSON.stringify(fautifs) : ''}`);
