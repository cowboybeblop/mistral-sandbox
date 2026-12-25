// Terres Pliées — rendu : terrain, ciel découpé, eau à facettes, ombres, pliage animé.
import * as T from '../lib/three.bundle.js';
import { noiseData } from './textures.js';
import { Post } from './post.js';
import { plis } from './plis.js';
import { GRADE, COMMON, FOLD, TERRAIN_V, TERRAIN_F, WATER_V, WATER_F, ENT_V, ENT_F, FAR_V, FAR_F, SKY_V, SKY_F, NUAGE_V, NUAGE_F } from './papier.js';
const TP = globalThis.TP;

export class Engine {
  constructor(canvas, opts = {}) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: !!opts.aa, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: !!opts.keep });
    r.autoClear = false; r.setClearColor(0x000000, 1); r.outputColorSpace = T.LinearSRGBColorSpace; r.info.autoReset = false;
    this.cam = new T.PerspectiveCamera(74, 1, .06, 900); this.cam.rotation.order = 'YXZ';
    this.scFar = new T.Scene(); this.scSolid = new T.Scene(); this.scCut = new T.Scene(); this.scWater = new T.Scene(); this.scEnt = new T.Scene(); this.scSky = new T.Scene(); this.scFx = new T.Scene(); this.scHand = new T.Scene();
    for (const s of [this.scSolid, this.scCut, this.scWater]) s.matrixWorldAutoUpdate = true;
    this.handCam = new T.PerspectiveCamera(58, 1, .01, 10);
    const lin = (a) => new T.Vector3(...a.map(v => Math.pow(v, 2.2)));
    this.lin = lin;
    const U = this.U = {
      uSunDir: { value: new T.Vector3(.4, .8, .3) }, uSunCol: { value: new T.Vector3(1, 1, 1) }, uAmb: { value: new T.Vector3() }, uGnd: { value: new T.Vector3() }, uHor: { value: new T.Vector3() }, uZen: { value: new T.Vector3() }, uGlow: { value: new T.Vector3() }, uMin: { value: new T.Vector3(.02, .02, .03) },
      uFogP: { value: new T.Vector4(60, 110, 0, 0) }, uCam: { value: new T.Vector3() }, uTime: { value: 0 }, uTime2: { value: 0 }, uWind: { value: 1 }, uFold: { value: new T.Vector4() }, uFoldT: { value: 0 },
      uShadow: { value: null }, uShadowM: { value: new T.Matrix4() }, uShadowOn: { value: 0 }, uCrease: { value: 0 }, uBand: { value: new T.Vector4() }, uSeamX: { value: [new T.Vector4(1e6, 1e6, 1e6, 1e6), new T.Vector4(1e6, 1e6, 1e6, 1e6)] }, uSeamZ: { value: [new T.Vector4(1e6, 1e6, 1e6, 1e6), new T.Vector4(1e6, 1e6, 1e6, 1e6)] }, uSeamP: { value: .55 },
      uTex: { value: null }, uWater: { value: lin([.24, .62, .68]) }, uNight: { value: 0 }, uDim: { value: 0 }, uMount: { value: 1 }, uMoonDir: { value: new T.Vector3(0, 1, 0) }, uDisc: { value: new T.Vector3(0, 1, 0) }, uItemL: { value: new T.Vector3(1, 0, 0) }, uTorch: { value: 0 }, uHalo: { value: new T.Vector4(0, 0, 0, 0) }, uMask: { value: null }, uMat: { value: null }, uNoise: { value: null }, uPost: { value: 0 }, uSous: { value: 0 }, uMist: { value: 0 }, uWet: { value: 0 }, uCloudS: { value: 0 }, uAur: { value: 0 }, uScene: { value: null }, uDepth: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uVP: { value: new T.Matrix4() },
    };
    // textures
    const { size: TEX, col: px, mat } = opts.tex; this.avg = TP.texList.map((_, k) => { let r = 0, g = 0, b = 0, n = 0; for (let i = k * TEX * TEX * 4; i < (k + 1) * TEX * TEX * 4; i += 4) if (px[i + 3] > 90) { r += px[i]; g += px[i + 1]; b += px[i + 2]; n++; } n = n || 1; return [r / n, g / n, b / n].map(v => Math.pow(v / 255, 2.2)); });
    const arr = (d, cs) => { const t = new T.DataArrayTexture(d, TEX, TEX, TP.texList.length); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.colorSpace = cs; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(opts.aa ? 8 : 4, r.capabilities.getMaxAnisotropy()); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.needsUpdate = true; return t; };
    this.tex = U.uTex.value = arr(px, T.SRGBColorSpace); this.mat = U.uMat.value = arr(mat, T.NoColorSpace);
    const ns = new T.DataTexture(noiseData(TP.rng(77)), 128, 128, T.RGBAFormat, T.UnsignedByteType); ns.wrapS = ns.wrapT = T.RepeatWrapping; ns.magFilter = T.LinearFilter; ns.minFilter = T.LinearMipmapLinearFilter; ns.generateMipmaps = true; ns.needsUpdate = true; U.uNoise.value = ns;
    this.warm = new Uint8Array(0); const mk = (v, f, o = {}) => new T.ShaderMaterial(Object.assign({ glslVersion: T.GLSL3, vertexShader: v, fragmentShader: f, uniforms: U }, o));
    this.mSolid = mk(TERRAIN_V, TERRAIN_F); this.mSolidF = mk(TERRAIN_V, TERRAIN_F, { defines: { FOLDING: 1 } }); /* « discard » seulement pendant un pli : le tri de profondeur du téléphone reste actif */ this.mCut = mk(TERRAIN_V, TERRAIN_F, { defines: { CUT: 1 }, side: T.DoubleSide }); this.mWater = mk(WATER_V, WATER_F, { transparent: true, side: T.DoubleSide, depthWrite: true });
    this.EU = Object.assign({}, U, { uL: { value: new T.Vector2(1, 0) }, uTint: { value: new T.Vector3(1, 1, 1) }, uFlash: { value: new T.Vector4(0, 0, 0, 1) }, uAlpha: { value: 1 }, uFogOn: { value: 1 }, uLum: { value: new T.Vector3(1, .592, .288) } });
    this.mEnt = mk(ENT_V, ENT_F, { uniforms: this.EU, vertexColors: true, side: T.DoubleSide });
    this.mask = new T.DataTexture(new Uint8Array(4096), 64, 64, T.RedFormat, T.UnsignedByteType); this.mask.magFilter = this.mask.minFilter = T.NearestFilter; this.mask.unpackAlignment = 1; this.mask.needsUpdate = true; U.uMask.value = this.mask; this.mNew = new Uint8Array(4096); this.mFar = mk(FAR_V, FAR_F, { side: T.DoubleSide });
    this.mSky = mk(SKY_V, SKY_F, { side: T.DoubleSide, depthWrite: false, depthFunc: T.LessEqualDepth });
    { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.sky = new T.Mesh(g, this.mSky); } this.sky.frustumCulled = false; this.scSky.add(this.sky);
    // ombres
    const D_V = `in vec4 aPos,aDat,aCol; ${FOLD} uniform vec4 uHalo; void main(){ vec3 w=(modelMatrix*vec4(aPos.xyz/128.,1.)).xyz; if(aCol.a>239.5&&aCol.a<247.5){ float a=aCol.a-240., b=a-step(3.5,a)*4., ph=mod(b,2.), lit=step(1.5,b); if(a>3.5||abs(ph-lit)>.5) w.y=-900.; } w=foldPos(w); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
    this.mDepth = mk(D_V, `precision highp float; out vec4 o; void main(){ o=vec4(1.); }`, { side: T.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
    this.mDepthE = mk(ENT_V, `precision highp float; out vec4 o; void main(){ o=vec4(1.); }`, { uniforms: this.EU, vertexColors: true, side: T.DoubleSide, colorWrite: false });
    const SM = 2048; this.shRT = new T.WebGLRenderTarget(SM, SM, { depthBuffer: true, generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    const dt = this.shRT.depthTexture = new T.DepthTexture(SM, SM, T.UnsignedIntType); dt.compareFunction = T.LessEqualCompare; dt.minFilter = dt.magFilter = T.LinearFilter; U.uShadow.value = dt; this.shCam = new T.OrthographicCamera(-52, 52, 52, -52, 1, 260); this.shFrame = 0;
    // index commun à tous les quads
    this.maxQ = 60000; this.index = this.quadIndex(this.maxQ);
    this.chunks = new Map(); this.quality = { shadow: true, radius: 7, scale: 1 }; this.caveView = false; this.caveR = 0;
    this.aa = !!opts.aa; this.gradeSrc = GRADE; this.post = new Post(this); this.initClouds(); this.initParticles(); this.initAmbient(); this.initMarks(); this.initPlis(); this.setFx({ relief: true }); this.resize();
  }
  /* effets selon la qualité : relief, brillance, post-traitement, reflets du paysage */
  setFx(q) {
    const post = !!q.post && this.post.ok, key = [q.relief, post, q.ssr].join(); this.postOn = post; if (this.fxK === key) return; this.fxK = key; if (!post) this.post.free();
    const d = (m, o) => { const D = Object.assign({}, m === this.mCut ? { CUT: 1 } : {}); for (const k in o) if (o[k]) D[k] = o[k]; m.defines = D; m.needsUpdate = true; }; const a2c = this.aa || post; this.mCut.alphaToCoverage = a2c;
    d(this.mSolid, { RELIEF: q.relief ? 1 : 0 }); d(this.mSolidF, { RELIEF: q.relief ? 1 : 0, FOLDING: 1 }); { const s = new T.Scene(), g = new T.BufferGeometry(); for (const k of ['aPos', 'aDat', 'aLit', 'aCol', 'aLum']) g.setAttribute(k, new T.BufferAttribute(new Uint8Array(12), 4)); s.add(new T.Mesh(g, this.mSolidF)); this.r.compile(s, this.cam); } d(this.mCut, { RELIEF: q.relief ? 1 : 0, A2C: a2c ? 1 : 0 }); 
  }
  /* teinte de lampe ordinaire, pour les tronçons sans lumière de couleur */
  tiede(n) { const a = new Uint8Array(n * 4); new Uint32Array(a.buffer).fill(128 | 76 << 8 | 37 << 16); return a; }
  quadIndex(n) { const a = new Uint32Array(n * 6); for (let i = 0, v = 0; i < n * 6; i += 6, v += 4) { a[i] = v; a[i + 1] = v + 1; a[i + 2] = v + 2; a[i + 3] = v; a[i + 4] = v + 2; a[i + 5] = v + 3; } return new T.BufferAttribute(a, 1); }
  geo(m) {
    if (m.n / 4 > this.maxQ) { this.maxQ = Math.ceil(m.n / 4 * 1.3); this.index = this.quadIndex(this.maxQ); }
    const g = new T.BufferGeometry(); g.setIndex(this.index); g.setAttribute('aPos', new T.BufferAttribute(m.pos, 4)); g.setAttribute('aDat', new T.BufferAttribute(m.dat, 4)); g.setAttribute('aLit', new T.BufferAttribute(m.lit, 4)); g.setAttribute('aCol', new T.BufferAttribute(m.col, 4)); g.setAttribute('aLum', new T.BufferAttribute(m.lum || this.tiede(m.n), 4)); g.setDrawRange(0, m.n / 4 * 6); g.boundingSphere = new T.Sphere(new T.Vector3(8, 64, 8), 200); return g;
  }
  setChunk(key, m) { // remplace les maillages d'un tronçon
    let c = this.chunks.get(key); if (!c) this.chunks.set(key, c = { key, solid: null, cut: null, wat: null, x: 0, z: 0, pop: this.calme ? 0 : performance.now() });
    for (const [k, sc, mat] of [['solid', this.scSolid, this.mSolid], ['cut', this.scCut, this.mCut], ['wat', this.scWater, this.mWater]]) {
      if (c[k]) { sc.remove(c[k]); c[k].geometry.setIndex(null); c[k].geometry.dispose(); c[k] = null; }
      if (m[k]) { const me = c[k] = new T.Mesh(this.geo(m[k]), mat); me.frustumCulled = false; me.matrixAutoUpdate = false; me.userData = { deb: (m[k + '0'] || 0) / 4 * 6, all: m[k].n / 4 * 6 }; sc.add(me); }
    }
    return c;
  }
  placeChunk(c, dx, dz) { c.x = dx * 16; c.z = dz * 16; for (const k of ['solid', 'cut', 'wat']) if (c[k]) { c[k].matrix.makeTranslation(c.x, 0, c.z); c[k].matrixWorldNeedsUpdate = true; } }
  dropChunk(key) { const c = this.chunks.get(key); if (!c) return; for (const [k, sc] of [['solid', this.scSolid], ['cut', this.scCut], ['wat', this.scWater]]) if (c[k]) { sc.remove(c[k]); c[k].geometry.setIndex(null); c[k].geometry.dispose(); } this.chunks.delete(key); }
  clearChunks() { for (const k of [...this.chunks.keys()]) this.dropChunk(k); }

  resize() { const w = innerWidth, h = innerHeight, p = Math.min(devicePixelRatio || 1, 2) * this.quality.scale; this.r.setPixelRatio(p); this.r.setSize(w, h, false); this.cam.aspect = this.handCam.aspect = w / h; this.handCam.fov = w < h ? 2 * Math.atan(Math.tan(.506) / Math.max(.6, w / h)) * 57.2958 : 58; this.cam.updateProjectionMatrix(); this.handCam.updateProjectionMatrix(); if (this.post) this.post.size(); }

  /* nuages en papier plié */
  initClouds() {
    const g = new T.BufferGeometry(), rnd = TP.rng(9); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    this.mCloud = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: NUAGE_V, fragmentShader: NUAGE_F, uniforms: this.U, transparent: true, side: T.DoubleSide, depthWrite: false });
    const n = 26, M = this.clouds = new T.InstancedMesh(g, this.mCloud, n), m = new T.Matrix4(); for (let i = 0; i < n; i++) { const s = 15 + rnd() * 17; m.makeScale(s, s, s).setPosition(((i * .618) % 1) * 760, 142 + rnd() * 46, (i + rnd()) / n * 760); M.setMatrixAt(i, m); } M.frustumCulled = false; this.scSky.add(M); M.renderOrder = 2;
  }
  /* confettis : casse, fumée, éclats */
  initParticles() {
    const N = this.pN = 700, g = this.pG = new T.BufferGeometry(); this.pPos = new Float32Array(N * 3); this.pCol = new Float32Array(N * 4); this.pSz = new Float32Array(N * 2); this.pS = Array.from({ length: N }, () => ({ l: 0 })); this.pI = 0;
    g.setAttribute('position', new T.BufferAttribute(this.pPos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('aCol', new T.BufferAttribute(this.pCol, 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('aSz', new T.BufferAttribute(this.pSz, 2).setUsage(T.DynamicDrawUsage));
    const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: Object.assign({}, this.U, { uPx: this.uPx = { value: 800 } }), transparent: true, depthWrite: false, vertexShader: `in vec4 aCol; in vec2 aSz; out vec4 vC; out float vR; out vec3 vW; uniform float uPx; void main(){ vC=aCol; vR=aSz.y; vW=position; vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(64.,aSz.x*uPx/max(-p.z,.2)); if(aSz.x<=0.) gl_Position=vec4(2.); }`, fragmentShader: `precision highp float; in vec4 vC; in float vR; in vec3 vW; out vec4 o; ${COMMON} void main(){ vec2 p=gl_PointCoord-.5; float s=sin(vR),c=cos(vR); p=mat2(c,-s,s,c)*p; if(p.y<-.32||p.y>.34-abs(p.x)*1.5+.1) discard; float f=p.x>0.?1.1:.85; o=vec4(tone(fogit(vC.rgb*f,vW-uCam)),vC.a); }` });
    this.points = new T.Points(g, m); this.points.frustumCulled = false; this.scFx.add(this.points);
  }
  particle(x, y, z, vx, vy, vz, c, size, life, grav = 9, fade = 1, em = 0) { const s = this.pS[this.pI]; Object.assign(s, { x, y, z, vx, vy, vz, c, size, l: life, L: life, g: grav, r: Math.random() * 6.28, vr: (Math.random() - .5) * 12, fade, em }); this.pI = (this.pI + 1) % this.pN; }
  stepParticles(dt, light) {
    const { pS, pPos, pCol, pSz } = this; let any = false;
    for (let i = 0; i < pS.length; i++) { const p = pS[i]; if (p.l <= 0) { if (pSz[i * 2]) { pSz[i * 2] = 0; any = true; } continue; } any = true; p.l -= dt; p.vy -= p.g * dt; const d = Math.exp(-dt * 1.6); p.vx *= d; p.vz *= d; if (p.g < 6) p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt; pPos[i * 3] = p.x; pPos[i * 3 + 1] = p.y; pPos[i * 3 + 2] = p.z; const k = p.em ? 1.6 : light; pCol[i * 4] = p.c[0] * k; pCol[i * 4 + 1] = p.c[1] * k; pCol[i * 4 + 2] = p.c[2] * k; pCol[i * 4 + 3] = Math.min(1, p.l / p.L * 2.5); pSz[i * 2] = p.l > 0 ? p.size : 0; pSz[i * 2 + 1] = p.r; }
    this.stepPlis(dt); if (any) for (const k of ['position', 'aCol', 'aSz']) this.pG.attributes[k].needsUpdate = true;
  }
  /* pétales, neige, lucioles, pluie : tout est calculé dans le shader */
  initAmbient() {
    const N = 420, a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = Math.random(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aR', new T.BufferAttribute(a, 4));
    this.AU = { uKind: { value: 0 }, uAmt: { value: 0 }, uCol1: { value: new T.Vector3(1, 1, 1) }, uCol2: { value: new T.Vector3(1, 1, 1) }, uFall: { value: 1 }, uPx: this.uPx, uLt: { value: 1 }, uRoof: { value: 0 } };
    const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: Object.assign({}, this.U, this.AU), transparent: true, depthWrite: false, vertexShader: `in vec4 aR; out vec4 vC; out float vR; uniform vec3 uCam; uniform float uTime,uKind,uAmt,uFall,uPx,uLt,uRoof; uniform vec3 uCol1,uCol2; void main(){ vec3 L=vec3(34.,22.,34.); vec3 p=aR.xyz*L; float t=uTime; if(uKind<1.5){ p+=vec3(sin(t*.7+aR.w*30.)*1.6+t*1.3,-t*uFall*(1.+aR.w),cos(t*.6+aR.x*30.)*1.6+t*.5); } else if(uKind<2.5){ p+=vec3(sin(t*.4+aR.w*40.)*2.5,sin(t*.7+aR.x*40.)*1.2,cos(t*.35+aR.y*40.)*2.5); } else { p+=vec3(t*1.5,-t*22.,0.); } p=mod(p-uCam+L*.5,L)-L*.5+uCam; vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; float s=uKind>2.5?.34:uKind>1.5?.07:.1+.06*aR.w; gl_PointSize=min(40.,s*uPx/max(-q.z,.3)); vR=t*(1.+aR.x*2.)+aR.y*6.; float e=1.-smoothstep(12.,17.,length(p.xz-uCam.xz)); vC=vec4(mix(uCol1,uCol2,aR.w)*(uKind>1.5&&uKind<2.5?(1.+sin(t*3.+aR.x*50.))*1.6:uLt),e*uAmt*(uKind>2.5?.45:.95)); if(aR.w>uAmt+.02||p.y<uRoof) gl_Position=vec4(2.); }`, fragmentShader: `precision highp float; in vec4 vC; in float vR; out vec4 o; uniform float uKind; ${COMMON} void main(){ vec2 p=gl_PointCoord-.5; if(uKind>2.5){ if(abs(p.x)>.03) discard; o=vec4(tone(vC.rgb),vC.a); return; } if(uKind>1.5){ float d=length(p); if(d>.5) discard; o=vec4(tone(vC.rgb),vC.a*(1.-d*2.)); return; } float s=sin(vR),c=cos(vR); p=mat2(c,-s,s,c)*p; p.x*=1.+abs(sin(vR*.7))*2.; if(length(p*vec2(1.6,1.))>.42) discard; o=vec4(tone(vC.rgb*(p.x>0.?1.:.8)),vC.a); }` });
    this.ambient = new T.Points(g, m); this.ambient.frustumCulled = false; this.scFx.add(this.ambient);
  }
  /* cadre de visée, déchirure de casse, murs de pliage */
  initMarks() {
    const eg = new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)); this.sel = new T.LineSegments(eg, new T.LineBasicMaterial({ color: 0x1c1820, transparent: true, opacity: .55, depthWrite: false })); this.sel.visible = false; this.scFx.add(this.sel);
    this.CU = { uP: { value: 0 }, uPost: this.U.uPost };
    this.crack = new T.Mesh(new T.BoxGeometry(1.004, 1.004, 1.004), new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.CU, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: `out vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `precision highp float; in vec2 vU; out vec4 o; uniform float uP, uPost; vec2 h(vec2 p){ return fract(sin(vec2(dot(p,vec2(12.7,31.1)),dot(p,vec2(26.5,18.3))))*4375.85); } void main(){ vec2 u=(floor(vU*32.)+.5)/32.*4.; vec2 i=floor(u),f=fract(u); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 r=g+h(i+g)-f; float d=dot(r,r); if(d<a){b=a;a=d;}else if(d<b)b=d; } float e=sqrt(b)-sqrt(a); float d=length(vU-.5)*1.5; float k=smoothstep(.13*uP+.03,.0,e)*step(d,uP*1.25+.15); if(k<.1) discard; o=vec4(mix(vec3(.12,.10,.14),vec3(1.,.97,.9),step(.055,e)),.85*k); if(uPost>.5) o.rgb*=o.rgb; }` })); this.crack.visible = false; this.scFx.add(this.crack);
    const wall = () => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: this.U.uTime, uPost: this.U.uPost, uA: { value: 1 }, uC: { value: new T.Vector3(1, .62, .25) } }, vertexShader: `out vec2 vU; out vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: `precision highp float; in vec2 vU; in vec3 vW; out vec4 o; uniform float uTime,uA,uPost; uniform vec3 uC; void main(){ float c=vW.x+vW.z; float d=step(.5,fract(vW.y*.5-uTime*.6)); float g=smoothstep(.46,.5,abs(fract(c*.125)-.5))+smoothstep(.46,.5,abs(fract(vW.y*.125)-.5)); float a=(.035+.30*g+.10*d*step(.97,fract(c*.125)))*(1.-smoothstep(.25,1.,vU.y))*(1.-smoothstep(.2,.5,abs(vU.x-.5)))*smoothstep(1.,9.,length(vW-cameraPosition)); o=vec4(uC*1.1,a*uA); }` })); m.visible = false; m.frustumCulled = false; this.scFx.add(m); return m; };
    this.wallA = wall(); this.wallB = wall();
  }
  setWalls(on, ax, a, b, px, pz, y) { for (const [w, c] of [[this.wallA, a], [this.wallB, b]]) { w.visible = on; if (!on) continue; w.scale.set(160, 26, 1); w.rotation.y = ax === 'x' ? Math.PI / 2 : 0; w.position.set(ax === 'x' ? c : px, y + 8, ax === 'x' ? pz : c); } }

  /* rendu d'une image */
  /* livre animé : chaque tronçon se relève depuis sa charnière ; `deplie` fait jaillir le monde autour du joueur */
  deplie(x, z) { if (this.calme) return; const t = performance.now(); for (const c of this.chunks.values()) { const d = Math.hypot(c.x + 8 - x, c.z + 8 - z) - 22; c.pop = d > 0 ? t + 120 + d * 13 : 0; } }
  dresse(c, t, cam) {
    const k = Math.min(1, Math.max(0, (t - c.pop) / 820)), q = k - 1, e = k >= 1 ? 1 : 1 + 2.4 * q * q * q + 1.4 * q * q, a = (1 - e) * 1.55, s = Math.sin(a), h = 46; let dx = c.x + 8 - cam.x, dz = c.z + 8 - cam.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; c.k = k;
    for (const n of ['solid', 'cut', 'wat']) if (c[n]) { c[n].matrix.set(1, s * dx, 0, c.x - h * s * dx, 0, Math.cos(a), 0, h - h * Math.cos(a), 0, s * dz, 1, c.z - h * s * dz, 0, 0, 0, 1); c[n].matrixWorldNeedsUpdate = true; } if (k >= 1) { c.pop = 0; this.placeChunk(c, c.x / 16, c.z / 16); }
  }
  /* pose : un patron de cinq volets se referme sur le bloc ; casse : la feuille se roule en boule */
  initPlis() {
    this.calme = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; const F = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); return this.teinte(plis(g)); };
    const B = () => { const q = new T.IcosahedronGeometry(.5, 1), p = q.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { const k = [0, 1, 2].map(a => p.getComponent(i, a).toFixed(3)).join(); if (!m.has(k)) m.set(k, .62 + Math.random() * .55); const s = m.get(k); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); } q.computeVertexNormals(); return this.teinte(plis(q)); };
    const L = (g) => { const m = new T.Mesh(g, this.mEnt), E = this.EU; m.frustumCulled = false; m.onBeforeRender = () => { E.uL.value.copy(m.L); E.uFlash.value.set(0, 0, 0, 0); E.uAlpha.value = 1; this.mEnt.uniformsNeedUpdate = true; }; m.onAfterRender = () => { E.uFlash.value.set(0, 0, 0, 1); }; m.L = new T.Vector2(1, 0); return m; };
    this.jeuPlis = []; for (let i = 0; i < 5; i++) { const g = new T.Group(), v = []; for (let a = 0; a < 4; a++) { const h = new T.Group(); h.rotation.y = a * Math.PI / 2; const f = L(F()); f.position.z = .506; h.add(f); g.add(h); v.push(f); } const top = L(F()); top.position.y = 1.006; v[0].add(top); v.push(top); this.jeuPlis.push({ type: 'emballe', g, v, t: 9 }); }
    for (let i = 0; i < 6; i++) { const g = new T.Group(), b = L(B()); g.add(b); this.jeuPlis.push({ type: 'froisse', g, v: [b], t: 9 }); }
  }
  teinte(g) { g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g; }
  joue(type, x, y, z, c, l) { if (this.calme) return; let o = null; for (const p of this.jeuPlis) if (p.type === type && (!o || p.t > o.t)) o = p; if (!o.g.parent) this.scEnt.add(o.g); o.t = 0; o.g.position.set(x, y, z); o.g.rotation.set(0, type === 'froisse' ? Math.random() * 6 : 0, 0); o.g.scale.setScalar(1); o.v.forEach((m, k) => { m.L.set(l[0], l[1]); const a = m.geometry.attributes.color, f = .92 + .16 * ((k * 37 % 10) / 10); for (let i = 0; i < a.count; i++) a.setXYZ(i, c[0] * f, c[1] * f, c[2] * f); a.needsUpdate = true; }); this.stepPlis(0); }
  emballe(x, y, z, c, l) { this.joue('emballe', x, y, z, c, l); }
  froisse(x, y, z, c, l) { this.joue('froisse', x, y, z, c, l); }
  stepPlis(dt) {
    for (const o of this.jeuPlis) { if (!o.g.parent) continue; o.t += dt; const D = o.type === 'emballe' ? .27 : .42; if (o.t >= D) { this.scEnt.remove(o.g); o.t = 9; continue; } const k = o.t / D;
      if (o.type === 'emballe') { for (let a = 0; a < 4; a++) { const q = Math.min(1, Math.max(0, k * 1.5 - a * .09)); o.v[a].rotation.x = (1 - q * q * (3 - 2 * q)) * 1.5; } const q = Math.min(1, Math.max(0, k * 2 - .95)); o.v[4].rotation.x = -q * q * (3 - 2 * q) * 1.5708; }
      else { const s = .95 - .80 * Math.sqrt(k); o.g.scale.set(s * (1 + .3 * Math.sin(k * 19)), s, s * (1 + .3 * Math.cos(k * 17))); o.g.rotation.x += dt * 9; o.g.rotation.z += dt * 7; o.g.position.y -= dt * k * 2.2; } }
  }
  render(o) {
    const T0 = performance.now(); for (const c of this.chunks.values()) if (c.pop) this.dresse(c, T0, this.cam.position);
    const { r, cam, U } = this; r.info.reset(); U.uCam.value.copy(cam.position); cam.updateMatrixWorld();
    const pm = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), fr = this._fr || (this._fr = new T.Frustum()); fr.setFromProjectionMatrix(pm); const bx = this._bx || (this._bx = new T.Box3()); const folding = U.uFoldT.value > 0, R2 = (this.quality.radius * 16 + 24) ** 2; let vis = 0;
    this.uPx.value = r.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));
    // ombres : une image sur deux
    const sh = this.quality.shadow && U.uSunCol.value.x + U.uSunCol.value.z > .12 && !o.noShadow; U.uShadowOn.value = sh ? 1 : 0; this.blank = this.blank || this.blankShadow(); U.uShadow.value = sh ? this.shRT.depthTexture : this.blank;
    if (sh && (this.shFrame++ % (this.caveR ? 6 : 2) === 0 || folding)) {
      const s = this.shCam, d = U.uSunDir.value, k = 104 / 2048 * 4, cx = Math.round(cam.position.x / k) * k, cz = Math.round(cam.position.z / k) * k, cy = Math.round(cam.position.y / 4) * 4; s.position.set(cx + d.x * 130, cy + d.y * 130, cz + d.z * 130); s.up.set(0, 0, 1); s.lookAt(cx, cy, cz); s.updateMatrixWorld(); s.updateProjectionMatrix(); const M = new T.Matrix4().multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse); U.uShadowM.value.copy(M);
      const keep = U.uShadow.value; U.uShadow.value = this.blank;
      for (const c of this.chunks.values()) { const dx = c.x + 8 - cam.position.x, dz = c.z + 8 - cam.position.z, on = folding || dx * dx + dz * dz < 74 * 74; for (const q of [c.solid, c.cut]) if (q) { const u = q.userData; q.visible = on && u.all > u.deb; q.geometry.setDrawRange(u.deb, u.all - u.deb); } }
      r.setRenderTarget(this.shRT); r.clear(); this.scSolid.overrideMaterial = this.scCut.overrideMaterial = this.mDepth; this.scEnt.overrideMaterial = this.mDepthE; r.render(this.scSolid, s); r.render(this.scCut, s); r.render(this.scEnt, s); this.scSolid.overrideMaterial = this.scCut.overrideMaterial = this.scEnt.overrideMaterial = null; r.setRenderTarget(null); U.uShadow.value = keep;
    }
    const caveD = 46, V2 = this.caveR ? Math.min(R2, (this.caveR + 14) ** 2) : R2, mk = this.mNew.fill(0);
    for (const c of this.chunks.values()) { bx.min.set(c.x, 0, c.z); bx.max.set(c.x + 16, 128, c.z + 16); const dx = c.x + 8 - cam.position.x, dz = c.z + 8 - cam.position.z, d2 = dx * dx + dz * dz, on = folding || d2 < V2 && fr.intersectsBox(bx); if (on) vis++; if ((d2 < R2 || folding && d2 < 4e5) && !(c.pop && c.k < .45)) mk[(c.z >> 4 & 63) << 6 | c.x >> 4 & 63] = 255; const fond = !folding && this.caveR, tout = folding || this.caveView || d2 < caveD * caveD; for (const k of ['solid', 'cut', 'wat']) { const q = c[k]; if (!q) continue; const u = q.userData, a = tout ? 0 : u.deb, b = fond && d2 > 3136 ? u.deb : u.all; q.visible = on && b > a; if (on) q.geometry.setDrawRange(a, b - a); } }
    { const m = this.mask.image.data; let df = false; for (let i = 0; i < 4096; i++) if (m[i] !== mk[i]) { m[i] = mk[i]; df = true; } if (df) this.mask.needsUpdate = true; }
    const P = this.postOn ? this.post : null; if (P) { U.uVP.value.copy(pm); P.begin(); } U.uPost.value = P ? 1 : 0;
    r.clear(); this.scSolid.overrideMaterial = folding ? this.mSolidF : null; r.render(this.scSolid, cam); this.scSolid.overrideMaterial = null; r.render(this.scFar, cam); r.render(this.scEnt, cam); r.render(this.scCut, cam); if (P) P.snap(); r.render(this.scSky, cam); if (P) P.go(); r.render(this.scWater, cam); if (P && !o.hand) P.last(); r.render(this.scFx, cam);
    if (o.hand) { if (P) P.last(); r.clearDepth(); const sv = U.uShadowOn.value; U.uShadowOn.value = 0; this.EU.uFogOn.value = 0; const ft = U.uFoldT.value; U.uFoldT.value = 0; U.uCam.value.set(0, 0, 0); r.render(this.scHand, this.handCam); U.uFoldT.value = ft; U.uCam.value.copy(cam.position); this.EU.uFogOn.value = 1; U.uShadowOn.value = sv; }
    if (P) { P.finish(cam, U); U.uPost.value = 0; }
    this.stats = { calls: r.info.render.calls, tris: r.info.render.triangles, vis };
  }
  blankShadow() { const rt = new T.WebGLRenderTarget(4, 4, { depthBuffer: true }); const d = rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; this.r.setRenderTarget(rt); this.r.clear(); this.r.setRenderTarget(null); return d; }

  /* petit maillage d'un bloc seul (main, butin, icônes) */
  blockMesh(id) {
    this.bm = this.bm || new Map(); let g = this.bm.get(id); if (g) return g;
    const c = { cx: 0, cz: 0, data: new Uint8Array(TP.VOL), light: new Uint8Array(TP.VOL).fill(240), tint: new Uint8Array(768).fill(0), nb: [null, null, null, null] }; for (let i = 0; i < 256; i++) { c.tint[i * 3] = 142; c.tint[i * 3 + 1] = 190; c.tint[i * 3 + 2] = 92; }
    c.data[64 << 8 | 8 << 4 | 8] = id; const m = TP.mesh(c, true), src = m.solid || m.cut || m.wat; if (!src) return null;
    const parts = [m.solid, m.cut, m.wat].filter(Boolean), n = parts.reduce((a, p) => a + p.n, 0), out = { n, pos: new Int16Array(n * 4), dat: new Uint8Array(n * 4), lit: new Uint8Array(n * 4), col: new Uint8Array(n * 4) }; let k = 0; for (const p of parts) { for (const q of ['pos', 'dat', 'lit', 'col']) out[q].set(p[q], k * 4); k += p.n; }
    for (let i = 0; i < n; i++) { out.pos[i * 4] -= 1088; out.pos[i * 4 + 1] -= 64 * 128 + 64; out.pos[i * 4 + 2] -= 1088; out.dat[i * 4 + 3] &= 252; if (TP.blocks[id].phase && out.col[i * 4 + 3] >= 240) out.col[i * 4 + 3] = 255; } g = this.geo(out); g.boundingSphere = new T.Sphere(new T.Vector3(), 2); this.bm.set(id, g); return g;
  }
}
export { T };
