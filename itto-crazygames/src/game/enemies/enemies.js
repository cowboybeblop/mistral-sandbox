/* ══════════ 敵 · le bestiaire des zones ══════════ */
/* ---------- 型 · ce que chaque bete fait, et ce que ca coute ----------
   Jusqu'ici tous les ennemis partageaient un seul cycle : une cadence,
   une charge, un coup. Le profil ci-dessous en donne un par type — plus
   ou moins rapide, plus ou moins fort, plus ou moins telegraphie.
   La regle que je me suis donnee : ce qui frappe fort frappe lentement et
   se voit venir de loin. Un ennemi rapide ET puissant ne serait pas un
   ennemi, ce serait une punition.
     cad  · le temps entre deux coups, en secondes
     dgt  · le coup, en multiple des degats de base de l'etape
     tel  · la duree du telegraphe : sous .35 s on ne peut plus reagir
     port · la distance a laquelle il s'arrete pour frapper */
const COMBAT={
  /* 鬼界 · les onis */
  kooni:    {cad:1.35,dgt:.62,tel:.40,port:168,st:"vif"},
  gaki:     {cad:2.60,dgt:.85,tel:.85,port:150,st:"saisie"},
  onibi:    {cad:1.90,dgt:.70,tel:.60,port:230,st:"souffle"},
  ushioni:  {cad:3.10,dgt:1.95,tel:1.10,port:200,st:"charge"},
  /* 合戦 · les soldats */
  ashigaru: {cad:2.30,dgt:.95,tel:.65,port:236,st:"estoc"},
  nagamaki: {cad:2.60,dgt:1.30,tel:.80,port:205,st:"fauche"},
  horomusha:{cad:2.05,dgt:1.15,tel:.55,port:190,st:"vif"},
  /* 田 · les vagabonds */
  paysan:   {cad:1.75,dgt:.55,tel:.50,port:162,st:"vif"},
  nobushi:  {cad:2.20,dgt:.80,tel:.70,port:228,st:"estoc"},
  minoOtoko:{cad:2.75,dgt:1.35,tel:.90,port:180,st:"fauche"},
  /* 吹雪 · les betes de glace */
  yukiBo:   {cad:1.55,dgt:.50,tel:.45,port:158,st:"bond"},
  hyoChu:   {cad:2.40,dgt:.75,tel:.75,port:170,st:"saisie"},
  yukiOkami:{cad:1.25,dgt:.90,tel:.35,port:186,st:"bond"},
  hyoOni:   {cad:2.90,dgt:1.75,tel:1.00,port:196,st:"charge"},
  /* 祭 · le festival */
  chochin:  {cad:1.60,dgt:.60,tel:.50,port:164,st:"bond"},
  kakou:    {cad:2.85,dgt:1.25,tel:.95,port:250,st:"souffle"},
  matsuoni: {cad:2.45,dgt:1.45,tel:.75,port:200,st:"fauche"},
  saishu:   {cad:2.00,dgt:1.20,tel:.60,port:210,st:"estoc"},
  menki:    {cad:2.70,dgt:1.60,tel:.95,port:186,st:"saisie"}
};
const cbt=t=>COMBAT[t]||null;
/* L'avancee du geste en cours, de 0 (au repos) a 1 (le coup part). Les
   corps sans squelette s'en servent pour se deformer : c'est leur seule
   facon de dire qu'ils attaquent. */
function attU(){
  if(!E||E.mort||E.zone)return 0;
  const c=cbt(E.type);
  const tel=c?c.tel:CHARGE;
  return E.att<tel?1-Math.max(0,E.att)/tel:0
}

/* le registre : nom de type → fonction de dessin et echelle */
const CREA={};
function creature(id,f,ech){CREA[id]={f:f,ech:ech}}
/* dessine un etre, quel que soit son genre de corps */
function dessinerEtre(x,y,type,pose,t,dir,echMul,vent,angArme){
  const C=CREA[type];
  /* u : 0 au repos, 1 a l'instant du coup, puis la detente. Les corps sans
     squelette n'ont pas de poses — c'est leur seule facon de dire qu'ils
     attaquent, donc on le leur passe. */
  if(C){C.f(x,y,C.ech*(echMul===undefined?1:echMul),t,dir,
            (E&&E.type===type&&!E.zone)?
              Math.max(attU(),(E.frap||0)/9):0);return}
  guerrier(x,y,type,pose,t,dir,echMul,vent,angArme)
}

/* Certaines betes n'ont plus de squelette humain : elles ne passent donc
   pas par guerrier(). Un registre les recense avec leur echelle propre,
   et dessinerEtre() aiguille — ainsi tout le reste du jeu (combat, mort,
   bestiaire, planches) continue de ne connaitre qu'un nom de type. */


/* ═══════════ 鬼界 · LES ONIS ═══════════ */
const ON_RG="#a8413a", ON_BR="#d97b3c";

/* --- 小鬼 · le ko-oni : petit, rapide, une seule corne --- */
function teteKooni(S,e){
  const[x,y]=S.tete;
  forme([[x-5*e,y+3*e],[x-6*e,y-5*e],[x-1*e,y-9*e],[x+5*e,y-7*e],
         [x+7*e,y-1*e],[x+5*e,y+4*e]],.9);
  /* une corne, plantee de travers : l'autre a ete cassee il y a longtemps */
  forme([[x-1*e,y-8*e],[x-3*e,y-17*e],[x+2*e,y-9*e]],.7);
  forme([[x+3*e,y-6*e],[x+4.4*e,y-8.6*e],[x+5*e,y-5.6*e]],.5);
  /* la bouche fendue jusqu'aux oreilles */
  cx.globalAlpha=.9;
  forme([[x+1*e,y+.6*e],[x+7*e,y+.2*e],[x+6*e,y+3*e],[x+1.4*e,y+2.6*e]],.5,PAPIER);
  cx.globalAlpha=1;
  for(let k=0;k<3;k++)
    forme([[x+2*e+k*1.7*e,y+.4*e],[x+3*e+k*1.7*e,y+.4*e],[x+2.5*e+k*1.7*e,y+2.4*e]],.4);
  forme([[x+2*e,y-4.4*e],[x+6*e,y-4*e],[x+5.6*e,y-2.6*e],[x+2.4*e,y-3*e]],.4,PAPIER)
}
function armeGourdin(S,e,ang){
  const b=S.mainD, a=ang+.25;
  const co=Math.cos(a),si=Math.sin(a);
  const P=(u,v)=>[b[0]+co*u*e-si*v*e, b[1]+si*u*e+co*v*e];
  forme([P(-3,-1.4),P(16,-3.6),P(24,-4.4),P(24,4.4),P(16,3.6),P(-3,1.4)],.9);
  for(let k=0;k<5;k++){const u=8+k*3.4;
    forme([P(u,-3.4),P(u+2.4,-6.4),P(u+2.8,-3),P(u+1,-2.6)],.6)}
}

