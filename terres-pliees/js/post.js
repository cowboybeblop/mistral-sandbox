// Terres Pliées — tirage final : lueur, rais de soleil, vignette et grain du papier (qualités Haute et Ultra).
import * as T from '../lib/three.bundle.js';
const V = `out vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const H = `precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uA, uB; uniform highp sampler2D uDepth; uniform vec2 uPx; uniform vec4 uSun; uniform vec3 uRay; uniform float uTime, uUnder;`;
// réduction : 5 prises, seuil doux au premier passage
const DOWN = H + `uniform float uTh; void main(){ vec3 c=texture(uA,vU).rgb*4.; c+=texture(uA,vU+uPx).rgb+texture(uA,vU-uPx).rgb+texture(uA,vU+vec2(uPx.x,-uPx.y)).rgb+texture(uA,vU+vec2(-uPx.x,uPx.y)).rgb; c*=.125; if(uTh>0.){ c=min(c,vec3(12.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uTh,uTh+1.1,l); } o=vec4(c,1.); }`;
const UP = H + `void main(){ vec3 c=texture(uA,vU+vec2(uPx.x,0.)).rgb+texture(uA,vU-vec2(uPx.x,0.)).rgb+texture(uA,vU+vec2(0.,uPx.y)).rgb+texture(uA,vU-vec2(0.,uPx.y)).rgb; c=c*2.+texture(uA,vU+uPx).rgb+texture(uA,vU-uPx).rgb+texture(uA,vU+vec2(uPx.x,-uPx.y)).rgb+texture(uA,vU+vec2(-uPx.x,uPx.y)).rgb; o=vec4(c/12.,1.); }`;
// rais de soleil : le ciel visible est étiré depuis le soleil ; arbres et toits découpent la lumière
const RAYS = H + `void main(){ vec2 d=(uSun.xy-vU)*.92/26.; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))), s=0., w=1., tw=0.; vec2 u=vU+d*j; for(int i=0;i<26;i++){ if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ float m=step(.99999,texture(uDepth,u).r); vec2 q=(u-uSun.xy)*vec2(uSun.w,1.); s+=m*exp(-dot(q,q)*2.6)*w; } tw+=w; w*=.965; u+=d; } o=vec4(uRay*s/tw*uSun.z,1.); }`;
const FIN = (grade) => H + grade + `uniform float uBl, uDof, uDim2; void main(){ vec2 u=vU; if(uUnder>.01) u+=vec2(sin(vU.y*19.+uTime*1.7),cos(vU.x*17.+uTime*1.4))*.0022*uUnder; vec3 c=texture(uA,u).rgb; if(uDof>.01){ float r=uDof*smoothstep(.13,.52,abs(vU.y-.44)); if(r>.02){ vec2 px=vec2(.0105/uDim2,.0105)*r; float w=1.; for(int i=1;i<22;i++){ float a=float(i)*2.39996, q=sqrt(float(i)/22.); c+=min(texture(uA,u+vec2(cos(a),sin(a))*q*px).rgb,vec3(6.)); w+=1.; } c/=w; } } c+=texture(uB,u).rgb*uBl; vec2 q=vU-.5; c*=1.-dot(q,q)*.42; c=grade(c); float n=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); o=vec4(c+(n-.5)/255.,1.); }`;

export class Post {
  constructor(e) {
    this.e = e; const g = e.r.getContext(); this.ok = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); this.rt = null; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene();
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.q = new T.Mesh(geo); this.q.frustumCulled = false; this.sc.add(this.q);
    const U = this.U = { uA: { value: null }, uB: { value: null }, uDepth: { value: null }, uPx: { value: new T.Vector2() }, uSun: { value: new T.Vector4() }, uRay: { value: new T.Vector3() }, uTime: e.U.uTime, uUnder: { value: 0 }, uTh: { value: 0 }, uBl: { value: .42 }, uDof: { value: 0 }, uDim2: { value: 1 } };
    const mk = (f, o = {}) => new T.ShaderMaterial(Object.assign({ glslVersion: T.GLSL3, vertexShader: V, fragmentShader: f, uniforms: U, depthTest: false, depthWrite: false }, o)), add = { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation };
    this.mDown = mk(DOWN); this.mUp = mk(UP, add); this.mRays = mk(RAYS, add); this.mFin = mk(FIN(e.gradeSrc)); this.rays = 0; this.under = 0; this.dof = 0; this.lv = [];
  }
  size() { if (!this.e.postOn) return; const c = this.e.r.domElement, w = c.width, h = c.height; if (this.rt && this.w === w && this.h === h) return; this.free(); this.w = w; this.h = h; this.make(w, h); }
  make(w, h) {
    const S = this.S = this.e.aa ? 4 : 2, dt = new T.DepthTexture(w, h, T.UnsignedIntType); dt.minFilter = dt.magFilter = T.NearestFilter; this.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: S, depthBuffer: true, depthTexture: dt, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false });
    let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> (i ? 1 : 2)); b = Math.max(2, b >> (i ? 1 : 2)); this.lv.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false })); }
    // carte graphique incapable : on revient au rendu direct
    const r = this.e.r, g = r.getContext(); r.setRenderTarget(this.rt); const st = g.checkFramebufferStatus(g.FRAMEBUFFER); r.setRenderTarget(null); if (st !== g.FRAMEBUFFER_COMPLETE && !g.isContextLost()) { console.warn('effets coupés', st); this.ok = false; this.free(); this.e.setFx(Object.assign({}, this.e.quality, { post: false })); return; }
    const U = this.e.U; U.uScene.value = this.rt.texture; U.uDepth.value = this.U.uDepth.value = dt; U.uRes.value.set(w, h);
  }
  free() { if (this.rt) { this.rt.samples = this.S; this.rt.depthTexture.dispose(); this.rt.dispose(); this.rt = null; } for (const l of this.lv) l.dispose(); this.lv = []; this.w = 0; const U = this.e.U; U.uScene.value = U.uDepth.value = null; }
  /* une seule image multi-échantillonnée : on ne la résout qu'avant l'eau, puis à la fin */
  begin() { this.size(); const t = this.rt; t.samples = this.S; this.e.r.setRenderTarget(t); t.samples = 0; }
  snap() { this.rt.samples = this.S; this.rt.resolveDepthBuffer = true; }
  go() { this.rt.samples = 0; }
  last() { this.rt.samples = this.S; this.rt.resolveDepthBuffer = false; }
  pass(m, to, src, w, h) { const r = this.e.r; this.q.material = m; this.U.uA.value = src; if (w) this.U.uPx.value.set(1 / w, 1 / h); r.setRenderTarget(to); r.render(this.sc, this.cam); }
  finish(cam, U) {
    const { r } = this.e, L = this.lv, P = this.U; this.rt.samples = this.S; const ac = r.autoClear; r.autoClear = false;
    P.uTh.value = 1.6; this.pass(this.mDown, L[0], this.rt.texture, this.w / 1.5, this.h / 1.5); P.uTh.value = 0; for (let i = 1; i < 5; i++) this.pass(this.mDown, L[i], L[i - 1].texture, L[i - 1].width, L[i - 1].height); for (let i = 4; i > 0; i--) this.pass(this.mUp, L[i - 1], L[i].texture, L[i].width, L[i].height);
    if (this.rays > .01) { const s = this._s || (this._s = new T.Vector4()), d = U.uDisc.value; s.set(cam.position.x + d.x * 500, cam.position.y + d.y * 500, cam.position.z + d.z * 500, 1).applyMatrix4(U.uVP.value); if (s.w > 0) { const x = s.x / s.w, y = s.y / s.w, k = Math.max(0, 1 - Math.max(0, Math.hypot(x, y) - .75) / 1.1); if (k > 0) { P.uSun.value.set(x * .5 + .5, y * .5 + .5, k * this.rays, this.w / this.h); P.uRay.value.copy(U.uSunCol.value).multiplyScalar(.75).add(U.uGlow.value); this.pass(this.mRays, L[0], null); } } }
    P.uUnder.value = this.under; P.uDof.value = this.dof; P.uDim2.value = this.w / this.h; P.uB.value = L[0].texture; this.pass(this.mFin, null, this.rt.texture); r.autoClear = ac;
  }
}
