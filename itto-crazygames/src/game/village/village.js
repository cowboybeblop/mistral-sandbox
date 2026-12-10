/* ---------- village ---------- */
/* Le village est un monde de 1800 px parcouru par une camera.
   Les plans de fond defilent moins vite -> profondeur. */
const MONDE=1800, SOLV=196, HAUT=218, BAS=314;
const CAMV={x:0};

const LIEUX=[
 {id:"torii",  kan:"鳥",nom:"Le torii",   x:96,  by:296,w:52,h:66,act:"REPRENDRE LA ROUTE",
  txt:"Au-delà, la route et ce qu'elle traîne."},
 {id:"forge",  kan:"鍛",nom:"La forge",   x:470, by:256,w:36,h:60,act:"AFFÛTER",  sec:0,
  txt:"Le forgeron reconnaît une lame bien tenue."},
 {id:"puits",  kan:"井",nom:"Le puits",   x:690, by:288,w:34,h:24,act:"PUISER",
  txt:"L'eau est fraîche. Les villageois y laissent des offrandes."},
 {id:"auberge",kan:"宿",nom:"L'auberge",  x:940, by:250,w:42,h:78,act:"RECRUTER", sec:1,
  txt:"On y boit, et on y trouve des bras à louer."},
 {id:"temple", kan:"寺",nom:"Le temple",  x:1610,by:246,w:52,h:88,act:"SE RETIRER",
  txt:"Les moines n'ont rien à te vendre. Seulement à te reprendre."},
 {id:"boutique",kan:"店",nom:"Le brocanteur",x:1256,by:268,w:38,h:62,act:"VENDRE",
  txt:"Il achète tout ce qui brille, sans jamais demander d'où ça vient."},
 {id:"teinturier",kan:"装",nom:"Le teinturier",x:1038,by:266,w:34,h:56,act:"SE CHANGER",
  txt:"Il teint, il coupe, il rhabille."},
 {id:"armurerie",kan:"具",nom:"L'armurerie",x:1480,by:264,w:38,h:64,act:"S'ÉQUIPER", sec:2,
  txt:"L'armurier lace, rive et rembourre. Il ne te demandera pas où tu vas."},
 {id:"champs", kan:"田",nom:"Les champs",  x:1762,by:280,w:64,h:40,act:"DESCENDRE AUX CHAMPS",
  txt:"Le village s'arrête là. En contrebas, l'eau et la terre nue."}
];
/* batiments sans interaction, pour remplir le village */
const MAISONS=[
 {x:252, by:268,w:34,h:54,type:"minka",  fumee:1},
 {x:600, by:250,w:28,h:46,type:"machiya",fumee:1},
 {x:812, by:276,w:31,h:50,type:"minka",  fumee:1},
 {x:1124,by:258,w:30,h:48,type:"machiya"},
 {x:1246,by:282,w:27,h:42,type:"etal"},
 {x:1402,by:264,w:30,h:56,type:"grange"},
 {x:1722,by:274,w:27,h:46,type:"machiya",fumee:1}
];
const ARBRES_V=[[170,226],[380,232],[560,220],[760,238],[1020,224],
                [1180,240],[1330,222],[1500,236],[1680,228]];
const LANTERNES=[[900,238],[982,238],[1105,246],[1258,266],[1596,228],[1666,228]];
const BANNIERES=[[878,244,54],[1078,252,46],[1560,230,60]];
const LINGE=[[300,244,392],[1268,258,1348]];

/* ---------- villageois ---------- */
const PNJ=[
 {x:300,x0:250,x1:430,type:"paysan", act:"marche",v:1.5,dir:1},
 {x:640,x0:600,x1:760,type:"femme",  act:"marche",v:1.2,dir:-1},
 {x:1150,x0:1060,x1:1300,type:"marchand",act:"marche",v:1.3,dir:1},
 {x:1450,x0:1360,x1:1560,type:"paysan",act:"marche",v:1.6,dir:-1},
 {x:1050,x0:960,x1:1220,type:"enfant",act:"marche",v:2.6,dir:1},
 {x:1090,x0:960,x1:1220,type:"enfant",act:"marche",v:2.4,dir:-1},
 {x:446, y:300,type:"forgeron",act:"forge"},
 {x:1636,y:296,type:"moine",  act:"priere"},
 {x:922, y:308,type:"marchand",act:"assis"},
 {x:1132,y:302,type:"femme",  act:"balai"}
];
PNJ.forEach(p=>{p.y=p.y||(HAUT+18+((p.x*7)%(BAS-HAUT-30)));p.ph=(p.x|0)%60;p.pas=0;p.pause=0});

function majPNJ(){
  PNJ.forEach(p=>{
    p.ph++;
    if(p.act!=="marche"){p.pas=0;return}
    if(p.pause>0){p.pause--;p.pas=0;return}
    p.x+=p.v*p.dir;p.pas++;
    if(p.x<p.x0){p.x=p.x0;p.dir=1;p.pause=10+((p.ph*13)%40)}
    if(p.x>p.x1){p.x=p.x1;p.dir=-1;p.pause=10+((p.ph*7)%40)}
  })
}
function posePNJ(p){
  if(p.act==="marche")return p.pas?"marche":"garde";
  if(p.act==="forge")return Math.floor(p.ph/3)%2?"travailH":"travailB";
  if(p.act==="priere")return "courbe";
  if(p.act==="balai")return Math.floor(p.ph/4)%2?"balai":"balai2";
  if(p.act==="assis")return "assis";
  return "garde"
}

