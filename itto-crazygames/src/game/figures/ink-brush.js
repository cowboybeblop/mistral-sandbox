/* ═══════════════════════════════════════════════════════════════════════
   墨 · COUCHE « FIGURE »
   Le moteur remplit des aplats. Cette couche ne change aucune forme :
   elle ajoute ce qui manque pour qu'un aplat devienne une figure.

   Regle unique : le noir reste noir. Tout le detail nait du blanc
   reserve — comme sur une estampe, ou l'on ne peut rien poser sur
   l'encre, seulement l'epargner.

   Cinq passes, dans l'ordre de lecture :
     1. cerne     · un liseré de papier detache ce qui est devant
     2. valeur    · les membres du fond sont dilues
     3. reserves  · plis, lacage, col, œil : le detail interne
     4. attaque   · la queue seche du pinceau aux ourlets
     5. accent    · un seul point de couleur, et l'appui au sol
   ═══════════════════════════════════════════════════════════════════════ */

const FIG={
  on:1,
  cerne:.46,     /* largeur du liseré clair, en unites d'echelle */
  cerneMax:1.15,  /* ... plafonnee : au-dela, la figure se decoupe  */
  loin:.74,      /* valeur des membres qui sont derriere le corps  */
  reserve:.26,   /* opacite des blancs internes                    */
  grain:1,       /* encre seche au bas du vetement                 */
  frange:1,      /* poils de pinceau sous l'ourlet                 */
  appui:1,       /* contact au sol                                */
  brosse:1,      /* passe de tampon (sec + ombre portee + bave)   */
  sec:.26,       /* combien d'encre le pinceau a deja perdu       */
  bave:.09,      /* debord humide autour de la silhouette         */
  porte:.08      /* ombre portee, tiree de la silhouette          */
};

/* ---------- 1. le cerne ------------------------------------------------
   On repeint le contour en papier juste avant de remplir en encre : la
   moitie exterieure du trait reste visible et decolle la piece de ce
   qu'il y a dessous. C'est la seule facon de faire lire un bras sur un
   torse quand les deux sont du meme noir. */
let CERNE=0;
const _forme=forme, _ligne=ligne, _tache=tache;

forme=function(pts,amp,col){
  if(!CERNE)return _forme(pts,amp,col);
  const a=amp||1, q=[];
  for(let i=0;i<pts.length;i++)q.push([pts[i][0]+jx(a),pts[i][1]+jx(a)]);
  cx.beginPath();
  for(let i=0;i<q.length;i++)i?cx.lineTo(q[i][0],q[i][1]):cx.moveTo(q[i][0],q[i][1]);
  cx.closePath();
  cx.strokeStyle=PAPIER;cx.lineWidth=CERNE;cx.lineJoin="round";cx.lineCap="round";
  cx.stroke();
  cx.fillStyle=col||ENCRE;cx.fill()
};
ligne=function(pts,ep,amp,col){
  if(CERNE&&col!==PAPIER)_ligne(pts,ep+CERNE,amp,PAPIER);
  _ligne(pts,ep,amp,col)
};
tache=function(x,y,r,amp,col){
  if(CERNE&&col!==PAPIER)_tache(x,y,r+CERNE*.5,amp,PAPIER);
  _tache(x,y,r,amp,col)
};
/* dessiner sans cerne ni reserve : pour les blancs eux-memes */
function figNet(fn){const c=CERNE;CERNE=0;fn();CERNE=c}
function figPale(a,fn){const g=cx.globalAlpha;cx.globalAlpha=g*a;fn();cx.globalAlpha=g}

/* ---------- 3. les reserves -------------------------------------------- */

/* plis du hakama : trois fuseaux qui partent de l'obi et meurent a l'ourlet */
function figPlis(S,e,n){
  figNet(()=>figPale(FIG.reserve,()=>{
    const a0=cx.globalAlpha;
    const h=S.hanche, g=S.gnD, c=S.chD;
    for(let k=0;k<(n||3);k++){
      const u=(k+.5)/(n||3)-.5+jx(.06);
      const f=.62+R()*.38;                       /* chacun meurt a sa hauteur */
      cx.globalAlpha*= .55+R()*.75;
      const bx0=h[0]+u*10*e, by0=h[1]+3*e;
      const bx1=c[0]+u*14*e, by1=c[1]-1*e;
      _forme(tube([[bx0,by0],
                   [bx0+(bx1-bx0)*.5+u*2.5*e, by0+(by1-by0)*.5],
                   [bx0+(bx1-bx0)*f, by0+(by1-by0)*f]],
                  [Math.min(.9,.36*e),Math.min(1.6,.72*e),.08]),.20,PAPIER);
      cx.globalAlpha=a0}
  }))
}

