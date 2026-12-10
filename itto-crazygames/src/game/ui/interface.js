/* ---------- interface ---------- */

const $=i=>document.getElementById(i);
/* L'honneur est le seul gain vraiment permanent — six pour cent de degats
   chacun, a jamais. Le seuil etait a la onziseme etape : personne ne
   l'atteignait, et la lignee n'avancait plus. Il s'ouvre des la quatrieme,
   pour que chaque mort laisse quelque chose derriere elle. */
const gainRetraite=()=>Math.floor(Math.pow(Math.max(0,S.voie-3)/2,1.3)*(1+aRang("volonte")*.25));
function majEcrans(){
  const cine=(mode==="intro"||mode==="titre"||mode==="succession"||mode==="zone");
  document.getElementById("feuille").classList.toggle("cine",cine);
  $("passer").style.display=(mode==="intro"||mode==="succession"||mode==="zone")?"block":"none";
  /* Avant la premiere mort, le village n'est pas une option : on apprend
     d'abord ce qu'on vient y chercher. */
  const tot=tuActif()&&tu()<TU_VILLAGE&&mode!=="village";
  $("basc").style.display=(!tot&&(mode==="village"||peutAllerVillage()))?"":"none"
}
function maj(){
  {const lb=$("lookBtn");
   if(lb)lb.style.display=(mode==="route"||mode==="village"||mode==="halte")?"":"none"}
  $("vMon").textContent=num(S.mon);
  $("vVoie").textContent=S.voie;
  $("vClic").textContent=num(degClic());
  $("vDps").textContent=num(dps());
  $("brBoite").style.display=S.breches?"flex":"none";
  $("vBr").textContent=S.breches>=100?"brisée":(S.breches+" / 100");
  $("vBr").style.color=S.breches>=100?"var(--rouge)":"";
  $("armesBoite").style.display=S.armes?"flex":"none";
  $("vArmes").textContent=S.armes;
  $("gardefill").style.width=Math.max(0,S.vie/gardeMax()*100)+"%";
  $("vGarde").textContent=Math.ceil(S.vie)+" %";
  $("garde").classList.toggle("bas",S.vie<gardeMax()*.3);
  /* sous la garde : ou l'on en est. « Voie » disait deja le numero, mais
     pas le rang dans l'etape — c'est ce compte-la qui manque quand on se
     demande combien d'hommes restent avant la prochaine halte. */
  $("vEtape").textContent=S.voie;
  $("vEtapePos").textContent=
    Math.min((S.etpI||0)+1,S.etpN||1)+" / "+(S.etpN||1)
    +((S.etpN||1)>1?" hommes":" homme");
  if(E){$("vNom").textContent=E.nom+(E.compte>1?" 〈"+E.compte+"〉":"");
    $("viefill").style.width=Math.max(0,E.pv/E.pvMax*100)+"%";
    const c=$("chrono");
    if(E.boss){c.style.display="";c.textContent=Math.ceil(E.t)+" s"}else c.style.display="none"}
  majEcrans();
  majBestiaire();
  const lst=$("ligListe");
  if(lst&&lst.dataset.n!=String(S.lignee.length)){
    lst.dataset.n=String(S.lignee.length);
    lst.innerHTML=S.lignee.map(g=>{
      const t=TRAITS.find(x=>x.id===g.trait);
      return '<div class="gen"><span class="r">'+g.rang+'</span>'+
        '<span class="n">'+g.nom+'</span>'+
        '<span class="d">'+(g.fin==="combat"?"tombé au combat":"s\'est retiré")+
         ' à l\'étape '+g.voie+', après '+g.tues+' morts</span>'+
        '<span class="t">'+(t?t.nom:"")+'</span></div>'}).join("")
      || '<p class="chapo">Aucune génération avant toi. Tu es le premier à porter cette lame.</p>';
    $("ligTxt").textContent=S.lignee.length
      ? "Chaque trait hérité s'ajoute à ceux des générations précédentes."
      : "";
  }
  const F=$("frapper"), secs=document.querySelectorAll("main section");
  document.querySelector('[data-a="planche"]')&&
    document.querySelector('[data-a="planche"]').classList.toggle("on",mode==="planche");
  if(mode==="halte"){
    const p=HA.pres;
    $("lieu").style.display="flex";
    $("lieuTxt").textContent=p?p.txt:(matchMedia("(pointer:coarse)").matches?"Touche la scène pour marcher, le bouton pour agir.":"Flèches, ZQSD ou clic pour marcher. E pour agir.");
    $("lieuNom").textContent=p?p.nom:HALTE.nom;
    F.textContent=p?p.act:"APPROCHE-TOI DE QUELQUE CHOSE";
    F.disabled=!p;
    secs.forEach(x=>x.classList.remove("actif"))
  }else if(mode==="atelier"){
    F.textContent=AT.premiere?"此れでよし  PRENDRE LA ROUTE":"此れでよし  C'EST LUI";
    F.disabled=false;
    secs.forEach(x=>x.classList.remove("actif"))
  }else if(mode==="planche"){
    F.textContent="PLANCHE DE POSES — "+TYPES_PL[PL.i].toUpperCase();F.disabled=true;
    secs.forEach(x=>x.classList.remove("actif"))
  }else if(mode==="village"){
    const L=PJ.pres;
    $("lieuTxt").textContent=L?L.txt:(matchMedia("(pointer:coarse)").matches?"Touche la scène pour marcher, le bouton pour agir.":"Flèches, ZQSD ou clic pour marcher. E pour agir.");
    $("lieuNom").textContent=L?L.nom:"";
    F.textContent=L?L.kan+"  "+L.act:"APPROCHE-TOI D'UN LIEU";
    F.disabled=!L;
    secs.forEach((s,i)=>s.classList.toggle("actif",!!L&&L.sec===i))
  }else{
    F.textContent="FRAPPER";F.disabled=false;
    /* on ne frappe plus quand la lecon est ailleurs : le bouton dit ou */
    if(tu()===TU_VILLAGE){F.textContent="里 RETOURNE AU VILLAGE";F.disabled=true}
    $("lieu").style.display="none";
    secs.forEach(s=>s.classList.remove("actif"))
  }
  /* la porte du village ne s'allume qu'au moment ou il faut la franchir */
  $("basc").classList.toggle("guide",tu()===TU_VILLAGE&&mode!=="village");
  tuCartouche();tuVoile()
}
$("frapper").onclick=()=>{if(BOU.ouvert){fermerBoutique();return}
  if(ARB.ouvert){basculerVoie();return}
  if(tenterEsquive()||frapperRythme())return;
  snReveiller();
  if(mode==="atelier"){atFermer();return}
  mode==="halte"?agirHalte():(mode==="village"?agir():frapper(false))};

