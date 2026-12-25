// Terres Pliées — la direction artistique en shaders : tout est une feuille.
// Quatre règles : une matière est un aplat de papier fibreux ; une coupe montre l'âme claire de la feuille ;
// un pli casse la lumière d'un trait net ; deux feuilles posées l'une sur l'autre se font de l'ombre.

export const GRADE = `vec3 grade(vec3 c){ c=min(c*1.10,vec3(4.)); c=c*(1.+c*.04)/(1.+c*(.30+c*.14)); c=pow(clamp(c,0.,1.),vec3(1./2.2)); float l=dot(c,vec3(.3,.59,.11)); float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); c=max(mix(vec3(l),c,1.14+.24*(1.-s)*smoothstep(.02,.16,s)),0.); c=mix(c,c*c*(3.-2.*c),.14); return clamp(c+vec3(.026,.006,-.024)*(l-.38),0.,1.); }`;

export const COMMON = /* glsl */`
uniform vec3 uSunDir, uSunCol, uAmb, uGnd, uHor, uZen, uGlow, uMin; uniform vec4 uFogP; uniform vec3 uCam; uniform float uTime, uTorch, uPost, uMist, uCloudS, uSous; uniform sampler2D uNoise;
vec3 gLum=vec3(1.,.592,.288);   // couleur de la lumière des lampes, au point peint
float torchAt(vec3 w, vec3 N){ if(uTorch<.01) return 0.; vec3 r=uCam-w; float d=length(r); return uTorch*1.3*max(0.,1.-d/14.)*(.62+.38*max(dot(N,r/max(d,.01)),0.)); }
vec3 skyCol(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uHor,uZen,1.-exp(-h*3.4)); c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.28),0.); float s=max(dot(d,uSunDir),0.); return c+uGlow*(pow(s,5.)*.22+pow(s,40.)*.3); }
// l'ombre des nuages glisse sur la Feuille
float cloudSh(vec3 w){ return 1.-.42*uCloudS*smoothstep(.52,.60,texture(uNoise,(w.xz-vec2(uTime*1.1,0.)+uSunDir.xz*40.)/460.).r); }
// papier mat : la lumière déborde un peu du côté de l'ombre
vec3 shade(vec3 alb, vec3 N, float sky, float blk, float ao, float sh, float em){
  float s=sky*sky*(.35+.65*sky); vec3 amb=mix(uGnd,uAmb,N.y*.5+.5)*s; float nl=max((dot(N,uSunDir)+.10)/1.10,0.);
  vec3 l=amb*ao+uSunCol*nl*sh*smoothstep(.45,.95,sky)*(.45+.55*ao)+gLum*1.69*mix(blk*blk*(.35+.65*blk),pow(max(blk,.0001),1.55),uSous*.75)*ao*(1.-.80*min(1.,s*dot(uAmb,vec3(.5))))+uMin*ao*mix(1.,.72+.56*(N.y*.5+.5)+.22*abs(N.x),uSous); return alb*l+alb*em*1.5; }
vec3 fogit(vec3 c, vec3 rel){ float d=length(rel); vec3 dir=rel/max(d,.001); float f=smoothstep(uFogP.x,uFogP.y,length(rel.xz)); f=max(f,1.-exp(-d*uFogP.z)); vec3 fc=uFogP.w>.5?uHor:skyCol(vec3(dir.x,max(dir.y,0.)*.6,dir.z));
  if(uMist>.0001){ float a=exp(-max(uCam.y-51.,0.)*.13), b=exp(-max(uCam.y+rel.y-51.,0.)*.13); f=max(f,1.-exp(-d*uMist*(a+b)*.5)); } return mix(c,fc,clamp(f,0.,1.)); }
// trait net : d distance, w demi-largeur, aa taille d'un pixel
float trait(float d, float w, float aa){ return 1.-smoothstep(w-aa*.6,w+aa*.6,d); }
float h11(float n){ return fract(sin(n*127.1)*43758.5453); }
// âme claire de la feuille, vue par la tranche
vec3 ame(vec3 alb){ return mix(vec3(.90,.87,.80),alb,.30); }
${GRADE}
vec3 tone(vec3 c){ return uPost>.5?min(c,vec3(24.)):grade(c); }
`;

export const FOLD = /* glsl */`
uniform vec4 uFold; uniform float uFoldT; uniform vec3 uCam;
float gFo=1., gSt=0.;
vec3 foldPos(vec3 w){ if(uFoldT<=0.) return w; bool X=uFold.x<.5; float c=X?w.x:w.z, a=uFold.y, b=uFold.z, L=b-a, t=uFoldT;
  if(c>a){ if(c>=b) c-=L*t; else { float u=fract((c-a)/8.); float tri=1.-abs(u*2.-1.); float k=1.-t; float ar=sqrt(max(0.,1.-k*k)), near=(X?uCam.x:uCam.z)<a?c-a:b-c; float up=ar*(4.+5.5*exp(-near/11.))*(1.-smoothstep(.86,1.,t)); gFo=1.+(u<.5?.22:-.38)*ar+smoothstep(.9,1.,tri)*1.1*step(.02,t); gSt=1.; w.y+=tri*up; c=a+(c-a)*k; } }
  if(X) w.x=c; else w.z=c; return w; }
`;

export const SHADOWF = /* glsl */`
uniform highp sampler2DShadow uShadow; uniform mat4 uShadowM; uniform float uShadowOn;
float shadowAt(vec3 w, vec3 N){ if(uShadowOn<.5) return 1.; vec4 p=uShadowM*vec4(w+N*.09,1.); vec3 q=p.xyz*.5+.5; vec2 e=abs(p.xy); float edge=max(e.x,e.y); if(edge>.98||q.z>1.) return 1.; float s=0.; const float o=.55/2048.; 
  s+=texture(uShadow,vec3(q.xy+vec2(-o,-o),q.z-.0006)); s+=texture(uShadow,vec3(q.xy+vec2(o,-o),q.z-.0006)); s+=texture(uShadow,vec3(q.xy+vec2(-o,o),q.z-.0006)); s+=texture(uShadow,vec3(q.xy+vec2(o,o),q.z-.0006)); return mix(s*.25,1.,smoothstep(.85,.98,edge)); }
`;