/* kusazuri : les tassettes lamellaires. Un homme en armure n'a pas de
   plis — il a des bandes horizontales qui se recouvrent. Leur donner des
   plis de tissu, c'etait deshabiller le gardien. */
function figKusazuri(S,e,lg,n){
  figNet(()=>figPale(FIG.reserve*.8,()=>{
    const h=S.hanche, c=S.chD, w=Math.min(1.2,.42*e);
    for(let k=0;k<(n||3);k++){
      const t=(k+1)/((n||3)+1);
      const y=h[1]+(c[1]-h[1])*t+2*e;
      const x=h[0]+(c[0]-h[0])*t;
      const l=lg*e*(.86-t*.10);
      _forme([[x-l*.78,y],[x+l*.92,y-.6*e],
              [x+l*.92,y-.6*e+w],[x-l*.78,y+w]],.22,PAPIER)}
  }))
}

/* odoshi : le lacage des lamelles. Quatre points par rang, deux rangs. */
function figOdoshi(S,e,rangs){
  figNet(()=>figPale(FIG.reserve*.55,()=>{
    [[S.epG,-1],[S.epD,1]].forEach(p=>{
      const q=p[0],d=p[1];
      const w=Math.min(1.0,.42*e);           /* le point garde sa taille a l'ecran */
      for(let r=0;r<(rangs||2);r++){
        const y=q[1]+(2.6+r*5.4)*e;
        for(let k=0;k<4;k++){
          const x=q[0]+d*(1.4+k*2.1)*e;
          _forme([[x,y],[x+d*w,y],[x+d*w,y+w*1.5],[x,y+w*1.5]],.10,PAPIER)}}})
  }))
}

/* mune-ita : la plaque de poitrine, une seule ligne qui casse le torse */
function figPoitrine(S,e){
  figNet(()=>figPale(FIG.reserve*.55,()=>{
    const c=S.cou,o=S.obi;
    _ligne([[c[0]+3.6*e,c[1]+6*e],[o[0]+6.4*e,o[1]-4*e]],.75*e,.25,PAPIER)
  }))
}

/* le pli du coude : la manche ne tombe pas droit */
function figManche(b,c,e){
  figNet(()=>figPale(FIG.reserve*.8,()=>{
    const dx=c[0]-b[0],dy=c[1]-b[1],n=Math.hypot(dx,dy)||1;
    _ligne([[b[0]-dy/n*3.4*e,b[1]+dx/n*3.4*e],
            [b[0]+dy/n*1.0*e,b[1]-dx/n*1.0*e]],.85*e,.30,PAPIER)
  }))
}

/* l'œil reserve et l'arete eclairee de la machoire.
   C'est le seul endroit du corps ou l'on cherche quelqu'un : sans lui,
   la tete n'est qu'un bloc. */
function figVisage(S,e,r,brut){
  const x=S.tete[0], y=S.tete[1], Rr=(r||5.4)*e;
  figNet(()=>{
    figPale(.80,()=>_forme([[x+.30*Rr,y-.40*Rr],[x+.76*Rr,y-.30*Rr],
                         [x+.72*Rr,y-.10*Rr],[x+.34*Rr,y-.16*Rr]],.14,PAPIER));
    _tache(x+(brut?.58:.52)*Rr, y-.24*Rr, .11*Rr, .08);      /* la pupille */
    figPale(.14,()=>_ligne([[x+.92*Rr,y-.04*Rr],[x+.76*Rr,y+.40*Rr],
                         [x+.30*Rr,y+.66*Rr]],.8*e,.20,PAPIER))  /* la machoire */
  })
}

/* ---------- 4. l'attaque du pinceau ------------------------------------
   Sous l'ourlet, trois a cinq poils qui se separent et s'effilent. Le
   moteur coupait le vetement net : c'est ce bord droit qui faisait
   « decoupage ». */
