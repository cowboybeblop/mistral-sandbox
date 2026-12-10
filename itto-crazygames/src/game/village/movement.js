/* ---------- toiture, deplacement, interactions ---------- */
const PJ={x:170,y:296,tx:null,ty:null,dir:1,pas:0,pres:null};
/* Ou deposer le personnage a la prochaine entree au village. null = le torii. */
let VILLAGE_X=null;
let puitsCD=0;
function bloque(x,y){
  for(const L of LIEUX){
    if(L.id==="torii")continue;
    if(x>L.x-L.w-8&&x<L.x+L.w+8&&y>L.by-13&&y<L.by+7)return true}
  for(const m of MAISONS)
    if(x>m.x-m.w-8&&x<m.x+m.w+8&&y>m.by-13&&y<m.by+7)return true;
  return false
}
function proche(){
  let best=null,bd=58;
  for(const L of LIEUX){
    const d=Math.hypot(PJ.x-L.x,PJ.y-(L.by+8));
    if(d<bd){bd=d;best=L}}
  return best
}
/* --- 空 · la barre d'espace --- */
/* Elle fait ce que dit le bouton, et rien d'autre : c'est le bouton qui
   reste la source de verite, donc le didacticiel qui le desactive
   desactive la touche du meme coup, sans avoir a le savoir.
   e.repeat est ignore : maintenir la barre ne doit pas valoir une
   auto-frappe gratuite — une pression, un coup, comme un clic. */
function frapperTouche(){
  const F=$("frapper");
  if(!F||F.disabled)return;
  /* l'ordre compte : sauter d'abord, tenir la mesure ensuite, frapper enfin */
  if(tenterEsquive()||frapperRythme()){
    F.classList.add("tape");
    setTimeout(()=>F.classList.remove("tape"),90);return}
  if(mode==="halte"){agirHalte();F.classList.add("tape");
    setTimeout(()=>F.classList.remove("tape"),90);return}
  if(mode!=="route")return;              /* au village, au champ : on ne frappe personne */
  frapper(false);
  F.classList.add("tape");setTimeout(()=>F.classList.remove("tape"),90)
}
const touches={};
addEventListener("keydown",e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(mode==="atelier"){
    if(atTouche(e)){e.preventDefault();return}
    if(e.key==="Escape"||e.key.toLowerCase()==="e"){atFermer();return}
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();
    return}
  if(e.key==="Escape"&&BOU.ouvert){fermerBoutique();return}
  if(BOU.ouvert){
    if(e.key.toLowerCase()==="e")fermerBoutique();
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();
    return}
  if(e.key==="Escape"&&ARB.ouvert){basculerVoie();return}
  if(ARB.ouvert){                          /* l'arbre ouvert gèle le pas */
    if(e.key.toLowerCase()==="r")repriseVoie();
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();
    return}
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();
  touches[e.key.toLowerCase()]=1;
  const k=e.key.toLowerCase();
  
  if(k==="v"&&!e.repeat&&(mode==="village"||peutAllerVillage())){
    $("basc").click();return}
  if(k==="b"&&!e.repeat){$("bestBtn").click();return}
  
  /* Un coup, un geste. Pas de repetition tant qu'on tient la barre : la
     lame n'est pas une gachette. */
  if(e.key===" "&&!e.repeat)frapperTouche();
  if(e.key.toLowerCase()==="e"){
    mode==="champ"?agirChamp():(mode==="halte"?agirHalte():agir())}});
addEventListener("keyup",e=>touches[e.key.toLowerCase()]=0);

function bougerPJ(){
  let dx=0,dy=0;
  const k=n=>touches[n]?1:0;
  dx=k("arrowright")+k("d")-k("arrowleft")-k("q")-k("a");
  dy=k("arrowdown")+k("s")-k("arrowup")-k("z")-k("w");
  if(dx||dy)PJ.tx=null;
  else if(PJ.tx!==null){
    const ex=PJ.tx-PJ.x,ey=PJ.ty-PJ.y,d=Math.hypot(ex,ey);
    if(d<7)PJ.tx=null;else{dx=ex/d;dy=ey/d}}
  const n=Math.hypot(dx,dy);
  if(n){
    dx=dx/n*7.5;dy=dy/n*4.6;
    if(dx)PJ.dir=dx>0?1:-1;
    if(!bloque(PJ.x+dx,PJ.y))PJ.x=Math.max(24,Math.min(MONDE-24,PJ.x+dx));
    if(!bloque(PJ.x,PJ.y+dy))PJ.y=Math.max(HAUT,Math.min(BAS,PJ.y+dy));
    PJ.pas++
  }else PJ.pas=0;
  PJ.pres=proche()
}
function agir(){
  if(mode!=="village"||!PJ.pres)return;
  const L=PJ.pres;
  if(tu()===TU_FORGE&&L.id!=="forge"){
    note("Plus tard. Le forgeron d'abord — c'est lui qui tient ta lame.");return}
  if(L.id==="torii"){allerA("route");return}
  if(L.id==="puits"){
    if(puitsCD>0){note("Le seau remonte vide. Encore "+Math.ceil(puitsCD)+" s.");return}
    const g=Math.ceil(dps()*12+22*S.voie);
    S.mon+=g;puitsCD=30;note("Une offrande au fond du seau : "+num(g)+" 銭.");maj();return}
  if(L.id==="boutique"){
    /* le riz se vend ici : c'est la seule passerelle entre la ferme et la
       bourse du sabre, et elle ne va que dans ce sens */
    if(S.riz>0){
      const px=frPrix(), n=S.riz, g=n*px;
      S.mon+=g;S.riz=0;svMarque();
      note("Tu vends "+num(n)+" gerbes à "+px+" 銭 pièce : "+num(g)+" 銭.");
      maj();return}
    if(S.armes<1){note("Tu n'as pas encore d'armes à vendre. Tu pourrais peut-être en trouver sur un grand champ de bataille.");return}
    const g=S.armesVal, n=S.armes;
    S.mon+=g;S.armes=0;S.armesVal=0;
    note("Tu vends "+n+" lame"+(n>1?"s":"")+" dorée"+(n>1?"s":"")+" pour "+num(g)+" 銭.");
    maj();return}
  if(L.id==="temple"){
    if(gainRetraite()<1){note("Les moines te regardent. Tu n'as pas assez marché.");return}
    lancerSuccession();return}
  if(L.id==="champs"){
    /* Deux facons d'y avoir droit : le plan pris au gardien de la
       barriere, ou l'appel auquel on a repondu a la ferme. La seconde est
       la voie normale depuis que la ferme existe — exiger le plan alors
       qu'on vient d'accepter de moissonner n'avait plus de sens. */
    if(!S.appelFait&&(!S.dons||!S.dons.parchemin)){
      note("Cette terre n'est celle de personne. Réponds à l'appel, à la ferme du bas-village.");return}
    RETOUR_CH=mode;allerA("champ");
    0;return}
  if(L.id==="teinturier"){atOuvrir("village",0,1);return}
  if(L.sec!==undefined){ouvrirBoutique(L.sec);return}
}
