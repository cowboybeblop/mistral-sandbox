/* ---------- 辻 · la croisee des chemins ---------- */
/* Le colporteur ne se tient pas au bord de la route : il se tient a
   l'endroit ou deux chemins se coupent, dans une bambouseraie. C'est
   le seul lieu du jeu ou l'on voit la profondeur — un chemin s'enfonce
   dans les bois et se perd. Tout est a l'encre : ici la couleur n'a
   pas droit de cite, elle est reservee a l'aire de repos.
   Le sol est de terre battue, jonchee de pierres et de feuilles. */

const MX=300;                            /* l'offset du croisement */
const M_FUITE=[MX+104,212];              /* le point ou le second chemin se perd */

/* --- le chemin de terre, en coordonnees du lieu --- */
function mySol(o){return 296+7/(1+Math.exp(-(o-MX)/420))}
function mChemin(x0,x1,base){
  /* la route principale : une bande de terre battue, bords ronges */
  const n=52, bord=(dy,amp,ph)=>{
    const p=[];
    for(let i=0;i<=n;i++){const X=x0+(x1-x0)*i/n, o=X-base;
      p.push([X,mySol(o)+dy+Math.sin(o*.021+ph)*amp+Math.sin(o*.058+ph)*amp*.45])}
    return p};
  const haut=bord(-16,3.4,0), bas=bord(30,4.2,2.1);
  cx.beginPath();
  haut.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));
  for(let i=bas.length-1;i>=0;i--)cx.lineTo(bas[i][0],bas[i][1]);
  cx.closePath();cx.fillStyle=lav(.055);cx.fill();
  /* les ornieres */
  cx.globalAlpha=.34;
  ligne(bord(-4,2.6,.8),1.2,.9,lav(.26));
  ligne(bord(14,3.0,1.9),1.4,1.0,lav(.22));
  cx.globalAlpha=1;
  /* la lisiere d'herbe qui mord sur la terre */
  cx.globalAlpha=.42;ligne(haut,1.3,1.6,lav(.5));
  cx.globalAlpha=.34;ligne(bas,1.5,1.8,lav(.45));cx.globalAlpha=1
}
function mChemin2(base){
  /* le second chemin : il monte vers les bois et se perd. C'est lui
     qui donne au lieu sa profondeur — le reste du jeu est plat. */
  const F=[base+M_FUITE[0],M_FUITE[1]], A=base+MX;
  if(F[0]<-240||F[0]>W+240)return;
  const bas=mySol(MX)+26, LG=94;
  const cote=s=>{
    const p=[];
    for(let i=0;i<=10;i++){const u=i/10;
      const w=LG*.5*Math.pow(1-u,1.55)+1.4;
      p.push([A+(F[0]-A)*u+s*w+Math.sin(u*5+s)*2.4*(1-u),
              bas+(F[1]-bas)*u])}
    return p};
  const g=cote(-1), d=cote(1);
  cx.beginPath();
  g.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));
  for(let i=d.length-1;i>=0;i--)cx.lineTo(d[i][0],d[i][1]);
  cx.closePath();cx.fillStyle=lav(.045);cx.fill();
  /* il s'eclaircit en s'eloignant : c'est la brume entre les cannes */
  const lg=cx.createLinearGradient(0,F[1],0,bas);
  lg.addColorStop(0,"rgba(232,222,197,.72)");lg.addColorStop(1,"rgba(232,222,197,0)");
  cx.fillStyle=lg;cx.fill();
  cx.globalAlpha=.38;ligne(g,1.2,1.3,lav(.45));ligne(d,1.2,1.3,lav(.45));cx.globalAlpha=1;
  /* l'orniere centrale */
  const c=[];
  for(let i=0;i<=10;i++){const u=i/10;
    c.push([A+(F[0]-A)*u+Math.sin(u*4)*3*(1-u),bas+(F[1]-bas)*u])}
  cx.globalAlpha=.30;ligne(c,1.3,1.1,lav(.34));cx.globalAlpha=1
}

/* --- ce qui pousse et ce qui traine --- */
function mPierre(x,y,e,i){
  const s=(.34+hsf(i,7)*.5)*MET*e/7;
  if(s<.16)return;
  cx.globalAlpha=.78;
  forme([[x-7*s,y],[x-5.6*s,y-4.2*s],[x-1*s,y-6.2*s],[x+4*s,y-5*s],
         [x+7.4*s,y-1.8*s],[x+6.6*s,y]],.6,lav(.62));
  cx.globalAlpha=.30;
  forme([[x-4*s,y-3.6*s],[x,y-5.4*s],[x+3.6*s,y-3.4*s],[x-.6*s,y-1.8*s]],.5,PAPIER);
  cx.globalAlpha=1
}
function mMousse(x,y,e,ph){
  const H=.22*MET*e;
  if(H<1.4)return;
  cx.globalAlpha=.5;
  for(let k=0;k<6;k++){const a=-2.5+k*.42+Math.sin(tick*.04+ph)*.07;
    ligne([[x,y],[x+Math.cos(a)*H,y+Math.sin(a)*H*.9]],.8+H*.05,.4,lav(.55))}
  cx.globalAlpha=1
}
function mFougere(x,y,e,ph){             /* la fougere des sous-bois */
  const H=.75*MET*e, t=tr(H/13);
  if(H<3)return;
  cx.globalAlpha=.5;
  for(let k=0;k<5;k++){
    const a=-2.6+k*.56+Math.sin(tick*.035+ph)*.06, L=H*(.7+.3*Math.sin(k*.9+1));
    const ex=x+Math.cos(a)*L, ey=y+Math.sin(a)*L*.9;
    ligne([[x,y],[ex,ey]],1.1*t,.4,lav(.66));
    for(let j=1;j<=6;j++){const u=j/6.6;
      const px=x+(ex-x)*u, py=y+(ey-y)*u, w=(1-u)*H*.24+1;
      ligne([[px,py],[px-Math.sin(a)*w,py+Math.cos(a)*w]],.9*t,.3,lav(.5));
      ligne([[px,py],[px+Math.sin(a)*w,py-Math.cos(a)*w]],.9*t,.3,lav(.5))}}
  cx.globalAlpha=1
}
function mHerbe(x,y,e,ph,op){
  const H=.55*MET*e;
  if(H<1.6)return;
  cx.globalAlpha=op;
  for(let k=0;k<5;k++){const a=-2.5+k*.5+Math.sin(tick*.045+ph)*.1;
    ligne([[x,y],[x+Math.cos(a)*H*.55,y+Math.sin(a)*H*.5],
           [x+Math.cos(a)*H,y+Math.sin(a)*H*.9]],.9+H*.035,.4,lav(.58))}
  cx.globalAlpha=1
}

