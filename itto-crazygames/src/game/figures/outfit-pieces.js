/* =========================================================
   装 · LES PIECES — tout ce qui suit est nouveau
   ---------------------------------------------------------
   Regle unique, tiree du jeu : une silhouette d'encre ne se lit que
   de deux facons. Soit la piece DEBORDE du corps et c'est son contour
   qui la dit, soit elle est creusee en PAPIER a l'interieur du noir.
   Une piece dessinee en encre a l'interieur de l'encre n'existe pas.
   Chaque fonction ci-dessous fait l'un, l'autre, ou les deux.
   ========================================================= */

/* petit utilitaire : le meme polygone, retreci vers le centre de la tete.
   C'est ainsi qu'on obtient un liseré d'encre autour d'une piece claire
   sans avoir a ecrire deux fois la meme liste de points. */
function inset(pts,cx0,cy0,k){return pts.map(p=>[cx0+(p[0]-cx0)*k, cy0+(p[1]-cy0)*k])}

/* un objet noir pose sur du noir n'existe pas. On lui passe un liseré
   clair : c'est le seul moyen d'accrocher quelque chose a la ceinture
   sans elargir la silhouette, ce qui est exactement ce qu'on ne veut
   pas faire a un personnage qu'on doit lire pendant une esquive. */
function lisere(pts,ep,al){
  cx.globalAlpha=(al===undefined?.62:al);
  ligne(pts.concat([pts[0]]),ep,.3,PAPIER);
  cx.globalAlpha=1
}

/* ---------------------------------------------------------
   冠 · LES TETES — remplacent chonmage dans COIFFE
   --------------------------------------------------------- */

/* 鉢巻 · le bandeau noue. Le mage reste dessous : c'est un homme qui
   s'attache les cheveux avant de travailler, pas un autre homme. */
function hachimaki(S,e,r){
  chonmage(S,e,r);
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  const w=Math.sin(tick*.11)*.55+Math.sin(tick*.047)*.30;
  forme([P(-1.14,-.76),P(1.18,-.58),P(1.14,-.02),P(-1.18,-.18)],.45);
  forme([P(-.95,-.66),P(-1.62,-.92),P(-1.68,-.02),P(-1.00,-.10)],.5);
  cx.globalAlpha=.9;
  ligne([P(-1.05,-.12),P(1.10,.00)],1.3*e,.3,PAPIER);
  ligne([P(-1.05,-.70),P(1.10,-.54)],.9*e,.3,PAPIER);
  cx.globalAlpha=1;
  ligne([P(-1.55,-.72),[x-2.7*R,y-(.96+w)*R],[x-4.1*R,y-(.30+w*1.9)*R]],1.2*e,1.0);
  ligne([P(-1.55,-.24),[x-2.5*R,y-(.06-w*.5)*R],[x-3.8*R,y+(.62-w)*R]],1.0*e,1.0)
}

/* 烏帽子 · le haut bonnet de cour, souple, casse vers l'arriere. Il ne
   protege de rien : il dit seulement que l'homme a eu un rang. */
function eboshi(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  forme([P(-1.02,-.76),P(.92,-.66),P(.84,-1.50),P(.18,-2.70),P(-.70,-3.30),
         P(-1.55,-2.86),P(-1.18,-1.90),P(-1.14,-1.16)],.7);
  cx.globalAlpha=.5;
  ligne([P(-1.00,-2.50),P(.05,-1.70)],1.2*e,.5,PAPIER);
  ligne([P(-.92,-1.34),P(.50,-1.06)],1.0*e,.4,PAPIER);
  cx.globalAlpha=1;
  ligne([P(-.94,-.48),P(.84,-.40)],1.5*e,.4)
}

/* 編笠 · le chapeau tresse, profond. Il mange les yeux : on ne sait
   plus qui marche, et c'est exactement ce qu'on lui demande. */
function amigasa(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e, i=-.11,c=Math.cos(i),s=Math.sin(i);
  const P=(u,v)=>[x+(u*R)*c-(v*R-1.05*R)*s, y+(u*R)*s+(v*R-1.05*R)*c];
  forme([P(-3.05,.95),P(-2.10,-.70),P(0,-1.62),P(2.10,-.70),P(3.05,.95),
         P(1.95,1.60),P(0,.30),P(-1.95,1.60)],.9);
  cx.globalAlpha=.16;
  for(let k=-1;k<=1;k++)ligne([P(k*1.05,-1.28+Math.abs(k)*.30),P(k*1.60,1.05)],.8*e,.4,PAPIER);
  cx.globalAlpha=.26;
  ligne([P(-2.5,.34),P(2.5,.34)],.8*e,.5,PAPIER);
  cx.globalAlpha=1;
  ligne([P(-1.30,1.35),[x-.5*R,y+1.5*R]],1.0*e,.5)
}

/* 天蓋 · le panier du moine mendiant. Plus de visage du tout : une
   boite de paille, et dessous quelqu'un qui ecoute. */
function tengai(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  forme([P(-1.35,-1.05),P(.55,-1.42),P(1.62,-1.02),P(1.80,.38),
         P(1.10,1.05),P(-.60,1.12),P(-1.45,.55)],.8);
  cx.globalAlpha=.34;
  for(let k=0;k<4;k++)ligne([P(-1.30,-.62+k*.52),P(1.72,-.92+k*.52)],1.0*e,.5,PAPIER);
  for(let k=-1;k<=2;k++)ligne([P(k*.78,-1.24),P(k*.86,1.02)],.8*e,.5,PAPIER);
  cx.globalAlpha=1
}

