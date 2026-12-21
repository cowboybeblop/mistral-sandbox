// planche.js — node planche.js <collection|chemin> <sortie.png> [mode] [ids séparés par des virgules]
//   mode : face (les 10 au niveau 5, défaut) · dos · niveaux (une ligne par armure, niveaux 1 à 5)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { forger, teinte, S } = require('./forge.js');
const { mannequin, ang, mul3, app3 } = require(S + '/kit.js'), { scene } = require(S + '/apercu.js');
const [, , col, out, mode = 'face', ids] = process.argv;
let L = require(path.resolve(__dirname, 'collections', col)).armures;
if (ids) L = L.filter(c => ids.split(',').includes(c.id));
const Ry = a => ang(0, a, 0);
const EX = mode === 'niveaux' ? 5 : 5.4, EY = 7.8, nc = 5;
const lignes = mode === 'niveaux' ? L.length : Math.ceil(L.length / nc);
const parts = [], lumieres = [];
const poser = (A, niv, c, l) => {
  const B = Object.assign(Object.create(Object.getPrototypeOf(A)), A, { pieces: A.pieces.filter(p => p.niv <= niv).map(p => ({ ...p, ...teinte(p, niv, A.brut) })) });
  const ox = ((nc - 1) / 2 - c) * EX, oy = (lignes - 1 - l) * EY, s = scene(B, 0.6, ox);
  // chaque figure est tournée sur elle-même (la caméra reste de face)
  const R = Ry(mode === 'dos' ? 160 : -20), h = p => { const q = app3(R, [p.cf[0][0] - ox, p.cf[0][1], p.cf[0][2]]); return { ...p, cf: [[q[0] + ox, q[1] + oy, q[2]], mul3(R, p.cf[1])] }; };
  parts.push(...s.parts.map(h), ...mannequin().slice(0, 1).map(m => h({ ...m, cf: [[m.cf[0][0] + ox, m.cf[0][1], m.cf[0][2]], m.cf[1]] })));
};
L.forEach((c, i) => {
  const A = forger(c), n = [1, 2, 3, 4, 5].map(k => A.pieces.filter(p => p.niv <= k).length);
  console.log(c.id.padEnd(18), n.join(' / '), 'fx', A.pieces.filter(p => /~p/.test(p.fx)).length, 'lum', A.pieces.filter(p => /~l/.test(p.fx)).length);
  if (mode === 'niveaux') for (let k = 1; k <= 5; k++) poser(A, k, k - 1, i); else poser(A, 5, i % nc, Math.floor(i / nc));
});
const H = lignes * EY, W = nc * EX, px = mode === 'niveaux' ? 50 : 62, tan = Math.tan(6 * Math.PI / 180);
const vues = [{ az: 0, el: 7, dist: H / 2 / tan * 1.04, cible: [0, H / 2 - 0.6, 0], titre: '' }];
const sc = path.resolve(out) + '.json';
fs.writeFileSync(sc, JSON.stringify({ parts, lumieres, vues, fov: 12, colonnes: 1, bloom: 0.35, seuil: 1.25, exposition: 1.15, ombre: 26, sol: false, fond: '#3a3d48' }));
const cl = lignes > 3 ? 1 : 1;
execFileSync('node', [path.join(S, 'render.js'), sc, path.resolve(out), String(Math.round(W * px * cl)), String(Math.round(H * px * cl))], { stdio: ['ignore', 'ignore', 'inherit'] });
fs.rmSync(sc);
