/* ══════ 鬼灯 · le Porteur de lanternes ══════ */
function teteOniCasse(S,e){
  const[x,y]=S.tete;
  /* un crane creux, pas une masse : la region est deja pleine de blocs */
  forme([[x-6*e,y+3*e],[x-7*e,y-6*e],[x-2*e,y-11*e],[x+5*e,y-9*e],
         [x+8*e,y-2*e],[x+6*e,y+4*e]],.9);
  /* deux cornes, cassees net a mi-hauteur */
  forme([[x-4*e,y-9*e],[x-7*e,y-19*e],[x-3*e,y-18*e],[x-1*e,y-10*e]],.7);
  forme([[x+2*e,y-9*e],[x+4*e,y-14*e],[x+6*e,y-9*e]],.7);
  /* la machoire ouverte : un trait clair en biais */
  cx.globalAlpha=.85;
  forme([[x+2*e,y-1*e],[x+8*e,y-.5*e],[x+7*e,y+2*e],[x+2*e,y+1.5*e]],.5,PAPIER);
  cx.globalAlpha=1;
  /* l oeil : une fente claire */
  forme([[x+1*e,y-5*e],[x+6*e,y-4.6*e],[x+5.6*e,y-3.2*e],[x+1.4*e,y-3.6*e]],.4,PAPIER)
}
function armePerche(S,e,ang,n,fleau){
  const a=S.mainG,b=S.mainD;
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<2*e){dx=Math.cos(ang);dy=Math.sin(ang);d=1}
  const ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
  const P=(u,v)=>[b[0]+ux*u*e+nx*v*e,b[1]+uy*u*e+ny*v*e];
  const t0=-(d/e)-30, t1=fleau?24:46;
  forme([P(t0,-1.5),P(t1,-1.9),P(t1,1.9),P(t0,1.5)],.8);
  cx.fillStyle=PAPIER;
  for(let k=0;k<3;k++){const u=t0+9+k*11;
    cx.beginPath();cx.moveTo(...P(u,-1.4));cx.lineTo(...P(u+2,-1.4));
    cx.lineTo(...P(u+2,1.4));cx.lineTo(...P(u,1.4));cx.closePath();cx.fill()}
  /* les lanternes-cranes, sur des fils de longueurs differentes */
  for(let k=0;k<n;k++){
    const u=t0+12+k*((t1-t0-16)/Math.max(1,n-1));
    const L=(9+((k*7)%5)*4.5)*e;
    const osc=Math.sin(tick*.08+k*1.1)*(2.2+k*.3)*e;
    const [hx,hy]=P(u,1.9);
    ligne([[hx,hy],[hx+osc*.4,hy+L]],1,.5);
    const lx=hx+osc*.4, ly=hy+L;
    /* la lanterne : claire, c est la seule lumiere de sa silhouette */
    forme([[lx-4.2*e,ly],[lx+4.2*e,ly],[lx+3.4*e,ly+8*e],[lx-3.4*e,ly+8*e]],.6,PAPIER);
    cx.globalAlpha=.55;
    forme([[lx-2.4*e,ly+2*e],[lx-.6*e,ly+2*e],[lx-.6*e,ly+4*e],[lx-2.4*e,ly+4*e]],.4);
    forme([[lx+.8*e,ly+2*e],[lx+2.6*e,ly+2*e],[lx+2.6*e,ly+4*e],[lx+.8*e,ly+4*e]],.4);
    forme([[lx-1.6*e,ly+5.4*e],[lx+1.6*e,ly+5.4*e],[lx+1*e,ly+6.6*e],[lx-1*e,ly+6.6*e]],.4);
    cx.globalAlpha=1;
    forme([[lx-4.6*e,ly-1.4*e],[lx+4.6*e,ly-1.4*e],[lx+3.6*e,ly],[lx-3.6*e,ly]],.5)}
}
function armeFils(S,e,ang){
  /* le troisieme palier : la perche a casse, il ne reste que trois fils */
  const b=S.mainD;
  for(let k=0;k<3;k++){
    const a0=ang-.5+k*.5, L=(38+k*9)*e;
    const sw=Math.sin(tick*.13+k*2)*.34;
    const pts=[];
    for(let i=0;i<=5;i++){const t=i/5,aa=a0+sw*t;
      pts.push([b[0]+Math.cos(aa)*L*t, b[1]+Math.sin(aa)*L*t])}
    ligne(pts,1.1,.6);
    const [ex,ey]=pts[5];
    forme([[ex-3.4*e,ey-3*e],[ex+3.4*e,ey-3*e],[ex+2.6*e,ey+3.4*e],[ex-2.6*e,ey+3.4*e]],.7);
    cx.globalAlpha=.8;
    forme([[ex-1.8*e,ey-1.4*e],[ex-.4*e,ey-1.4*e],[ex-.4*e,ey+.4*e],[ex-1.8*e,ey+.4*e]],.4,PAPIER);
    forme([[ex+.6*e,ey-1.4*e],[ex+2*e,ey-1.4*e],[ex+2*e,ey+.4*e],[ex+.6*e,ey+.4*e]],.4,PAPIER);
    cx.globalAlpha=1}
}

/* ══════ 軍配 · le General au faucon ══════ */
function armeGunbai(S,e,ang){
  const b=S.mainD;
  const a=ang-.4;
  const cxx=b[0]+Math.cos(a)*26*e, cyy=b[1]+Math.sin(a)*26*e;
  ligne([[b[0],b[1]],[cxx,cyy]],2.6*e,.6);
  /* la palette de fer : large, laquee, un disque clair au centre */
  const co=Math.cos(a), si=Math.sin(a);
  const R=(u,v)=>[cxx+co*u*e-si*v*e, cyy+si*u*e+co*v*e];
  forme([R(-2,-15),R(20,-17),R(24,0),R(20,17),R(-2,15)],.9);
  cx.globalAlpha=.9;
  tache(...R(11,0),5.4*e,.6,PAPIER);
  cx.globalAlpha=.5;
  ligne([R(-1,-11),R(21,-12)],1,.4,PAPIER);
  ligne([R(-1,11),R(21,12)],1,.4,PAPIER);
  cx.globalAlpha=1
}
function armeHampe(S,e,ang){
  /* dernier palier : il arrache un nobori et se bat avec la hampe */
  const a=S.mainG,b=S.mainD;
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<2*e){dx=Math.cos(ang);dy=Math.sin(ang);d=1}
  const ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
  const P=(u,v)=>[b[0]+ux*u*e+nx*v*e,b[1]+uy*u*e+ny*v*e];
  const t0=-(d/e)-22;
  forme([P(t0,-1.6),P(52,-2),P(52,2),P(t0,1.6)],.9);
  forme([P(52,-2.6),P(60,-1),P(60,1),P(52,2.6)],.7);
  /* le pan de toile dechire qui pend encore */
  const on=Math.sin(tick*.1)*2.4;
  const A=[],B=[];
  for(let k=0;k<=5;k++){const u=k/5, x=18+u*30;
    A.push(P(x,2.4)); B.push(P(x,(k%2?9:15)+on*u))}
  cx.globalAlpha=.85;forme(A.concat(B.reverse()),1.1);cx.globalAlpha=1;
  cx.globalAlpha=.9;tache(...P(30,8),2.4*e,.5,PAPIER);cx.globalAlpha=1
}

/* ══════════════════════════════════════════════════════════════════
   軍配 · LE GENERAL AU FAUCON — sa tete et son oiseau
   Il portait le `kabuto` generique, celui du musha de troupe : un bol de
   fer, deux cornes, et pas de visage. Un general qui commande cinq mille
   hommes ne peut pas avoir le casque du fantassin qu'on croise a l'etape
   quatre. Il a donc le sien : bombe haute a cotes et rivets, shikoro
   large, croissant de lune au cimier, et un mengu complet avec un nez,
   des dents et une moustache de crin — plus une pupille, que personne
   d'autre n'a dans tout le jeu.
   ══════════════════════════════════════════════════════════════════ */