export const TERRAIN_V = /* glsl */`
in vec4 aPos, aDat, aLit, aCol, aLum; out vec3 vLum; out vec3 vUv; out float vFo, vSt; out vec3 vW, vP, vLp; out vec4 vL; out vec3 vC; flat out vec3 vN, vS; flat out vec4 vE; flat out float vK, vG;
uniform float uTime2, uWind; uniform vec4 uHalo; ${FOLD}
const vec3 NS[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
void main(){ vec3 p=aPos.xyz/128.; vLp=p; vec3 w=(modelMatrix*vec4(p,1.)).xyz; vP=w; float st=floor(aDat.w*.25), wv=aDat.w-st*4.;
  #ifdef CUT
  if(wv>.5){ float k=(wv>1.5?.17:.045)*(.45+.75*smoothstep(-.4,1.,sin(w.x*.11+w.z*.08-uTime2*.8))); w.x+=sin(uTime2*1.7+w.x*.7+w.z*.4+w.y*.3)*k*uWind; w.z+=cos(uTime2*1.3+w.z*.8+w.x*.3)*k*uWind; }
  #endif
  float n=aDat.z, dg=step(127.5,n); n-=dg*128.; float e=floor(n*.125); n-=e*8.; vN=NS[int(n+.5)]; vE=mod(floor(vec4(e,e*.5,e*.25,e*.125)+.01),2.);
  float la=mod(aPos.w,256.); vS=vec3(st,floor(aPos.w/256.)/127.,dg); vUv=vec3(aDat.xy/16.,la); vL=aLit/255.; vLum=aLum.rgb/128.; vC=aCol.rgb/255.; vC*=vC; vK=step(253.5,aCol.a)*(1.-step(254.5,aCol.a))*step(2.5,st)+step(1.5,st)*(1.-step(2.5,st))*step(aCol.a,254.5);
  // blocs à phase : numéro 1 à 4 (ombre, lueur, puis les mêmes sous une lampe) ; les faces cachées ne servent qu'au bord du halo
  vG=0.; if(aCol.a>239.5&&aCol.a<247.5){ float a=aCol.a-240., inn=step(3.5,a); vG=a-inn*4.+1.; if(inn>.5){ vec3 cel=floor(vP-vN*.5)+.5; if(uHalo.w<=0.||distance(cel,uHalo.xyz)>uHalo.w+1.2) w=vec3(0.,-900.,0.); } }
  w=foldPos(w); vFo=gFo; vSt=gSt; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }
`;

