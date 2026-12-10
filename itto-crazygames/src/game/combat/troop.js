/* ---------- 隊 · la troupe ----------
   Une etape vaut deux a cinq hommes. Ils arrivaient un par un, chacun
   precede de sa marche : on passait plus de temps sur le chemin qu'au
   contact, et l'etape n'existait nulle part a l'ecran — on la lisait dans
   le cartouche, on ne la voyait jamais.
   Ils sont maintenant leves d'un bloc et postes ensemble sur la route, a
   quelques pas les uns des autres. On marche une fois pour rejoindre le
   groupe ; chaque mort ne coute plus que l'ecart jusqu'au suivant.
   Le combat, lui, ne change pas : on n'en affronte qu'un a la fois, celui
   qui vient. Les autres attendent leur tour, et on les voit attendre. */
const TROUPE=[];                         /* ceux qui n'ont pas encore leur tour */
const TR_LOIN=470;                       /* ou se poste le premier */
const TR_TETE=54;                        /* du premier au deuxieme */
const TR_ECART=46;                       /* et entre les suivants */
function troupeVider(){TROUPE.length=0}
/* Perimee des que la route repart de zero (region, succession, chargement) :
   leurs positions sont absolues, elles ne survivent pas a un ROUTE.d remis
   a plat. On refait le tirage plutot que de faire confiance. */
function troupePerimee(){
  if(!TROUPE.length)return true;
  const e=TROUPE[0].wx-ROUTE.d;
  return e<40||e>TR_LOIN+TR_ECART*7
}
function troupeLever(){
  TROUPE.length=0;
  const M=monde(), n=S.etpN||1, i0=S.etpI||0, d=ROUTE.d, X=enExtra();
  const TY=X?EXTRA_TYPES:M.types, BO=X?EXTRA_BOSSES:M.boss;
  /* Passe la vingtieme etape une bande peut compter quinze hommes. On
     resserre les rangs pour que le groupe tienne dans l'ecran plutot que
     de s'etirer hors champ — au-dela de sept, ils se recouvrent, et c'est
     tres bien ainsi : une bande n'est pas une file d'attente. */
  const ec=Math.min(TR_ECART,264/Math.max(1,Math.min(n-1,7)));
  for(let i=i0;i<n;i++){
    const k=i-i0, bo=((S.voie%5===0||extraMaitre())&&i===n-1)?1:0;
    const c=bo?BO[Math.floor(S.voie/5)%BO.length]
              :TY[Math.floor(Math.random()*TY.length)];
    TROUPE.push({nom:c[0],type:c[1],boss:bo,
      ech:(.93+Math.random()*.13)*Math.max(.80,1-k*.03),
      wx:d+TR_LOIN+(k?TR_TETE+(k-1)*ec:0),
      dy:k?((k%2)?5:-4):0,               /* on les decale un peu : une file se lit mal */
      ph:Math.floor(Math.random()*97)})}
}
/* Combien d'hommes se detachent du groupe d'un seul coup. Le masque vient
   toujours seul : il n'a besoin de personne. */
function frontTaille(){
  if(S.voie<EQ.frontDes||!TROUPE.length||TROUPE[0].boss)return 1;
  let libre=0;
  while(libre<TROUPE.length&&libre<3&&!TROUPE[libre].boss)libre++;
  if(libre<2)return 1;
  const r=Math.random();
  if(libre>=3&&r<EQ.front3)return 3;
  if(r<EQ.front3+EQ.front2)return 2;
  return 1
}

/* Ceux qui attendent. Ils sont derriere celui qui vient, donc peints
   avant lui, et un peu plus pales a mesure qu'ils s'eloignent. */
function dessinerTroupe(vent){
  for(let k=0;k<TROUPE.length&&k<9;k++){
    const a=TROUPE[k], ex=212+(a.wx-ROUTE.d);
    if(ex<-60||ex>W+90)continue;
    const c=Math.floor((tick+a.ph)/26)%4;
    const po=c===0?"souffle":(c===2?"poste":"garde");
    cx.globalAlpha=.90-k*.05;
    ombre(ex,PIED_E+a.dy,23*a.ech,.12);
    dessinerEtre(ex,PIED_E+a.dy,a.type,po,tick+a.ph,-1,a.ech,vent*.7);
    cx.globalAlpha=1}
}

