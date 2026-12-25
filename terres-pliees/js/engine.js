// Terres Pliées — rendu : terrain, ciel découpé, eau à facettes, ombres, pliage animé.
import * as T from '../lib/three.bundle.js';
import { paintAll, TEX } from './textures.js';
const TP = globalThis.TP;

const COMMON = /* glsl */`
uniform vec3 uSunDir, uSunCol, uAmb, uGnd, uHor, uZen, uGlow, uMin; uniform vec4 uFogP; uniform vec3 uCam; uniform float uTime, uTorch;
float torchAt(vec3 w, vec3 N){ if(uTorch<.01) return 0.; vec3 r=uCam-w; float d=length(r); return uTorch*max(0.,1.-d/11.5)*(.62+.38*max(dot(N,r/max(d,.01)),0.)); }
vec3 skyCol(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uHor,uZen,1.-exp(-h*3.4)); float s=max(dot(d,uSunDir),0.); return c+uGlow*(pow(s,5.)*.22+pow(s,40.)*.3); }
vec3 shade(vec3 alb, vec3 N, float sky, float blk, float ao, float sh, float em){
  float s=sky*sky*(.35+.65*sky); vec3 amb=mix(uGnd,uAmb,N.y*.5+.5)*s; float nl=max(dot(N,uSunDir),0.);
  vec3 l=amb*ao+uSunCol*nl*sh*smoothstep(.45,.95,sky)*(.4+.6*ao)+vec3(1.25,.74,.36)*blk*blk*(.35+.65*blk)*ao*1.35+uMin*ao; return alb*l+alb*em*1.5; }
vec3 fogit(vec3 c, vec3 rel){ float d=length(rel); vec3 dir=rel/max(d,.001); float f=smoothstep(uFogP.x,uFogP.y,length(rel.xz)); f=max(f,1.-exp(-d*uFogP.z)); vec3 fc=uFogP.w>.5?uHor:skyCol(vec3(dir.x,max(dir.y,0.)*.6,dir.z)); return mix(c,fc,clamp(f,0.,1.)); }
vec3 tone(vec3 c){ c*=1.06; c=c*(1.+c*.12)/(1.+c*.42); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
`;
const FOLD = /* glsl */`
uniform vec4 uFold; uniform float uFoldT; uniform vec3 uCam;
float gFo=1., gSt=0.;
vec3 foldPos(vec3 w){ if(uFoldT<=0.) return w; bool X=uFold.x<.5; float c=X?w.x:w.z, a=uFold.y, b=uFold.z, L=b-a, t=uFoldT;
  if(c>a){ if(c>=b) c-=L*t; else { float u=fract((c-a)/8.); float tri=1.-abs(u*2.-1.); float k=1.-t; float ar=sqrt(max(0.,1.-k*k)), near=(X?uCam.x:uCam.z)<a?c-a:b-c; float up=ar*(4.+5.5*exp(-near/11.))*(1.-smoothstep(.86,1.,t)); gFo=1.+(u<.5?.22:-.38)*ar+smoothstep(.9,1.,tri)*1.1*step(.02,t); gSt=1.; w.y+=tri*up; c=a+(c-a)*k; } }
  if(X) w.x=c; else w.z=c; return w; }
`;
const SHADOWF = /* glsl */`
uniform highp sampler2DShadow uShadow; uniform mat4 uShadowM; uniform float uShadowOn;
float shadowAt(vec3 w, vec3 N){ if(uShadowOn<.5) return 1.; vec4 p=uShadowM*vec4(w+N*.07,1.); vec3 q=p.xyz*.5+.5; vec2 e=abs(p.xy); float edge=max(e.x,e.y); if(edge>.98||q.z>1.) return 1.; float s=0.; const float o=.55/2048.; 
  s+=texture(uShadow,vec3(q.xy+vec2(-o,-o),q.z-.0006)); s+=texture(uShadow,vec3(q.xy+vec2(o,-o),q.z-.0006)); s+=texture(uShadow,vec3(q.xy+vec2(-o,o),q.z-.0006)); s+=texture(uShadow,vec3(q.xy+vec2(o,o),q.z-.0006)); return mix(s*.25,1.,smoothstep(.85,.98,edge)); }
`;
const TERRAIN_V = /* glsl */`
in vec4 aPos, aDat, aLit, aCol; out vec3 vUv; out float vFo, vSt; out vec3 vW, vP; out vec4 vL; out vec3 vC; flat out vec3 vN; out float vTintA;
uniform float uTime2, uWind; ${FOLD}
const vec3 NS[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
void main(){ vec3 p=aPos.xyz/16.; vec3 w=(modelMatrix*vec4(p,1.)).xyz; vP=w; float wv=aDat.w;
  #ifdef CUT
  if(wv>.5){ float k=wv>1.5?.16:.045; w.x+=sin(uTime2*1.7+w.x*.7+w.z*.4+w.y*.3)*k*uWind; w.z+=cos(uTime2*1.3+w.z*.8+w.x*.3)*k*uWind; }
  #endif
  vN=NS[int(aDat.z+.5)]; vUv=vec3(aDat.xy/16.,aPos.w); vL=aLit/255.; vC=aCol.rgb/255.; vC*=vC; vTintA=aCol.a/255.;
  w=foldPos(w); vFo=gFo; vSt=gSt; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }
`;
const TERRAIN_F = /* glsl */`
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
in vec3 vUv; in float vFo, vSt; uniform float uFoldT; in vec3 vW, vP; in vec4 vL; in vec3 vC; flat in vec3 vN; in float vTintA; out vec4 o; uniform sampler2DArray uTex; ${COMMON} ${SHADOWF}
uniform float uCrease; uniform vec3 uItemL; uniform vec4 uBand; uniform vec4 uSeamX[2], uSeamZ[2]; uniform float uSeamP;
float seamD(vec4 s, float c){ vec4 d=abs(s-c); return min(min(d.x,d.y),min(d.z,d.w)); }
void main(){ vec4 t=texture(uTex,vUv); float cutE=0.;
  // la bande repliée disparaît de haut en bas, le long d'un fil d'or
  if(vSt>.5&&uFoldT>.78){ float lim=mix(118.,14.,smoothstep(.78,1.,uFoldT)); if(vP.y>lim) discard; cutE=smoothstep(2.2,0.,lim-vP.y); }
  #ifdef CUT
  if(t.a<.45) discard;
  #endif
  vec3 alb=t.rgb; if(vTintA<.9) alb*=mix(vec3(1.),vC,1.-t.a>.2?0.:1.)*1.; else alb*=vC;
  #ifndef CUT
  if(vTintA<.9){ alb=t.rgb*(t.a>.8?vC:vec3(1.)); }
  #endif
  float ao=vL.z; vec3 N=vN; 
  #ifdef CUT
  float sh=shadowAt(vW,vec3(0.,1.,0.)*.5); N=normalize(vN+vec3(0.,.35,0.));
  #else
  float sh=shadowAt(vW,vN);
  #endif
  vec2 LL=mix(vL.xy,uItemL.xy,uItemL.z); if(uItemL.z<.5) LL.y=max(LL.y,torchAt(vW,N)); vec3 c=shade(alb,N,LL.x,LL.y,ao,sh,vL.w)*min(vFo,1.35); c=mix(c,vec3(1.25,1.2,1.08)*(uAmb+uSunCol*.5),clamp((vFo-1.35)*1.1,0.,.75)); c+=vec3(1.8,1.1,.35)*cutE;
  // pliures du monde, couture dorée et bande à replier
  if(uItemL.z<.5&&(vN.y>.5||uCrease>0.||uBand.w>0.)){ vec2 nx=step(vec2(.5),abs(vN.xz))*99.; vec2 g=abs(fract(vP.xz/16.+.5)-.5)*16.+nx; float ln=min(g.x,g.y); if(uCrease>0.){ float dash=step(.35,fract((g.x<g.y?vP.z:vP.x)*1.)); c=mix(c,vec3(1.,.93,.7)*1.4,(1.-smoothstep(.03,.075,ln))*.75*uCrease*dash); }
    float sd=min(min(seamD(uSeamX[0],vP.x),seamD(uSeamX[1],vP.x))+nx.x,min(seamD(uSeamZ[0],vP.z),seamD(uSeamZ[1],vP.z))+nx.y); if(sd<.5){ float st=1.-smoothstep(.04,.1,sd); c=mix(c,vec3(1.6,1.05,.35)*(.8+.2*sin(uTime*2.+vP.x+vP.z)),st*uSeamP); c+=vec3(.5,.3,.08)*(1.-smoothstep(0.,.5,sd))*.35*uSeamP; } }
  if(uBand.w>0.&&uItemL.z<.5){ float q=uBand.x<.5?vP.x:vP.z; if(q>uBand.y&&q<uBand.z){ float h=step(.5,fract((vP.x+vP.z+vP.y)*.25-uTime*.35)); c=mix(c,vec3(1.5,.55,.3),uBand.w*(.07+.15*h)); } float qe=min(abs(q-uBand.y),abs(q-uBand.z))+(uBand.x<.5?step(.5,abs(vN.x)):step(.5,abs(vN.z)))*99.; c=mix(c,vec3(1.7,.8,.35),(1.-smoothstep(.05,.12,qe))*uBand.w); }
  o=vec4(tone(fogit(c,vW-uCam)),1.); }
`;
const WATER_V = /* glsl */`
in vec4 aPos, aDat, aLit, aCol; out vec3 vUv, vW; out vec4 vL; flat out float vK; flat out vec3 vN; out float vSt; ${FOLD} uniform float uTime2;
const vec3 NS[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
void main(){ vec3 p=aPos.xyz/16.; vec3 w=(modelMatrix*vec4(p,1.)).xyz; vK=aCol.a; vN=NS[int(aDat.z+.5)]; vUv=vec3(aDat.xy/16.,aPos.w); vL=aLit/255.;
  if(aDat.w>2.5){ w.y+=(sin(w.x*.9+uTime2*1.1)+cos(w.z*1.1-uTime2*.9)+sin((w.x+w.z)*.55+uTime2*.7))*.045-.03; }
  w=foldPos(w); vSt=gSt; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }
`;
const WATER_F = /* glsl */`
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow; in vec3 vUv, vW; in vec4 vL; flat in float vK; flat in vec3 vN; in float vSt; uniform float uFoldT; out vec4 o; uniform sampler2DArray uTex; ${COMMON} ${SHADOWF} uniform vec3 uWater;
void main(){ if(vSt>.5&&uFoldT>.9) discard; vec3 rel=vW-uCam, V=normalize(rel); 
  if(vK>40.&&vK<60.){ vec2 u=vUv.xy; float a=uTime*.6; vec2 q=vW.xy+vW.zz; float r=sin(q.x*3.+a+sin(q.y*2.-a)*1.5)+cos(q.y*4.-a*1.4); vec3 c=mix(vec3(.35,.18,.9),vec3(.3,1.2,1.3),r*.25+.5); c+=vec3(1.,.8,.4)*pow(max(0.,sin(q.y*2.+q.x+a*2.)),18.); o=vec4(tone(c),.82); return; }
  if(vK>90.&&vK<110.){ float r=sin(vW.x*.8+uTime*.5)*cos(vW.z*.7-uTime*.4); vec3 c=mix(vec3(.10,.03,.22),vec3(.65,.2,1.3),smoothstep(.2,1.,r)); o=vec4(tone(fogit(c,rel)),.96); return; }
  if(vUv.z!=vUv.z) discard;
  vec3 N=vN; if(vN.y>.5){ N=normalize(cross(dFdx(vW),dFdy(vW))); if(N.y<0.) N=-N; N=normalize(N*vec3(2.2,1.,2.2)); } if(vK>250.&&texture(uTex,vUv).a<.99){ vec4 t=texture(uTex,vUv); o=vec4(tone(fogit(shade(t.rgb,vN,vL.x,vL.y,vL.z,1.,0.),rel)),.86); return; }
  float fr=pow(1.-max(dot(-V,N),0.),4.); vec3 R=reflect(V,N); R.y=abs(R.y); float sh=shadowAt(vW,vec3(0.,1.,0.)); vec3 base=shade(uWater,N,vL.x,max(vL.y,torchAt(vW,N)),1.,sh,0.); vec3 sky=skyCol(R)*(.15+.85*vL.x); vec3 c=mix(base,sky,.18+.6*fr); float sp=pow(max(dot(R,uSunDir),0.),90.); c+=uSunCol*sp*1.6*sh*vL.x;
  float cr=smoothstep(.93,1.,sin(vW.x*.55+vW.z*.3+uTime*.5)*cos(vW.z*.5-uTime*.3)); c+=vec3(.28)*cr*vL.x*uSunCol; o=vec4(tone(fogit(c,rel)),mix(.70,.95,fr)); }
`;
const ENT_V = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
out vec3 vC, vW; out float vA; out vec3 vNn; ${FOLD}
#ifdef USE_COLOR_ALPHA
#define COL color
#else
#define COL vec4(color,1.)
#endif
void main(){ 
 #if defined(USE_COLOR_ALPHA)
 vC=color.rgb; vA=color.a;
 #elif defined(USE_COLOR)
 vC=color; vA=1.;
 #else
 vC=vec3(1.); vA=1.;
 #endif
 vec3 transformed=position; vec3 objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 #ifdef USE_INSTANCING
 vec4 w4=modelMatrix*instanceMatrix*vec4(transformed,1.); objectNormal=mat3(instanceMatrix)*objectNormal;
 #else
 vec4 w4=modelMatrix*vec4(transformed,1.);
 #endif
 vNn=mat3(modelMatrix)*objectNormal; vW=foldPos(w4.xyz); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }
