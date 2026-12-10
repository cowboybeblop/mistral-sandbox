/* ---------- entree dans une zone ---------- */
/* Course, dezoom sur toute l'etendue du champ, montee de camera,
   puis une carte du Japon feodal qui se devoile comme un feu qui prend. */

const ZA={course:0,dezoom:34,montee:104,carte:146,texte:186,sortie:302,fin:324};
const ZONE={f:0,monde:2};

const ZTITRE={
 2:{kan:"関ヶ原の戦い",nom:"Bataille de Sekigahara",date:"le 21 octobre 1600",
    lieu:[302,150],
    recit:["Deux cent mille hommes se font face dans une vallée du Mino,",
           "noyée de brume, à l'aube du 21 octobre 1600.",
           "",
           "En six heures tout est joué. L'armée de l'Est l'emporte,",
           "Tokugawa Ieyasu devient maître du Japon,",
           "et les guerres du pays en armes s'achèvent.",
           "",
           "Avec elles disparaît l'emploi de dizaines de milliers",
           "de guerriers. Ils n'ont plus de seigneur, plus de solde,",
           "plus rien que leur lame."],
    fin:["C'est ainsi que notre héros partit en quête",
         "de gloire et de richesse.",
         "Il est arrivé ici pour y trouver sa destinée…"]}
};

/* --- carte du Japon feodal, silhouettes stylisees --- */
const HONSHU=[[430,62],[447,74],[452,91],[438,104],[420,113],[404,125],[392,141],
 [376,149],[356,153],[338,147],[322,153],[306,165],[288,171],[270,167],[252,173],
 [236,187],[220,193],[206,199],[196,209],[186,213],[182,205],[196,191],[212,183],
 [228,173],[244,161],[262,153],[280,147],[296,139],[310,127],[326,119],[344,121],
 [360,131],[374,129],[386,117],[396,101],[410,85],[422,68]];
const HOKKAIDO=[[450,28],[476,32],[488,49],[479,64],[457,67],[442,56],[440,39]];
const SHIKOKU=[[249,205],[276,203],[287,212],[272,221],[251,218]];
const KYUSHU=[[185,221],[204,219],[215,232],[210,251],[193,259],[179,248],[175,231]];
const SADO=[[398,96],[410,99],[404,107],[394,103]];

function ileEncre(pts,op){
  cx.globalAlpha=op;
  cx.beginPath();
  pts.forEach((p,i)=>{const q=[p[0]+jx(1.1),p[1]+jx(1.1)];
    i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1])});
  cx.closePath();cx.fillStyle=ENCRE_J;cx.fill();cx.globalAlpha=1
}
function rose(x,y,r){                  /* rose des vents */
  cx.globalAlpha=.5;
  for(let i=0;i<4;i++){const a=i*Math.PI/2;
    forme([[x+Math.cos(a)*r,y+Math.sin(a)*r],
           [x+Math.cos(a+2.2)*r*.22,y+Math.sin(a+2.2)*r*.22],
           [x+Math.cos(a-2.2)*r*.22,y+Math.sin(a-2.2)*r*.22]],.7,ENCRE_J)}
  cx.globalAlpha=.35;
  for(let i=0;i<=22;i++){const a=i/22*Math.PI*2;
    tache(x+Math.cos(a)*r*1.25,y+Math.sin(a)*r*1.25,.9,.5,ENCRE_J)}
  cx.globalAlpha=1
}
function carteJapon(){
  cx.globalAlpha=.10;
  for(let i=0;i<11;i++)                /* lignes de mer */
    ligne([[40,60+i*22],[640,54+i*22]],1,2.4,ENCRE_J);
  cx.globalAlpha=1;
  ileEncre(HOKKAIDO,.86);ileEncre(HONSHU,.92);
  ileEncre(SHIKOKU,.86);ileEncre(KYUSHU,.86);ileEncre(SADO,.7);
  rose(566,222,17);
  cx.globalAlpha=.42;
  ligne([[60,250],[150,246]],1,1.6,ENCRE_J);
  cx.globalAlpha=1
}
function marqueBataille(x,y,p){
  const b=.6+.4*Math.sin(tick*.18);
  cx.globalAlpha=Math.min(1,p*2)*b;
  tache(x,y,4.6,.8,"#a8413a");
  cx.globalAlpha=Math.min(1,p*2)*.5;
  for(let k=1;k<=2;k++){
    cx.beginPath();
    for(let i=0;i<=22;i++){const a=i/22*Math.PI*2, r=7+k*7+Math.sin(tick*.12+k)*1.6;
      const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;i?cx.lineTo(px,py):cx.moveTo(px,py)}
    cx.closePath();cx.strokeStyle="#a8413a";cx.lineWidth=1;cx.stroke()}
  cx.globalAlpha=1
}
/* --- le devoilement : un feu qui prend au lieu de bruler --- */
function bordFeu(cx0,cy0,R,ap){
  const pts=[];
  for(let i=0;i<=72;i++){
    const a=i/72*Math.PI*2;
    const n=1+.17*Math.sin(a*3.7+1.2)+.11*Math.sin(a*7.3+2.6)+.07*Math.sin(a*13.1+.4);
    pts.push([cx0+Math.cos(a)*R*n,cy0+Math.sin(a)*R*n*.80])
  }
  return pts
}
function devoiler(p){
  const cx0=328,cy0=168,R=p*p*(3-2*p)*620;
  const B=bordFeu(cx0,cy0,R,p);
  cx.save();
  cx.beginPath();
  B.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));
  cx.closePath();cx.clip();
  cx.fillStyle=PAPIER_J;cx.fillRect(0,0,W,H);
  cx.drawImage(pap,0,0,W,H);
  carteJapon();
  const T=ZTITRE[ZONE.monde];
  if(T)marqueBataille(T.lieu[0],T.lieu[1],p);
  cx.restore();
  if(p<.99){                           /* la braise qui progresse */
    cx.globalAlpha=.85;
    cx.beginPath();
    B.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));
    cx.closePath();cx.strokeStyle="#a8413a";cx.lineWidth=2.6;cx.stroke();
    cx.globalAlpha=1;
    for(let i=0;i<B.length;i+=3){
      const q=B[i];
      cx.globalAlpha=.30+.4*Math.random();
      tache(q[0]+jx(7),q[1]+jx(6),.9+Math.random()*2.2,.9,"#a8413a")}
    cx.globalAlpha=1
  }
}
function texteZone(f){
  const T=ZTITRE[ZONE.monde];if(!T)return;
  cx.textAlign="center";
  const d=f-ZA.texte, tot=ZA.sortie-ZA.texte;
  /* titre en haut, permanent */
  cx.fillStyle=ENCRE_J;cx.globalAlpha=.92;
  cx.font='600 26px "Shippori Mincho",serif';cx.fillText(T.kan,W/2,44);
  cx.font='13px "Shippori Mincho",serif';cx.globalAlpha=.65;
  cx.fillText(T.nom+" · "+T.date,W/2,66);
  cx.globalAlpha=.4;ligne([[W/2-96,76],[W/2+96,76]],1,.7,ENCRE_J);cx.globalAlpha=1;
  /* recit, ligne a ligne */
  const L=T.recit, par=7;
  cx.font='13.5px "Shippori Mincho",serif';
  L.forEach((ln,i)=>{
    const t0=i*par, a=Math.max(0,Math.min(1,(d-t0)/9));
    if(a<=0||!ln)return;
    cx.globalAlpha=a*.86;cx.fillStyle=ENCRE_J;
    cx.fillText(ln,W/2,104+i*19)});
  /* la phrase du heros, apres le recit */
  const t1=L.length*par+14;
  T.fin.forEach((ln,i)=>{
    const a=Math.max(0,Math.min(1,(d-t1-i*8)/10));
    if(a<=0)return;
    cx.globalAlpha=a*.95;cx.fillStyle=i===2?"#a8413a":ENCRE_J;
    cx.font='600 15px "Shippori Mincho",serif';
    cx.fillText(ln,W/2,286+i*21)});
  cx.globalAlpha=1
}
function dessinerZone(){
  if(ZONE.monde===1){dessinerZoneOni();return}
  /* Les rizieres en ont deux : le miroir d'eau au seuil de la terre, le
     montage de la famine au bout du chemin, a la ferme. ZONE.riz dit
     laquelle on joue. */
  if(ZONE.monde===3){ZONE.riz==="ferme"?dessinerZoneRiz():dessinerZoneRizEntree();return}
  if(ZONE.monde===4){dessinerZoneCol();return}
  if(ZONE.monde===5){dessinerZoneFete();return}
  const f=ZONE.f, M=MONDES[ZONE.monde];
  const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  let z=1,dy=0;
  if(f<ZA.dezoom){z=1}
  else if(f<ZA.montee){const u=(f-ZA.dezoom)/(ZA.montee-ZA.dezoom);z=1-.62*ease(u)}
  else if(f<ZA.carte){const u=(f-ZA.montee)/(ZA.carte-ZA.montee);
    z=.38-.05*u;dy=ease(u)*400}
  else {z=.33;dy=400}
  ZM=z;
  cx.fillStyle=PAPIER_J;cx.fillRect(0,0,W,H);cx.drawImage(pap,0,0,W,H);
  if(dy<400){
    cx.save();
    cx.translate(0,dy);
    cx.translate(W/2,226);cx.scale(z,z);cx.translate(-W/2,-226);
    ENCRE=ENCRE_J;INV=0;PAPIER=PAPIER_J;
    decorMonde(M);
    const v=VENT();
    dessinerCamp(false,v);
    guerrier(212,PIED_S,"samourai","course",ROUTE.ph,1,1,v);
    monde().avant?M.avant():0;
    cx.restore()
  }
  ZM=1;
  /* le nom de la bataille, pendant la montee */
  if(f>=ZA.dezoom+34&&f<ZA.carte+8){
    const T=ZTITRE[ZONE.monde];
    const a=Math.min(1,(f-ZA.dezoom-34)/14)*Math.max(0,Math.min(1,(ZA.carte+8-f)/12));
    if(T){cx.textAlign="center";cx.globalAlpha=a*.94;cx.fillStyle=ENCRE_J;
      cx.font='600 34px "Shippori Mincho",serif';cx.fillText(T.kan,W/2,116);
      cx.font='14px "Shippori Mincho",serif';cx.globalAlpha=a*.7;
      cx.fillText(T.nom+" · 1600",W/2,144);
      cx.globalAlpha=a*.5;ligne([[W/2-84,156],[W/2+84,156]],1,.8,ENCRE_J);
      cx.globalAlpha=1}
  }
  /* la carte se devoile */
  if(f>=ZA.carte){
    const p=Math.min(1,(f-ZA.carte)/(ZA.texte-ZA.carte+10));
    devoiler(p);
    if(f>=ZA.texte)texteZone(f)
  }
  /* fondu de sortie */
  if(f>=ZA.sortie){
    cx.globalAlpha=Math.min(1,(f-ZA.sortie)/(ZA.fin-ZA.sortie));
    cx.fillStyle=PAPIER_J;cx.fillRect(0,0,W,H);cx.globalAlpha=1}
  vignette()
}
/* ---------- entree dans le pays des oni ---------- */
/* Il court, s'arrete, regarde autour de lui. Trois ames traversent le ciel.
   Il leve la tete. Elles s'effacent. Tout devient noir. Une lueur se forme
   autour de lui — et il se cogne dans quelque chose d'enorme. */