/* 頭巾 · la capuche de tissu, avec le pan qui tombe sur la nuque. */
function zukin(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  forme([P(-1.30,-.52),P(-2.35,.70),P(-2.05,2.15),P(-.75,1.05)],1.0);
  forme([P(-1.42,.62),P(-1.52,-.74),P(-.62,-1.58),P(.55,-1.52),
         P(1.22,-.86),P(1.16,-.28),P(.46,-.26),P(.34,.72),P(-.34,1.10)],.7);
  cx.globalAlpha=.7;
  ligne([P(1.12,-.30),P(.40,-.24),P(.28,.70)],1.2*e,.4,PAPIER);
  cx.globalAlpha=.4;
  ligne([P(-1.34,-.70),P(.40,-1.26)],1.1*e,.5,PAPIER);
  cx.globalAlpha=1
}


/* 乱髪 · les cheveux defaits. Le mage a saute quelque part sur la
   route et personne ne l'a renoue depuis. */
function chevelureLibre(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  forme([P(-.60,-1.06),P(.08,-1.52),P(.80,-1.26),P(1.02,-.88),
         P(.34,-1.06),P(-.36,-.90)],.6);
  for(let i=0;i<4;i++){
    const a=Math.sin(tick*.06+i*1.35)*(.7+VENT()*.9);
    ligne([P(-.55,-.92+i*.30),
           [x-(1.55+i*.22)*R, y-(.42-i*.34)*R+a*e],
           [x-(2.55+i*.34)*R, y+(.18+i*.40)*R+a*2.2*e]],1.25*e,1.05)}
}

/* 角前髪 · la meche de devant, non rasee : celui qui n'a pas encore
   fait ses quinze ans, ou qui a decide de ne jamais les faire. */
function maegami(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  chonmage(S,e,r);
  forme([P(.30,-1.04),P(1.10,-1.22),P(1.42,-.62),P(1.06,-.30),P(.62,-.76)],.55);
  cx.globalAlpha=.5;
  ligne([P(.55,-.96),P(1.20,-.72)],.9*e,.4,PAPIER);
  cx.globalAlpha=1
}

/* ---------------------------------------------------------
   面 · LES MASQUES — nouveau point d'accroche A.masque
   Tout ce qui est pale est du bois ou de la porcelaine ; tout ce qui
   est noir est du fer. C'est la seule difference a tenir.
   --------------------------------------------------------- */

/* 狐 · le renard. En profil, c'est le museau qui le dit — pas les
   oreilles, qu'on voit a peine de cote. */
function mKitsune(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  const or1=[P(-.10,-1.00),P(-.32,-1.86),P(.52,-1.32)];
  const F=[P(-.82,-.94),P(.55,-1.08),P(1.32,-.56),P(1.14,-.04),P(2.00,.30),
           P(1.06,.56),P(.94,.84),P(-.12,.94),P(-.78,.46)];
  forme(or1,.6);forme(inset(or1,x,y-.9*R,.72),.4,PAPIER);
  forme(F,.9);forme(inset(F,x+.2*R,y,.88),.45,PAPIER);
  cx.globalAlpha=.9;
  ligne([P(.30,-.52),P(.86,-.44)],1.5*e,.4,ROUGE);
  ligne([P(.28,.30),P(.80,.34)],1.2*e,.4,ROUGE);
  tache(x+1.75*R,y+.30*R,.16*R,.2);
  cx.globalAlpha=1
}

/* 般若 · la jalousie devenue visage. Deux cornes, la bouche ouverte,
   et rien dedans. */
function mHannya(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  const c1=[P(-.05,-1.02),P(-.55,-2.05),P(.30,-1.44)];
  const c2=[P(.60,-1.00),P(.72,-2.00),P(1.00,-1.10)];
  const F=[P(-.85,-1.00),P(.60,-1.14),P(1.42,-.60),P(1.22,-.06),P(1.62,.22),
           P(1.10,.52),P(1.00,.96),P(-.15,1.02),P(-.82,.50)];
  forme(c1,.6);forme(c2,.6);
  forme(F,.9);forme(inset(F,x+.15*R,y,.88),.45,PAPIER);
  cx.globalAlpha=.95;
  ligne([P(.18,-.58),P(.98,-.40)],1.7*e,.5,ENCRE);          /* le sourcil */
  forme([P(.42,.30),P(1.30,.34),P(1.10,.76),P(.46,.70)],.4,ENCRE);  /* la bouche */
  for(let k=0;k<3;k++)                                       /* les dents */
    ligne([P(.56+k*.24,.34),P(.54+k*.24,.70)],.9*e,.25,PAPIER);
  cx.globalAlpha=1;
  cx.globalAlpha=.7;ligne([P(-.30,.86),P(.80,1.00)],1.1*e,.4,ROUGE);cx.globalAlpha=1
}

/* 面頬 · le demi-masque de fer et sa gorgeriere. Du noir sur du noir :
   il n'existe que par ses trois rangs clairs et sa moustache. */
function mMenpo(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  /* Le fer ne se lit pas a la couleur — elle est la meme que la peau —
     mais a la MACHOIRE : le masque avance le menton et casse le profil.
     C'est la seule chose a tenir ; tout le reste est decoration. */
  forme([P(-.74,-.10),P(.94,-.20),P(1.62,.18),P(1.68,.74),P(1.10,1.16),
         P(.20,1.30),P(-.66,1.02)],.5);
  cx.globalAlpha=.95;
  ligne([P(-.66,.02),P(.92,-.10)],1.0*e,.25,PAPIER);        /* l'arete du masque */
  ligne([P(.52,.34),P(1.54,.12)],2.0*e,.5,PAPIER);          /* la moustache */
  ligne([P(-.50,.94),P(.74,1.16)],1.0*e,.3,PAPIER);         /* le bord du menton */
  cx.globalAlpha=1;
  /* une seule lame de gorge, collee sous la machoire : trois rangs
     faisaient une echarpe rayee et on ne voyait plus le masque */
  const G=[P(-.60,1.34),P(.98,1.16),P(.92,1.58),P(-.58,1.72)];
  forme(G,.4);
  cx.globalAlpha=.66;ligne([P(-.54,1.62),P(.88,1.46)],.8*e,.25,PAPIER);cx.globalAlpha=1
}