/* --- les arbres du Japon, a l'encre --- */
function mErable(x,y,e,ph,op){           /* momiji : le tronc tordu, le nuage decoupe */
  const H=4.6*MET*e, T=H/78, t=tr(H/46);
  if(H<12)return;
  cx.globalAlpha=op;
  ligne([[x,y],[x-5*T,y-20*T],[x+3*T,y-40*T],[x-2*T,y-52*T]],5.2*t,.9,ENCRE);
  const br=[[-30,-70,-1],[28,-72,1],[-46,-58,-1],[44,-60,1],[0,-78,0]];
  br.forEach(b=>ligne([[x,y-44*T],[x+b[0]*.45*T,y+(b[1]+8)*T],[x+b[0]*T,y+b[1]*T]],
                      2.4*t,1.1,ENCRE));
  /* la couronne : des paquets de feuilles decoupees, jamais un rond */
  for(let k=0;k<16;k++){
    const a=k/16*6.283, rr=.6+hsf(k,11)*.5;
    const px=x+Math.cos(a)*44*T*rr, py=y-66*T+Math.sin(a)*20*T*rr;
    const R=(11-hsf(k,5)*3.6)*T;
    const p=[];
    for(let j=0;j<9;j++){const b=j/9*6.283;
      const q=R*(j%2?.52:1);
      p.push([px+Math.cos(b)*q,py+Math.sin(b)*q*.78])}
    cx.globalAlpha=op*(k%3?.9:.66);
    forme(p,1.1,ENCRE)}
  cx.globalAlpha=1
}
function mPin(x,y,e,op){                 /* matsu : les plateaux etages */
  const H=7.5*MET*e, T=H/72, t=tr(H/52);
  if(H<12)return;
  cx.globalAlpha=op;
  ligne([[x,y],[x-6*T,y-24*T],[x+5*T,y-46*T],[x-1*T,y-62*T]],4.6*t,1.1,ENCRE);
  const pl=[[-1,-30,26],[1,-40,30],[-1,-50,24],[1,-58,18],[0,-66,13]];
  pl.forEach((q,i)=>{
    const px=x+q[0]*10*T, py=y+q[1]*T, w=q[2]*T;
    ligne([[x,py+4*T],[px,py]],2.2*t,1.0,ENCRE);
    cx.globalAlpha=op*(i%2?.88:1);
    forme([[px-w,py],[px-w*.5,py-5*T],[px,py-7*T],[px+w*.55,py-4.6*T],[px+w,py],
           [px+w*.5,py+3.4*T],[px-w*.5,py+3.4*T]],1.5,ENCRE);
    /* les aiguilles qui depassent */
    for(let k=0;k<7;k++){const u=k/6*2-1;
      ligne([[px+u*w*.9,py-1*T],[px+u*w*1.2,py-6*T-Math.abs(u)*3*T]],1.1*t,.8,ENCRE)}
    cx.globalAlpha=op});
  cx.globalAlpha=1
}