const ZO={course:0,points:34,droite:56,gauche:78,fantomes:98,leve:120,partis:152,
          points2:164,noir:184,halo:204,bouge:238,oni:258,zone:290,fin:330};

function pointsSuspension(x,y,n,d,taille){
  for(let i=0;i<3;i++){
    const a=Math.max(0,Math.min(1,(d-i*4)/5));
    if(a<=0)continue;
    cx.globalAlpha=a*.85;
    tache(x+(i-1)*taille*1.9,y,taille,.5);
    cx.globalAlpha=1}
}
function grandOni(x,y,e,t){
  guerrier(x,y,"oni","menace",t,-1,e,.4)
}
function dessinerZoneOni(){
  const f=ZONE.f;
  const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  const M=MONDES[ZONE.avant||0];
  const noir=f>=ZO.noir?1:0;              /* pas de fondu : le noir tombe net */

  /* ---------- avant le noir : la route ---------- */
  if(noir<1){
    ENCRE=ENCRE_J;INV=0;PAPIER=PAPIER_J;
    cx.fillStyle=PAPIER_J;cx.fillRect(0,0,W,H);cx.drawImage(pap,0,0,W,H);
    decorMonde(M);
    const v=VENT();
    /* le heros : course, arret, regards */
    let po="course",dir=1,tt=ROUTE.ph;
    if(f>=ZO.points&&f<ZO.droite){const u=(f-ZO.points)/(ZO.droite-ZO.points);
      po=u<.6?"course":"garde";tt=u<.6?ROUTE.ph:tick}
    else if(f>=ZO.droite&&f<ZO.gauche){po="garde";dir=1;tt=tick}
    else if(f>=ZO.gauche&&f<ZO.fantomes){po="garde";dir=-1;tt=tick}
    else if(f>=ZO.fantomes&&f<ZO.leve){po="garde";dir=1;tt=tick}
    else if(f>=ZO.leve){po="dosHaut";dir=1;tt=tick}   /* il se retourne : on voit son dos */
    if(f<ZO.droite)dessinerCamp(false,v);
    ombre(212,PIED_S,27,.20);
    guerrier(212,PIED_S,"samourai",po,tt,dir,1,v);
    /* les trois ames traversent le haut du cadre */
    if(f>=ZO.fantomes&&f<ZO.partis+10){
      const p=(f-ZO.fantomes)/(ZO.partis-ZO.fantomes);
      const sortie=Math.max(0,Math.min(1,(f-ZO.partis)/10));
      cx.globalAlpha=1-sortie;
      for(let i=0;i<3;i++){
        const x=W+90-p*(W+230)-i*54;
        const y=62+i*13+Math.sin(p*6.2+i*1.4)*11;
        if(x>-60&&x<W+60)fantome(x,y,.95-i*.08,tick+i*30)}
      cx.globalAlpha=1}
    /* les points de suspension */
    if(f>=ZO.points&&f<ZO.fantomes)
      pointsSuspension(W/2,44,3,f-ZO.points,3.4);
    if(f>=ZO.points2&&f<ZO.noir+6)
      pointsSuspension(262,PIED_S-116,3,f-ZO.points2,3);
    if(!PL.nu)M.avant();
    poussiere(true)
  }
  /* ---------- le noir ---------- */
  if(noir>0){
    cx.globalAlpha=noir;
    cx.fillStyle="#0d0b09";cx.fillRect(0,0,W,H);
    cx.globalAlpha=1
  }
  /* ---------- la lueur, puis la rencontre ---------- */
  if(f>=ZO.halo){
    const zone=Math.max(0,Math.min(1,(f-ZO.zone)/26));
    if(zone>0){                          /* le pays des oni se leve derriere */
      cx.globalAlpha=zone;
      ENCRE=ENCRE_N;INV=1;PAPIER=PAPIER_N;ZM=1;
      decorMonde(MONDES[1]);
      cx.globalAlpha=1
    }
    const hp=Math.min(1,(f-ZO.halo)/28);
    ENCRE=ENCRE_J;PAPIER=PAPIER_J;
    halo(212,PIED_S-50,46*hp,60*hp);
    /* il bouge un peu, puis se cogne */
    let po="garde",dx=0,tt=tick;
    if(f>=ZO.bouge&&f<ZO.oni){po="marche";tt=tick*.7;dx=(f-ZO.bouge)*1.1}
    else if(f>=ZO.oni&&f<ZO.oni+6){po="marche";tt=tick*.7;dx=(ZO.oni-ZO.bouge)*1.1}
    else if(f>=ZO.oni+6){po="touche";dx=(ZO.oni-ZO.bouge)*1.1-(f-ZO.oni-6)*1.6}
    if(f===ZO.oni+6)secousse(16);
    ombre(212+dx,PIED_S,26,.16);
    guerrier(212+dx,PIED_S,"samourai",po,tt,1,1,.3);
    /* l'oni surgit : d'abord ses jambes, puis tout */
    if(f>=ZO.oni){
      const u=Math.min(1,(f-ZO.oni)/16);
      const ox=W+150-ease(u)*(W-352);
      cx.globalAlpha=Math.min(1,u*1.6);
      halo(ox,PIED_S-96,96,132);
      cx.globalAlpha=1;
      ENCRE=ENCRE_J;
      grandOni(ox,PIED_S,2.05,tick)
    }
    if(f>=ZO.zone+10){                   /* le nom de la terre */
      const a=Math.min(1,(f-ZO.zone-10)/14);
      cx.textAlign="center";cx.globalAlpha=a*.95;cx.fillStyle=ENCRE_N;
      cx.font='600 34px "Shippori Mincho",serif';cx.fillText("鬼界",W/2,60);
      cx.font='13px "Shippori Mincho",serif';cx.globalAlpha=a*.7;
      cx.fillText("le pays des oni",W/2,84);
      cx.globalAlpha=1}
  }
  if(f>=ZO.fin-14){
    cx.globalAlpha=Math.min(1,(f-(ZO.fin-14))/14);
    cx.fillStyle=PAPIER_N;cx.fillRect(0,0,W,H);cx.globalAlpha=1}
  vignette()
}

/* ---------- entree au col ---------- */
/* Celle du pays des oni tombe dans le noir ; celle-ci monte dans le blanc.
   Le procede est inverse et la peur aussi : la-bas on ne voit plus rien
   parce que la lumiere manque, ici parce qu'il y en a trop. Le heros reste
   la derniere chose noire de l'ecran — puis les pierres sortent du blanc
   une a une, et c'est a elles qu'on comprend qu'un chemin existe. */
const ZC={course:0,ralenti:38,vent:62,arcbout:94,blanc:134,corde:172,
          jizo:208,titre:254,ouvre:298,fin:332};

function neigeCine(f,dens,al){
  const v=1+Math.min(2.6,Math.max(0,(f-ZC.vent)/34));
  for(let i=0;i<dens;i++){
    const p=((f*2.4*v+i*97)%520)/520;
    const x=((i*163+p*340*v+Math.sin(f*.05+i)*20)%800)-60;
    const y=((i*211+p*430)%420)-44;
    if(y<-6||y>H+6)continue;
    cx.globalAlpha=al*(.45+.55*Math.sin(i*2.1));
    pastille(x,y,(1+((i*7)%5)*.5)*(.6+v*.35),NG_NEIGE)}
  cx.globalAlpha=1
}
function raiesCine(f,nb,al){
  const v=1+Math.min(3,Math.max(0,(f-ZC.vent)/28));
  for(let i=0;i<nb;i++){
    const y=((i*137+f*.9)%370)-24;
    const x=((i*211+f*(7+(i%4))*v)%900)-110;
    cx.globalAlpha=al*(.2+.4*Math.sin(i*1.3));
    ligne([[x,y],[x+34*v,y+2.6]],1,.3,NG_NEIGE)}
  cx.globalAlpha=1
}