export const TERRAIN_F = /* glsl */`
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
in vec3 vUv, vLum; in float vFo, vSt; uniform float uFoldT; in vec3 vW, vP, vLp; in vec4 vL; in vec3 vC; flat in vec3 vN, vS; flat in vec4 vE; flat in float vK, vG; uniform vec4 uHalo; out vec4 o; uniform sampler2DArray uTex, uMat; ${COMMON} ${SHADOWF}
uniform float uCrease, uWet, uDim; uniform vec3 uItemL; uniform vec4 uBand; uniform vec4 uSeamX[2], uSeamZ[2]; uniform float uSeamP;
float seamD(vec4 s, float c){ vec4 d=abs(s-c); return min(min(d.x,d.y),min(d.z,d.w)); }
void main(){ vec4 t=texture(uTex,vUv); float cutE=0.; bool held=uItemL.z>.5;
  // la bande repliée disparaît de haut en bas, le long d'un fil d'or
  #if defined(FOLDING) || defined(CUT)
  if(vSt>.5&&uFoldT>.78){ float lim=mix(118.,14.,smoothstep(.78,1.,uFoldT)); if(vP.y>lim) discard; cutE=smoothstep(2.2,0.,lim-vP.y); }
  #endif
  float cov=1., spec=0.;
  #ifdef CUT
  // l'ombre s'efface à la lumière, la lueur ne tient qu'en elle : il reste un fil, là où le bloc attend
  if(vG>.5){ float ph=mod(vG-1.,2.), lamp=step(2.5,vG); vec3 cel=floor(vP-vN*.5)+.5; float d=uHalo.w>0.?distance(cel,uHalo.xyz)-uHalo.w:9.; float inH=max(lamp,smoothstep(.18,-.18,d)), pres=ph>.5?inH:1.-inH; vec2 g=vUv.xy; float n=texture(uNoise,(abs(vN.y)>.5?vP.xz:abs(vN.x)>.5?vP.zy:vP.xy)*.31+.2).r*.6+abs(fract((g.x+g.y)*2.)-.5)*.8;
    if(n>pres*1.15){ vec2 e=min(g,1.-g); float k=min(e.x,e.y), c=max(e.x,e.y); if(k>.028||fract((g.x+g.y)*7.)>.55&&c>.16) discard; spec=ph>.5?1.:2.; } }
  vec2 tq=vUv.xy*128., q1=dFdx(tq), q2=dFdy(tq); float lod=.5*log2(max(dot(q1,q1),dot(q2,q2))+1e-6), al=t.a*(1.+clamp(lod,0.,4.)*.3);
  #ifdef A2C
  cov=clamp((al-.45)/max(fwidth(al),.02)+.5,0.,1.); if(cov<.02) discard;
  #else
  if(al<.45) discard;
  #endif
  #endif
  vec3 dx=dFdx(vLp), dy=dFdy(vLp), Ng=cross(dx,dy); Ng*=inversesqrt(max(dot(Ng,Ng),1e-24)); float st=vS.x; bool plant=st>2.5, foli=st>1.5&&st<2.5; vec3 alb=t.rgb*vC; vec2 f=vUv.xy; float px=max(length(dx),length(dy));
  // les deux pans du quad : un ton chacun, un trait clair sur le pli
  float side, dd; if(vK>.5){ side=step(.5,f.x); dd=abs(f.x-.5)*.4; } else if(vS.z>.5){ side=step(f.x,f.y); dd=abs(f.x-f.y)*.7071; } else { side=step(1.,f.x+f.y); dd=abs(f.x+f.y-1.)*.7071; }
  float near=1.-smoothstep(.03,.14,px), hs=h11(vS.y*7.13+side*.37+.11)-.5; alb*=1.+hs*(st<.5?.045:foli?.26:plant?.10:.13); if(vK>.5) alb*=mix(.90,1.06,side);
  vec2 q=abs(vN.y)>.5?vP.xz:abs(vN.x)>.5?vP.zy:vP.xy; if(vK>.5||held) q=f+vS.y*9.; vec4 fb=texture(uNoise,q*1.15), fc=texture(uNoise,q*.23+.37); alb*=1.+(fb.a-.5)*.20*near+(fc.r-.5)*.09;
  if(st>.5) alb=mix(alb,ame(alb)*1.02,trait(dd,.0065,px)*(plant?.30:foli?.30:.24*step(.55,h11(vS.y*3.7+.3)))*near);
  // bords coupés : l'âme du papier apparaît, puis une ombre d'épaisseur
  vec4 dE=vec4(1.-f.y,1.-f.x,f.y,f.x)+(1.-vE)*9.; float de=min(min(dE.x,dE.y),min(dE.z,dE.w)), wd=(st<.5?.019:.012)+fc.r*.012; { float c=trait(de,wd,px)*(st<.5?.80:.55)*(1.-smoothstep(.05,.30,px)); alb*=1.-.13*exp(-max(de-wd,0.)*16.)*near; alb=mix(alb,ame(alb),c); }
  if(st<.5&&vK<.5){ float d=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); alb*=1.-.16*trait(d,.005,px)*near; }
  float ao=vL.z, gl=0., em=0.; vec3 N=Ng;
  #ifdef RELIEF
  { vec4 m=texture(uMat,vUv); gl=m.b; em=m.a*m.a; if(vK<.5){ vec3 n=vec3(m.xy*2.-1.,0.); vec2 u1=dFdx(vUv.xy), u2=dFdy(vUv.xy); vec3 a=cross(dy,Ng), b=cross(Ng,dx); vec3 T=a*u1.x+b*u2.x, B=a*u1.y+b*u2.y; float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20)); N=normalize((T*n.x+B*n.y)*k*(foli?.55:.95)+Ng*sqrt(max(1.-dot(n.xy,n.xy),.04))); } }
  #endif
  float sh=shadowAt(vW,plant?vec3(0.,.8,0.):Ng); if(plant) N=normalize(N*.75+vec3(0.,.55,0.)); else if(foli) N=normalize(N+vec3(0.,.12,0.));
  vec2 LL=mix(vL.xy,uItemL.xy,uItemL.z); if(!held){ float tq=torchAt(vW,N); gLum=mix(vLum,gLum,tq*tq/(tq*tq+LL.y*LL.y+.0004)); LL.y=max(LL.y,tq); sh*=cloudSh(vW); }
  vec3 V=normalize(uCam-vW); float skl=smoothstep(.45,.95,LL.x), pud=0.;
  #ifdef RELIEF
  // sous la pluie, la feuille boit l'eau, fonce, et des flaques se forment
  if(uWet>.01&&!held&&LL.x>.85&&vK<.5){ float up=smoothstep(.6,.9,Ng.y), n=texture(uNoise,vP.xz/27.).g*.7+texture(uNoise,vP.xz/7.).r*.3; pud=up*smoothstep(.54,.56,n)*smoothstep(.25,.8,uWet); alb*=1.-uWet*(.20+.16*pud); gl=mix(max(gl,uWet*(.16+.2*up)),.8,pud);
    vec2 g=vP.xz*1.7, i=floor(g), f=fract(g)-.5; float h=fract(sin(dot(i,vec2(12.9,78.2)))*4375.5), q=fract(uTime*1.3+h), r=length(f), w=sin((r-q*.55)*42.)*smoothstep(.09,0.,abs(r-q*.5))*(1.-q); N=normalize(mix(N,vec3(0.,1.,0.)+vec3(f.x,0.,f.y)/max(r,.05)*w*.35,pud*.94)); }
  #endif
  vec3 c=shade(alb,N,LL.x,LL.y,ao,sh,vL.w)*min(vFo,1.35);
  // papier fin à contre-jour
  if(st>1.5){ float bk=max(dot(-V,uSunDir),0.); bk*=bk; c+=alb*uSunCol*skl*(foli?.35+.65*sh:sh)*(.10+.62*bk*bk); }
  #ifdef RELIEF
  c+=alb*em*(1.9+.9*(1.-skl));
  if(gl>.12){ float mt=smoothstep(.92,.945,gl)*(1.-pud); vec3 Hf=normalize(V+uSunDir), sc=mix(vec3(1.),alb*1.7,mt); float nv=max(dot(N,V),0.), fr=pow(1.-nv,4.), pw=mix(9.,120.,gl*gl); c+=uSunCol*sc*pow(max(dot(N,Hf),0.),pw)*gl*gl*(pw*.012+.15)*sh*skl*1.4; float e=smoothstep(.45,1.,gl)*(.14+.30*mt+.5*fr); if(e>.01){ vec3 R=reflect(-V,N); R.y=abs(R.y); c=mix(c,(skyCol(R)*LL.x*LL.x*.95+gLum*1.1*LL.y*LL.y*.5)*sc,e*max(LL.x*LL.x,LL.y*.8)); } }
  #endif
  // sous la mer : la lumière passe entre les bandes de papier
  if(!held&&uDim<.5&&vP.y<47.9&&LL.x>.08&&uFoldT<=0.){ vec2 p=vP.xz+vP.y*uSunDir.xz; float a=sin(p.x*1.1+p.y*.6+sin(p.y*1.7+uTime*.5)*.8+uTime*.35); c+=alb*uSunCol*smoothstep(.72,.80,a)*.55*min(1.,LL.x*1.6)*max(N.y,.2)*smoothstep(47.9,47.2,vP.y); }
  if(spec>.5) c=spec<1.5?vec3(1.5,.95,.34):vec3(.62,.52,.95)*(.35+.65*max(vL.x*.6,.3));
  c=mix(c,vec3(1.25,1.2,1.08)*(uAmb+uSunCol*.5),clamp((vFo-1.35)*1.1,0.,.75)); c+=vec3(1.8,1.1,.35)*cutE;
  // pliures du monde, couture dorée et bande à replier
  if(!held&&(Ng.y>.5||uCrease>0.||uBand.w>0.)){ vec2 nx=step(vec2(.5),abs(vN.xz))*99.; vec2 g=abs(fract(vP.xz/16.+.5)-.5)*16.+nx; float ln=min(g.x,g.y); if(uCrease>0.){ float dash=step(.35,fract((g.x<g.y?vP.z:vP.x)*1.)); c=mix(c,vec3(1.,.93,.7)*1.4,(1.-smoothstep(.03,.075,ln))*.75*uCrease*dash); }
    float sd=min(min(seamD(uSeamX[0],vP.x),seamD(uSeamX[1],vP.x))+nx.x,min(seamD(uSeamZ[0],vP.z),seamD(uSeamZ[1],vP.z))+nx.y); if(sd<.5){ float st=1.-smoothstep(.04,.1,sd); c=mix(c,vec3(1.9,1.2,.38)*(.8+.2*sin(uTime*2.+vP.x+vP.z)),st*uSeamP); c+=vec3(.5,.3,.08)*(1.-smoothstep(0.,.5,sd))*.35*uSeamP; } }
  if(uBand.w>0.&&!held){ float q=uBand.x<.5?vP.x:vP.z; if(q>uBand.y&&q<uBand.z){ float h=step(.5,fract((vP.x+vP.z+vP.y)*.25-uTime*.35)); c=mix(c,vec3(1.5,.55,.3),uBand.w*(.07+.15*h)); } float qe=min(abs(q-uBand.y),abs(q-uBand.z))+(uBand.x<.5?step(.5,abs(vN.x)):step(.5,abs(vN.z)))*99.; c=mix(c,vec3(1.7,.8,.35),(1.-smoothstep(.05,.12,qe))*uBand.w); }
  o=vec4(tone(fogit(c,vW-uCam)),cov); }
`;

