/* ---------- cinematique de succession ---------- */
const SA={mort:0,vide:40,arrivee:54,surprise:96,approche:116,prise:140,
          examen:166,ciel:188,noto:222,titre:282,fin:308};
const SUCC={f:0,part:[],eclats:[],nom:"",rang:"",trait:null};
const LAME_X=352;

function poussiereEncre(x,y,n,disp){
  for(let i=0;i<n&&SUCC.part.length<130;i++)
    SUCC.part.push({x:x+jx(disp),y:y-Math.random()*disp*1.6,
      vx:jx(.9)+.25,vy:-.5-Math.random()*1.3,r:.9+Math.random()*2.6,t:1})
}
function majParticules(){
  for(let i=SUCC.part.length-1;i>=0;i--){
    const p=SUCC.part[i];
    p.x+=p.vx;p.y+=p.vy;p.vy-=.012;p.r*=.985;p.t-=.014;
    if(p.t<=0)SUCC.part.splice(i,1)}
}
function dessinerParticules(){
  SUCC.part.forEach(p=>{cx.globalAlpha=Math.max(0,p.t*.55);tache(p.x,p.y,p.r,.9)});
  cx.globalAlpha=1
}
function lamePlantee(x,y,e,incl){
  cx.save();cx.translate(x,y);cx.rotate(incl);
  lame(0,0,-Math.PI/2,52*e,e);
  cx.restore();
  cx.globalAlpha=.18;
  cx.beginPath();cx.ellipse(x-4,y+1,17,5,0,0,7);cx.fillStyle=ENCRE;cx.fill();
  cx.globalAlpha=1
}
function enchantement(x,y,p){
  /* trois anneaux d'encre qui montent le long de la lame */
  for(let k=0;k<3;k++){
    const u=((p*1.5+k/3)%1);
    const rx=16+u*54, ry=rx*.30, cy=y-14-u*104;
    cx.globalAlpha=Math.max(0,(1-u)*.55);
    for(let i=0;i<20;i++){
      const a=i/20*Math.PI*2+p*7+k*2.1;
      tache(x+Math.cos(a)*rx,cy+Math.sin(a)*ry,1.1+Math.abs(Math.sin(a*3))*1.4,.8)}
    cx.globalAlpha=1}
  /* trois signes en orbite */
  const S3=["力","心","刀"];
  cx.font='600 15px "Shippori Mincho",serif';cx.textAlign="center";cx.fillStyle=ENCRE;
  for(let k=0;k<3;k++){
    const a=p*5+k*2.09, rx=42, ry=13;
    cx.globalAlpha=.30+.35*Math.sin(a);
    cx.fillText(S3[k],x+Math.cos(a)*rx,y-58+Math.sin(a)*ry)}
  cx.globalAlpha=1;
  /* eclat au sommet, sur la fin */
  if(p>.72){
    const q=(p-.72)/.28;
    cx.globalAlpha=Math.max(0,1-q);
    for(let i=0;i<14;i++){
      const a=i/14*Math.PI*2, l=10+q*66;
      ligne([[x+Math.cos(a)*10,y-96+Math.sin(a)*10],
             [x+Math.cos(a)*l,y-96+Math.sin(a)*l]],1.6,1.2)}
    cx.globalAlpha=1}
}
function roue(x,y,r,a0,a1,op){          /* sillage circulaire de la lame */
  cx.globalAlpha=op;
  for(let i=0;i<=18;i++){
    const a=a0+(a1-a0)*i/18;
    tache(x+Math.cos(a)*r,y+Math.sin(a)*r,1.5+Math.sin(i*.7)*.8,.9)}
  cx.globalAlpha=1
}
function surpriseFx(x,y,p){             /* sursaut : traits courts autour de la tete */
  cx.globalAlpha=Math.max(0,1-p);
  for(let i=0;i<6;i++){
    const a=-2.5+i*.42, l0=13+p*10, l1=l0+9;
    ligne([[x+Math.cos(a)*l0,y+Math.sin(a)*l0],
           [x+Math.cos(a)*l1,y+Math.sin(a)*l1]],1.7,1.0)}
  cx.globalAlpha=1
}
function chiburi(x,y,p){                 /* le sang quitte la lame d'un coup sec */
  cx.globalAlpha=Math.max(0,1-p);
  for(let i=0;i<9;i++){
    const a=.5+i*.13, l=24+p*70+i*4;
    tache(x+Math.cos(a)*l,y-30+Math.sin(a)*l*.7,1.2+((i*3)%3)*.7,.9,"#a8413a")}
  cx.globalAlpha=1
}