`;
const ENT_F = /* glsl */`
precision highp float; precision highp sampler2DShadow; in vec3 vC, vW; in float vA; in vec3 vNn; out vec4 o; ${COMMON} ${SHADOWF} uniform vec2 uL; uniform vec3 uTint; uniform vec4 uFlash; uniform float uAlpha, uFogOn;
void main(){ vec3 N=normalize(vNn); if(!gl_FrontFacing) N=-N; vec3 alb=vC; if(vA<.75) alb*=uTint*1.25; float mx=max(alb.r,max(alb.g,alb.b)), mn=min(alb.r,min(alb.g,alb.b)); float em=smoothstep(.72,.95,mx)*smoothstep(.75,.97,(mx-mn)/max(mx,.001))*uFlash.w;
  vec3 c=shade(alb,N,uL.x,max(uL.y,torchAt(vW,N)),1.,shadowAt(vW,N),em*1.2); c=mix(c,uFlash.rgb*2.,step(.01,uFlash.r+uFlash.g+uFlash.b)*.55); if(uFogOn>.5) c=fogit(c,vW-uCam); o=vec4(tone(c),uAlpha); }
`;
const FAR_V = /* glsl */`
in vec4 aCol; flat out vec4 vC; out vec3 vW, vP; out float vSt; ${FOLD}
void main(){ vC=aCol; vC.rgb*=vC.rgb; vP=position; vec3 w=position; w.y-=.9; w=foldPos(w); vSt=gSt; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }
`;
const FAR_F = /* glsl */`
precision highp float; flat in vec4 vC; in vec3 vW, vP; in float vSt; out vec4 o; ${COMMON} uniform vec3 uWater; uniform float uFoldT; uniform highp sampler2D uMask;
float have(vec2 p){ ivec2 q=ivec2(floor(p/16.)); return texelFetch(uMask,q&63,0).r; }
void main(){ vec3 rel=vW-uCam; vec2 dr=normalize(rel.xz+1e-4); if(have(vP.xz)>.5&&have(vP.xz+dr*2.5)>.5||vSt>.5&&uFoldT>.9) discard; vec3 c;
  if(vC.a<.5){ vec3 V=normalize(rel), N=vec3(0.,1.,0.); vec3 R=reflect(V,N); float fr=pow(1.-max(-V.y,0.),4.); c=mix(shade(uWater,N,1.,0.,1.,1.,0.),skyCol(R),.18+.6*fr); c=mix(vec3(.25,.42,.42)*uAmb,c,mix(.74,.96,fr)); }
  else { vec3 N=normalize(cross(dFdx(vW),dFdy(vW))); if(dot(N,rel)>0.) N=-N; c=shade(vC.rgb,N,1.,0.,1.,1.,0.); }
  o=vec4(tone(fogit(c,rel)),1.); }