function gunbaiTete(S,e,etat){
  const[x,y]=S.tete;
  if(etat<2){
    /* la bombe : haute, a cotes, ses rivets pris dans la laque */
    forme([[x-8.6*e,y+1.4*e],[x-8*e,y-8.4*e],[x-2*e,y-13.6*e],
           [x+5.4*e,y-11.2*e],[x+9.4*e,y-3*e],[x+9*e,y+1.6*e]],.8);
    cx.globalAlpha=.26;
    for(let k=0;k<3;k++)
      ligne([[x-6*e+k*4.6*e,y-.6*e],[x-3*e+k*3.2*e,y-12.2*e]],.9,.4,PAPIER);
    cx.globalAlpha=.55;
    for(let k=0;k<4;k++)tache(x-6*e+k*4*e,y-1.4*e,.75*e,.4,PAPIER);
    cx.globalAlpha=1;
    /* le shikoro : cinq lames tres evasees. C'est la silhouette qu'on
       reconnait de l'autre bout du champ, avant le visage. */
    for(let k=0;k<5;k++){
      const yy=y+k*2.9*e;
      forme([[x-7.4*e-k*2.5*e,yy],[x+4*e,yy-.6*e],
             [x+4.6*e,yy+2.7*e],[x-8*e-k*3*e,yy+3.1*e]],.7);
      cx.globalAlpha=.30;
      ligne([[x-7*e-k*2.5*e,yy+1.3*e],[x+4*e,yy+.9*e]],.7,.3,PAPIER);
      cx.globalAlpha=1}
    /* 三日月 · le croissant. Entier tant qu'il commande ; fendu quand il
       a du degainer lui-meme. */
    const A=[],B=[];
    const fin=etat?-1.42:-.52;
    for(let k=0;k<=10;k++){
      const a=-2.62+k*((fin+2.62)/10);
      A.push([x-1*e+Math.cos(a)*16.5*e, y-12.6*e+Math.sin(a)*16.5*e]);
      B.push([x-1*e+Math.cos(a)*11.4*e, y-12.6*e+Math.sin(a)*11.4*e])}
    forme(A.concat(B.reverse()),.6);
    if(etat){                         /* le morceau arrache, tombe en biais */
      cx.globalAlpha=.7;
      forme([[x+7.4*e,y-20.6*e],[x+11.4*e,y-17.4*e],[x+9.6*e,y-15.4*e]],.6);
      cx.globalAlpha=1}
  }else{
    /* 旗 · le casque a roule. Il ne reste que des cheveux colles de sueur
       et le masque, a moitie arrache : le premier moment ou l'on voit un
       homme la-dessous. */
    for(let k=0;k<9;k++){
      const a=-2.9+k*.30, L=(8+((k*7)%4)*3.4)*e;
      ligne([[x-1*e+Math.cos(a)*5*e, y-4*e+Math.sin(a)*5*e],
             [x-1*e+Math.cos(a-.22)*L, y-4*e+Math.sin(a-.22)*L]],1.5,.9)}
    ligne([[x-7*e,y+1*e],[x-12*e,y+8*e]],2.2,.9);
  }
  /* 面頬 · le masque de fer. Le visage est une menace fabriquee : nez
     saillant, dents decouvertes, crin. Rien la-dedans n'est un visage
     d'homme, sauf l'oeil. */
  cx.save();
  if(etat===2)cx.translate(1.4*e,1.8*e);      /* il pend, de travers */
  forme([[x+1.6*e,y-2.8*e],[x+7.4*e,y-3.6*e],[x+10.8*e,y-.6*e],
         [x+9.4*e,y+3.8*e],[x+5*e,y+6.2*e],[x+1.4*e,y+4.6*e]],.7);
  forme([[x+6*e,y-3.4*e],[x+11.6*e,y-1.4*e],[x+9*e,y+.8*e],[x+6.4*e,y-.4*e]],.55);
  cx.globalAlpha=.92;
  for(let k=0;k<3;k++)
    forme([[x+4.8*e+k*1.75*e,y+1.2*e],[x+6.1*e+k*1.75*e,y+1.45*e],
           [x+5.8*e+k*1.75*e,y+3.1*e],[x+4.7*e+k*1.75*e,y+2.85*e]],.4,PAPIER);
  cx.globalAlpha=1;
  if(etat<2){
    forme([[x+8*e,y+2.4*e],[x+14.6*e,y+1.9*e],[x+15.2*e,y+4*e],[x+8.4*e,y+4.7*e]],.9);
    cx.globalAlpha=.40;
    ligne([[x+9*e,y+3*e],[x+15.8*e,y+3*e]],1,.7);
    cx.globalAlpha=1}
  /* 喉輪 · le gorgerin, trois plaques sous le menton */
  if(etat<2)for(let k=0;k<2;k++)
    forme([[x+1*e,y+(5+k*2.4)*e],[x+8.4*e-k*.8*e,y+(6.2+k*2.4)*e],
           [x+7.6*e-k*.8*e,y+(8.4+k*2.4)*e],[x+.6*e,y+(7.4+k*2.4)*e]],.7);
  cx.restore();
  /* l'oeil, et sa pupille. C'est le seul endroit vivant de toute cette
     ferraille — et le seul du jeu qui ait un noir dans un blanc. */
  forme([[x+2.6*e,y-5.6*e],[x+7.8*e,y-4.8*e],[x+7.4*e,y-3.2*e],
         [x+2.8*e,y-4.1*e]],.4,PAPIER);
  cx.globalAlpha=.94;
  tache(x+5.8*e+Math.sin(tick*.021)*.5*e,y-4.3*e,1.0*e,.35,ENCRE);
  cx.globalAlpha=1
}
function teteGunbai(S,e){gunbaiTete(S,e,0)}
function teteGunbai2(S,e){gunbaiTete(S,e,1)}
function teteGunbai3(S,e){gunbaiTete(S,e,2)}

/* 具足 · L'ARMURE DU GENERAL.
   Il avait le torse de n'importe qui : le meme kataginu que le ronin du
   bord de route, avec un casque cher posé dessus. Un homme qui commande
   cinq mille hommes porte un do lace, un blason, des tassettes et un
   noeud d'agemaki — et chacune de ces pieces le quitte a un palier.
   Le principe du lacage : ce sont les JOINTS qu'on voit, pas les plaques.
   On peint donc les lames pleines et l'on creuse les joints d'un fil
   clair, plutot que de dessiner chaque plaque au contour. */
