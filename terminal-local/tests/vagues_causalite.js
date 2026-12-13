/* Test de causalité des détecteurs de vagues (app/zones_calc.js).
   Propriété : un motif dont le dernier pivot est le pivot n° e ne doit dépendre que des pivots 0..e.
   Donc, pour toute coupure L : motifs trouvés sur P[0..L-1]  ==  motifs trouvés sur P entier dont le dernier pivot est < L.
   Pivots alternés tirés au hasard (graine fixe), plusieurs tolérances. Usage : node tests/vagues_causalite.js [chemin de zones_calc.js]
   Échoue (code 1) si un détecteur fait apparaître ou disparaître un motif passé quand de nouveaux pivots arrivent (regard vers l'avenir). */
'use strict';
const path = require('path'), ZC = require(process.argv[2] ? path.resolve(process.argv[2]) : '../app/zones_calc.js');
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
function pivots(n) { const P = []; let p = 100, hi = rnd() < 0.5; for (let i = 0; i < n; i++) { p = hi ? p + 2 + rnd() * 10 : Math.max(1, p - 2 - rnd() * 10); P.push({ i, price: p, hi }); hi = !hi; } return P; }
const DET = { ABC: ZC.detectABC, ABCD: ZC.detectABCD, XABCD: (P, t) => ZC.detectHarmonic(P, t), WXY: ZC.detectWXY, IMP: ZC.detectImpulse, TRI: ZC.detectTriangle };
const key = (w) => `${w.name}|${w.k}|${w.n}`, last = (w) => Math.max(...w.pts.map(([q]) => q), w.k + w.n - 1);
let bad = 0; const found = {};
for (const tol of [0.05, 0.1, 0.2]) for (let rep = 0; rep < 20; rep++) {
  const P = pivots(300);
  for (const [nm, f] of Object.entries(DET)) {
    const full = f(P, tol); found[nm] = (found[nm] || 0) + full.length;
    for (const L of [40, 80, 120, 160, 200, 250]) {
      const pre = new Set(f(P.slice(0, L), tol).map(key)), fullBefore = new Set(full.filter(w => last(w) < L).map(key));
      const appear = [...fullBefore].filter(k => !pre.has(k)), vanish = [...pre].filter(k => !fullBefore.has(k));
      if (appear.length || vanish.length) { bad++; if (bad <= 5) console.log(`ÉCHEC ${nm} (tol ${tol}, coupure ${L}) : ${vanish.length} motif(s) qui disparaissent quand de nouveaux pivots arrivent, ${appear.length} qui n'existaient pas encore ; ex. ${(vanish[0] || appear[0])}`); }
    }
  }
}
console.log('motifs trouvés (séries complètes) :', JSON.stringify(found));
console.log(bad ? `${bad} violation(s) de causalité` : 'OK : aucun motif ne dépend de pivots postérieurs à son dernier pivot');
process.exit(bad ? 1 : 0);