/* ---------- signes de vie ---------- */
const FUMEE=[];
function majFumee(){
  MAISONS.concat(LIEUX.filter(l=>l.id==="forge")).forEach((m,i)=>{
    if(!m.fumee&&m.id!=="forge")return;
    if(tick%7===(i*3)%7&&FUMEE.length<70)
      FUMEE.push({x:m.x+(m.type==='machiya'?-m.w*.5:m.w*.42),y:m.by-m.h*1.02,r:2+Math.random()*2,t:1,v:.5+Math.random()*.4})});
  for(let i=FUMEE.length-1;i>=0;i--){
    const f=FUMEE[i];f.y-=f.v;f.x+=.35+Math.sin(f.y*.06)*.5;f.r+=.18;f.t-=.017;
    if(f.t<=0)FUMEE.splice(i,1)}
}
function fumee(){
  FUMEE.forEach(f=>{cx.globalAlpha=f.t*.22;tache(f.x,f.y,f.r,1.1)});cx.globalAlpha=1
}
function lanterne(x,y,t,i){
  const a=Math.sin(t*.09+i)*.16;
  const cx0=x+Math.sin(a)*9, cy0=y+9;
  ligne([[x,y],[cx0,cy0]],1.1,.4);
  forme([[cx0-5,cy0],[cx0+5,cy0],[cx0+6,cy0+7],[cx0+5,cy0+13],
         [cx0-5,cy0+13],[cx0-6,cy0+7]],.7,"#a8413a");
  ligne([[cx0-5,cy0+6],[cx0+5,cy0+6]],.8,.3,"#e8dec5")
}
function banniere(x,y,h,t,i){
  ligne([[x,y],[x,y+h+16]],1.7,.5);
  const pts=[];
  for(let k=0;k<=6;k++){const u=k/6;
    pts.push([x+2+Math.sin(t*.13+u*3.4+i)*(2+u*4),y+4+u*h])}
  for(let k=6;k>=0;k--){const u=k/6;
    pts.push([x+13+Math.sin(t*.13+u*3.4+i)*(2+u*4),y+4+u*h])}
  forme(pts,.8,"#a8413a")
}
function linge(x1,y,x2,t){
  ligne([[x1,y],[(x1+x2)/2,y+5],[x2,y]],.8,.4);
  const n=Math.max(2,Math.floor((x2-x1)/34));
  for(let i=0;i<n;i++){
    const u=(i+.6)/n, x=x1+(x2-x1)*u, yy=y+Math.sin(u*Math.PI)*5;
    const on=Math.sin(t*.16+i*1.3)*3;
    forme([[x-8,yy],[x+8,yy],[x+9+on,yy+18],[x-7+on,yy+18]],1.0)}
}
const OISEAUX={x:-100,y:70,t:0,actif:0};
function majOiseaux(){
  if(!OISEAUX.actif&&tick%320===0){OISEAUX.actif=1;OISEAUX.x=-80;
    OISEAUX.y=54+Math.random()*40}
  if(OISEAUX.actif){OISEAUX.x+=5.5;if(OISEAUX.x>MONDE+80)OISEAUX.actif=0}
}
function oiseaux(){
  if(!OISEAUX.actif)return;
  for(let i=0;i<5;i++){
    const x=OISEAUX.x-i*26, y=OISEAUX.y+Math.sin(i*1.7)*13+Math.sin(tick*.3+i)*2;
    const o=Math.sin(tick*.55+i*.8)*4;
    cx.globalAlpha=.5;
    ligne([[x-5,y+o],[x,y],[x+5,y+o]],1.2,.5);cx.globalAlpha=1}
}

/* ---------- architecture ---------- */
/* Toutes les fonctions prennent w = DEMI-largeur.
   Regle absolue : la base du toit retombe SOUS le haut du mur (recouvrement),
   sinon il flotte. Verifie par le test de continuite verticale. */

function toiture(x,y,L,h,courbe,sori){
  /* y = haut du mur. Le toit deborde de L et retombe de h*0.11 en dessous. */
  const n=14,pts=[];
  for(let i=0;i<=n;i++){
    const dx=i/n*2-1,a=Math.abs(dx);
    let py=y-h*(1-Math.pow(a,courbe));
    if(a>.78)py-=sori*h*Math.pow((a-.78)/.22,2);   /* releve des extremites */
    pts.push([x+dx*L,py])}
  pts.push([x+L*.99,y+h*.11],[x-L*.99,y+h*.11]);
  forme(pts,1.1)
}
function faite(x,y,L,h){                 /* poutre faitiere du chaume */
  forme([[x-L*.17,y-h-h*.03],[x+L*.17,y-h-h*.03],
         [x+L*.19,y-h+h*.09],[x-L*.19,y-h+h*.09]],.7)
}
function mur(x,by,w,haut){
  forme([[x-w,by],[x-w,by-haut],[x+w,by-haut],[x+w,by]],1.0)
}
function porte(x,by,w,h,noren){
  cx.fillStyle=PAPIER;cx.fillRect(x-w,by-h,w*2,h);
  if(noren)forme([[x-w-1,by-h],[x+w+1,by-h],
                  [x+w+1,by-h+h*.34],[x-w-1,by-h+h*.34]],.6,"#a8413a")
}
function fenetre(x,y,w,h){               /* claire-voie : ouverture + barreaux */
  cx.fillStyle=PAPIER;cx.fillRect(x-w,y,w*2,h);
  for(let i=1;i<=3;i++){const bx=x-w+i*w*2/4;
    forme([[bx-.7,y],[bx+.7,y],[bx+.7,y+h],[bx-.7,y+h]],.35)}
}
function cheminee(x,y,l,h){
  forme([[x-l,y],[x-l,y-h],[x+l,y-h],[x+l,y]],.8);
  forme([[x-l*1.5,y-h],[x+l*1.5,y-h],[x+l*1.5,y-h-2.5],[x-l*1.5,y-h-2.5]],.6)
}

/* ---------- types de batiments ---------- */
/* Les maisons du village suivent le meme vocabulaire que la porte :
   mur chaule en reserve de papier, charpente apparente, toit de tuiles
   plein avec sa faitiere. Elles cessent d'etre des aplats d'encre. */