function armureGunbai(S,e,etat){
  const p=S.poitrine, o=S.obi, ep=S.artD, eg=S.artG;
  /* 胴 · le do : cinq lames horizontales, deux seulement quand il ne
     reste que la carcasse */
  const n=etat===2?2:5;
  for(let k=0;k<n;k++){
    const u=k/5, y=p[1]+3*e+k*3.6*e;
    const g1=-9+u*2, d1=11-u*1.6;
    forme([[p[0]+g1*e,y],[p[0]+d1*e,y-.8*e],
           [p[0]+d1*e,y+3.2*e],[p[0]+g1*e,y+3.6*e]],.7);
    cx.globalAlpha=.32;
    ligne([[p[0]+(g1+.6)*e,y+3.4*e],[p[0]+(d1-.6)*e,y+3*e]],1,.4,PAPIER);
    cx.globalAlpha=.50;                      /* le lacage, trois points par lame */
    for(let m=0;m<3;m++)tache(p[0]+(g1+2.6+m*3.4)*e,y+1.6*e,.5*e,.3,PAPIER);
    cx.globalAlpha=1}
  /* 鷹の羽 · le blason : deux plumes de faucon croisees. Il dit qui il est
     mieux qu'une inscription — et c'est le meme oiseau que celui qui se
     tient sur son epaule. */
  if(etat<2){
    const mx=p[0]+3*e, my=p[1]+10*e;
    cx.globalAlpha=.94;tache(mx,my,4.6*e,.4,PAPIER);cx.globalAlpha=1;
    forme([[mx-2.6*e,my+2.8*e],[mx+1.2*e,my-3*e],[mx+2.1*e,my-1.9*e],
           [mx-1.5*e,my+3.2*e]],.5);
    forme([[mx+2.6*e,my+2.8*e],[mx-1.2*e,my-3*e],[mx-2.1*e,my-1.9*e],
           [mx+1.5*e,my+3.2*e]],.5)}
  /* 草摺 · les tassettes, qui pendent de la ceinture et battent la cuisse */
  if(etat<2)for(let k=0;k<3;k++){
    const kx=o[0]+(-7+k*8)*e, on=Math.sin(tick*.05+k)*.6*e;
    forme([[kx-3.8*e,o[1]+2.6*e],[kx+3.8*e,o[1]+2.6*e],
           [kx+3.2*e+on,o[1]+11*e],[kx-3.2*e+on,o[1]+11*e]],.8);
    cx.globalAlpha=.28;
    ligne([[kx-2.8*e,o[1]+6.2*e],[kx+2.8*e,o[1]+6.2*e]],1,.4,PAPIER);
    cx.globalAlpha=1}
  /* 揚巻 · le noeud d'agemaki, dans le dos du cou. Le seul rouge de toute
     sa silhouette : un point de couleur suffit a dire le rang. */
  if(etat<2){
    const ax=p[0]-10*e, ay=p[1]-5*e;
    forme([[ax-3.4*e,ay-2.6*e],[ax+1*e,ay-.6*e],[ax-3*e,ay+2.4*e],
           [ax-5.4*e,ay]],.8,ROUGE);
    cx.globalAlpha=.85;
    ligne([[ax-3*e,ay+2*e],[ax-4.6*e,ay+9*e]],1.6,.7,ROUGE);
    ligne([[ax-1.4*e,ay+2.2*e],[ax-1*e,ay+8*e]],1.4,.7,ROUGE);
    cx.globalAlpha=1}
  /* le lacage des epaulieres : trois fils clairs en travers */
  if(etat<2)[[ep,1],[eg,-1]].forEach(([b,s])=>{
    cx.globalAlpha=.36;
    for(let k=0;k<3;k++)
      ligne([[b[0]-6*e*s,b[1]+1*e+k*3*e],[b[0]+8*e*s,b[1]-.4*e+k*3*e]],1,.4,PAPIER);
    cx.globalAlpha=1});
  /* ce qui pend quand tout a lache : des lacets coupes */
  if(etat===2)for(let k=0;k<4;k++){
    const lx=p[0]+(-6+k*4.4)*e;
    cx.globalAlpha=.62;
    ligne([[lx,p[1]+10*e],[lx+Math.sin(tick*.08+k)*2*e,p[1]+(17+(k%3)*4)*e]],
          1.2,.8,ROUGE);
    cx.globalAlpha=1}
}

/* 鷹 · LE FAUCON.
   Il s'appelle « le General au faucon » et il n'y avait pas de faucon.
   L'oiseau raconte les trois paliers mieux que ses armes : au poing tant
   qu'il commande, en l'air des qu'il doit se battre lui-meme, et au
   dernier il ne reste que les jets vides et une plume qui descend.
   Il se perche sur l'avant-bras gauche, calcule entre coude et poing :
   comme ca il suit n'importe quelle pose sans qu'on ait a la prevoir. */
/* la livree du pelerin. Le faucon est la seule chose du jeu peinte en
   couleurs pleines : pas un noir dedans. C'est voulu — sur un gardien qui
   n'est qu'une masse d'encre, c'est ce qui le fait exister, et c'est aussi
   ce qui dit qu'il est vivant quand tout le reste ne l'est pas. */
const FA_DOS="#8a6237", FA_AILE="#6f4c29", FA_CAP="#5c3f22",
      FA_VENTRE="#f2e6cc", FA_BARRE="#a3784a", FA_OR="#e8ac3c",
      FA_OEIL="#3d2a14", FA_QUEUE="#7a5530";