/* --- ce que les hommes ont plante au croisement --- */
function mDosojin(x,y,e){                /* la pierre des chemins, mangee de mousse */
  const s=1.05*MET*e/34;
  if(s<.14)return;
  cx.globalAlpha=.9;
  forme([[x-13*s,y],[x-11*s,y-22*s],[x-7*s,y-31*s],[x,y-34*s],
         [x+7*s,y-31*s],[x+11*s,y-22*s],[x+13*s,y]],1.1,ENCRE);
  cx.globalAlpha=.55;
  forme([[x-7*s,y-9*s],[x+7*s,y-9*s],[x+6*s,y-25*s],[x-6*s,y-25*s]],.8,PAPIER);
  cx.globalAlpha=.85;
  ligne([[x-3*s,y-21*s],[x+3*s,y-21*s]],1.3*s,.5,ENCRE);
  ligne([[x,y-21*s],[x,y-13*s]],1.3*s,.5,ENCRE);
  cx.globalAlpha=1;
  /* le tablier rouge est ici un simple bandeau d'encre claire */
  cx.globalAlpha=.35;
  forme([[x-11*s,y-16*s],[x+11*s,y-16*s],[x+9*s,y-4*s],[x-9*s,y-4*s]],1,ENCRE);
  cx.globalAlpha=1;
  mMousse(x-11*s,y,e*.7,3);mMousse(x+12*s,y,e*.7,9)
}
function mPoteau(x,y,e){                 /* le poteau des quatre directions */
  const s=2.1*MET*e/62;
  if(s<.14)return;
  ligne([[x,y],[x-1*s,y-62*s]],3.4*tr(s),.8,ENCRE);
  [[-1,-58,20],[1,-46,17]].forEach(q=>{
    const w=q[2]*s, yy=y+q[1]*s, d=q[0];
    forme([[x,yy],[x+d*w,yy-2*s],[x+d*w,yy+9*s],[x,yy+11*s]],1.1,ENCRE);
    cx.globalAlpha=.5;
    for(let i=0;i<3;i++)
      ligne([[x+d*3*s,yy+(2.2+i*2.6)*s],[x+d*(w-3)*s/s*1,yy+(1.4+i*2.6)*s]],
            .9*tr(s),.5,PAPIER);
    cx.globalAlpha=1})
}
function mEtal(x,y,e){
  /* l'etal du colporteur : une bache tendue entre deux perches, une
     caisse, un ballot. Il a marche dix lieues, il en fera dix demain. */
  const s=1.9*MET*e/74;
  if(s<.14)return;
  const t=tr(s);
  cx.globalAlpha=.13;cx.beginPath();
  cx.ellipse(x,y+2*s,42*s,7*s,0,0,6.283);cx.fillStyle=ENCRE;cx.fill();cx.globalAlpha=1;
  /* les deux perches */
  for(const d of[-1,1])ligne([[x+d*32*s,y],[x+d*27*s,y-64*s]],2.6*t,.8,ENCRE);
  /* la bache, creusee entre les perches */
  const b=[];
  for(let i=0;i<=10;i++){const u=i/10*2-1;
    b.push([x+u*36*s,y-62*s+(1-u*u)*7*s+Math.sin(tick*.05+u*3)*1.1*s])}
  for(let i=10;i>=0;i--){const u=i/10*2-1;
    b.push([x+u*36*s,y-56*s+(1-u*u)*7*s+Math.sin(tick*.05+u*3)*1.1*s])}
  forme(b,1.2,ENCRE);
  /* la table et ce qui est dessus */
  forme([[x-30*s,y-22*s],[x+30*s,y-22*s],[x+27*s,y-18*s],[x-27*s,y-18*s]],.9,ENCRE);
  for(const d of[-1,1])ligne([[x+d*25*s,y-19*s],[x+d*23*s,y]],2.2*t,.7,ENCRE);
  cx.globalAlpha=.55;
  for(let i=0;i<4;i++)tache(x-19*s+i*13*s,y-26*s,4.2*s,1.1,ENCRE);
  cx.globalAlpha=1;
  /* les lames a vendre, en faisceau */
  for(let k=0;k<3;k++)
    ligne([[x+16*s+k*3*s,y-22*s],[x+26*s+k*4*s,y-52*s]],1.5*t,.7,ENCRE);
  /* le ballot */
  forme([[x-44*s,y],[x-24*s,y],[x-22*s,y-15*s],[x-42*s,y-17*s]],1.4,ENCRE);
  cx.globalAlpha=.4;ligne([[x-43*s,y-9*s],[x-23*s,y-8*s]],1.2*t,.7,PAPIER);cx.globalAlpha=1;
  /* la lanterne pendue a la perche */
  ligne([[x-27*s,y-58*s],[x-27*s,y-52*s]],1*t,.4,ENCRE);
  forme([[x-32*s,y-52*s],[x-22*s,y-52*s],[x-21*s,y-42*s],[x-33*s,y-42*s]],.9,ENCRE);
  cx.globalAlpha=.45;
  forme([[x-30*s,y-50*s],[x-24*s,y-50*s],[x-23.4*s,y-44*s],[x-30.6*s,y-44*s]],.6,PAPIER);
  cx.globalAlpha=1
}

/* --- ce qui tombe et ce qui perce --- */
function mFeuilles(base,ouv){
  for(let i=0;i<26;i++){
    const p=((tick*.16+i*79)%680)/680;
    const o=RZA+i*70+hsh(i,60)+Math.sin(p*5+i)*46, X=base+o;
    if(X<-10||X>W+10)continue;
    const y=-16+p*352;
    const e=Math.max(.35,ech(y));
    const r=tick*.055+i*1.3;
    cx.globalAlpha=(.5-p*.16)*ouv;
    const R=3.2*e;
    const q=[];
    for(let j=0;j<7;j++){const a=j/7*6.283+r;
      q.push([X+Math.cos(a)*R*(j%2?.45:1),y+Math.sin(a)*R*(j%2?.45:1)*.8])}
    forme(q,.5,ENCRE);
    cx.globalAlpha=1}
}
function mPoussiere(base,ouv){
  for(let i=0;i<30;i++){
    const o=RZA+i*62+hsh(i,50)+Math.sin(tick*.02+i)*30, X=base+o;
    if(X<-6||X>W+6)continue;
    const y=214+hsh(i,84)+Math.cos(tick*.014+i*1.6)*16;
    const b=Math.pow(Math.max(0,Math.sin(tick*.04+i*2.1)),2);
    cx.globalAlpha=(.14+b*.4)*ouv;
    tache(X,y,.7+b*1.1,.5,PAPIER);cx.globalAlpha=1}
}