export const WATER_V = /* glsl */`
in vec4 aPos, aDat, aLit, aCol, aLum; out vec3 vLum; out vec3 vUv, vW, vP; out vec4 vL; out float vShore; flat out float vK; flat out vec3 vN; out float vSt; ${FOLD} uniform float uTime2;
const vec3 NS[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
void main(){ vec3 p=aPos.xyz/128.; vec3 w=(modelMatrix*vec4(p,1.)).xyz; vP=w; vK=aCol.a; vShore=1.-aCol.r/255.; float n=mod(aDat.z,8.); vN=NS[int(n+.5)]; vUv=vec3(aDat.xy/16.,mod(aPos.w,256.)); vL=aLit/255.; vLum=aLum.rgb/128.;
  if(mod(aDat.w,4.)>2.5){ w.y+=(sin(w.x*.9+uTime2*1.1)+cos(w.z*1.1-uTime2*.9)+sin((w.x+w.z)*.55+uTime2*.7))*.05*(1.-.6*vShore)-.03; }
  w=foldPos(w); vSt=gSt; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }
`;

// la mer : des bandes de papier découpées en vagues, posées l'une sur l'autre, qui glissent
export const MER = /* glsl */`
uniform vec3 uWater;
float front(float k, float u, float s, float am){ float h=h11(k*.713+s*3.1), x=(u/(2.7+h*1.1)+h*7.+uTime*(.05+.05*h)*(h>.5?1.:-1.)); float a=1.-abs(sin(x*3.14159)); return (k+1.)+am*(a*.95-.28)+.16*sin(uTime*.55+k*1.9); }
// renvoie teinte (0..1), arête, ombre
vec3 bandes(vec2 p, float S, float px){ vec2 r=mat2(.92,.39,-.39,.92)*p; float u=r.x/S*2., v=r.y/S, k0=floor(v), pv=px/S; r=vec2(0.); float ton=0., ar=0., om=0.; 
  for(float i=-1.;i<2.;i++){ float k=k0+i, d=front(k,u,S,.55)-v; if(d>0.){ float q=v-front(k-1.,u,S,.55); ton=h11(k*.37+S); ar=trait(d,.045,pv)*(1.-smoothstep(.10,.55,pv)); om=exp(-max(q,0.)*5.5)*(1.-smoothstep(.15,.7,pv)); break; } } return vec3(ton,ar,om); }
vec3 merCol(vec2 p, float dep, float px, float dist, out float arete){
  vec3 A=bandes(p,2.1,px); float mixF=smoothstep(26.,64.,dist); vec3 Bb=bandes(p+17.,9.5,px); vec3 q=vec3(mix(A.x,Bb.x,mixF),max(A.y*(1.-mixF),Bb.y*.7*smoothstep(.55,1.,mixF)),max(A.z*(1.-mixF),Bb.z*.8*smoothstep(.3,1.,mixF)));
  // fonds en courbes de niveau : chaque marche est une feuille plus sombre
  float n=texture(uNoise,p/31.).r-.5, dz=clamp(dep/1.9+n*1.1,0.,3.99), L=floor(dz), fr=fract(dz), aa=max(fwidth(dz),.001), ct=(1.-smoothstep(0.,aa*1.5+.02,fr))*step(.5,L)*step(aa,.35), cs=exp(-fr*9.)*step(.5,L)*step(aa,.5); float s=L/3.;
  vec3 cl=mix(uWater*vec3(1.55,1.38,1.18)+vec3(.05,.07,.05),uWater*vec3(.42,.52,.74),pow(s,.75)); cl*=.86+.30*q.x; cl*=1.-.34*q.z-.16*cs; arete=max(q.y*.62,ct*.4); return mix(cl,vec3(.80,.90,.90),arete); }
`;