/* Les poils suivent le bord arriere de la jambe avant — le meme contour
   que jambeH trace, sinon ils flottent a cote du vetement. */
function figFrange(S,e,n,lg,jupe){
  const A=[S.hanche[0]-7.6*e, S.hanche[1]],
        B=[S.gnD[0]-8.2*e,    S.gnD[1]],
        C=[S.chD[0]-jupe*.78*e, S.chD[1]+2*e];
  for(let k=0;k<n;k++){
    const t=.50+(k+R()*.6)/n*.52;
    const p=t<.5?[A[0]+(B[0]-A[0])*t*2, A[1]+(B[1]-A[1])*t*2]
                :[B[0]+(C[0]-B[0])*(t-.5)*2, B[1]+(C[1]-B[1])*(t-.5)*2];
    const L=lg*e*(.30+R()*.55);
    _forme(tube([[p[0]+1.2*e,p[1]],
                 [p[0]-L*.55+jx(.5*e), p[1]+L*.34],
                 [p[0]-L+jx(.9*e),     p[1]+L*.66]],[Math.min(1.6,.85*e),Math.min(.8,.40*e),.04]),.18)}
}

/* encre seche : le pinceau se vide en bas du vetement et laisse passer
   le papier. Trois eclats suffisent — c'est ce qui evite l'aplat de
   vinyle sur les grandes surfaces noires. */
function figGrain(S,e,lg){
  if(!FIG.grain)return;
  figNet(()=>figPale(.34,()=>{
    const h=S.hanche;
    for(let k=0;k<7;k++){
      const u=R()*2-1;
      const x=h[0]+u*lg*.8*e, y=h[1]+(9+R()*13)*e;
      _forme(tube([[x,y],[x+jx(1.4*e),y+(1.4+R()*2.6)*e]],[.45*e,.10]),.2,PAPIER)}
  }))
}

/* l'arete eclairee de l'epaule : une figure sans lumiere n'a pas de volume */
function figEpaule(S,e){
  figNet(()=>figPale(FIG.reserve*.75,()=>{
    const q=S.epD;
    _ligne([[q[0]-2.0*e,q[1]+3.4*e],[q[0]+1.0*e,q[1]+1.6*e],
            [q[0]+4.6*e,q[1]+3.0*e]],Math.min(1.5,.7*e),.25,PAPIER)
  }))
}

/* ---------- 5. accent et appui ----------------------------------------- */

/* Il y avait ici un sageo — le cordon de la saya, en rouge, pose comme
   seul point de couleur de la figure. A l'echelle du jeu il ne se lisait
   pas comme un cordon mais comme une equerre rouge accrochee a la hanche,
   et personne ne pouvait deviner ce que c'etait. Un accent qu'il faut
   expliquer n'est pas un accent : on l'a retire. */
/* le nœud d'obi, dans le dos */
function figNoeud(S,e){
  const o=S.obi;
  _forme([[o[0]-8.5*e,o[1]-3.2*e],[o[0]-3.5*e,o[1]-4.4*e],
          [o[0]-2.5*e,o[1]+3.0*e],[o[0]-9.5*e,o[1]+4.0*e]],.45)
}
/* l'appui : un contact net sous les pieds, une trainee molle derriere */
function figAppui(e){
  cx.save();
  cx.fillStyle=ENCRE;cx.globalAlpha=.50;
  cx.beginPath();cx.ellipse(1*e,1.2*e,8.5*e,1.9*e,0,0,7);cx.fill();
  cx.globalAlpha=.16;
  cx.beginPath();cx.ellipse(-4*e,1.8*e,17*e,3.4*e,0,0,7);cx.fill();
  cx.restore()
}

/* ---------- 6. la brosse ------------------------------------------------
   Tout ce qui precede se dessine d'abord dans un tampon. On s'en sert
   pour deux choses que l'on ne peut pas faire forme par forme :
     — manger un peu de noir au hasard, pour que le pinceau ait l'air
       de s'etre vide sur un papier qui gratte ;
     — ecraser la silhouette au sol et en faire une vraie ombre portee,
       de la forme du corps et non d'une ellipse.
   Un seul tampon partage, efface au rectangle utile : le cout tient. */