`;
const SKY_V = `out vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`;
const SKY_F = /* glsl */`
precision highp float; in vec3 vD; out vec4 o; ${COMMON} uniform float uNight, uDim, uMount; uniform vec3 uMoonDir, uDisc;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); } float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n1(float x){ float i=floor(x), f=x-i; return mix(h1(i),h1(i+1.),f); }
float ridge(float a, float s, float k){ float x=a*k; float per=k*6.2831853; float v=0., m=1.; for(int i=0;i<3;i++){ float q=mod(x*m,per*m); float i0=floor(q), f=q-i0; float A=h1(i0+s*31.), B=h1(mod(i0+1.,floor(per*m+.5))+s*31.); v+=mix(A,B,f)/m; m*=2.; } return v/1.75; }
void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float az=atan(d.z,d.x)+3.14159265;
  // étoiles : trous d'épingle dans la feuille
  if(uNight>.01&&d.y>0.){ vec2 p=vec2(az*20.,d.y*34.); vec2 i=floor(p), f=fract(p)-.5; float r=h2(i); if(r>.86){ vec2 q=f-vec2(h2(i+3.)-.5,h2(i+7.)-.5)*.6; float tw=.6+.4*sin(uTime*2.+r*90.); float st=max(0.,1.-length(q)*9.)+max(0.,1.-abs(q.x)*40.)*max(0.,1.-abs(q.y)*5.)*.5; c+=vec3(1.,.93,.75)*st*uNight*tw*smoothstep(0.,.2,d.y)*1.6; } }
  // soleil plié à huit pointes
  { vec3 s=uDisc; vec3 u=normalize(cross(vec3(0.,.02,1.),s)), v=cross(s,u); float z=dot(d,s); if(z>0.&&s.y>-.2){ vec2 p=vec2(dot(d,u),dot(d,v))/z*9.; float a=atan(p.y,p.x)+uTime*.02, r=length(p); float k=abs(fract(a/6.2831853*8.)-.5)*2.; float R=mix(.95,.62,k); float side=step(.5,fract(a/6.2831853*8.)); if(uDim<.5&&r<R) c=mix(c,mix(vec3(1.9,1.25,.55),vec3(2.2,1.65,.9),side)*(r<.42?1.15:1.),smoothstep(-.12,.02,s.y)); } }
  { vec3 s=uMoonDir; vec3 u=normalize(cross(vec3(0.,.02,1.),s)), v=cross(s,u); float z=dot(d,s); if(z>0.&&uNight>.02){ vec2 p=vec2(dot(d,u),dot(d,v))/z*10.; float r=length(p); float r2=length(p-vec2(.34,.18)); if(r<.8&&r2>.62){ float f=step(p.x*.6+p.y,-.1); c=mix(c,mix(vec3(1.25,1.2,1.05),vec3(.95,.95,1.),f),uNight); } } }
  // horizon en papier découpé
  if(uMount>0.&&d.y<.34){ for(int i=0;i<3;i++){ float fi=float(i); float r=ridge(az+fi*1.7,fi+1.,3.+fi*2.); float H=(.20-.055*fi)*r+.035-.012*fi; if(d.y<H){ float lay=(1.-fi*.3); vec3 m=mix(uHor,uZen*.8+uAmb*.10,.42-.1*fi+.0); float e=smoothstep(H-.006,H,d.y); m+=e*.05*uAmb; float mist=smoothstep(H*.95,-.02,d.y); c=mix(m,uHor,clamp(mist*1.1,0.,1.)); } } }
  if(d.y<0.) c=mix(c,uHor,smoothstep(0.,-.05,d.y));
  if(uDim>1.5){ vec2 g=abs(fract(vec2(az*8.,d.y*12.))-.5); float l=smoothstep(.47,.5,max(g.x,g.y)); c=mix(c,vec3(.62,.72,.88),l*.28*smoothstep(.02,.2,abs(d.y))); }
  o=vec4(tone(c),1.); }
