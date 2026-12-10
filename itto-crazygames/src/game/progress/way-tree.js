/* ---------- 道 · l'arbre de la voie ---------- */
/* Deux monnaies, un seul arbre. Les points permanents sont derives du record
   — un par tranche de 100 ennemis — et ne se capitalisent pas : on les
   recalcule et on les repose au debut de chaque generation. Les points
   temporaires se gagnent en priant, se posent par-dessus, et meurent avec
   celui qui les a obtenus. Comme les permanents sont tous places avant le
   depart, les temporaires sont forcement au-dessus : rien a demeler. */
const ARBRE=[
 {voie:"刃 · la lame", n:[
  {id:"tranchant", kan:"断",nom:"Tranchant",       max:3,
   eff:n=>"frappe ×"+(1+n*.25).toFixed(2)},
  {id:"fil",       kan:"研",nom:"Fil constant",    max:3,
   eff:n=>"s'ébrèche "+Math.round(n*8)+" points de chance en moins"},
  {id:"sang",      kan:"閃",nom:"Premier sang",    max:2,
   eff:n=>"le premier coup porté à chaque ennemi ×"+(1+n*.7).toFixed(1)},
  {id:"inflexible",kan:"不",nom:"Lame inflexible", max:1,
   eff:n=>"brisée, elle mord encore à ×0,45 au lieu de ×0,15"}]},
 {voie:"魂 · l'âme", n:[
  {id:"coeur",     kan:"静",nom:"Cœur immobile",   max:3,
   eff:n=>"garde maximale portée à "+(100+n*15)},
  {id:"kago",      kan:"護",nom:"Grâce longue",    max:2,
   eff:n=>"la bénédiction dure "+Math.round(30*(1+n*.5))+" s"},
  {id:"zen",       kan:"禅",nom:"Recueillement",   max:1,
   eff:n=>"prier rapporte deux points au lieu d'un"},
  {id:"volonte",   kan:"遺",nom:"Volonté",         max:2,
   eff:n=>"honneur de succession ×"+(1+n*.25).toFixed(2)}]},
 {voie:"歩 · la route", n:[
  {id:"foulee",    kan:"韋",nom:"Foulée",          max:3,
   eff:n=>"course ×"+(1+n*.18).toFixed(2)},
  {id:"pillard",   kan:"眼",nom:"Œil du pillard",  max:3,
   eff:n=>"mon ramassés ×"+(1+n*.2).toFixed(2)},
  {id:"glaneur",   kan:"拾",nom:"Glaneur",         max:2,
   eff:n=>"lames dorées +"+(n*6)+" points de chance"},
  {id:"fortune",   kan:"運",nom:"Fortune",         max:2,
   eff:n=>(n*8)+" % de chance de frapper deux fois"}]}
];
const TEMP={};                           /* ce qui meurt avec la generation */
const NOEUD=id=>{for(const v of ARBRE){const x=v.n.find(y=>y.id===id);if(x)return x}};
const aPerm=id=>S.arbre[id]||0;
const aTemp=id=>TEMP[id]||0;
const aRang=id=>aPerm(id)+aTemp(id);
/* Un point de voie toutes les trois etapes du meilleur parcours. La
   bourse etant desormais conservee, l'arbre n'a plus a porter seul la
   progression : il peut compter droit. */
const ETP_PAR_POINT=3;
const ptsPerm=()=>Math.floor(S.record/ETP_PAR_POINT);
function poses(t){let x=0;ARBRE.forEach(v=>v.n.forEach(q=>x+=t?aTemp(q.id):aPerm(q.id)));return x}
const permLibres=()=>ptsPerm()-poses(0);
const tempLibres=()=>S.ptsTemp-poses(1);
const voieOuverte=()=>S.tues===0;        /* on se repartit avant de partir */
function prereq(id){                     /* chaque voie est une chaine : il faut le nœud precedent */
  for(const v of ARBRE){const i=v.n.findIndex(y=>y.id===id);
    if(i>0)return aRang(v.n[i-1].id)>0;
    if(i===0)return true}
  return false
}
function poserPoint(id){
  const q=NOEUD(id);if(!q)return;
  if(!prereq(id)){note("Il faut d'abord ouvrir le nœud précédent.");return}
  if(aRang(id)>=q.max){note("Ce nœud est au maximum.");return}
  if(voieOuverte()&&permLibres()>0){S.arbre[id]=aPerm(id)+1}
  else if(tempLibres()>0){TEMP[id]=aTemp(id)+1}
  else if(permLibres()>0){note("Tes points permanents se placent avant de reprendre la route.");return}
  else{note("Aucun point disponible.");return}
  maj()
}
function repriseVoie(){
  for(const k in TEMP)delete TEMP[k];
  if(voieOuverte())for(const k in S.arbre)delete S.arbre[k];
  maj()
}
/* les effets, lus partout ailleurs dans le jeu */
/* Le plat s'ajoute, le jinbaori multiplie l'ensemble : deux courbes
   distinctes, sinon la derniere ligne rendait les trois premieres inutiles. */
function gardePlat(){let x=0;AMEL.forEach(a=>{if(a.pv)x+=lvl(a.id)*a.pv});return x}
function gardeMult(){let m=1;AMEL.forEach(a=>{if(a.pvm)m*=1+lvl(a.id)*a.pvm});return m}
const gardeMax=()=>Math.round((VIE_MAX+aRang("coeur")*15+gardePlat())*gardeMult());

/* ---------- 日 · le médaillon et l'arbre dessiné ---------- */
/* Le panneau HTML sous le canvas était étranger au jeu. La voie s'ouvre
   maintenant depuis un soleil posé dans la scène, et l'arbre se déploie
   par-dessus, à l'encre, comme le reste. */
const ARB={ouvert:0,surv:null,pulse:0};
const SOL_X=W-40, SOL_Y=38, SOL_R=19;
const ARB_LX=[148,268,388,508], ARB_LY=[108,176,244], ARB_NR=15;
function posNoeud(vi,ni){return[ARB_LX[ni],ARB_LY[vi]]}
function noeudSous(x,y){
  for(let v=0;v<ARBRE.length;v++)for(let i=0;i<ARBRE[v].n.length;i++){
    const p=posNoeud(v,i);
    if((x-p[0])**2+(y-p[1])**2<(ARB_NR+7)**2)return ARBRE[v].n[i]}
  return null
}
function surSoleil(x,y){return (x-SOL_X)**2+(y-SOL_Y)**2<(SOL_R+5)**2}
function surFermer(x,y){return ARB.ouvert&&x>W-46&&x<W-14&&y>18&&y<48}
function basculerVoie(){ARB.ouvert=!ARB.ouvert;ARB.surv=null;maj()}

