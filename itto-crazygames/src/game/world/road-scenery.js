/* ---------- decor de la route, par plans defilants ---------- */
/* Le joueur reste au centre de l'ecran ; c'est le monde qui glisse.
   ROUTE.d est la distance parcourue, en pixels. */
const ROUTE={d:0,v:16,vmax:25,boost:0,ph:0,arret:false};
const FOULEE=11.47;   /* px parcourus par image pour une phase de course de 1 */
let ZM=1;                              /* zoom courant : pilote le nombre de copies */
function bande(f,per,fn){              /* couche qui defile et se repete */
  const D=(mode==="halte")?HA.cam:ROUTE.d;
  const dx=-(((D*f)%per)+per)%per;
  const n=Math.max(2,Math.ceil((W/ZM)/per)+2);
  cx.save();
  cx.translate(dx+(CAM.sec?jx(CAM.sec*2.2):0),CAM.sec?jx(CAM.sec*1.4):0);
  cx.translate(-Math.floor((n-2)/2)*per,0);
  for(let i=0;i<n;i++){fn();cx.translate(per,0)}
  cx.restore()
}
function planFixe(fn){                 /* couche solidaire de l'ecran */
  cx.save();
  cx.translate(CAM.sec?jx(CAM.sec*2.2):0,CAM.sec?jx(CAM.sec*1.4):0);
  fn();cx.restore()
}
function crete(pts,op,base){
  cx.beginPath();cx.moveTo(-40,base);
  pts.forEach(([x,y],i)=>i?cx.quadraticCurveTo((pts[i-1][0]+x)/2,(pts[i-1][1]+y)/2-7,x,y+jx(1))
                          :cx.lineTo(x,y+jx(1)));
  cx.lineTo(W+40,base);cx.closePath();
  cx.fillStyle=lav(op);cx.fill()
}
function touffe(x,y,h,op,vent){
  cx.globalAlpha=op;
  for(let i=0;i<5;i++){
    const a=-1.9+i*.45+Math.sin(tick*.11+x*.05)*vent*.13;
    ligne([[x,y],[x+Math.cos(a)*h*.5,y+Math.sin(a)*h*.62],
           [x+Math.cos(a)*h,y+Math.sin(a)*h*.95]],1.5,.7)}
  cx.globalAlpha=1
}
function brumeHorizon(){
  const g=cx.createLinearGradient(0,SOL-46,0,SOL+16);
  g.addColorStop(0,"rgba(232,222,197,0)");
  g.addColorStop(.55,"rgba(232,222,197,.72)");
  g.addColorStop(1,"rgba(232,222,197,0)");
  cx.fillStyle=g;cx.fillRect(0,SOL-46,W,62)
}
function vignette(){
  const g=cx.createRadialGradient(W*.5,H*.44,H*.30,W*.5,H*.46,H*1.02);
  g.addColorStop(0,lav(0));
  g.addColorStop(.72,lav(.05));
  g.addColorStop(1,lav(.20));
  cx.fillStyle=g;cx.fillRect(0,0,W,H)
}
const POUSSIERE=[];
for(let i=0;i<26;i++)POUSSIERE.push({x:Math.random()*W,y:60+Math.random()*(H-70),
  z:Math.random(),v:.25+Math.random()*1.1,r:.6+Math.random()*1.9});
function poussiere(av){
  POUSSIERE.forEach(p=>{
    if((p.z>.55)!==av)return;
    cx.globalAlpha=(.10+p.z*.30);
    tache(p.x,p.y+Math.sin(tick*.08+p.x)*3,p.r*(.5+p.z),.5);
    p.x-=p.v*(.3+p.z);if(p.x<-6){p.x=W+6;p.y=60+Math.random()*(H-70)}});
  cx.globalAlpha=1
}
const HERBES_FOND=[],HERBES_AV=[];
for(let i=0;i<34;i++)HERBES_FOND.push([12+Math.random()*(W-24),SOL+6+Math.random()*54,
  9+Math.random()*13]);
for(let i=0;i<18;i++)HERBES_AV.push([-14+Math.random()*(W+28),H+10+Math.random()*18,
  52+Math.random()*62]);

/* les cretes bouclent : premiere et derniere altitude identiques */
const CRETE1=[[0,148],[104,112],[212,142],[318,96],[430,138],[548,108],[680,148]];
const CRETE2=[[0,168],[92,142],[196,166],[300,132],[412,164],[530,140],[680,168]];
const CRETE3=[[0,186],[88,168],[190,186],[296,164],[404,188],[520,168],[680,186]];
const BOSQUET=[70,168,262,398,486,600];

function fondMonde(M){
  INV=M.inverse?1:0;PAPIER=INV?PAPIER_N:PAPIER_J;ENCRE=INV?ENCRE_N:ENCRE_J;
  if(INV){cx.fillStyle=PAPIER_N;cx.fillRect(-W*2,-H*2,W*5,H*5);cx.drawImage(papN,0,0,W,H)}
  else{cx.fillStyle=PAPIER_J;cx.fillRect(-W*2,-H*2,W*5,H*5);cx.drawImage(pap,0,0,W,H)}
}
function decorMonde(M){
  fondMonde(M);
  M.ciel();M.fond();M.proche();
  brumeHorizon();
  planFixe(()=>{
    ligne([[-W*2,SOL],[210,SOL-1],[470,SOL+1],[W*3,SOL]],1.1,.6,lav(.42));
    cx.fillStyle=lav(.045);cx.fillRect(-W*2,SOL,W*5,H*3)});
  M.sol();
  bande(1.12,680,()=>HERBES_FOND.forEach(([x,y,h])=>
    touffe(x,y,h,.16+(y-SOL)/90*.30,1)));
}
function moitie(x0,x1,fn){
  cx.save();cx.beginPath();cx.rect(x0,0,x1-x0,H);cx.clip();fn();cx.restore()
}
function decorRoute(){
  if(TR.actif){
    const bx=TR.bord();
    moitie(0,bx,()=>decorMonde(MONDES[TR.de]));
    moitie(bx,W,()=>decorMonde(MONDES[TR.vers]));
    /* liseré de rencontre entre les deux terres */
    cx.globalAlpha=.5;ligne([[bx,SOL-10],[bx+jx(3),H]],1.6,2.2,lav(.6));cx.globalAlpha=1;
    INV=(bx>212?MONDES[TR.de]:MONDES[TR.vers]).inverse?1:0;
    PAPIER=INV?PAPIER_N:PAPIER_J
  }else decorMonde(monde());
  poussiere(false)
}
function reposProche(){
  return HALTE.actif&&HALTE.type==="repos"&&Math.abs(HALTE.wx-ROUTE.d)<1000
}
function avantPlanRoute(){
  if(TR.actif){
    const bx=TR.bord();
    moitie(0,bx,()=>{ENCRE=MONDES[TR.de].inverse?ENCRE_N:ENCRE_J;MONDES[TR.de].avant()});
    moitie(bx,W,()=>{ENCRE=MONDES[TR.vers].inverse?ENCRE_N:ENCRE_J;MONDES[TR.vers].avant()})
  }else if(!reposProche()){ENCRE=INV?ENCRE_N:ENCRE_J;monde().avant()}
  ENCRE=ENCRE_J;
  poussiere(true);
  vignette();
  if(TR.actif)banniereRegion()
}