const figBUF=document.createElement("canvas");
figBUF.width=cx.canvas.width; figBUF.height=cx.canvas.height;
const figBX=figBUF.getContext("2d");
const figSEC=document.createElement("canvas");figSEC.width=96;figSEC.height=96;
(function(){const s=figSEC.getContext("2d"), r=rng(23);
  for(let i=0;i<1500;i++){s.fillStyle="rgba(0,0,0,"+(r()*.55).toFixed(2)+")";
    s.fillRect(r()*96,r()*96,1,r()<.25?2:1)}
  for(let i=0;i<70;i++){s.fillStyle="rgba(0,0,0,"+(.1+r()*.3).toFixed(2)+")";
    s.fillRect(r()*96,r()*96,4+r()*14,1)}})();
let figSECP=null;

function brosse(x,y,e,fn){
  if(figBUF.width!==cx.canvas.width||figBUF.height!==cx.canvas.height){
    figBUF.width=cx.canvas.width;figBUF.height=cx.canvas.height;figSECP=null}
  /* Le tampon n'herite pas du repere. Au village et aux champs, la camera
     translate le contexte : sans recopier la matrice, la figure partait se
     dessiner mille pixels hors du tampon et disparaissait de l'ecran.
     On peint donc dans le meme repere que la scene, et l'on compose a plat. */
  const M=cx.getTransform();
  const px=M.a*x+M.c*y+M.e, py=M.b*x+M.d*y+M.f;   /* ou le pied tombe, a l'ecran */
  const s=Math.hypot(M.a,M.b)||1;                 /* l'echelle du plan */
  /* Le rectangle utile partait du pied en supposant deux choses : que le
     corps monte, et que rien ne depasse de beaucoup sur les cotes. Les
     deux etaient fausses — une naginata se faisait couper la pointe, et un
     reflet, dessine la tete en bas, tombait entierement hors du tampon.
     On prend donc les quatre coins de la boite locale et on les passe par
     la matrice. Ca vaut pour n'importe quel repere : retourne, incline, a
     l'echelle qu'on veut. */
  const RX=175*e, HY=185*e, BAS=22*e;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  [[-RX,-HY],[RX,-HY],[-RX,BAS],[RX,BAS]].forEach(c=>{
    const X=M.a*(x+c[0])+M.c*(y+c[1])+M.e, Y=M.b*(x+c[0])+M.d*(y+c[1])+M.f;
    if(X<x0)x0=X; if(X>x1)x1=X; if(Y<y0)y0=Y; if(Y>y1)y1=Y});
  x0=Math.max(0,Math.floor(x0));x1=Math.min(figBUF.width, Math.ceil(x1));
  y0=Math.max(0,Math.floor(y0));y1=Math.min(figBUF.height,Math.ceil(y1));
  if(x1<=x0||y1<=y0)return;                       /* hors champ : rien a peindre */
  figBX.setTransform(1,0,0,1,0,0);
  figBX.clearRect(x0,y0,x1-x0,y1-y0);
  figBX.setTransform(M.a,M.b,M.c,M.d,M.e,M.f);
  const sav=cx; cx=figBX; fn(); cx=sav;            /* tout part dans le tampon */
  figBX.setTransform(1,0,0,1,0,0);

  if(FIG.sec>0){                                  /* on vide le pinceau */
    if(!figSECP)figSECP=figBX.createPattern(figSEC,"repeat");
    figBX.save();figBX.globalCompositeOperation="destination-out";
    figBX.globalAlpha=FIG.sec;figBX.fillStyle=figSECP;
    figBX.fillRect(x0,y0,x1-x0,y1-y0);figBX.restore()}

  cx.save();
  cx.setTransform(1,0,0,1,0,0);                   /* le tampon se pose a l'ecran */

  if(FIG.porte>0){                                /* l'ombre a la forme du corps */
    cx.save();cx.globalAlpha=FIG.porte;
    cx.translate(px-6*e*s,py);cx.transform(1,0,.52,.15,0,0);cx.translate(-px,-py);
    cx.drawImage(figBUF,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);
    cx.restore()}

  if(FIG.bave>0){                                 /* l'encre bave sur le papier */
    cx.globalAlpha=FIG.bave;
    for(let k=0;k<4;k++){
      const dx=k<2?(k?1:-1):0, dy=k<2?0:(k===2?1:-1);
      cx.drawImage(figBUF,x0,y0,x1-x0,y1-y0,x0+dx,y0+dy,x1-x0,y1-y0)}
    cx.globalAlpha=1}

  cx.drawImage(figBUF,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);
  cx.restore()
}

