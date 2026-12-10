/* ---------- 始 · le demarrage ----------
   Dernier fichier du jeu : tout est defini, on branche les commandes,
   on recharge la partie et l'on choisit le premier ecran. */
$("passer").onclick=()=>{
  if(mode==="zone"){finZone();return}
  if(mode==="succession"){finSuccession();return}
  INTRO.f=ACTE.titre;mode="titre";majEcrans()};
/* Une fois qu'on est passe du titre a la route, on l'inscrit dans la
   partie : Sekigahara ne se raconte qu'une fois par ronin. */
function lancerJeu(){if(mode!=="titre")return;
  S.introVue=1;svMarque();
  /* 装 · on ne part pas sans savoir qui part */
  if(!S.look||!S.look.fait){atOuvrir("route",1);return}
  allerA("route");majEcrans()}
cv.addEventListener("click",lancerJeu);

/* on n'enregistre pas a chaque geste, mais on n'en perd jamais un a la fermeture */
addEventListener("beforeunload",()=>svSauver());
addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")svSauver()});
const SV_reprise=svDemarrer();

/* une premiere mesure une fois la page posee, puis au chargement complet */
majResolution(1);
addEventListener("load",()=>majResolution(1));

$("sonBtn").onclick=()=>{SN.on=SN.on?0:1;snReveiller();sonMaj();
  if(SN.on)bruit("clic")};
$("sonM").oninput=e=>{SN.volM=+e.target.value;snReveiller();sonMaj()};
$("sonB").oninput=e=>{SN.volB=+e.target.value;snReveiller();sonMaj();bruit("clic")};
$("sonM").value=SN.volM;$("sonB").value=SN.volB;
sonLire();

/* 続 · reprendre. Une partie neuve commence par l'introduction ; une
   partie deja lancee repart directement sur la route — le didacticiel
   reprend a son etape, les cinematiques de region gardent leur memoire. */
if(SV_reprise&&S.introVue){
  INTRO.f=ACTE.titre;
  allerMonde(S.monde|0);
  TR.actif=0;            /* sinon majRegion() resterait bloquee sur l'ancienne transition */
  E=null;ROUTE.d=0;ROUTE.arret=false;DROP.length=0;FRAG.length=0;
  if(!S.etpN)ouvrirEtape(S.voie||1);
  S.station=iHalte();HALTE.actif=0;
  allerA("route");
  note(I18N.T("You take the road again — stage {0}.",S.voie))
}
majEcrans();
pondre();maj();