function faucon(S,e,etat){
  if(etat===0){
    /* Sur l'EPAULIERE, pas au poing. Au poing il tombait au milieu du
       torse, dans la masse la plus sombre de la silhouette, et il fallait
       le chercher. Sur l'epaule il se decoupe sur le papier, a hauteur du
       visage : on le voit avant de voir le casque. */
    const b=S.artD;
    const bo=Math.sin(tick*.068)*.8*e;        /* il se rassoit sans arret */
    const fx=b[0]-1.5*e, fy=b[1]-12*e+bo;
    /* les serres accrochees au bord de la plaque, et le jet qui descend */
    forme([[fx-1.4*e,fy+5.4*e],[fx+1.4*e,fy+5.6*e],[fx+1*e,fy+8.2*e],
           [fx-1.6*e,fy+8*e]],.5,FA_OR);
    forme([[fx+1.6*e,fy+5.6*e],[fx+4*e,fy+5.8*e],[fx+3.4*e,fy+7.8*e],
           [fx+1.2*e,fy+7.4*e]],.5,FA_OR);
    ligne([[fx-.4*e,fy+7.6*e],[fx+1*e,fy+15*e]],1.2,.7,"#9a7346");
    /* le poitrail : creme, barre de brun. C'est la piece claire, celle
       qui le detoure sur le torse du general. */
    const C=[[fx-3.8*e,fy-3.2*e],[fx+2.6*e,fy-4.6*e],[fx+4.4*e,fy-.6*e],
             [fx+2.2*e,fy+5.6*e],[fx-2.6*e,fy+6.2*e],[fx-4.6*e,fy+1.4*e]];
    forme(C,.9,FA_VENTRE);
    cx.globalAlpha=.70;
    for(let k=0;k<4;k++)
      ligne([[fx-3.2*e,fy-1.4*e+k*1.9*e],[fx+2.8*e,fy-2*e+k*1.9*e]],1,.5,FA_BARRE);
    cx.globalAlpha=1;
    ligne(C.concat([C[0]]),1,.7,FA_DOS);
    /* l'aile repliee : brun sombre, et ses trois pennes plus claires */
    forme([[fx-4.4*e,fy-2.8*e],[fx-.4*e,fy-3.6*e],[fx+1.2*e,fy+2.6*e],
           [fx-1.4*e,fy+5.6*e],[fx-4.2*e,fy+4.4*e]],.8,FA_AILE);
    cx.globalAlpha=.44;
    for(let k=0;k<3;k++)
      ligne([[fx-3.6*e+k*1.1*e,fy-2.2*e],[fx-1.8*e+k*.9*e,fy+4.6*e]],.9,.4,FA_VENTRE);
    cx.globalAlpha=1;
    /* la queue, barree */
    forme([[fx-3.6*e,fy+4.8*e],[fx-.4*e,fy+5.2*e],[fx-1.8*e,fy+11.4*e],
           [fx-4.8*e,fy+10.2*e]],.7,FA_QUEUE);
    cx.globalAlpha=.55;
    for(let k=0;k<2;k++)
      ligne([[fx-4.4*e,fy+6.8*e+k*2.1*e],[fx-.9*e,fy+7.2*e+k*2.1*e]],.9,.3,FA_VENTRE);
    cx.globalAlpha=1;
    /* la tete : calotte sombre, cire et bec jaunes, oeil cercle d'or */
    forme([[fx+1.2*e,fy-6*e],[fx+5.4*e,fy-5.2*e],[fx+5.8*e,fy-2*e],
           [fx+1.8*e,fy-1.6*e]],.6,FA_CAP);
    forme([[fx+5*e,fy-4.2*e],[fx+8.6*e,fy-3.4*e],[fx+6.6*e,fy-1.2*e],
           [fx+4.8*e,fy-2*e]],.5,FA_OR);
    forme([[fx+6.6*e,fy-3.6*e],[fx+8.6*e,fy-3.2*e],[fx+7.4*e,fy-1.8*e]],.4,"#6b4a26");
    tache(fx+3.4*e,fy-4*e,1.5*e,.35,FA_OR);
    tache(fx+3.5*e,fy-3.9*e,.95*e,.35,FA_OEIL);
    cx.globalAlpha=.85;                       /* le point de lumiere dans l'oeil */
    tache(fx+3.1*e,fy-4.3*e,.32*e,.3,"#fff6e2");
    cx.globalAlpha=.60;                       /* la moustache du pelerin */
    ligne([[fx+3.2*e,fy-2.9*e],[fx+2.6*e,fy-.7*e]],1.2,.4,FA_CAP);
    cx.globalAlpha=1;
  }else if(etat===1){
    /* il a lache prise : l'oiseau tourne au-dessus de son epaule */
    const a=tick*.052, bat=Math.sin(tick*.40);
    const ox=S.tete[0]-24*e+Math.cos(a)*17*e;
    const oy=S.tete[1]-42*e+Math.sin(a*1.7)*6*e;
    const CV=[[ox-1.8*e,oy-1.6*e],[ox+3.6*e,oy-1*e],[ox+2.8*e,oy+2.2*e],
              [ox-2.2*e,oy+1.8*e]];
    forme(CV,.7,FA_VENTRE);ligne(CV.concat([CV[0]]),1,.6,FA_DOS);
    forme([[ox-1*e,oy-1*e],[ox-13*e,oy-3.4*e+bat*5.6*e],
           [ox-9.4*e,oy+1.6*e],[ox-1*e,oy+1.4*e]],.9,FA_AILE);
    forme([[ox+1*e,oy-1.4*e],[ox+9.6*e,oy-4.2*e-bat*5.6*e],
           [ox+7.2*e,oy+.6*e],[ox+1.4*e,oy+1*e]],.9,FA_DOS);
    forme([[ox-2.6*e,oy+.8*e],[ox-.2*e,oy+1.2*e],[ox-1.4*e,oy+5.4*e],
           [ox-3.2*e,oy+4.8*e]],.6,FA_QUEUE);
    tache(ox+3*e,oy-.6*e,.7*e,.3,FA_OR);
  }else{
    /* le jet coupe pend de l'epauliere vide, et une plume descend */
    const b=S.artD;
    ligne([[b[0]-1.4*e,b[1]-5*e],[b[0]+1*e+Math.sin(tick*.07)*1.4*e,b[1]+6*e]],
          1.2,.7,"#9a7346");
    const ph=(tick*1.1)%150;
    const px=b[0]+15*e+Math.sin(ph*.085)*6*e, py=b[1]-30*e+ph*.40*e;
    cx.globalAlpha=.80;
    forme([[px,py],[px+1.7*e,py+3*e],[px+.4*e,py+7.6*e],[px-1.5*e,py+3.4*e]],
          .7,FA_BARRE);
    cx.globalAlpha=.55;
    ligne([[px+.2*e,py+.7*e],[px+.2*e,py+6.8*e]],.7,.3,FA_VENTRE);
    cx.globalAlpha=1;
  }
}

/* ══════════════════════════════════════════════════════════════════
   LE BAS DES DEUX QUI NE MARCHENT PAS
   Trois des cinq gardiens sont des soldats : ils ont des jambes, un
   hakama et des sandales, et c'est juste. Les deux autres non — l'un
   sort d'une riziere noyee, l'autre d'une tourmente. Leur donner les
   memes jambes que le fantassin du bord de route, c'etait dire qu'ils
   sont du meme monde. Ils ne le sont pas.
   ══════════════════════════════════════════════════════════════════ */

/* 泥 · LA FLAQUE. Le hakama s'arrete a mi-cuisse : dessous, il n'y a
   plus de jambes, il y a de la boue. On la peint APRES les jambes et
   AVANT le torse, donc elle les mange sans toucher au buste. */
function armeKusarigama(S,e,ang,chaine){
  const b=S.mainD;
  /* la faucille : manche court, lame recourbee presque a angle droit */
  const a=ang-.2, co=Math.cos(a), si=Math.sin(a);
  const P=(u,v)=>[b[0]+co*u*e-si*v*e, b[1]+si*u*e+co*v*e];
  /* Le manche etait peint en brun fonce et la lame a l'encre pleine : sur
     un hakama d'encre, l'arme disparaissait entierement. On lui rend le
     vocabulaire du jeu — une masse sombre, et un FIL clair le long du
     tranchant. C'est le fil qui fait lire une lame, pas la masse. */
  forme([P(-5,-2),P(13,-2.2),P(13,2.2),P(-5,2)],.8,"#6b5236");
  cx.globalAlpha=.34;
  for(let i=0;i<3;i++)ligne([P(-3+i*5,-1.6),P(-2.4+i*5,1.6)],1,.4,PAPIER);
  cx.globalAlpha=1;
  const L=[],M=[];
  for(let i=0;i<=6;i++){const u=i/6, x=13+u*4, c=-u*u*17;
    L.push(P(x+u*13,c-1.2)); M.push(P(x+u*10,c+3.4-u*2.2))}
  forme(L.concat(M.reverse()),.7);
  cx.globalAlpha=.88;                     /* le tranchant */
  ligne(L,1.5,.5,PAPIER);
  cx.globalAlpha=.5;                      /* et le reflet sur le plat */
  ligne(M.slice(1,5),1.1,.5,PAPIER);
  cx.globalAlpha=1;
  if(!chaine)return;
  /* la chaine et son poids, qui pendent et oscillent */
  const [hx,hy]=P(-4,0);
  const pts=[];
  for(let i=0;i<=7;i++){const t=i/7;
    pts.push([hx-t*30*e+Math.sin(tick*.09+t*3)*4*e*t, hy+t*t*34*e])}
  for(let i=0;i<pts.length-1;i++){
    cx.globalAlpha=.92;
    tache(pts[i][0],pts[i][1],2*e,.6);
    cx.globalAlpha=.30;                   /* un point clair par maillon */
    tache(pts[i][0]-.5*e,pts[i][1]-.5*e,.7*e,.4,PAPIER);
    cx.globalAlpha=1}
  const [ex,ey]=pts[7];
  forme([[ex-4*e,ey-4*e],[ex+4*e,ey-4*e],[ex+4*e,ey+4*e],[ex-4*e,ey+4*e]],.8);
  cx.globalAlpha=.28;                     /* l'arete eclairee du poids */
  ligne([[ex-3*e,ey-2.6*e],[ex+2.6*e,ey-3*e]],1.6,.4,PAPIER);
  cx.globalAlpha=1
}

/* ══════════════════════════════════════════════════════════════════
   LE BAS DES DEUX QUI NE MARCHENT PAS
   Trois des cinq gardiens sont des soldats : ils ont des jambes, un
   hakama et des sandales, et c'est juste. Les deux autres non — l'un
   sort d'une riziere noyee, l'autre d'une tourmente. Leur donner les
   memes jambes que le fantassin du bord de route, c'etait dire qu'ils
   sont du meme monde. Ils ne le sont pas.
   ══════════════════════════════════════════════════════════════════ */

/* 泥 · LA FLAQUE. Le hakama s'arrete a mi-cuisse : dessous, il n'y a
   plus de jambes, il y a de la boue. On la peint APRES les jambes et
   AVANT le torse, donc elle les mange sans toucher au buste. */

