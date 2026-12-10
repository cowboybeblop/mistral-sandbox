/* =========================================================
   MOTEUR DE RENDU — squelettes articules + profondeur
   Remplace l'ancien bloc "silhouettes" + "decor"
   ========================================================= */

/* ---------- camera ---------- */
const CAM={x:0,sec:0,secY:0};
function secousse(f){CAM.sec=Math.max(CAM.sec,f)}
function majCam(){
  CAM.x=Math.sin(tick/47)*5+Math.sin(tick/17)*1.6;
  if(CAM.sec>0){CAM.sec*=.72;if(CAM.sec<.15)CAM.sec=0}
}
function plan(f,fn){
  cx.save();
  cx.translate(-CAM.x*f+(CAM.sec?jx(CAM.sec*2.2):0),CAM.sec?jx(CAM.sec*1.4):0);
  fn();cx.restore()
}

/* ---------- jambes : trajectoire de cheville + genou par IK ---------- */
function trajCheville(a,A,lev,app,cr){
  /* app = fraction du cycle passee au sol. 0,58 en marche, 0,34 en course :
     sous 0,5 les deux pieds quittent le sol — c'est la phase de vol. */
  const u=(((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI))/(2*Math.PI);
  if(u<app){const t=u/app;return[A-2*A*t,0]}
  const t=(u-app)/(1-app);
  if(!cr){
    const e=t<.5?t*t*2:1-Math.pow(1-t,2)*2;
    return[-A+2*A*e,-lev*Math.pow(Math.sin(t*Math.PI),.75)]}
  /* course : le talon part en arriere sous la fesse avant de revenir devant */
  const x=-A*Math.cos(t*Math.PI)-A*.42*Math.sin(t*Math.PI*2)*(t<.5?1:.25);
  const y=-lev*Math.sin(Math.pow(t,.72)*Math.PI);
  return[x,y]
}
function angPied(a,app,cr){               /* la pointe pousse, puis se releve */
  const u=(((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI))/(2*Math.PI);
  if(u<app){const t=u/app;return .04+t*t*(cr?.85:.45)}
  const t=(u-app)/(1-app);
  return (cr?.9:.5)*Math.pow(1-t,1.7)-(cr?.22:.12)*t*t
}
function genouIK(h,c,L1,L2,sens){
  let dx=c[0]-h[0],dy=c[1]-h[1],d=Math.hypot(dx,dy)||.001;
  if(d>L1+L2-.4){const k=(L1+L2-.4)/d;dx*=k;dy*=k;d=L1+L2-.4}
  const a=(d*d+L1*L1-L2*L2)/(2*d);
  const hh=Math.sqrt(Math.max(0,L1*L1-a*a));
  const mx=h[0]+dx/d*a,my=h[1]+dy/d*a;
  return[mx-dy/d*hh*sens,my+dx/d*hh*sens]
}

/* ---------- squelette ---------- */
/* Unites = centiemes de la hauteur. Pieds en (0,0), crane vers -95. */
function squelette(o){
  const e=o.ech, L=o.lean||0, b=o.bob||0, m=o.marche?1:0, ph=o.phase||0;
  const pl=(o.plie||0)*4.5+(o.marche?Math.abs(Math.cos(o.phase||0))*1.7:0)
           +(o.course?-Math.max(0,Math.sin((o.phase||0)*2))*4.5:0);
  const P=(x,y)=>[x*e,(y+b+pl)*e];
  const S={}, ep=o.ep||13;
  S.hanche  =P(L*2  ,-45);
  S.obi     =P(L*3.4,-54);
  S.poitrine=P(L*7  ,-69);
  S.cou     =P(L*9.5,-80);
  S.tete    =P(L*11 ,-88);
  S.epD=P(L*9+ep,-76); S.epG=P(L*9-ep,-76);     /* pointes du vetement */
  S.artD=P(L*9+ep*.60,-75); S.artG=P(L*9-ep*.60,-75);  /* articulations */
  const ec=o.ecart===undefined?7:o.ecart, CH=5;
  const cr=o.course?1:0;
  const A=cr?28:(m?17:0), lev=cr?23:(m?10:0), app=cr?.34:.58;
  const tD=trajCheville(ph,A,lev,app,cr), tG=trajCheville(ph+Math.PI,A,lev,app,cr);
  S.paD=m?angPied(ph,app,cr):0; S.paG=m?angPied(ph+Math.PI,app,cr):0;
  S.chD=[(tD[0]+ec)*e,(tD[1]-CH)*e];
  S.chG=[(tG[0]-ec)*e,(tG[1]-CH)*e];
  S.gnD=genouIK(S.hanche,S.chD,21*e,20*e,-1);
  S.gnG=genouIK(S.hanche,S.chG,21*e,20*e,-1);
  const M=o.mains||{D:[14,-56],G:[-6,-58]};
  S.mainD=P(M.D[0]+L*9,M.D[1]);S.mainG=P(M.G[0]+L*9,M.G[1]);
  const cb=(o.coude||4.5)*e;
  const coude=(a,ma,s)=>{
    const dx=ma[0]-a[0],dy=ma[1]-a[1],d=Math.hypot(dx,dy)||1;
    return[(a[0]+ma[0])/2-dy/d*cb*s,(a[1]+ma[1])/2+dx/d*cb*s]};
  S.cdD=coude(S.artD,S.mainD,1);S.cdG=coude(S.artG,S.mainG,1);
  S.e=e;return S
}

