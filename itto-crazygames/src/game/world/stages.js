/* ---------- les stations ---------- */
/* Une halte nommee tous les dix combats. Cinq par monde, chacune d'un type. */
/* ---------- 段 · les etapes ---------- */
/* La voie cesse d'etre une division du compte de morts. C'est une suite
   d'etapes, chacune peuplee d'un nombre d'ennemis tire au sort dans une
   fourchette qui s'ouvre avec la distance : trois a cinq a la cinquieme
   etape, quatre a sept a la neuvieme. Trente haltes par region, une
   toutes les dix etapes. */
const ETP_HALTE=10;
/* 域 · la longueur des regions.
   Elles faisaient toutes trois cents etapes : on voyait la premiere terre
   pendant des heures avant d'apercevoir la deuxieme, et les cinq autres
   n'existaient pratiquement pas. Elles s'allongent maintenant de cinq en
   cinq — quinze pour la route, puis vingt, vingt-cinq, et ainsi de suite.
   Le cycle boucle sur les six terres et recommence, comme avant. */
const ZONE_N=6, ZONE_1=15, ZONE_PAS=5;
const zoneLong=i=>ZONE_1+((i%ZONE_N)+ZONE_N)%ZONE_N*ZONE_PAS;
const ZONE_CYCLE=(()=>{let s=0;for(let i=0;i<ZONE_N;i++)s+=zoneLong(i);return s})();
/* rang de l'etape dans le cycle des six terres, 0 pour la premiere */
const zoneRang=e=>((((e|0)-1)%ZONE_CYCLE)+ZONE_CYCLE)%ZONE_CYCLE;
/* quelle terre, et combien d'etapes avant son gardien */
function zoneDe(e){let v=zoneRang(e);
  for(let i=0;i<ZONE_N;i++){if(v<zoneLong(i))return i;v-=zoneLong(i)}return ZONE_N-1}
function zoneReste(e){let v=zoneRang(e);
  for(let i=0;i<ZONE_N;i++){if(v<zoneLong(i))return zoneLong(i)-v;v-=zoneLong(i)}return 1}
/* la derniere etape de la terre qui contient e : celle du gardien */
const zoneFin=e=>(e|0)+zoneReste(e)-1;
/* La croissance ralentit passe la vingtieme etape : lineaire jusqu'au
   bout, les dernieres regions demanderaient des centaines d'ennemis. */
const etpAmpleur=e=>e<=20?e:20+Math.pow(e-20,.62);
const etpMin=e=>1+Math.floor(etpAmpleur(e)*.42);
const etpMax=e=>3+Math.floor(etpAmpleur(e)*.45);
/* Au sortir d'une halte comme au seuil d'une region, un seul homme se
   presente : on reprend souffle avant que la fourchette ne se rouvre. */
const etpSeule=e=>e<=1||e%ETP_HALTE===1;
function etpNombre(e){
  if(etpSeule(e)||extraMaitre(e))return 1;
  const a=etpMin(e),b=etpMax(e);
  return a+Math.floor(Math.random()*(b-a+1))
}
function ouvrirEtape(e){
  S.voie=Math.max(1,e);S.etpN=etpNombre(S.voie);S.etpI=0;
  troupeVider();bruit("etape");extraEtape()                          /* le groupe se leve a la prochaine ponte */
}
const etpReste=()=>Math.max(0,(S.etpN||1)-(S.etpI||0));
/* Le gardien ferme la region : dernier homme de la derniere etape. */
const etpZoneBoss=()=>zoneReste(S.voie)===1&&etpReste()<=1;
const iHalte=e=>Math.floor((e===undefined?S.voie:e)/ETP_HALTE);

/* Un vivier par type et par region : trente haltes ne peuvent pas se
   partager six noms. */
