// exporter.js — node exporter.js <dossier de sortie> : écrit cent.json (gabarits, lu par roblox/construire.luau),
// attendus.json (ce que le jeu doit poser à chaque niveau, lu par roblox/tester.luau) et Catalogue.luau (liste des armures).
const fs = require('fs'), path = require('path');
const { forger, teinte, S } = require('./forge.js');
const { OS, HRP_SOL, M } = require(S + '/kit.js'), { scene } = require(S + '/apercu.js');
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const D = path.join(__dirname, 'collections'), T = 1.234, r4 = v => v.map(x => +x.toFixed(4)), r6 = v => v.map(x => +x.toFixed(6));
const cent = { os: [], hrpSol: HRP_SOL, armures: [] }, attendus = {}, noms = new Set();
for (const [nom, o] of Object.entries(OS)) cent.os.push({ nom, taille: o.taille, pos: [o.pos[0], o.pos[1] + HRP_SOL, o.pos[2]] });
const q = s => JSON.stringify(s); // chaînes Luau : mêmes échappements pour ce que nous utilisons
let cat = '-- Catalogue : engendré par exporter.js, ne pas modifier à la main (10 collections de 10 armures).\nreturn {\n';
for (const f of fs.readdirSync(D).sort()) {
  const C = require(path.join(D, f));
  if (!/^[A-Za-z]+$/.test(C.id) || C.armures.length !== 10) throw new Error(f);
  cat += `\t{ id = ${q(C.id)}, titre = ${q(C.titre)}, couleur = Color3.fromRGB(${C.couleur}), armures = {\n`;
  for (const c of C.armures) {
    if (!/^[A-Za-z]+$/.test(c.id) || noms.has(c.id) || noms.has(c.nom)) throw new Error('id ou nom en double : ' + c.id);
    noms.add(c.id); noms.add(c.nom);
    cat += `\t\t{ id = ${q(c.id)}, nom = ${q(c.nom)}, idee = ${q(c.idee)} },\n`;
    const A = forger(c), modele = `Armure_${C.id}_${c.id}`;
    // premier niveau où une pièce couvre le sommet du crâne : à partir de là, le jeu cache cheveux et chapeaux de l'avatar
    const haut = A.pieces.filter(p => p.os === 'Head' && Math.hypot(p.p[0], p.p[2]) < 0.42 && p.p[1] > 0.45 && p.p[1] < 1.45 && [...p.taille].sort((a, b) => b - a)[1] > 0.08 && !/Joyau|Gemme|Foyer|Corne|Cimier/.test(p.nom)).map(p => p.niv);
    cent.armures.push({ modele, brut: A.brut, casque: c.casque ?? (haut.length >= 3 ? haut.sort((a, b) => a - b)[2] : 0),
      pivots: Object.entries(A.pivots || {}).flatMap(([os, L]) => Object.entries(L).map(([g, P]) => ({ os, g, p: r4(P.p), r: r6(P.r) }))),
      pieces: A.pieces.map(p => ({ os: p.os, n: `${p.nom}|${p.niv}${p.role}${p.fx || ''}`, f: p.forme, t: r4(p.taille), p: r4(p.p), r: r6(p.r), c: p.col.map(Math.round), m: p.mat === M.Fabric ? M.Smooth : p.mat, a: +(p.tr || 0).toFixed(3) })) });
    const fx = A.pieces.map(p => p.fx || ''), nb = k => fx.reduce((s, x) => s + (x.match(new RegExp('~' + k, 'g')) || []).length, 0);
    const pos = scene(A, T, 0, { particules: false }).parts;
    attendus[modele] = { niveaux: [1, 2, 3, 4, 5].map(n => A.pieces.filter(p => p.niv <= n).length), tete: [1, 2, 3, 4, 5].map(n => A.pieces.filter(p => p.niv <= n && p.os === 'Head').length),
      particules: nb('p'), lumieres: nb('l'), casque: cent.armures.at(-1).casque,
      // couleur attendue de chaque pièce aux niveaux 1 à 5 (même table que le module) : somme de contrôle
      couleurs: [1, 2, 3, 4, 5].map(n => A.pieces.filter(p => p.niv <= n).reduce((s, p) => { const k = { ...p, ...teinte(p, n, A.brut) }; return s + k.col[0] + k.col[1] + k.col[2]; }, 0)),
      // position de chaque pièce au niveau 5 à l'instant T, hors ~f/~s (dont la phase dépend de l'ordre de pose)
      centres: A.pieces.map((p, i) => (/~[fs]/.test(p.fx || '') ? null : r4(pos[i].cf[0]))) };
  }
  cat += '\t} },\n';
}
cat += '}\n';
fs.writeFileSync(out + '/cent.json', JSON.stringify(cent)); fs.writeFileSync(out + '/attendus.json', JSON.stringify({ T, armures: attendus })); fs.writeFileSync(__dirname + '/roblox/Catalogue.luau', cat);
console.log(cent.armures.length, 'armures', cent.armures.reduce((s, a) => s + a.pieces.length, 0), 'pièces');
for (const n of [0, 1, 2, 3, 4, 5]) console.log('couvre-chef dès', n, ':', cent.armures.filter(a => a.casque === n).map(a => a.modele.split('_')[2]).join(' '));