function dessinerZoneCol(){
  const f=ZONE.f;
  const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  const M=MONDES[ZONE.avant||0];
  ENCRE=ENCRE_J;INV=0;PAPIER=PAPIER_J;
  cx.fillStyle=PAPIER_J;cx.fillRect(0,0,W,H);cx.drawImage(pap,0,0,W,H);

  /* combien de blanc a deja mange le monde */
  /* on borne AVANT d adoucir : passe 1, la courbe redescend et le blanc
     se retirait tout seul au milieu de la bourrasque */
  const bl=f<ZC.vent?0:ease(Math.min(1,(f-ZC.vent)/(ZC.blanc-ZC.vent)));
  /* et quand il se retire, a la fin */
  const ret=f<ZC.titre?0:ease(Math.min(1,(f-ZC.titre)/(ZC.ouvre-ZC.titre)));

  /* ---------- le monde qu'on quitte ---------- */
  if(bl<1){
    decorMonde(M);
    const v=VENT();
    let po="course", tt=ROUTE.ph, pen=0;
    if(f>=ZC.ralenti&&f<ZC.vent){const u=(f-ZC.ralenti)/(ZC.vent-ZC.ralenti);
      po=u<.55?"course":"garde";tt=u<.55?ROUTE.ph:tick}
    else if(f>=ZC.vent&&f<ZC.arcbout){po="garde";tt=tick}
    else if(f>=ZC.arcbout){po="garde";tt=tick;
      pen=Math.min(1,(f-ZC.arcbout)/26)}                 /* il s'arc-boute */
    dessinerCamp(false,v);
    ZONE.po=po;ZONE.tt=tt;ZONE.pen=pen;ZONE.v=v
  }

  /* ---------- le blanc monte, puis se retire quand le col se decouvre ---------- */
  if(bl>0){
    cx.globalAlpha=bl*.97*(1-ret*.84);
    const g=cx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,"rgba(250,252,253,1)");
    g.addColorStop(.6,"rgba(242,247,250,1)");
    g.addColorStop(1,"rgba(230,238,243,1)");
    cx.fillStyle=g;cx.fillRect(0,0,W,H);cx.globalAlpha=1
  }

  /* ---------- la silhouette : elle passe par-dessus le blanc ---------- */
  /* Meme au coeur de la bourrasque elle ne descend jamais sous la moitie :
     c'est la derniere chose noire de l'ecran, et le spectateur doit
     pouvoir s'y tenir comme le heros se tient a la corde. */
  {
    const dedans=f>=ZC.blanc-26;
    const hx=dedans?212-Math.sin(f*.05)*3:212;
    const ang=dedans?(-.15+Math.sin(f*.07)*.02)
                    :(ZONE.pen?-ZONE.pen*.17:0);
    cx.globalAlpha=Math.max(.55,1-bl*.45);
    cx.save();cx.translate(hx,PIED_S);cx.rotate(ang);cx.translate(-hx,-PIED_S);
    ombre(hx,PIED_S,dedans?24:27,(dedans?.10:.20)*(1-bl*.5));
    if(dedans)guerrier(hx,PIED_S,"samourai",f>ZC.corde?"marche":"garde",
                       f>ZC.corde?tick*1.2:tick,1,1,1.4);
    else guerrier(hx,PIED_S,"samourai",ZONE.po||"course",
                  ZONE.tt||ROUTE.ph,1,1,ZONE.v||1);
    cx.restore();cx.globalAlpha=1
  }

  /* ---------- la corde : le premier trait sombre qui revient ---------- */
  if(f>=ZC.corde){
    const u=Math.min(1,(f-ZC.corde)/30);
    cx.globalAlpha=u*.75;
    const p=[];
    for(let i=0;i<=24;i++){const x=-40+i*32;
      p.push([x,PIED_S-40+Math.sin(i*.52)*8+Math.sin(f*.05+i*.4)*2.4])}
    ligne(p.slice(0,Math.max(2,Math.round(2+u*23))),1.8,.5,"#5a5f66");
    /* les piquets sortent du blanc au fur et a mesure */
    for(let i=0;i<6;i++){const x=-30+i*130;
      if(u*6<i)continue;
      ligne([[x,PIED_S-4],[x+3,PIED_S-42]],2.8,.7,"#5a5f66")}
    cx.globalAlpha=1
  }

  /* ---------- les jizo sortent du blanc, un par un ---------- */
  if(f>=ZC.jizo){
    const u=(f-ZC.jizo)/(ZC.titre-ZC.jizo);
    [[92,.9],[318,1.05],[520,.86],[622,.72]].forEach((q,i)=>{
      const a=(u*4.6)-i;
      if(a<=0)return;
      cx.globalAlpha=Math.min(1,a)*.95;
      jizo(q[0],PIED_S-2,q[1],Math.min(1,a));
      cx.globalAlpha=1})
  }

  /* ---------- le col se decouvre, par-dessus le blanc qui s'en va ---------- */
  if(ret>0){
    cx.globalAlpha=ret;
    const sv=S.monde;S.monde=4;
    MONDES[4].ciel();MONDES[4].fond();MONDES[4].proche();MONDES[4].sol();
    S.monde=sv;cx.globalAlpha=1
  }

  /* ---------- ce qui vole, du debut a la fin ---------- */
  neigeCine(f,f<ZC.vent?10:34,f<ZC.vent?.30:.72);
  raiesCine(f,f<ZC.vent?6:22,f<ZC.vent?.25:.6);

  /* ---------- le titre ---------- */
  if(f>=ZC.titre&&f<ZC.fin-6){
    const u=Math.min(1,(f-ZC.titre)/22);
    const s=Math.min(1,(ZC.fin-8-f)/20);
    cx.globalAlpha=Math.min(u,s)*.94;
    cx.textAlign="center";cx.fillStyle="#3d4650";
    cx.font='600 44px "Shippori Mincho",serif';
    cx.fillText("吹雪",W/2,116);
    cx.globalAlpha=Math.min(u,s)*.66;
    cx.font='600 15px "Shippori Mincho",serif';
    cx.fillText("LE COL",W/2,142);
    cx.globalAlpha=Math.min(u,s)*.5;
    cx.font='11px system-ui,sans-serif';
    cx.fillText("On n'y voit rien. On suit la corde, et les pierres.",W/2,164);
    cx.globalAlpha=1;cx.textAlign="left"
  }
}

/* ---------- 飢 · l'entree dans les rizieres ----------
   Les trois autres cinematiques sont des mouvements : une course qui
   s'arrete, un dezoom, une bourrasque. Celle-ci est un montage. Six plans
   fixes qui se fondent l'un dans l'autre, avec le recit au milieu — c'est
   la forme du documentaire, et c'est ce que la famine demande : on ne
   court pas devant, on la constate.

   Le dernier plan bascule le propos. Les cinq premiers disent ce qui
   manque ; celui de la ferme dit ce qu'on demande. */

const ZR={p1:0, p2:58, vil:116, p3:184, p4:256, ferme:318, titre:388, fin:442};
const ZR_FONDU=14;                       /* images de recouvrement entre deux plans */
const ZR_SOL=302;                        /* tout se pose sur cette ligne : le milieu reste libre */

/* Ou en est un plan : il monte, il tient, il s'efface — et son voisin
   commence a monter avant qu'il ait fini. */
function zrPlan(f,d,fin){
  return Math.min(Math.max(0,Math.min(1,(f-d)/ZR_FONDU)),
                  Math.max(0,Math.min(1,(fin-f)/ZR_FONDU)))
}
const zrU=(f,d,fin)=>Math.max(0,Math.min(1,(f-d)/(fin-d)));   /* avancee brute du plan */
const zrDouce=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;

/* Le recit va par couplets : un plan, deux lignes, et l'on passe. */
const ZR_RECIT=[
 [ZR.p1, ZR.p2, ["Trois étés sans pluie, puis un été de trop.",
                 "Le riz a levé, jauni, et n'a rien donné."]],
 [ZR.p2, ZR.vil, ["On a mangé les semences de l'an prochain,",
                  "puis les racines, puis l'écorce des mûriers."]],
 [ZR.vil, ZR.p3, ["Les greniers du daimyō sont partis vers la ville.",
                  "Le village s'est vidé, porte après porte."]],
 [ZR.p3, ZR.p4, ["Ceux qui sont restés marchent encore un peu.",
                 "Puis ils ne marchent plus."]],
 [ZR.p4, ZR.ferme, ["Sur les levées, plus personne ne repique.",
                    "On ramasse ce qui tombe, et on compte les jours."]]
];
const ZR_APPEL=[
 "« À tout homme d'armes qui passe :",
 "la terre manque de bras, non de sabres.",
 "Fais halte. Récolte. Tu mangeras. »"
];

/* --- le sol : un lavis, pas une barre. Le papier doit rester dessous. --- */
function solCine(y,al,dx){
  const o=dx||0, p=[];
  for(let i=-1;i<=11;i++)p.push([i*W/10-o%(W/10), y+Math.sin(i*1.6+.4+o*.01)*3.5]);
  p.push([W+80,H],[-80,H]);
  cx.globalAlpha=al*.62;forme(p,1.4,AP_TERRE);
  cx.globalAlpha=al*.20;
  for(let i=0;i<5;i++)ligne([[-40,y+10+i*9],[W+40,y+8+i*10]],1.2,1.6,AP_TERRE_S);
  cx.globalAlpha=1
}
function tigeMorte(x,y,h,pen){
  const p=[[x,y]];
  for(let i=1;i<=4;i++){const u=i/4;p.push([x+pen*h*u*u+jx(.7), y-h*u])}
  ligne(p,1.5,.5,AP_CHAUME_S);
  const t=p[4];
  for(let k=-1;k<=1;k++)
    ligne([[t[0],t[1]],[t[0]+pen*7+k*3,t[1]+5+Math.abs(k)*2]],1,.6,AP_CHAUME_S)
}
function terreFendue(y,n,al,dx){
  cx.globalAlpha=al;
  for(let i=0;i<n;i++){
    const x=((i*137)-(dx||0))%(W+120)-60, yy=y+((i*53)%26);
    const p=[[x,yy]];
    for(let k=1;k<4;k++)p.push([x+k*(9+((i*7)%11))*(i%2?1:-1), yy+k*3]);
    ligne(p,1.1,.7,AP_TERRE_S)}
  cx.globalAlpha=1
}
function kakashi(x,y,e){
  ligne([[x,y],[x-1*e,y-56*e]],3.2*e,.5,AP_BOIS);
  ligne([[x-24*e,y-40*e],[x+24*e,y-42*e]],2.6*e,.5,AP_BOIS);
  for(let k=-2;k<=2;k++)ligne([[x+k*3*e,y-38*e],[x+k*6*e,y-12*e]],2.4*e,.7,AP_CHAUME);
  ligne([[x-9*e,y-30*e],[x+9*e,y-31*e]],1.6*e,.4,AP_BOIS_S);
  tache(x-1*e,y-58*e,7.5*e,.9,AP_CHAUME);
  forme([[x-19*e,y-60*e],[x+17*e,y-62*e],[x+2*e,y-73*e]],1.0,AP_CHAUME_S);
  for(const d of[-1,1])ligne([[x+d*22*e,y-41*e],[x+d*25*e,y-24*e]],2.0*e,.8,AP_CHAUME)
}
function corbeauPose(x,y,e,t){
  const b=Math.sin(t*.09+x)*1.2;
  forme([[x-7*e,y],[x+6*e,y-2*e],[x+9*e,y-7*e+b*.2],[x+2*e,y-11*e],[x-8*e,y-7*e]],.8);
  tache(x+8*e,y-11*e+b,3.1*e,.7);
  ligne([[x+11*e,y-11*e+b],[x+16*e,y-10*e+b]],1.2,.6);
  for(const d of[-1,1])ligne([[x+d*2*e,y],[x+d*2*e,y+4*e]],1.1,.5)
}
function masuVide(x,y,e){
  cx.save();cx.translate(x,y);cx.rotate(.42);
  forme([[-13*e,0],[13*e,0],[13*e,-15*e],[-13*e,-15*e]],.9,AP_BOIS);
  cx.globalAlpha=.45;forme([[-11*e,-2*e],[11*e,-2*e],[11*e,-13*e],[-11*e,-13*e]],.7,AP_BOIS_S);
  cx.globalAlpha=1;cx.restore();
  for(let k=0;k<3;k++)tache(x+14*e+k*6*e,y+1*e,1.3*e,.8,AP_OR)
}
function tombe(x,y,e,dir){
  cx.save();cx.translate(x,y);cx.scale(dir||1,1);
  cx.globalAlpha=cx.globalAlpha*.16;cx.beginPath();
  cx.ellipse(-4*e,2*e,34*e,4.5*e,0,0,6.283);cx.fillStyle=ENCRE;cx.fill();
  cx.restore();cx.save();cx.translate(x,y);cx.scale(dir||1,1);
  forme([[-38*e,0],[4*e,-4*e],[20*e,-12*e],[13*e,-19*e],[-16*e,-10*e],[-40*e,-5*e]],1.2);
  tache(25*e,-19*e,7.4*e,.9);
  ligne([[-2*e,-8*e],[-20*e,-21*e]],3.4*e,.7);
  ligne([[-30*e,-4*e],[-46*e,-9*e]],2.8*e,.7);
  cx.restore()
}

/* --- 倒 · la chute ----------------------------------------------------
   Il marche, il s'arrete, il vacille, il tombe sur les genoux, puis il
   s'etend et ne bouge plus. Le corps debout et le corps a terre sont deux
   dessins differents : on les croise sur un souffle plutot que de couper
   net, et l'inclinaison fait le pont entre les deux. */