function basBoue(S,e){
  const sol=0, surf=-30*e;                 /* les pieds sont a zero */
  const L=[],M=[];
  for(let k=0;k<=12;k++){
    const u=k/12, a=-3.14159+u*3.14159;
    const on=Math.sin(tick*.05+k*.9)*1.4*e;
    L.push([Math.cos(a)*34*e, sol-2*e+Math.sin(a)*7*e+on*.4]);
    M.push([Math.cos(a)*34*e, sol+2*e-Math.sin(a)*5.2*e])}
  forme(L.concat(M.reverse()),1.4);
  const A=[],B=[];
  for(let k=0;k<=9;k++){
    const u=k/9, x=-19*e+u*38*e;
    const on=Math.sin(tick*.07+u*5.6)*2.2*e;
    A.push([x, surf+on]);
    B.push([x*1.5, sol+2*e])}
  forme(A.concat(B.reverse()),1.5);
  /* 水面 · LE MENISQUE. Le trait le plus important des trois : une masse
     d'encre sans arete claire se lit comme un rocher. La ligne vive ou la
     boue rencontre l'air est ce qui la rend liquide — et elle doit suivre
     exactement l'ondulation de la surface, pas une droite. */
  cx.globalAlpha=.92;
  ligne(A,1.8,.5,PAPIER);
  cx.globalAlpha=.34;
  ligne(A.map(p=>[p[0],p[1]+2.4*e]),3.4,.7,PAPIER);
  cx.globalAlpha=.60;                      /* la meme arete sur la nappe */
  ligne(L.slice(2,10),1.5,.6,PAPIER);
  cx.globalAlpha=1;
  /* Il y avait ici un fuseau clair le long du flanc et quatre reflets
     couches sur la nappe. Sur le papier ils ne se lisaient pas comme de
     la lumiere mais comme des rayures posees dessus : de la boue n'a pas
     de reflets francs, elle est mate. Le menisque et l'arete du bord
     suffisent a dire « liquide », et ils le disent mieux tout seuls. */
  /* les rides : un cerne sombre double d'un fil clair. Une ride d'une
     seule couleur disparait des qu'elle croise la nappe. */
  for(let k=0;k<3;k++){
    const u=((tick*.9+k*40)%120)/120;
    const r=(10+u*30)*e;
    cx.globalAlpha=.30*(1-u);
    cx.strokeStyle=ENCRE;cx.lineWidth=1.2;
    cx.beginPath();cx.ellipse(0,sol-1*e,r,r*.22,0,0,6.283);cx.stroke();
    cx.globalAlpha=.44*(1-u);
    cx.strokeStyle=PAPIER;cx.lineWidth=1;
    cx.beginPath();cx.ellipse(0,sol-1.9*e,r*.94,r*.20,0,0,6.283);cx.stroke()}
  cx.globalAlpha=1;
  /* les bulles. Chacune porte son point de lumiere : une bulle noire sur
     de la boue noire n'existe pas — meme probleme que le faucon. */
  for(let k=0;k<5;k++){
    const u=((tick*1.4+k*29)%70)/70;
    const bx=-16*e+((k*17)%31)*1.5*e, by=surf+4*e-u*7*e;
    if(u<.78){
      cx.globalAlpha=.95;tache(bx,by,(1+u*2.8)*e,.7,ENCRE);
      cx.globalAlpha=.80;tache(bx-(.4+u)*e,by-(.5+u)*e,(.4+u*.8)*e,.4,PAPIER);
      cx.globalAlpha=1}
    else{const v=(u-.78)/.22;
      cx.globalAlpha=.55*(1-v);
      cx.strokeStyle=PAPIER;cx.lineWidth=1.4;
      cx.beginPath();cx.arc(bx,by,(3.6+v*22)*e,0,6.283);cx.stroke();
      cx.globalAlpha=1}}
  /* ce qui goutte de lui, et l'eclaboussure claire au contact */
  for(let k=0;k<3;k++){
    const u=((tick*2.2+k*23)%40)/40;
    const gx=-10*e+k*11*e;
    cx.globalAlpha=.78;
    forme([[gx-.9*e,surf-26*e+u*24*e],[gx+.9*e,surf-26*e+u*24*e],
           [gx,surf-22*e+u*24*e]],.5);
    if(u>.90){cx.globalAlpha=.55*(1-(u-.90)/.10);
      ligne([[gx-3.4*e,surf+1*e],[gx,surf-2.4*e],[gx+3.4*e,surf+1*e]],1.2,.7,PAPIER)}
    cx.globalAlpha=1}
}

/* ══════════════════════════════════════════════════════════════════
   吹雪 · LA TOURMENTE, REFONTE
   Premiere version : sept gros arcs concentriques qui tournaient tous
   autour du meme centre, a la meme vitesse, dans le meme blanc. Ca ne
   faisait pas une tourmente, ca faisait des cerceaux.
   Une tourmente, c'est beaucoup de PETITES choses qui ne sont jamais
   alignees : chaque strie a son orbite, sa vitesse, son inclinaison, sa
   longueur et sa teinte. Aucune ne partage sa ligne avec une autre, et
   c'est ce desordre regle qui fait le mouvement.
   ══════════════════════════════════════════════════════════════════ */
/* un hasard fixe, tire de l'indice : la tourmente doit etre la meme d'une
   image a l'autre, sinon elle scintille au lieu de tourner */
const trH=(k,s)=>{const v=Math.sin(k*12.9898+s*78.233)*43758.5453;return v-Math.floor(v)};
/* du blanc franc au gris moyen. Sans cet etagement tout se lit sur un seul
   plan ; avec, l'oeil separe ce qui passe devant de ce qui passe derriere. */
const NEIGE=["#ffffff","#f6f2e6","#ddd6c4","#bdb6a4","#948d7e"];

/* Chaque strie est un ARC, pas un tiret. Dans un tourbillon la neige suit
   une trajectoire circulaire : un segment droit dit « rayure », une portion
   de cercle dit « ca tourne ». On les trace donc a l'ellipse, d'un trait
   plein et rond du bout, chacune sur son propre cercle.
   Ce qui empeche le retour aux cerceaux de la premiere version, c'est que
   rien n'est partage : rayon, hauteur, aplatissement, angle de depart,
   etendue, vitesse, epaisseur et teinte sortent tous d'un tirage different.
   Deux arcs ne sont jamais sur le meme cercle.
   devant : sin(angle milieu) > 0 · derriere : < 0 — le meme generateur
   sert les deux couches, donc elles appartiennent au meme tourbillon. */

/* Chaque strie est un ARC, pas un tiret. Dans un tourbillon la neige suit
   une trajectoire circulaire : un segment droit dit « rayure », une portion
   de cercle dit « ca tourne ». On les trace donc a l'ellipse, d'un trait
   plein et rond du bout, chacune sur son propre cercle.
   Ce qui empeche le retour aux cerceaux de la premiere version, c'est que
   rien n'est partage : rayon, hauteur, aplatissement, angle de depart,
   etendue, vitesse, epaisseur et teinte sortent tous d'un tirage different.
   Deux arcs ne sont jamais sur le meme cercle.
   devant : sin(angle milieu) > 0 · derriere : < 0 — le meme generateur
   sert les deux couches, donc elles appartiennent au meme tourbillon. */