/* 鉢金 · la simple plaque de front, cousue sur un bandeau. La moitie
   du prix d'un casque, et elle arrete la meme chose une fois. */
function mHachigane(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  forme([P(-1.14,-.74),P(1.18,-.58),P(1.14,-.06),P(-1.18,-.22)],.45);
  cx.globalAlpha=.82;
  forme([P(-.16,-.70),P(.66,-.60),P(.62,-.20),P(-.20,-.30)],.3,PAPIER);
  cx.globalAlpha=1;
  pastille(x+.02*R,y-.46*R,.13*R,ENCRE);
  pastille(x+.46*R,y-.42*R,.10*R,ENCRE);
  cx.globalAlpha=.75;
  ligne([P(-1.12,-.16),P(1.08,-.02)],1.0*e,.3,PAPIER);
  cx.globalAlpha=1
}

/* 晒 · la bande de lin sur le bas du visage. Ce n'est pas un masque,
   c'est de la poussiere qu'on ne veut plus avaler. */
function mSarashi(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R], v=VENT();
  const F=[P(-.88,.06),P(.98,-.06),P(1.44,.24),P(1.02,.66),P(.26,.92),P(-.76,.80)];
  forme(F,.8);forme(inset(F,x+.08*R,y+.42*R,.90),.35,PAPIER);
  cx.globalAlpha=.40;
  ligne([P(-.70,.40),P(1.16,.30)],.8*e,.3,ENCRE);
  cx.globalAlpha=1;
  /* le noeud, derriere l'oreille, et le bout qui pend — pas un baton :
     deux traits qui se croisent, sinon on lit une brindille */
  forme([P(-.80,.10),P(-1.30,-.10),P(-1.26,.60),P(-.78,.52)],.4);
  const on=Math.sin(tick*.09)*v;
  ligne([P(-1.22,.22),[x-1.8*R,y+(.7+on*.5)*R],[x-2.3*R,y+(1.5-on*.4)*R],
         [x-2.7*R,y+(2.4+on*.6)*R]],1.0*e,.6);
  ligne([P(-1.20,.54),[x-1.6*R,y+(1.1-on*.4)*R],[x-2.0*R,y+(1.9+on*.5)*R],
         [x-2.3*R,y+(2.7-on*.3)*R]],.8*e,.6)
}

/* ひょっとこ · le souffleur de forge, la bouche tordue. Sur un homme
   qui tue, c'est plus inquietant que le renard. */
function mHyottoko(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  const F=[P(-.84,-1.00),P(.56,-1.10),P(1.30,-.52),P(1.24,.24),P(.96,.88),
           P(-.16,1.00),P(-.80,.48)];
  forme(F,.9);forme(inset(F,x+.15*R,y,.88),.45,PAPIER);
  /* la bouche : un tube qui SORT du masque, sinon on lit une tache */
  forme([P(.90,.20),P(1.62,.10),P(1.72,.54),P(.94,.62)],.35,ENCRE);
  cx.globalAlpha=.9;tache(x+1.58*R,y+.34*R,.15*R,.15,PAPIER);cx.globalAlpha=1;
  cx.globalAlpha=.9;
  ligne([P(.16,-.58),P(.82,-.44)],1.2*e,.35,ENCRE);
  tache(x+.66*R,y-.14*R,.12*R,.15,ENCRE);
  cx.globalAlpha=1;
  cx.globalAlpha=.42;tache(x+.30*R,y+.44*R,.22*R,.2,ROUGE);cx.globalAlpha=1
}

/* ---------------------------------------------------------
   衣 · LES VETEMENTS — point d'accroche A.buste (deja present)
   --------------------------------------------------------- */

/* 羽織 · la veste ouverte. Tout son interet est le pan arriere : c'est
   lui qui donne au personnage une trainee quand il avance. */
function haori(S,e){
  const g=S.epG,d=S.epD,c=S.cou,o=S.obi,h=S.hanche, v=VENT();
  const fl=(2.5+v*7)*e;
  forme([[g[0]+2*e,g[1]+3*e],[g[0]-3*e,h[1]-4*e],[g[0]-10*e-fl,h[1]+14*e],
         [g[0]-1*e,h[1]+17*e],[g[0]+6*e,h[1]+1*e]],1.3);
  forme([[g[0]-3.5*e,g[1]-1*e],[c[0]-3.4*e,c[1]+2*e],[c[0]+3.4*e,c[1]+2*e],
         [d[0]+3.5*e,d[1]-1*e],[d[0]+4*e,o[1]+1*e],[h[0]+9.5*e,h[1]+15*e],
         [h[0]-9.5*e,h[1]+15*e],[g[0]-4*e,o[1]+1*e]],1.1);
  cx.globalAlpha=.92;
  ligne([[c[0]-2.6*e,c[1]+3*e],[o[0]-2.4*e,o[1]+3*e],[h[0]-3*e,h[1]+14*e]],1.6*e,.5,PAPIER);
  ligne([[c[0]+2.6*e,c[1]+3*e],[o[0]+3.4*e,o[1]+3*e],[h[0]+5*e,h[1]+14*e]],1.6*e,.5,PAPIER);
  cx.globalAlpha=1
}

/* 胴丸 · la cuirasse lamellaire. On ne dessine pas les lamelles : on
   dessine les cordons clairs qui les tiennent, et l'oeil met le fer. */