function chute(x,y,e,u,dir,t){
  const d=dir||1;
  if(u<.86){
    /* debout, de moins en moins */
    let po="marche", inc=0, bas=0;
    if(u<.26){po="marche"}
    else if(u<.46){po="souffle";inc=zrDouce((u-.26)/.20)*.10;bas=zrDouce((u-.26)/.20)*2}
    else if(u<.64){po="touche"; inc=.10+zrDouce((u-.46)/.18)*.14;bas=2+zrDouce((u-.46)/.18)*5}
    else{po="priere";inc=.24+zrDouce((u-.64)/.22)*.22;bas=7+zrDouce((u-.64)/.22)*7}
    const a=u<.78?1:Math.max(0,1-(u-.78)/.08);
    cx.save();
    cx.globalAlpha=cx.globalAlpha*a;
    /* il bascule vers l'avant, dans le sens ou il marchait : bascule en
       arriere, le corps a terre regardait dans l'autre sens que la chute */
    cx.translate(x,y+bas);cx.rotate(inc*d);cx.translate(-x,-(y+bas));
    dessinerEtre(x,y+bas,"paysan",po,t,d,e,.25);
    cx.restore()}
  if(u>.78){
    /* a terre, il se pose : un dernier tassement, puis plus rien */
    const v=Math.min(1,(u-.78)/.10);
    const a=Math.min(1,(u-.78)/.06);
    cx.save();cx.globalAlpha=cx.globalAlpha*a;
    cx.translate(0,(1-zrDouce(v))*-9);
    tombe(x-14*e*d,y,e*1.05,d);
    cx.restore();
    /* la poussiere que le corps a levee */
    if(u<.98)for(let k=0;k<5;k++){
      const w=Math.max(0,Math.min(1,(u-.80-k*.012)/.16));
      if(w<=0||w>=1)continue;
      cx.globalAlpha=(1-w)*.28;
      tache(x-30*e*d+k*13*e*d,y-2-w*11,2.2*e+w*7*e,1.2,AP_TERRE_S);
      cx.globalAlpha=1}}
}

/* --- 空 · le village vide -------------------------------------------
   Reprend le vocabulaire des maisons du village : mur chaule, charpente,
   toit de tuiles. Ce qui change tient a trois riens — aucune fumee ne
   sort, les portes restent ouvertes, et le linge est encore etendu. */
const ZR_VIL=[
 {x:60,  by:ZR_SOL-2, w:34,h:54,type:"minka"},
 {x:210, by:ZR_SOL+2, w:28,h:46,type:"machiya"},
 {x:330, by:ZR_SOL-6, w:31,h:52,type:"minka"},
 {x:470, by:ZR_SOL,   w:26,h:40,type:"etal"},
 {x:590, by:ZR_SOL+2, w:30,h:48,type:"machiya"},
 {x:740, by:ZR_SOL-4, w:30,h:56,type:"grange"},
 {x:880, by:ZR_SOL,   w:33,h:50,type:"minka"},
 {x:1030,by:ZR_SOL+2, w:27,h:44,type:"machiya"},
 {x:1160,by:ZR_SOL-4, w:32,h:52,type:"minka"}
];
function villageVide(dx,al){
  const T={minka,machiya,grange,etal};
  cx.save();cx.translate(-dx,0);
  ZR_VIL.forEach((m,i)=>{
    const sx=m.x-dx;
    if(sx<-120||sx>W+120)return;
    cx.globalAlpha=al*(.82+((i*7)%3)*.06);
    T[m.type]({x:m.x,by:m.by,w:m.w,h:m.h});          /* jamais de fumee */
    cx.globalAlpha=al*.55;
    /* la porte laissee ouverte : une reserve noire dans le mur clair */
    if(m.type!=="etal")
      forme([[m.x-m.w*.30,m.by],[m.x-m.w*.06,m.by],
             [m.x-m.w*.06,m.by-m.h*.30],[m.x-m.w*.30,m.by-m.h*.30]],.7,"#2a231a");
    cx.globalAlpha=1});
  /* le linge que personne n'est venu rentrer */
  [[120,262,268],[610,264,760],[1050,266,1180]].forEach(L=>{
    cx.globalAlpha=al*.6;
    ligne([[L[0],L[1]],[L[2],L[1]+3]],1.1,.7,AP_BOIS_S);
    for(let k=0;k<3;k++){
      const x=L[0]+(L[2]-L[0])*(.2+k*.28), sw=Math.sin(tick*.06+k+L[0])*2.2;
      forme([[x-7,L[1]+2],[x+7,L[1]+2],[x+8+sw,L[1]+19],[x-6+sw,L[1]+19]],.9,AP_MUR)}
    cx.globalAlpha=1});
  /* une jarre couchee, un panier renverse : on est parti vite */
  cx.globalAlpha=al;
  masuVide(408,ZR_SOL+2,.9);
  cx.save();cx.translate(920,ZR_SOL);cx.rotate(1.05);
  forme([[-11,0],[11,0],[8,-14],[-8,-14]],1.0,AP_CHAUME_S);cx.restore();
  corbeauPose(700,ZR_SOL-58,.95,tick);
  corbeauPose(1098,ZR_SOL-2,.88,tick+40);
  cx.globalAlpha=1;
  cx.restore()
}

function dessinerZoneRiz(){
  const f=ZONE.f;
  ENCRE=ENCRE_J;INV=0;PAPIER=PAPIER_J;
  cx.fillStyle=PAPIER_J;cx.fillRect(0,0,W,H);cx.drawImage(pap,0,0,W,H);
  const M=MONDES[3];
  const av=k=>{cx.globalAlpha=k};

  const fond=zrPlan(f,ZR.p1,ZR.fin+40);
  if(fond>0){av(fond*.9);
    const sv=S.monde;S.monde=3;M.ciel&&M.ciel();M.fond&&M.fond();S.monde=sv;av(1)}

  /* ---------- 1 · les levees seches ---------- */
  let o=zrPlan(f,ZR.p1,ZR.p2+ZR_FONDU);
  if(o>0){av(o);
    solCine(ZR_SOL-46,o);
    terreFendue(ZR_SOL-30,24,o*.28);
    for(let i=0;i<30;i++){
      const x=10+(i*97)%(W-20);
      tigeMorte(x,ZR_SOL-40+((i*37)%34),15+((i*11)%13),(i%2?.30:-.26))}
    av(1)}

  /* ---------- 2 · le grenier vide ---------- */
  o=zrPlan(f,ZR.p2,ZR.vil+ZR_FONDU);
  if(o>0){av(o);
    solCine(ZR_SOL-8,o);
    const gx=W*.5, gy=ZR_SOL-4, s=.62;
    forme([[gx-96*s,gy],[gx+96*s,gy],[gx+96*s,gy-96*s],[gx-96*s,gy-96*s]],1.0,AP_MUR);
    cx.globalAlpha=o*.45;
    for(let i=-5;i<=5;i++)ligne([[gx+i*17*s,gy-94*s],[gx+i*17*s,gy-2*s]],1.6,.4,AP_BOIS);
    av(o);
    forme([[gx-34*s,gy],[gx+34*s,gy],[gx+34*s,gy-74*s],[gx-34*s,gy-74*s]],.8,"#2a231a");
    ENCRE=AP_CHAUME;toiture(gx,gy-96*s,150*s,50*s,1.9,.20);ENCRE=ENCRE_J;
    masuVide(gx+72*s,gy-2,.95);
    corbeauPose(gx+58*s,gy-104*s,.95,tick);
    ligne([[gx+40*s,gy-72*s],[gx+62*s,gy-4*s]],3.0,.6,AP_BOIS);
    av(1)}

  /* ---------- 3 · le village vide, balaye vers la droite ---------- */
  o=zrPlan(f,ZR.vil,ZR.p3+ZR_FONDU);
  if(o>0){
    /* Le seul plan qui se deplace franchement : la camera glisse le long
       de la rue, et chaque maison qui entre est aussi vide que la
       precedente. C'est la repetition qui dit le vide, pas une image. */
    const dx=zrDouce(zrU(f,ZR.vil-6,ZR.p3+ZR_FONDU))*620;
    av(o);solCine(ZR_SOL+2,o,dx);av(o);
    villageVide(dx,o);
    av(1)}

  /* ---------- 4 · ceux qui ne se relevent pas ---------- */
  o=zrPlan(f,ZR.p3,ZR.p4+ZR_FONDU);
  if(o>0){
    /* La camera suit ceux qui marchent encore : elle glisse doucement,
       depasse un corps deja tombe, et arrive juste a temps sur celui qui
       tombe. Le mouvement fait le lien entre les deux. */
    const u=zrU(f,ZR.p3,ZR.p4+ZR_FONDU);
    const dx=zrDouce(u)*270;
    av(o);solCine(ZR_SOL-14,o,dx);
    terreFendue(ZR_SOL+2,12,o*.20,dx);
    cx.save();cx.translate(-dx,0);
    /* deja tombes : ils defilent */
    av(o);
    tombe(120,ZR_SOL+2,1.15,1);
    tombe(560,ZR_SOL-6,1.0,-1);
    corbeauPose(70,ZR_SOL-2,.95,tick);
    corbeauPose(636,ZR_SOL-8,.88,tick+30);
    /* ceux qui marchent encore, et qui avancent avec la camera */
    av(o*.95);
    dessinerEtre(330+dx*.86,ZR_SOL-2,"paysan","marche",tick,1,1.05,.28);
    dessinerEtre(392+dx*.90,ZR_SOL+2,"paysan","marche",tick+40,1,.90,.28);
    /* celui qui s'arrete et ne repart pas */
    chute(268+dx*.72,ZR_SOL,1.0,Math.max(0,Math.min(1,(u-.10)/.52)),1,tick);
    cx.restore();av(1)}

  /* ---------- 5 · l'epouvantail garde un champ sans grain ---------- */
  o=zrPlan(f,ZR.p4,ZR.ferme+ZR_FONDU);
  if(o>0){av(o);
    solCine(ZR_SOL-20,o);
    terreFendue(ZR_SOL-4,20,o*.26);
    for(let i=0;i<18;i++){
      const x=16+(i*163)%(W-30);
      tigeMorte(x,ZR_SOL-14+((i*29)%26),11+((i*17)%9),(i%2?.34:-.30))}
    kakashi(W*.5,ZR_SOL+2,1.22);
    corbeauPose(W*.5-30,ZR_SOL-51,1.0,tick);
    corbeauPose(W*.5+28,ZR_SOL-53,.94,tick+22);
    corbeauPose(W*.5+2,ZR_SOL-92,.86,tick+44);
    for(let i=0;i<5;i++){
      const p=((tick*1.1+i*180)%1500)/1500;
      const x=-40+p*760, y=96+i*13+Math.sin(p*7+i)*11;
      cx.globalAlpha=o*.5;
      ligne([[x-7,y+Math.sin(tick*.4+i)*4],[x,y],[x+7,y+Math.sin(tick*.4+i)*4]],1.4,.6)}
    av(1)}

  /* ---------- 6 · la ferme, et ce qu'elle demande ---------- */
  o=zrPlan(f,ZR.ferme,ZR.fin+40);
  if(o>0){av(o);
    solCine(ZR_SOL-6,o);
    for(let i=0;i<12;i++){
      cx.globalAlpha=o*.26;bambouT(28+i*56,ZR_SOL-4,44+((i*13)%22),2.2,.30,i*.7)}
    av(o);
    grangeAppel(W*.5+14,ZR_SOL+2,.66);
    panneauAppel(112,ZR_SOL+6,.86);
    recruteur(W*.5+150,ZR_SOL+2,.9);
    av(1)}

  /* ---------- le recit, au milieu, par couplets ---------- */
  cx.textAlign="center";
  ZR_RECIT.forEach(C=>{
    const a=zrPlan(f,C[0]+10,C[1]+6);
    if(a<=0)return;
    cx.font='14px "Shippori Mincho",serif';
    const w=Math.max(cx.measureText(C[2][0]).width,cx.measureText(C[2][1]).width);
    cx.globalAlpha=a*.60;cx.fillStyle=PAPIER_J;
    cx.fillRect(W/2-w/2-18,138,w+36,50);
    cx.globalAlpha=a*.92;cx.fillStyle=ENCRE_J;
    cx.fillText(C[2][0],W/2,158);cx.fillText(C[2][1],W/2,180);
    cx.globalAlpha=1});

  /* ---------- l'appel, sur le plan de la ferme ---------- */
  if(f>=ZR.ferme+16){
    cx.font='600 15px "Shippori Mincho",serif';
    const a0=Math.max(0,Math.min(1,(ZR.titre-8-f)/14));
    ZR_APPEL.forEach((L,i)=>{
      const a=Math.max(0,Math.min(1,(f-ZR.ferme-16-i*12)/12))*a0;
      if(a<=0)return;
      const w=cx.measureText(L).width;
      cx.globalAlpha=a*.60;cx.fillStyle=PAPIER_J;
      cx.fillRect(W/2-w/2-16,122+i*25,w+32,25);
      cx.globalAlpha=a*.94;cx.fillStyle=i===2?"#a8413a":ENCRE_J;
      cx.fillText(L,W/2,140+i*25);cx.globalAlpha=1})}

  /* ---------- le titre ---------- */
  if(f>=ZR.titre){
    const u=Math.min(1,(f-ZR.titre)/20), s=Math.min(1,(ZR.fin-6-f)/18);
    cx.globalAlpha=Math.min(u,s)*.94;cx.fillStyle=ENCRE_J;
    cx.font='600 44px "Shippori Mincho",serif';cx.fillText("田",W/2,132);
    cx.globalAlpha=Math.min(u,s)*.66;
    cx.font='600 15px "Shippori Mincho",serif';
    cx.fillText("LES RIZIÈRES",W/2,158);
    cx.globalAlpha=Math.min(u,s)*.5;
    cx.font='11px system-ui,sans-serif';
    cx.fillText("La terre manque de bras. Ta lame coupera les gerbes.",W/2,180);
    cx.globalAlpha=1}

  cx.textAlign="left";
  vignette()
}