function tourmenteStries(S,e,nb,graine,devant,hMax,rBas,rHaut){
  cx.lineCap="round";
  for(let k=0;k<nb;k++){
    const u=trH(k,graine);                      /* ou elle est dans la colonne */
    const yy=-u*hMax*e;
    const r=(rBas-(rBas-rHaut)*u)*e*(.66+trH(k,graine+7)*.52);
    const ap=.14+trH(k,graine+8)*.22;           /* son propre aplatissement */
    const vit=.030+trH(k,graine+1)*.085;        /* sa propre vitesse */
    const sp=.22+trH(k,graine+4)*.85;           /* ce qu'elle couvre d'arc */
    const a=trH(k,graine+2)*6.283+tick*vit;
    const mi=a+sp*.5, pf=Math.sin(mi);
    if((pf>0)!==devant)continue;
    const ep=(.7+trH(k,graine+5)*2.4)*e;
    const t=NEIGE[Math.min(4,(trH(k,graine+6)*5)|0)];
    cx.globalAlpha=(devant?.36:.55)*(.32+Math.abs(pf)*.68);
    cx.strokeStyle=t;cx.lineWidth=ep;
    cx.beginPath();
    cx.ellipse(Math.sin(a*.6)*2*e, yy, r, r*ap,
               (trH(k,graine+9)-.5)*.5, a, a+sp);
    cx.stroke();
    cx.globalAlpha=1}
  cx.lineCap="butt";
}
/* les eclats sombres : sans eux tout est clair et rien ne se detache. Ils
   sont peu nombreux — c'est leur rarete qui leur donne du poids. */
function tourmenteEclats(S,e,nb,graine,devant,hMax,rBas){
  for(let k=0;k<nb;k++){
    const u=trH(k,graine), yy=-u*hMax*e;
    const a=trH(k,graine+1)*6.283+tick*(.045+trH(k,graine+2)*.05);
    const pf=Math.sin(a);
    if((pf>0)!==devant)continue;
    const x=Math.cos(a)*(rBas-rBas*.5*u)*e;
    const s=(1.6+trH(k,graine+3)*2.4)*e, ro=a*1.6;
    const P=(p,q)=>[x+Math.cos(ro)*p*s-Math.sin(ro)*q*s,
                    yy+Math.sin(ro)*p*s+Math.cos(ro)*q*s];
    cx.globalAlpha=(devant?.72:.5)*(.4+Math.abs(pf)*.6);
    forme([P(-1,-.7),P(1.2,-1),P(.9,.8),P(-.9,.6)],.8,ENCRE);
    cx.globalAlpha=1}
}
/* 氷鎧 · L'ARMURE DE GLACE.
   Il n'etait gele qu'au-dessus du cou : sous le masque de givre, un buste
   d'encre ordinaire. Or ce qui le tient debout, c'est la glace — elle
   doit se voir sur le corps, sinon le troisieme palier, ou elle tombe, ne
   retire rien.
   Des plaques anguleuses, jamais paralleles, avec un liseré clair sur
   l'arete du haut et une ombre bleue dessous : c'est ce couple qui fait
   lire « epais » plutot que « peint ». */
const GL_CLAIR="#eef5f8", GL_MOY="#cadbe4", GL_OMBRE="#93aebd", GL_FENTE="#5b7482";
function armureGlace(S,e){
  const p=S.poitrine, ep=S.artD, eg=S.artG, o=S.obi;
  /* le plastron : quatre plaques qui se chevauchent, d'inclinaisons
     toutes differentes pour qu'aucune arete n'en prolonge une autre */
  const PL=[[ -3,-12, 15,10, -.22],[ 7,-4, 12,13, .31],
            [ -8, 2, 13,11, .12],[  4, 9, 11, 9,-.28]];
  PL.forEach(([dx,dy,w,h,ro],k)=>{
    const cxp=p[0]+dx*e, cyp=p[1]+dy*e;
    const R=(u,v)=>[cxp+Math.cos(ro)*u*e-Math.sin(ro)*v*e,
                    cyp+Math.sin(ro)*u*e+Math.cos(ro)*v*e];
    const Q=[R(-w*.5,-h*.5),R(w*.42,-h*.6),R(w*.5,h*.4),R(-w*.3,h*.5)];
    cx.globalAlpha=.80;forme(Q,.7,k%2?GL_MOY:GL_CLAIR);
    cx.globalAlpha=.55;ligne([Q[0],Q[1]],1.5,.4,GL_CLAIR);
    cx.globalAlpha=.42;ligne([Q[2],Q[3]],1.8,.4,GL_OMBRE);
    cx.globalAlpha=.30;ligne([R(-w*.2,-h*.4),R(w*.1,h*.35)],1,.5,GL_FENTE);
    cx.globalAlpha=1});
  /* les epaulieres : deux blocs qui debordent, cote exterieur */
  [[ep,1],[eg,-1]].forEach(([b,s])=>{
    cx.globalAlpha=.78;
    forme([[b[0]-7*e*s,b[1]-6*e],[b[0]+6*e*s,b[1]-8*e],
           [b[0]+9*e*s,b[1]+3*e],[b[0]-5*e*s,b[1]+5*e]],.9,GL_MOY);
    cx.globalAlpha=.55;
    ligne([[b[0]-6*e*s,b[1]-6*e],[b[0]+6*e*s,b[1]-7.4*e]],1.6,.4,GL_CLAIR);
    cx.globalAlpha=1;
    /* et les aiguilles qui pendent dessous */
    for(let k=0;k<3;k++){
      const px=b[0]+(-3+k*4)*e*s, L=(4+((k*5)%3)*3.4)*e;
      cx.globalAlpha=.66;
      forme([[px-1.1*e,b[1]+3*e],[px+1.1*e,b[1]+3.2*e],[px,b[1]+3*e+L]],.5,GL_CLAIR);
      cx.globalAlpha=1}});
  /* le givre a la ceinture, et ce qui a coule dessus en gelant */
  cx.globalAlpha=.62;
  forme([[o[0]-13*e,o[1]-2*e],[o[0]+12*e,o[1]-3*e],
         [o[0]+11*e,o[1]+4*e],[o[0]-12*e,o[1]+5*e]],1.1,GL_MOY);
  cx.globalAlpha=1;
  for(let k=0;k<5;k++){
    const px=o[0]+(-10+k*5)*e, L=(5+((k*7)%4)*4)*e;
    cx.globalAlpha=.70;
    forme([[px-1.3*e,o[1]+3*e],[px+1.3*e,o[1]+3.2*e],[px,o[1]+3*e+L]],.5,GL_CLAIR);
    cx.globalAlpha=1}
  /* deux eclats pris a meme la plaque, qui accrochent la lumiere */
  cx.globalAlpha=.85;
  tache(p[0]+2*e,p[1]-7*e,1.5*e,.4,"#ffffff");
  tache(p[0]-6*e,p[1]+4*e,1*e,.4,"#ffffff");
  cx.globalAlpha=1;
}
/* 継ぎ目 · LA JOINTURE.
   Le buste s'arretait net sur le vide : un bord franc, et l'oeil lit un
   homme coupe en deux plutot qu'un homme qui se defait. On ne gomme pas
   le corps — on le NOIE, de bas en haut, et l'on repasse quelques traits
   serres par-dessus pour que la disparition ait une matiere. */
