// controle.js — relit les armures sans rien dessiner : node controle.js [collections…]
// verifier.js du skill (pivots, budget, matières) + sol sur un cycle animé + pièces dégénérées + niveaux + noms uniques.
const fs = require('fs'), path = require('path');
const { forger, S } = require('./forge.js');
const { verifier } = require(S + '/verifier.js'), { scene } = require(S + '/apercu.js');
const D = path.join(__dirname, 'collections'), v = process.argv.slice(2);
let n = 0, err = 0, tot = 0;
for (const f of fs.readdirSync(D).sort().filter(f => !v.length || v.some(x => f.startsWith(x)))) for (const c of require(path.join(D, f)).armures) {
  const A = forger(c), m = verifier(A).filter(Boolean).map(String); n++; tot += A.pieces.length;
  const niv = [1, 2, 3, 4, 5].map(k => A.pieces.filter(p => p.niv === k).length);
  if (niv.some(x => x < 5)) m.push('[ERREUR] niveau presque vide : ' + niv);
  const mince = A.pieces.filter(p => Math.min(...p.taille) < 0.02 || p.taille.some(x => !Number.isFinite(x)) || p.p.concat(p.r).some(x => !Number.isFinite(x)));
  if (mince.length) m.push('[ERREUR] pièces dégénérées : ' + [...new Set(mince.map(p => p.nom))]);
  if (A.pieces.some(p => /[^\w]/.test(p.nom))) m.push('[ERREUR] nom de pièce : ' + A.pieces.find(p => /[^\w]/.test(p.nom)).nom);
  let bas = 9, qui = '', loin = 0; for (let k = 0; k < 12; k++) scene(A, k * 0.55, 0, { particules: false }).parts.forEach((q, i) => { const r = q.cf[1], t = q.size, y = q.cf[0][1] - (Math.abs(r[3]) * t[0] + Math.abs(r[4]) * t[1] + Math.abs(r[5]) * t[2]) / 2; if (A.pieces[i] && y < bas) { bas = y; qui = A.pieces[i].nom; } loin = Math.max(loin, Math.hypot(q.cf[0][0], q.cf[0][2])); });
  if (bas < -0.12) m.push(`[ERREUR] sous le sol : ${bas.toFixed(2)} (${qui})`);
  if (loin > 4.6) m.push('[attention] envergure ' + loin.toFixed(1));
  if (m.some(x => x.startsWith('[ERREUR]'))) err++;
  if (m.length) console.log(`${c.id} (${A.pieces.length})\n   ` + m.join('\n   '));
}
console.log(`${n} armures, ${tot} pièces, ${err} avec erreur`);
