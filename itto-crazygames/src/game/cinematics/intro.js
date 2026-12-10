/* ---------- introduction cinematique ---------- */
/* Sept actes, 12 images/s. Le decoupage en images est la partition. */
const ACTE={ciel:0,descente:42,course:70,impasse:112,combat:130,final:232,ouvert:250,titre:288};
const INTRO={f:0,camX:0,camY:0,traces:[],morts:[0,0,0],coupe:0};
/* Partition du duel. sx = position du samourai, e[i] = pose et avance de chaque poursuivant.
   Chaque ligne vaut jusqu'a la suivante. */
const DUEL=[
 {f:130,sam:"garde",  sx:454,e:["menace","menace","menace"],d:[0,0,0]},
 {f:138,sam:"garde",  sx:452,e:["menace","marche","menace"],d:[0,14,0]},
 {f:144,sam:"garde",  sx:452,e:["menace","arme",  "menace"],d:[0,30,0]},
 {f:148,sam:"esquive",sx:456,e:["menace","frappe","menace"],d:[0,52,0]},
 {f:152,sam:"esquive",sx:458,e:["menace","suivi", "menace"],d:[0,60,0]},
 {f:156,sam:"arme",   sx:456,e:["menace","touche","menace"],d:[0,58,0]},
 {f:160,sam:"frappe", sx:448,e:["menace","touche","menace"],d:[0,56,0],trace:1,tue:1},
 {f:164,sam:"suivi",  sx:446,e:["menace","",      "menace"],d:[0,0,0]},
 {f:170,sam:"garde",  sx:450,e:["marche","",      "marche"],d:[16,0,12]},
 {f:178,sam:"garde",  sx:456,e:["arme",  "",      "menace"],d:[34,0,20]},
 {f:183,sam:"parade", sx:456,e:["frappe","",      "menace"],d:[48,0,20]},
 {f:187,sam:"parade", sx:460,e:["suivi", "",      "menace"],d:[50,0,22]},
 {f:191,sam:"arme",   sx:458,e:["touche","",      "menace"],d:[46,0,22]},
 {f:195,sam:"frappe", sx:450,e:["touche","",      "menace"],d:[44,0,22],trace:2,tue:0},
 {f:199,sam:"suivi",  sx:448,e:["",      "",      "menace"],d:[0,0,22]},
 {f:206,sam:"garde",  sx:452,e:["",      "",      "menace"],d:[0,0,28]},
 {f:214,sam:"souffle",sx:452,e:["",      "",      "menace"],d:[0,0,34]},
 {f:222,sam:"arme",   sx:450,e:["",      "",      "arme"],  d:[0,0,40]},
 {f:228,sam:"arme",   sx:448,e:["",      "",      "frappe"],d:[0,0,58]},
 {f:232,sam:"frappe", sx:436,e:["",      "",      "touche"],d:[0,0,60]},
 {f:238,sam:"suivi",  sx:432,e:["","",""],d:[0,0,0]},
 {f:248,sam:"suivi",  sx:432,e:["","",""],d:[0,0,0]}
];
function duelA(f){let r=DUEL[0];for(const d of DUEL)if(f>=d.f)r=d;return r}
const SOL_I=302, MUR_X=1706;

/* --- roseaux : hauts, fins, ils traversent toute la descente --- */
const ROSEAUX=[];
for(let i=0;i<11;i++)ROSEAUX.push({
  x:16+i*64+((i*37)%44), h:430+((i*53)%210), y:604+((i*29)%40), ph:i*.9});
