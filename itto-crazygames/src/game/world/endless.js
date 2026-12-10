/* =========================================================
   無限 · LA ROUTE SANS FIN — après la nuit du festival
   ---------------------------------------------------------
   Passé le cycle des six terres (ZONE_CYCLE étapes), la route ne boucle
   plus sur la première : elle mêle toutes les terres, par tronçons de
   EXTRA_TUILE étapes, et tous leurs habitants. Un maître se présente seul
   toutes les EXTRA_BOSS étapes. Au-delà de la croissance ordinaire
   (EQ.pvPas), chaque étape ajoute EXTRA_PV de garde et EXTRA_DGT de frappe.
   ========================================================= */
const EXTRA_TUILE=5, EXTRA_BOSS=10, EXTRA_MAITRE=2.5;
const EXTRA_PV=1.012, EXTRA_DGT=1.008;
const enExtra=e=>(e===undefined?S.voie:e)>ZONE_CYCLE;
const extraRang=e=>(e===undefined?S.voie:e)-ZONE_CYCLE;          /* 1 = la première étape */
const extraMaitre=e=>enExtra(e)&&extraRang(e)%EXTRA_BOSS===0;
/* surcroît de garde et de frappe des ennemis, 1 avant la route sans fin */
const extraPv =()=>enExtra()?Math.pow(EXTRA_PV, extraRang()):1;
const extraDgt=()=>enExtra()?Math.pow(EXTRA_DGT,extraRang()):1;

/* La terre de chaque tronçon : tirée d'un hachage stable (la même pour
   tout le monde, à chaque passage), jamais deux fois la même de suite. */
const EXTRA_T=[];
function extraTuile(e){
  const k=Math.floor((extraRang(e)-1)/EXTRA_TUILE);
  for(let j=EXTRA_T.length;j<=k;j++){
    const h=((j+1)*2654435761>>>0)%(ZONE_N-1);
    EXTRA_T.push(j?(EXTRA_T[j-1]+1+h)%ZONE_N:h%ZONE_N)}
  return EXTRA_T[k]
}
/* tous les habitants, et tous les masques, de toutes les terres */
const EXTRA_TYPES=MONDES.reduce((l,M)=>l.concat(M.types),[]);
const EXTRA_BOSSES=MONDES.reduce((l,M)=>l.concat(M.boss),[]);

/* au seuil de chaque étape de la route sans fin */
function extraEtape(){
  if(!enExtra())return;
  if(!S.extraVu){S.extraVu=1;svMarque();
    note("Beyond the festival, the road no longer ends.")}
  if(extraMaitre())note("A master of the endless road bars the way.")
}