/* --- 餓鬼 · le gaki : ventre enorme, membres de fil, il rampe --- */
/* Il n'a pas d'arme et n'en aura jamais : c'est la faim qui attaque. */
function gaki(x,y,s,t,dir,u){
  u=u||0;
  const e=s, b=Math.sin(t*.06)*.5;
  /* le geste : il recule le buste, puis jette les bras en avant */
  const el=u<.7?-u*1.1:(u-.7)*3.6;
  const b2=Math.sin(t*.06+1.2)+el*3.4;
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  /* les jambes, pliees sous le poids */
  ligne([[-3*e,-8*e],[-8*e-b*2*e,-3*e],[-11*e,0]],2.2*e,.7);
  ligne([[4*e,-8*e],[9*e+b*2*e,-4*e],[7*e,0]],2.2*e,.7);
  /* le ventre : la seule masse, et elle est ronde */
  const V=[];
  for(let i=0;i<14;i++){const a=i/14*6.283;
    V.push([Math.cos(a)*13*e, -14*e+Math.sin(a)*11*e+Math.sin(a*2)*1.4*e])}
  forme(V,1.2);
  cx.globalAlpha=.26;
  ligne([[-9*e,-18*e],[9*e,-19*e]],1.4*e,.5,PAPIER);   /* la peau tendue */
  ligne([[-10*e,-13*e],[10*e,-14*e]],1.2*e,.5,PAPIER);
  cx.globalAlpha=1;
  /* la cage thoracique, au-dessus : on compte les cotes */
  forme([[-5*e,-25*e],[5*e,-25*e],[7*e,-19*e],[-7*e,-19*e]],.9);
  cx.globalAlpha=.42;
  for(let k=0;k<3;k++)ligne([[-5*e,-24*e+k*1.8*e],[5*e,-24*e+k*1.8*e]],.9*e,.4,PAPIER);
  cx.globalAlpha=1;
  /* les bras, trop longs, qui pendent jusqu'au sol */
  ligne([[-6*e,-26*e],[-19*e-b2*4*e,-16*e],[-23*e-b2*5*e,2*e]],2.2*e,.9);
  ligne([[6*e,-26*e],[19*e+b2*4*e,-17*e],[23*e+b2*5*e,1*e]],2.2*e,.9);
  /* les mains, ouvertes, doigts ecartes : elles cherchent */
  [[-23,2,-1],[23,1,1]].forEach(function(q){
    for(var k=-1;k<=1;k++)
      ligne([[q[0]*e+(q[2]<0?-b2*5*e:b2*5*e),q[1]*e],
             [q[0]*e+q[2]*4*e+k*2*e,q[1]*e+6*e]],1.3*e,.8)});
  /* la tete, minuscule, et la bouche trop petite pour ce ventre */
  forme([[-4.6*e,-35*e],[4.6*e,-35*e],[5.4*e,-25*e],[-5.4*e,-25*e]],1.0);
  cx.globalAlpha=.9;
  tache(2*e,-31*e,1.5*e,.5,PAPIER);
  tache(-2.6*e,-31.2*e,1.4*e,.5,PAPIER);cx.globalAlpha=1;
  forme([[-1.6*e,-28*e],[2.6*e,-28*e],[1.8*e,-25.2*e],[-.8*e,-25.2*e]],.5,ON_RG);
  cx.restore()
}

/* --- 鬼火 · l'onibi : une flamme et un masque, rien dessous --- */
function onibi(x,y,s,t,dir,u){
  u=u||0;
  /* il se ramasse, puis se detend d'un coup vers l'avant */
  const ram=u<.75?u:1-(u-.75)*3.4;
  const e=s*(1+ram*.30), fl=Math.sin(t*.11)+ram*1.6;
  const yy=y-30*e+Math.sin(t*.05)*5*e+ram*10*e;
  cx.save();cx.translate(x,yy);if(dir<0)cx.scale(-1,1);
  /* la trainee : trois langues qui montent et s'effacent */
  for(let k=0;k<3;k++){
    const u=((t*.03+k*.33)%1);
    cx.globalAlpha=.30*(1-u);
    forme([[-4*e+k*3*e,6*e-u*30*e],[1*e+k*3*e,5*e-u*30*e],
           [-1*e+k*3*e,-2*e-u*34*e]],.9,k%2?ON_BR:ON_RG);
    cx.globalAlpha=1}
  /* le corps de flamme */
  const F=[];
  for(let i=0;i<=10;i++){const u=i/10;
    F.push([Math.sin(u*3.14)*9*e*(1+fl*.12), 8*e-u*30*e])}
  for(let i=10;i>=0;i--){const u=i/10;
    F.push([-Math.sin(u*3.14)*9*e*(1-fl*.12), 8*e-u*30*e])}
  cx.globalAlpha=.85;forme(F,1.3,ON_BR);cx.globalAlpha=1;
  const G=[];
  for(let i=0;i<=8;i++){const u=i/8;
    G.push([Math.sin(u*3.14)*5*e, 6*e-u*22*e])}
  for(let i=8;i>=0;i--){const u=i/8;
    G.push([-Math.sin(u*3.14)*5*e, 6*e-u*22*e])}
  forme(G,1.1,ON_RG);
  /* le masque, qui flotte au milieu du feu */
  forme([[-5*e,-4*e],[5*e,-4*e],[4.4*e,6*e],[-4.4*e,6*e]],.9);
  forme([[-5*e,-4*e],[-6.4*e,-9*e],[-2*e,-5.4*e]],.6);
  forme([[5*e,-4*e],[6.4*e,-9*e],[2*e,-5.4*e]],.6);
  cx.globalAlpha=.95;
  forme([[-3.4*e,-1.4*e],[-.8*e,-1*e],[-1.4*e,.8*e],[-3.2*e,.4*e]],.4,PAPIER);
  forme([[.8*e,-1*e],[3.4*e,-1.4*e],[3.2*e,.4*e],[1.4*e,.8*e]],.4,PAPIER);
  cx.globalAlpha=1;
  cx.restore()
}