/* --- l'assemblage du lieu --- */
function decorMarchand(sx,complet,ouv){
  const base=sx(0), dec=base-212;
  const op=b=>Math.min(1,b*(.4+ouv*.6));

  /* 1 · le fond : la bambouseraie noyee de brume, presque effacee */
  cx.globalAlpha=.5;
  cx.fillStyle=PAPIER;cx.fillRect(0,SOL-64,W,120);cx.globalAlpha=1;
  semis(base,27,(i,o,X)=>{
    bambouT(X+dec*.07,mySol(o)-30,58+hsh(i,44),2.1,op(.065),i*.6)});
  semis(base,40,(i,o,X)=>{
    bambouT(X+dec*.04,mySol(o)-18,96+hsh(i,62),3.0,op(.105),i*.9)});
  /* les silhouettes d'arbres derriere les cannes */
  [[-260,.30],[180,.26],[520,.29],[960,.25]].forEach((q,i)=>{
    const X=base+q[0]+dec*.05;if(X<-140||X>W+140)return;
    mPin(X,mySol(q[0])-22,q[1],op(.20))});
  [[-60,.30],[380,.27],[760,.31],[1160,.28]].forEach((q,i)=>{
    const X=base+q[0]+dec*.03;if(X<-120||X>W+120)return;
    mErable(X,mySol(q[0])-16,q[1],i*1.7,op(.24))});

  /* 2 · le plan moyen : les cannes prennent corps */
  semis(base,56,(i,o,X)=>{
    const clair=Math.max(0,Math.min(1,1-Math.abs(X-(base+MX-40))/280));
    bambouT(X,mySol(o)-10,142+hsh(i,74),4.2,op(.19)*(1-clair*.70),i*1.3)});

  /* 3 · la clairiere : la canopee s'ouvre au-dessus du croisement, et
     toute la lumiere du lieu tombe la. Sans elle, le voyageur — qui est
     noir — se perdrait dans les bois, qui le sont aussi. */
  const cx0=base+MX-40;
  const cl=cx.createRadialGradient(cx0,258,10,cx0,258,350);
  cl.addColorStop(0,"rgba(232,222,197,.96)");cl.addColorStop(.40,"rgba(232,222,197,.70)");
  cl.addColorStop(.74,"rgba(232,222,197,.28)");cl.addColorStop(1,"rgba(232,222,197,0)");
  cx.fillStyle=cl;cx.fillRect(0,SOL-70,W,H-SOL+70);

  /* 4 · le sol : les deux chemins et leur croisee */
  cx.globalAlpha=.028;cx.fillStyle=ENCRE;
  cx.fillRect(0,SOL,W,H-SOL);cx.globalAlpha=1;
  mChemin2(base);
  mChemin(-40,W+40,base);

  /* 5 · ce qui traine sur la terre */
  semis(base,15,(i,o,X)=>{
    const y=mySol(o)-14+hsh(i,46);
    mPierre(X,y,ech(y),i)});
  semis(base,29,(i,o,X)=>{
    const y=mySol(o)+30+hsh(i,26);
    mHerbe(X,y,ech(y),i*.9,.32)});
  semis(base,44,(i,o,X)=>{
    const y=mySol(o)-22+hsh(i,14);
    mMousse(X,y,ech(y),i*1.4)});

  /* 6 · les arbres du bord du chemin, a hauteur d'homme */
  [[-390,.55],[-90,.50],[430,.52],[880,.48]].forEach((q,i)=>{
    const X=base+q[0];if(X<-200||X>W+200)return;
    mErable(X,mySol(q[0])-16,q[1],i*2.1,op(.82))});
  [[-200,.60],[640,.56],[1120,.58]].forEach((q,i)=>{
    const X=base+q[0];if(X<-180||X>W+180)return;
    mPin(X,mySol(q[0])-12,q[1],op(.86))});
  semis(base,104,(i,o,X)=>{
    const y=mySol(o)-18+hsh(i,20);
    mFougere(X,y,ech(y)*.9,i*1.6)});

  /* 7 · le croisement lui-meme */
  if(complet>0){
    cx.globalAlpha=complet;
    mDosojin(base+MX-96,mySol(MX-96)+6,ech(mySol(MX)+6));
    mPoteau(base+MX-52,mySol(MX-52)+8,ech(mySol(MX)+8));
    mEtal(base+MX+62,mySol(MX+62)+4,ech(mySol(MX)+4));
    const gx=base+MX+26;
    if(gx>-80&&gx<W+80){
      ombre(gx,mySol(MX)+8,22,.15);
      guerrier(gx,mySol(MX)+8,"marchand","assis",tick,-1,.95,.3)}
    cx.globalAlpha=1}

  /* 8 · la lumiere qui perce la canopee */
  cx.globalAlpha=ouv;
  rais(base+MX-190,SOL-90,240,24,.13);
  rais(base+MX+40,SOL-90,240,17,.10);
  rais(base+MX+250,SOL-90,240,29,.12);
  cx.globalAlpha=1;
  mPoussiere(base,ouv);

  /* 9 · les cannes du premier plan : le heros passe entre elles */
  semis(base,206,(i,o,X)=>{
    const pres=Math.max(0,Math.min(1,1-Math.abs(X-212)/215));
    bambouT(X,PIED_S+26,268+hsh(i,72),8.6,op(.36)*(1-pres*.86),i*1.9)});
  mFeuilles(base,ouv);

  /* 10 · la borne du lieu */
  borne(sx(-60),PIED_S+8,44,"marchand")
}

/* ---------- dans la station ---------- */
/* Aucun changement de repere : le heros reste a l'ecran et c'est lui
   qui pilote ROUTE.d. L'entree en station ne deplace donc rien. */

const HA={y:PIED_S,dir:1,pas:0,pres:null,fait:{},prier:0,tx:null};
const HAUT_H=252, BAS_H=312;
const OFFSETS={torii:180,toroG:320,toroD:452,temple:640,abri:300,etal:300,elle:340,
               porte:300,sortie:1040};
const HA_FIN=1180, HA_DEBUT=-260;
/* la porte du village tient en trois enjambees : on ne s'y attarde pas */
const finHalte=()=>HALTE.type==="village"?620:
  (HALTE.type==="appel"?1320:HA_FIN);
const sortieHalte=()=>HALTE.type==="village"?500:
  (HALTE.type==="appel"?1180:OFFSETS.sortie);