export const WATER_F = /* glsl */`
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow; in vec3 vUv, vW, vP, vLum; in vec4 vL; in float vShore; flat in float vK; flat in vec3 vN; in float vSt; uniform float uFoldT; out vec4 o; uniform sampler2DArray uTex, uMat; ${COMMON} ${SHADOWF} ${MER} uniform float uNight;
void main(){ if(vSt>.5&&uFoldT>.9) discard; vec3 rel=vW-uCam, V=normalize(rel); vec3 dx=dFdx(vP), dy=dFdy(vP); float px=max(length(dx),length(dy));
  if(vK>40.&&vK<60.){ // voile de passage : rosace de papier de soie qui tourne
    vec2 q=vec2(vP.x+vP.z,vP.y); vec4 n=texture(uNoise,q*.11+vec2(uTime*.04,-uTime*.1)); float r=n.r*1.3+q.y*.16-uTime*.22, k=floor(r*3.), f=fract(r*3.); vec3 c=mix(vec3(.20,.09,.66),vec3(.30,.95,1.20),h11(k*.31)); c*=1.-.35*exp(-f*6.); c=mix(c,vec3(1.8,1.3,.6),trait(f,.05,fwidth(r)*3.)*.8); o=vec4(tone(c*(.62+.40*uNight)),.93); return; }
  if(vK>90.&&vK<110.){ // encre vive : couches de papier noir à liseré irisé
    vec2 q=vP.xz; vec4 n=texture(uNoise,q/41.+uTime*vec2(.004,.003)), m=texture(uNoise,q/23.+n.rg*.35-uTime*vec2(.004,.006)); float r=(m.r*.6+n.g*.5)*5., k=floor(r), f=fract(r); vec3 c=mix(vec3(.05,.02,.12),vec3(.22,.08,.52),h11(k*.77))*(1.-.4*exp(-f*7.)); c+=(.55+.45*cos(6.28*(k*.17+vec3(0.,.33,.67))))*trait(f,.045,fwidth(r))*.9; o=vec4(tone(fogit(c,rel)),.98); return; }
  if(vK>140.&&vK<160.){ // cire en fusion : plaques sombres qui dérivent sur un fond de braise, bulles et veines claires
    vec2 q=abs(vN.y)>.5?vP.xz:vec2(vP.x+vP.z,vP.y+uTime*1.1); vec2 d=vec2(sin(uTime*.05),cos(uTime*.04))*2.; vec4 n=texture(uNoise,q/19.+d*.05), m=texture(uNoise,q/9.+(n.rg-.5)*.5+vec2(uTime*.008,-uTime*.006)); float e=m.b, pl=smoothstep(.34,.42,e+(n.r-.5)*.5), pu=.5+.5*sin(uTime*.7+n.g*9.);
    vec3 c=mix(vec3(3.4,1.35,.20),vec3(1.9,.42,.05),smoothstep(.10,.34,e)); c=mix(c,vec3(.42,.055,.018)*(1.+.8*pu*(n.g)),pl); c+=vec3(1.6,.55,.06)*trait(abs(e+(n.r-.5)*.5-.38),.018,fwidth(e)+.01); if(abs(vN.y)<.5) c*=1.15; o=vec4(tone(fogit(c,rel)),1.); return; }
  if(vK>250.&&texture(uTex,vUv).a<.99){ gLum=vLum; // glace : papier calque
    vec4 t=texture(uTex,vUv); vec4 m=texture(uMat,vUv); vec3 N=normalize(vN+vec3(m.x-.5,0.,m.y-.5)*.8*abs(vN.y)); float fr=pow(1.-max(dot(-V,N),0.),4.); vec3 R=reflect(V,N); R.y=abs(R.y); vec3 c=mix(shade(t.rgb,N,vL.x,vL.y,vL.z,shadowAt(vW,vN),0.),skyCol(R)*vL.x,.10+.4*fr); o=vec4(tone(fogit(c,rel)),mix(.82,.97,fr)); return; }
  float dist=length(rel), dep=vL.w*8.; bool top=vN.y>.5, under=V.y>0.&&top; vec3 N=vN; if(top){ N=normalize(cross(dx,dy)); if(N.y<0.) N=-N; N=normalize(N*vec3(1.8,1.,1.8)); }
  float sh=shadowAt(vW,vec3(0.,1.,0.))*cloudSh(vW), tq=torchAt(vW,vec3(0.,1.,0.)), bl=max(vL.y,tq), ar=0.; gLum=mix(vLum,gLum,tq*tq/(tq*tq+vL.y*vL.y+.0004)); vec3 alb=top?merCol(vP.xz,dep,px,dist,ar):uWater*vec3(.8,.9,.95);
  float grain=texture(uNoise,vP.xz*.9).a-.5; alb*=1.+grain*.12*(1.-smoothstep(.02,.12,px)); float al=mix(.72,.965,smoothstep(.4,3.4,dep)); al=max(al,ar*.95);
  // écume : un liseré de papier déchiré le long des rives
  if(top){ float n=texture(uNoise,vP.xz/5.1+uTime*.006).g*.6+texture(uNoise,vP.xz/1.7).a*.4, s=vShore*1.15+(n-.5)*.55+.07*sin(uTime*.8+vP.x*.35+vP.z*.3), aw=fwidth(s)+.01, f=smoothstep(.80-aw,.80+aw,s), g=smoothstep(.52-aw,.52+aw,s)*(1.-smoothstep(.62-aw,.62+aw,s)); float om=smoothstep(.62,.80,s)*(1.-f); alb*=1.-.30*om; alb=mix(alb,vec3(.95,.95,.92),max(f,g*.55)); al=max(al,max(f,g*.7)*.98); }
  vec3 c=shade(alb,N,vL.x,bl,1.,sh,0.);
  if(under){ c=mix(c*.8,skyCol(vec3(V.x,max(V.y,.05),V.z))*.8*vL.x,.45); al=.80; }
  // papier satiné : un voile de ciel au ras de l'eau, un éclat sur les plis tournés vers le soleil
  else if(top){ float fr=pow(1.-max(dot(-V,N),0.),4.); vec3 R=reflect(V,N); R.y=abs(R.y)+.02; R=normalize(R); c=mix(c,skyCol(R)*(.12+.88*vL.x),fr*.42); float g=pow(max(dot(R,uSunDir),0.),36.); c+=uSunCol*g*(.35+1.1*ar)*sh*vL.x; }
  o=vec4(tone(fogit(c,rel)),al); }
`;

export const ENT_V = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
out vec3 vC, vW, vO, vNo; out float vA; out vec3 vNn; in vec4 aBar; out vec4 vB; ${FOLD}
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
 vec3 transformed=position; vec3 objectNormal=normal; vO=position; vNo=abs(normal); vB=aBar;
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

export const ENT_F = /* glsl */`
precision highp float; precision highp sampler2DShadow; in vec3 vC, vW, vO, vNo; in float vA; in vec3 vNn; in vec4 vB; out vec4 o; ${COMMON} ${SHADOWF} uniform vec2 uL; uniform vec3 uTint, uLum; uniform vec4 uFlash; uniform float uAlpha, uFogOn;
void main(){ vec3 N=normalize(vNn); if(!gl_FrontFacing) N=-N; vec3 alb=vC; if(vA<.75) alb*=uTint*1.25; float mx=max(alb.r,max(alb.g,alb.b)), mn=min(alb.r,min(alb.g,alb.b)); float em=smoothstep(.72,.95,mx)*smoothstep(.75,.97,(mx-mn)/max(mx,.001))*uFlash.w;
  vec2 pu=vNo.x>vNo.y&&vNo.x>vNo.z?vO.zy:vNo.y>vNo.z?vO.xz:vO.xy; float pap=texture(uNoise,pu*1.6).a-.5, pap2=texture(uNoise,pu*.45).r-.5; alb*=1.+(pap*.30+pap2*.14)*(1.-em);
  // pliures : distance (en mètres) à l'arête la plus proche ; le papier blanchit là où il a été plié
  if(vB.w>.5){ float d=max(min(vB.x,min(vB.y,vB.z)),0.), px=max(length(dFdx(vO)),length(dFdy(vO))), k=trait(d,.0075,px)*(1.-smoothstep(.012,.05,px)); alb*=1.-.10*exp(-d*60.)*(1.-em); alb=mix(alb,ame(alb),k*.50*(1.-em)); alb*=1.+(h11(vB.w*.137)-.5)*.10; }
  gLum=uLum; vec3 Ve=normalize(uCam-vW); vec3 c=shade(alb,N,uL.x,max(uL.y,uFogOn>.5?torchAt(vW,N):0.),1.,shadowAt(vW,N),em*1.5); float bk=max(dot(-Ve,uSunDir),0.); c+=alb*uSunCol*uL.x*uL.x*(.05+.35*bk*bk*bk); float rim=pow(1.-max(dot(N,Ve),0.),3.); c+=uAmb*rim*uL.x*uL.x*.20*(.4+alb); c=mix(c,uFlash.rgb*2.,step(.01,uFlash.r+uFlash.g+uFlash.b)*.55); if(uFogOn>.5) c=fogit(c,vW-uCam); o=vec4(tone(c),uAlpha); }
`;