/* --- 牛鬼 · l'ushi-oni : bas, lourd, il marche sur les poings --- */
function ushioni(x,y,s,t,dir,u){
  u=u||0;
  const e=s;
  /* il gratte le sol, baisse les cornes, puis part */
  const ch=u<.8?-u*.5:(u-.8)*5;
  const b=Math.sin(t*.045)+(u>0?Math.sin(t*.5)*u*1.6:0), b2=Math.cos(t*.045);
  cx.save();cx.translate(ch*14*e*(dir<0?1:-1),u*3*e);
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  /* les quatre appuis : il ne se tient pas debout */
  ligne([[-14*e,-20*e],[-20*e+b*3*e,-10*e],[-22*e,0]],3.4*e,.8);
  ligne([[-6*e,-19*e],[-10*e-b2*3*e,-9*e],[-12*e,0]],3*e,.8);
  ligne([[12*e,-22*e],[19*e+b2*4*e,-12*e],[21*e,0]],3.8*e,.8);
  ligne([[5*e,-21*e],[10*e+b*3*e,-10*e],[12*e,0]],3.2*e,.8);
  /* le tronc, une masse basse et longue */
  /* le tronc : deux fois plus haut que large a l'oeil, il doit peser */
  forme([[-22*e,-40*e],[12*e,-44*e],[24*e,-26*e],[18*e,-14*e],
         [-14*e,-13*e],[-24*e,-24*e]],1.6);
  cx.globalAlpha=.22;
  for(let k=0;k<5;k++)
    ligne([[-18*e+k*8*e,-40*e],[-16*e+k*8*e,-16*e]],1.6*e,.5,PAPIER);
  cx.globalAlpha=1;
  /* la tete de boeuf, portee bas, et les deux cornes larges */
  /* la tete portee bas, au niveau des epaules, et deux cornes larges */
  const hx=26*e, hy=-26*e;
  forme([[hx-10*e,hy+10*e],[hx-11*e,hy-5*e],[hx-1*e,hy-10*e],
         [hx+11*e,hy-6*e],[hx+15*e,hy+4*e],[hx+7*e,hy+12*e]],1.4);
  forme([[hx-7*e,hy-7*e],[hx-26*e,hy-22*e],[hx-30*e,hy-14*e],
         [hx-16*e,hy-12*e],[hx-2*e,hy-9*e]],1.2);
  forme([[hx+5*e,hy-7*e],[hx+22*e,hy-24*e],[hx+28*e,hy-17*e],
         [hx+14*e,hy-11*e],[hx+9*e,hy-5*e]],1.2);
  cx.globalAlpha=.95;
  forme([[hx+2*e,hy-3*e],[hx+10*e,hy-1.6*e],[hx+9.2*e,hy+1.4*e],[hx+2.6*e,hy+.2*e]],.5,ON_RG);
  cx.globalAlpha=1;
  /* le mufle, deux naseaux clairs */
  cx.globalAlpha=.8;
  tache(hx+11*e,hy+5*e,1.8*e,.5,PAPIER);
  tache(hx+11*e,hy+9*e,1.8*e,.5,PAPIER);cx.globalAlpha=1;
  cx.restore();cx.restore()
}

/* ═══════════ 合戦 · LES SOLDATS ═══════════ */
const SO_RG="#8f3b32", SO_CU="#6b5335";

/* --- 陣笠 · le chapeau de fer des fantassins --- */
function teteJingasa(S,e){
  const[x,y]=S.tete;
  forme([[x-4*e,y+3*e],[x-4.4*e,y-3*e],[x+4*e,y-3.4*e],[x+4.4*e,y+3*e]],.8);
  forme([[x-9*e,y-3*e],[x+10*e,y-4*e],[x+8*e,y-7*e],[x-7*e,y-6*e]],1.0);
  cx.globalAlpha=.85;
  tache(x+1*e,y-5.4*e,1.6*e,.5,SO_RG);        /* le mon du clan */
  cx.globalAlpha=1;
  /* la mentonniere, deux fils */
  cx.globalAlpha=.5;
  ligne([[x-4*e,y-3*e],[x-1*e,y+4*e]],.9,.5,PAPIER);
  ligne([[x+5*e,y-3.4*e],[x+2*e,y+4*e]],.9,.5,PAPIER);
  cx.globalAlpha=1;
  forme([[x+2*e,y-2*e],[x+6*e,y-1.6*e],[x+5.6*e,y-.4*e],[x+2.4*e,y-.8*e]],.4,PAPIER)
}
function armeYari(S,e,ang){
  /* la lance : l'arme du fantassin, tenue a deux mains, tres longue */
  const a=S.mainG,b=S.mainD;
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<2*e){dx=Math.cos(ang);dy=Math.sin(ang);d=1}
  const ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
  const P=(u,v)=>[b[0]+ux*u*e+nx*v*e,b[1]+uy*u*e+ny*v*e];
  const t0=-(d/e)-30;
  forme([P(t0,-1.3),P(58,-1.5),P(58,1.5),P(t0,1.3)],.8);
  forme([P(58,-2.2),P(64,-2.2),P(64,2.2),P(58,2.2)],.6);
  forme([P(64,-2.4),P(80,-.6),P(80,.6),P(64,2.4)],.7);   /* le fer, etroit */
  cx.globalAlpha=.4;ligne([P(66,0),P(78,0)],.8,.4,PAPIER);cx.globalAlpha=1;
  /* la houppe de crin sous le fer */
  cx.globalAlpha=.7;
  for(let k=-1;k<=1;k++)ligne([P(62,0),P(54,k*3+1)],1.2,.6,SO_RG);
  cx.globalAlpha=1
}
function armeNagamaki(S,e,ang){
  /* manche long, lame longue : entre la lance et le sabre */
  const a=S.mainG,b=S.mainD;
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<2*e){dx=Math.cos(ang);dy=Math.sin(ang);d=1}
  const ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
  const P=(u,v)=>[b[0]+ux*u*e+nx*v*e,b[1]+uy*u*e+ny*v*e];
  const t0=-(d/e)-24;
  forme([P(t0,-1.6),P(26,-1.8),P(26,1.8),P(t0,1.6)],.8);
  cx.fillStyle=PAPIER;
  for(let k=0;k<5;k++){const u=t0+6+k*6;
    cx.beginPath();cx.moveTo(...P(u,-1.5));cx.lineTo(...P(u+2,-1.5));
    cx.lineTo(...P(u+2,1.5));cx.lineTo(...P(u,1.5));cx.closePath();cx.fill()}
  forme([P(26,-3),P(30,-3),P(30,3),P(26,3)],.6);
  const D=[],T=[];
  for(let i=0;i<=8;i++){const u=i/8,x=30+u*40,c=u*u*6;
    D.push(P(x,c+.4+u*.8));T.push(P(x,c-4-Math.sin(u*2.2)*1.6+u*u*2.6))}
  forme(D.concat(T.reverse()),.6)
}
/* --- 母衣 · le horo : la cape gonflee du cavalier, un ballon dans le dos --- */
function horo(S,e,vent){
  const p=S.poitrine, o=S.obi;
  const cxr=p[0]-16*e, cyr=p[1]-14*e, R=15*e;
  const on=(vent===undefined?1:vent);
  const V=[];
  for(let i=0;i<16;i++){const a=i/16*6.283;
    V.push([cxr+Math.cos(a)*R*(1+.10*Math.sin(a*3+tick*.05*on)),
            cyr+Math.sin(a)*R*1.15])}
  cx.globalAlpha=.9;forme(V,1.3);cx.globalAlpha=1;
  /* les baleines d'osier, en clair : c'est ce qui le fait lire comme gonfle */
  cx.globalAlpha=.30;
  for(let k=-2;k<=2;k++)
    ligne([[cxr+k*4.4*e,cyr-R*1.05],[cxr+k*5.4*e,cyr+R*1.05]],1.1,.4,PAPIER);
  cx.globalAlpha=1;
  ligne([[o[0]-4*e,o[1]-2*e],[cxr+R*.4,cyr+R*.7]],1.6*e,.5)
}
function armeTachi(S,e,ang){
  lame(S.mainD[0],S.mainD[1],ang,52*e,e,
       {col:ENCRE,tr:SO_CU,man:SO_CU,lg:1.08,cb:.075,ep:2.2,ts:"disque",mn:13,ham:.22})
}