function entrerHalte(){
  HA.y=PIED_S;HA.dir=1;HA.pas=0;HA.pres=null;HA.fait={};HA.prier=0;HA.tx=null;
  E=null;FLECHES.length=0;
  mode="halte";note(HALTE.nom+".");maj();
  bruit(HALTE.type==="sanctuaire"?"cloche":
        (HALTE.type==="forge"?"marteau":
        (HALTE.type==="appel"?"porte":"clic")));
  /* La premiere fois qu'on met le pied a la ferme, on apprend pourquoi
     elle appelle. Ensuite le recruteur la raconte a la demande. */
  if(HALTE.type==="appel"&&!S.fermeVue){S.fermeVue=1;svMarque();
    lancerZone(3,S.monde|0,"ferme")}
}
function sortirHalte(){
  HALTE.actif=0;HALTE.fait=1;mode="route";
  0;maj()
}
function ouvertureHalte(){               /* 0 loin, 1 sur place : pilote tout le devoilement */
  return Math.max(0,Math.min(1,1-Math.abs(HALTE.wx-ROUTE.d)/260))
}
function propsHalte(){
  const t=HALTE.type, P=[];
  if(t==="sanctuaire")P.push({id:"temple",o:OFFSETS.temple,nom:"L'autel",act:"PRIER",
    txt:"Une pierre creusée d'eau, une corde, une cloche. Personne."});
  else if(t==="repos")P.push({id:"repos",o:OFFSETS.abri,nom:"L'abri de la halte",act:"SE REPOSER",
    txt:"Un banc, un toit de chaume, un feu qui fume encore."});
  else if(t==="marchand")P.push({id:"marchand",o:OFFSETS.etal,nom:"Le colporteur",act:"VENDRE",
    txt:"Il a fait dix lieues aujourd'hui et il en fera dix demain."});
  else if(t==="rencontre")P.push({id:"elle",o:OFFSETS.elle,nom:"Elle",act:"LUI PARLER",
    txt:"Elle s'est arrêtée au bord du chemin. Elle ne semble pas pressée."});
  else if(t==="appel"){
    P.push({id:"panneau",o:90,nom:"Le panneau",act:"LIRE",
      txt:"Une planche fraîchement peinte, à l'entrée d'un champ qu'on n'a pas piétiné."});
    P.push({id:"recruteur",o:196,nom:"Le recruteur",act:"L'ÉCOUTER",
      txt:"Un homme assis sur une botte de paille. Il n'a pas d'arme."});
    P.push({id:"grange",o:320,nom:"Le grenier",act:"RÉPONDRE À L'APPEL",
      txt:"Le toit déborde de partout. Dessous, du grain, et de la place."})}
  else if(t==="village")P.push({id:"porte",o:OFFSETS.porte,nom:"La porte",
    act:"ENTRER AU VILLAGE",
    txt:"Le muret, l'arche, et derrière : des toits que tu connais."});
  P.push({id:"sortie",o:sortieHalte(),nom:"La route",act:"REPRENDRE LA ROUTE",
    txt:"Le chemin continue vers l'est."});
  return P
}
function procheHalte(){
  let b=null,bd=76;
  for(const p of propsHalte()){
    const d=Math.abs(ROUTE.d-(HALTE.wx+p.o));
    if(d<bd){bd=d;b=p}}
  return b
}
function bougerHalte(){
  if(HA.prier>0){
    HA.prier--;HA.pas=0;
    if(HA.prier===0){
      S.vie=gardeMax();S.alerte=0;S.benediction=dureeBeni();gagnerPriere();
      note("La cloche s'éteint. La lame te semble plus légère.");maj()}
    return
  }
  let dx=0,dy=0;
  const k=n=>touches[n]?1:0;
  dx=k("arrowright")+k("d")-k("arrowleft")-k("q")-k("a");
  dy=k("arrowdown")+k("s")-k("arrowup")-k("z")-k("w");
  if(dx||dy)HA.tx=null;
  else if(HA.tx!==null){
    const e=HA.tx-ROUTE.d;
    if(Math.abs(e)<9)HA.tx=null;else dx=e>0?1:-1}
  if(dy)HA.y=Math.max(HAUT_H,Math.min(BAS_H,HA.y+dy*3.4));
  if(dx){
    HA.dir=dx>0?1:-1;
    ROUTE.d=Math.max(HALTE.wx+HA_DEBUT,Math.min(HALTE.wx+finHalte(),ROUTE.d+dx*6.8));
    ROUTE.ph+=6.8/FOULEE;HA.pas++
  }else HA.pas=0;
  if(ROUTE.d>=HALTE.wx+finHalte()-2){sortirHalte();return}
  HA.pres=procheHalte()
}
function agirHalte(){
  const p=HA.pres;if(!p||HA.prier>0)return;
  if(p.id==="sortie"){sortirHalte();return}
  if(p.id==="porte"){RETOUR="halte";allerA("village");return}
  if(p.id==="panneau"){
    note("« Vagabond, homme et soldat en tout genre, venez découvrir la culture du riz au village ! »");
    return}
  if(p.id==="recruteur"){
    /* Il raconte. La premiere fois c'est automatique en arrivant ; ici on
       la lui redemande, et il la redit volontiers. */
    if(!HA.fait.recit){HA.fait.recit=1;lancerZone(3,S.monde|0,"ferme");
      note("« Assieds-toi. Je vais te dire pourquoi on t'appelle. »");return}
    const R=["« La guerre est finie, tu sais. Personne ne te l'a dit ? »",
             "« On manque de bras. On ne demande pas d'où tu viens. »",
             "« Ta lame ne sert plus à rien ici. Elle coupera bien les gerbes. »",
             "« Trois repas, un toit. C'est plus que ce que t'a laissé ton seigneur. »"];
    S.appelDit=((S.appelDit||0)+1)%R.length;
    note(R[S.appelDit]);return}
  if(p.id==="grange"){
    /* On ne repart pas du torii : la ferme donne sur le bas du village,
       la ou la terre commence. Le personnage se retrouve devant les
       champs, a deux pas de la descente. */
    const C=LIEUX.find(l=>l.id==="champs");
    VILLAGE_X=C?C.x-52:170;
    if(!S.appelFait){S.appelFait=1;
      note("Tu poses ton barda sous l'auvent. Pour la première fois depuis Sekigahara, personne ne te regarde la main.")}
    else note("Le sentier de la ferme redescend au bas du village.");
    RETOUR="halte";allerA("village");return}
  if(p.id==="temple"){
    if(HA.fait.temple){note("Tu t'es déjà recueilli ici.");return}
    HA.fait.temple=1;HA.prier=52;HA.tx=null;
    note("Tu t'agenouilles devant l'autel.");maj();return}
  if(HA.fait[p.id]&&p.id!=="elle"){note("Il n'y a plus rien à faire ici.");return}
  HA.fait[p.id]=1;
  if(p.id==="repos"){
    S.vie=gardeMax();S.alerte=0;
    if(S.breches>0){S.breches=Math.max(0,S.breches-6);
      note("Tu reprends ton souffle et repasses le fil. Garde rétablie.")}
    else note("Tu reprends ton souffle. Garde rétablie.")}
  else if(p.id==="marchand"){
    if(S.armes>0){const g=S.armesVal,n=S.armes;S.mon+=g;S.armes=0;S.armesVal=0;
      note("Il t'achète "+n+" lame"+(n>1?"s":"")+" pour "+num(g)+" 銭.")}
    else note("« Reviens quand tu auras trouvé quelque chose qui brille. »")}
  else if(p.id==="elle"){
    S.affinite=(S.affinite||0)+1;RENC.t=tick;RENC.actif=1;note(repliqueFemme())}
  maj()
}

