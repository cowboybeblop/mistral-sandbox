// exporter.js — écrit un .rbxmx prêt pour Studio à partir d'une liste d'armures, plus un fichier d'attendus pour le test Lune.
//   node exporter.js armures.json
// armures.json : { "sortie": "Armures.rbxmx", "dossier": "Armures",
//                  "armures": [ { "nom": "Armure_Paladin", "fichier": "./paladin.js", "progression": "cinquiemes" } ] }
//   - chaque fichier exporte construire() -> { A } (une Armure de kit.js) ;
//   - "progression" est facultatif : "cinquiemes" découpe l'armure en niveaux 1 à 5 du corps vers l'extérieur
//     (progression.js) ; sans lui, les niveaux posés à la conception (style.niv, A.nivForce) sont gardés tels quels.
// Le .rbxmx contient : Folder <dossier> (un gabarit par armure : un Part par os R15, Pivots, pièces), ModuleScript
// ArmurePose, LocalScript ArmureAnimations. Dans Studio : clic droit > Insert from File, puis ranger le dossier et le
// module dans ReplicatedStorage et le LocalScript dans StarterPlayer.StarterPlayerScripts.
const fs = require('fs'), path = require('path');
const { OS, HRP_SOL } = require('./kit.js');
const { niveauxParCinquiemes } = require('./progression.js');
const { verifier } = require('./verifier.js');

const cfgPath = path.resolve(process.argv[2] || 'armures.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const base = path.dirname(cfgPath);
const sortie = path.resolve(base, cfg.sortie || 'Armures.rbxmx');
const dossier = cfg.dossier || 'Armures';

let ref = 0;
const R = () => 'RBX' + (++ref).toString(16).toUpperCase().padStart(8, '0');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f = x => (+x).toFixed(5).replace(/\.?0+$/, '') || '0';
const v3 = (n, v) => `<Vector3 name="${n}"><X>${f(v[0])}</X><Y>${f(v[1])}</Y><Z>${f(v[2])}</Z></Vector3>`;
const cf = (n, p, r) => `<CoordinateFrame name="${n}"><X>${f(p[0])}</X><Y>${f(p[1])}</Y><Z>${f(p[2])}</Z>` +
  ['R00', 'R01', 'R02', 'R10', 'R11', 'R12', 'R20', 'R21', 'R22'].map((k, i) => `<${k}>${f(r[i])}</${k}>`).join('') + `</CoordinateFrame>`;
const col = c => `<Color3uint8 name="Color3uint8">${((255 << 24) >>> 0) + (c[0] << 16) + (c[1] << 8) + c[2]}</Color3uint8>`;
const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];

function part(nom, cls, shape, size, pos, rot, couleur, mat, tr, enfants = '') {
  return `<Item class="${cls}" referent="${R()}"><Properties>
<string name="Name">${esc(nom)}</string>${v3('size', size)}${cf('CFrame', pos, rot)}${col(couleur)}
<token name="Material">${mat}</token><float name="Transparency">${f(tr || 0)}</float>
${cls === 'Part' ? `<token name="shape">${shape}</token>` : ''}
<bool name="Anchored">true</bool><bool name="CanCollide">false</bool><bool name="CanQuery">false</bool><bool name="CanTouch">false</bool>
<bool name="Massless">true</bool><bool name="CastShadow">${mat === 288 ? 'false' : 'true'}</bool>
<token name="TopSurface">0</token><token name="BottomSurface">0</token>
</Properties>${enfants}</Item>`;
}

// nombres attendus par le test Lune
function attendus(A) {
  const fx = A.pieces.map(p => p.fx || '');
  const nivs = [...new Set(A.pieces.map(p => p.niv))].sort((a, b) => a - b);
  const racines = new Set();
  A.pieces.forEach(p => {
    const j = (p.fx || '').match(/~j(\w+):/);
    if (j) { if ((A.pivots[p.os] || {})[j[1]]) racines.add(p.os + '|j' + j[1]); return; }
    const t = (p.fx || '').match(/~[roh][^~]*/g);
    if (!t) return;
    if (t.some(x => x[1] === 'h' || (A.pivots[p.os] || {})[x.slice(2).split(':')[0]])) racines.add(p.os + '|' + t.join(''));
  });
  return {
    niveaux: Object.fromEntries(nivs.map(n => [n, A.pieces.filter(p => p.niv <= n).length])),
    total: A.pieces.length,
    particules: fx.reduce((s, x) => s + (x.match(/~p/g) || []).length, 0),
    lumieres: fx.reduce((s, x) => s + (x.match(/~l/g) || []).length, 0),
    trainees: fx.reduce((s, x) => s + (x.match(/~w/g) || []).length, 0),
    animees: racines.size + fx.filter(x => /~[fcts]/.test(x)).length,
  };
}