$("basc").onclick=()=>{
  if(mode==="village"){allerA(RETOUR==="halte"&&HALTE.actif?"halte":"route");RETOUR="route";return}
  if(!peutAllerVillage()){note("La route ne revient pas en arrière. Le village a sa porte.");return}
  RETOUR="route";allerA("village")
};
$("bestBtn").onclick=()=>{const b=$("bestiaire");
  b.classList.toggle("on");$("bestBtn").classList.toggle("on",b.classList.contains("on"));
  if(b.classList.contains("on")){majBestiaire();b.scrollIntoView({behavior:"smooth",block:"nearest"})}};
$("frapper").addEventListener("keydown",e=>{if(e.key==="Enter"&&mode==="planche")e.preventDefault()});
/* Le plan etait dessine mais muet : CH_poser() n'etait appelee de nulle
   part, donc on ne pouvait rien y tracer. Voici les trois mains qui
   manquaient — presser, glisser, relacher. */
const chXY=e=>cvPt(e);
cv.addEventListener("mousedown",e=>{
  if(mode!=="champ"||!CH_planOuvert)return;
  const[x,y]=chXY(e);
  /* la croix de fermeture */
  if(x>W-46&&y<48){CH_planOuvert=0;return}
  /* la rangee d'outils */
  const io=CH_outilSous(x,y);
  if(io>=0){CH_outil=CH_OUTILS[io].id;note(CH_OUTILS[io].nom+" — "+CH_OUTILS[io].aide);return}
  /* les ameliorations de la ferme, achetees en gerbes */
  const ia=frAmelSous(x,y);
  if(ia>=0){frAcheter(ia);return}
  const q=CH_caseSous(x,y);
  if(q){CH_peint=1;CH_dernier=q[0]+","+q[1];CH_poser(q[0],q[1])}});