ARCH.kooni  ={ech:.95,ep:9.0, jupe:9, dech:4,tete:"kooni",daisho:0,sode:0,
  arme:"x",profil:"maigre",crane:5.0,manche:1.1,armeF:armeGourdin};
ARCH.ashigaru={ech:1.00,ep:11.5,jupe:15,dech:2,tete:"jingasa",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:5.6,manche:1.15,armeF:armeYari};
ARCH.nagamaki={ech:1.16,ep:14.5,jupe:19,dech:2,tete:"jingasa",daisho:1,sode:1,
  arme:"x",profil:"brut",crane:5.8,manche:1.2,armeF:armeNagamaki};
ARCH.horomusha={ech:1.30,ep:16.5,jupe:21,dech:1,tete:"kabuto",daisho:1,sode:1,
  arme:"x",profil:"brut",crane:6.0,manche:1.2,armeF:armeTachi,dos:horo};

COIFFE.kooni=teteKooni;
COIFFE.jingasa=teteJingasa;



/* ═══════════ 田 · LES VAGABONDS ═══════════ */
const RZ_PA="#b9a06a", RZ_VE="#6e7a54", RZ_TE="#7a6242";

/* --- 蓑 · le manteau de paille : la silhouette la plus reconnaissable --- */
function mino(S,e,vent){
  const p=S.poitrine, o=S.obi;
  const on=(vent===undefined?1:vent);
  /* trois etages de paille, chacun plus large que le precedent */
  for(let et=0;et<3;et++){
    const y0=p[1]-4*e+et*8*e, L=(13+et*5)*e;
    for(let k=-6;k<=6;k++){
      const x0=p[0]+k*2.1*e;
      const sw=Math.sin(tick*.07+k*.4+et)*1.6*e*on;
      cx.globalAlpha=.88;
      ligne([[x0,y0],[x0+sw*.4-k*.5*e,y0+L]],1.5*e,.7,RZ_PA);
      cx.globalAlpha=1}}
  cx.globalAlpha=.30;
  ligne([[p[0]-13*e,p[1]-3*e],[p[0]+13*e,p[1]-3*e]],2.2*e,.5,RZ_TE);
  cx.globalAlpha=1
}
function armeFaucille(S,e,ang){
  const b=S.mainD, a=ang+.1, co=Math.cos(a), si=Math.sin(a);
  const P=(u,v)=>[b[0]+co*u*e-si*v*e, b[1]+si*u*e+co*v*e];
  forme([P(-5,-1.5),P(11,-1.8),P(11,1.8),P(-5,1.5)],.8,RZ_TE);
  const L=[],M=[];
  for(let i=0;i<=6;i++){const u=i/6, x=11+u*5, c=-u*u*15;
    L.push(P(x+u*12,c-1.1)); M.push(P(x+u*9,c+3-u*2))}
  forme(L.concat(M.reverse()),.7);
  cx.globalAlpha=.35;ligne([P(13,-.4),P(24,-9)],.8,.4,PAPIER);cx.globalAlpha=1
}
function armeBambou(S,e,ang){
  /* la lance de bambou : taillee en biseau, pas de fer — on n'en a pas */
  const a=S.mainG,b=S.mainD;
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<2*e){dx=Math.cos(ang);dy=Math.sin(ang);d=1}
  const ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
  const P=(u,v)=>[b[0]+ux*u*e+nx*v*e,b[1]+uy*u*e+ny*v*e];
  const t0=-(d/e)-26;
  forme([P(t0,-1.7),P(52,-1.9),P(56,-.2),P(52,1.9),P(t0,1.7)],.9,RZ_VE);
  cx.globalAlpha=.34;
  for(let k=0;k<5;k++){const u=t0+8+k*12;
    ligne([P(u,-1.9),P(u,1.9)],1.4,.4,RZ_TE)}
  cx.globalAlpha=1
}
function armeFleau(S,e,ang){
  /* le fleau a riz : un manche, une chaine courte, un battoir qui vole */
  const b=S.mainD, a=ang, co=Math.cos(a), si=Math.sin(a);
  const P=(u,v)=>[b[0]+co*u*e-si*v*e, b[1]+si*u*e+co*v*e];
  forme([P(-6,-1.6),P(20,-1.8),P(20,1.8),P(-6,1.6)],.8,RZ_TE);
  const sw=Math.sin(tick*.16)*1.1;
  const A=P(20,0), a2=a+1.1+sw;
  const Q=(u,v)=>[A[0]+Math.cos(a2)*u*e-Math.sin(a2)*v*e,
                  A[1]+Math.sin(a2)*u*e+Math.cos(a2)*v*e];
  cx.globalAlpha=.7;ligne([A,Q(6,0)],1.2,.5);cx.globalAlpha=1;
  forme([Q(6,-2.4),Q(24,-2.8),Q(24,2.8),Q(6,2.4)],1.0,RZ_TE)
}
function teteTenugui(S,e){
  /* le linge noue sur la tete : le couvre-chef du paysan */
  const[x,y]=S.tete;
  forme([[x-5*e,y+3*e],[x-5.4*e,y-4*e],[x+1*e,y-7*e],
         [x+6*e,y-5*e],[x+7*e,y+1*e],[x+4*e,y+4.4*e]],.9);
  forme([[x-6*e,y-3*e],[x+7*e,y-5*e],[x+6.4*e,y-8*e],[x-5.4*e,y-6*e]],.9,RZ_PA);
  forme([[x-6*e,y-6.4*e],[x-3*e,y-7*e],[x-8*e,y-11*e],[x-9*e,y-7.4*e]],.7,RZ_PA);
  forme([[x+2*e,y-2*e],[x+6*e,y-2.6*e],[x+5.6*e,y-1.2*e],[x+2.4*e,y-.8*e]],.4,PAPIER)
}