function roseau(r,t){
  const n=7,pts=[],base=r.y;
  const on=Math.sin(t*.09+r.ph)*(5+r.h*.02);
  for(let i=0;i<=n;i++){const u=i/n;
    pts.push([r.x+on*u*u*1.4+u*7,base-r.h*u])}
  for(let i=n;i>=0;i--){const u=i/n;
    pts.push([r.x+on*u*u*1.4+u*7+(1-u)*3.4+.7,base-r.h*u])}
  forme(pts,.9);
  for(let k=0;k<3;k++){
    const u=.42+k*.20, y=base-r.h*u, x=r.x+on*u*u*1.4+u*7, d=k%2?1:-1;
    forme([[x,y],[x+d*16,y-9],[x+d*33,y-6],[x+d*17,y+2]],1.1)}
}
/* --- grue --- */
function grue(x,y,s,ph){
  const b=Math.floor(ph)%3;
  forme([[x-17*s,y+1*s],[x-9*s,y-5*s],[x+1*s,y-6*s],[x+11*s,y-4*s],[x+18*s,y],
         [x+12*s,y+4*s],[x+1*s,y+6*s],[x-9*s,y+5*s]],.8);
  ligne([[x+14*s,y-1*s],[x+30*s,y-7*s],[x+44*s,y-11*s]],2.2*s,.6);
  forme([[x+44*s,y-12*s],[x+56*s,y-13*s],[x+44*s,y-9*s]],.5);
  ligne([[x-15*s,y+2*s],[x-30*s,y+6*s],[x-44*s,y+9*s]],1.4*s,.6);
  const aile=[[[-1,-3],[-9,-18],[-16,-36],[-6,-33],[3,-28],[10,-14],[14,-2]],
              [[-1,-3],[-12,-11],[-24,-15],[-11,-14],[2,-12],[9,-7],[14,-2]],
              [[-1,-3],[-10,10],[-18,21],[-6,17],[4,14],[10,6],[14,-2]]][b];
  forme(aile.map(p=>[x+p[0]*s,y+p[1]*s]),.7)
}
/* --- vol rapide : cinq oiseaux en V, traversee en 3 secondes --- */
function volOiseaux(f){
  const d=f-10; if(d<0||d>38)return;
  const p=d/30;
  for(let i=0;i<5;i++){
    const dec=i*52;
    const x=-150+p*1010-dec;
    if(x<-70||x>770)continue;
    const y=84+Math.abs(i-2)*19+Math.sin(p*5.2+i*.7)*11-INTRO.camY*.5;
    grue(x,y,(i===2?.62:.50),f*1.15+i*1.4)}
}

/* --- trace de pinceau qui se peint toute seule --- */
function pinceau(t){
  const n=Math.min(t.rev,t.pts.length);
  if(n<3)return;
  const haut=[],bas=[];
  for(let i=0;i<n;i++){
    const u=i/(t.pts.length-1);
    const prof=Math.sin(Math.pow(Math.min(1,u),.62)*Math.PI);
    const w=t.w*(.10+prof*.90);
    const p=t.pts[i], q=t.pts[Math.min(t.pts.length-1,i+1)], r=t.pts[Math.max(0,i-1)];
    const dx=q[0]-r[0],dy=q[1]-r[1],d=Math.hypot(dx,dy)||1;
    haut.push([p[0]-dy/d*w,p[1]+dx/d*w]);
    bas.push([p[0]+dy/d*w,p[1]-dx/d*w])}
  cx.globalAlpha=t.a;
  forme(haut.concat(bas.reverse()),1.3,t.col||ENCRE);
  if(n>=t.pts.length){                       /* gouttes en fin de course */
    const e=t.pts[t.pts.length-1];
    for(let i=0;i<4;i++)tache(e[0]+jx(16),e[1]+jx(14),1+((i*7)%3),.8,t.col||ENCRE)}
  cx.globalAlpha=1
}
function ajouterTrace(cx0,cy0,r,a0,a1,w,col,vit){
  const pts=[];
  for(let i=0;i<=16;i++){const a=a0+(a1-a0)*i/16;
    pts.push([cx0+Math.cos(a)*r*(1+i*.012),cy0+Math.sin(a)*r*(1+i*.012)])}
  INTRO.traces.push({pts,rev:3,w,a:.9,col,vit:vit||5})
}
function coupFinal(){
  /* la lame descend de droite a gauche, traverse le dernier homme et fend le cadre */
  const pts=[];
  for(let i=0;i<=8;i++){const u=i/8;
    pts.push([760-820*u,120+210*u+Math.sin(u*Math.PI)*6])}
  INTRO.traces.push({pts,rev:2,w:16,a:1,col:ENCRE,vit:2});
  for(let i=0;i<9;i++)
    INTRO.traces.push({pts:[[300+jx(60),222+jx(40)],[300+jx(70),232+jx(44)]],
                       rev:2,w:2.6,a:.8,col:"#a8413a",vit:2});
  INTRO.coupe=1;secousse(16)
}