function modele(def, ox) {
  const { A } = require(path.resolve(base, def.fichier)).construire();
  if (def.progression === 'cinquiemes') niveauxParCinquiemes(A);
  // relecture (verifier.js) : les erreurs sont affichées mais n'arrêtent pas l'export
  for (const l of verifier(A)) if (!l.startsWith('[info]')) console.log(`  ${def.nom} ${l}`);
  const parOs = {};
  for (const p of A.pieces) (parOs[p.os] = parOs[p.os] || []).push(p);
  let os = '';
  for (const [nom, o] of Object.entries(OS)) {
    const b = [o.pos[0] + ox, o.pos[1] + HRP_SOL, o.pos[2]];
    const enfants = (parOs[nom] || []).map(p => {
      const cls = p.forme === 'wedge' ? 'WedgePart' : 'Part';
      const shape = p.forme === 'ball' ? 0 : p.forme === 'cyl' ? 2 : 1;
      // Fabric (1312) rend très sombre et granuleux dans Studio : exporté en SmoothPlastic (272)
      return part(`${p.nom}|${p.niv}${p.role}${p.fx || ''}`, cls, shape, p.taille, [p.p[0] + b[0], p.p[1] + b[1], p.p[2] + b[2]], p.r, p.col, p.mat === 1312 ? 272 : p.mat, p.tr);
    }).join('\n');
    const pv = A.pivots && A.pivots[nom];
    const pivots = pv ? `<Item class="Folder" referent="${R()}"><Properties><string name="Name">Pivots</string></Properties>` +
      Object.entries(pv).map(([g, P]) => `<Item class="CFrameValue" referent="${R()}"><Properties><string name="Name">${g}</string>${cf('Value', [P.p[0] + b[0], P.p[1] + b[1], P.p[2] + b[2]], P.r)}</Properties></Item>`).join('') + `</Item>` : '';
    os += part(nom, 'Part', 1, o.taille, b, ID, [163, 162, 165], 256, 1, pivots + enfants);
  }
  return { xml: `<Item class="Model" referent="${R()}"><Properties><string name="Name">${esc(def.nom)}</string></Properties>${os}</Item>`, att: attendus(A), n: A.pieces.length };
}

let modeles = '';
const att = {};
cfg.armures.forEach((def, k) => {
  const m = modele(def, k * 40);
  modeles += m.xml;
  att[def.nom] = m.att;
  console.log(`${def.nom.padEnd(28)} ${m.n} pièces · niveaux ${JSON.stringify(m.att.niveaux)}`);
});
const module_ = fs.readFileSync(path.join(__dirname, 'ArmurePose.luau'), 'utf8');
const xml = `<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">
<Item class="Folder" referent="${R()}"><Properties><string name="Name">${esc(dossier)}</string></Properties>${modeles}</Item>
<Item class="ModuleScript" referent="${R()}"><Properties><string name="Name">ArmurePose</string><ProtectedString name="Source"><![CDATA[${module_}]]></ProtectedString></Properties></Item>
<Item class="LocalScript" referent="${R()}"><Properties><string name="Name">ArmureAnimations</string><ProtectedString name="Source"><![CDATA[-- À ranger dans StarterPlayer.StarterPlayerScripts : joue les mouvements des armures (voir ArmurePose).
local ReplicatedStorage = game:GetService("ReplicatedStorage")
require(ReplicatedStorage:WaitForChild("ArmurePose")).demarrerAnimations()
]]></ProtectedString></Properties></Item>
</roblox>`;
fs.writeFileSync(sortie, xml);
fs.writeFileSync(sortie.replace(/\.rbxmx$/, '') + '.attendus.json', JSON.stringify(att));
console.log('ok', sortie, (fs.statSync(sortie).size / 1e6).toFixed(2) + ' Mo');