export const FAR_V = /* glsl */`
in vec4 aCol; flat out vec4 vC; out vec3 vW, vP; out float vSt; ${FOLD}
void main(){ vC=aCol; vC.rgb*=vC.rgb; vP=position; vec3 w=position; w.y-=.9; w=foldPos(w); vSt=gSt; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }
`;
export const FAR_F = /* glsl */`
precision highp float; flat in vec4 vC; in vec3 vW, vP; in float vSt; out vec4 o; ${COMMON} ${MER} uniform float uFoldT; uniform highp sampler2D uMask;
float have(vec2 p){ ivec2 q=ivec2(floor(p/16.)); return texelFetch(uMask,q&63,0).r; }
void main(){ vec3 rel=vW-uCam; vec2 dr=normalize(rel.xz+1e-4); if(have(vP.xz)>.5&&have(vP.xz+dr*2.5)>.5||vSt>.5&&uFoldT>.9) discard; vec3 c, dx=dFdx(vW), dy=dFdy(vW);
  if(vC.a<.5){ vec3 V=normalize(rel); float ar, px=max(length(dx),length(dy)); vec3 alb=merCol(vP.xz,7.5,px,length(rel),ar); float fr=pow(1.-max(-V.y,0.),4.); c=mix(shade(alb,vec3(0.,1.,0.),1.,0.,1.,cloudSh(vW),0.),skyCol(reflect(V,vec3(0.,1.,0.))),fr*.42); }
  else { vec3 N=normalize(cross(dx,dy)); if(dot(N,rel)>0.) N=-N; c=shade(vC.rgb*(.92+.16*texture(uNoise,vP.xz/57.).g),N,1.,0.,1.,cloudSh(vW),0.); }
  o=vec4(tone(fogit(c,rel)),1.); }
`;