/* ---------- 2. + assemblage : guerrier() repasse ici -------------------
   Meme signature, meme squelette, memes poses. On n'a change que
   l'ordre des valeurs et ce qu'on pose entre deux pieces. */
const _guerrier=guerrier;

guerrier=function(x,y,type,pose,t,dir,echMul,vent,angArme){
  if(!FIG.on)return _guerrier(x,y,type,pose,t,dir,echMul,vent,angArme);
  const A=ARCH[type],p=POSES[pose]||POSES.garde;
  const e=A.ech*(echMul||1);
  const marche=pose==="marche", courir=pose==="course";
  const resp=(pose==="garde"||pose==="souffle")?Math.sin(t*.42)*.9:0;
  const ph=t*(courir?1.15:.85);
  let mains=p.mains;
  if(marche||courir){
    const sw=-Math.cos(ph)*(courir?13:5);
    mains={D:[p.mains.D[0]+sw,p.mains.D[1]-Math.abs(sw)*(courir?.30:.22)],
           G:[p.mains.G[0]-sw,p.mains.G[1]-Math.abs(sw)*(courir?.30:.22)]}}
  const S2=squelette({ech:e,ep:A.ep,lean:p.lean+(courir?Math.sin(ph*2)*.18:0),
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
  const BLINDE=!!A.sode||A.tete==="kabuto"||A.tete==="sekikabuto";
  const C=Math.max(.55,Math.min(FIG.cerneMax,FIG.cerne*e));

  if(FIG.brosse)return brosse(x,y,e,function(){corps()});
  corps();return e;

  function corps(){
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  if(FIG.appui)figAppui(e);

  if(A.dos)A.dos(S2,e,vent);
  if(A.daisho)daisho(S2,e,degaine);

  /* --- le fond : bras et jambe de l'autre cote, dilues --- */
  /* Ce rendu-ci est une SECONDE implementation de guerrier() : celle qui
     tourne reellement en jeu (FIG.on vaut 1 par defaut), pendant que
     l'originale, ligne ~2142, ne sert plus que de repli — et c'est elle
     que le banc de montage extrait. Les points d'accroche ajoutes pour
     les gardiens n'avaient donc ete poses que d'un cote : le maitre de la
     boue apparaissait sans sa boue, celui du blizzard avec ses jambes au
     milieu de sa tourmente, et l'armure du general ne se voyait pas. Ils
     sont maintenant aux deux endroits, dans le meme ordre. */
  figPale(FIG.loin,function(){
    bras(S2.artG,S2.cdG,S2.mainG,e,A.manche||1);
    if(!A.sansJambes){
      const lgG=(courir?A.jupe*.54:(marche?A.jupe*.74:A.jupe))*.88;
      piedH(S2.chG,e,S2.paG);jambeH(S2.hanche,S2.gnG,S2.chG,e,lgG,A.dech)}});

  if(!A.sansJambes)bassin(S2,e);
  if(A.ceinture)A.ceinture(S2,e);

  /* --- le devant : tout ce qui suit est cerne --- */
  const lg=courir?A.jupe*.54:(marche?A.jupe*.74:A.jupe);
  /* Une jupe large englobe la jambe : la cerner dessinerait une fissure
     au milieu du vetement. On ne detache que les jambes qui se voient. */
  if(!A.sansJambes){
    CERNE=(A.jupe<=16||marche||courir)?C:0;
      piedH(S2.chD,e,S2.paD);jambeH(S2.hanche,S2.gnD,S2.chD,e,lg,A.dech);
    CERNE=0;
    if(BLINDE)figKusazuri(S2,e,lg,A.jupe>20?4:3);
    else figPlis(S2,e,A.jupe>18?3:2);
    figGrain(S2,e,A.jupe);
    if(FIG.frange&&!marche&&!courir&&!BLINDE){
      figFrange(S2,e,3+((A.dech||0)>3?1:0),2.2+(A.dech||0)*.9,lg)}}

  if(A.bas)A.bas(S2,e);                  /* la flaque, la tourmente */

  CERNE=C;
    torse(S2,e);
  CERNE=0;
  if(A.buste)A.buste(S2,e);              /* la cuirasse, l'armure de glace */
  figPoitrine(S2,e);
  figEpaule(S2,e);
  figNoeud(S2,e);

  if(A.sode){CERNE=C;sode(S2,e);CERNE=0;figOdoshi(S2,e,2)}

  CERNE=C;
    bras(S2.artD,S2.cdD,S2.mainD,e,A.manche||1);
  CERNE=0;
  figManche(S2.cdD,S2.mainD,e);

  /* --- l'arme : elle porte le geste, elle doit se detacher de tout --- */
  CERNE=C*.85;
  if(A.arme==="katana"&&!courir){
    if(pose==="frappe"){trainee(S2.artD[0],S2.artD[1],-1.9,.35,52*e,e);secousse(4)}
    lame(S2.mainD[0],S2.mainD[1],angA,46*e*(LAME_L[pose]!==undefined?LAME_L[pose]:1),e,
         type==="samourai"?laSkin():LAMES[0])
  }else if(A.arme==="couperet")couperet(S2,e,p.bras);
  else if(A.arme==="arc")arc(S2.mainG[0],S2.mainG[1],0,e,pose==="tire"?1:.35);
  else if(A.arme==="kanabo")kanabo(S2.mainD[0],S2.mainD[1],p.bras-.5,e);
  else if(A.arme==="naginata")naginata(S2,e,angA);
  else if(A.arme==="odachi")odachi(S2,e,angA);
  else if(A.arme==="brisee")lameBrisee(S2,e,angA);
  else if(typeof A.armeF==="function")A.armeF(S2,e,angA);
  else if(A.arme==="baton")baton(S2,e,p.bras);
  else if(A.arme==="balluchon")balluchon(S2,e,p.bras);
  else if(A.arme==="marteau")marteau(S2,e,p.bras);
  else if(A.arme==="balai")balaiA(S2,e,p.bras);
  CERNE=0;

  /* --- la tete --- */
  const rc=A.crane||5.4, DOS=pose&&pose.indexOf("dos")===0;
  CERNE=C*.55;                       /* juste de quoi decoller du col */
    _forme(tube([S2.cou,[S2.tete[0]-(DOS?0:.4)*e,S2.tete[1]+rc*.72*e]],[3.5*e,2.8*e]),.55);
  CERNE=0;
    if(DOS)craneDos(S2,e,rc);
    else{nuque(S2,e,rc);crane(S2,e,rc,A.profil);(COIFFE[A.tete]||chonmage)(S2,e,rc)}
  if(!DOS)figVisage(S2,e,rc,A.profil==="brut");

  if(A.meches&&!DOS){
    const mc=courir?"vol":(FOUET[pose]?"coup":"attache");
    meches(S2,e,rc,t,vent,mc,pose)}
  if(A.masque)A.masque(S2,e,rc);          /* 面 · meme accroche qu'au rendu brut */
  cx.restore()
  }
};

/* ---------- les corps sans squelette --------------------------------
   Les onis, les betes du col et les masques du festival ne passent pas
   par guerrier(). Ils recoivent le cerne et l'appui, rien de plus : leur
   detail interne est deja ecrit dans leur propre fonction. */
const _dessinerEtre=dessinerEtre;
const VOLE={onibi:1,chochin:1};              /* ceux qui ne touchent pas le sol */
dessinerEtre=function(x,y,type,pose,t,dir,echMul,vent,angArme){
  const C=CREA[type];
  if(!C||!FIG.on)return _dessinerEtre(x,y,type,pose,t,dir,echMul,vent,angArme);
  const e=C.ech*(echMul===undefined?1:echMul);
  const corps=function(){
    if(FIG.appui&&!VOLE[type]){
      cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
      figAppui(e*.75);cx.restore()}
    CERNE=Math.max(.55,Math.min(FIG.cerneMax,FIG.cerne*e*.6));
    _dessinerEtre(x,y,type,pose,t,dir,echMul,vent,angArme);
    CERNE=0};
  if(FIG.brosse&&!VOLE[type])return brosse(x,y,e,corps);
  corps()
};