function doMaru(S,e){
  const p=S.poitrine,o=S.obi,g=S.epG,d=S.epD;
  const L=u=>[p[0]+(o[0]-p[0])*u, p[1]+(o[1]-p[1])*u];
  forme([[g[0]+2*e,g[1]+4*e],[d[0]-2*e,d[1]+4*e],[d[0]-.5*e,o[1]+4*e],
         [o[0]+8.6*e,o[1]+8*e],[o[0]-8.6*e,o[1]+8*e],[g[0]+.5*e,o[1]+4*e]],1.0);
  cx.globalAlpha=.86;
  for(let k=1;k<=4;k++){const a=L(k/5), w=(11.4-k*.6)*e;
    ligne([[a[0]-w,a[1]],[a[0]+w,a[1]]],1.1*e,.45,PAPIER)}
  const a1=L(.16),a2=L(.52);
  for(let k=-1;k<=1;k+=2)
    ligne([[a1[0]+k*7*e,a1[1]],[a2[0]+k*6.4*e,a2[1]]],.9*e,.4,PAPIER);
  cx.globalAlpha=1
}

/* 袈裟 · la bande du moine, de l'epaule droite a la hanche gauche.
   Portee sur un homme arme, elle fait toute une biographie. */
function kesa(S,e){
  const d=S.epD,o=S.obi;
  forme([[d[0]-1*e,d[1]+1*e],[d[0]+5.5*e,d[1]+7*e],[o[0]-9*e,o[1]+11*e],
         [o[0]-12*e,o[1]+3*e]],1.1);
  cx.globalAlpha=.9;
  ligne([[d[0]+2.5*e,d[1]+2.5*e],[o[0]-10.5*e,o[1]+6*e]],1.3*e,.5,PAPIER);
  ligne([[d[0]+.5*e,d[1]+6*e],[o[0]-8*e,o[1]+9.5*e]],1.0*e,.5,PAPIER);
  cx.globalAlpha=1
}

/* 襷 · le cordon qui retrousse les manches. Deux traits clairs en
   croix : la piece la moins chere de la planche, et pas la pire. */
function tasuki(S,e){
  const g=S.epG,d=S.epD,o=S.obi;
  cx.globalAlpha=.95;
  ligne([[g[0]+1*e,g[1]+2*e],[o[0]+4*e,o[1]-1*e]],1.5*e,.5,PAPIER);
  ligne([[d[0]-1*e,d[1]+2*e],[o[0]-4*e,o[1]-1*e]],1.5*e,.5,PAPIER);
  cx.globalAlpha=1;
  tache(o[0]+.5*e,o[1]-1.5*e,1.5*e,.4)
}

/* 紋 · le blason. Deux disques clairs sur les epaules — rien de plus,
   mais c'est ce qui transforme un vagabond en homme de quelqu'un. */
function mon(S,e){
  const g=S.epG,d=S.epD;
  [[g[0]+4*e,g[1]+7*e],[d[0]-4*e,d[1]+7*e]].forEach(p=>{
    tache(p[0],p[1],2.9*e,.35,PAPIER);
    cx.globalAlpha=.9;
    for(let k=0;k<3;k++){const a=k/3*6.283-1.57;
      tache(p[0]+Math.cos(a)*1.2*e,p[1]+Math.sin(a)*1.2*e,.85*e,.2,ENCRE)}
    cx.globalAlpha=1})
}

/* 鎖帷子 · la cotte de mailles sous le vetement : elle ne se voit
   qu'au col et aux poignets, en grains clairs. */
function kusari(S,e){
  const c=S.cou,o=S.obi;
  cx.globalAlpha=.55;
  for(let k=0;k<22;k++){
    const u=k/21, x=c[0]-4.2*e+u*8.4*e+Math.sin(k*2.1)*.6*e;
    tache(x, c[1]+2.5*e+Math.cos(k*1.7)*1.2*e, .55*e,.15,PAPIER)}
  for(let k=0;k<14;k++){
    const u=k/13;
    tache(o[0]-6*e+u*12*e, o[1]-5*e+Math.sin(k*2.3)*1.6*e, .5*e,.15,PAPIER)}
  cx.globalAlpha=1
}

/* ---------------------------------------------------------
   背 · CE QU'ON PORTE DANS LE DOS — A.dos (deja present)
   Dessine tout au fond : la piece passe derriere le corps entier.
   --------------------------------------------------------- */

/* 指物 · la banniere dorsale. Une verticale derriere un homme qui
   n'en a aucune : c'est le contraste qui fait l'effet. */
function sashimonoP(S,e,vent){
  const o=S.obi, v=(vent===undefined?VENT():vent);
  const bx=o[0]-15*e, by=o[1]-4*e;
  ligne([[bx+2*e,by+8*e],[bx-1*e,by-62*e]],1.6*e,.5);
  const on=k=>Math.sin(tick*.08+k*1.1)*v*1.5*e;
  const H=[],D=[];
  for(let k=0;k<=5;k++)H.push([bx-1*e+on(k)*.4, by-60*e+k*9.2*e]);
  for(let k=5;k>=0;k--)D.push([bx-1*e+9.5*e+on(k)*1.7, by-60*e+k*9.2*e]);
  forme(H.concat(D),.9);
  cx.globalAlpha=.92;
  tache(bx+4*e,by-46*e,2.4*e,.3,PAPIER);
  ligne([[bx+1.5*e,by-31*e],[bx+7*e,by-32*e]],1.1*e,.4,PAPIER);
  ligne([[bx+1.5*e,by-23*e],[bx+7*e,by-24*e]],1.1*e,.4,PAPIER);
  cx.globalAlpha=1
}



/* 笠 · le chapeau qu'on ne porte plus, accroche au dos. La piece la
   plus narrative du lot : elle dit qu'il a arrete de se cacher. */