`;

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
      uTex: { value: null }, uWater: { value: lin([.24, .62, .68]) }, uNight: { value: 0 }, uDim: { value: 0 }, uMount: { value: 1 }, uMoonDir: { value: new T.Vector3(0, 1, 0) }, uDisc: { value: new T.Vector3(0, 1, 0) }, uItemL: { value: new T.Vector3(1, 0, 0) }, uTorch: { value: 0 }, uMask: { value: null },
    };
    // textures
    const px = paintAll(TP.texList); this.avg = TP.texList.map((_, k) => { let r = 0, g = 0, b = 0, n = 0; for (let i = k * TEX * TEX * 4; i < (k + 1) * TEX * TEX * 4; i += 4) if (px[i + 3] > 90) { r += px[i]; g += px[i + 1]; b += px[i + 2]; n++; } n = n || 1; return [r / n, g / n, b / n].map(v => Math.pow(v / 255, 2.2)); });
    const tex = this.tex = new T.DataArrayTexture(px, TEX, TEX, TP.texList.length);
    tex.format = T.RGBAFormat; tex.type = T.UnsignedByteType; tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.NearestFilter; tex.minFilter = T.NearestMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = Math.min(4, r.capabilities.getMaxAnisotropy()); tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; tex.needsUpdate = true; U.uTex.value = tex;
    const mk = (v, f, o = {}) => new T.ShaderMaterial(Object.assign({ glslVersion: T.GLSL3, vertexShader: v, fragmentShader: f, uniforms: U }, o));
    this.mSolid = mk(TERRAIN_V, TERRAIN_F); this.mCut = mk(TERRAIN_V, TERRAIN_F, { defines: { CUT: 1 } }); this.mWater = mk(WATER_V, WATER_F, { transparent: true, side: T.DoubleSide, depthWrite: true });
    this.EU = Object.assign({}, U, { uL: { value: new T.Vector2(1, 0) }, uTint: { value: new T.Vector3(1, 1, 1) }, uFlash: { value: new T.Vector4(0, 0, 0, 1) }, uAlpha: { value: 1 }, uFogOn: { value: 1 } });
    this.mEnt = mk(ENT_V, ENT_F, { uniforms: this.EU, vertexColors: true, side: T.DoubleSide });
    this.mask = new T.DataTexture(new Uint8Array(4096), 64, 64, T.RedFormat, T.UnsignedByteType); this.mask.magFilter = this.mask.minFilter = T.NearestFilter; this.mask.unpackAlignment = 1; this.mask.needsUpdate = true; U.uMask.value = this.mask; this.mNew = new Uint8Array(4096); this.mFar = mk(FAR_V, FAR_F, { side: T.DoubleSide });
    this.mSky = mk(SKY_V, SKY_F, { side: T.BackSide, depthWrite: false, depthFunc: T.LessEqualDepth });
    this.sky = new T.Mesh(new T.IcosahedronGeometry(1, 3), this.mSky); this.sky.frustumCulled = false; this.scSky.add(this.sky);
    // ombres
    const D_V = `in vec4 aPos,aDat; ${FOLD} void main(){ vec3 w=(modelMatrix*vec4(aPos.xyz/16.,1.)).xyz; w=foldPos(w); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); if(aDat.w>1.5) gl_Position=vec4(2.,2.,2.,1.); }`;
    this.mDepth = mk(D_V, `precision highp float; out vec4 o; void main(){ o=vec4(1.); }`, { side: T.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
    this.mDepthE = mk(ENT_V, `precision highp float; out vec4 o; void main(){ o=vec4(1.); }`, { uniforms: this.EU, vertexColors: true, side: T.DoubleSide, colorWrite: false });
    const SM = 2048; this.shRT = new T.WebGLRenderTarget(SM, SM, { depthBuffer: true, generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    const dt = this.shRT.depthTexture = new T.DepthTexture(SM, SM, T.UnsignedIntType); dt.compareFunction = T.LessEqualCompare; dt.minFilter = dt.magFilter = T.LinearFilter; U.uShadow.value = dt; this.shCam = new T.OrthographicCamera(-52, 52, 52, -52, 1, 260); this.shFrame = 0;
    // index commun à tous les quads
    this.maxQ = 60000; this.index = this.quadIndex(this.maxQ);
    this.chunks = new Map(); this.quality = { shadow: true, radius: 7, scale: 1 }; this.caveView = false;
    this.initClouds(); this.initParticles(); this.initAmbient(); this.initMarks(); this.resize();
  }
  quadIndex(n) { const a = new Uint32Array(n * 6); for (let i = 0, v = 0; i < n * 6; i += 6, v += 4) { a[i] = v; a[i + 1] = v + 1; a[i + 2] = v + 2; a[i + 3] = v; a[i + 4] = v + 2; a[i + 5] = v + 3; } return new T.BufferAttribute(a, 1); }
  geo(m) {
    if (m.n / 4 > this.maxQ) { this.maxQ = Math.ceil(m.n / 4 * 1.3); this.index = this.quadIndex(this.maxQ); }
    const g = new T.BufferGeometry(); g.setIndex(this.index); g.setAttribute('aPos', new T.BufferAttribute(m.pos, 4)); g.setAttribute('aDat', new T.BufferAttribute(m.dat, 4)); g.setAttribute('aLit', new T.BufferAttribute(m.lit, 4)); g.setAttribute('aCol', new T.BufferAttribute(m.col, 4)); g.setDrawRange(0, m.n / 4 * 6); g.boundingSphere = new T.Sphere(new T.Vector3(8, 64, 8), 200); return g;
  }
  setChunk(key, m) { // remplace les maillages d'un tronçon
    let c = this.chunks.get(key); if (!c) this.chunks.set(key, c = { key, solid: null, cut: null, wat: null, x: 0, z: 0, born: performance.now() });
    for (const [k, sc, mat] of [['solid', this.scSolid, this.mSolid], ['cut', this.scCut, this.mCut], ['wat', this.scWater, this.mWater]]) {
      if (c[k]) { sc.remove(c[k]); c[k].geometry.setIndex(null); c[k].geometry.dispose(); c[k] = null; }
      if (m[k]) { const me = c[k] = new T.Mesh(this.geo(m[k]), mat); me.frustumCulled = false; me.matrixAutoUpdate = false; if (k === 'solid') me.userData = { lit: m.lit / 4 * 6, all: m.solid.n / 4 * 6 }; sc.add(me); }
    }
    return c;
  }
  placeChunk(c, dx, dz) { c.x = dx * 16; c.z = dz * 16; for (const k of ['solid', 'cut', 'wat']) if (c[k]) { c[k].matrix.makeTranslation(c.x, 0, c.z); c[k].matrixWorldNeedsUpdate = true; } }
  dropChunk(key) { const c = this.chunks.get(key); if (!c) return; for (const [k, sc] of [['solid', this.scSolid], ['cut', this.scCut], ['wat', this.scWater]]) if (c[k]) { sc.remove(c[k]); c[k].geometry.setIndex(null); c[k].geometry.dispose(); } this.chunks.delete(key); }
  clearChunks() { for (const k of [...this.chunks.keys()]) this.dropChunk(k); }

  resize() { const w = innerWidth, h = innerHeight, p = Math.min(devicePixelRatio || 1, 2) * this.quality.scale; this.r.setPixelRatio(p); this.r.setSize(w, h, false); this.cam.aspect = this.handCam.aspect = w / h; this.handCam.fov = w < h ? 2 * Math.atan(Math.tan(.506) / Math.max(.6, w / h)) * 57.2958 : 58; this.cam.updateProjectionMatrix(); this.handCam.updateProjectionMatrix(); }

  /* nuages en papier plié */
  initClouds() {
    const g = new T.BufferGeometry(), v = [], n = [], c = []; const rnd = TP.rng(9);
    const tri = (a, b, d) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), C = new T.Vector3(...d), N = B.clone().sub(A).cross(C.clone().sub(A)).normalize(); for (const p of [A, B, C]) { v.push(p.x, p.y, p.z); n.push(N.x, N.y, N.z); c.push(1, 1, 1); } };
    for (let k = 0; k < 3; k++) { const ox = (k - 1) * 7 + rnd() * 2, oz = rnd() * 5 - 2.5, R = k === 1 ? 7.5 : 5, H = k === 1 ? 4.6 : 2.8, N = 7, ring = [], top = [ox + rnd() * 2 - 1, H, oz + rnd() * 2 - 1], bot = [ox, -.8, oz]; const mid = []; for (let i = 0; i < N; i++) { const a = i / N * 6.283, q = R * (.8 + rnd() * .35); ring.push([ox + Math.cos(a) * q, 0, oz + Math.sin(a) * q * .75]); mid.push([ox + Math.cos(a + .4) * q * .55, H * (.6 + rnd() * .25), oz + Math.sin(a + .4) * q * .42]); } for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri(ring[j], ring[i], mid[i]); tri(ring[j], mid[i], mid[j]); tri(mid[j], mid[i], top); tri(ring[i], ring[j], bot); } }
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const V = `in vec3 color; out vec3 vN,vW; uniform vec3 uCam; uniform float uTime; void main(){ vec4 w=instanceMatrix*vec4(position,1.); vec3 o=instanceMatrix[3].xyz; float L=760.; vec3 off=w.xyz-o; o.x+=uTime*1.1; o.xz=mod(o.xz-uCam.xz+L*.5,L)-L*.5+uCam.xz; w.xyz=o+off; vN=normalize(mat3(instanceMatrix)*normal); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w.xyz,1.); }`;
    const F = `precision highp float; in vec3 vN,vW; out vec4 o; ${COMMON} uniform float uNight; void main(){ vec3 N=normalize(vN); vec3 rel=vW-uCam; float d=length(rel.xz); vec3 c=vec3(.95,.93,.9)*(uAmb*(.75+.4*N.y)+uSunCol*(max(dot(N,uSunDir),0.)*.75+.12)); c=mix(c,skyCol(normalize(rel)),smoothstep(150.,370.,d)); o=vec4(tone(c),(1.-smoothstep(250.,378.,d))*.94); }`;
    this.mCloud = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V.replace('in vec3 color; ', ''), fragmentShader: F, uniforms: this.U, transparent: true, side: T.DoubleSide, depthWrite: true });
    const M = this.clouds = new T.InstancedMesh(g, this.mCloud, 34), m = new T.Matrix4(); for (let i = 0; i < 34; i++) { const s = 1.6 + rnd() * 2.4; m.makeRotationY(rnd() * 6.28).scale(new T.Vector3(s * 1.3, s * .8, s)).setPosition(rnd() * 760, 150 + rnd() * 38, rnd() * 760); M.setMatrixAt(i, m); } M.frustumCulled = false; this.scSky.add(M); M.renderOrder = 2;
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
    if (any) for (const k of ['position', 'aCol', 'aSz']) this.pG.attributes[k].needsUpdate = true;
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
    this.CU = { uP: { value: 0 } };
    this.crack = new T.Mesh(new T.BoxGeometry(1.004, 1.004, 1.004), new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.CU, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: `out vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `precision highp float; in vec2 vU; out vec4 o; uniform float uP; vec2 h(vec2 p){ return fract(sin(vec2(dot(p,vec2(12.7,31.1)),dot(p,vec2(26.5,18.3))))*4375.85); } void main(){ vec2 u=(floor(vU*32.)+.5)/32.*4.; vec2 i=floor(u),f=fract(u); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 r=g+h(i+g)-f; float d=dot(r,r); if(d<a){b=a;a=d;}else if(d<b)b=d; } float e=sqrt(b)-sqrt(a); float d=length(vU-.5)*1.5; float k=smoothstep(.13*uP+.03,.0,e)*step(d,uP*1.25+.15); if(k<.1) discard; o=vec4(mix(vec3(.12,.10,.14),vec3(1.,.97,.9),step(.055,e)),.85*k); }` })); this.crack.visible = false; this.scFx.add(this.crack);
    const wall = () => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: this.U.uTime, uA: { value: 1 }, uC: { value: new T.Vector3(1, .62, .25) } }, vertexShader: `out vec2 vU; out vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: `precision highp float; in vec2 vU; in vec3 vW; out vec4 o; uniform float uTime,uA; uniform vec3 uC; void main(){ float c=vW.x+vW.z; float d=step(.5,fract(vW.y*.5-uTime*.6)); float g=smoothstep(.46,.5,abs(fract(c*.125)-.5))+smoothstep(.46,.5,abs(fract(vW.y*.125)-.5)); float a=(.035+.30*g+.10*d*step(.97,fract(c*.125)))*(1.-smoothstep(.25,1.,vU.y))*(1.-smoothstep(.2,.5,abs(vU.x-.5)))*smoothstep(1.,9.,length(vW-cameraPosition)); o=vec4(uC*1.1,a*uA); }` })); m.visible = false; m.frustumCulled = false; this.scFx.add(m); return m; };
    this.wallA = wall(); this.wallB = wall();
  }
  setWalls(on, ax, a, b, px, pz, y) { for (const [w, c] of [[this.wallA, a], [this.wallB, b]]) { w.visible = on; if (!on) continue; w.scale.set(160, 26, 1); w.rotation.y = ax === 'x' ? Math.PI / 2 : 0; w.position.set(ax === 'x' ? c : px, y + 8, ax === 'x' ? pz : c); } }

  /* rendu d'une image */
  render(o) {
    const { r, cam, U } = this; r.info.reset(); U.uCam.value.copy(cam.position); cam.updateMatrixWorld();
    const pm = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), fr = this._fr || (this._fr = new T.Frustum()); fr.setFromProjectionMatrix(pm); const bx = this._bx || (this._bx = new T.Box3()); const folding = U.uFoldT.value > 0, R2 = (this.quality.radius * 16 + 24) ** 2; let vis = 0;
    this.uPx.value = r.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));
    // ombres : une image sur deux
    const sh = this.quality.shadow && U.uSunCol.value.x + U.uSunCol.value.z > .12 && !o.noShadow; U.uShadowOn.value = sh ? 1 : 0; this.blank = this.blank || this.blankShadow(); U.uShadow.value = sh ? this.shRT.depthTexture : this.blank;
    if (sh && (this.shFrame++ % 2 === 0 || folding)) {
      const s = this.shCam, d = U.uSunDir.value, k = 104 / 2048 * 4, cx = Math.round(cam.position.x / k) * k, cz = Math.round(cam.position.z / k) * k, cy = Math.round(cam.position.y / 4) * 4; s.position.set(cx + d.x * 130, cy + d.y * 130, cz + d.z * 130); s.up.set(0, 0, 1); s.lookAt(cx, cy, cz); s.updateMatrixWorld(); s.updateProjectionMatrix(); const M = new T.Matrix4().multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse); U.uShadowM.value.copy(M);
      const keep = U.uShadow.value; U.uShadow.value = this.blank;
      for (const c of this.chunks.values()) { const dx = c.x + 8 - cam.position.x, dz = c.z + 8 - cam.position.z, on = folding || dx * dx + dz * dz < 74 * 74; if (c.solid) { c.solid.visible = on; c.solid.geometry.setDrawRange(0, c.solid.userData.lit); } if (c.cut) c.cut.visible = on; }
      r.setRenderTarget(this.shRT); r.clear(); this.scSolid.overrideMaterial = this.scCut.overrideMaterial = this.mDepth; this.scEnt.overrideMaterial = this.mDepthE; r.render(this.scSolid, s); r.render(this.scCut, s); r.render(this.scEnt, s); this.scSolid.overrideMaterial = this.scCut.overrideMaterial = this.scEnt.overrideMaterial = null; r.setRenderTarget(null); U.uShadow.value = keep;
    }
    const caveD = this.quality.radius > 6 ? 72 : 48, mk = this.mNew.fill(0);
    for (const c of this.chunks.values()) { bx.min.set(c.x, 0, c.z); bx.max.set(c.x + 16, 128, c.z + 16); const dx = c.x + 8 - cam.position.x, dz = c.z + 8 - cam.position.z, d2 = dx * dx + dz * dz, on = folding || d2 < R2 && fr.intersectsBox(bx); if (on) vis++; if (d2 < R2 || folding && d2 < 4e5) mk[(c.z >> 4 & 63) << 6 | c.x >> 4 & 63] = 255; for (const k of ['solid', 'cut', 'wat']) if (c[k]) c[k].visible = on; if (on && c.solid) c.solid.geometry.setDrawRange(0, this.caveView || d2 < caveD * caveD ? c.solid.userData.all : c.solid.userData.lit); }
    { const m = this.mask.image.data; let df = false; for (let i = 0; i < 4096; i++) if (m[i] !== mk[i]) { m[i] = mk[i]; df = true; } if (df) this.mask.needsUpdate = true; }
    r.clear(); r.render(this.scSolid, cam); r.render(this.scFar, cam); r.render(this.scEnt, cam); r.render(this.scCut, cam); r.render(this.scSky, cam); r.render(this.scWater, cam); r.render(this.scFx, cam);
    if (o.hand) { r.clearDepth(); const sv = U.uShadowOn.value; U.uShadowOn.value = 0; this.EU.uFogOn.value = 0; const ft = U.uFoldT.value; U.uFoldT.value = 0; U.uCam.value.set(0, 0, 0); r.render(this.scHand, this.handCam); U.uFoldT.value = ft; U.uCam.value.copy(cam.position); this.EU.uFogOn.value = 1; U.uShadowOn.value = sv; }
    this.stats = { calls: r.info.render.calls, tris: r.info.render.triangles, vis };
  }
  blankShadow() { const rt = new T.WebGLRenderTarget(4, 4, { depthBuffer: true }); const d = rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; this.r.setRenderTarget(rt); this.r.clear(); this.r.setRenderTarget(null); return d; }

  /* petit maillage d'un bloc seul (main, butin, icônes) */
  blockMesh(id) {
    this.bm = this.bm || new Map(); let g = this.bm.get(id); if (g) return g;
    const c = { cx: 0, cz: 0, data: new Uint8Array(TP.VOL), light: new Uint8Array(TP.VOL).fill(240), tint: new Uint8Array(768).fill(0), nb: [null, null, null, null] }; for (let i = 0; i < 256; i++) { c.tint[i * 3] = 142; c.tint[i * 3 + 1] = 190; c.tint[i * 3 + 2] = 92; }
    c.data[64 << 8 | 8 << 4 | 8] = id; const m = TP.mesh(c, false), src = m.solid || m.cut || m.wat; if (!src) return null;
    const parts = [m.solid, m.cut, m.wat].filter(Boolean), n = parts.reduce((a, p) => a + p.n, 0), out = { n, pos: new Int16Array(n * 4), dat: new Uint8Array(n * 4), lit: new Uint8Array(n * 4), col: new Uint8Array(n * 4) }; let k = 0; for (const p of parts) { for (const q of ['pos', 'dat', 'lit', 'col']) out[q].set(p[q], k * 4); k += p.n; }
    for (let i = 0; i < n; i++) { out.pos[i * 4] -= 136; out.pos[i * 4 + 1] -= 64 * 16 + 8; out.pos[i * 4 + 2] -= 136; out.dat[i * 4 + 3] = 0; } g = this.geo(out); g.boundingSphere = new T.Sphere(new T.Vector3(), 2); this.bm.set(id, g); return g;
  }
}
export { T };