function fonduTourmente(S,e){
  /* Il y avait ici un degrade peint a la couleur du PAPIER pour noyer le
     bas du buste. Sur le papier de la route il passait inapercu ; au col,
     ou le decor est peint par-dessus le papier, il ressortait comme un
     grand rectangle jaune devant lui. Une couleur de fond ne sert jamais
     a effacer quelque chose qui n'est pas pose dessus.
     On ne noie donc plus rien : on serre les traits. Vingt-six stries de
     plus, courtes et rapprochees, font la meme jointure sans rien peindre
     par-dessus le decor. */
  tourmenteStries(S,e,30,19,true,44,30,16);
  tourmenteStries(S,e,18,37,false,40,26,14);
}
function tourmenteFond(S,e){
  tourmenteStries(S,e,58,1,false,112,42,13);
  tourmenteEclats(S,e,9,31,false,96,34);
}
function tourmenteAvant(S,e){
  armureGlace(S,e);
  fonduTourmente(S,e);
  tourmenteStries(S,e,40,1,true,112,42,13);
  tourmenteEclats(S,e,9,31,true,96,34);
}
function basTourmente(S,e){
  const sol=0;
  /* La ou les jambes ne sont plus : le bas du corps se defait en neige.
     On part de la ceinture et l'on descend — plus on descend, plus les
     stries sont couchees et serrees, jusqu'a ne plus etre qu'un lit de
     poudre au ras du sol. */
  cx.globalAlpha=.34;                          /* le voile qui ferme le buste */
  const V=[],Vb=[];
  for(let k=0;k<=9;k++){
    const u=k/9, x=-15*e+u*30*e;
    V.push([x*1.0, -46*e+Math.sin(u*4.2+tick*.07)*2.4*e]);
    Vb.push([x*2.6, sol-1*e])}
  forme(V.concat(Vb.reverse()),1.5,NEIGE[2]);
  cx.globalAlpha=1;
  tourmenteStries(S,e,46,7,false,50,40,15);
  tourmenteStries(S,e,34,7,true,50,40,15);
  /* la poudre soulevee au ras du sol, en deux nappes decalees */
  [[.26,NEIGE[1],5],[.16,NEIGE[3],9]].forEach(([al,t,amp],n)=>{
    cx.globalAlpha=al;
    const L=[],M=[];
    for(let k=0;k<=12;k++){
      const u=k/12, x=-46*e+u*92*e;
      L.push([x, sol-2*e-n*3*e-Math.abs(Math.sin(u*3.4+tick*.05+n))*amp*e]);
      M.push([x, sol+3*e])}
    forme(L.concat(M.reverse()),1.7,t);
    cx.globalAlpha=1});
  /* au ras du sol la neige ne monte plus : elle balaie. Des arcs tres
     plats, tres larges — la meme courbe que le reste, vue de si pres
     qu'elle en parait droite. */
  cx.lineCap="round";
  for(let k=0;k<13;k++){
    const u=trH(k,53), vit=.05+trH(k,54)*.09;
    const a=trH(k,55)*6.283+tick*vit;
    const gy=sol-2*e-u*22*e;
    const r=(26+trH(k,56)*24)*e;
    const sp=.30+trH(k,57)*.55;
    cx.globalAlpha=.46*(.4+Math.abs(Math.sin(a+sp*.5))*.6);
    cx.strokeStyle=NEIGE[Math.min(4,(trH(k,58)*5)|0)];
    cx.lineWidth=(.9+trH(k,59)*2)*e;
    cx.beginPath();
    cx.ellipse(0,gy,r,r*(.05+trH(k,60)*.07),0,a,a+sp);
    cx.stroke();cx.globalAlpha=1}
  cx.lineCap="butt";
}