function kasaDos(S,e){
  const g=S.epG,o=S.obi;
  const x=g[0]-9*e, y=(g[1]+o[1])/2+2*e;
  forme([[x-2*e,y-13*e],[x+7*e,y-9*e],[x+9*e,y+2*e],[x+5*e,y+12*e],
         [x-3*e,y+14*e],[x-6*e,y+2*e]],1.0);
  cx.globalAlpha=.42;
  for(let k=-1;k<=2;k++)ligne([[x-4*e+k*3*e,y-12*e],[x-5*e+k*3.4*e,y+13*e]],.9*e,.5,PAPIER);
  cx.globalAlpha=1;
  ligne([[x+6*e,y-8*e],[g[0]+2*e,g[1]+4*e]],1.1*e,.6)
}

/* 烏 · le corbeau. Il ne sert a rien, il ne suit personne, il est
   simplement la depuis l'etape ou l'on a cesse de compter les morts. */
function corbeau(S,e){
  const g=S.epG;
  const x=g[0]+1*e, y=g[1]-1*e, k=1.30;
  const bat=Math.max(0,Math.sin(tick*.05));
  /* le corps : une goutte posee de trois quarts, la queue vers le bas */
  const Q=(u,v)=>[x+u*k*e, y+v*k*e];
  forme([Q(-2,-1),Q(2,-3.4),Q(4.6,-7.8),Q(2.2,-10.8),
         Q(-3.4,-9.6),Q(-6.8,-5.4),Q(-9.4,2.8),Q(-4.6,-.6)],.7);
  /* le bec : long, droit, presque horizontal — c'est lui qui dit corbeau */
  forme([Q(3.4,-9.2),Q(9.4,-9.6),Q(3.6,-7.2)],.35);
  /* l'aile, qui bat sans jamais partir */
  forme([Q(-4.4,-7.6),[x+(-11.5-bat*3)*k*e,y+(-8.2-bat*6)*k*e],
         [x-9.4*k*e,y+(-3.8-bat*2)*k*e],Q(-3.4,-3.2)],.9);
  ligne([Q(-.6,-1.2),Q(-1.2,2.0)],1.1*e,.35);
  ligne([Q(1.6,-2.2),Q(1.4,1.4)],1.1*e,.35);
  cx.globalAlpha=.9;tache(x+2.6*k*e,y-8.6*k*e,.6*e,.12,PAPIER);cx.globalAlpha=1
}

/* ---------------------------------------------------------
   帯 · CE QUI PEND A LA CEINTURE — A.bas
   Accroche deja presente, mais pas celle qu'on croit : A.ceinture est
   dessine AVANT la jambe avant, qui le recouvre aussitot. A.bas, lui,
   passe par-dessus les deux jambes. C'est donc la que va tout ce qui
   pend. Et comme le hakama est noir plein, chaque piece porte un
   liseré clair : sans lui, elle disparait dans l'etoffe.
   --------------------------------------------------------- */

/* 印籠 · la boite a sceaux et son netsuke, qui se balancent au pas. */
function inro(S,e){
  const o=S.obi;
  const b=Math.sin(tick*.09)*1.3*e;
  const x=o[0]+9*e, y=o[1]+2*e;
  ligne([[x-1*e,y-2*e],[x+b*.4,y+4*e]],1.0*e,.4);
  cx.globalAlpha=.5;ligne([[x-1*e,y-2*e],[x+b*.4,y+4*e]],.5*e,.2,PAPIER);cx.globalAlpha=1;
  for(let k=0;k<3;k++){
    const P=[[x-2.8*e+b*.5,y+4*e+k*3.6*e],[x+2.8*e+b*.5,y+4*e+k*3.6*e],
             [x+2.6*e+b*.6,y+7.2*e+k*3.6*e],[x-2.6*e+b*.6,y+7.2*e+k*3.6*e]];
    forme(P,.5);lisere(P,.8*e,.6)}
  tache(x,y-2.6*e,1.7*e,.3);
  cx.globalAlpha=.5;tache(x,y-2.6*e,1.0*e,.2,PAPIER);cx.globalAlpha=1
}

/* 瓢箪 · la gourde. Elle est vide depuis la troisieme etape. */
function hyotan(S,e){
  const o=S.obi;
  const b=Math.sin(tick*.075)*1.2*e;
  const x=o[0]+11*e+b, y=o[1]+9*e;
  ligne([[o[0]+6*e,o[1]+1*e],[x,y-5*e]],1.0*e,.4);
  tache(x,y,3.8*e,.5);tache(x-.4*e,y-5.4*e,2.4*e,.4);
  cx.globalAlpha=.6;
  for(let k=0;k<=16;k++){const a=k/16*6.283;
    tache(x+Math.cos(a)*3.8*e,y+Math.sin(a)*3.8*e,.45*e,.1,PAPIER)}
  cx.globalAlpha=.95;ligne([[x-3*e,y-3.6*e],[x+2.6*e,y-3.8*e]],1.3*e,.4,PAPIER);
  cx.globalAlpha=1
}

/* 草摺 · les tassettes. Quatre plaques qui battent les cuisses : le
   bas d'une armure, pour qui n'en porte qu'un morceau. Elles doivent
   DEBORDER du hakama, sinon elles n'existent pas. */
function kusazuri(S,e){
  const o=S.obi,h=S.hanche;
  const y0=o[1]+5*e, y1=h[1]+15*e;
  for(let k=-1;k<=1;k++){
    const x=h[0]+k*8.4*e, d=k*1.4*e;
    const P=[[x-4.6*e,y0],[x+4.6*e,y0],[x+5.4*e+d,y1-2*e],[x+3.4*e+d,y1],
             [x-3.4*e+d,y1],[x-5.4*e+d,y1-2*e]];
    forme(P,.9);lisere(P,.9*e,.38)}
  cx.globalAlpha=.55;
  const yy=y0+(y1-y0)*.42;
  ligne([[h[0]-13*e,yy],[h[0]+13*e,yy]],.9*e,.45,PAPIER);
  cx.globalAlpha=1
}