/* ═══════════════════════════════════════════════════════════════════════
   水鏡 · L'ENTRÉE DANS LES RIZIÈRES
   Un seul plan, et l'image ne change pas : c'est notre lecture qui change
   deux fois. On regarde d'abord une eau, puis on comprend que c'est un
   miroir, puis on voit ce qu'il y a dedans.
   Les quatre autres terres ont chacune leur mouvement — un dezoom, des
   fantomes qui montent, une bourrasque, un montage fixe. Celle-ci est la
   seule revelation par retournement, et c'est l'eau qui la permet :
   aucune autre region n'en a une goutte.
   ═══════════════════════════════════════════════════════════════════════ */
/* Toutes les cinematiques de region sont des transitions : on y arrive en
   courant. Celle-ci n'arrivait nulle part. Trois choses l'en empechaient :
   — la boucle gelait ROUTE.d pour toute la region (c'etait vrai du montage
     de la ferme, pas de ce seuil-ci), donc le pays ne defilait pas et la
     course se faisait sur place, quatre secondes durant ;
   — il n'y avait pas de premier plan du tout : ni riziere plantee, ni
     levee sous les pieds. Le personnage se tenait sur la ligne d'horizon,
     a taille reelle, au-dessus d'un lac. Une maquette, pas un pays ;
   — le reflet ECRASAIT ce qu'il renvoyait (x0.62). Au fond de la plongee
     il ne restait qu'une bande de miroir haute de cent vingt pixels et
     cent soixante-dix pixels d'eau vide en dessous : la revelation se
     jouait en timbre-poste dans un coin du cadre.
   On part donc du cadre ordinaire du jeu, la riziere plantee passe devant
   nous, la camera se couche sur l'eau — et le reflet, lui, ETIRE. Une eau
   regardee de biais allonge ce qu'elle renvoie, elle ne le raccourcit pas.
   C'est ce qui permet au miroir de tenir tout le cadre, et a la
   revelation d'avoir enfin quelque part ou avoir lieu. */
const ZW={course:0, plonge:28, eau:72, ronds:100, levent:134,
          remonte:186, debout:226, titre:234, fin:272};
const ZW_ETIRE=1.45;      /* l'eau allonge ce qu'elle renvoie */
const ZW_DEB=14;          /* de combien une lame peut deborder du cadre */
const ZW_BAS=140;         /* de combien la camera se couche sur l'eau */

const borne2=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
const lisse2=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;

/* Une eau qui bouge : trois ondes lentes de periodes premieres entre
   elles, pour qu'elle ne se repete jamais tout a fait.
   Leur phase suit maintenant y directement. A l'ancienne echelle (y*3.1)
   deux lames voisines, hautes de quatre pixels, pouvaient se decaler de
   quinze pixels l'une sur l'autre : ce n'etait plus de l'eau, c'etait une
   dechirure. */
function zwOnde(y,t){
  return Math.sin(y*.055+t*.190)*1.00
       + Math.sin(y*.031-t*.128)*1.40
       + Math.sin(y*.097+t*.271)*.55;
}

/* Les ronds de l'image courante. Le reflet les lit : un rond qui s'ouvre
   fait trembler ce qu'il y a dessous. Sans ce lien les ronds restaient des
   autocollants poses sur une image qui les ignorait. */
let ZW_RONDS=[];
function zwTrembl(y){
  let b=0;
  for(let i=0;i<ZW_RONDS.length;i++){
    const R=ZW_RONDS[i], e=Math.abs(y-R.y)/36;
    if(e<1)b+=(1-e)*(1-R.u)*.90}
  return b
}

/* Le tampon garde exactement la taille de la toile du jeu. Ce n'est pas un
   detail : brosse() se redimensionne des que cx.canvas change de taille, et
   jette au passage son motif d'encre seche. Un tampon plus large — ce que
   demandait une marge laterale — lui faisait refaire ce travail deux fois
   par image. La marge se prend donc a la pose, pas dans la toile. */
let ZW_TMP=null;
function zwTampon(){
  const k=RES.k, lw=Math.round(W*k), lh=Math.round(H*k);
  if(!ZW_TMP)ZW_TMP=document.createElement("canvas");
  if(ZW_TMP.width!==lw||ZW_TMP.height!==lh){ZW_TMP.width=lw;ZW_TMP.height=lh}
  return ZW_TMP
}

/* Le reflet : on retourne le dessin sous la ligne d'eau, on l'etire, et on
   le decoupe en lames horizontales qu'on decale. C'est ce decalage qui
   fait l'eau ; sans lui on obtient un miroir de salle de bain.
   Deux pieges, tous deux corriges ici :
   — le tampon n'heritait pas du repere. On l'effacait en matrice identite
     et on oubliait de remettre l'echelle de rendu : le reflet se peignait
     en 1:1 dans une toile qu'on relisait ensuite a RES.k. Sur tout ecran
     ou k valait autre chose que 1 — c'est-a-dire presque tous — on
     obtenait un reflet ecrase sur la moitie gauche et la moitie droite de
     l'eau vide. brosse() fait la meme manoeuvre correctement, quelques
     pages plus haut : identite, effacement, on REMET la matrice, on peint.
   — les lames se decoupaient en unites de jeu sur une toile qui, elle, est
     en pixels d'appareil : a k fractionnaire, une couture sur deux. On
     boucle donc en pixels d'appareil, et l'on ne repasse en unites de jeu
     qu'au moment de poser la lame.
   Le tampon porte enfin une marge laterale : une lame decalee de dix
   pixels laissait dix pixels de papier nu sur un bord, differents a chaque
   lame — le miroir s'effilochait sur les cotes. */
function zwReflet(t,y0,ht,dessin,al,trouble,brouille){
  if(ht<=0||al<=0)return;
  const k=RES.k;
  const tmp=zwTampon(), bx=tmp.getContext("2d");
  bx.setTransform(1,0,0,1,0,0);
  bx.clearRect(0,0,tmp.width,tmp.height);
  bx.setTransform(k,0,0,k,0,0);                /* <- le repere du jeu, remis */
  const sv=cx; cx=bx;
  cx.save();cx.translate(0,y0);cx.scale(1,-ZW_ETIRE);cx.translate(0,-y0);
  dessin();
  cx.restore();
  cx=sv;

  const y0p=Math.round(y0*k), htP=Math.round(ht*k);
  const lamP=Math.max(2,Math.round(3*k)), sw=Math.round(W*k);
  const n=Math.max(1,Math.ceil(htP/lamP));
  /* La lame est posee un peu plus large que le cadre : decalee, elle
     laissait sinon quelques pixels de papier nu sur un bord, differents a
     chaque lame — le miroir s'effilochait sur les cotes. Le prix est un
     etirement horizontal de quatre pour cent, que personne ne verra. */
  const LG=W+ZW_DEB*2;
  for(let i=0;i<n;i++){
    const sy=y0p+i*lamP, sh=Math.min(lamP, y0p+htP-sy);
    if(sh<=0)break;
    const yj=sy/k, prof=i/n;
    /* la ride fine ne vit que tant que l'eau est brassee : c'est elle qui
       empeche de lire le reflet avant qu'il ne doive etre lu */
    let d=zwOnde(yj,t)*(.35+prof*.95)*trouble*(1+zwTrembl(yj)*.6)
         +Math.sin(yj*.41+t*.70)*3.2*brouille;
    if(d>ZW_DEB)d=ZW_DEB; else if(d<-ZW_DEB)d=-ZW_DEB;
    cx.globalAlpha=al*(1-prof*.42);
    cx.drawImage(tmp, 0, sy, sw, sh, d-ZW_DEB, yj, LG, sh/k)}
  cx.globalAlpha=1
}

/* Un rond dans l'eau : il s'ouvre et s'efface. Il sait maintenant a quelle
   profondeur il est pose — plus il est pres, plus il est large et plus il
   s'arrondit. */