function murBlanc(x,ys,L,ht,poutres){
  forme([[x-L,ys],[x+L,ys],[x+L,ys-ht],[x-L,ys-ht]],.9,PAPIER);
  cx.globalAlpha=.55;ligne([[x-L,ys],[x+L,ys]],1.5,.5,ENCRE);cx.globalAlpha=1;
  forme([[x-L,ys],[x+L,ys],[x+L,ys-ht*.07],[x-L,ys-ht*.07]],.6,lav(.11));
  cx.globalAlpha=.60;
  const np=poutres||2;
  for(let i=-np;i<=np;i++)
    ligne([[x+i*L/(np+.4),ys-ht+2],[x+i*L/(np+.4),ys-2]],1.5,.4,ENCRE);
  ligne([[x-L,ys-ht*.56],[x+L,ys-ht*.56]],1.4,.4,ENCRE);
  cx.globalAlpha=1
}
function toitTuiles(x,hy,L,ht,deb){
  forme([[x-L*deb,hy],[x+L*deb,hy],[x+L*.80,hy-ht],[x-L*.80,hy-ht]],1.0,lav(.74));
  cx.globalAlpha=.32;
  for(let i=-4;i<=4;i++)ligne([[x+i*L*.30,hy],[x+i*L*.20,hy-ht]],1.2,.5,PAPIER);
  cx.globalAlpha=1;
  forme([[x-L*.88,hy-ht],[x+L*.88,hy-ht],[x+L*.84,hy-ht-4],[x-L*.84,hy-ht-4]],.6,ENCRE);
  pTuiles(x-L*deb-2,x+L*deb+2,hy-2,6,8)
}
function ouvertureM(x,ys,L,ht,noren){
  forme([[x-L,ys],[x+L,ys],[x+L,ys-ht],[x-L,ys-ht]],.6,lav(.74));
  cx.globalAlpha=.34;
  forme([[x-L*.82,ys-ht*.12],[x+L*.82,ys-ht*.12],[x+L*.82,ys-ht*.86],
         [x-L*.82,ys-ht*.86]],.5,PAPIER);cx.globalAlpha=1;
  if(noren)forme([[x-L*1.1,ys-ht],[x+L*1.1,ys-ht],
                  [x+L*1.1,ys-ht*.68],[x-L*1.1,ys-ht*.68]],.6,ROUGE)
}
function minka(m){                       /* ferme : mur bas, grand toit */
  const{x,by,w,h}=m, ht=h*.44, hy=by-ht;
  murBlanc(x,by,w*.80,ht,2);
  ouvertureM(x-w*.30,by,w*.13,ht*.58,1);
  ouvertureM(x+w*.36,by-ht*.36,w*.11,ht*.24,0);
  toitTuiles(x,hy,w,h*.60,1.30);
  if(m.fumee)cheminee(x+w*.44,hy-h*.56,2.6,h*.18)
}
function machiya(m){                     /* maison de ville, plus haute et etroite */
  const{x,by,w,h}=m, ht=h*.60, hy=by-ht;
  murBlanc(x,by,w*.86,ht,2);
  cx.globalAlpha=.45;
  ligne([[x-w*.86,by-ht*.62],[x+w*.86,by-ht*.62]],1.2,.5,ENCRE);cx.globalAlpha=1;
  ouvertureM(x-w*.28,by,w*.15,ht*.48,1);
  ouvertureM(x+w*.40,by-ht*.32,w*.13,ht*.22,0);
  toitTuiles(x,hy,w,h*.40,1.22);
  if(m.fumee)cheminee(x-w*.52,hy-h*.36,2.4,h*.15)
}
function grange(m){                      /* grenier a riz sur pilotis */
  const{x,by,w,h}=m, ht=h*.46, hy=by-h*.20-ht;
  for(const d of[-1,1])ligne([[x+d*w*.52,by],[x+d*w*.52,by-h*.18]],3.4,.6);
  forme([[x-w*.80,by-h*.16],[x+w*.80,by-h*.16],
         [x+w*.74,by-h*.23],[x-w*.74,by-h*.23]],.8,lav(.70));
  murBlanc(x,by-h*.20,w*.70,ht,1);
  cx.globalAlpha=.42;
  for(let i=1;i<4;i++)
    ligne([[x-w*.70,by-h*.20-ht*i*.24],[x+w*.70,by-h*.20-ht*i*.24]],1.1,.4,ENCRE);
  cx.globalAlpha=1;
  toitTuiles(x,hy,w*.98,h*.46,1.26)
}
function etal(m){                        /* etal de marchand sous auvent */
  const{x,by,w,h}=m;
  forme([[x-w*.9,by],[x+w*.9,by],[x+w*.9,by-h*.26],[x-w*.9,by-h*.26]],1.0);
  for(const d of[-1,1])ligne([[x+d*w*.86,by-h*.24],[x+d*w*.78,by-h*.92]],2.2,.6);
  forme([[x-w*1.15,by-h*.86],[x+w*1.08,by-h*.98],
         [x+w*1.08,by-h*.88],[x-w*1.15,by-h*.76]],1.2);
  for(let i=0;i<3;i++)tache(x-w*.5+i*w*.5,by-h*.34,w*.15,1.0);
  ligne([[x-w*1.1,by-h*.80],[x-w*1.16,by-h*.52]],1.2,.8)
}
/* 装 · l'echoppe du teinturier : une maison de ville, et devant elle des
   pieces d'etoffe mises a secher. On la reconnait a ca et a rien
   d'autre — c'est le seul batiment du village qui a de la couleur qui
   bouge, et ca suffit a le trouver de loin. */
