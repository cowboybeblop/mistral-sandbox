/* ---------- 記 · la sauvegarde ----------
   Une partie par navigateur, enregistree toute seule (LS : le stockage de
   CrazyGames, ou localStorage). Le format garde la liste de « comptes »
   des premieres versions : une ancienne partie se recharge telle quelle. */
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
  const c=svComptes().find(x=>x.id===SV_compte);
  return{v:SV_VER,t:Date.now(),nom:c?c.nom:"",s:S,
         champ:{terre:CH_terre.map(r=>r.slice()),seme:CH_seme.map(r=>r.slice())}}}
/* Le bestiaire est indexe par le nom affiche. Avant le passage du jeu a
   l'anglais, ces noms-la etaient en francais : on les renomme au chargement. */
const BEST_FR={"Rōnin déchu":"Fallen rōnin","Archer d'embuscade":"Ambush archer",
  "Général en armure 武者":"Armored general 武者","Archer de siège":"Siege archer","Porte-nagamaki 長巻":"Nagamaki bearer 長巻",
  "Paysan 百姓":"Peasant 百姓","Archer des levées":"Levee archer",
  "Le chef de village 庄屋":"The village headman 庄屋","Maître artificier 火工":"Master pyrotechnist 火工",
  "Le démon aux visages 面鬼":"The demon of faces 面鬼","Le maître du festival 祭主":"The festival master 祭主",
  "Oni du festival 祭鬼":"Festival oni 祭鬼"};
function svAppliquer(p){
  /* On fusionne au lieu de remplacer : une partie enregistree avant qu'une
     cle n'existe garde la valeur par defaut de cette cle. */
  Object.keys(p.s).forEach(k=>{if(k in S)S[k]=p.s[k]});
  if(typeof S.horloge!=="number")S.horloge=0;
  /* 装 · une partie d'avant l'atelier n'a pas d'allure : on lui rend celle d'origine */
  if(!S.look||typeof S.look!=="object")S.look=lookParDefaut();
  ["tete","masque","buste","dos","bas"].forEach(k=>{
    if(typeof S.look[k]!=="string")S.look[k]=(k==="tete"?"chonmage":"")});
  if(!Array.isArray(S.cosm))S.cosm=[];
  if(!S.run||typeof S.run!=="object")S.run={};
  /* une partie d'avant le classement : on recompte ce que la lignée a déjà tué */
  if(!S.tuesTotal)S.tuesTotal=(S.lignee||[]).reduce((n,g)=>n+(g.tues|0),0)+(S.tues|0);
  for(const vieux in BEST_FR){const b=S.bestiaire[vieux], n=BEST_FR[vieux];
    if(!b)continue;
    delete S.bestiaire[vieux];
    if(S.bestiaire[n])S.bestiaire[n].n+=b.n;else S.bestiaire[n]=b}
  appliquerLook();
  if(p.champ&&p.champ.terre)
    for(let r=0;r<CH_RANG;r++)for(let c=0;c<CH_COL;c++){
      const t=(p.champ.terre[r]||[])[c], m=((p.champ.seme||[])[r]||[])[c];
      CH_terre[r][c]=(t===undefined?CH_VIDE:t);
      CH_seme[r][c]=(m===undefined?0:m)}
  AMEL.forEach(a=>{if(typeof S.niv[a.id]!=="number")S.niv[a.id]=0});
  CH_calculerEau()}

function svSauver(){
  if(!SV_OK||!SV_compte)return;
  try{
    LS.setItem(SV_CLE+".p."+SV_compte,JSON.stringify(svPaquet()));
    const l=svComptes(), c=l.find(x=>x.id===SV_compte);
    if(c){c.vu=Date.now();c.voie=S.voie;c.record=S.record;svListe(l)}}
  catch(e){note("Can't save: browser storage is full or blocked.")}}
/* on n'ecrit pas a chaque geste : on note qu'il faudra le faire bientot */
function svMarque(){if(SV_OK&&SV_compte)SV_att=Math.min(SV_att||9,1.5)}
function svHorloge(){
  S.horloge+=DT;
  if(SV_att>0){SV_att-=DT;if(SV_att<=0){SV_att=0;svSauver()}}}

/* Au demarrage : la derniere partie se recharge, ou l'on en ouvre une.
   On restaure l'etat sans toucher a la scene — c'est le lancement normal
   (core/start.js) qui posera le decor. Rend vrai si une partie existait. */
function svDemarrer(){
  if(!SV_OK)return false;
  const l=svComptes();
  const der=l.slice().sort((a,b)=>(b.vu||0)-(a.vu||0))[0];
  let p=null;
  if(der)try{p=JSON.parse(LS.getItem(SV_CLE+".p."+der.id)||"null")}catch(e){}
  if(p&&p.s){SV_compte=der.id;svAppliquer(p);return true}
  /* Date.now() seul ne suffit pas : deux ids nes dans la meme milliseconde */
  const pris=l.map(x=>x.id);let id;
  do{id="c"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
  while(pris.indexOf(id)>=0);
  l.push({id,nom:"Ronin",cree:Date.now(),vu:Date.now(),voie:S.voie,record:S.record});
  svListe(l);SV_compte=id;svSauver();
  return false}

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
  $("basc").textContent=v?"道 TAKE THE ROAD":"里 TO THE VILLAGE";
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
 {id:"main",   nom:"Steady hand",     eff:"strike ×1.12", mc:.12},
 {id:"souffle",nom:"Long breath",  eff:"allies ×1.12", mp:.12},
 {id:"oeil",   nom:"Sharp eye",    eff:"mon ×1.15",    mo:.15},
 {id:"calme",  nom:"Still heart", eff:"oni +7 s",     tb:7},
 {id:"fer",    nom:"Iron grip", eff:"all ×1.07",   mg:.07}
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