/* longueur de lame visible pendant le rengainage */
const LAME_L={noto2:.66,noto3:.34,noto4:.10,noto5:0};
const ANG_SAYA=-3.51;                  /* axe du fourreau : la roue doit s y arreter */

function majSucc(){
  const f=SUCC.f;
  if(f===18)poussiereEncre(300,PIED_S-40,26,26);
  if(f>=20&&f<40&&f%2===0)poussiereEncre(300,PIED_S-34,7,24);
  if(f===SA.prise+18)poussiereEncre(LAME_X,PIED_S-4,16,12);
  if(f===SA.noto+2)SUCC.chib=1;
  majParticules()
}
function poseSucc(f){
  if(f<SA.arrivee)return null;
  if(f<SA.surprise)return["marche",-60+(f-SA.arrivee)*7.4];
  if(f<SA.surprise+8)return["surprise",250-(f-SA.surprise)*1.1];
  if(f<SA.approche)return["recule",241];
  if(f<SA.prise)return["marche",241+(f-SA.approche)*2.3];
  if(f<SA.prise+12)return["genou",296];
  if(f<SA.prise+20)return["saisie",296];
  if(f<SA.examen)return["arrache",296];
  if(f<SA.ciel)return["examen",300];
  if(f<SA.noto)return["ciel",300];
  const d=f-SA.noto;
  if(d<8)return["chiburi",300];
  if(d<28){                              /* la roue : 2,65 tours en 20 images */
    const u=(d-8)/19, k=Math.min(3,Math.floor(u*4));
    return["tournoie"+(k+1),300,0.60+u*(ANG_SAYA-0.60-2*2*Math.PI)]}
  if(d<34)return["noto1",300,ANG_SAYA];
  if(d<40)return["noto2",300,ANG_SAYA];
  if(d<46)return["noto3",300,ANG_SAYA];
  if(d<52)return["noto4",300,ANG_SAYA];
  return["noto5",300,ANG_SAYA]
}
/* type de l'errant : on en fait tourner trois */
function typeErrant(){return ERRANTS[S.lignee.length%ERRANTS.length]}
function objetLache(x,y,t){              /* ce qu'il laisse tomber en voyant la lame */
  if(t==="errant"){
    ligne([[x-24,y-2],[x+12,y-9]],2.1,.8);
    tache(x+16,y-8,7,1.3)}
  else if(t==="pelerin")
    ligne([[x-26,y-3],[x+16,y-7]],2.4,.9)
}
function dessinerSuccession(){
  const f=SUCC.f;
  majSucc();
  decorRoute();
  plan(.24,()=>{
    /* --- l'ancien --- */
    if(f<40){
      const u=f/40;
      cx.save();
      cx.globalAlpha=Math.max(0,1-Math.pow(u,1.8));
      const pose=f<12?"touche":(f<22?"agonie":"genou");
      ombre(300,PIED_S,26,.16*(1-u));
      cx.translate(300,PIED_S);cx.rotate(u*u*.34);
      guerrier(0,0,"samourai",pose,tick,1,1,.4);
      cx.restore();cx.globalAlpha=1}
    /* --- la lame plantee --- */
    const pris=f>=SA.prise+20;
    if(!pris)lamePlantee(LAME_X,PIED_S,1.12,.16+Math.sin(tick*.13)*.012);
    /* --- le nouveau --- */
    const st=poseSucc(f);
    if(st){
      const[po,px,ang]=st;
      const base=typeErrant();
      /* il lache son bagage en apercevant la lame, puis prend le sabre */
      const arme=(f>=SA.prise+20);
      const type=arme?base+"_a":(f>=SA.surprise?base+"_n":base);
      if(f>=SA.surprise)objetLache(238,PIED_S,base);
      ombre(px,PIED_S,26,.18);
      if(po==="ciel")enchantement(px+24,PIED_S-58,(f-SA.ciel)/(SA.noto-SA.ciel));
      if(po.indexOf("tournoie")===0){
        const u=(f-SA.noto-8)/19;
        roue(px+16,PIED_S-58,46,ang+1.2,ang+3.6,.22+.22*Math.sin(u*Math.PI))}
      guerrier(px,PIED_S,type,po,tick,1,1,.45,ang);
      if(po==="surprise")surpriseFx(px+6,PIED_S-96,(f-SA.surprise)/8);
      if(po==="chiburi")chiburi(px+30,PIED_S,(f-SA.noto)/8);
      if(f===SA.noto+56)secousse(6)}
    dessinerParticules()
  });
  avantPlanRoute();
  /* --- la releve --- */
  if(f>=SA.titre){
    const u=Math.min(1,(f-SA.titre)/14);
    cx.globalAlpha=u;
    cx.textAlign="center";cx.fillStyle=ENCRE;
    cx.font='600 40px "Shippori Mincho",serif';
    cx.fillText(SUCC.rang,W/2,132);
    cx.font='600 22px "Shippori Mincho",serif';
    cx.fillText(SUCC.nom,W/2,166);
    if(SUCC.trait){
      cx.font='13px "Shippori Mincho",serif';cx.globalAlpha=u*.7;
      cx.fillText(SUCC.trait.nom+" — "+SUCC.trait.eff,W/2,196)}
    cx.globalAlpha=1}
}
function lancerSuccession(fin,gain){
  const g=(gain!==undefined)?gain:gainRetraite();
  const i=S.lignee.length;
  if(window.scoreClassement)scoreClassement(S.tuesTotal);
  S.lignee.push({rang:rang(i),nom:S.nom||nomGen(i),voie:S.voie,tues:S.tues,
                 trait:traitGen(i).id,fin:fin||"retrait"});
  S.honneur+=g;S.retraites++;
  const j=S.lignee.length;
  SUCC.rang=rang(j);SUCC.nom=nomGen(j);SUCC.trait=traitGen(j);
  S.nom=SUCC.nom;
  SUCC.f=0;SUCC.part=[];SUCC.chib=0;
  mode="succession";majEcrans()
}
function finSuccession(){
  /* La bourse passe au suivant. Sans elle, chaque generation repartait de
     rien et refaisait exactement la precedente : c'est elle, desormais,
     qui porte le progres d'une vie a l'autre. */
  S.tues=0;ouvrirEtape(1);S.station=0;S.vie=gardeMax();ROUTE.d=0;EMB.wx=300;ROUTE.boost=0;ROUTE.arret=false;
  /* la lame se transmet avec tout ce qu'on lui a donne ; le camp, lui, se disperse */
  AMEL.forEach(a=>{if(a.col===1)S.niv[a.id]=0});
  /* les points gagnes en priant meurent avec celui qui les a obtenus */
  for(const k in TEMP)delete TEMP[k];
  S.ptsTemp=0;
  TR.actif=0;
  PEINT.length=0;eclabs.length=0;degats.length=0;
  E=null;
  S.run={};                              /* une vie neuve : les bonus de pub ne passent pas */
  allerA("route");
  note(I18N.T("The blade passes to {0} · {1}.",SUCC.rang,SUCC.nom));
  offreDebut();
  /* L'heritier reprend l'allure du precedent, et on ne lui redemande
     rien : un ecran de creation qui revient a chaque mort se lit comme
     un bug, meme quand c'en est pas un. Qui veut changer va chez le
     teinturier, ou appuie sur 装. */
  majEcrans()
}