const TEINT_C=["#7a3f3a","#4a5a6b","#6f6a3f","#5a4a63"];
function teinturierB(L){
  const{x,by,w,h}=L;
  machiya({x:x,by:by,w:w,h:h,type:"machiya"});
  /* le noren fendu sur la porte */
  forme([[x-w*.34,by-h*.40],[x+w*.34,by-h*.40],[x+w*.34,by-h*.10],[x-w*.34,by-h*.10]],.7);
  cx.globalAlpha=.75;
  ligne([[x,by-h*.38],[x+1,by-h*.12]],1.4,.4,PAPIER);
  cx.globalAlpha=1;
  /* les etoffes qui sechent, sur une corde tendue devant l'echoppe */
  const x1=x-w*1.35, x2=x+w*1.35, y=by-h*.92;
  ligne([[x1,y],[(x1+x2)/2,y+4],[x2,y]],.8,.4);
  for(let i=0;i<4;i++){
    const u=(i+.5)/4, px=x1+(x2-x1)*u, py=y+Math.sin(u*Math.PI)*4;
    const on=Math.sin(tick*.13+i*1.5)*2.6;
    cx.globalAlpha=.88;
    forme([[px-6,py],[px+6,py],[px+7+on,py+16],[px-5+on,py+16]],.9,TEINT_C[i%4]);
    cx.globalAlpha=1}
}
function armurerieB(L){                  /* atelier ouvert, deux armures montees */
  /* Deux armures completes montees sur leur socle, devant la maison. Un
     premier essai en alignait trois, petites : a l'echelle du village
     elles se lisaient comme une palissade. Deux, hautes comme un homme,
     se reconnaissent tout de suite. */
  const{x,by,w,h}=L, ym=by-h*.54;
  mur(x,by,w*.86,h*.54);
  toiture(x,ym,w*1.10,h*.44,1.45,.16);
  porte(x+w*.34,by,w*.26,h*.36,1);
  fenetre(x-w*.30,by-h*.40,w*.22,h*.17);
  cheminee(x+w*.34,ym-h*.30,3,h*.18);
  /* le rateau a lances, a droite de la porte */
  for(let k=0;k<4;k++){
    const lx=x+w*.70+k*w*.10;
    ligne([[lx,by+1],[lx+2,by-h*.58]],1.5,.5);
    forme([[lx+1,by-h*.58],[lx+4,by-h*.66],[lx+3,by-h*.56]],.6)}
  /* une seule armure, montee devant l'atelier et bien degagee du mur :
     deux se confondaient avec la masse du batiment */
  {
    const ax=x-w*.95, ab=by+5, T=h*.72;
    ombre(ax,ab,w*.16,.12);
    ligne([[ax,ab],[ax,ab-T*.30]],1.6,.5);              /* le socle */
    forme([[ax-w*.09,ab],[ax+w*.09,ab],[ax+w*.06,ab-4],[ax-w*.06,ab-4]],.7);
    /* le kusazuri : quatre pans qui s'evasent */
    forme([[ax-w*.13,ab-T*.28],[ax+w*.13,ab-T*.28],
           [ax+w*.17,ab-T*.06],[ax-w*.17,ab-T*.06]],.9);
    for(let i=1;i<4;i++){cx.globalAlpha=.34;
      ligne([[ax-w*.16+i*.4,ab-T*.10-i*T*.05],[ax+w*.16,ab-T*.10-i*T*.05]],1,.3,PAPIER);
      cx.globalAlpha=1}
    /* le do : le torse, plus large en haut */
    forme([[ax-w*.15,ab-T*.30],[ax+w*.15,ab-T*.30],
           [ax+w*.13,ab-T*.60],[ax-w*.13,ab-T*.60]],1.0);
    cx.globalAlpha=.30;                                  /* le laçage clair */
    for(let i=0;i<3;i++)
      ligne([[ax-w*.12,ab-T*.36-i*T*.07],[ax+w*.12,ab-T*.36-i*T*.07]],1,.3,PAPIER);
    cx.globalAlpha=1;
    /* les sode, qui debordent de chaque cote */
    forme([[ax-w*.26,ab-T*.58],[ax-w*.14,ab-T*.60],
           [ax-w*.14,ab-T*.36],[ax-w*.26,ab-T*.33]],.8);
    forme([[ax+w*.14,ab-T*.60],[ax+w*.26,ab-T*.58],
           [ax+w*.26,ab-T*.33],[ax+w*.14,ab-T*.36]],.8);
    /* le kabuto, pose au sommet, avec ses cornes */
    forme([[ax-w*.12,ab-T*.60],[ax+w*.12,ab-T*.60],
           [ax+w*.08,ab-T*.76],[ax-w*.08,ab-T*.76]],1.0);
    forme([[ax-w*.16,ab-T*.60],[ax+w*.16,ab-T*.60],
           [ax+w*.13,ab-T*.66],[ax-w*.13,ab-T*.66]],.8);  /* le couvre-nuque */
    forme([[ax-w*.06,ab-T*.74],[ax-w*.17,ab-T*.92],[ax-w*.01,ab-T*.77]],.7);
    forme([[ax+w*.06,ab-T*.74],[ax+w*.17,ab-T*.92],[ax+w*.01,ab-T*.77]],.7);
    /* la fente du masque : un trait clair, comme sur les guerriers */
    cx.globalAlpha=.55;
    ligne([[ax-w*.05,ab-T*.68],[ax+w*.05,ab-T*.68]],1.4,.4,PAPIER);
    cx.globalAlpha=1}
}
function forgeB(L){                      /* forge ouverte, hotte et enclume */
  const{x,by,w,h}=L, ym=by-h*.46;
  mur(x,by,w*.80,h*.46);
  toiture(x,ym,w,h*.50,1.6,.13);
  cx.fillStyle=PAPIER;cx.fillRect(x-w*.44,by-h*.36,w*.88,h*.36);
  for(const d of[-1,1])forme([[x+d*w*.44,by],[x+d*w*.50,by],
                              [x+d*w*.50,by-h*.40],[x+d*w*.44,by-h*.40]],.6);
  forme([[x-w*.30,by-h*.36],[x+w*.30,by-h*.36],
         [x+w*.20,by-h*.24],[x-w*.20,by-h*.24]],.8);   /* hotte */
  cheminee(x,ym-h*.34,3,h*.22);
  forme([[x-w*.20,by-4],[x+w*.02,by-4],[x+w*.02,by-h*.15],[x-w*.20,by-h*.15]],.9);
  for(let i=0;i<3;i++){cx.globalAlpha=.55;
    tache(x-w*.09+jx(5),by-h*.20-i*6,2,1,"#a8413a");cx.globalAlpha=1}
}
function aubergeB(L){                    /* auberge a etage avec balcon */
  const{x,by,w,h}=L;
  const y1=by-h*.42, y2=y1-h*.10, y3=y2-h*.34;
  mur(x,by,w*.86,h*.42);
  toiture(x,y1,w*.98,h*.16,1.4,.15);              /* auvent du rez */
  mur(x,y2,w*.72,h*.34);
  forme([[x-w*.92,y2-h*.05],[x+w*.92,y2-h*.05],
         [x+w*.92,y2-h*.005],[x-w*.92,y2-h*.005]],.9);   /* balcon */
  for(let i=0;i<7;i++){const bx=x-w*.86+i*w*.29;
    ligne([[bx,y2-h*.05],[bx,y2-h*.14]],1.1,.4)}
  toiture(x,y3,w,h*.40,1.35,.18);
  porte(x,by,w*.22,h*.32,1);
  fenetre(x-w*.44,y2-h*.30,w*.14,h*.14);
  fenetre(x+w*.44,y2-h*.30,w*.14,h*.14);
  for(const d of[-1,1])lanterneFixe(x+d*w*.62,y3+h*.06)
}
function lanterneFixe(x,y){
  ligne([[x,y],[x,y+5]],1,.4);
  forme([[x-4,y+5],[x+4,y+5],[x+5,y+11],[x+4,y+17],[x-4,y+17],[x-5,y+11]],.7,"#a8413a")
}
function templeB(L){                     /* temple : socle, marches, double toit */
  const{x,by,w,h}=L;
  const y1=by-h*.10-h*.36, y2=y1-h*.30, y3=y2-h*.16;
  forme([[x-w*1.02,by+4],[x+w*1.02,by+4],[x+w*.94,by-h*.10-3],[x-w*.94,by-h*.10-3]],.9);
  for(let i=0;i<3;i++)                                   /* marches */
    forme([[x-w*.34-i*5,by-2+i*3.4],[x+w*.34+i*5,by-2+i*3.4],
           [x+w*.34+i*5,by+2.4+i*3.4],[x-w*.34-i*5,by+2.4+i*3.4]],.6);
  mur(x,by-h*.10,w*.68,h*.36);
  for(const d of[-1,1])ligne([[x+d*w*.56,by-h*.12],[x+d*w*.56,by-h*.44]],2.6,.5);
  toiture(x,y1,w*1.10,h*.32,.72,.28);
  mur(x,y1-h*.30+h*.02,w*.40,h*.20);
  toiture(x,y3,w*.74,h*.30,.72,.30);
  ligne([[x,y3-h*.30],[x,y3-h*.44]],2.8,.5);             /* epi de faitage */
  tache(x,y3-h*.47,3.4,.6);
  porte(x,by-h*.10,w*.20,h*.26,1);
  fenetre(x-w*.44,by-h*.34,w*.12,h*.12);
  fenetre(x+w*.44,by-h*.34,w*.12,h*.12)
}
const BATI={minka,machiya,grange,etal};

