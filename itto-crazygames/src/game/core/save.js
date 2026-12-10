/* ---------- 記 · la sauvegarde ---------- */
/* Tout est local au navigateur : plusieurs comptes sur la meme machine,
   chacun son ardoise. Un compte ne suit pas d'un appareil a l'autre — pour
   ca il faudrait un serveur, que ce jeu n'a pas. Le code a copier sert de
   pont en attendant : c'est la partie entiere, en une chaine de texte. */
const SV_CLE="itto.v1", SV_VER=1;
let SV_compte=null, SV_att=0;
const SV_OK=(()=>{try{LS.setItem(SV_CLE+".t","1");
  LS.removeItem(SV_CLE+".t");return true}catch(e){return false}})();

function svComptes(){
  try{return JSON.parse(LS.getItem(SV_CLE+".liste")||"[]")}catch(e){return[]}}
function svListe(l){
  try{LS.setItem(SV_CLE+".liste",JSON.stringify(l))}catch(e){}}

/* Ce qui merite d'etre garde : l'etat du joueur, et le champ, qui vit
   dans ses propres tableaux et n'est donc pas dans S. */
function svPaquet(){
  const c=SV_compte?svComptes().find(x=>x.id===SV_compte):null;
  return{v:SV_VER,t:Date.now(),nom:c?c.nom:"",s:S,
         champ:{terre:CH_terre.map(r=>r.slice()),seme:CH_seme.map(r=>r.slice())}}}
function svAppliquer(p){
  if(!p||!p.s)return false;
  /* On fusionne au lieu de remplacer : une partie enregistree avant qu'une
     cle n'existe garde la valeur par defaut de cette cle au lieu de la
     perdre. C'est ce qui permet d'ajouter des choses au jeu sans casser
     les sauvegardes de la veille. */
  Object.keys(p.s).forEach(k=>{if(k in S)S[k]=p.s[k]});
  if(typeof S.horloge!=="number")S.horloge=0;
  /* 装 · une partie enregistree avant l'atelier n'a pas d'allure : on lui
     rend celle d'origine plutot que de la laisser sans tete. */
  if(!S.look||typeof S.look!=="object")S.look=lookParDefaut();
  ["tete","masque","buste","dos","bas"].forEach(k=>{
    if(typeof S.look[k]!=="string")S.look[k]=(k==="tete"?"chonmage":"")});
  if(!Array.isArray(S.cosm))S.cosm=[];
  appliquerLook();
  if(p.champ&&p.champ.terre)
    for(let r=0;r<CH_RANG;r++)for(let c=0;c<CH_COL;c++){
      const t=(p.champ.terre[r]||[])[c], m=((p.champ.seme||[])[r]||[])[c];
      CH_terre[r][c]=(t===undefined?CH_VIDE:t);
      CH_seme[r][c]=(m===undefined?0:m)}
  AMEL.forEach(a=>{if(typeof S.niv[a.id]!=="number")S.niv[a.id]=0});
  CH_calculerEau();
  return true}

function svSauver(muet){
  if(!SV_OK||!SV_compte)return false;
  try{
    LS.setItem(SV_CLE+".p."+SV_compte,JSON.stringify(svPaquet()));
    const l=svComptes(), c=l.find(x=>x.id===SV_compte);
    if(c){c.vu=Date.now();c.voie=S.voie;c.record=S.record;svListe(l)}
    if(!muet)note("Partie enregistrée.");
    /* Le jeu s'enregistre tout seul, donc en silence — et l'on ne sait
       jamais s'il l'a fait. Un mot d'une seconde suffit a le dire. */
    SV_vu=1.2;
    majComptes();return true}
  catch(e){note("Impossible d'enregistrer : mémoire du navigateur pleine ou bloquée.");
    return false}}
/* on n'ecrit pas a chaque geste : on note qu'il faudra le faire bientot */
function svMarque(){if(SV_OK&&SV_compte)SV_att=Math.min(SV_att||9,1.5)}
let SV_vu=0;
function svHorloge(){
  S.horloge+=DT;
  if(SV_att>0){SV_att-=DT;if(SV_att<=0){SV_att=0;svSauver(1)}}
  recHorloge();
  if(SV_vu>0){SV_vu-=DT;
    const e=$("cptEtat");
    if(e){if(SV_vu>0){e.textContent="enregistré";e.classList.add("vu")}
          else{e.classList.remove("vu");majComptes()}}}}

/* boot : au demarrage on restaure l'etat mais on ne touche pas a la scene.
   L'ecran-titre reste, et c'est le lancement normal qui posera le decor —
   sinon le joueur qui revient etait jete sur la route sans un mot. */
function svCharger(id,boot){
  if(!SV_OK)return false;
  let p=null;
  try{p=JSON.parse(LS.getItem(SV_CLE+".p."+id)||"null")}catch(e){}
  if(!p)return false;
  SV_compte=id;
  svAppliquer(p);
  if(boot){majComptes();return true}
  /* TR.actif garde la distance a laquelle la transition a commence. Si
     ROUTE.d repart de zero sans le desarmer, l'ecart ne repasse jamais
     au-dessus de TR.len : majRegion() sort alors sur son premier test, a
     chaque image, et plus aucune region ne change. allerMonde() et
     finSuccession() le desarment deja ; les chargements l'oubliaient. */
  TR.actif=0;
  E=null;ROUTE.d=0;ROUTE.arret=false;DROP.length=0;FRAG.length=0;
  allerMonde(S.monde|0);allerA("route");
  if(!S.etpN)ouvrirEtape(S.voie||1);
  S.station=iHalte();HALTE.actif=0;
  pondre();maj();majComptes();
  note("Compte chargé : étape "+S.voie+".");
  return true}