const NOMS_HALTE={
 route:{
  simple:["Suzuka Pass","Three-Province Marker","The empty relay",
          "The pine bend","Crow Descent","The mulberry field"],
  repos:["The river ferry","The warm spring","The ferryman's shelter",
         "The wisteria rest","The roadside well"],
  sanctuaire:["The bamboo forest","The little torii","The mossy altar",
              "The offering grove","The clearing of ropes"],
  marchand:["The crossroads","The burnt bridge","The stall under the cedars",
            "The stone crossing","The peddler's rest"],
  rencontre:["The leaning willow","The sand ford","The open gate",
             "The stone bench","The lantern detour"],
  village:["The village gate","The mud wall","The threshold of roofs"]},
 guerre:{
  simple:["The charnel","Banner Hill","The filled ditch",
          "The field of pikes","The low redoubt","The masterless horses"],
  repos:["The abandoned camp","The surgeon's tent","The dying fire",
         "The shield shelter","The wounded square"],
  sanctuaire:["The field altar","The hasty steles","The brazier of the dead",
              "The stretched rope","The offering mound"],
  marchand:["The red ford","The field plunderer","The iron stall",
            "The overturned convoy","The spoils market"],
  rencontre:["The broken-in gate","The shattered cart","The banner on the ground",
             "The plank bridge","The arrow bank"],
  village:["The grey stone wall","The spared hamlet","The closed gate"]},
 riz:{
  simple:["The long dyke","The square of water","The low levee",
          "The flooded field","The path between two waters","The earthen marker"],
  repos:["The water-warden's hut","The shade of the great cedar","The sluice threshold",
         "The transplanters' rest","The bench under the eaves"],
  sanctuaire:["The rice-field inari","The stone foxes","The little water altar",
              "The rope over the basin","The offering mound"],
  marchand:["The plank bridge","The rice granary","The boatman's stall",
            "The harvest barter","The dyke crossing"],
  rencontre:["The still heron","The stranded boat","The green mirror",
             "The ford crossing","The water wheel"],
  village:["The rice-field gate","The dried-mud wall","The valley threshold"]},
 col:{
  simple:["The buried marker","The headwind","The ledge",
          "The narrow pass","The white stones","The donkey's back"],
  repos:["The dry-stone shelter","The hollow under the rock","The lookout's hut",
         "The fire being relit","The half-taken refuge"],
  sanctuaire:["The six jizō","The buried torii","The altar under the ice",
              "The rope across the pass","The stone that isn't cold"],
  marchand:["The portage","The snowshoe peddler","The salt barter",
            "The porters' rest","The stall under the eaves"],
  rencontre:["The fresh footprint","The figure in the white","The crossed step",
             "The shadow at the rope's edge","The visible breath"],
  village:["The low door","The wall against the wind","The valley threshold"]},
 oni:{
  simple:["The stone mouth","The threshold","The field of embers",
          "The warm fissure","The ash ford","The black columns"],
  repos:["The bridge of cries","The eye of calm","The dry cave",
         "The salt circle","The hollow rock"],
  sanctuaire:["The overturned altar","The broken rope","The split torii",
              "The singing stone","The bottomless well"],
  marchand:["The cavern","The soul-scaler","The shadow barter",
            "The faceless stall","The soot counter"],
  rencontre:["The black-water mirror","The seated figure","The step in the ash",
             "The echo of the road","The lone lantern"],
  village:["The ash arch","The wall of a hundred hands","The breathing gate"]}
};
const HALTE={wx:0,type:"",nom:"",fait:0,actif:0,ban:0};
/* Le type est tire au sort, le nom vient du vivier de ce type : sans quoi
   « La foret de bambous » finirait par abriter un colporteur. */
/* La porte du village ne se tire pas au sort : elle revient a heure fixe,
   toutes les dix haltes. Le reste est laisse au hasard. */