/* ---------- yokai ---------- */
/* Ils ne se montrent qu'a qui s'approche. Chacun se tient dans un lieu
   qui lui revient : le kappa a l'eau, le kitsune au temple, le tanuki
   a l'auberge, le karakasa au marche, la rokurokubi sur un toit.
   Tout est a l'encre pleine : ce qui doit se lire en clair est evide
   au papier, jamais dessine au trait fin — a cette taille le trait
   disparait, la reserve tient. */

function oeilN(x,y,rx,ry,pup){            /* un oeil evide, avec sa pupille */
  cx.fillStyle=PAPIER;
  cx.beginPath();cx.ellipse(x,y,rx,ry,0,0,7);cx.fill();
  if(pup!==0){cx.fillStyle=ENCRE;
    cx.beginPath();cx.ellipse(x+(pup||0),y,rx*.42,ry*.62,0,0,7);cx.fill()}
}

function kappa(x,y,s,t){
  const P=(u,v)=>[x+u*s,y+v*s];
  const resp=Math.sin(t*.07)*.6*s;        /* il respire */
  /* les pattes palmees, accroupies */
  [-1,1].forEach(d=>{
    ligne([P(d*5,-2),P(d*11,3),P(d*9,7)],2.6*s,.9);
    forme([P(d*13,8),P(d*4,8),P(d*6,4),P(d*12,4)],.7)});
  /* la carapace, de profil : un dos bombe et un plastron */
  forme([P(-14,0),P(-16,-11),P(-11,-20),P(-1,-24),P(9,-21),P(14,-12),P(13,-2),P(4,2),P(-7,2)],1.2);
  cx.fillStyle=PAPIER;cx.globalAlpha*=.30;   /* les ecailles hexagonales, en reserve */
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    const px=x+(-8+c*7+(r%2)*3.5)*s, py=y+(-18+r*7)*s;
    cx.beginPath();
    for(let i=0;i<6;i++){const a=i/6*6.283+.5;
      const qx=px+Math.cos(a)*2.7*s, qy=py+Math.sin(a)*2.7*s;
      i?cx.lineTo(qx,qy):cx.moveTo(qx,qy)}
    cx.closePath();cx.fill()}
  cx.globalAlpha/=.30;cx.fillStyle=ENCRE;
  /* le bras qui tient le concombre */
  ligne([P(-12,-14),P(-22,-11),P(-28,-15)],2.4*s,1.0);
  forme([P(-27,-14),P(-38,-19),P(-40,-22),P(-29,-17)],.8);
  cx.globalAlpha*=.5;ligne([P(-36,-19),P(-32,-16)],1*s,.5,PAPIER);cx.globalAlpha/=.5;
  /* le cou et le crane */
  ligne([P(2,-22),P(6,-27)],4*s,.8);
  forme([P(-2,-27+resp/s),P(-1,-35+resp/s),P(6,-39+resp/s),P(15,-37+resp/s),
         P(18,-31+resp/s),P(14,-26+resp/s),P(5,-25+resp/s)],1.0);
  /* le bec, franc et entrouvert */
  forme([P(16,-35+resp/s),P(28,-33+resp/s),P(17,-31+resp/s)],.5);
  forme([P(17,-30+resp/s),P(26,-30+resp/s),P(16,-28+resp/s)],.5);
  /* la couronne de cheveux autour de l'assiette */
  for(let k=0;k<9;k++){const a=-2.9+k*.30;
    ligne([[x+(4+Math.cos(a)*8)*s,y+(-37+Math.sin(a)*4)*s+resp],
           [x+(4+Math.cos(a)*12)*s,y+(-38+Math.sin(a)*7)*s+resp]],1.2*s,.7)}
  /* l'assiette d'eau : le creux du kappa, sa vie meme */
  cx.fillStyle=PAPIER;
  cx.beginPath();cx.ellipse(x+5*s,y-40*s+resp,7*s,2.8*s,0,0,7);cx.fill();
  cx.fillStyle=ENCRE;cx.globalAlpha*=.45;
  cx.beginPath();cx.ellipse(x+5*s,y-39.4*s+resp,5.4*s,1.7*s,0,0,7);cx.fill();
  cx.globalAlpha/=.45;
  /* l'oeil rond du batracien */
  oeilN(x+11*s,y-34*s+resp,2.4*s,2.1*s,.5*s);
  /* l'eau qui goutte */
  for(let k=0;k<2;k++){const p=((t*.09+k*.5)%1);
    cx.globalAlpha*=.55;
    tache(x+(12-k*17)*s,y+(-36+p*30)*s,(1.3-p*.5)*s,.3);
    cx.globalAlpha/=.55}
}

