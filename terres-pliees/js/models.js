// Terres Pliées — chargement des modèles Blender et icônes d'inventaire.
import { T } from './engine.js';
import { plis } from './plis.js';
import { GLTFLoader, cloneSkinned } from '../lib/three.bundle.js';
const TP = globalThis.TP;

export class Models {
  constructor(engine) { this.e = engine; this.m = new Map(); this.items = new Map(); this.icons = new Map(); }
  async load(onStep) {
    const names = [...Object.keys(TP.mobs).filter(k => !TP.mobs[k].model), 'giant_crane', 'items'], L = new GLTFLoader(); let n = 0;
    // paquet unique quand il existe (page publiée), sinon un fichier par modèle
    let pack = null; try { const r = await fetch(new URL('../models/pack.json', import.meta.url)); if (r.ok) pack = await r.json(); } catch (e) { /* pas de paquet */ }
    const bytes = async (k) => { if (pack && pack[k]) { const s = atob(pack[k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; } return (await fetch(new URL('../models/' + k + '.glb', import.meta.url))).arrayBuffer(); };
    await Promise.all(names.map(async (k) => {
      try { const buf = await bytes(k); const g = await L.parseAsync(buf, ''); g.scene.traverse(o => { if (o.isMesh) { o.geometry = plis(o.geometry); o.material = this.e.mEnt; o.frustumCulled = false; } }); if (k === 'items') { for (const o of [...g.scene.children]) { o.position.set(0, 0, 0); this.items.set(o.name, o); } } else this.m.set(k, { scene: g.scene, clips: g.animations }); } catch (err) { console.warn('modèle absent', k, err.message); }
      onStep(++n / names.length);
    }));
  }
  spawn(k) {
    const m = this.m.get(k); const g = new T.Group(); if (!m) { const b = new T.Mesh(new T.IcosahedronGeometry(.5), this.e.mEnt); b.position.y = .5; g.add(b); return { g, play() { }, tick() { }, mesh: [b] }; }
    const s = cloneSkinned(m.scene); g.add(s); const mix = new T.AnimationMixer(s), acts = {}; for (const c of m.clips) acts[c.name] = mix.clipAction(c); let cur = null; const mesh = []; s.traverse(o => { if (o.isMesh) mesh.push(o); });
    const play = (n, o = {}) => { let a = acts[n]; if (!a) a = acts[o.or || 'walk'] || acts.idle; if (!a) return; if (o.once) { a.reset(); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = !!o.hold; a.timeScale = o.speed || 1; if (cur && cur !== a) cur.fadeOut(.1); a.fadeIn(.06).play(); cur = a; return; } if (cur === a) { a.timeScale = o.speed || 1; return; } a.reset(); a.setLoop(T.LoopRepeat, Infinity); a.timeScale = o.speed || 1; a.fadeIn(.18).play(); if (cur) cur.fadeOut(.18); cur = a; };
    return { g, play, tick: (dt) => mix.update(dt), mesh, acts, has: (n) => !!acts[n], dur: (n) => acts[n] ? acts[n].getClip().duration : .5 };
  }
  item(key) { // objet 3D pour la main, le sol et les icônes
    const it = TP.items[key]; if (!it) return null; let o;
    if (it.kind === 'block') { const g = this.e.blockMesh(it.block); if (!g) return null; const b = TP.blocks[it.block]; o = new T.Mesh(g, b.cutout || b.shape === 'door' ? this.e.mCut : this.e.mSolid); o.userData.block = true; o.frustumCulled = false; const u = this.e.U.uItemL.value; o.L = [1, 0]; o.onBeforeRender = () => { u.set(o.L[0], o.L[1], 1); o.material.uniformsNeedUpdate = true; }; o.onAfterRender = () => { u.set(1, 0, 0); o.material.uniformsNeedUpdate = true; }; }
    else { const s = this.items.get(key); if (!s) return null; o = s.clone(); }
    return o;
  }
  /* planche d'icônes : un seul rendu, découpé en images CSS */
  bakeIcons() {
    const e = this.e, r = e.r, keys = Object.keys(TP.items), S = 72, W = 16, HH = Math.ceil(keys.length / W), rt = new T.WebGLRenderTarget(W * S, HH * S, { depthBuffer: true, samples: 4 }); const U = e.U, sv = {}; const set = { uSunDir: new T.Vector3(.35, .8, .55).normalize(), uSunCol: new T.Vector3(1.0, .95, .85), uAmb: new T.Vector3(.72, .74, .8), uGnd: new T.Vector3(.45, .4, .4) }; for (const k in set) { sv[k] = U[k].value; U[k].value = set[k]; } const fog = U.uFogP.value.clone(); U.uFogP.value.set(1e5, 2e5, 0, 0); e.EU.uFogOn.value = 0; const sh = U.uShadowOn.value, sm = U.uShadow.value; U.uShadowOn.value = 0; U.uShadow.value = e.blank || (e.blank = e.blankShadow());
    const cr = U.uCrease.value, sp = U.uSeamP.value; U.uCrease.value = 0; U.uSeamP.value = 0;
    const cam = new T.OrthographicCamera(-.62, .62, .62, -.62, .1, 10), sc = new T.Scene(); r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear();
    keys.forEach((k, i) => { const o = this.item(k); if (!o) return; const g = new T.Group(); g.add(o); const it = TP.items[k], b = it.kind === 'block' ? TP.blocks[it.block] : null; let z = 1; if (b) { if (b.shape === 'cross' || b.shape === 'door' || b.shape === 'ladder') { o.rotation.set(0, b.shape === 'cross' ? Math.PI / 4 : b.shape === 'ladder' ? -Math.PI / 2 : -Math.PI / 2, 0); z = .95; } else { o.rotation.set(.52, -Math.PI / 4, 0, 'XYZ'); z = b.shape === 'torch' ? 1 : .7; } } else { const bx = new T.Box3().setFromObject(o), c = bx.getCenter(new T.Vector3()), s = bx.getSize(new T.Vector3()); o.position.sub(c); z = 1.02 / Math.max(s.x, s.y, .001); if (/^(pick|axe|shovel|sword|hoe|needle|stick|feather)/.test(k)) { g.rotation.z = -Math.PI / 4; z *= 1.18; } else g.rotation.set(.12, -.3, 0); } g.scale.setScalar(z); if (b) o.position.set(0, 0, 0); sc.add(g); cam.position.set(0, 0, 5); cam.updateMatrixWorld(); e.EU.uL.value.set(1, 0); const x = (i % W) * S, y = (i / W | 0) * S; rt.viewport.set(x + 3, y + 3, S - 6, S - 6); rt.scissor.set(x, y, S, S); rt.scissorTest = true; r.setRenderTarget(rt); r.render(sc, cam); sc.remove(g); });
    const px = new Uint8Array(W * S * HH * S * 4); r.readRenderTargetPixels(rt, 0, 0, W * S, HH * S, px); r.setRenderTarget(null); r.setClearColor(0, 1); rt.dispose(); for (const k in sv) U[k].value = sv[k]; U.uFogP.value.copy(fog); e.EU.uFogOn.value = 1; U.uShadowOn.value = sh; U.uShadow.value = sm; U.uCrease.value = cr; U.uSeamP.value = sp;
    const cv = document.createElement('canvas'); cv.width = W * S; cv.height = HH * S; const cx = cv.getContext('2d'), im = cx.createImageData(W * S, HH * S); for (let y = 0; y < HH * S; y++) im.data.set(px.subarray((HH * S - 1 - y) * W * S * 4, (HH * S - y) * W * S * 4), y * W * S * 4); cx.putImageData(im, 0, 0);
    this.iconURL = cv.toDataURL('image/png'); this.iconGrid = [W, HH]; keys.forEach((k, i) => this.icons.set(k, [i % W, HH - 1 - (i / W | 0)])); this.iconCanvas = cv; this.iconS = S;
  }
  css(key) { const p = this.icons.get(key); if (!p) return ''; const [W, H] = this.iconGrid; return `background-size:${W * 100}% ${H * 100}%;background-position:${p[0] / (W - 1) * 100}% ${H > 1 ? p[1] / (H - 1) * 100 : 0}%`; }
}