function zwRond(x,y,u,prof){
  if(u<=0||u>=1)return;
  const r=(4+u*46)*(.70+prof*.85), ap=.18+prof*.34;
  cx.globalAlpha=(1-u)*.40;
  cx.strokeStyle=RIZ_EAU_S;cx.lineWidth=1.2;
  cx.beginPath();cx.ellipse(x,y,r,r*ap,0,0,6.283);cx.stroke();
  if(u>.22){cx.globalAlpha=(1-u)*.22;
    cx.beginPath();cx.ellipse(x,y,r*.58,r*.58*ap,0,0,6.283);cx.stroke()}
  cx.globalAlpha=1
}
/* Les huit. Leurs places sont fixes : on veut qu'ils se levent toujours
   au meme endroit, pour que le second passage soit le meme que le premier. */
const ZW_GENS=[            /* x, echelle, type, profondeur (0 = devant) */
 [ 96,.62,"paysan",   .0], [178,.58,"nobushi",  .35],
 [252,.64,"minoOtoko",.15], [330,.56,"nobushi", .55],
 [408,.63,"paysan",   .10], [474,.57,"nobushi", .42],
 [548,.61,"minoOtoko",.25], [628,.59,"paysan",  .05]
];
const zwLeve=(f,i)=>borne2(f, ZW.levent+i*3.4, ZW.levent+i*3.4+22);

function dessinerZoneRizEntree(){
  const f=ZONE.f, t=f;
  ENCRE=ENCRE_J;INV=0;PAPIER=PAPIER_J;
  cx.fillStyle=PAPIER_J;cx.fillRect(0,0,W,H);cx.drawImage(pap,0,0,W,H);

  /* ---------- la camera ----------
     Elle part du cadre ordinaire du jeu, se couche sur l'eau jusqu'a ce
     qu'il ne reste qu'une bande de monde en haut, puis se releve. Le
     mouvement est un aller-retour : c'est la descente qui fait le miroir,
     et la remontee qui rend le pays. */
  const bas =lisse2(borne2(f,ZW.plonge,ZW.eau));
  const haut=lisse2(borne2(f,ZW.remonte,ZW.debout));
  const dec=-(bas-haut)*ZW_BAS;
  const yEau=SOL+dec;

  /* De combien on a quitte le cadre du jeu. Zero au depart et a l'arrivee,
     un au fond de la plongee : tout ce qui appartient a l'eau se regle
     dessus, et la scene revient donc exactement comme elle est partie. */
  const off=lisse2(borne2(f,ZW.course+4,ZW.plonge+10))
           -lisse2(borne2(f,ZW.remonte+8,ZW.debout+10));
  /* L'eau est la des la premiere image : entre la diguette du fond et le
     champ plante, une riziere EST de l'eau. Ce qui change, c'est ce qu'on
     y lit — et c'est le reflet, pas le lavis, qui porte la revelation. */
  const alReflet=.10+off*.52;
  /* L'eau est d'abord brassee : on ne lit rien de ce qu'elle renvoie.
     Elle se calme, et l'image s'assemble. C'est la revelation — elle ne
     tient pas a un fondu, elle tient a ce que l'eau se taise. */
  const calme=borne2(f,ZW.plonge,ZW.eau);
  const troub=1.5-calme*1.0+borne2(f,ZW.ronds,ZW.levent)*.7;
  const brouille=(1-calme)*off;      /* la ride fine, tant que l'eau brasse */

  /* ---------- ce qui est au-dessus de la rive ---------- */
  if(yEau>8){
    cx.save();
    cx.beginPath();cx.rect(-40,-40,760,yEau+.5+40);cx.clip();
    cx.save();cx.translate(0,dec);
    const M=MONDES[3], sv=S.monde;S.monde=3;
    M.ciel&&M.ciel();M.fond&&M.fond();M.proche&&M.proche();
    S.monde=sv;cx.restore();cx.restore()}

  /* ---------- lui ----------
     Il court sur la levee d'en face, du debut a la fin, et le pays glisse
     sous lui comme partout ailleurs dans le jeu — c'est ROUTE.ph qui mene
     ses jambes, pas le compteur d'images de la cinematique. Il s'arrete
     quand l'eau le previent. */
  const lui=()=>{
    const po=(f<ZW.ronds+10)?"course":"garde";
    ENCRE=ENCRE_J;
    dessinerEtre(212,SOL,"samourai",po,po==="course"?ROUTE.ph:tick,1,.70,.5)};

  /* ---------- eux et lui, au-dessus de la rive ---------- */
  if(yEau>8){
    cx.save();
    cx.beginPath();cx.rect(-40,-40,760,yEau+2.5+40);cx.clip();
    cx.save();cx.translate(0,dec);
    zwGens(f,t);lui();
    cx.restore();cx.restore()}

  /* ---------- l'eau ----------
     Un lavis, pas un aplat : le papier doit rester dessous, sinon on a
     une gouache et non de l'encre. */
  cx.globalAlpha=.52;
  forme([[-40,yEau],[720,yEau],[720,H+20],[-40,H+20]],1.0,RIZ_EAU);
  cx.globalAlpha=.22;
  forme([[-40,yEau],[720,yEau],[720,yEau+(H-yEau)*.34],[-40,yEau+(H-yEau)*.34]],1.0,RIZ_EAU_S);
  /* le bas du cadre, c'est l'eau la plus proche : celle ou l'on voit moins
     le ciel et davantage la boue. Elle ne se creuse qu'une fois couches. */
  if(off>.02){
    const gb=cx.createLinearGradient(0,yEau+(H-yEau)*.55,0,H);
    gb.addColorStop(0,"rgba(138,163,156,0)");gb.addColorStop(1,"rgba(122,146,140,.42)");
    cx.globalAlpha=off;cx.fillStyle=gb;cx.fillRect(-40,yEau,760,H-yEau+20)}
  cx.globalAlpha=1;

  /* ---------- les ronds ----------
     Un par homme, juste avant qu'il se leve : c'est l'eau qui previent.
     Chacun est pose la ou tombe le reflet de son homme, et non plus a une
     profondeur tiree au hasard — c'est ce qui les relie a quelqu'un. */
  ZW_RONDS.length=0;
  ZW_GENS.forEach((g,i)=>{
    const u=borne2(f, ZW.ronds+i*3.4, ZW.ronds+i*3.4+34);
    if(u<=0||u>=1)return;
    const ht=78*g[1]*(1-g[3]*.26);
    const y=yEau+ZW_ETIRE*ht*(.55+(i%3)*.16);
    if(y<yEau||y>H+10)return;
    ZW_RONDS.push({x:g[0],y:y,u:u,prof:(y-yEau)/Math.max(1,H-yEau)})});

  /* ---------- le reflet ----------
     Il porte la levee sur laquelle ils se tiennent : sans elle, huit
     hommes la tete en bas flottaient dans un ciel retourne. */
  zwReflet(t,yEau,H-yEau,()=>{
    const M=MONDES[3], sv=S.monde;S.monde=3;
    cx.save();cx.translate(0,dec);
    M.ciel&&M.ciel();M.fond&&M.fond();M.proche&&M.proche();
    S.monde=sv;
    zwGens(f,t);lui();
    cx.restore()}, alReflet, troub, brouille);

  ZW_RONDS.forEach(R=>zwRond(R.x,R.y,R.u,R.prof));

  /* ---------- le premier plan ----------
     La riziere plantee et la levee sur laquelle on court. Elles sont la au
     depart — sans elles il n'y a pas de sol, et le personnage se tient sur
     l'horizon comme sur une maquette. Puis la camera passe par-dessus :
     elles glissent vers le bas et s'effacent, et le champ plante devient
     une eau nue. C'est la premiere moitie de la revelation, et c'est aussi
     ce qui donne a la plongee quelque chose contre quoi bouger.
     Elles reviennent a la remontee : on repart comme on est venu. */
  if(off<.985){
    cx.save();
    cx.globalAlpha=1-off;
    cx.translate(0,off*240);
    const M=MONDES[3], sv=S.monde;S.monde=3;
    M.sol&&M.sol();M.avant&&M.avant();
    S.monde=sv;cx.restore();cx.globalAlpha=1}

  /* ---------- le titre ---------- */
  if(f>=ZW.titre){
    const u=Math.min(1,(f-ZW.titre)/18), s=Math.min(1,(ZW.fin-8-f)/20);
    const a=Math.min(u,s);
    cx.textAlign="center";
    cx.globalAlpha=a*.94;cx.fillStyle=ENCRE_J;
    cx.font='600 44px "Shippori Mincho",serif';cx.fillText("田",W/2,68);
    cx.globalAlpha=a*.62;
    cx.font='600 15px "Shippori Mincho",serif';cx.fillText("LES RIZIÈRES",W/2,94);
    cx.globalAlpha=a*.60;cx.fillStyle=PAPIER_J;
    const ph="Ici la guerre est finie. Personne ne l'a dit aux paysans.";
    cx.font='11px system-ui,sans-serif';
    const lw=cx.measureText(ph).width;
    cx.fillRect(W/2-lw/2-12,H-38,lw+24,20);
    cx.globalAlpha=a*.72;cx.fillStyle=ENCRE_J;
    cx.fillText(ph,W/2,H-24);
    cx.globalAlpha=1;cx.textAlign="left"}
  vignette()
}
/* Les hommes des levees. Ils sont plies dans la boue, on ne les distingue
   pas du travail ordinaire — puis ils se redressent et ne bougent plus. */
function zwGens(f,t){
  ZW_GENS.forEach((g,i)=>{
    const L=zwLeve(f,i);
    if(L<=0)return;
    const po=L<.50?"travailH":"poste";
    cx.globalAlpha=.92-g[3]*.22;
    dessinerEtre(g[0],196-g[3]*13-(1-L)*7,g[2],po,t+i*13,(i%2)?-1:1,
                 g[1]*(1-g[3]*.26),.3);
    cx.globalAlpha=1})
}

/* ═══════════════════════════════════════════════════════════════════════
   祭 · L'ENTRÉE DANS LA NUIT DU FESTIVAL
   La seule cinematique du jeu qui commence par de la joie. On vient des
   rizieres au pas de course, on voit des lumieres au loin, on s'arrete —
   et l'on entre dans une fete ou personne ne nous attendait.
   Puis la foule passe, on tombe, et quand on releve la tete la fete n'est
   plus une fete. Le basculement se fait en une image : un noir, un eclat,
   et les memes lanternes eclairent autre chose.
   ═══════════════════════════════════════════════════════════════════════ */