/* ---------- le lieu, dessine en coordonnees du monde ---------- */
function abriHalte(x,y){
  forme([[x-46,y],[x-46,y-30],[x+34,y-30],[x+34,y]],1.1);
  cx.fillStyle=PAPIER;cx.fillRect(x-40,y-24,68,24);
  forme([[x-58,y-28],[x+46,y-36],[x+46,y-27],[x-58,y-19]],1.3);
  for(const d of[-1,1])ligne([[x+d*44,y-32],[x+d*46,y]],2.6,.7);
  forme([[x-30,y],[x+6,y],[x+6,y-9],[x-30,y-9]],.9);
  cx.globalAlpha=.5;
  for(let i=0;i<4;i++){const p=((tick*.5+i*30)%120)/120;tache(x+22,y-40-p*36,2+p*4,1.2)}
  cx.globalAlpha=1
}
function etalHalte(x,y){
  forme([[x-40,y],[x+40,y],[x+40,y-26],[x-40,y-26]],1.1);
  for(const d of[-1,1])ligne([[x+d*38,y-24],[x+d*32,y-74]],2.4,.7);
  forme([[x-48,y-70],[x+44,y-78],[x+44,y-68],[x-48,y-60]],1.3);
  for(let i=0;i<4;i++)tache(x-26+i*17,y-32,5.4,1.2);
  ligne([[x-46,y-64],[x-52,y-30]],1.4,.9);
  guerrier(x+2,y+2,"marchand","assis",tick,-1,.9,.3)
}
function autel(x,y){
  templeBois(x,y,1.15);
  forme([[x-150,y],[x-102,y],[x-102,y-16],[x-150,y-16]],1.1);
  cx.fillStyle=PAPIER;cx.fillRect(x-145,y-14,38,7);
  ligne([[x-140,y-20],[x-120,y-24],[x-112,y-18]],1.8,.8);
  ligne([[x,y-152],[x,y-120]],1.6,.9);
  forme([[x-9,y-120],[x+9,y-120],[x+11,y-104],[x-11,y-104]],1.0)
}
function bosquet(sx,complet,ouv){
  /* sx(o) : offset dans la station -> abscisse ecran. Le meme des deux cotes,
     donc rien ne saute au passage. */
  const op=b=>1-ouv*(1-b);
  for(let i=0;i<52;i++){
    const o=-320+i*30+((i*37)%15);
    bambouT(sx(o),PIED_S-16,152+((i*53)%72),3.5,op(.17),i*.7)}
  for(let i=0;i<26;i++){
    const o=-300+i*58+((i*29)%19);
    bambouT(sx(o),PIED_S-6,198+((i*61)%82),5,op(.37),i*1.1)}
  if(complet>0){
    cx.globalAlpha=complet;
    rais(sx(60),PIED_S-250,250,26,.30);rais(sx(430),PIED_S-250,250,17,.24);
    rais(sx(800),PIED_S-250,250,30,.27);
    dalles(sx(120),sx(760),PIED_S+6);
    toriiPierre(sx(OFFSETS.torii),PIED_S+2,120,92);
    toro(sx(OFFSETS.toroG),PIED_S+3,1);toro(sx(OFFSETS.toroD),PIED_S+3,1);
    autel(sx(OFFSETS.temple),PIED_S+2);
    cx.globalAlpha=1}
  for(let i=0;i<9;i++){
    const o=-260+i*170+((i*71)%40), bx=sx(o*1.06);
    const pres=Math.max(0,Math.min(1,1-Math.abs(bx-212)/140));
    bambouT(bx,PIED_S+20,272+((i*67)%58),9.2,op(.42)*(1-pres*.66),i*1.7)}
  for(let i=0;i<9;i++){
    const p=((tick*.6+i*80)%520)/520;
    const fx=sx(-200+i*150+Math.sin(p*7+i)*24), fy=PIED_S-230+p*250;
    cx.globalAlpha=(.30+.35*ouv);
    forme([[fx,fy],[fx+11,fy-6],[fx+22,fy-3],[fx+11,fy+3]],1.2);
    cx.globalAlpha=1}
}
/* ---------- 門 · la porte du village ---------- */
/* Elle ne remplace plus le ciel : le monde garde le sien, sinon l'arrivee
   sur la station fait un a-coup. Tout se peint donc a l'encre courante —
   murs chaules en reserve de papier, pierre en lavis, tuiles pleines —
   ce qui la rend juste aussi bien sur la route que dans les mondes
   inverses. La palette froide est mise de cote plus bas, pour la zone
   a venir. */

