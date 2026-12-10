/* ---------- boucle ---------- */
const FPS=12, DT=1/FPS;
let tick=0;
function pasBoucle(){
  if(window.CG_PAUSE||OFFRE.on)return;   /* une offre ouverte fige la scène */
  tick++;SEED=Math.floor(tick/2)*977;R=rng(SEED);

  if(mode==="intro"){
    INTRO.f++;
    if(INTRO.f>=ACTE.titre){INTRO.f=ACTE.titre;mode="titre"}
    majCam();dessiner();majEcrans();return
  }
  if(mode==="titre"){majCam();dessiner();return}
  if(mode==="atelier"){majCam();dessiner();return}
  if(mode==="halte"){
    bougerHalte();majCam();dessiner();
    if(tick%2===0)maj();
    return
  }
  if(mode==="zone"){
    ZONE.f++;
    if(ZONE.monde===3){
      /* Le montage de la ferme est fixe : rien n'y avance. L'entree aux
         rizieres, elle, est une arrivee — le pays doit glisser sous lui,
         sinon il court sur place pendant quatre secondes. Il ralentit
         quand l'eau le previent, et s'arrete avant qu'ils se levent. */
      if(ZONE.riz!=="ferme"){
        const v=14*(1-borne2(ZONE.f,ZW.ronds-14,ZW.ronds+14));
        ROUTE.d+=v;ROUTE.ph+=v/FOULEE}
    }
    else if(ZONE.monde===5){
      /* Elle avancait sa route depuis la fonction de DESSIN, et n'avancait
         que ROUTE.d : ses jambes tournaient sur l'horloge de l'ecran
         pendant que le sol filait a une autre vitesse. On la mene d'ici,
         comme les autres, et la foulee suit la distance. Elle avance aussi
         dans la fete : il y entre au pas, il n'y arrive pas tout fait. */
      const F=ZONE.f;
      const v=(F<ZF.ouvre)?((F<ZF.arret||F>=ZF.repart)?14:0)
                          :((F<ZF.bouscule)?5:0);
      ROUTE.d+=v;ROUTE.ph+=v/FOULEE}
    else if(ZONE.monde===4){if(ZONE.f<ZC.ralenti+10){ROUTE.d+=14;ROUTE.ph+=14/FOULEE}}
    else if(ZONE.monde!==1||ZONE.f<ZO.points+13){ROUTE.d+=14;ROUTE.ph+=14/FOULEE}
    const duree=ZONE.monde===1?ZO.fin:
                (ZONE.monde===3?(ZONE.riz==="ferme"?ZR.fin:ZW.fin):
                (ZONE.monde===4?ZC.fin:(ZONE.monde===5?ZF.fin:ZA.fin)));
    if(ZONE.f>=duree){finZone();return}
    majCam();dessiner();return
  }
  if(mode==="succession"){
    SUCC.f++;
    if(SUCC.f>=SA.fin){finSuccession();return}
    majCam();dessiner();return
  }
  avancerRoute();
  if(mode==="champ"){bougerChamp();dessinerChamp();
    if(tick%2===0)maj();return}
  if(mode==="village"){if(!BOU.ouvert&&!ARB.ouvert)bougerPJ();
    if(PJ.tx!==null&&Math.abs(PJ.tx-PJ.x)>6)bruit("pas");
    if(puitsCD>0)puitsCD=Math.max(0,puitsCD-DT)}
  if(S.benediction>0)S.benediction--;
  if(soinSec()>0&&S.vie<gardeMax())S.vie=Math.min(gardeMax(),S.vie+soinSec()*DT);
  if(poseF.length)pose=poseF.shift();
  else if(mode==="route"&&!ROUTE.arret)pose="course";
  else pose=(Math.floor(tick/17)%3===0)?"souffle":"garde";
  if(E&&!E.mort){
    if(E.zone){
      /* La fauche se joue en trois temps au lieu d'une image tenue :
         il leve encore, il abat, il finit bras tendu. */
      E.pose=E.rupt>0?"rupture":
             (E.phase==="fissure"?(tick%16<9?"rupture":"touche"):
             (E.phase==="nagi"?POSE_FAUCHE[
                Math.min(POSE_FAUCHE.length-1,
                         Math.floor(nagiU()*POSE_FAUCHE.length))]
               : (E.phase==="suki"&&E.pare?"pare"
                 :(ROUTE.arret?E.phase:"poste"))));
      E.nom=gt().nom;
      if(E.hitT>0)E.hitT--;if(E.atkT>0)E.atkT--;E.rec=(E.rec||0)*.62}
    else if(!ROUTE.arret)E.pose=(Math.floor(tick/23)%2===0?"menace":"garde");
    /* Son geste passe avant sa douleur : sous nos coups il etait tout le
       temps « touche », et l'on ne voyait jamais partir le sien. */
    else if(E.atkT>0)E.pose="frappe";
    else if(E.charge>0)E.pose=E.type==="archer"?"tire":"menace";
    else if(E.hitT>0)E.pose="touche";
    else E.pose=E.type==="archer"?"tire":(Math.floor(tick/19)%3===0?"menace":"garde");
    if(!E.zone){if(E.hitT>0)E.hitT--;if(E.atkT>0)E.atkT--;E.rec=(E.rec||0)*.62;
      if(E.frap>0)E.frap--}
  }

  degats=degats.filter(d=>(d.y-=2.6,d.t-=.055,d.t>0));
  eclabs=eclabs.filter(s=>(s.x+=s.vx,s.y+=s.vy,s.vy+=.36,s.t-=.045,s.t>0));
  svHorloge();
  majPeinture();majPatrouille();majRafale();majDrop();majFrag();majMusique();
  camGardien();majCam2();majCine();
  if(SAUT.t>0)SAUT.t--;
  if(coupCD>0)coupCD--;

  dessiner();
  if(tick%2===0)maj();
}
/* la route : l'ennemi approche, ou l'on se bat */
function avancerRoute(){
  majRituels();
  if(!E)pondre();
  else if(E.mort){E.mort--;if(!E.mort)pondre()}
  else{
    const ecart=E.wx-ROUTE.d;
    majRegion();majButin();majHalte();
    if(!E||mode!=="route")return;   /* on vient d entrer dans une station */
    if(ecart>E.portee){                    /* voyage : le monde defile */
      const vit=(ROUTE.v+ROUTE.boost)*(1+aRang("foulee")*.18);
      ROUTE.d+=Math.min(vit,ecart-E.portee);
      ROUTE.ph+=vit/FOULEE;                 /* la foulee suit la vitesse reelle */
      ROUTE.boost=Math.max(0,ROUTE.boost-.55);
      ROUTE.arret=false
    }else{
      ROUTE.boost=0;                                 /* rencontre : on s'arrete et on se bat */
      ROUTE.arret=true;
      const d=dps()*DT; if(d>0)frapper(true,d);
      if(E.zone){majGardien();if(E.rupt>0)E.charge=0}
      else if(mode==="route"&&S.voie>=ETAPE_DEGATS){
        E.att-=DT;
        /* le temps ou l'on voit venir : il vaut tout le reste, et il
           est propre a chaque bete — une charge de taureau s'annonce
           une seconde a l'avance, un loup a peine trois images */
        const Ct=cbt(E.type), tel=Ct?Ct.tel:CHARGE;
        E.charge=E.att<tel?1-Math.max(0,E.att)/tel:0;
        if(E.att<=0){E.att=E.cad;E.charge=0;E.frap=9;attaqueEffet();
          frapperJoueur()}
      }else if(!E.zone)E.charge=0;
      if(E.boss&&!E.zone){E.t-=DT;if(E.t<=0){echouer();return}}   /* echouer() vide E : sortir avant de le relire */
    }
    E.x=212+(E.wx-ROUTE.d)
  }
}
setInterval(pasBoucle,1000/FPS);

