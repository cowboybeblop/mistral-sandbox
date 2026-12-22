// trous.js — cherche les endroits où le corps du mannequin se voit à travers l'armure (sans rien dessiner).
//   node trous.js <collection> [ids] [niveaux=1,2,3,4,5]
// Pour chaque point de la surface du corps, on lance des rayons vers l'extérieur ; un point est « nu » si au moins un tiers
// des rayons sortent sans toucher une pièce opaque. La tête et les mains ne sont pas comptées : elles peuvent rester nues.
const path = require('path');
const { forger, S } = require('./forge.js');
const { mannequin, OS } = require(S + '/kit.js'), { scene } = require(S + '/apercu.js');
const [, , col, ids, nivs = '1,2,3,4,5'] = process.argv;
let L = require(path.resolve(__dirname, 'collections', col)).armures;
if (ids && ids !== '-') L = L.filter(c => ids.split(',').includes(c.id));
const loc = (r, v) => [r[0] * v[0] + r[3] * v[1] + r[6] * v[2], r[1] * v[0] + r[4] * v[1] + r[7] * v[2], r[2] * v[0] + r[5] * v[1] + r[8] * v[2]];
const monde = (r, v) => [r[0] * v[0] + r[1] * v[1] + r[2] * v[2], r[3] * v[0] + r[4] * v[1] + r[5] * v[2], r[6] * v[0] + r[7] * v[1] + r[8] * v[2]];
function touche(o, d, q) { // rayon contre boîte orientée
  const a = loc(q.r, [o[0] - q.c[0], o[1] - q.c[1], o[2] - q.c[2]]), b = loc(q.r, d); let t0 = -0.03, t1 = 3;
  for (let i = 0; i < 3; i++) { const h = q.s[i] / 2 + 0.004; if (Math.abs(b[i]) < 1e-9) { if (Math.abs(a[i]) > h) return false; continue; } let u = (-h - a[i]) / b[i], v = (h - a[i]) / b[i]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false; }
  return true;
}
const corps = mannequin().filter(m => m.size[0] > 0.05), boites = corps.map(m => ({ c: m.cf[0], r: m.cf[1].flat(), s: m.size }));
const N = 7, nomOs = (m, i) => Object.keys(OS)[i];
module.exports = { corps };
for (const c of L) {
  const A = forger(c), sc = scene(A, 0, 0, { particules: false }).parts;
  for (const n of nivs.split(',').map(Number)) {
    const P = []; A.pieces.forEach((p, i) => { if (p.niv <= n && (p.tr ?? 0) < 0.5 && sc[i]) P.push({ c: sc[i].cf[0], r: sc[i].cf[1].flat(), s: sc[i].size }); });
    const res = {}; let nus = 0, tot = 0;
    corps.forEach((m, k) => {
      const B = boites[k], autres = boites.filter((_, j) => j !== k), nom = nomOs(m, k), nez = /head/i.test(nom), main = /hand/i.test(nom);
      for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const l = [0, 0, 0]; l[ax] = sg * B.s[ax] / 2; const u = (ax + 1) % 3, v = (ax + 2) % 3; l[u] = ((i + .5) / N - .5) * B.s[u] * .96; l[v] = ((j + .5) / N - .5) * B.s[v] * .96;
        const nl = [0, 0, 0]; nl[ax] = sg; const w = monde(B.r, l), o = w.map((x, e) => x + B.c[e]), nn = monde(B.r, nl);
        if (autres.some(q => touche([o[0] + nn[0] * .06, o[1] + nn[1] * .06, o[2] + nn[2] * .06], nn, { ...q, s: q.s }) )) continue; // face interne, cachée par le corps
        if (nn[1] < -0.7) continue; // dessous
        let libres = 0, T = 0; for (const [e, f] of [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5], [.4, .4], [-.4, .4], [.4, -.4], [-.4, -.4]]) { const dl = [0, 0, 0]; dl[ax] = sg; dl[u] = e; dl[v] = f; const g = Math.hypot(...dl), d = monde(B.r, dl).map(x => x / g); T++; if (!P.some(q => touche(o, d, q))) libres++; }
        const cote = ['X', 'Y', 'Z'][ax] + (sg > 0 ? '+' : '-'), cle = (nez ? 'tete' : main ? 'mains' : nom + ' ' + cote);
        const R = res[cle] = res[cle] || [0, 0]; R[1]++; const libre = libres >= T / 3; if (libre) R[0]++; if (!/tete|mains/.test(cle)) { tot++; if (libre) nus++; }
      }
    });
    const pires = Object.entries(res).filter(([k, [a]]) => a > 2 && !/tete|mains/.test(k)).sort((a, b) => b[1][0] - a[1][0]).slice(0, 8).map(([k, [a, b]]) => `${k} ${a}/${b}`);
    console.log(`${c.id.padEnd(18)} n${n} corps nu ${(100 * nus / tot).toFixed(1)} %  ${pires.join(' · ')}`);
  }
}