function pondre(){
  if(!S.etpN)ouvrirEtape(S.voie||1);
  const GD=gardienIci();
  if(!enExtra()&&etpZoneBoss()&&GD&&!gardienFait(monde().id)){
    /* Il n'avance pas et il n'a pas de chrono : ce n'est pas une rencontre,
       c'est une porte. On la force ou l'on n'entre pas.
       Sa garde est fixe et lisible : un gardien ne se mesure pas a
       l'echelle des etapes, il se mesure au rythme. */
    const pv=gardienPv(GD), T0=GD.tiers[0];
    /* Une fauche coute une fraction fixe de la garde, pas degatsEnnemi() :
       a l'etape 300 celui-ci vaut plus de mille pour cent, le gardien
       tuait en un coup et la mesure n'avait alors aucun sens. */
    const dgt=gardeMax()*GD.dgt;
    E={nom:T0.nom,type:GD.types[0],pvMax:pv,pv,boss:1,zone:1,
       G:GD.tiers,GT:GD.types,reg:monde().id,M:GD.meca,Mdes:GD.mecaDes,sub:0,
       tier:0,suiv:0,rupt:0,attend:0,ry:null,esq:null,pare:0,elan:0,gros:0,
       fis:0,ouvert:0,
       phase:"poste",pt:T0.bPoste*60/T0.bpm*1.4,s:1,
       wx:ROUTE.d+520,portee:212,mort:0,t:1e9,ech:1,pose:"poste",hitT:0,rec:0,
       cad:99,att:99,dgt:dgt,atkT:0,charge:0};
    E.x=212+(E.wx-ROUTE.d);ROUTE.arret=false;
    E.ry=null;E.esq=null;SAUT.t=0;musDemarrer();troupeVider();
    note("The road goes no further. Someone still holds the post.");
    maj();return
  }
  if(troupePerimee())troupeLever();
  const k=frontTaille();
  const G=TROUPE.splice(0,k);            /* ceux qui se detachent du groupe */
  const A=G[0];                          /* celui de devant porte le combat */
  const boss=A.boss;
  /* dans une etape, les derniers sont les plus durs */
  const i0=S.etpI||0, den=S.etpN>1?S.etpN-1:1;
  const u=Math.min(1,i0/den);
  /* Un front ne fait qu'un adversaire : on additionne ce que chacun
     apporte, chacun avec son rang dans l'etape. */
  let pv=0, dgt=0;
  G.forEach((a,j)=>{
    const uj=Math.min(1,(i0+j)/den);
    const C2=cbt(a.type);
    pv +=EQ.pvBase*Math.pow(EQ.pvPas,S.voie-1)*(1+uj*EQ.pvMonte)*(a.boss?EQ.pvBoss:1);
    dgt+=degatsEnnemi(a.boss,uj)*(C2?C2.dgt:1)});
  if(k>1){pv*=EQ.frontPv;dgt*=EQ.frontDgt}
  pv*=extraPv()*(boss&&extraMaitre()?EXTRA_MAITRE:1);dgt*=extraDgt();   /* route sans fin */
  E={nom:A.nom,type:A.type,pvMax:Math.floor(pv),pv:Math.floor(pv),boss,s:1,
     compte:k,solo:A.nom,
     wx:A.wx,portee:boss?196:176,
     mort:0,t:boss?30+bonusChrono():0,ech:A.ech,pose:"menace",hitT:0,rec:0,
     cad:boss?EQ.cadBoss:EQ.cad,att:boss?ATT_1_BOSS:ATT_1,
     dgt:dgt,atkT:0};
  if(k>1){
    /* les autres se rangent a sa hauteur, un peu decales */
    E.front=G.slice(1).map((a,j)=>({type:a.type,nom:a.nom,
      ech:a.ech*(1-j*.02), dx:30+j*30, dy:(j%2)?5:-4,
      ph:Math.floor(Math.random()*97)}));
    E.nom=k===3?"Three abreast":"Two abreast";
  }
  /* le profil de la bete prime sur les valeurs communes */
  const C=cbt(A.type);
  if(C){E.cad=C.cad*(boss?1.15:1);
        E.portee=C.port;E.st=C.st;E.att=Math.min(E.att,C.cad*1.2)}
  E.x=212+(E.wx-ROUTE.d);ROUTE.arret=false;   /* le nouvel ennemi est encore loin */
  maj()
}
function num(n){n=Math.floor(n);
  if(n<1000)return""+n;
  const u=["k","M","G","T","P","E","Z","Y"];let i=-1;
  while(n>=1000&&i<7){n/=1000;i++}
  return(n<10?n.toFixed(2):n<100?n.toFixed(1):Math.floor(n))+u[i]}