/* ══════ 吹雪主 · le Maitre du blizzard ══════ */
function teteRiz(S,e){
  const[x,y]=S.tete;
  /* 泥主 · LE MAITRE DE LA BOUE.
     Il n'avait qu'une masse ovale, deux fentes et trois trainees : une
     couronne de riz posee sur rien. Il lui manquait un visage — et c'est
     le seul des cinq gardiens qui ait ete un homme d'ici, donc c'est
     justement lui qu'il faut pouvoir regarder. */
  /* le crane, mange par en dessous : la machoire pend */
  forme([[x-6.8*e,y+3.4*e],[x-7.2*e,y-6.2*e],[x-1*e,y-10.2*e],
         [x+6.2*e,y-8.2*e],[x+9*e,y-1*e],[x+7.4*e,y+4*e],
         [x+4*e,y+7.8*e],[x-1.6*e,y+7*e]],1.0);
  /* ce qui reste de son kasa : le bord a creve, il pend dans le dos */
  cx.globalAlpha=.80;
  forme([[x-5*e,y-7*e],[x-15*e,y-1.4*e],[x-19*e,y+5*e],
         [x-11*e,y+3.6*e],[x-4.6*e,y-2*e]],1.3);
  cx.globalAlpha=.30;
  for(let k=0;k<4;k++)
    ligne([[x-6*e-k*2.2*e,y-5*e+k*1.6*e],[x-14*e-k*1.2*e,y+1*e+k*1.2*e]],.9,.5,PAPIER);
  cx.globalAlpha=1;
  /* l'arcade : c'est elle qui creuse l'orbite, et l'orbite qui fait le visage */
  forme([[x+.4*e,y-6.4*e],[x+8.6*e,y-4.8*e],[x+8.2*e,y-3.4*e],
         [x+.6*e,y-5*e]],.7);
  /* le nez, court et ecrase */
  forme([[x+5.4*e,y-4.2*e],[x+9.8*e,y-2.4*e],[x+7.6*e,y-.6*e],
         [x+5.6*e,y-1.6*e]],.55);
  /* les yeux : deux fentes claires, tres ecartees, chacune avec son point
     noir. Deux fentes vides regardaient dans le vague ; avec la pupille
     il te regarde, toi. */
  forme([[x+.8*e,y-4.8*e],[x+3.8*e,y-4.3*e],[x+3.4*e,y-2.9*e],
         [x+1.1*e,y-3.4*e]],.4,PAPIER);
  forme([[x+5.4*e,y-4.5*e],[x+8.6*e,y-3.8*e],[x+8.2*e,y-2.4*e],
         [x+5.8*e,y-3.1*e]],.4,PAPIER);
  cx.globalAlpha=.9;
  tache(x+2.6*e,y-3.8*e,.62*e,.35,ENCRE);
  tache(x+7.3*e,y-3.3*e,.62*e,.35,ENCRE);
  cx.globalAlpha=1;
  /* la bouche entrouverte, et le peu de dents qui tient encore */
  cx.globalAlpha=.88;
  forme([[x+1.8*e,y+1.4*e],[x+7.8*e,y+2.2*e],[x+6.6*e,y+4.8*e],
         [x+2*e,y+3.8*e]],.6,PAPIER);
  cx.globalAlpha=1;
  for(let k=0;k<3;k++)
    ligne([[x+2.8*e+k*1.7*e,y+1.8*e],[x+2.6*e+k*1.7*e,y+3.6*e]],.7,.4);
  /* la couronne de riz, plantee a meme le crane — elle pousse dessus */
  for(let k=0;k<8;k++){
    const px=x-5.4*e+k*1.8*e, h=(9+((k*5)%4)*4.4)*e;
    const sw=Math.sin(tick*.06+k)*1.7*e;
    ligne([[px,y-8*e],[px+sw,y-8*e-h]],1.1,.5);
    forme([[px+sw-1.4*e,y-8*e-h],[px+sw+.6*e,y-8*e-h-3.2*e],
           [px+sw+1.2*e,y-8*e-h+.6*e]],.5)}
  /* la vase seche sur la joue, et ce qui goutte encore du menton */
  cx.globalAlpha=.28;
  for(let k=0;k<3;k++)
    ligne([[x+1.4*e+k*2.4*e,y-1.4*e],[x+2.6*e+k*2.4*e,y+3.4*e]],1.5,.6,PAPIER);
  cx.globalAlpha=.55;
  for(let k=0;k<2;k++){
    const gp=(tick*1.6+k*31)%46;
    ligne([[x+2.4*e+k*3*e,y+7*e],[x+2.4*e+k*3*e,y+7*e+gp*.22*e]],1.1,.4)}
  cx.globalAlpha=1;
  /* une sangsue, accrochee a la tempe. Un seul detail de ce genre suffit :
     deux en feraient un monstre, et c'est un noye qu'on veut. */
  const sw2=Math.sin(tick*.10)*1.2*e;
  forme([[x-2.6*e,y-7.6*e],[x-.6*e,y-8.6*e],[x+.4*e+sw2,y-11.6*e],
         [x-1.2*e+sw2,y-12*e],[x-3.2*e,y-8.8*e]],.8)
}
function teteGivre(S,e){
  const[x,y]=S.tete;
  /* 吹雪主 · LE MAITRE DU BLIZZARD.
     Il n'avait qu'un bloc et deux yeux. Or tout son interet est qu'il y a
     un homme sous la glace — on l'apprend au troisieme palier, quand elle
     tombe. Si on ne devine rien avant, la revelation ne revele rien.
     On peint donc le visage d'abord, et la glace par-dessus. */
  /* le visage, dessous : arcade, nez, bouche ouverte sur un cri arrete */
  forme([[x-5.4*e,y+3.6*e],[x-6*e,y-5.4*e],[x-1*e,y-9.4*e],
         [x+5.6*e,y-7.6*e],[x+8*e,y-1*e],[x+6*e,y+4.4*e]],.9);
  forme([[x+.6*e,y-6*e],[x+7.6*e,y-4.6*e],[x+7.2*e,y-3.2*e],[x+.8*e,y-4.6*e]],.6);
  forme([[x+5*e,y-4*e],[x+9.2*e,y-2*e],[x+7*e,y-.2*e],[x+5.2*e,y-1.2*e]],.5);
  cx.globalAlpha=.85;
  forme([[x+2*e,y+1*e],[x+7.4*e,y+1.8*e],[x+6*e,y+5.2*e],[x+2.2*e,y+4*e]],.6,PAPIER);
  cx.globalAlpha=1;
  /* la glace par-dessus : une coque claire qui laisse voir a travers */
  cx.globalAlpha=.42;
  forme([[x-8.4*e,y+4.6*e],[x-9.4*e,y-7.4*e],[x-2*e,y-13.4*e],
         [x+6.4*e,y-11.4*e],[x+10.4*e,y-2*e],[x+7.4*e,y+5.4*e]],1.2,PAPIER);
  cx.globalAlpha=.34;
  for(let k=0;k<4;k++)                       /* les fractures dans la coque */
    ligne([[x-7*e+k*4.4*e,y-12*e+k*1.4*e],[x-3*e+k*3.6*e,y+4*e-k*.8*e]],.9,.7);
  cx.globalAlpha=1;
  /* les pointes de givre, en couronne irreguliere */
  for(let k=0;k<7;k++){
    const px=x-8.4*e+k*2.9*e, h=(6+((k*7)%5)*5.2)*e;
    forme([[px-1.5*e,y-10.4*e],[px,y-10.4*e-h],[px+1.7*e,y-9.2*e]],.5)}
  /* la barbe de glacons : cinq aiguilles sous la machoire */
  for(let k=0;k<5;k++){
    const px=x+.6*e+k*1.9*e, L=(5+((k*3)%3)*4.4)*e;
    cx.globalAlpha=.66;
    forme([[px-1*e,y+4.4*e],[px+1.2*e,y+4.6*e],[px+.2*e,y+4.6*e+L]],.5,PAPIER);
    cx.globalAlpha=1}
  /* les yeux : les seuls noirs francs de toute sa silhouette. On ne leur
     met pas de pupille — un oeil entierement noir ne regarde personne, et
     c'est exactement ce qu'on veut de lui. */
  forme([[x+1*e,y-6.2*e],[x+4.6*e,y-5.6*e],[x+4.2*e,y-3.6*e],
         [x+1.4*e,y-4.3*e]],.4,ENCRE);
  forme([[x+6*e,y-5.4*e],[x+9.2*e,y-4.5*e],[x+8.8*e,y-2.7*e],
         [x+6.4*e,y-3.5*e]],.4,ENCRE);
  /* son souffle. Il respire encore : c'est la seule chose qui le separe
     d'un bloc de glace, et ca se voit de loin. */
  const so=(tick*.9)%52;
  cx.globalAlpha=Math.max(0,.30-so*.006);
  for(let k=0;k<3;k++)
    tache(x+11*e+so*.42*e+k*3.4*e, y+1*e+Math.sin(so*.11+k)*2*e,
          (2.4+k*1.5+so*.05)*e, 1.1, PAPIER);
  cx.globalAlpha=1
}
function armeSouffle(S,e,ang){
  /* pas d arme : les bras finissent en trainees de neige */
  const b=S.mainD, g=S.mainG;
  [[b,0],[g,1.1]].forEach(([m,ph])=>{
    for(let k=0;k<4;k++){
      const a=ang-.7+k*.36+Math.sin(tick*.1+ph+k)*.12;
      const L=(16+k*9)*e;
      cx.globalAlpha=.42-k*.07;
      ligne([[m[0],m[1]],
             [m[0]+Math.cos(a)*L, m[1]+Math.sin(a)*L]],2.4*e-k*.4,.8);
      cx.globalAlpha=1}})
}
function fragmentsGlace(S,e){
  /* les eclats d armure pris dans la glace du torse */
  const p=S.poitrine;
  for(let k=0;k<5;k++){
    const a=tick*.03+k*1.26;
    const R=(16+((k*5)%3)*7)*e;
    const fx=p[0]+Math.cos(a)*R*1.3, fy=p[1]+Math.sin(a)*R*.7;
    cx.globalAlpha=.9;
    forme([[fx-3*e,fy-2.4*e],[fx+3.4*e,fy-3*e],[fx+2.6*e,fy+2.6*e],[fx-2.8*e,fy+2*e]],.8,ENCRE);
    cx.globalAlpha=1}
}

function balluchon(S,e,ang){           /* baluchon au bout d'un baton */
  const c=Math.cos(ang-1.85),s2=Math.sin(ang-1.85);
  const R=u=>[S.mainD[0]+u*c,S.mainD[1]+u*s2];
  ligne([R(-8*e),R(30*e)],2.1*e,.6);
  const b=R(27*e);
  tache(b[0],b[1]-4*e,7.5*e,1.3);
  ligne([[b[0]-5*e,b[1]-10*e],[b[0]+1*e,b[1]-13*e],[b[0]+6*e,b[1]-9*e]],1.5*e,.9)
}
function baton(S,e,ang){
  const c=Math.cos(ang+1.2),s2=Math.sin(ang+1.2);
  const R=(u)=>[S.mainD[0]+u*c,S.mainD[1]+u*s2];
  ligne([R(-16*e),R(38*e)],2.2*e,.6)
}
function marteau(S,e,ang){
  const c=Math.cos(ang),s2=Math.sin(ang),R=(u,v)=>
    [S.mainD[0]+u*c-v*s2,S.mainD[1]+u*s2+v*c];
  ligne([R(0,0),R(20*e,0)],2.4*e,.6);
  forme([R(18*e,-5.5*e),R(29*e,-5.5*e),R(29*e,5.5*e),R(18*e,5.5*e)],.7)
}
function balaiA(S,e,ang){
  const c=Math.cos(ang),s2=Math.sin(ang),R=(u,v)=>
    [S.mainD[0]+u*c-v*s2,S.mainD[1]+u*s2+v*c];
  ligne([R(-8*e,0),R(26*e,0)],1.7*e,.6);
  for(let i=0;i<5;i++)ligne([R(26*e,0),R(35*e,(i-2)*2.6*e)],1.2*e,1.1)
}
function couperet(S,e,ang){
  const c=Math.cos(ang),s=Math.sin(ang);
  const R=(u,v)=>[S.mainD[0]+u*c-v*s,S.mainD[1]+u*s+v*c];
  ligne([R(0,0),R(9*e,0)],2.6*e,.6);
  forme([R(9*e,-6*e),R(26*e,-9*e),R(31*e,-1*e),R(24*e,6*e),R(9*e,5*e)],.9)
}

