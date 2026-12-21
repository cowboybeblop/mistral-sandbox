// verifier.js — relecture automatique d'une armure avant l'export : les erreurs qui ont réellement coûté des tours
// d'itération (mouvement qui ne bouge pas, forme que Roblox déforme, éblouissement, budget dépassé…).
//   node verifier.js <armure.js>          (exporter.js l'appelle aussi pour chaque armure)
// Chaque ligne : [ERREUR] (à corriger : le jeu ne fera pas ce que l'aperçu montre) ou [attention] (à juger).
const path = require('path');
const { OS, HRP_SOL, M } = require('./kit.js');

function verifier(A) {
  const msg = [];
  const err = s => msg.push('[ERREUR] ' + s), att = s => msg.push('[attention] ' + s);
  const P = A.pieces, fx = P.map(p => p.fx || '');
  const compte = re => fx.filter(x => re.test(x)).length;
  const exemples = l => [...new Set(l)].slice(0, 4).join(', ') + (new Set(l).size > 4 ? '…' : '');

  // budget
  if (P.length > 3000) att(`${P.length} pièces : au-delà de ~3 000, vingt joueurs équipés deviennent lourds ; simplifier (moins de rangs, FINESSE plus bas)`);
  const nbP = fx.reduce((s, x) => s + (x.match(/~p/g) || []).length, 0), nbL = fx.reduce((s, x) => s + (x.match(/~l/g) || []).length, 0), nbW = compte(/~w/);
  if (nbP > 10) att(`${nbP} émetteurs de particules (viser < 10) : un ~p posé sur un motif répété ou sur un objet de plusieurs pièces se multiplie`);
  if (nbL > 2) att(`${nbL} lumières (viser 1 à 2) : chaque PointLight coûte, et plusieurs se brûlent l'une l'autre`);
  if (nbW > 12) att(`${nbW} traînées : poser ~w sur une seule pièce au bout de chaque élément, pas sur tout l'objet`);
  const parPiece = compte(/~[cts]/);
  if (parPiece > 200) att(`${parPiece} pièces avec ~c/~t/~s : ces effets coûtent une mise à jour par pièce et par image ; préférer un mouvement de groupe`);

  // mouvements : pivot ou parent introuvable = la pièce ne bougera pas dans le jeu
  const sansPivot = [], sansParent = [];
  P.forEach(p => {
    const f = p.fx || '', pv = (A.pivots || {})[p.os] || {};
    for (const m of f.matchAll(/~([ro])(\w+):/g)) if (!pv[m[2]]) sansPivot.push(`${p.nom} (${p.os}, ~${m[1]}${m[2]})`);
    const j = f.match(/~j(\w+):([\w-]+):/);
    if (j) {
      if (!pv[j[1]]) sansPivot.push(`${p.nom} (${p.os}, ~j${j[1]})`);
      if (j[2] !== '-' && !pv[j[2]]) sansParent.push(`${p.nom} (${p.os}, parent ${j[2]})`);
    }
  });
  if (sansPivot.length) err(`${sansPivot.length} pièce(s) animée(s) sans pivot sur leur os, elles resteront immobiles : ${exemples(sansPivot)} — déclarer A.pivot/A.articulation sur le même os`);
  if (sansParent.length) err(`${sansParent.length} articulation(s) dont le parent n'existe pas sur l'os : ${exemples(sansParent)}`);

  // ~f a une phase propre à chaque pièce : un objet de plusieurs pièces se disloque
  const flottes = {};
  P.forEach(p => { const m = (p.fx || '').match(/~f[\d.]+/); if (m) { const k = p.os + '|' + p.nom + m[0]; flottes[k] = (flottes[k] || 0) + 1; } });
  const disloques = Object.entries(flottes).filter(([, n]) => n > 1).map(([k]) => k.split('|')[1].replace(/~f.*/, ''));
  if (disloques.length) att(`~f sur des objets de plusieurs pièces (${exemples(disloques)}) : chaque pièce flottera avec sa propre phase et l'objet se disloquera ; utiliser ~h (houle de groupe)`);

  // formes que Roblox ne rend pas comme on les a décrites
  const boules = P.filter(p => p.forme === 'ball' && Math.max(...p.taille) - Math.min(...p.taille) > 0.02).map(p => p.nom);
  if (boules.length) att(`${boules.length} boule(s) non uniforme(s) (${exemples(boules)}) : Roblox en fait une sphère de la plus petite dimension ; pour un ovale, empiler ou utiliser un bloc arrondi`);
  const cyl = P.filter(p => p.forme === 'cyl' && Math.abs(p.taille[1] - p.taille[2]) > 0.02).map(p => p.nom);
  if (cyl.length) att(`${cyl.length} cylindre(s) à section non ronde (${exemples(cyl)}) : l'axe est X, la section prend le plus petit de Y et Z`);

  // matières qui trompent dans Studio
  const neon = P.filter(p => p.mat === M.Neon && Math.max(...p.col) > 40 && [...p.taille].sort((a, b) => b - a)[1] >= 3 && (p.tr || 0) < 0.5).map(p => p.nom);
  // (le Neon noir est voulu : il donne un noir absolu, sans éblouir)
  if (neon.length) att(`grande(s) surface(s) Neon (${exemples(neon)}) : aplat éblouissant dans Studio ; préférer un anneau, des bords ou un liseré`);
  const sol = [];
  P.forEach(p => {
    const y = p.p[1] + OS[p.os].pos[1] + HRP_SOL, t = [...p.taille].sort((a, b) => b - a);
    if ((p.mat === M.Glass || p.mat === M.Smooth) && y < 0.6 && t[0] * t[1] > 9 && (p.tr || 0) < 0.9) sol.push(p.nom);
  });
  if (sol.length) att(`grande(s) plaque(s) Glass ou lisse au sol (${exemples(sol)}) : reflet blanc dans Studio ; utiliser Slate`);
  const ff = P.filter(p => p.mat === M.ForceField).length;
  if (ff) att(`${ff} pièce(s) ForceField : plus transparentes et animées dans Studio que dans l'aperçu ; à vérifier sur place`);
  const fab = P.filter(p => p.mat === M.Fabric).length;
  if (fab) msg.push(`[info] ${fab} pièce(s) Fabric exportée(s) en SmoothPlastic (Fabric rend sombre et granuleux dans Studio)`);

  // au repos : rien sous le sol
  let bas = Infinity, nomBas = '';
  P.forEach(p => {
    const y = p.p[1] + OS[p.os].pos[1] + HRP_SOL, r = p.r, t = p.taille;
    const b = y - (Math.abs(r[3]) * t[0] + Math.abs(r[4]) * t[1] + Math.abs(r[5]) * t[2]) / 2;
    if (b < bas) { bas = b; nomBas = p.nom; }
  });
  if (bas < -0.1) att(`au repos, « ${nomBas} » descend à ${bas.toFixed(2)} stud sous le sol ; remonter ou raccourcir (les pièces animées : controler.js)`);
  return msg;
}

module.exports = { verifier };

if (require.main === module) {
  const { A } = require(path.resolve(process.argv[2])).construire();
  const m = verifier(A);
  console.log(`${A.nom} : ${A.pieces.length} pièces`);
  console.log(m.length ? m.join('\n') : 'rien à signaler');
  process.exit(m.some(x => x.startsWith('[ERREUR]')) ? 1 : 0);
}