// un seul grand triangle : pas de couture dans les traits fins
export const SKY_V = `out vec3 vD; void main(){ vD=transpose(mat3(viewMatrix))*vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.); gl_Position=vec4(position.xy,1.,1.); }`;
export const SKY_F = /* glsl */`
precision highp float; in vec3 vD; out vec4 o; ${COMMON} uniform float uNight, uDim, uMount, uAur; uniform vec3 uMoonDir, uDisc;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
// une rangée de montagnes pliées : x distance à la crête, y pan (gauche/droite), z calotte, w numéro
vec4 rangee(float az, float y, float per, float s, float H){ float x=az/6.2831853*per, i0=floor(x); vec4 b=vec4(-9.,0.,0.,0.);
  for(float j=-1.;j<2.;j++){ float id=i0+j, w=mod(id,per)*.713+s*31., a=h11(w), c=id+.5+(h11(w+5.)-.5)*.55, h=H*(.50+.50*a), l=.70+.40*h11(w+9.), u=x-c, e=h*(1.-abs(u)/l)-y; if(e>b.x){ float dn=1.-y/h; b=vec4(e,u-(a-.5)*dn*.42,step(dn,.27+.09*abs(fract(u*7.+a)-.5)*2.)*step(.35,a),a); } } return b; }
void main(){ vec3 d=normalize(vD); float px=fwidth(d.y)+1e-5; vec3 c=skyCol(d); float az=atan(d.z,d.x)+3.14159265; float day=1.-uNight;
  // le ciel est une boîte de papier découpé : des feuilles concentriques autour de l'astre
  if(uDim<.5){ vec3 s=uNight>.5?uMoonDir:uDisc; float r=acos(clamp(dot(d,s),-1.,1.)); float w=.010*sin(az*5.+r*3.)+.006*sin(az*11.+1.7), q=(sqrt(r)*1.05+w)*4.9, k=floor(q), f=fract(q), aq=fwidth(q)+1e-4, vis=smoothstep(.02,.26,d.y); float ton=(h11(k*.61+.2)-.5)*.05+(2.6-k)*.035; c*=1.+(ton*(1.+uNight*1.2)-.10*exp(-f*6.5))*vis; c+=(uAmb*.07+uGlow*.05)*trait(f,.010,aq)*vis; }
  // étoiles pliées, pendues à un fil
  if(uNight>.01&&d.y>.03){ vec2 p=vec2(az*9.,d.y*13.); vec2 i=floor(p), f=fract(p)-.5; float r=h2(i); if(r>.66){ vec2 ctr=vec2(h2(i+3.)-.5,h2(i+7.)-.5)*.55, q=(f-ctr)*vec2(sqrt(max(1.-d.y*d.y,.05)),1.); float sz=.05+.07*h2(i+11.), a=atan(q.y,q.x)+r*6., R=length(q), k=abs(fract(a/6.2831853*5.)-.5)*2., e=mix(sz,sz*.42,k), pa=fwidth(R)+1e-4; float tw=.7+.3*sin(uTime*1.6+r*90.); float sd=step(.5,fract(a/6.2831853*5.)); c=mix(c,mix(vec3(1.25,1.02,.62),vec3(1.6,1.42,1.),sd)*tw,trait(R,e,pa)*uNight*smoothstep(.02,.18,d.y)); c+=vec3(.30,.30,.36)*trait(abs(q.x),.004,pa)*step(0.,q.y)*uNight*.35*smoothstep(.02,.18,d.y); } vec2 p2=vec2(az*30.,d.y*42.), i2=floor(p2), f2=fract(p2)-.5; float r2=h2(i2+5.); if(r2>.90) c+=vec3(1.,.93,.75)*max(0.,1.-length(f2)*7.)*uNight*smoothstep(.02,.2,d.y); }
  // soleil plié à seize pans, avec sa couronne et son fil
  if(uDim<.5){ vec3 s=uDisc, u=normalize(cross(vec3(0.,.02,1.),s)), v=cross(s,u); float z=dot(d,s); if(z>.6&&s.y>-.2){ vec2 p=vec2(dot(d,u),dot(d,v))/z*7.6; float r=length(p), pa=fwidth(r)+1e-4, a=atan(p.y,p.x)+uTime*.02, on=smoothstep(-.12,.02,s.y)*day; float n1=a/6.2831853*16., k1=abs(fract(n1)-.5)*2., s1=step(.5,fract(n1)), n2=n1+.5, k2=abs(fract(n2)-.5)*2., s2=step(.5,fract(n2)); vec3 warm=mix(vec3(1.9,1.12,.42),vec3(2.1,1.05,.45),uGlow.r-.5);
      float R2=mix(1.22,.90,k2); c*=1.-.16*on*exp(-max(r-R2,0.)*9.)*step(R2,r); c=mix(c,mix(warm*.80,warm*1.02,s2),trait(r,R2,pa)*on); float R1=mix(1.0,.66,k1); c=mix(c,c*.86,exp(-max(r-R1,0.)*14.)*step(R1,r)*on*step(r,1.25)); c=mix(c,mix(vec3(2.0,1.42,.66),vec3(2.35,1.86,1.05),s1),trait(r,R1,pa)*on); c=mix(c,vec3(2.5,2.15,1.45),trait(r,.40,pa)*on); } }
  // lune en croissant, deux feuilles décalées
  if(uNight>.02){ vec3 s=uMoonDir, u=normalize(cross(vec3(0.,.02,1.),s)), v=cross(s,u); float z=dot(d,s); if(z>.6){ vec2 p=vec2(dot(d,u),dot(d,v))/z*8.6; float r=length(p), pa=fwidth(r)+1e-4, r2=length(p-vec2(.36,.20)); float m=trait(r,.86,pa)*(1.-trait(r2,.68,pa)); c*=1.-.22*uNight*exp(-max(r-.86,0.)*7.)*step(.86,r); float f=step(p.x*.6+p.y,-.1); c=mix(c,mix(vec3(1.35,1.28,1.08),vec3(1.05,1.03,1.02),f),m*uNight); c=mix(c,vec3(1.5,1.42,1.2),m*trait(abs(p.x*.6+p.y+.1)*.8,.012,pa)*uNight); } }
  // aurore : rubans de papier de soie
  if(uAur>.01&&d.y>.02){ vec2 p=d.xz/(d.y+.28); float n=texture(uNoise,p*.045+uTime*vec2(.0011,.0006)).r, w=texture(uNoise,p*.13+vec2(uTime*.003,n)).g; float b=pow(max(0.,1.-abs(n-.52)*7.),2.), r=.45+.55*step(.5,fract((p.x+n*3.)*2.2)); vec3 a=mix(vec3(.10,.95,.62),vec3(.62,.28,1.05),smoothstep(.35,.75,w)); c+=a*b*r*(.35+.65*w)*uAur*smoothstep(.02,.22,d.y)*smoothstep(1.,.45,d.y)*.62; }
  // horizon : quatre rangées de montagnes en papier plié, chacune dans l'ombre de la suivante
  if(uMount>0.&&d.y<.30){ float sa=atan(uSunDir.z,uSunDir.x)+3.14159265, cote=sin(sa-az)>0.?1.:0., y=max(d.y,0.); for(int i=0;i<4;i++){ float fi=float(i); vec4 r=rangee(az,y,11.+fi*6.,fi+1.,.200-.044*fi); if(r.x>-.05){ c*=1.-.24*exp(-max(-r.x,0.)*60.)*step(r.x,0.); }
    if(r.x>0.){ float pan=abs(step(0.,r.y)-1.+cote); vec3 m=mix(uZen,uHor,.30+.16*fi)*vec3(.98,.97,1.02); m*=mix(.80,1.10,pan)*(1.+(r.w-.5)*.10); m=mix(m,(uAmb*.75+uSunCol*.40)*mix(.76,1.08,pan)*.86+uHor*.12,r.z*.85*step(fi,1.5)); if(i>1) m=mix(m,m*vec3(.86,1.04,.92),.6); m=mix(m,m*1.18+uAmb*.10,max(trait(r.x,.0011,px*1.2),trait(abs(r.y)*.05,.0006,px*1.2)*.7)); c=mix(m,uHor,smoothstep(.060-.006*fi,.0,y)*.90); } } }
  if(d.y<0.) c=mix(c,uHor,smoothstep(0.,-.05,d.y));
  if(uDim>2.5&&uDim<3.5&&d.y>.015){ // rayonnages sans fin, bougies au loin
    float R=26., Y=1.-exp(-d.y*2.1); vec2 q=vec2(az/6.2831853*R*3.,Y*13.), i=floor(q), f=fract(q); float w=h2(i), n=floor(f.x*9.), t=h2(vec2(n+i.x*9.,i.y)); float plank=step(.88,f.y)+step(.965,f.x), H=.62+.3*t; vec3 b=mix(vec3(.30,.09,.06),mix(vec3(.08,.13,.22),vec3(.30,.20,.07),step(.6,t)),step(.33,t))*(.6+.6*h2(vec2(t,n))); vec3 m=mix(b*step(f.y,H),vec3(.13,.07,.04),clamp(plank,0.,1.)); m*=.55+.75*smoothstep(0.,.25,f.y)*step(f.y,H); m=m*(uHor*1.1+.12); if(w>.90){ float c2=max(0.,1.-length((f-vec2(.5,.3))*vec2(1.,.8))*2.1); m+=vec3(1.5,.75,.24)*c2*c2*(.8+.2*sin(uTime*3.+w*60.)); } c=mix(c,m,smoothstep(.012,.07,d.y)*mix(.80,.10,smoothstep(.12,.85,d.y))); }
  if(uDim>1.5&&uDim<2.5){ vec2 g=abs(fract(vec2(az*8.,d.y*12.))-.5); float l=smoothstep(.47,.5,max(g.x,g.y)); c=mix(c,vec3(.62,.72,.88),l*.28*smoothstep(.02,.2,abs(d.y))); }
  if(uDim>3.5){ // le théâtre : une grande toile éclairée par derrière, des lés cousus, des collines découpées, le rideau tout en haut
    vec3 s=uDisc, u=normalize(cross(vec3(0.,.02,1.),s)), v=cross(s,u); float z=dot(d,s), r=acos(clamp(z,-1.,1.)), y=max(d.y,0.); float q=r*5.2, k=floor(q), f=fract(q); c*=1.+(1.6-k)*.045-.09*exp(-f*8.)*step(k,6.); c+=(uGlow*.35+.12)*exp(-r*r*3.2);
    if(z>.3){ vec2 p=vec2(dot(d,u),dot(d,v))/z*5.4; float R=length(p), pa=fwidth(R)+1e-4; c=mix(c,c*.90,exp(-max(R-1.,0.)*10.)*step(1.,R)); c=mix(c,uHor*1.25+vec3(.75,.68,.5),trait(R,1.,pa)); c=mix(c,uHor*1.1+vec3(1.1,1.02,.82),trait(R,.72,pa)); }
    vec2 g=vec2(az/6.2831853*22.,d.y*5.); float l=trait(abs(fract(g.x)-.5),.012,fwidth(g.x)+1e-4)*step(.12,y)+.5*trait(abs(fract(g.y)-.5),.010,fwidth(g.y)+1e-4)*step(.12,y); c*=1.-.13*min(l,1.); float n=texture(uNoise,vec2(az*3.,d.y*9.)).a-.5; c*=1.+n*.10;
    for(int i=0;i<3;i++){ float fi=float(i), n1=.5+.5*sin(az*(3.+fi*2.)+fi*2.1), n2=.5+.5*sin(az*(11.+fi*4.)+fi), h=.135-.036*fi+.055*n1*(1.-.2*fi)+.012*n2; float t=az*(30.+fi*14.), tc=floor(t), th=h11(tc+fi*7.); if(th>.45) h+=max(0.,.030*th-abs(fract(t)-.5)*.085*(1.+.35*step(.5,fract((h-y)*70.)))); float e=h-y; vec3 m=mix(uZen,uHor,.42+.17*fi)*(.90+.05*fi); c*=1.-.20*exp(-max(-e,0.)*70.)*step(e,0.); c=mix(c,m,trait(-e,0.,px)); c=mix(c,uHor,smoothstep(.055,.0,y)*.55); }
    float w=abs(sin(az*7.)), bas=.80-.075*w, a=y-bas; if(a>-.06){ float pli=.5+.5*sin(az*84.); vec3 R2=vec3(.42,.035,.045)*(.45+.75*pli)*(uAmb*1.2+uSunCol*.25+.1); c*=1.-.35*exp(-max(-a,0.)*50.)*step(a,0.); c=mix(c,mix(vec3(1.,.62,.18)*(uAmb+uSunCol*.35),R2,step(.014,a)),smoothstep(-px,px,a)); } }
  o=vec4(tone(c),1.); }
`;