/* ═══════════ 吹雪 · LES BETES DE GLACE ═══════════ */
/* Elles sont blanches sur un fond blanc : c'est le contour d'encre et les
   yeux sombres qui les font exister, pas leur masse. L'inverse de tout le
   reste du jeu, ou la masse noire fait tout. */
const GL_BL="#f2f6fa", GL_OM="#cfd8e2", GL_YE="#1b2430";

function glContour(pts,ep){
  cx.globalAlpha=.55;forme(pts,ep||1.0,GL_OM);cx.globalAlpha=1
}
/* --- 雪狼 · le loup des neiges : bas, long, il ne se redresse jamais --- */
function yukiOkami(x,y,s,t,dir,u){
  u=u||0;
  const e=s;
  /* l'echine se ramasse, puis tout part vers l'avant et vers le haut */
  const bo=u<.7?-u*.6:(u-.7)*4;
  const b=Math.sin(t*.09), b2=Math.cos(t*.09);
  cx.save();cx.translate(bo*16*e*(dir<0?1:-1),-Math.max(0,bo)*12*e);
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  ligne([[-12*e,-14*e],[-16*e+b*3*e,-7*e],[-18*e,0]],2.6*e,.7,GL_OM);
  ligne([[10*e,-15*e],[15*e+b2*3*e,-7*e],[17*e,0]],2.8*e,.7,GL_OM);
  ligne([[-8*e,-14*e],[-11*e-b2*2*e,-7*e],[-13*e,0]],2.4*e,.7,GL_BL);
  ligne([[6*e,-15*e],[10*e+b*2*e,-7*e],[12*e,0]],2.6*e,.7,GL_BL);
  /* le corps : long, bas, l'echine en dos d'ane */
  forme([[-16*e,-22*e],[10*e,-25*e],[17*e,-19*e],[-14*e,-12*e]],1.2,GL_BL);
  glContour([[-16*e,-22*e],[10*e,-25*e],[17*e,-19*e],[-14*e,-12*e]]);
  /* la queue, raide comme un glacon */
  forme([[-15*e,-21*e],[-26*e,-27*e],[-24*e,-23*e],[-14*e,-17*e]],.9,GL_BL);
  /* la tete allongee, museau bas */
  const hx=19*e, hy=-24*e;
  forme([[hx-6*e,hy+5*e],[hx-6*e,hy-4*e],[hx+4*e,hy-3*e],
         [hx+11*e,hy+2*e],[hx+10*e,hy+5*e],[hx-2*e,hy+6*e]],1.1,GL_BL);
  forme([[hx-4*e,hy-3*e],[hx-6*e,hy-11*e],[hx-1*e,hy-4*e]],.7,GL_BL);
  forme([[hx+1*e,hy-3*e],[hx+2*e,hy-10*e],[hx+5*e,hy-2*e]],.7,GL_BL);
  /* les yeux : les seuls sombres, et c'est tout ce qu'on voit de loin */
  cx.globalAlpha=1;
  forme([[hx+2*e,hy-1*e],[hx+6*e,hy-.4*e],[hx+5.4*e,hy+1.4*e],[hx+2.2*e,hy+.8*e]],.4,GL_YE);
  /* les crocs */
  cx.globalAlpha=.9;
  for(let k=0;k<3;k++)
    forme([[hx+5*e+k*2*e,hy+4*e],[hx+6.2*e+k*2*e,hy+4*e],
           [hx+5.6*e+k*2*e,hy+(7+u*5)*e]],.4,GL_BL);
  cx.globalAlpha=1;
  cx.restore();cx.restore()
}
/* --- 氷蟲 · la larve de glace : segmentee, elle ondule au ras du sol --- */
function hyoChu(x,y,s,t,dir,u){
  u=u||0;
  const e=s;
  /* les segments se serrent, puis la tete part en avant */
  const ac=u<.7?u*.42:1-(u-.7)*2.2;
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  for(let k=0;k<7;k++){
    const u=k/6;
    const sx=(-24*e+k*8*e)*(1-ac*.34)+ac*10*e, sy=-6*e-Math.sin(t*.10+k*.8)*4*e;
    const r=(3.4+Math.sin(u*3.14)*3.4)*e;
    const P=[];
    for(let i=0;i<10;i++){const a=i/10*6.283;
      P.push([sx+Math.cos(a)*r*1.15, sy+Math.sin(a)*r])}
    forme(P,.9,GL_BL);glContour(P,.8);
    if(k>1&&k<6){                        /* les pattes, minuscules */
      cx.globalAlpha=.7;
      ligne([[sx,sy+r*.7],[sx-2*e,sy+r+4*e]],1.1*e,.6,GL_OM);
      cx.globalAlpha=1}}
  /* la tete : deux mandibules et deux yeux */
  const hx=32*e+ac*16*e, hy=-6*e-Math.sin(t*.10+5.6)*4*e;
  const T=[];
  for(let i=0;i<10;i++){const a=i/10*6.283;
    T.push([hx+Math.cos(a)*7*e, hy+Math.sin(a)*5.4*e])}
  forme(T,1.0,GL_BL);glContour(T);
  forme([[hx+5*e,hy-2*e],[hx+13*e,hy-5*e],[hx+12*e,hy-2*e],[hx+6*e,hy+.4*e]],.7,GL_BL);
  forme([[hx+5*e,hy+2*e],[hx+13*e,hy+5*e],[hx+12*e,hy+2*e],[hx+6*e,hy-.4*e]],.7,GL_BL);
  tache(hx+2*e,hy-1.6*e,1.4*e,.5,GL_YE);
  tache(hx+2*e,hy+1.6*e,1.4*e,.5,GL_YE);
  cx.restore()
}
/* --- 雪坊 · le yuki-bo : rond, petit, il roule plus qu'il ne marche --- */
function yukiBo(x,y,s,t,dir,u){
  u=u||0;
  /* il gonfle, s'ecrase, puis rebondit */
  const g=u<.7?u*.28:-(u-.7)*.9;
  const e=s*(1+g), r=13*e, b=Math.sin(t*.13)*2*e-Math.max(0,-g)*22*e;
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  const C=[];
  for(let i=0;i<16;i++){const a=i/16*6.283;
    C.push([Math.cos(a)*r*(1+.06*Math.sin(a*3+t*.08)),
            -r+b+Math.sin(a)*r])}
  forme(C,1.2,GL_BL);glContour(C);
  /* deux bras de brindille, comme un bonhomme de neige */
  ligne([[-r*.8,-r*1.1+b],[-r*1.9,-r*1.7+b]],1.6*e,.7,GL_OM);
  ligne([[r*.8,-r*1.1+b],[r*1.9,-r*1.5+b]],1.6*e,.7,GL_OM);
  /* les yeux et la bouche : trois trous, rien d'autre */
  tache(-3.4*e,-r*1.25+b,2*e,.5,GL_YE);
  tache(3.4*e,-r*1.25+b,2*e,.5,GL_YE);
  forme([[-3*e,-r*.55+b],[3*e,-r*.55+b],[2*e,-r*.2+b],[-2*e,-r*.2+b]],.6,GL_YE);
  cx.restore()
}
/* --- 氷鬼 · l'oni de cristal : anguleux, hérissé d'éclats --- */
function hyoOni(x,y,s,t,dir,u){
  u=u||0;
  const e=s, b=Math.sin(t*.05)+u*2.4;
  /* il se dresse, puis abat les deux bras d'un bloc */
  const ab=u<.75?-u*.34:(u-.75)*2.4;
  cx.save();cx.translate(0,ab*10*e);cx.rotate(ab*.22*(dir<0?1:-1));
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  ligne([[-6*e,-24*e],[-9*e,-12*e],[-11*e,0]],3.4*e,.7,GL_BL);
  ligne([[6*e,-24*e],[10*e,-12*e],[12*e,0]],3.6*e,.7,GL_BL);
  const T=[[-11*e,-26*e],[11*e,-28*e],[14*e,-46*e],[4*e,-54*e],[-8*e,-50*e]];
  forme(T,1.3,GL_BL);glContour(T,1.2);
  /* les eclats qui sortent du dos et des epaules */
  [[-10,-46,-22,-62],[-4,-52,-10,-70],[6,-52,14,-68],[12,-42,24,-52]].forEach(q=>{
    forme([[q[0]*e,q[1]*e],[q[2]*e+b*2*e,q[3]*e],[q[0]*e+5*e,q[1]*e+4*e]],.8,GL_BL)});
  /* les bras, taillés en pointe : il n'a pas d'arme, il EST l'arme */
  ligne([[-9*e,-46*e],[-18*e,-36*e]],3*e,.7,GL_BL);
  forme([[-18*e,-38*e],[-32*e,-30*e],[-17*e,-33*e]],.9,GL_BL);
  ligne([[12*e,-46*e],[22*e,-38*e]],3.2*e,.7,GL_BL);
  forme([[22*e,-40*e],[38*e,-34*e],[21*e,-35*e]],.9,GL_BL);
  /* la tete : un bloc, et deux fentes sombres */
  const H=[[-6*e,-56*e],[8*e,-58*e],[10*e,-66*e],[-2*e,-70*e],[-8*e,-64*e]];
  forme(H,1.1,GL_BL);glContour(H);
  forme([[-1*e,-64*e],[7*e,-65*e],[6.4*e,-62*e],[-.6*e,-61.4*e]],.4,GL_YE);
  cx.restore();cx.restore()
}