cv.addEventListener("mousemove",e=>{
  if(!CH_peint||mode!=="champ"||!CH_planOuvert)return;
  const[x,y]=chXY(e);
  const q=CH_caseSous(x,y);
  if(!q)return;
  const k=q[0]+","+q[1];
  if(k===CH_dernier)return;              /* une case n'est posee qu'une fois */
  CH_dernier=k;CH_poser(q[0],q[1])});
addEventListener("mouseup",()=>{CH_peint=0;CH_dernier=null});
cv.onmousemove=e=>{const _p=cvPt(e);
  ARB.mx=_p[0]; ARB.my=_p[1];
  if(ARB.ouvert){const q=noeudSous(ARB.mx,ARB.my);ARB.surv=q?q.id:null}
  if(BOU.ouvert)BOU.surv=ligneSous(ARB.my);
  if(mode==="atelier"){atSurvol(ARB.mx,ARB.my);return}
  EMB.surv=(!ARB.ouvert&&!BOU.ouvert&&embranchementVisible()
            &&surEmbranchement(ARB.mx,ARB.my))?1:0;
  cv.style.cursor=EMB.surv?"pointer":((mode==="village"||mode==="halte")?"pointer":"crosshair")
};
cv.onmouseleave=()=>{ARB.surv=null;ARB.mx=ARB.my=-99};
cv.addEventListener("mousemove",e=>{
  if(mode!=="village"){PE_vise=null;return}
  const [x,y]=cvPt(e);
  const z=peSous(x,y);
  PE_vise=z?z.id:null;
  cv.style.cursor=z?"pointer":"pointer"});
cv.onclick=e=>{const [x,y]=cvPt(e);
  if(mode==="atelier"){atClic(x,y);return}
  const cine=(mode==="intro"||mode==="titre"||mode==="succession"||mode==="zone"||mode==="planche");
  if(!cine){
    if(BOU.ouvert){
      if(surFermerB(x,y)){fermerBoutique();return}
      const i=ligneSous(y);
      if(i>=0)acheterLigne(i);
      return
    }
    if(ARB.ouvert){
      if(surFermer(x,y)){basculerVoie();return}
      const q=noeudSous(x,y);
      if(q){poserPoint(q.id);return}
      return                                /* l'arbre ouvert avale le clic */
    }
    /* 突 · la souris ne sert qu'a viser un defaut. Elle et la barre ne
       font plus la meme chose : c'est la tout le combat. Un clic loin du
       point reste une frappe ordinaire, faible pendant la levee. */
    if(E&&E.zone&&E.ry){
      const o=ryCible();
      /* On n'intercepte QUE ce qui s'affiche comme une breche. Sur un temps
         de garde, son corps occupe l'ecran : intercepter la aussi ferait
         d'une frappe ordinaire une faute, et le joueur ne comprendrait pas
         ce qu'il a fait de mal. La feinte, elle, s'affiche en breche —
         donc elle est bien interceptee, et c'est tout son interet. */
      const vise=ryViser(x,y);
      if(vise&&ryTenter("pointe",vise))return}
    if(E&&E.zone&&E.esq&&!E.esq.fait){if(tenterEsquive())return}
    if(surSoleil(x,y)){basculerVoie();return}
    if(surEmbranchement(x,y)){RETOUR="route";allerA("village");return}
  }
  if(mode==="halte"){HA.tx=ROUTE.d+(x-212);
                     HA.y=Math.max(HAUT_H,Math.min(BAS_H,y))}
  else if(mode==="village"){
    /* le panneau prime sur le sol : il est pose dessus */
    const z=peSous(x,y);
    if(z){peAller(z);return}
    PJ.tx=Math.max(24,Math.min(MONDE-24,x+CAMV.x));
    PJ.ty=Math.max(HAUT,Math.min(BAS,y))}
  else if(x/W>.35)frapper(false)};