// nuages : trois feuilles découpées, suspendues à deux fils
export const NUAGE_V = /* glsl */`out vec2 vQ; flat out float vH; out vec3 vW; uniform vec3 uCam; uniform float uTime;
void main(){ vec3 o=instanceMatrix[3].xyz; float L=760., s=length(instanceMatrix[0].xyz); vH=fract(o.x*.137+o.z*.071); o.x+=uTime*1.1; o.xz=mod(o.xz-uCam.xz+L*.5,L)-L*.5+uCam.xz; vec3 f=uCam-o; f.y*=.55; f=normalize(f); vec3 r=normalize(cross(vec3(0.,1.,0.),f)), u=cross(f,r);
  vQ=vec2(position.x*2.1,position.y<0.?-.75:6.); float a=sin(uTime*.35+vH*40.)*.035; vec2 q=vQ-vec2(0.,6.); q=mat2(cos(a),-sin(a),sin(a),cos(a))*q+vec2(0.,6.); vW=o+(r*q.x+u*q.y)*s; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
export const NUAGE_F = /* glsl */`precision highp float; in vec2 vQ; flat in float vH; in vec3 vW; out vec4 o; ${COMMON} uniform float uNight;
float nu(vec2 p, float h, float w){ float d=9.; for(float j=0.;j<6.;j++){ float a=h11(j*1.7+h*13.), x=(j-2.5)*.44*w, k=1.-abs(j-2.5)*.27, r=(.24+.36*k)*(.80+.40*a); d=min(d,length(p-vec2(x,r*.55-.12))-r); } float b=-(p.y+.18); vec2 q=max(vec2(d+.10,b+.10),0.); return min(max(d+.10,b+.10),0.)+length(q)-.10; }
void main(){ vec3 rel=vW-uCam; float ds=length(rel.xz), al=0., px=fwidth(vQ.x)+1e-4; vec3 c=vec3(0.), L=uAmb*.88+uSunCol*.46, S=skyCol(normalize(rel));
  float f1=trait(abs(abs(vQ.x)-.62),.006,px)*step(.2,vQ.y)*(1.-smoothstep(2.5,6.,vQ.y))*min(1.,.02/px); c=L*.95; al=f1*.55;
  if(vQ.y<1.5) for(int i=2;i>=0;i--){ float fi=float(i), h=vH+fi*.31; vec2 q=vQ-vec2((h11(h*7.)-.5)*.75*step(.5,fi),fi*.17-.02); float d=nu(q,h,1.-.16*fi); float om=exp(-max(d,0.)*13.)*step(0.,d)*.30; if(i<2) c*=1.-om*step(.5,al); if(d<px){ float cv=1.-smoothstep(-px*.5,px*.5,d); vec3 m=mix(vec3(1.02,.99,.94),vec3(.72,.82,.92),fi*.42)*L; m=mix(m,S,fi*.16); m*=1.+(texture(uNoise,q*.7+h).a-.5)*.09; m*=.90+.16*smoothstep(-.2,.7,q.y); m=mix(m,m*1.16+uSunCol*.05,trait(-d,.016,px)); c=mix(c,m,cv); al=max(al,cv); } }
  if(al<.02) discard; float far=smoothstep(170.,370.,ds); c=mix(c,S,far*.75); o=vec4(tone(c),al*(1.-smoothstep(270.,378.,ds))*.985); }`;