ARCH.nobushi ={ech:.98,ep:10.5,jupe:13,dech:4,tete:"tenugui",daisho:0,sode:0,
  arme:"x",profil:"maigre",crane:5.4,manche:1.15,armeF:armeBambou};
ARCH.paysan  ={ech:.92,ep:10.0,jupe:11,dech:4,tete:"tenugui",daisho:0,sode:0,
  arme:"x",profil:"maigre",crane:5.2,manche:1.1,armeF:armeFaucille};
ARCH.minoOtoko={ech:1.06,ep:12.5,jupe:16,dech:3,tete:"kasa",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:5.6,manche:1.15,armeF:armeFleau,dos:mino};

COIFFE.tenugui=teteTenugui;



const MT_OR="#e8a24a", MT_RG="#c0563f", MT_LU="#f7c877", MT_NU="#0d1120";

/* --- 翁 · le masque de vieillard du meneur : souriant, et c'est pire --- */
function teteOkina(S,e){
  const[x,y]=S.tete;
  /* le eboshi, le haut chapeau noir des officiants */
  forme([[x-4*e,y-6*e],[x+4*e,y-7*e],[x+6*e,y-19*e],[x-2*e,y-21*e]],1.0,MT_NU);
  forme([[x-5*e,y+4*e],[x-5.4*e,y-4*e],[x+1*e,y-8*e],
         [x+6*e,y-6*e],[x+8*e,y+1*e],[x+4*e,y+5*e]],1.0);
  /* le masque : deux fentes rieuses et une bouche ouverte */
  cx.globalAlpha=.95;
  forme([[x+1*e,y-3.6*e],[x+6.4*e,y-4.2*e],[x+6*e,y-2.4*e],[x+1.4*e,y-2*e]],.5,MT_NU);
  forme([[x+2*e,y+.6*e],[x+6.6*e,y+.2*e],[x+6*e,y+3.2*e],[x+2.4*e,y+3*e]],.5,MT_NU);
  cx.globalAlpha=1;
  /* la barbe blanche, en trois meches */
  for(let k=-1;k<=1;k++)
    ligne([[x+4*e,y+3*e],[x+9*e+k*1.4*e,y+10*e+k*2*e]],1.6*e,.8)
}
function armeGohei(S,e,ang){
  /* le gohei : le baton a papiers plies, secoue pour mener la ronde */
  const b=S.mainD, a=ang-.5, co=Math.cos(a), si=Math.sin(a);
  const P=(u,v)=>[b[0]+co*u*e-si*v*e, b[1]+si*u*e+co*v*e];
  forme([P(-10,-1.5),P(28,-1.7),P(28,1.7),P(-10,1.5)],.8,MT_NU);
  const sw=Math.sin(tick*.11)*2;
  for(let k=0;k<5;k++){
    const u=28+k*.6, v=(k-2)*3.4+sw;
    forme([P(u,v-2),P(u+9,v-4+sw),P(u+12,v+1+sw),P(u+2,v+2.4)],.9)}
}
/* --- 火工 · l'artificier : le dos herisse de tubes, la meche allumee --- */
function tubesFeu(S,e,vent){
  const p=S.poitrine;
  for(let k=0;k<5;k++){
    const bx=p[0]-8*e-k*3.4*e, by=p[1]-2*e+k*1.4*e;
    const h=(18+((k*7)%3)*7)*e;
    forme([[bx-2.4*e,by],[bx+2.4*e,by],[bx+2*e,by-h],[bx-2*e,by-h]],.9,MT_NU);
    cx.globalAlpha=.55;
    forme([[bx-2*e,by-h],[bx+2*e,by-h],[bx+1.6*e,by-h-3*e],[bx-1.6*e,by-h-3*e]],.6,MT_RG);
    cx.globalAlpha=1;
    /* la meche, et l'etincelle au bout */
    const f=Math.sin(tick*.2+k)*1.6*e;
    ligne([[bx,by-h-2*e],[bx-3*e+f,by-h-9*e]],1*e,.8);
    if(tick%3===(k%3)){
      cx.globalAlpha=.9;tache(bx-3*e+f,by-h-9*e,1.6*e,1,MT_LU);cx.globalAlpha=1}}
}
function armeMeche(S,e,ang){
  /* la corde a feu : elle pend, elle rougeoie au bout */
  const b=S.mainD;
  const P=[];
  for(let i=0;i<=6;i++){const t=i/6;
    P.push([b[0]+t*16*e+Math.sin(tick*.07+t*3)*3*e*t, b[1]+t*t*22*e])}
  ligne(P,1.3*e,.8,MT_NU);
  const E2=P[6];
  cx.globalAlpha=.85;tache(E2[0],E2[1],2.2*e,1.2,MT_RG);
  cx.globalAlpha=.5;tache(E2[0],E2[1],4.4*e,1.4,MT_OR);cx.globalAlpha=1;
  /* la fumee qui monte */
  for(let k=0;k<3;k++){
    const u=((tick*.02+k*.33)%1);
    cx.globalAlpha=.20*(1-u);
    tache(E2[0]+Math.sin(u*6+k)*5*e, E2[1]-u*26*e, (2+u*4)*e, 1.6);
    cx.globalAlpha=1}
}
/* --- 祭鬼 · l'oni en habit de fete : le masque cache un vrai visage --- */
function teteOniMasque(S,e){
  const[x,y]=S.tete;
  /* le crane d'oni, avec ses deux cornes qui depassent du masque */
  forme([[x-6*e,y+4*e],[x-7*e,y-5*e],[x-1*e,y-10*e],
         [x+6*e,y-8*e],[x+8*e,y-1*e],[x+6*e,y+5*e]],1.0);
  forme([[x-3*e,y-9*e],[x-6*e,y-19*e],[x-1*e,y-10*e]],.7);
  forme([[x+2*e,y-8*e],[x+5*e,y-17*e],[x+5.6*e,y-8*e]],.7);
  /* le masque de renard, pose de travers : il ne couvre pas tout */
  cx.globalAlpha=.95;
  forme([[x+1*e,y-6*e],[x+9*e,y-4*e],[x+8*e,y+3*e],[x+1.4*e,y+1*e]],.8,MT_NU);
  forme([[x+1*e,y-6*e],[x+1.4*e,y-11*e],[x+4.4*e,y-6.6*e]],.6,MT_NU);
  forme([[x+7*e,y-4.6*e],[x+9.6*e,y-9*e],[x+10*e,y-3.6*e]],.6,MT_NU);
  cx.globalAlpha=1;
  cx.globalAlpha=.8;
  tache(x+3.4*e,y-2.6*e,1.2*e,.5,MT_RG);
  tache(x+7*e,y-1.8*e,1.2*e,.5,MT_RG);cx.globalAlpha=1;
  /* l'oeil du vrai visage, qui depasse a cote du masque */
  forme([[x-4*e,y-4*e],[x-.4*e,y-3.4*e],[x-.8*e,y-1.6*e],[x-4.2*e,y-2.2*e]],.4,MT_RG)
}
function armeMikoshi(S,e,ang){
  /* il porte le brancard du sanctuaire portatif — et il s'en sert */
  const a=S.mainG,b=S.mainD;
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<2*e){dx=Math.cos(ang);dy=Math.sin(ang);d=1}
  const ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
  const P=(u,v)=>[b[0]+ux*u*e+nx*v*e,b[1]+uy*u*e+ny*v*e];
  const t0=-(d/e)-30;
  forme([P(t0,-2.2),P(46,-2.4),P(46,2.4),P(t0,2.2)],1.0,MT_NU);
  /* la caisse du sanctuaire, au bout : dorée, avec son petit toit */
  forme([P(24,-11),P(42,-11),P(42,-3),P(24,-3)],1.0,MT_OR);
  forme([P(21,-11),P(45,-11),P(40,-17),P(26,-17)],1.1,MT_RG);
  forme([P(32,-17),P(34,-17),P(33,-22)],.7,MT_OR);
  cx.globalAlpha=.4;
  ligne([P(27,-7),P(39,-7)],1.2,.5,MT_NU);cx.globalAlpha=1
}
/* --- 提灯お化け · la lanterne : fendue, un oeil, une langue --- */
/* Elle saute sur son unique pied de bambou. Aucun corps humain la-dessous
   — c'est le seul monstre du jeu qui tienne en un objet. */