function kitsune(x,y,s,t){
  const P=(u,v)=>[x+u*s,y+v*s];
  /* cinq queues en eventail, la pointe claire */
  for(let k=0;k<5;k++){
    const a=-.30+k*.30+Math.sin(t*.07+k*1.1)*.10, pts=[];
    for(let i=0;i<=7;i++){const u=i/7;
      pts.push([x-6*s-Math.cos(a-u*.5)*u*30*s, y-11*s-Math.sin(a+u*.35)*u*30*s])}
    forme(tube(pts,[3.2*s,4.4*s,5.2*s,5.4*s,5*s,4.2*s,3*s,1.6*s]),1.0);
    cx.fillStyle=PAPIER;                  /* le bout blanc, marque du renard */
    const T=pts[7],U=pts[6];
    forme(tube([U,T],[2.4*s,1.2*s]),.5);
    cx.fillStyle=ENCRE}
  /* assis : poitrail droit, croupe basse */
  forme([P(-10,1),P(-12,-10),P(-9,-19),P(-2,-24),P(6,-23),P(9,-13),P(9,-2),P(2,2)],1.1);
  /* les pattes avant, tendues */
  [-1,1].forEach((d,i)=>{
    ligne([P(2+i*4,-14),P(4+i*4,-4),P(5+i*4,1)],2.3*s,.8);
    forme([P(2+i*4,2),P(9+i*4,2),P(8+i*4,-1),P(3+i*4,-1)],.6)});
  /* la tete : museau effile, front bombe */
  forme([P(2,-22),P(0,-30),P(4,-36),P(12,-38),P(20,-35),P(26,-32),P(17,-30),P(11,-27),P(6,-22)],.9);
  /* le museau, plus fin, et la truffe */
  forme([P(19,-34),P(29,-32),P(28,-30),P(19,-31)],.5);
  tache(x+29.5*s,y-31.5*s,1.5*s,.3);
  /* les oreilles, hautes et triangulaires */
  [[4,-35,-1,-47,9,-40],[14,-37,15,-49,22,-38]].forEach(o=>{
    forme([P(o[0],o[1]),P(o[2],o[3]),P(o[4],o[5])],.6);
    cx.fillStyle=PAPIER;
    forme([P(o[0]+1.6,o[1]-1.4),P(o[2]+.8,o[3]+4),P(o[4]-1.8,o[5]-.6)],.4);
    cx.fillStyle=ENCRE});
  /* l'oeil bride */
  cx.fillStyle=PAPIER;
  forme([P(12,-34),P(19,-33.6),P(15,-32)],.35);
  cx.fillStyle=ENCRE;
  tache(x+15.5*s,y-33.2*s,.8*s,.2);
  /* le hitodama qui l'accompagne */
  const hy=Math.sin(t*.05)*4*s;
  cx.globalAlpha*=.30;tache(x-30*s,y-44*s+hy,6.5*s,1.1);cx.globalAlpha/=.30;
  cx.globalAlpha*=.65;tache(x-30*s,y-44*s+hy,3.2*s,.8);cx.globalAlpha/=.65;
  cx.fillStyle=PAPIER;tache(x-30*s,y-45*s+hy,1.5*s,.4);cx.fillStyle=ENCRE
}

function tanuki(x,y,s,t){
  const P=(u,v)=>[x+u*s,y+v*s];
  const pon=Math.abs(Math.sin(t*.11))*1.4*s;   /* il se tambourine le ventre */
  /* la queue touffue */
  forme(tube([P(14,-8),P(25,-11),P(33,-20),P(34,-29)],[5*s,4.6*s,3.4*s,1.8*s]),1.1);
  /* le corps : tout est dans la panse */
  forme([P(-15,2),P(-18,-11),P(-14,-22),P(-4,-28),P(8,-26),P(16,-17),P(17,-5),P(10,2)],1.3);
  cx.fillStyle=PAPIER;cx.globalAlpha*=.22;     /* le clair du ventre */
  cx.beginPath();cx.ellipse(x-1*s,y-11*s,10.5*s+pon,9*s,0,0,7);cx.fill();
  cx.globalAlpha/=.22;cx.fillStyle=ENCRE;
  /* les pattes courtes */
  [-9,7].forEach(d=>{ligne([[x+d*s,y],[x+(d+1)*s,y+5*s]],3*s,.8);
    forme([[x+(d-3)*s,y+6*s],[x+(d+4)*s,y+6*s],[x+(d+3)*s,y+3*s],[x+(d-2)*s,y+3*s]],.6)});
  /* la patte qui frappe le ventre */
  ligne([P(-13,-15),P(-8,-11+pon/s)],2.6*s,.8);
  /* l'autre tient la gourde */
  ligne([P(14,-18),P(24,-15),P(28,-19)],2.4*s,1.0);
  forme([P(26,-18),P(33,-20),P(35,-25),P(31,-29),P(26,-26)],1.0);
  ligne([P(29,-29),P(30,-32)],1.8*s,.5);
  /* la tete */
  forme([P(-9,-27),P(-11,-35),P(-5,-41),P(4,-42),P(10,-37),P(9,-29),P(1,-26)],.9);
  /* le museau clair */
  cx.fillStyle=PAPIER;
  forme([P(-11,-33),P(-16,-32),P(-15,-29),P(-9,-29)],.5);
  cx.fillStyle=ENCRE;tache(x-15.5*s,y-31*s,1.2*s,.25);
  /* les yeux, cernes du masque sombre */
  [[-5,-35],[4,-35]].forEach(o=>{
    tache(x+o[0]*s,y+o[1]*s,3.4*s,.5);
    oeilN(x+o[0]*s,y+(o[1]-.3)*s,1.7*s,1.5*s,.3*s)});
  /* les oreilles rondes */
  tache(x-8*s,y-42*s,2.6*s,.4);tache(x+6*s,y-42*s,2.6*s,.4);
  /* le chapeau de paille, de travers */
  forme([P(-16,-42),P(13,-45),P(9,-49),P(-3,-52),P(-13,-47)],1.0);
  cx.globalAlpha*=.4;
  for(let k=-2;k<=2;k++)ligne([P(-2+k*1.5,-51),P(-3+k*5.5,-43)],.9*s,.5,PAPIER);
  cx.globalAlpha/=.4;
  /* le trait de tambour sur la panse */
  if(pon>.9*s){cx.globalAlpha*=.5;
    for(let k=0;k<2;k++)ligne([[x-14*s-k*3*s,y-16*s],[x-19*s-k*3.4*s,y-19*s]],1.2*s,.6);
    cx.globalAlpha/=.5}
}