/* Date.now() seul ne suffit pas : deux comptes nes dans la meme
   milliseconde recevaient le meme identifiant, et le second ecrasait le
   premier. On ajoute du hasard, et on verifie. */
function svIdNeuf(){
  const pris=svComptes().map(x=>x.id);
  let id;
  do{id="c"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
  while(pris.indexOf(id)>=0);
  return id}
function svNouveau(nom){
  if(!SV_OK){note("Ce navigateur n'autorise pas l'enregistrement.");return}
  const id=svIdNeuf();
  const l=svComptes();
  l.push({id,nom:(nom||"sans nom").slice(0,18),cree:Date.now(),vu:Date.now(),
          voie:S.voie,record:S.record});
  svListe(l);SV_compte=id;svSauver(1);majComptes();
  note("Compte « "+(nom||"sans nom")+" » créé. Tout est enregistré à partir de maintenant.")}
function svSupprimer(id){
  if(!SV_OK||!id)return;
  try{LS.removeItem(SV_CLE+".p."+id)}catch(e){}
  svListe(svComptes().filter(x=>x.id!==id));
  if(SV_compte===id)SV_compte=null;
  majComptes();note("Compte effacé.")}

/* le pont vers un autre appareil, faute de serveur */
function svCode(){
  try{return btoa(unescape(encodeURIComponent(JSON.stringify(svPaquet()))))}
  catch(e){return""}}
function svLireCode(t){
  try{return JSON.parse(decodeURIComponent(escape(atob((t||"").trim()))))}
  catch(e){return null}}

let mode="intro";
let RETOUR="route";                      /* d'ou l'on vient quand on quitte le village */
/* Le village n'est plus a portee de bouton. On y entre par la station qui
   lui sert de porte — ou, une seule fois, au tout premier ennemi, avant
   de l'avoir tue : la route n'a pas encore commence. */
function peutAllerVillage(){
  if(mode==="village")return true;
  /* pendant l'apprentissage la porte ne se referme pas : on lui demande
     d'y aller, il serait absurde de la lui fermer au premier ennemi tue */
  if(tu()===TU_VILLAGE&&mode==="route")return true;
  if(mode==="halte"&&HALTE.type==="village")return true;
  return mode==="route"&&S.tues===0&&ROUTE.d<=EMB.wx+150
}
function embranchementVisible(){         /* on ne le montre qu'a qui a deja vecu */
  return mode==="route"&&S.tues===0&&S.lignee.length>0
}
function allerA(m){
  const prec=mode;                       /* d'ou l'on vient : la sortie compte */
  mode=m;
  const v=m==="village";
  $("basc").style.display=(v||peutAllerVillage())?"":"none";
  $("lieu").style.display=v?"flex":"none";
  $("basc").textContent=v?"道 REPRENDRE LA ROUTE":"里 AU VILLAGE";
  cv.style.cursor=(v||mode==="halte")?"pointer":"crosshair";
  /* On entre au village par le torii, sauf quand on arrive d'ailleurs :
     la ferme depose au bout du village, devant les champs. */
  if(v)bruit("porte");
  if(v){PJ.x=(VILLAGE_X===null?170:VILLAGE_X);VILLAGE_X=null;
        PJ.y=296;PJ.tx=null;
        CAMV.x=Math.max(0,Math.min(MONDE-W,PJ.x-W*.45));
        if(tu()===TU_VILLAGE)tuAvancer(TU_FORGE);
        else 0}
  else if(prec==="village"&&tu()===TU_ROUTE)tuAvancer(TU_FIN);
  else 0;
  maj()
}

/* ---------- lignee ---------- */
const NOMS=["Shirō","Genzō","Tadao","Hyōe","Kanbei","Rokurō","Sanjūrō","Ittetsu",
            "Denzō","Kurō","Matabei","Jūbei","Gonnosuke","Hanzō","Tōbei"];
const RANGS=["初代","二代","三代","四代","五代","六代","七代","八代","九代","十代",
             "十一代","十二代","十三代","十四代","十五代"];
const TRAITS=[
 {id:"main",   nom:"Main sûre",     eff:"frappe ×1,12", mc:.12},
 {id:"souffle",nom:"Souffle long",  eff:"alliés ×1,12", mp:.12},
 {id:"oeil",   nom:"Œil affûté",    eff:"mon ×1,15",    mo:.15},
 {id:"calme",  nom:"Cœur immobile", eff:"oni +7 s",     tb:7},
 {id:"fer",    nom:"Poigne de fer", eff:"tout ×1,07",   mg:.07}
];
const rang=i=>RANGS[i]||((i+1)+"e");
function nomGen(i){return NOMS[(i*7+3)%NOMS.length]}
function traitGen(i){return TRAITS[(i*5+2)%TRAITS.length]}
function cumul(cle){
  let m=1;
  for(const g of S.lignee){const t=TRAITS.find(x=>x.id===g.trait);if(t&&t[cle])m*=1+t[cle]}
  return m
}
function bonusChrono(){
  let b=0;
  for(const g of S.lignee){const t=TRAITS.find(x=>x.id===g.trait);if(t&&t.tb)b+=t.tb}
  return b
}