function chochinObake(x,y,s,t,dir,u){
  u=u||0;
  /* il se gonfle, ouvre la fente en grand, et la langue part */
  const e=s*(1+ (u<.7?u*.20:-(u-.7)*.5)), saut=Math.abs(Math.sin(t*.10))*10*e+u*18*e;
  cx.save();cx.translate(x,y-saut);if(dir<0)cx.scale(-1,1);
  /* le pied de bambou, unique */
  ligne([[0,0+saut],[1*e,-14*e]],2.4*e,.7,MT_NU);
  /* la lueur, avant le corps */
  const g=cx.createRadialGradient(0,-32*e,0,0,-32*e,34*e);
  g.addColorStop(0,MT_LU);g.addColorStop(.4,MT_LU);
  g.addColorStop(1,"rgba(247,200,119,0)");
  cx.globalAlpha=.22;cx.fillStyle=g;
  cx.beginPath();cx.arc(0,-32*e,34*e,0,6.283);cx.fill();cx.globalAlpha=1;
  /* le corps de papier : un fuseau, comme les lanternes du decor */
  const C=[];
  for(let i=0;i<=9;i++){const u=i/9;
    C.push([Math.sin(u*3.14)*11*e, -14*e-u*32*e])}
  for(let i=9;i>=0;i--){const u=i/9;
    C.push([-Math.sin(u*3.14)*11*e, -14*e-u*32*e])}
  forme(C,1.0,MT_OR);
  cx.globalAlpha=.28;
  for(let k=1;k<6;k++){const u=k/6, yy=-14*e-u*32*e, w=Math.sin(u*3.14)*11*e;
    ligne([[-w,yy],[w,yy]],1*e,.3,MT_NU)}
  cx.globalAlpha=1;
  forme([[-5*e,-46*e],[5*e,-46*e],[5*e,-49*e],[-5*e,-49*e]],.6,MT_NU);
  /* la fente : elle s'ouvre et se ferme, c'est la bouche */
  const ouv=(.5+.5*Math.sin(t*.09))*7*e+u*5*e;
  forme([[-11*e,-30*e+ouv],[11*e,-30*e+ouv],
         [11*e,-30*e+ouv+3*e],[-11*e,-30*e+ouv+3*e]],.9,MT_NU);
  /* la langue, qui pend de la fente */
  const lg=(.5+.5*Math.sin(t*.09))*16*e+u*u*46*e;
  forme([[-3*e,-29*e+ouv],[3*e,-29*e+ouv],
         [2*e+Math.sin(t*.2)*2*e,-27*e+ouv+lg],[-2*e,-27*e+ouv+lg]],.9,MT_RG);
  /* l'oeil unique, au-dessus de la fente */
  forme([[-6*e,-40*e],[6*e,-40*e],[5*e,-34*e],[-5*e,-34*e]],.7,MT_NU);
  tache(1*e,-37*e,2.6*e,.6,MT_LU);
  cx.restore()
}
/* --- 面鬼 · le demon aux visages : son costume est fait de masques --- */
/* Il n'a pas de tete propre. Celui qu'on croit etre son visage est
   simplement le masque le plus haut de la pile. */