const TYPES_HALTE=["simple","repos","sanctuaire","marchand","rencontre"];
function melange(n){                     /* de quoi eviter les retours de noms */
  n=(n^61)^(n>>>16);n=(n+(n<<3))>>>0;n^=n>>>4;
  n=Math.imul(n,0x27d4eb2d)>>>0;return (n^(n>>>15))>>>0
}
function stationCourante(){
  const V=NOMS_HALTE[monde().id]||NOMS_HALTE.route;
  const i=iHalte();
  const g=melange(i*7919+(S.monde||0)*104729);
  /* au bout du champ de bataille, la route ne propose plus de continuer :
     elle propose de s'arreter */
  /* Au bout des rizieres, la route ne propose plus de continuer : elle
     propose de s'arreter. C'est la ferme, et l'appel qui y est plante.
     Elle etait posee au bout du champ de bataille, mais c'est ici que le
     riz pousse, et c'est d'ici que le village manque de bras. */
  if(monde().id==="riz"&&i>0&&iHalte(zoneFin(S.voie))===i)
    return ["The lower village farm","appel"];
  const t=(i%10===0&&i>0)?"village":TYPES_HALTE[g%TYPES_HALTE.length];
  const L=V[t]||V.simple;
  return [L[melange(g)%L.length],t]
}
function poserHalte(){
  const[nom,type]=stationCourante();
  HALTE.wx=ROUTE.d+760;HALTE.nom=nom;HALTE.type=type;
  HALTE.fait=0;HALTE.actif=1;HALTE.ban=0
}
function majHalte(){
  if(S.station!==iHalte()){S.station=iHalte();if(S.voie>=ETP_HALTE)poserHalte()}
  if(!HALTE.actif)return;
  const ex=212+(HALTE.wx-ROUTE.d);
  if(ex<520&&!HALTE.ban){HALTE.ban=tick}
  /* La boucle de route continue de tourner au village et aux champs — ce
     sont les allies qui avancent pendant qu'on marche. Elle appelait donc
     entrerHalte() alors qu'on venait tout juste de quitter la halte : on
     etait teleporte au village, puis rappele de force devant le grenier
     l'image suivante. On n'entre dans une halte que depuis la route. */
  if(ex<214&&!HALTE.fait&&mode==="route")entrerHalte();
  if(ex<-140)HALTE.actif=0
}
function borne(x,y,h,type){              /* poteau indicateur au bord du chemin */
  ligne([[x,y],[x,y-h]],3,.8);
  forme([[x-3,y-h],[x+22,y-h-3],[x+22,y-h+11],[x-3,y-h+9]],1.1);
  cx.globalAlpha=.5;ligne([[x+2,y-h+2],[x+18,y-h+.5]],1,.6,PAPIER);
  ligne([[x+2,y-h+6],[x+14,y-h+4.5]],1,.6,PAPIER);cx.globalAlpha=1;
  if(type==="repos"){                    /* un auvent de halte */
    forme([[x-46,y],[x-46,y-26],[x-8,y-26],[x-8,y]],1.1);
    forme([[x-56,y-24],[x+2,y-30],[x+2,y-24],[x-56,y-18]],1.2)}
  else if(type==="marchand"){
    forme([[x-40,y],[x-14,y],[x-14,y-15],[x-40,y-15]],1.1);
    for(let i=0;i<3;i++)tache(x-36+i*9,y-20,4,1.1);
    ligne([[x-42,y-16],[x-10,y-19]],2,.9)}
}
function banniereStation(){
  if(!HALTE.ban)return;
  const d=tick-HALTE.ban;
  const a=Math.min(1,d/10)*Math.max(0,Math.min(1,(46-d)/12));
  if(a<=0)return;
  cx.textAlign="center";cx.globalAlpha=a*.9;cx.fillStyle=ENCRE_J;
  cx.font='600 17px "Shippori Mincho",serif';cx.fillText(HALTE.nom,W/2,40);
  cx.globalAlpha=a*.55;cx.font='11px "Shippori Mincho",serif';
  cx.fillText({repos:"rest stop",marchand:"peddler",rencontre:"an encounter",
               sanctuaire:"a place of reflection",
               simple:"passing through"}[HALTE.type],W/2,58);
  cx.globalAlpha=a*.4;ligne([[W/2-52,66],[W/2+52,66]],1,.6,ENCRE_J);cx.globalAlpha=1
}