function frapper(auto,montant){
  if(!E||E.mort||OFFRE.on)return;
  /* Pendant un passage on ne frappe pas : ni a la main, ni a l'auto-frappe,
     ni par les degats passifs. Seul le coup du passage lui-meme traverse,
     et il se signale. C'est ce qui repond a « on ne sait pas quand taper » :
     tant que les barres sont la, il n'y a rien d'autre a taper. */
  if(cineBloque()&&!QTE_COUP)return;
  /* le neuvieme : un coup a la main, et rien d'autre ne s'applique dessus
     — ni multiplicateur de phase, ni critique, ni aubaine */
  if(NEUF.on&&!auto&&montant===undefined&&E.boss&&ROUTE.arret){
    montant=E.pvMax/9; }
  if(!ROUTE.arret){                        /* on ne frappe pas ce qu'on n'a pas rejoint */
    if(!auto)ROUTE.boost=Math.min(ROUTE.vmax-ROUTE.v,ROUTE.boost+3.2);
    return
  }
  let d=montant!==undefined?montant:degClic();
  if(montant===undefined){
    if(!E.touche){E.touche=1;if(aRang("sang"))d*=1+aRang("sang")*.7}
    if(aRang("fortune")&&Math.random()<aRang("fortune")*.08)d*=2}
  const mg=(NEUF.on&&!auto&&E.boss)?1:multGardien(); d*=mg;
  E.pv-=d;
  planchePalier();          /* il ne descend pas pendant qu'il se fend */
  if(!auto){
    coupHeros(true);
    bruit(mg<.3?"fer":(d>degClic()*1.6?"crit":"lame"));
    if(mg<.3){                            /* on tape le fer, pas l'homme */
      for(let k=0;k<4&&eclabs.length<80;k++)
        eclabs.push({x:E.x-30+jx(10),y:PIED_E-74+jx(18),vx:-1.4+jx(1.6),
                     vy:-1.2+jx(1.2),r:.7+Math.random()*1.3,t:.7,col:OR})}
    if(degats.length<14)degats.push({x:E.x-16+jx(18),y:PIED_E-96+jx(14),
                                     v:d,t:1,faible:mg<.3})}
  else coupHeros(false);
  sangHeros();
  E.hitT=3;E.rec=(E.rec||0)+7;
  if(auto)bruit("touche");
  if(!auto&&tu()===TU_FRAPPE)tuAvancer(TU_VIVRE);   /* le geste, pas le clic */
  if(E.zone)verifPalier();               /* avant la mort : un palier prime */
  /* Le garde-fou de mort ne couvrait que la rupture. La phase fissure est
     venue apres et n'y avait jamais ete ajoutee : on pouvait donc le tuer
     au milieu de son propre passage, ce qui coupait le morceau et sautait
     l'animation d'armure. */
  if(E.pv<=0&&!(E.zone&&(E.rupt>0||E.phase==="fissure")))tuer()
}
function frapperJoueur(fact){
  /* On arrete le coup avant qu'il ne retire quoi que ce soit : bloquer
     seulement mourir() laisserait la barre de garde tomber a zero et
     l'affichage mentirait sur ce qui se passe. */
  if(bouclierActif()){E.atkT=5;coupEnnemi();bruit("fer");BOUCL.t=1;return}   /* le coup glisse sur le bouclier */
  const d=E.dgt*reduction()*(fact===undefined?1:fact);
  S.vie=Math.max(0,S.vie-d);
  E.atkT=5;coupEnnemi();bruit("garde");
  poseF=["touche","touche","touche","garde"];
  degats.push({x:222,y:PIED_S-104,v:Math.round(d),t:1,mal:1});
  for(let i=0;i<6&&eclabs.length<80;i++)
    eclabs.push({x:236+jx(16),y:PIED_S-70+jx(26),vx:jx(3.4),vy:-1.2+jx(2.2),
                 r:1.2+Math.random()*2.4,t:1});
  if(S.vie<=gardeMax()*.25&&S.vie>0&&!S.alerte){S.alerte=1;note("Your guard gives way.")}
  if(S.vie>gardeMax()*.5)S.alerte=0;
  if(S.vie<=0)mourir()
}
function mourir(){
  /* Tomber vaut la moitie d'un retrait choisi — mais jamais rien : sans ce
     plancher, mourir tot ne laissait aucun honneur et la lignee tournait
     en rond, chaque generation refaisant exactement la precedente. */
  const g=Math.max(S.voie>=4?1:0,Math.floor(gainRetraite()/2));
  bruit("chute");svMarque();
  if(tu()===TU_VIVRE)tuAvancer(TU_VILLAGE);
  note(I18N.T("You fall at stage {0}. The blade outlives you.",S.voie));
  offreFin("combat",g)                   /* se relever ou doubler l'or, puis la relève */
}