/* 手拭 · le linge passe dans la ceinture. Il bouge, c'est tout ce
   qu'on lui demande. */
function tenuguiC(S,e){
  const o=S.obi, v=VENT();
  const x=o[0]+4*e, y=o[1]+1*e;
  const on=Math.sin(tick*.08)*v*2.4*e;
  const P=[[x-2.6*e,y],[x+2.6*e,y],[x+4.2*e+on,y+14*e],[x-1.4*e+on,y+16*e]];
  forme(P,1.2);lisere(P,1.0*e,.55);
  cx.globalAlpha=.5;
  ligne([[x-1.4*e+on*.5,y+8*e],[x+3.4*e+on*.5,y+7.2*e]],.9*e,.5,PAPIER);
  cx.globalAlpha=1
}

/* 数珠 · le chapelet du moine, passe a la ceinture : une boucle de
   grains clairs, la seule piece qui se lise entierement en negatif. */
function juzu(S,e){
  const o=S.obi;
  const b=Math.sin(tick*.07)*1.1*e;
  const cx0=o[0]+8*e+b*.3, cy0=o[1]+9*e;
  cx.globalAlpha=.92;
  for(let k=0;k<18;k++){const a=k/18*6.283;
    tache(cx0+Math.cos(a)*3.6*e, cy0+Math.sin(a)*5.6*e+b*.2, .85*e,.1,PAPIER)}
  cx.globalAlpha=.8;
  tache(cx0-.6*e,cy0+6.6*e,1.4*e,.15,PAPIER);
  tache(cx0-1.4*e,cy0+8.6*e,1.0*e,.15,PAPIER);
  cx.globalAlpha=1
}

const COIFFE={chonmage,kabuto,kasa,hirsute,cornes,rase,chignonf,bandeau,
              hachimaki,eboshi,amigasa,tengai,zukin,chevelureLibre,maegami,
              sekikabuto,touffe:mecheEnfant,
              oniCasse:teteOniCasse,riz:teteRiz,givre:teteGivre,
              gunbai:teteGunbai,gunbai2:teteGunbai2,gunbai3:teteGunbai3};