function karakasa(x,y,s,t){
  const b=Math.abs(Math.sin(t*.15))*7*s;       /* il sautille */
  const yy=y-b, P=(u,v)=>[x+u*s,yy+v*s];
  /* la jambe unique et le geta */
  ligne([P(0,-24),P(1,-8)],3.2*s,.6);
  forme([P(-2,-9),P(4,-9),P(5,-4),P(-3,-4)],.7);
  forme([P(-9,-4),P(10,-4),P(10,0),P(-9,0)],.8);
  ligne([P(-5,0),P(-5,4)],2*s,.5);ligne([P(6,0),P(6,4)],2*s,.5);
  /* la toile, avec un panneau dechire */
  const h=[],bs=[];
  for(let i=0;i<=10;i++){const u=i/10*2-1;
    h.push([x+u*25*s,yy-34*s+Math.pow(Math.abs(u),1.75)*15*s])}
  for(let i=10;i>=0;i--){const u=i/10*2-1;
    let d=0; if(u>.25&&u<.62)d=4.5*s;        /* l'accroc */
    bs.push([x+u*22*s,yy-27*s+Math.pow(Math.abs(u),1.75)*13*s+d]);}
  forme(h.concat(bs),1.3);
  /* les baleines */
  cx.globalAlpha*=.42;
  for(let k=-3;k<=3;k++)
    ligne([P(0,-33),[x+k*7.6*s,yy-28*s+Math.pow(Math.abs(k/3),1.75)*13*s]],1*s,.6,PAPIER);
  cx.globalAlpha/=.42;
  /* le manche et la pointe */
  ligne([P(0,-40),P(0,-24)],2.4*s,.5);
  tache(x,yy-41*s,1.8*s,.3);
  /* l'oeil unique, enorme, sous la toile */
  cx.fillStyle=PAPIER;
  cx.beginPath();cx.ellipse(x,yy-22*s,7.4*s,5.4*s,0,0,7);cx.fill();
  cx.fillStyle=ENCRE;
  const reg=Math.sin(t*.045)*2.2*s;
  cx.beginPath();cx.ellipse(x+reg,yy-22*s,3*s,3.4*s,0,0,7);cx.fill();
  cx.fillStyle=PAPIER;tache(x+reg-1*s,yy-23.4*s,.9*s,.2);cx.fillStyle=ENCRE;
  /* la paupiere lourde */
  cx.globalAlpha*=.85;
  forme([P(-7.6,-24),P(7.6,-24),P(7,-26.6),P(-7,-26.6)],.6);cx.globalAlpha/=.85;
  /* la langue qui pend */
  const L=Math.sin(t*.1)*2*s;
  forme([[x-3*s,yy-17*s],[x+3*s,yy-17*s],[x+4*s+L,yy-8*s],[x+1*s+L,yy-5*s],
         [x-2*s+L*.6,yy-9*s]],.9,ROUGE);
  cx.globalAlpha*=.35;
  ligne([[x,yy-16*s],[x+1.5*s+L*.7,yy-7*s]],1*s,.4,ENCRE);cx.globalAlpha/=.35
}

function rokurokubi(x,y,s,t){
  /* le col du kimono, reste sur le toit */
  forme([[x-11*s,y+2*s],[x+11*s,y+2*s],[x+7*s,y-7*s],[x-7*s,y-7*s]],1.0);
  cx.fillStyle=PAPIER;
  forme([[x-5*s,y+2*s],[x+5*s,y+2*s],[x+3*s,y-6*s],[x-3*s,y-6*s]],.6);
  cx.fillStyle=ENCRE;
  /* le cou : une longue onde, jamais raide */
  const pts=[];
  for(let i=0;i<=9;i++){const u=i/9;
    pts.push([x+Math.sin(t*.05+u*4.2)*13*s*Math.pow(u,1.3), y-6*s-u*52*s])}
  forme(tube(pts,[4.4*s,3.9*s,3.5*s,3.2*s,3*s,2.9*s,2.9*s,3*s,3.2*s,3.4*s]),1.0);
  const T=pts[9], hx=T[0], hy=T[1];
  /* la nuque, puis le visage de trois quarts */
  forme([[hx-5*s,hy+1*s],[hx-6.4*s,hy-5*s],[hx-3*s,hy-10.5*s],[hx+4*s,hy-11.5*s],
         [hx+8.5*s,hy-8*s],[hx+8*s,hy-2*s],[hx+3*s,hy+1.5*s]],.8);
  /* la chevelure : bandeaux lisses et chignon shimada */
  forme([[hx-7*s,hy-4*s],[hx-7.6*s,hy-10*s],[hx-2*s,hy-14.5*s],[hx+5*s,hy-14*s],
         [hx+9.6*s,hy-9.5*s],[hx+9*s,hy-6*s],[hx+5*s,hy-11*s],[hx-2*s,hy-11.5*s]],.9);
  tache(hx-1*s,hy-16.5*s,5.6*s,.7);
  tache(hx+7*s,hy-13*s,3*s,.5);
  /* les kanzashi */
  ligne([[hx+4*s,hy-16*s],[hx+13*s,hy-19*s]],1.1*s,.4);
  tache(hx+13.5*s,hy-19.4*s,1.4*s,.25);
  ligne([[hx-5*s,hy-17*s],[hx-12*s,hy-21*s]],1*s,.4);
  /* les meches qui trainent le long du cou */
  for(let k=0;k<3;k++){
    const q=[];
    for(let i=0;i<=4;i++){const u=i/4;
      q.push([hx-6*s+Math.sin(t*.05+u*3+k)*3*s*u-k*1.5*s, hy-2*s+u*17*s])}
    cx.globalAlpha*=.8;ligne(q,1.5*s,.6);cx.globalAlpha/=.8}
  /* le visage en reserve : c'est lui qui doit se voir de loin */
  cx.fillStyle=PAPIER;
  forme([[hx+1*s,hy-10.5*s],[hx+8*s,hy-7.5*s],[hx+7*s,hy-1.5*s],[hx+1.5*s,hy-1*s]],.5);
  cx.fillStyle=ENCRE;
  ligne([[hx+3*s,hy-8.6*s],[hx+7*s,hy-7.6*s]],.9*s,.3);   /* le sourcil */
  tache(hx+5.6*s,hy-6*s,1.1*s,.25);                        /* l'oeil */
  cx.globalAlpha*=.6;
  ligne([[hx+4.4*s,hy-3.2*s],[hx+6.6*s,hy-3.4*s]],.9*s,.3,ROUGE);
  cx.globalAlpha/=.6
}

const YOKAI=[
 {id:"kappa",  nom:"Kappa 河童",         x:648, y:290,s:1.00,f:kappa,
  ou:"accroupi sur la margelle du puits"},
 {id:"tanuki", nom:"Tanuki 狸",          x:1014,y:304,s:1.00,f:tanuki,
  ou:"adossé à l'auberge, la gourde à la main"},
 {id:"rokuro", nom:"Rokurokubi ろくろ首",x:1130,y:252,s:0.90,f:rokurokubi,
  ou:"le cou tendu au-dessus d'un toit"},
 {id:"karakasa",nom:"Karakasa 唐傘",     x:1304,y:308,s:0.95,f:karakasa,
  ou:"sautillant entre les étals"},
 {id:"kitsune",nom:"Kitsune 狐",         x:1698,y:302,s:1.00,f:kitsune,
  ou:"assis devant le temple"}
];
const YO={force:0,vu:{}};
function voileYokai(k){                 /* il se materialise quand on approche */
  if(YO.force)return 1;
  const d=Math.abs(PJ.x-k.x);
  if(d>215)return 0;
  if(d<95)return 1;
  return (215-d)/120
}
function dessinerYokai(k){
  const a=voileYokai(k);
  if(a<=0)return;
  if(a>=1&&!YO.vu[k.id]){YO.vu[k.id]=1;0}
  cx.globalAlpha=a*.94;
  k.f(k.x,k.y,k.s,tick);
  cx.globalAlpha=1;
  if(a>=1){                             /* marque discrete : il a quelque chose a dire */
    cx.globalAlpha=.55+.35*Math.sin(tick*.16);
    tache(k.x,k.y-58*k.s,2.6,.7,"#a8413a");
    cx.globalAlpha=1}
}