function menKi(x,y,s,t,dir,u){
  u=u||0;
  /* tous les masques se tournent en meme temps : c'est ca, son attaque */
  const e=s, b=Math.sin(t*.04)+u*3.2;
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  /* la robe : une colonne large qui s'evase */
  forme([[-9*e,-58*e],[9*e,-58*e],[17*e,0],[-17*e,0]],1.4,MT_NU);
  cx.globalAlpha=.85;
  /* les masques, cousus a meme l'etoffe, chacun oriente autrement */
  const M=[[-6,-50,1.0,.2],[5,-46,.8,-.3],[-8,-38,.9,-.15],
           [7,-33,1.05,.25],[-4,-26,.85,.1],[9,-20,.7,-.2],[-9,-16,.75,.3]];
  M.forEach(function(q,i){
    const mx=q[0]*e, my=q[1]*e, ms=q[2]*e*4.6*(1+u*.22), ro=q[3]*(1-u)+b*.06;
    cx.save();cx.translate(mx,my);cx.rotate(ro);
    forme([[-ms,-ms*.9],[ms,-ms*.9],[ms*.85,ms],[-ms*.85,ms]],.8);
    cx.globalAlpha=.9;
    tache(-ms*.36,-ms*.2,ms*.20,.5,MT_NU);
    tache(ms*.36,-ms*.2,ms*.20,.5,MT_NU);
    forme([[-ms*.3,ms*.35],[ms*.3,ms*.35],[ms*.2,ms*.7],[-ms*.2,ms*.7]],.5,MT_NU);
    cx.globalAlpha=.85;cx.restore()});
  cx.globalAlpha=1;
  /* les bras : deux manches vides qui pendent */
  forme([[-9*e,-52*e],[-16*e-b*3*e,-44*e],[-19*e-b*4*e,-22*e],[-11*e,-26*e]],1.1,MT_NU);
  forme([[9*e,-52*e],[17*e+b*3*e,-45*e],[20*e+b*4*e,-24*e],[11*e,-27*e]],1.1,MT_NU);
  /* le masque du haut : celui qu'on prend pour son visage */
  const hx=2*e, hy=-66*e, hs=7.4*e;
  forme([[hx-hs,hy-hs*.95],[hx+hs,hy-hs*.95],[hx+hs*.85,hy+hs],[hx-hs*.85,hy+hs]],1.0);
  forme([[hx-hs,hy-hs*.95],[hx-hs*1.2,hy-hs*1.9],[hx-hs*.2,hy-hs*1.15]],.7);
  forme([[hx+hs,hy-hs*.95],[hx+hs*1.2,hy-hs*1.9],[hx+hs*.2,hy-hs*1.15]],.7);
  cx.globalAlpha=.95;
  forme([[hx-hs*.62,hy-hs*.34],[hx-hs*.14,hy-hs*.26],
         [hx-hs*.2,hy+hs*.02],[hx-hs*.66,hy-hs*.06]],.4,MT_RG);
  forme([[hx+hs*.14,hy-hs*.26],[hx+hs*.62,hy-hs*.34],
         [hx+hs*.66,hy-hs*.06],[hx+hs*.2,hy+hs*.02]],.4,MT_RG);
  forme([[hx-hs*.4,hy+hs*.34],[hx+hs*.4,hy+hs*.34],
         [hx+hs*.24,hy+hs*.76],[hx-hs*.24,hy+hs*.76]],.5,MT_NU);
  cx.globalAlpha=1;
  cx.restore()
}

ARCH.saishu ={ech:1.42,ep:14.5,jupe:22,dech:1,tete:"okina",daisho:0,sode:1,
  arme:"x",profil:"brut",crane:5.8,manche:1.25,armeF:armeGohei};
ARCH.kakou  ={ech:1.05,ep:11.5,jupe:14,dech:3,tete:"hirsute",daisho:0,sode:0,
  arme:"x",profil:"maigre",crane:5.4,manche:1.15,armeF:armeMeche,dos:tubesFeu};
ARCH.matsuoni={ech:1.55,ep:16.5,jupe:18,dech:2,tete:"oniMasque",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:6.0,manche:1.25,armeF:armeMikoshi};

COIFFE.okina=teteOkina;
COIFFE.oniMasque=teteOniMasque;

/* les huit corps qui ne sont pas humains */
creature("gaki",gaki,2.0);
creature("onibi",onibi,2.5);
creature("ushioni",ushioni,1.6);
creature("yukiOkami",yukiOkami,1.55);
creature("hyoChu",hyoChu,1.35);
creature("yukiBo",yukiBo,1.5);
creature("hyoOni",hyoOni,1.5);
creature("chochin",chochinObake,2.2);
creature("menki",menKi,1.35);