const POSES={
  garde:  {lean:.15,plie:.45,mains:{D:[13,-54],G:[7,-50]},bras:-0.35},
  souffle:{lean:.10,plie:.32,mains:{D:[13,-53],G:[7,-49]},bras:-0.35},
  arme:   {lean:-.55,plie:1.5,mains:{D:[-2,-70],G:[-8,-64]},bras:-2.5},
  frappe: {lean:1.35,plie:1.9,mains:{D:[23,-56],G:[14,-54]},bras:0.15},
  suivi:  {lean:.85,plie:1.4,mains:{D:[25,-42],G:[16,-44]},bras:0.75},
  marche: {lean:.35,plie:.18,mains:{D:[11,-55],G:[4,-51]},bras:-0.3},
  menace: {lean:-.30,plie:.75,mains:{D:[3,-81],G:[-5,-68]},bras:-1.45},
  touche: {lean:-.95,plie:.4,mains:{D:[8,-48],G:[-2,-44]},bras:-0.1},
  tire:   {lean:.05,plie:1.0,mains:{D:[-11,-60],G:[13,-60]},bras:0},
  /* villageois */
  travailH:{lean:-.5,plie:1.4,mains:{D:[4,-80],G:[-2,-72]},bras:-2.0},
  travailB:{lean:.9, plie:2.0,mains:{D:[17,-46],G:[10,-44]},bras:0.6},
  balai:  {lean:.6, plie:1.0,mains:{D:[14,-60],G:[5,-54]},bras:1.0},
  balai2: {lean:.9, plie:1.3,mains:{D:[18,-52],G:[9,-48]},bras:1.35},
  courbe: {lean:1.8,plie:1.0,mains:{D:[8,-44],G:[0,-42]},bras:0},
  assis:  {lean:.2, plie:4.6,mains:{D:[10,-48],G:[0,-46]},bras:0},
  priere: {lean:.62,plie:4.5,mains:{D:[7,-53],G:[5,-53]},bras:0},
  esquive:{lean:-1.5,plie:2.0,mains:{D:[6,-64],G:[-3,-58]},bras:-0.9},
  /* 転倒 · LA CHUTE, en six dessins.
     Une matrice qui tourne n'incline qu'un seul dessin : la silhouette
     reste la meme d'un bout a l'autre, seul son angle change, et l'oeil
     lit un carton qu'on bascule. Le dessin anime procede autrement —
     chaque temps est un DESSIN, avec sa masse, ses bras et son appui
     propres. La matrice ne garde ici que l'ecrasement et l'etirement,
     c'est-a-dire le poids ; la silhouette, elle, est ecrite.
     Les valeurs de lean restent moderees exprès : c'est le montage qui
     porte la grande rotation, ces poses portent la FORME. Les empiler
     donnerait un corps casse. */
  chute0: {lean:-.75,plie:1.10,mains:{D:[  1,-63],G:[ -9,-57]},bras:-1.10},
  chute1: {lean:1.10,plie: .15,mains:{D:[ -9,-71],G:[-19,-63]},bras:-2.30},
  chute2: {lean:1.45,plie:-.45,mains:{D:[ 29,-61],G:[ 19,-69]},bras: 0.45},
  chute3: {lean: .55,plie: .35,mains:{D:[  6,-83],G:[ -6,-75]},bras:-1.75},
  chute4: {lean:1.60,plie:2.20,mains:{D:[ 28,-16],G:[ 15,-14]},bras: 1.50},
  chute5: {lean:1.00,plie:3.20,mains:{D:[ 20,-30],G:[  9,-30]},bras: 0.90},
  parade: {lean:-.30,plie:1.5,mains:{D:[16,-72],G:[6,-70]},bras:-0.12},
  /* succession */
  agonie: {lean:1.15,plie:2.6,mains:{D:[11,-46],G:[3,-42]},bras:1.15},
  genou:  {lean:.80,plie:4.4,mains:{D:[16,-38],G:[6,-36]},bras:0.35},
  saisie: {lean:1.05,plie:4.0,mains:{D:[24,-32],G:[9,-38]},bras:-0.25},
  arrache:{lean:-.45,plie:1.4,mains:{D:[19,-60],G:[7,-56]},bras:-1.15},
  examen: {lean:-.10,plie:.45,mains:{D:[15,-64],G:[5,-58]},bras:-0.55},
  ciel:   {lean:-.18,plie:.30,mains:{D:[7,-76],G:[-2,-68]},bras:-1.57},
  chiburi:{lean:.40,plie:.85,mains:{D:[25,-50],G:[7,-52]},bras:0.60},
  noto1:  {lean:.08,plie:.55,mains:{D:[ 5,-64],G:[ 5,-52]},bras:-3.51},
  /* 納刀 · le rangement.
     La main droite tenait la poignee juste au-dessus de la bouche du
     fourreau des le premier temps, alors que trente unites de lame
     depassaient encore : elles partaient donc dans le vide, paralleles au
     fourreau mais six unites au-dessus, et l'on voyait un troisieme sabre
     flotter le long du corps.
     Elle se tient maintenant sur l'axe du fourreau, a la distance de ce
     qui reste dehors, et se rapproche de la bouche a mesure que la lame
     y entre. La main gauche, elle, tient le koiguchi : elle ne bouge pas. */
  noto2:  {lean:.08,plie:.54,mains:{D:[36,-65],G:[ 6,-53]},bras:-3.51},
  noto3:  {lean:.07,plie:.52,mains:{D:[21,-59],G:[ 6,-53]},bras:-3.51},
  noto4:  {lean:.06,plie:.50,mains:{D:[11,-55],G:[ 5,-53]},bras:-3.51},
  noto5:  {lean:.05,plie:.50,mains:{D:[ 5,-53],G:[ 4,-53]},bras:-3.51},
  surprise:{lean:-1.40,plie:1.75,mains:{D:[8,-72],G:[-10,-68]},bras:-1.00},
  regardHaut:{lean:-1.05,plie:.55,mains:{D:[11,-58],G:[1,-54]},bras:-0.60},
  dosHaut:{lean:-1.00,plie:.55,mains:{D:[9,-57],G:[-9,-57]},bras:-0.60},
  recule: {lean:-.85,plie:1.30,mains:{D:[10,-66],G:[-4,-62]},bras:-0.70},
  tournoie1:{lean:.30,plie:.75,mains:{D:[25,-52],G:[-5,-54]},bras:0},
  tournoie2:{lean:.20,plie:.65,mains:{D:[21,-62],G:[-2,-53]},bras:0},
  tournoie3:{lean:.05,plie:.55,mains:{D:[15,-72],G:[ 2,-52]},bras:0},
  tournoie4:{lean:.05,plie:.55,mains:{D:[ 9,-70],G:[ 4,-52]},bras:0},
  course: {lean:1.30,plie:.15,mains:{D:[16,-62],G:[-6,-58]},bras:0.75},
  /* 関守 · il ne marche pas. Il tient, il leve, il fauche, il se decouvre. */
  poste:  {lean:.02,plie:.50,mains:{D:[16,-76],G:[14,-50]},bras:-1.57},
  leve:   {lean:-.80,plie:1.20,mains:{D:[-15,-90],G:[-1,-66]},bras:-2.20},
  nagi:   {lean:1.55,plie:2.00,mains:{D:[33,-65],G:[12,-67]},bras:0.10},
  suki:   {lean:1.20,plie:1.60,mains:{D:[34,-42],G:[17,-51]},bras:0.55},
  plante: {lean:-.10,plie:.55,mains:{D:[15,-58],G:[13,-42]},bras:-1.57},
  genoux: {lean:.95,plie:4.6,mains:{D:[19,-34],G:[7,-38]},bras:0.30},
  /* 破 · le corps s'ouvre : c'est la seule pose ou il se donne entierement */
  /* 薙 · la fauche, en quatre images intermediaires entre « leve » et
     « nagi ». Sans elles, la phase tenait une seule pose pendant deux
     secondes et le gardien se figeait au lieu de frapper. Une remanence
     fanee aurait ete plus simple, mais guerrier() reecrit globalAlpha en
     interne : le fantome sortait plein et l'on voyait deux gardiens. */
  fauche1:{lean:-.42,plie:1.30,mains:{D:[-13,-92],G:[0,-66]},bras:-2.00},
  fauche2:{lean:.16, plie:1.52,mains:{D:[2,-90], G:[3,-66]},bras:-1.55},
  fauche3:{lean:.85, plie:1.74,mains:{D:[17,-82],G:[7,-65]},bras:-.92},
  fauche4:{lean:1.30,plie:1.90,mains:{D:[28,-72],G:[10,-64]},bras:-.35},
  rupture:{lean:-1.35,plie:1.05,mains:{D:[-14,-104],G:[-30,-84]},bras:-2.65},
  pare:   {lean:-.95,plie:1.70,mains:{D:[6,-96],G:[-6,-74]},bras:-2.45}
};