/* ---------- decor du village ---------- */
function torii(L){
  const{x,by,w,h}=L,R="#a8413a";
  forme([[x-w*.5,by],[x-w*.5+8,by],[x-w*.5+7,by-h],[x-w*.5+1,by-h]],1,R);
  forme([[x+w*.5-8,by],[x+w*.5,by],[x+w*.5-1,by-h],[x+w*.5-7,by-h]],1,R);
  forme([[x-w*.74,by-h],[x+w*.74,by-h],[x+w*.68,by-8],[x-w*.68,by-8]],1.1,R);
  forme([[x-w*.5,by-h+16],[x+w*.5,by-h+16],[x+w*.5,by-h+23],[x-w*.5,by-h+23]],.9,R)
}
function puits(L){
  const{x,by}=L;
  forme([[x-18,by],[x+18,by],[x+15,by-15],[x-15,by-15]],1);
  ligne([[x-17,by-17],[x-17,by-38]],2.8,.7);ligne([[x+17,by-17],[x+17,by-38]],2.8,.7);
  forme([[x-23,by-38],[x+23,by-38],[x+16,by-46],[x-16,by-46]],1);
  ligne([[x,by-36],[x,by-24]],.9,.4)
}
function arbreV(x,y){
  ligne([[x,y],[x+1,y-20],[x-1,y-34]],3.6,.8);
  tache(x-10,y-40,12,1.6);tache(x+9,y-45,14,1.6);tache(x,y-56,11,1.6);
  ligne([[x,y-34],[x-13,y-40]],2,.7);ligne([[x,y-38],[x+12,y-44]],2,.7)
}
function solVillage(){
  const A=[[0,168],[180,140],[380,166],[560,132],[780,164],[980,138],
           [1200,168],[1420,140],[1640,166],[1800,148]];
  cx.beginPath();cx.moveTo(-50,SOLV);
  A.forEach(([x,y],i)=>i?cx.quadraticCurveTo((A[i-1][0]+x)/2,(A[i-1][1]+y)/2-6,x,y+jx(1))
                        :cx.lineTo(x,y+jx(1)));
  cx.lineTo(MONDE+50,SOLV);cx.closePath();
  cx.fillStyle=lav(.13);cx.fill()
}
function cheminVillage(){
  ligne([[-40,SOLV],[400,SOLV-1],[1000,SOLV+1],[1800,SOLV]],1.1,.6,lav(.4));
  cx.fillStyle=lav(.04);cx.fillRect(-40,SOLV,MONDE+80,H-SOLV);
  /* le chemin de terre serpente */
  for(let i=0;i<26;i++){const y=232+i*4.2, x=-40+i*11;
    ligne([[x,y],[x+320+i*22,y-1],[x+700+i*30,y]],1+i*.05,.5,
          "rgba(25,23,19,"+(.06+i*.006)+")")}
}
function planV(f,fn){
  cx.save();
  cx.translate(-CAMV.x*f+(CAM.sec?jx(CAM.sec*2):0),CAM.sec?jx(CAM.sec):0);
  fn();cx.restore()
}
function majCamVillage(){
  const cible=Math.max(0,Math.min(MONDE-W,PJ.x-W*.45));
  CAMV.x+=(cible-CAMV.x)*.16
}

/* ---------- 田 · le bout du village ---------- */
/* Le village se termine, et la terre continue sans lui. On voit d'ici les
   premieres levees, l'eau qui dort, le sentier qui descend. C'est la
   promesse du champ, pas encore le champ. */
function champsVillage(){
  const x0=1700;
  /* la pente : le sol descend d'un cran */
  cx.globalAlpha=.22;
  forme([[x0-40,BAS-14],[MONDE+60,BAS-26],[MONDE+60,BAS+40],[x0-40,BAS+40]],1.4,ENCRE);
  cx.globalAlpha=1;
  /* trois bassins etages, vus de loin */
  for(let i=0;i<3;i++){
    const y=BAS-18+i*11, al=.30+i*.10;
    cx.globalAlpha=al;
    forme([[x0-20+i*8,y],[MONDE+60,y-3],[MONDE+60,y+7],[x0-20+i*8,y+9]],1.1,"#a9bfb4");
    cx.globalAlpha=al*.5;
    ligne([[x0-20+i*8,y+9],[MONDE+60,y+7]],1.4,.6,"#dcd6c4");
    cx.globalAlpha=1;
    /* le riz qui depasse */
    for(let k=0;k<14;k++){const x=x0-10+i*8+k*26;
      if(x>MONDE+50)break;
      cx.globalAlpha=.5+i*.12;
      for(let j=-1;j<=1;j++)
        ligne([[x+j*1.2,y+6],[x+j*1.6+Math.sin(tick*.05+k)*1.2,y+6-4-i]],.7,.2,
              (k%3)?"#5f7a46":"#425a34");
      cx.globalAlpha=1}}
  /* le sentier qui y descend */
  cx.globalAlpha=.30;
  forme([[x0+34,BAS-2],[x0+92,BAS-16],[x0+104,BAS-10],[x0+52,BAS+8]],1.2,"#dcd6c4");
  cx.globalAlpha=1;
  /* un piquet, et le rouleau du plan accroche dessus */
  ligne([[x0+58,BAS-2],[x0+56,BAS-40]],3,.6,"#41331f");
  forme([[x0+44,BAS-40],[x0+72,BAS-42],[x0+72,BAS-26],[x0+44,BAS-24]],.9,"#efe9d8");
  cx.globalAlpha=.65;
  ligne([[x0+49,BAS-36],[x0+66,BAS-37]],1,.4,ENCRE);
  ligne([[x0+49,BAS-32],[x0+61,BAS-33]],1,.4,ENCRE);cx.globalAlpha=1;
  cx.textAlign="center";cx.globalAlpha=.8;cx.fillStyle=ENCRE;
  cx.font='600 11px "Shippori Mincho",serif';cx.fillText("田",x0+58,BAS-46);
  cx.textAlign="left";cx.globalAlpha=1
}