/* --- decor de l'introduction, en trois plans --- */
function introFond(){
  tache(500,96,46,2.4,"rgba(168,65,58,.82)");
  cx.globalAlpha=.14;tache(500,96,62,3.6,"#a8413a");cx.globalAlpha=1;
  crete([[0,318],[130,276],[270,312],[410,258],[550,304],[680,272]],.13,600)
}
function introMoyen(){
  crete([[0,350],[120,314],[250,346],[380,306],[510,344],[680,316]],.22,600)
}
function introProche(){
  ROSEAUX.forEach(r=>{cx.globalAlpha=.9;roseau(r,tick);cx.globalAlpha=1});
  ligne([[-60,560],[300,559],[900,561],[1900,560]],1.2,.6,lav(.45));
  cx.fillStyle=lav(.05);cx.fillRect(-60,560,2200,120);
  for(let i=0;i<12;i++){const y=574+i*7;
    ligne([[-40+i*30,y],[400+i*60,y-1],[900+i*70,y]],1+i*.08,.5,
          "rgba(25,23,19,"+(.07+i*.012)+")")}
  /* l'impasse : paroi rocheuse */
  forme([[MUR_X,680],[MUR_X-14,540],[MUR_X+8,470],[MUR_X-6,400],[MUR_X+16,330],
         [MUR_X+4,250],[MUR_X+2200,250],[MUR_X+2200,680]],2.4);
  for(let i=0;i<7;i++)
    ligne([[MUR_X+18+i*26,300+i*20],[MUR_X+30+i*26,420+i*18]],1.4,1.4,"rgba(232,222,197,.30)")
}
function introScene(){
  const cxo=-INTRO.camX, cy=-INTRO.camY;
  cx.save();cx.translate(cxo*.16,cy);introFond();cx.restore();
  cx.save();cx.translate(cxo*.46,cy);introMoyen();cx.restore();
  cx.save();cx.translate(cxo,cy);introProche();cx.restore();
  volOiseaux(INTRO.f);
  introPersos();
  INTRO.traces.forEach(t=>pinceau(t))
}
function introPersos(){
  const f=INTRO.f;
  if(f<ACTE.course)return;
  const v=.7;
  /* --- le samourai --- */
  let sx=400,dir=1,pose="course";
  if(f<ACTE.impasse){
    const uu=Math.min(1,(f-ACTE.course)/24);
    sx=-130+(1-Math.pow(1-uu,2.2))*530;pose="course"}
  else if(f<ACTE.combat){
    const u=(f-ACTE.impasse)/(ACTE.combat-ACTE.impasse);
    sx=400+u*54;pose=u<.5?"course":(u<.72?"touche":"garde");dir=u<.62?1:-1}
  else{const a=duelA(f);sx=a.sx;dir=-1;pose=a.sam}
  ombre(sx,SOL_I,27,.20);
  guerrier(sx,SOL_I,"samourai",pose,tick,dir,1,v);
  /* --- les poursuivants --- */
  const types=["bandit","ronin","bandit"];
  const acte=f>=ACTE.combat?duelA(f):null;
  for(let i=0;i<3;i++){
    const mort=INTRO.morts[i];
    const DEP=[-185,-268,-352], ARR=[214,146,78], FIN=[330,262,196];
    let px;
    if(f<ACTE.impasse){const u=(f-ACTE.course)/(ACTE.impasse-ACTE.course);
      px=DEP[i]+(1-Math.pow(1-u,1.7))*(ARR[i]-DEP[i])}
    else{const u=Math.min(1,(f-ACTE.impasse)/26);
      px=ARR[i]+u*(FIN[i]-ARR[i])}
    if(acte)px+=acte.d[i];
    if(mort){
      const d=f-mort;if(d>26)continue;
      cx.save();cx.translate(px,SOL_I);cx.rotate(Math.min(1.5,d*.13));
      cx.globalAlpha=Math.max(0,1-d/26);
      guerrier(0,0,types[i],"touche",tick,-1,.98,v);
      cx.globalAlpha=1;cx.restore();continue}
    ombre(px,SOL_I,22,.16);
    const po=acte?(acte.e[i]||"menace"):(f<ACTE.impasse?"course":"marche");
    guerrier(px,SOL_I,types[i],po,tick,1,.98,v)
  }
}
function introTitre(){
  cx.textAlign="center";
  cx.fillStyle=ENCRE;cx.font='600 76px "Shippori Mincho",serif';
  cx.fillText("一刀",W/2,150);
  cx.font='17px "Shippori Mincho",serif';cx.globalAlpha=.66;
  cx.fillText("chronique d'une lame",W/2,186);
  cx.globalAlpha=1;
  tache(W/2,232,17,1.6,"#a8413a");
  cx.fillStyle=PAPIER;cx.font='600 14px "Shippori Mincho",serif';
  cx.fillText("始",W/2,238);
  cx.fillStyle=ENCRE;cx.font='13px "Shippori Mincho",serif';cx.globalAlpha=.7;
  cx.fillText("COMMENCER",W/2,274);cx.globalAlpha=1
}
function majIntro(){
  const f=INTRO.f;
  if(f<ACTE.descente){INTRO.camY=0;INTRO.camX=0}
  else if(f<ACTE.course){
    const u=(f-ACTE.descente)/(ACTE.course-ACTE.descente);
    INTRO.camY=290*(u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2)}
  else if(f<ACTE.impasse){
    INTRO.camY=290;
    const u=(f-ACTE.course)/(ACTE.impasse-ACTE.course);
    INTRO.camX=1120*(u*u*(3-2*u))}
  else{INTRO.camY=290;
    const u=Math.min(1,(f-ACTE.impasse)/14);
    INTRO.camX=1120+96*(1-Math.pow(1-u,3))}
  /* les trois frappes, chacune laisse sa trace */
  if(f===160){ajouterTrace(448,SOL_I-58,104,-2.6,-.15,11,ENCRE,4);INTRO.morts[1]=f;secousse(7)}
  if(f===183){ajouterTrace(462,SOL_I-74,54,-1.1,-2.6,7,ENCRE,7);secousse(5)}   /* parade */
  if(f===195){ajouterTrace(450,SOL_I-50,120,3.5,1.4,12,ENCRE,4);INTRO.morts[0]=f;secousse(7)}
  if(f===232){INTRO.morts[2]=f;coupFinal()}   /* le dernier tombe et l'ecran se fend */
  INTRO.traces.forEach(t=>{if(t.rev<t.pts.length)t.rev=Math.min(t.pts.length,t.rev+t.vit)})
}
function dessinerIntro(){
  const f=INTRO.f;
  majIntro();
  if(f<ACTE.ouvert){introScene();vignette();return}
  /* --- l'ecran s'ouvre le long de la coupure --- */
  const u=Math.min(1,(f-ACTE.ouvert)/(ACTE.titre-ACTE.ouvert));
  const d=u*u*310, nx=.248, ny=.969;
  introTitre();
  const A=[[-60,330],[760,120],[760,-60],[-60,-60]];
  const B=[[-60,330],[760,120],[760,400],[-60,400]];
  [[A,-1],[B,1]].forEach(([P,s])=>{
    cx.save();
    cx.beginPath();cx.moveTo(P[0][0],P[0][1]);
    for(let i=1;i<P.length;i++)cx.lineTo(P[i][0],P[i][1]);
    cx.closePath();cx.clip();
    cx.translate(nx*d*s,ny*d*s);
    introScene();
    cx.restore()});
  vignette()
}