function guerrier(x,y,type,pose,t,dir,echMul,vent,angArme){
  const A=ARCH[type],p=POSES[pose]||POSES.garde;
  const e=A.ech*(echMul||1);
  const marche=pose==="marche", courir=pose==="course";
  const resp=(pose==="garde"||pose==="souffle")?Math.sin(t*.42)*.9:0;
  const ph=t*(courir?1.15:.85);           /* meme horloge pour bras et jambes */
  let mains=p.mains;
  if(marche||courir){                     /* bras opposes aux jambes */
    const sw=-Math.cos(ph)*(courir?13:5);
    mains={D:[p.mains.D[0]+sw,p.mains.D[1]-Math.abs(sw)*(courir?.30:.22)],
           G:[p.mains.G[0]-sw,p.mains.G[1]-Math.abs(sw)*(courir?.30:.22)]}}
  const S=squelette({ech:e,ep:A.ep,lean:p.lean+(courir?Math.sin(ph*2)*.18:0),
                     plie:p.plie,bob:resp,
                     marche:marche||courir,course:courir,coude:courir?8.5:4.5,
                     phase:ph,mains:mains,ecart:(marche||courir)?2:7});
  const NOTO=pose&&(pose.indexOf("noto")===0||pose.indexOf("tournoie")===0||pose==="priere");
  const angA=(angArme!==undefined)?angArme:p.bras;
  /* La lame est-elle dans la main ? C'est la seule question qui compte —
     et la reponse est la longueur que le moteur va lui donner. Pendant le
     noto elle vaut .66, .34, .10 puis 0 : le fourreau se remplit au fur
     et a mesure, et la poignee ne reapparait qu'au dernier temps.
     L'ancienne liste de poses disait le contraire : elle rangeait l'arme
     a la ceinture des le premier temps du noto, pendant que la main en
     tenait encore une. */
  const lgLame=(A.arme==="katana"&&!courir)
              ?(LAME_L[pose]!==undefined?LAME_L[pose]:1):0;
  const degaine=lgLame>.02;
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  if(A.dos)A.dos(S,e,vent);                              /* tout au fond */
  if(A.daisho)daisho(S,e,degaine);                       /* derriere le corps */
  bras(S.artG,S.cdG,S.mainG,e,A.manche||1);
  const lg=courir?A.jupe*.54:(marche?A.jupe*.74:A.jupe);
  /* Certains n'ont plus de jambes du tout. Les dessiner puis les recouvrir
     laissait toujours un bord qui depassait — et faisait payer deux fois
     le meme pixel. On ne les dessine simplement pas. */
  if(!A.sansJambes){
    piedH(S.chG,e,S.paG);jambeH(S.hanche,S.gnG,S.chG,e,lg*.88,A.dech);
    bassin(S,e);
    if(A.ceinture)A.ceinture(S,e);
    piedH(S.chD,e,S.paD);jambeH(S.hanche,S.gnD,S.chD,e,lg,A.dech);
  }else if(A.ceinture)A.ceinture(S,e);
  /* Point d'extension pour le BAS du corps : il tombe pile entre les
     jambes et le torse, donc ce qu'on y dessine mange les jambes sans
     toucher au buste. Deux des cinq gardiens ne sont plus des hommes qui
     marchent — l'un sort d'une flaque, l'autre d'une tourmente — et rien
     ne permettait de le montrer autrement qu'en leur laissant les memes
     jambes de hakama que le fantassin du bord de route. */
  if(A.bas)A.bas(S,e);
  torse(S,e);
  /* Point d'extension pour le BUSTE : entre le vetement et les
     epaulieres, c'est-a-dire la ou se porte une cuirasse. Le mettre plus
     loin dans la chaine la ferait passer par-dessus le bras, et une
     cuirasse posee sur un avant-bras se voit tout de suite. */
  if(A.buste)A.buste(S,e);
  if(A.sode)sode(S,e);
  bras(S.artD,S.cdD,S.mainD,e,A.manche||1);
  if(A.arme==="katana"&&!courir){
    if(pose==="frappe"){trainee(S.artD[0],S.artD[1],-1.9,.35,52*e,e);secousse(4)}
    lame(S.mainD[0],S.mainD[1],angA,46*e*(LAME_L[pose]!==undefined?LAME_L[pose]:1),e,
         type==="samourai"?laSkin():LAMES[0])
  }else if(A.arme==="couperet")couperet(S,e,p.bras);
  else if(A.arme==="arc")arc(S.mainG[0],S.mainG[1],0,e,pose==="tire"?1:.35);
  else if(A.arme==="kanabo")kanabo(S.mainD[0],S.mainD[1],p.bras-.5,e);
  else if(A.arme==="naginata")naginata(S,e,angA);
  else if(A.arme==="odachi")odachi(S,e,angA);
  else if(A.arme==="brisee")lameBrisee(S,e,angA);
  /* Point d'extension : un archetype peut porter sa propre fonction d'arme
     au lieu d'un nom a ajouter dans cette chaine. Les gardiens de region
     s'en servent — sans quoi chaque nouvelle arme obligeait a rouvrir
     guerrier(). */
  else if(typeof A.armeF==="function")A.armeF(S,e,angA);
  else if(A.arme==="baton")baton(S,e,p.bras);
  else if(A.arme==="balluchon")balluchon(S,e,p.bras);
  else if(A.arme==="marteau")marteau(S,e,p.bras);
  else if(A.arme==="balai")balaiA(S,e,p.bras);
  const rc=A.crane||5.4, DOS=pose&&pose.indexOf("dos")===0;
  forme(tube([S.cou,[S.tete[0]-(DOS?0:.4)*e,S.tete[1]+rc*.72*e]],[3.5*e,2.8*e]),.55);
  if(DOS)craneDos(S,e,rc);
  else{nuque(S,e,rc);crane(S,e,rc,A.profil);(COIFFE[A.tete]||chonmage)(S,e,rc)}
  if(A.meches&&!(pose&&pose.indexOf("dos")===0)){
    const mc=courir?"vol":(FOUET[pose]?"coup":"attache");
    meches(S,e,rc,t,vent,mc,pose)}
  /* 面 · le masque, par-dessus le visage et les cheveux. C'est le seul
     emplacement qui n'existait pas : un masque se met apres tout le
     reste, et avant rien du tout. */
  if(A.masque)A.masque(S,e,rc);
  cx.restore();
  return e
}