const ZF={
  court:0,    feux:48,    arret:78,    repart:112,
  ferme:132,  ouvre:150,                 /* le volet noir passe et revient */
  marche:162, foule:222,  bouscule:258,   /* la tete de foule met une
     trentaine d'images a le rejoindre : le choc etait cale avant qu'elle
     arrive, et il tombait tout seul devant une rue vide. */
  genoux:272, releve:318, noir:340, flash:348,
  monstres:360, titre:406, fin:460
};
/* Les trois couleurs demandees, dans l'ordre ou elles partent. */
const ZF_FEUX=[
  {t:ZF.feux+0,  x:556, y:52, c:"#f2c94c"},   /* jaune  */
  {t:ZF.feux+17, x:614, y:34, c:"#6fa8dc"},   /* bleu   */
  {t:ZF.feux+33, x:512, y:70, c:"#a583d6"},   /* violet */
  {t:ZF.feux+52, x:596, y:58, c:"#f2c94c"},
  {t:ZF.feux+66, x:540, y:40, c:"#a583d6"}
];
/* Un feu : la montee, l'eclat, puis les brins qui retombent. */
function zfFeu(F,f){
  const d=f-F.t;
  if(d<0||d>62)return;
  if(d<9){                               /* la trainee qui monte */
    const u=d/9;
    cx.globalAlpha=.55;
    ligne([[F.x,F.y+140-u*130],[F.x+2,F.y+150-u*130]],1.6,.4,F.c);
    cx.globalAlpha=1;return}
  const u=(d-9)/53;
  const r=8+Math.pow(u,.55)*84;
  /* l'eclat */
  if(u<.16){cx.globalAlpha=(1-u/.16)*.5;
    tache(F.x,F.y,r*.6,2.2,F.c);cx.globalAlpha=1}
  /* les brins : ils partent droit, puis retombent */
  const n=26;
  for(let k=0;k<n;k++){
    const a=k/n*6.283+F.t*.37;
    const rr=r*(.75+((k*7)%5)/9);
    const x=F.x+Math.cos(a)*rr, y=F.y+Math.sin(a)*rr*.82+u*u*54;
    cx.globalAlpha=Math.max(0,1-u)*.85;
    tache(x,y,1.5+(1-u)*1.7,1.1,F.c);
    if(u<.45){cx.globalAlpha=(1-u/.45)*.30;
      ligne([[F.x+Math.cos(a)*rr*.5,F.y+Math.sin(a)*rr*.41],[x,y]],1.1,.5,F.c)}}
  cx.globalAlpha=1
}
/* Le vertige : une boucle qui tourne au-dessus de la tete. */
function zfEtourdi(x,y,al,t){
  if(al<=0)return;
  cx.globalAlpha=al*.85;
  for(let k=0;k<2;k++){
    const ph=t*.20+k*3.14;
    const rx=19, ry=6.4;
    cx.strokeStyle=ENCRE;cx.lineWidth=2.2;
    cx.beginPath();
    for(let i=0;i<=26;i++){
      const a=i/26*6.283;
      const X=x+Math.cos(a)*rx, Y=y+Math.sin(a)*ry-k*10;
      i?cx.lineTo(X,Y):cx.moveTo(X,Y)}
    cx.stroke();
    /* l'etoile qui court sur la boucle */
    const a=ph%6.283;
    tache(x+Math.cos(a)*rx, y+Math.sin(a)*ry-k*10, 2.6,1.2,ENCRE)}
  cx.globalAlpha=1
}
/* 転倒 · LA FEUILLE D'EXPOSITION DE LA CHUTE
   Quatorze images, une par image de jeu. On est a douze par seconde :
   quatorze, c'est un peu plus d'une seconde — la duree exacte d'un gag de
   chute. Rien n'est interpole entre deux lignes : chaque ligne EST une
   image, comme sur un banc-titre. C'est ce qui separe une animation d'une
   piece qu'on fait pivoter.
   Colonnes · p  la pose (le dessin)
             a  l'angle du corps, en radians
             sx l'etirement horizontal · sy le vertical  (squash & stretch)
             dx l'avancee · h  la hauteur au-dessus du sol
   L'etirement est la seule chose qu'on demande encore a la matrice, et
   c'est precisement ce qu'elle sait bien faire : il ne remplace pas le
   dessin, il lui donne son poids. */
const ZF_CHUTE=[
 /* 0-1 · ANTICIPATION. Il part a contresens avant de tomber. Sans ces deux
    images la chute arrive sans prevenir et ne fait pas rire. */
 {p:"chute0",a:-.13,sx:1.07,sy: .91,dx:-3,h: 0},
 {p:"chute0",a:-.17,sx:1.10,sy: .88,dx:-5,h: 0},
 /* 2-3 · LE CONTACT. Le buste part, les bras restent en arriere : le corps
    se coupe en deux, c'est la ou se lit la force du coup. */
 {p:"chute1",a: .21,sx: .93,sy:1.10,dx: 6,h: 2},
 {p:"chute1",a: .41,sx: .90,sy:1.14,dx:12,h: 6},
 /* 4-6 · EN L'AIR. Les pieds ont quitte le sol et le corps s'allonge sur
    sa diagonale — un corps qui tombe sans s'etirer a l'air en carton. */
 {p:"chute2",a: .67,sx: .89,sy:1.17,dx:18,h:14},
 {p:"chute2",a: .85,sx: .91,sy:1.14,dx:23,h:16},
 {p:"chute3",a: .99,sx: .96,sy:1.06,dx:27,h:13},
 /* 7-8 · LE MOULINET. Les bras repartent dans l'autre sens : c'est le
    contretemps, et c'est lui qui fait qu'on ne voit pas une seule image
    qui tourne mais quelqu'un qui se debat. */
 {p:"chute3",a:1.07,sx:1.01,sy: .99,dx:30,h: 6},
 {p:"chute3",a:1.11,sx:1.07,sy: .94,dx:32,h: 1},
 /* 9-10 · L'ECRASEMENT. Deux images de squash franc. La plus grosse
    deformation de toute la sequence tient sur deux images : au-dela on ne
    lit plus un choc, on lit un defaut. */
 {p:"chute4",a: .95,sx:1.24,sy: .77,dx:33,h:-1},
 {p:"chute4",a: .91,sx:1.28,sy: .75,dx:33,h:-1},
 /* 11-12 · LE REBOND. Il repart un peu vers le haut. Sans rebond, un corps
    qui tombe a l'air pose ; avec, il a une masse. */
 {p:"chute5",a: .84,sx: .97,sy:1.08,dx:32,h: 5},
 {p:"chute5",a: .77,sx:1.02,sy:1.02,dx:31,h: 2},
 /* 13 · il se ramasse. L'image suivante, il est a genoux. */
 {p:"chute5",a: .55,sx:1.03,sy: .98,dx:30,h: 8}
];
/* Les traits de vitesse et la gerbe de poussiere : le vocabulaire du
   dessin anime, pas celui de l'encre. Ils sont deterministes (tires de
   l'indice d'image) pour que la chute soit rejouable a l'identique. */
function zfTraits(x,y,u,n){
  if(u<=0||u>=1)return;
  cx.globalAlpha=(1-u)*.55;
  for(let k=0;k<n;k++){
    const a=-.35+((k*37)%23)/23*1.25, l=26+((k*53)%17)*2.4;
    const X=x-Math.cos(a)*(30+u*40), Y=y-Math.sin(a)*22;
    ligne([[X,Y],[X-Math.cos(a)*l,Y-Math.sin(a)*l*.5]],1.5,.5)}
  cx.globalAlpha=1
}
function zfPoussiere(x,y,u){
  if(u<=0||u>=1)return;
  for(let k=0;k<14;k++){
    const a=((k*61)%29)/29*3.14, r=(6+((k*43)%13))*(.4+u*2.1);
    const X=x+Math.cos(a)*r*1.9-16, Y=y-Math.sin(a)*r*.55-u*7;
    cx.globalAlpha=(1-u)*.34;
    tache(X,Y,(2.2+((k*29)%7)*.6)*(1-u*.4),1.3)}
  cx.globalAlpha=1
}

/* La foule : quinze a vingt personnes qui traversent en courant. */
const ZF_FOULE=(()=>{const r=rng(77),o=[];
  for(let i=0;i<18;i++)o.push({
    /* Ils etaient a l'echelle .78-1.08, soit le tiers de lui a hauteur de
       pieds egale : une foule de nains ne renverse personne. */
    d:-260-r()*520, v:11+r()*4.5, y:r()*22-8, s:1.28+r()*.36,
    t:["paysan","moine","errant","paysan","nobushi"][Math.floor(r()*5)],
    ph:Math.floor(r()*90)});
  return o})();