/* ---------- 河 · l'aire de repos ---------- */
/* Le seul lieu du jeu ou l'encre lache prise. Partout ailleurs c'est du noir
   sur du papier mort ; ici la couleur remonte du sol, le vent tourne, la
   lumiere passe a travers les herbes. La riviere vient du fond a droite,
   s'elargit vers nous et sort par la gauche. Tout le reste est neuf.
   La scene est peinte sur un calque a part, puis fondue dans le papier par
   les deux bouts : on ne voit jamais la couture, la couleur *arrive*. */

const RZA=-520, RZB=1300;                  /* etendue du lieu, en offsets */

/* --- palette --- */
const R_CIEL_T="#7fb3c2", R_CIEL_M="#cfe0cf", R_CIEL_B="#f9e4b4", R_CIEL_H="#fff3d4";
const R_SOL_H="#ffdf9c", R_SOL_C="#fffaea";
const R_MONT3="#a6bccd", R_MONT2="#89ab9f", R_MONT1="#5f8f6d";
const R_EAU_L="#a9dcd0", R_EAU="#68b0ae", R_EAU_P="#417f8c", R_ECUME="#f4fdf2";
const R_VLOIN="#86b45f", R_V1="#6fa04a", R_V2="#a3cb63", R_V3="#4d7a36",
      R_V4="#33552a", R_V5="#1f3b1c", R_VSEC="#c2b566";
const R_OR="#efbf4a", R_ORC="#ffeeb0", R_SABLE="#e6d6ab", R_SABLE2="#cbb887";
const R_BOIS="#82603f", R_BOISS="#472f1e", R_CHAUME="#d2ac66", R_CHAUMES="#8f7038";
const R_VERM="#d4523a", R_VERMS="#8e3020";
const R_ROSE="#f07fa0", R_SAKU="#f9c4d1", R_SAKUS="#ec9ab4", R_ROUGE="#dd4b41",
      R_BLANC="#fdfaf0", R_JAUNE="#ffcf45", R_VIOLET="#9d5fc0", R_BLEU="#5c8ad6",
      R_LILAS="#cb9ae0", R_LUC="#fbf59c", R_ORANGE="#f0932f";

/* --- geometrie de la riviere : deux sigmoides, donc jamais de cassure --- */
function yBerge(o){return 202+50/(1+Math.exp(-(360-o)/245))}   /* rive proche    */
function yLoin(o){return 197+18/(1+Math.exp(-(250-o)/235))}    /* rive d'en face */
function yFrac(o,f){const a=yLoin(o);return a+(yBerge(o)-a)*f}
function yPrairie(o){return yBerge(o)+5+9/(1+Math.exp(-(300-o)/260))}

/* --- primitives rapides (pas de trait tremble : c'est de la couleur) --- */
function pastille(x,y,r,col){cx.beginPath();cx.arc(x,y,r,0,6.283);cx.fillStyle=col;cx.fill()}
function lueur(x,y,r,col,a){
  cx.globalAlpha=a*.16;pastille(x,y,r*2.6,col);
  cx.globalAlpha=a*.38;pastille(x,y,r*1.5,col);
  cx.globalAlpha=a;pastille(x,y,r,col);cx.globalAlpha=1}
const hsh=(i,m)=>(((i*i*37+i*131)%m)+m)%m;
const hsf=(i,m)=>hsh(i,m)/m;
const mod=(v,m)=>((v%m)+m)%m;
/* ne parcourt que ce qui est reellement a l'ecran : le lieu fait 1800 de long */
function semis(base,pas,fn){
  const a=-40-base, b=W+40-base;
  const i0=Math.ceil((a-RZA)/pas), i1=Math.floor((b-RZA)/pas);
  for(let i=i0;i<=i1;i++){const o=RZA+i*pas;fn(i,o,base+o)}
}