function pTuiles(x0,x1,y,h,pas){          /* une file de tuiles rondes */
  forme([[x0,y],[x1,y],[x1,y+h],[x0,y+h]],.6,lav(.78));
  for(let x=x0;x<=x1;x+=pas){
    cx.beginPath();cx.arc(x,y+h*.5,h*.62,3.34,6.08);
    cx.fillStyle=lav(.52);cx.fill()}
  cx.globalAlpha=.5;ligne([[x0,y+h],[x1,y+h]],1,.5,ENCRE);cx.globalAlpha=1
}
function pMuret(x0,x1,y){                 /* le muret de pierre seche */
  const h=26;
  forme([[x0,y],[x1,y],[x1,y-h],[x0,y-h]],.8,lav(.30));
  for(let r=0;r<3;r++){
    const yy=y-4-r*8, dec=(r%2)*9;
    for(let x=x0+dec;x<x1;x+=19){
      forme([[x+1.5,yy],[x+16,yy-.6],[x+16.5,yy-6],[x+2,yy-5.4]],1.1,
            ((x+r)%3)?lav(.16):lav(.42))}}
  pTuiles(x0-4,x1+4,y-h-7,7,9)
}
function pMaison(x,ys,L,ht,toit){         /* mur chaule, charpente apparente, tuiles */
  forme([[x-L,ys],[x+L,ys],[x+L,ys-ht],[x-L,ys-ht]],.9,PAPIER);
  cx.globalAlpha=.5;ligne([[x-L,ys],[x+L,ys]],1.4,.5,ENCRE);cx.globalAlpha=1;
  forme([[x-L,ys],[x+L,ys],[x+L,ys-4],[x-L,ys-4]],.6,lav(.14));
  cx.globalAlpha=.62;
  for(let i=-2;i<=2;i++)ligne([[x+i*L*.42,ys-ht+3],[x+i*L*.42,ys-3]],1.5,.4,ENCRE);
  ligne([[x-L,ys-ht*.55],[x+L,ys-ht*.55]],1.4,.4,ENCRE);cx.globalAlpha=1;
  forme([[x-L*.34,ys],[x+L*.34,ys],[x+L*.34,ys-ht*.52],[x-L*.34,ys-ht*.52]],.6,lav(.72));
  cx.globalAlpha=.35;
  forme([[x-L*.28,ys-ht*.08],[x+L*.28,ys-ht*.08],[x+L*.28,ys-ht*.44],
         [x-L*.28,ys-ht*.44]],.5,PAPIER);cx.globalAlpha=1;
  const hy=ys-ht;
  forme([[x-L*1.28,hy],[x+L*1.28,hy],[x+L*.82,hy-toit],[x-L*.82,hy-toit]],1.0,lav(.74));
  cx.globalAlpha=.34;
  for(let i=-4;i<=4;i++)ligne([[x+i*L*.3,hy],[x+i*L*.2,hy-toit]],1.2,.5,PAPIER);
  cx.globalAlpha=1;
  forme([[x-L*.9,hy-toit],[x+L*.9,hy-toit],[x+L*.86,hy-toit-4],[x-L*.86,hy-toit-4]],.6,ENCRE);
  pTuiles(x-L*1.32,x+L*1.32,hy-2,6,8)
}
function pArche(x,y,e){                   /* l'arche de pierre : le seuil */
  const H=104*e, L=56*e;
  [-1,1].forEach(d=>{
    forme([[x+d*L,y],[x+d*(L+11),y],[x+d*(L+8),y-H],[x+d*(L-1),y-H]],1.0,lav(.34));
    cx.globalAlpha=.4;
    for(let k=0;k<5;k++)
      ligne([[x+d*(L+1),y-8-k*H*.19],[x+d*(L+10),y-9-k*H*.19]],1.2,.6,ENCRE);
    cx.globalAlpha=1});
  forme([[x-L-19,y-H],[x+L+19,y-H],[x+L+13,y-H-10],[x-L-13,y-H-10]],1.0,lav(.22));
  forme([[x-L-6,y-H+16],[x+L+6,y-H+16],[x+L+6,y-H+23],[x-L-6,y-H+23]],.8,lav(.34));
  pTuiles(x-L-22,x+L+22,y-H-16,7,9);
  forme([[x-13,y-H+20],[x+13,y-H+20],[x+13,y-H+42],[x-13,y-H+42]],.7,lav(.70));
  cx.fillStyle=PAPIER;cx.textAlign="center";
  cx.font='600 15px "Shippori Mincho",serif';
  cx.fillText("里",x,y-H+37);cx.textAlign="left"
}
/* Reserve pour une zone a venir : le meme lieu, mais en froid.
   Gris de pierre, murs blancs, ciel bleu delave — rien de creme. */
const FROID={ciel:["#c3ceda","#e7ecf0"],mont:["#b4c0cb","#9aa8b6"],
             pierre:"#9aa1a6",pierreC:"#c2c8cc",pierreS:"#6e767d",
             tuile:"#5d6870",tuileC:"#828e97",mur:"#f2f4f3",bleu:"#7d95ad"};