function dessinerZoneFete(){
  const f=ZONE.f;
  const av=(a,b)=>Math.max(0,Math.min(1,(f-a)/(b-a)));
  const dou=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;

  /* ══════ 1 · la fin des rizieres ══════ */
  if(f<ZF.ouvre){
    INV=0;PAPIER=PAPIER_J;ENCRE=ENCRE_J;
    cx.fillStyle=PAPIER_J;cx.fillRect(0,0,W,H);cx.drawImage(pap,0,0,W,H);
    const sv=S.monde;S.monde=3;
    const M=MONDES[3];
    /* il court, puis il s'arrete, puis il repart */
    const court=f<ZF.arret||f>=ZF.repart;
    M.ciel&&M.ciel();M.fond&&M.fond();M.proche&&M.proche();
    M.sol&&M.sol();
    S.monde=sv;
    let po="course";
    if(f>=ZF.arret&&f<ZF.repart){
      /* etonne : il souffle, la tete tournee vers les lumieres */
      po=((f-ZF.arret)%22<13)?"souffle":"garde"}
    planFixe(()=>{dessinerEtre(212,PIED_S,"samourai",po,
      po==="course"?ROUTE.ph:tick,1,1.15,VENT()*.6)});
    /* les feux, en haut a droite */
    ZF_FEUX.forEach(F=>zfFeu(F,f));
    /* la lueur qu'ils jettent sur le pays */
    const lu=ZF_FEUX.reduce((s,F)=>{const d=f-F.t;
      return s+((d>8&&d<40)?(1-(d-8)/32):0)},0);
    if(lu>0){cx.globalAlpha=Math.min(.22,lu*.10);
      cx.fillStyle="#f2c94c";cx.fillRect(0,0,W,H);cx.globalAlpha=1}
    /* ══════ le volet noir ══════
       Il descend de la droite, couvre tout, et repart par la gauche : le
       raccord se fait derriere lui, comme un rideau qu'on tire. */
    if(f>=ZF.ferme){
      const u=dou(av(ZF.ferme,ZF.ouvre));
      cx.fillStyle="#0a0810";
      cx.beginPath();
      cx.moveTo(W-u*(W+220),0);cx.lineTo(W+40,0);
      cx.lineTo(W+40,H);cx.lineTo(W-u*(W+220)-180,H);
      cx.closePath();cx.fill()}
    vignette();return}

  /* ══════ 2 · la fete ══════ */
  INV=1;PAPIER=PAPIER_N;
  cx.fillStyle=PAPIER_N;cx.fillRect(0,0,W,H);
  cx.drawImage(papN,0,0,W,H);
  /* L'encre de la fete. Une seule variable pour toute la phase : les
     danseurs du decor, la foule, lui et les braises doivent basculer
     ensemble, sinon on se retrouve avec deux danseurs blancs au premier
     plan pendant que les masques sont noirs derriere. */
  const ENC=(f<ZF.noir)?ENCRE_N:ENCRE_J;
  ENCRE=ENC;
  const sv=S.monde;S.monde=5;
  const M=MONDES[5];

  /* ══════ l'humeur ══════
     Elle monte avec le volet qui s'ouvre, tient tant que ce sont des
     hommes qui dansent, se vide pendant qu'il est a terre — la fete
     continue sans lui et sa lumiere le quitte — puis bascule d'un coup
     derriere le noir. Elle remonte ensuite jusqu'a zero, c'est-a-dire
     jusqu'a la fete telle que le combat la trouvera : on sort de la
     cinematique exactement dans l'etat du jeu.
     L'ancienne version se contentait d'un aplat bleu-violet a 30 % par
     -dessus une nuit deja bleue. Autant dire rien : la fete des hommes et
     la fete des monstres se peignaient pareil. */
  FE_JOIE = (f<ZF.noir)
    ? Math.min(1,av(ZF.ouvre,ZF.ouvre+24))*(1-av(ZF.bouscule,ZF.releve+10)*.62)
    : -1+av(ZF.monstres+22,ZF.fin-12);
  const ch=Math.max(0,FE_JOIE);

  M.ciel&&M.ciel();
  M.fond&&M.fond();M.proche&&M.proche();M.sol&&M.sol();

  /* ══════ la lumiere de la fete ══════
     Un halo additif centre sur la tour du tambour, et une nappe chaude au
     ras du sol la ou sont les echoppes. C'est ce qui separe vraiment les
     deux fetes : l'une eclaire, l'autre est seulement allumee. */
  if(ch>.01){
    cx.save();cx.globalAlpha=1;cx.globalCompositeOperation="lighter";
    const g1=cx.createRadialGradient(340,SOL+16,16,340,SOL+16,430);
    g1.addColorStop(0,"rgba(247,200,119,"+(.22*ch).toFixed(3)+")");
    g1.addColorStop(.42,"rgba(232,162,74,"+(.10*ch).toFixed(3)+")");
    g1.addColorStop(1,"rgba(232,162,74,0)");
    cx.fillStyle=g1;cx.fillRect(-40,-20,760,H+40);
    const g2=cx.createLinearGradient(0,SOL-16,0,H+10);
    g2.addColorStop(0,"rgba(247,200,119,0)");
    g2.addColorStop(1,"rgba(247,200,119,"+(.15*ch).toFixed(3)+")");
    cx.fillStyle=g2;cx.fillRect(-40,SOL-16,760,H-SOL+40);
    cx.restore()}
  S.monde=sv;

  /* --- la foule qui traverse ---
     Elle passe d'abord : on la peint avant lui pour qu'il reste devant.
     Peinte apres, elle le recouvrait a l'instant meme ou il tombe, et
     l'on ne voyait pas la seule chose qu'il y avait a voir. */
  if(f>=ZF.foule&&f<ZF.genoux+46){
    const u=f-ZF.foule;
    ENCRE=ENC;
    ZF_FOULE.forEach(p=>{
      const x=p.d+u*p.v;
      if(x<-70||x>760)return;
      cx.globalAlpha=.90;
      dessinerEtre(x,PIED_S+p.y,p.t,"course",tick+p.ph,1,p.s,.3);
      cx.globalAlpha=1})}

  /* --- lui : il marche, on le bouscule, il tourne, il tombe --- */
  const rel=av(ZF.releve,ZF.releve+22);
  const gen=av(ZF.genoux,ZF.genoux+12);
  /* ══════ la chute ══════
     Elle se lit dans ZF_CHUTE, une image a la fois. Il n'y a rien a
     interpoler : la pose change d'un dessin a l'autre, franchement, et
     c'est exactement ce qu'on veut voir. Les quatorze lignes tombent pile
     entre la bousculade et les genoux (272 - 258 = 14), donc la derniere
     image de la feuille est suivie immediatement de la pose a terre. */
  let po="marche", tour=0, sx=1, sy=1, dx=0, haut=0;
  const iC=f-ZF.bouscule;
  if(iC>=0&&iC<ZF_CHUTE.length){
    const K=ZF_CHUTE[iC];
    po=K.p;tour=K.a;sx=K.sx;sy=K.sy;dx=K.dx;haut=K.h}
  else if(f>=ZF.genoux&&f<ZF.releve){
    /* a terre : il se remet sur les genoux, encore verse du meme cote */
    po="priere";tour=.55-gen*.41;haut=11;dx=30}
  else if(f>=ZF.releve){
    po=rel<.55?"touche":"garde";tour=.14*(1-rel);haut=11*(1-rel);dx=30}
  const hx=300+dx, hy=PIED_S-haut;
  /* Tant que ce sont des hommes qui dansent, tout le monde est peint a
     l'encre claire : c'est une nuit eclairee par en dessous, les gens y
     sont des silhouettes lumineuses. Le jeu, lui, garde l'encre noire pour
     ses figures meme en monde inverse (voir le rendu de la route) — donc
     ce blanc n'appartient qu'a la fete des vivants, et le noir revient
     avec les masques. La bascule se lit alors aussi sur les corps, et pas
     seulement sur la lumiere. */
  ENCRE=ENC;
  /* les traits de vitesse passent DERRIERE lui : ils disent d'ou vient le
     coup, ils ne doivent pas manger la silhouette */
  if(iC>=2&&iC<=6)zfTraits(hx,hy-46,(iC-2)/5,7);
  cx.save();
  cx.translate(hx,hy);
  cx.rotate(tour);
  cx.scale(sx,sy);                      /* le poids, et rien d'autre */
  cx.translate(-hx,-hy);
  dessinerEtre(hx,hy,"samourai",po,tick,1,1.62,.3);
  cx.restore();
  /* la gerbe au sol, sur les images d'ecrasement et de rebond */
  if(iC>=9&&iC<=12)zfPoussiere(hx+8,PIED_S+2,(iC-9)/4);
  if(f>=ZF.genoux&&f<ZF.releve+12)
    zfEtourdi(hx,hy-76,
      Math.min(1,av(ZF.genoux,ZF.genoux+7))*(1-av(ZF.releve,ZF.releve+12)),tick);

  /* --- le premier plan de la fete ---
     La cinematique ne l'appelait pas : elle s'arretait a M.sol. On perdait
     les deux danseurs coupes par le bas du cadre et les braises d'avant-
     plan — c'est-a-dire tout ce qui dit qu'on est DEDANS et non devant. */
  {const s2=S.monde;S.monde=5;ENCRE=ENC;
   MONDES[5].avant&&MONDES[5].avant();S.monde=s2}

  /* ══════ le volet noir, suite et fin ══════
     Il se fermait en phase 1 et ne se rouvrait jamais : a l'image 150 on
     passait d'un ecran entierement noir a la fete en pleine lumiere, d'un
     seul coup. Le raccord existait dans le commentaire, pas dans le
     dessin. On le termine ici — meme biais, meme sens, il finit sa
     course — et la fete se decouvre derriere lui. */
  if(f<ZF.marche+8){
    const u=dou(av(ZF.ouvre,ZF.marche+8));
    const xr=W+40-u*(W+520);
    cx.fillStyle="#0a0810";
    cx.beginPath();
    cx.moveTo(-520,0);cx.lineTo(xr,0);
    cx.lineTo(xr-180,H);cx.lineTo(-700,H);
    cx.closePath();cx.fill()}

  /* ══════ 3 · le basculement ══════ */
  if(f>=ZF.noir&&f<ZF.flash){
    cx.fillStyle="#000";cx.fillRect(0,0,W,H)}
  if(f>=ZF.flash&&f<ZF.flash+7){
    const u=(f-ZF.flash)/7;
    cx.fillStyle="#fff";cx.globalAlpha=1-u*u;cx.fillRect(0,0,W,H);cx.globalAlpha=1}

  /* Le froid qui suit l'eclat. Il ne dure pas : le temps que les masques
     sortent du blanc, et la fete est redevenue celle du jeu. */
  if(f>=ZF.flash+4){
    const fr=1-av(ZF.flash+4,ZF.monstres+30);
    if(fr>0){cx.globalAlpha=fr*.42;cx.fillStyle="#090d1e";
      cx.fillRect(0,0,W,H);cx.globalAlpha=1}}

  /* --- eux. Les memes lanternes eclairent autre chose. --- */
  if(f>=ZF.monstres){
    const a=Math.min(1,av(ZF.monstres,ZF.monstres+16));
    /* Eux reprennent l'encre noire — celle du jeu. Les vivants etaient
       clairs, ceux-la sont des trous dans la nuit. Chacun recoit une lueur
       rouge dans le dos, sinon du noir sur du noir ne se lit pas. */
    [[96,"matsuoni",1.25,0],[188,"menki",1.15,22],[300,"kakou",1.1,41],
     [402,"chochin",1.2,9],[498,"saishu",1.25,58],[598,"menki",1.05,33]]
      .forEach(g=>{
        cx.globalAlpha=a*.17;tache(g[0],PIED_S-30,50*g[2],2.6,FE_RG);
        cx.globalAlpha=a;ENCRE=ENCRE_J;
        dessinerEtre(g[0],PIED_S+4,g[1],"menace",tick+g[3],-1,g[2],.25)});
    cx.globalAlpha=1}

  /* ══════ 4 · le titre ══════ */
  if(f>=ZF.titre){
    const u=Math.min(1,(f-ZF.titre)/20), s=Math.min(1,(ZF.fin-8-f)/20);
    const a=Math.min(u,s);
    cx.textAlign="center";
    /* sur la nuit, le titre se lit en clair */
    cx.globalAlpha=a*.95;cx.fillStyle="#e8dec5";
    cx.font='600 44px "Shippori Mincho",serif';cx.fillText("祭",W/2,150);
    cx.globalAlpha=a*.72;
    cx.font='600 15px "Shippori Mincho",serif';cx.fillText("LA NUIT DU FESTIVAL",W/2,176);
    cx.globalAlpha=a*.58;
    cx.font='11px system-ui,sans-serif';
    cx.fillText("On y danse jusqu'au matin. Certains ne sont pas venus danser.",W/2,202);
    cx.globalAlpha=1;cx.textAlign="left"}
  vignette()
}

function lancerZone(m,avant,quoi){
  if(m!==1&&m!==3&&m!==4&&m!==5&&!ZTITRE[m])return;
  ZONE.f=0;ZONE.monde=m;ZONE.avant=(avant===undefined?0:avant);
  ZONE.riz=quoi||"entree";
  /* Les trois premieres cinematiques partaient toujours de la route et y
     revenaient. Celle des rizieres se joue a la ferme : elle doit rendre
     le personnage la ou il etait, sinon on ressort au milieu du chemin. */
  ZONE.retour=(mode==="halte")?"halte":"route";
  bruit("region");mode="zone";majEcrans()
}
function finZone(){ZM=1;FE_JOIE=0;mode=ZONE.retour||"route";ZONE.retour=null;majEcrans();maj()}

