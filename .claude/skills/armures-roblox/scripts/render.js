// Rendu hors Studio d'une liste de pièces Roblox (Part / WedgePart / SpecialMesh) avec Three.js dans Chromium.
// node render.js scene.json sortie.png [largeur] [hauteur]
// scene.json : { parts:[{shape,size,cf:[[x,y,z],[r00..r22]],col:[r,g,b],mat,tr,refl}], vues:[{az,el,dist,cible:[x,y,z],titre}], fond }
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const [, , scenePath, outPath, W = '1800', H = '1000'] = process.argv;
const THREE_DIR = path.join(__dirname, 'node_modules/three');

const page = `<!doctype html><html><body style="margin:0;background:#000">
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const S = await (await fetch('/scene.json')).json();
const W = ${W}, H = ${H};
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(W, H); r.setPixelRatio(1);
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = S.exposition ?? 1.0;
document.body.appendChild(r.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(S.fond ?? '#17161c');
const pm = new THREE.PMREMGenerator(r);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x2a2018, 0.55));
const sun = new THREE.DirectionalLight(0xfff1dd, S.soleil ?? 2.2); sun.position.set(-6 * (S.ombre ?? 8) / 8, 12 * (S.ombre ?? 8) / 8, -9 * (S.ombre ?? 8) / 8); sun.castShadow = true;
const OMB = S.ombre ?? 8; sun.shadow.mapSize.set(4096, 4096); sun.shadow.camera.left = sun.shadow.camera.bottom = -OMB; sun.shadow.camera.right = sun.shadow.camera.top = OMB; sun.shadow.camera.far = 80;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(sun);
const rim = new THREE.DirectionalLight(0x9fb4ff, 0.55); rim.position.set(7, 6, 10); scene.add(rim);

// --- géométries Roblox (unitaires, mises à l'échelle par la taille) ---
function wedgeGeo() { // WedgePart : face pleine en bas et à l'arrière (+Z), pente de l'avant-bas vers l'arrière-haut
  const v = [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[-.5,.5,.5],[.5,.5,.5]];
  const f = [[0,2,1],[0,3,2],[3,4,5],[3,5,2],[0,1,5],[0,5,4],[0,4,3],[1,2,5]];
  return poly(v, f);
}
function cornerGeo() { // CornerWedgePart : sommet au-dessus du coin (+X, -Z)
  const v = [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[.5,.5,-.5]];
  const f = [[0,2,1],[0,3,2],[0,1,4],[1,2,4],[2,3,4],[3,0,4]];
  return poly(v, f);
}
function poly(v, f) {
  const pos = [];
  for (const t of f) for (const i of t) pos.push(...v[i]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals(); return g;
}
const G = {
  block: new THREE.BoxGeometry(1, 1, 1),
  ball: new THREE.SphereGeometry(0.5, 40, 24),
  cylX: new THREE.CylinderGeometry(0.5, 0.5, 1, 40).rotateZ(Math.PI / 2), // Part Cylinder : axe X
  cylY: new THREE.CylinderGeometry(0.5, 0.5, 1, 40), // SpecialMesh Cylinder : axe Y
  wedge: wedgeGeo(), corner: cornerGeo(),
};
// Matériaux Roblox -> PBR
const MAT = {
  256: { rough: .55, metal: 0 }, 272: { rough: .38, metal: 0 }, 288: { neon: true }, 512: { rough: .8, metal: 0 },
  784: { rough: .3, metal: 0 }, 800: { rough: .9, metal: 0 }, 816: { rough: .95, metal: 0 }, 832: { rough: .85, metal: 0 },
  1040: { rough: .7, metal: .6 }, 1056: { rough: .4, metal: .8 }, 1072: { rough: .3, metal: .6 }, 1088: { rough: .45, metal: .55 },
  1312: { rough: .95, metal: 0 }, 1536: { rough: .1, metal: 0 }, 1568: { rough: .05, metal: 0, glass: true },
  1584: { neon: true }, 2048: { rough: .3, metal: 0 }, // Glass, ForceField, SmoothPlastic variant
};
const cache = {};
function mat(p) {
  const k = p.col.join(',') + '|' + p.mat + '|' + (p.tr || 0) + '|' + (p.refl || 0);
  if (cache[k]) return cache[k];
  const d = MAT[p.mat] || MAT[256];
  const c = new THREE.Color().setRGB(p.col[0] / 255, p.col[1] / 255, p.col[2] / 255, THREE.SRGBColorSpace);
  let m;
  if (p.mat === 1584) m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: .2, transparent: true, opacity: 0.55, depthWrite: false });
  else if (d.neon) m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5, roughness: .4 });
  else m = new THREE.MeshStandardMaterial({ color: c, roughness: d.rough, metalness: Math.max(d.metal, p.refl || 0) });
  if (d.glass) { m.transparent = true; m.opacity = 0.45; }
  if (p.tr) { m.transparent = true; m.opacity = 1 - p.tr; m.depthWrite = p.tr < .5; }
  return cache[k] = m;
}
const root = new THREE.Group(); scene.add(root);
for (const p of S.parts) {
  if (p.tr >= 0.999) continue;
  let g = G.block, sc = p.size.slice(), off = [0, 0, 0];
  if (p.shape === 'ball') { g = G.ball; const m = Math.min(...sc); sc = [m, m, m]; }
  else if (p.shape === 'cyl') { g = G.cylX; const m = Math.min(sc[1], sc[2]); sc = [sc[0], m, m]; }
  else if (p.shape === 'wedge') g = G.wedge;
  else if (p.shape === 'corner') g = G.corner;
  if (p.mesh) {
    const t = p.mesh.type, s = p.mesh.scale || [1, 1, 1];
    off = p.mesh.offset || off;
    if (t === 3) { g = G.ball; sc = [sc[0] * s[0], sc[1] * s[1], sc[2] * s[2]]; }
    else if (t === 4) { g = G.cylY; sc = [sc[0] * s[0], sc[1] * s[1], sc[2] * s[2]]; }
    else if (t === 2) { g = G.wedge; sc = [sc[0] * s[0], sc[1] * s[1], sc[2] * s[2]]; }
    else if (t === 6) { g = G.block; sc = [sc[0] * s[0], sc[1] * s[1], sc[2] * s[2]]; }
    else if (t === 0) { g = G.ball; sc = [sc[0] * s[0] * 0.75, sc[1] * s[1], sc[2] * s[2] * 0.75]; }
    else if (t === 5) continue; // FileMesh : non rendu
  }
  const mesh = new THREE.Mesh(g, mat(p));
  const [pos, R] = p.cf;
  const M = new THREE.Matrix4().set(R[0], R[1], R[2], pos[0], R[3], R[4], R[5], pos[1], R[6], R[7], R[8], pos[2], 0, 0, 0, 1);
  const L = new THREE.Matrix4().compose(new THREE.Vector3(...off), new THREE.Quaternion(), new THREE.Vector3(...sc.map(x => Math.max(x, 0.001))));
  mesh.matrixAutoUpdate = false; mesh.matrix.copy(M.multiply(L));
  mesh.castShadow = mesh.receiveShadow = true;
  root.add(mesh);
}
// lumières ponctuelles (pièces ~l)
for (const L of S.lumieres || []) {
  const pl = new THREE.PointLight(new THREE.Color(L.col[0] / 255, L.col[1] / 255, L.col[2] / 255), L.i ?? 6, L.portee ?? 8, 2);
  pl.position.set(...L.pos); scene.add(pl);
}
// sol
if (S.sol !== false) {
  const sol = new THREE.Mesh(new THREE.CircleGeometry(S.solR ?? 14, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2a2833, roughness: .9 }));
  sol.position.y = S.solY ?? 0; sol.receiveShadow = true; scene.add(sol);
}
// rendu des vues en grille
const vues = S.vues;
const cols = S.colonnes || vues.length, rows = Math.ceil(vues.length / cols);
const vw = Math.floor(W / cols), vh = Math.floor(H / rows);
r.setSize(vw, vh);
const cam = new THREE.PerspectiveCamera(S.fov || 30, vw / vh, 0.05, 200);
const rt = new THREE.WebGLRenderTarget(vw, vh, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(r, rt); composer.setSize(vw, vh);
composer.addPass(new RenderPass(scene, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(vw, vh), S.bloom ?? 0.55, 0.4, S.seuil ?? 1.6));
composer.addPass(new OutputPass());
const out = document.createElement('canvas'); out.width = W; out.height = H;
const ctx = out.getContext('2d');
vues.forEach((v, i) => {
  const t = new THREE.Vector3(...v.cible);
  const az = v.az * Math.PI / 180, el = v.el * Math.PI / 180;
  cam.position.set(t.x + v.dist * Math.cos(el) * Math.sin(az), t.y + v.dist * Math.sin(el), t.z - v.dist * Math.cos(el) * Math.cos(az));
  cam.fov = v.fov || S.fov || 30; cam.updateProjectionMatrix();
  cam.lookAt(t);
  composer.render();
  ctx.drawImage(r.domElement, 0, 0, vw, vh, (i % cols) * vw, Math.floor(i / cols) * vh, vw, vh);
  if (v.titre) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '600 22px sans-serif'; ctx.fillText(v.titre, (i % cols) * vw + 16, Math.floor(i / cols) * vh + 32); }
});
if (S.titre) { ctx.fillStyle = '#fff'; ctx.font = '700 30px sans-serif'; ctx.fillText(S.titre, 16, H - 20); }
window.PNG = out.toDataURL('image/png');
</script></body></html>`;

const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/') { s.setHeader('content-type', 'text/html'); return s.end(page); }
  if (u === '/scene.json') { s.setHeader('content-type', 'application/json'); return s.end(fs.readFileSync(scenePath)); }
  if (u.startsWith('/three/')) {
    const f = path.join(THREE_DIR, u.slice(7));
    if (!f.startsWith(THREE_DIR) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
    s.setHeader('content-type', 'text/javascript'); return s.end(fs.readFileSync(f));
  }
  s.statusCode = 404; s.end();
}).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: +W, height: +H } });
  pg.on('console', m => console.log('[page]', m.text()));
  pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  await pg.waitForFunction(() => window.PNG, null, { timeout: 240000 });
  const data = await pg.evaluate(() => window.PNG);
  fs.writeFileSync(outPath, Buffer.from(data.split(',')[1], 'base64'));
  await b.close(); srv.close();
  console.log('ok', outPath);
});