function decorPorte(sx,complet,ouv){
  const b=sx(0), x0=sx(-300), x1=sx(760);
  cx.save();cx.beginPath();cx.rect(x0,0,x1-x0,H);cx.clip();
  /* les toits se pressent derriere le mur */
  [[-150,44,30,15],[-40,52,36,17],[70,40,26,13],[168,58,40,19],[290,46,31,15],
   [400,50,34,16],[520,42,27,14]].forEach(m=>{
    const X=b+m[0]; if(X<x0-90||X>x1+90)return;
    pMaison(X,PIED_S-30,m[2],m[1],m[3])});
  /* le muret court, l'arche l'interrompt */
  pMuret(x0-10,b-64,PIED_S-4);
  pMuret(b+64,x1+10,PIED_S-4);
  pArche(b,PIED_S-2,1);
  /* les dalles du seuil */
  cx.globalAlpha=.22;
  forme([[b-118,PIED_S+4],[b+118,PIED_S+4],[b+150,H],[b-150,H]],1.2,ENCRE);
  cx.globalAlpha=.28;
  for(let k=-3;k<=3;k++)ligne([[b+k*36,PIED_S+5],[b+k*46,H]],1.3,.8,ENCRE);
  cx.globalAlpha=1;
  /* les deux lanternes de pierre */
  [-1,1].forEach(d=>{
    const lx=b+d*104;
    forme([[lx-9,PIED_S+2],[lx+9,PIED_S+2],[lx+6,PIED_S-9],[lx-6,PIED_S-9]],.8,lav(.62));
    forme([[lx-5,PIED_S-9],[lx+5,PIED_S-9],[lx+5,PIED_S-26],[lx-5,PIED_S-26]],.7,lav(.34));
    forme([[lx-11,PIED_S-26],[lx+11,PIED_S-26],[lx+9,PIED_S-38],[lx-9,PIED_S-38]],.9,lav(.22));
    forme([[lx-14,PIED_S-38],[lx+14,PIED_S-38],[lx,PIED_S-49]],1.0,lav(.66));
    cx.globalAlpha=.6;tache(lx,PIED_S-32,4.4,.6,PAPIER);cx.globalAlpha=1});
  cx.restore();
  cx.globalAlpha=1;
  borne(sx(-190),PIED_S+8,44,"village")
}

/* ---------- l'embranchement du depart ---------- */
/* Au tout premier ennemi, la route n'a pas encore vraiment commence : un
   sentier part encore vers les montagnes. On ne le dessine qu'a partir de
   la deuxieme generation — la premiere doit le trouver seule.
   Il est plante a un endroit de la route, pas colle a l'ecran : on le voit
   arriver au ras de l'horizon, descendre et grandir a mesure qu'on le
   rejoint, puis sortir par la gauche. Une fois depasse, il est derriere
   soi — et le village avec lui. */
const EMB={wx:300,surv:0};
const embX=()=>212+(EMB.wx-ROUTE.d);
const embEch=()=>{                       /* il grossit a mesure qu'on le rejoint */
  const d=Math.max(0,EMB.wx-ROUTE.d);
  return Math.max(.42,Math.min(1,1.05-d/560))
};
/* Loin, il se tient au ras de l'horizon, au pied des arbres du fond ;
   en approchant il descend vers l'avant du chemin. */
const embY=()=>204+(embEch()-.42)/.58*48;
const embPasse=()=>ROUTE.d>EMB.wx+150;   /* on l'a laisse derriere */
function surEmbranchement(x,y){
  if(!peutAllerVillage()||mode!=="route"||embPasse())return 0;
  const X=embX(), e=embEch(), Y=embY();
  return x>X-46*e&&x<X+52*e&&y>Y-58*e&&y<Y+34*e
}
function dessinerEmbranchement(){
  if(!embranchementVisible()||embPasse())return;
  const e=embEch(), X=embX();
  if(X<-140||X>W+140)return;
  const y=embY();
  cx.save();cx.translate(X,y);cx.scale(e,e);cx.translate(-X,-y);
  const x=X;
  /* le sentier qui s'echappe vers les cretes */
  cx.globalAlpha=.30;
  const g=[],d=[];
  for(let i=0;i<=8;i++){const u=i/8;
    const w=17*(1-u)+1.4, cx0=x-u*54+Math.sin(u*2.6)*7, cy=y+28-u*36;
    g.push([cx0-w,cy]);d.push([cx0+w,cy])}
  forme(g.concat(d.reverse()),1.1,lav(.5));
  cx.globalAlpha=1;
  /* le poteau et sa planche */
  ligne([[x,y+28],[x,y-14]],2.6,.7);
  forme([[x-2,y-14],[x+40,y-18],[x+40,y-4],[x-2,y-1]],1.1);
  cx.globalAlpha=.55;
  ligne([[x+4,y-11],[x+34,y-14]],1.1,.5,PAPIER);
  ligne([[x+4,y-7],[x+27,y-9.6]],1.1,.5,PAPIER);cx.globalAlpha=1;
  /* la fleche, au-dessus : c'est elle qu'on clique */
  const b=Math.sin(tick*.11)*1.8;
  const fy=y-34+b;
  cx.globalAlpha=EMB.surv?1:.72;
  ligne([[x+4,fy+12],[x+4,fy-6]],2.4,.6);
  forme([[x+4,fy-13],[x-4,fy-3],[x+12,fy-3]],1.0);
  cx.globalAlpha=1;
  cx.restore();
  if(EMB.surv){                          /* l'infobulle garde sa taille */
    const t="vers le village", w=78;
    const tx=X+22*e, ty=y-38*e;
    cx.globalAlpha=.93;
    forme([[tx,ty-14],[tx+w,ty-14],[tx+w,ty],[tx,ty]],.7,PAPIER);
    cx.globalAlpha=.55;ligne([[tx,ty],[tx+w,ty]],1,.5);cx.globalAlpha=1;
    cx.fillStyle=ENCRE;cx.font='11px "Shippori Mincho",serif';cx.textAlign="left";
    cx.fillText(t,tx+6,ty-4)}
}