function dessiner(){
  dessinerScene();
  if(mode!=="intro"&&mode!=="titre"&&mode!=="succession"&&mode!=="zone"&&mode!=="atelier"){
    majJauge();
    if(!ARB.ouvert&&!BOU.ouvert)dessinerJauge();
    medaillon();dessinerVoie();dessinerBoutique();
    if(BOU.ouvert)tuVoileScene()}
}
function dessinerScene(){
  repere();
  if(mode==="champ"){dessinerChamp();return}
  cx.clearRect(0,0,W,H);
  majCam();
  if(mode!=="route"){INV=0;PAPIER=PAPIER_J;ENCRE=ENCRE_J;cx.drawImage(pap,0,0,W,H)}
  if(mode==="halte"){dessinerHalte();return}
  if(mode==="zone"){dessinerZone();return}
  if(mode==="succession"){dessinerSuccession();return}
  if(mode==="intro"||mode==="titre"){dessinerIntro();return}
  if(mode==="atelier"){dessinerAtelier();return}
  if(mode==="village"){dessinerVillage();vignette();return}
  const v=VENT();
  /* 寄り · pendant un passage, le cadre avance. Quatorze pour cent, pas
     plus : au-dela on perd le sol et le joueur ne sait plus ou il se
     tient. C'est un resserrement, pas un gros plan. Il englobe le decor
     et les cercles du passage — sinon on viserait a un endroit et l'on
     verrait a un autre. Les barres, elles, restent dehors. */
  cx.save();
  if(CIN.u>.01&&cinZoom()>0){const zo=1+CIN.u*cinZoom();
    cx.translate(CIN.x,CIN.y);cx.scale(zo,zo);cx.translate(-CIN.x,-CIN.y)}
  decorRoute();
  ENCRE=ENCRE_J;                       /* les figures gardent l'encre noire */
  planFixe(()=>{
    const fente=pose==="frappe"?22:pose==="suivi"?13:pose==="arme"?-6:0;
    if(INV){
      campVisible().forEach((a,k)=>halo(212-64-k*44,PIED_S-44,34,46));
      halo(212+(pose==="frappe"?22:0),PIED_S-50,46,60);
      if(E&&E.x<W+90)halo(E.x,PIED_E-50,42*E.ech*(E.boss?1.3:1),56*E.ech*(E.boss?1.3:1))
    }
    dessinerEmbranchement();             /* pose sur le chemin, sous les figures */
    ombre(212+fente*.6,PIED_S,27,.20);
    if(E&&E.x<W+90)ombre(E.x,PIED_E,25*E.ech*(E.boss?1.4:1),.17);
    if(HALTE.actif){const hx=212+(HALTE.wx-ROUTE.d);
      /* depuis la route on ne devine que le lieu : pour le bosquet, un mur d'encre */
      if(hx>-520&&hx<W+520){
        const ouv=ouvertureHalte();
        decorStation(o=>212+(HALTE.wx+o-ROUTE.d),Math.pow(ouv,3),ouv)}}
    dessinerButin();dessinerDrop();
    dessinerCamp(ROUTE.arret,v);
    dessinerFrag();
    dessinerTroupe(v);                   /* le reste du groupe, derriere */
    if(E&&E.zone&&E.rupt>0&&!E.mort)dessinerRupture();
    else if(E&&!E.mort){
      /* le front : ils frappent ensemble, donc ils prennent la meme pose,
         seule la phase du souffle les separe */
      if(E.front)E.front.forEach((m,j)=>{
        const mx=E.x+E.rec+m.dx;
        cx.globalAlpha=.94-j*.04;
        ombre(mx,PIED_E+m.dy,24*m.ech,.15);
        dessinerEtre(mx,PIED_E+m.dy,m.type,E.pose,tick+m.ph,-1,m.ech,v*.7);
        cx.globalAlpha=1});
      dessinerEtre(E.x+E.rec,PIED_E,E.type,E.pose,tick,-1,E.ech,v*.7)}
    else if(E&&E.zone&&E.mort)gardienChute();
    dessinerRemous();voileBlanc();dessinerFissures();dessinerEsquive();
    dessinerRythme();dessinerEclat();dessinerRituels();
    auraCharge();
    if(E&&!E.mort&&E.hitT>0)
      entaille(E.x+E.rec-4,PIED_E-52*E.ech*(E.boss?1.5:1),E.ech*(E.boss?1.4:1),3-E.hitT);
    dessinerPeinture();
    /* le bond d'esquive : il recule et se souleve, puis retombe */
    let sx=0, sy=0;
    if(SAUT.t>0){const u=1-SAUT.t/22;
      sx=-Math.sin(u*Math.PI)*30; sy=-Math.sin(u*Math.PI)*34}
    if(SAUT.t>0){cx.globalAlpha=.16;
      tache(212+fente,PIED_S+2,15+sy*.2,1.6,ENCRE);cx.globalAlpha=1}
    guerrier(212+fente+sx,PIED_S+sy,"samourai",
             SAUT.t>0?"course":pose,
             pose==="course"?ROUTE.ph:tick,1,1,v);
    dessinerBouclier(212+fente+sx,PIED_S+sy);
    eclabs.forEach(s=>{cx.globalAlpha=Math.max(0,s.t*.85);
      if(s.col){tache(s.x,s.y,s.r,.5,s.col);cx.globalAlpha=1;return}
      tache(s.x,s.y,s.r,.7,ROUGE)});
    cx.globalAlpha=1;
    cx.font='600 16px "Shippori Mincho",serif';cx.textAlign="center";
    degats.forEach(d=>{cx.globalAlpha=Math.max(0,d.t);
      if(d.faible)cx.globalAlpha=Math.max(0,d.t*.42);
      cx.fillStyle=d.or2?OR:((d.or||d.mal)?ROUGE:ENCRE);
      cx.fillText(d.mal?("−"+d.v+" %"):
        (d.or2?("刀 "+num(d.v)+" 銭"):((d.or?"+":"")+num(d.v)+(d.or?" 銭":""))),d.x,d.y)});
    cx.globalAlpha=1});
  avantPlanRoute();
  cx.restore();
  dessinerBarres();
  banniereStation();cartouche()
}
