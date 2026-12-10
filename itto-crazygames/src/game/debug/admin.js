/* ---------- admin ---------- */
let VIT=1, AUTO=0;
const estAdmin=()=>$("admin").classList.contains("on");
function adminSet(on){return;$("admin").classList.toggle("on",on);
  if(on){eqCurseurs();majBoutons();adRefresh()}}
function majBoutons(){
  ["s1","s5","s25"].forEach(k=>document.querySelector('[data-a="'+k+'"]')
    .classList.toggle("on",+k.slice(1)===VIT));
  [0,1,2,3,4].forEach(i=>{const b=document.querySelector('[data-a="monde'+i+'"]');
    if(b)b.classList.toggle("on",(S.monde||0)===i)});
  const ba=document.querySelector('[data-a="mondeauto"]');
  if(ba){ba.classList.toggle("on",!!S.auto);
    /* « tous les 50 » datait du temps ou la region etait une division du
       compte de morts. Elle se compte en etapes depuis longtemps. */
    ba.textContent=S.auto?"auto : régions enchaînées":"auto : régions FIGÉES"}
  const bh=document.querySelector('[data-a="sauth"]');
  if(bh){bh.classList.toggle("on",!!SAUT_HA);
    bh.textContent="stations : "+(SAUT_HA?"traversées":"on s'arrête")}
  document.querySelector('[data-a="auto"]').classList.toggle("on",!!AUTO);
  document.querySelector('[data-a="auto"]').textContent="auto-frappe : "+(AUTO?"oui":"non")
}
function adRefresh(){
  $("adLog").textContent=
    "mon "+num(S.mon)+"   étape "+S.voie+" ("+(S.etpI||0)+"/"+(S.etpN||1)+")"+
      "   tués "+S.tues+"   honneur "+S.honneur+
    "\nhalte "+iHalte()+"   terre "+(zoneDe(S.voie)+1)+"/"+ZONE_N+
      " de "+zoneLong(zoneDe(S.voie))+" étapes, gardien à "+zoneFin(S.voie)+
      " (dans "+zoneReste(S.voie)+")"+
    "\nfourchette "+etpMin(S.voie)+"-"+etpMax(S.voie)+
    "\nfrappe "+num(degClic())+"   dps "+num(dps())+"   ×global "+multGlobal().toFixed(2)+
    "\nmonde "+monde().nom+"   distance "+Math.round(ROUTE.d)+" px"+
    "   region visee "+MONDES[regionCible()].kan+(TR.actif?"   TRANSITION":"")+
    (TEST.on?"\n試 MODE D'ESSAI — frappe "+num(TEST.deg)+", garde inépuisable":"")+
    "\ndidacticiel "+(tuActif()?("étape "+tu()+"/"+TU_FIN):"terminé")+
    "\ngarde "+S.vie.toFixed(0)+" %   réduction "+Math.round((1-reduction())*100)+
      " %   soin "+soinSec().toFixed(1)+" %/s"+
    (E?"\nennemi "+E.nom+"   "+num(Math.max(0,E.pv))+" / "+num(E.pvMax)+
       (E.boss?"   oni, "+Math.ceil(E.t)+" s":""):"")
}
function setVoie(v){ouvrirEtape(Math.max(1,v));S.station=iHalte();E=null}
function tuerVite(){if(E&&!E.mort){tuer();E.mort=0;pondre()}}
/* Le panneau ecoute les clics et lit data-a. On expose l'action pour
   pouvoir l'appeler sans souris — les bancs d'essai en ont besoin. */
function agirAdmin(a){
  if(!a)return;
  const tous=n=>AMEL.forEach(x=>S.niv[x.id]=Math.max(0,S.niv[x.id]+n));
  if(a==="m3")S.mon+=1e3; else if(a==="m6")S.mon+=1e6; else if(a==="m9")S.mon+=1e9;
  else if(a==="mx")S.mon=Math.max(10,S.mon*10); else if(a==="m0")S.mon=0;
  else if(/^v-?\d+$/.test(a))setVoie(S.voie+ +a.slice(1));
  else if(a==="r1")tous(1); else if(a==="r10")tous(10); else if(a==="r50")tous(50);
  else if(a==="r0")AMEL.forEach(x=>S.niv[x.id]=0);
  else if(a==="h0")S.honneur=0;
  else if(/^h\d+$/.test(a))S.honneur+= +a.slice(1);
  else if(a==="kill")tuerVite();
  else if(a==="kill10"){for(let i=0;i<10;i++)tuerVite()}
  else if(a==="boss"){S.tues=S.tues-(S.tues%10)+9;E=null}
  else if(a==="vie100")S.vie=gardeMax();
  else if(a==="vie10")S.vie=gardeMax()*.1;
  else if(a==="tuemoi"){S.vie=0;mourir()}
  else if(a==="s1"||a==="s5"||a==="s25"){VIT=+a.slice(1);majBoutons()}
  else if(a==="auto"){AUTO^=1;majBoutons()}
  else if(a==="sauth"){SAUT_HA^=1;majBoutons();
    note(SAUT_HA?"Les stations sont traversées — leur effet s'applique au passage."
                :"On s'arrête de nouveau aux stations.")}
  else if(a==="puits"){puitsCD=0;note("Puits rechargé.")}
  else if(a==="lame+"||a==="lame-"){
    S.lame=(((S.lame|0)+(a==="lame+"?1:-1))+LAMES.length)%LAMES.length;
    const K=laSkin();svMarque();
    note(K.kan+" "+K.nom+" — "+K.txt)}
  else if(a==="auchamp"){
    /* on donne le plan au passage : sans lui la porte des champs reste
       fermee, et un bouton de test qui bute sur un verrou ne sert a rien */
    if(!S.dons)S.dons={};
    if(!S.dons.parchemin){S.dons.parchemin=1;note("Plan 図 remis pour le test.")}
    if(BOU.ouvert)fermerBoutique();
    if(ARB.ouvert)basculerVoie();
    const L=LIEUX.find(x=>x.id==="champs");
    if(mode!=="village")allerA("village");
    PJ.x=L.x-34;PJ.y=294;PJ.tx=null;PJ.dir=1;
    CAMV.x=Math.max(0,Math.min(MONDE-W,PJ.x-W*.45));
    PJ.pres=proche();
    note("Devant les champs. E pour descendre.");maj()}
  else if(a==="eqraz"){
    for(const k in EQ_DEF)EQ[k]=EQ_DEF[k];
    eqRefresh();
    if(E&&!E.mort&&!E.zone){E=null;pondre()}
    note("Équilibrage : valeurs d'origine rétablies.")}
  else if(a==="rendu"){
    FIG.on=FIG.on?0:1;
    e.target.textContent="墨 rendu : "+(FIG.on?"figure":"brut");
    note(FIG.on?"Rendu figure : cerne, valeurs, réserves, brosse."
               :"Rendu brut : les aplats d'origine, sans aucune passe.")}
  else if(a==="neuf"){
    NEUF.on=!NEUF.on;
    e.target.textContent="九 gardien : "+(NEUF.on?"un neuvième par clic":"normal");
    note(NEUF.on?"Chaque clic retire un neuvième de la garde totale du gardien."
                :"Les dégâts sur le gardien reviennent à la normale.")}
  else if(a==="test"){
    TEST.on=!TEST.on;
    e.target.textContent="試 mode d'essai : "+(TEST.on?"oui":"non");
    if(TEST.on)S.vie=gardeMax();
    note(TEST.on?("Mode d'essai : frappe à "+num(TEST.deg)+", garde inépuisable.")
                :"Mode d'essai coupé. La frappe et la garde reviennent à la normale.")}
  else if(a.startsWith("tu")&&/^tu[0-6]$/.test(a))tutoAller(+a.slice(2));
  else if(a==="planche"){
    if(mode==="planche")allerA("route");
    else{mode="planche";$("lieu").style.display="none";
         document.querySelector('[data-a="planche"]').classList.add("on")}}
  else if(a==="plsuiv"){PL.i=(PL.i+1)%TYPES_PL.length;if(mode!=="planche")mode="planche"}
  else if(a==="nu"){PL.nu^=1;
    document.querySelector('[data-a="nu"]').textContent="décor : "+(PL.nu?"non":"oui");
    document.querySelector('[data-a="nu"]').classList.toggle("on",!!PL.nu)}
  else if(a==="shake"){secousse(11)}
  else if(a==="yokai"){YO.force=YO.force?0:1;
    document.querySelector('[data-a="yokai"]').classList.toggle("on",!!YO.force);
    note(YO.force?"Les yōkai ne se cachent plus.":"Les yōkai reprennent l'ombre.")}
  else if(a==="mondeauto"){S.auto=S.auto?0:1;majBoutons();
    note(S.auto?("Les régions s'enchaînent : "+[0,1,2,3,4,5].map(zoneLong).join("/")
                 +" étapes. Prochaine terre à l'étape "+(zoneFin(S.voie)+1)+".")
               :"Régions figées — plus aucun changement de terre.")}
  else if(/^monde\d$/.test(a)){
    /* Celui-ci desaligne vraiment S.monde de l'etape : on gele, sinon la
       progression te ramene aussitot. Mais on le DIT — c'etait silencieux,
       et c'est ce silence qui faisait passer le gel pour un bug. */
    S.auto=0;allerMonde(+a.slice(5));majBoutons();
    note("Monde forcé — progression gelée. « auto » pour la relancer.")}
  else if(a==="succ"){lancerSuccession();note("Succession lancée depuis l'admin.")}
  else if(a==="intro"){rejouerIntro()}
  else if(a==="zone2"){allerMonde(2);lancerZone(2,0)}
  else if(a==="zone1"){allerMonde(1);lancerZone(1,0)}
  else if(a==="zone4"){allerMonde(4);lancerZone(4,0)}
  /* Les rizieres en ont deux : le miroir d'eau au seuil, le montage de la
     famine a la ferme. On peut appeler l'une ou l'autre. */
  /* Ces six boutons ne font QUE jouer une cinematique. Ils coupaient
     S.auto au passage — et comme S.auto est sauvegarde avec le reste de S,
     il ne se rallumait plus jamais : apres une seance a tester les
     entrees de region, plus aucune terre ne changeait, quel que soit le
     nombre d'etapes franchies. La zone devenait infinie.
     Si la region visee ne correspond plus a l'etape apres l'apercu, la
     progression ramene tranquillement le joueur ou il doit etre. C'est le
     comportement correct, pas quelque chose dont il faut se proteger. */
  else if(a==="zone3"){allerMonde(3);lancerZone(3,2,"entree")}
  else if(a==="zone5"){allerMonde(5);lancerZone(5,4)}
  else if(a==="zoneferme"){allerMonde(3);lancerZone(3,2,"ferme")}
  else if(/^gd[0-4]$/.test(a)){
    /* on emmene le joueur dans la bonne region, au bout de sa derniere
       etape, et l'on efface la marque : sinon le gardien reste couche */
    const i=+a.slice(2), id=MONDES[i].id;
    /* pas de S.auto=0 ici : ouvrirEtape(fin) plus bas pose l'etape du
       gardien de cette terre, donc regionCible() tombe deja juste */
    allerMonde(i);
    if(S.gardiens)delete S.gardiens[id];
    if(id==="route")S.dons={};
    /* l'etape du gardien de cette terre-la, dans le premier cycle */
    let fin=0;for(let k=0;k<=i;k++)fin+=zoneLong(k);
    ouvrirEtape(fin);S.etpI=Math.max(0,S.etpN-1);S.station=iHalte();
    HALTE.actif=0;E=null;ROUTE.arret=false;DROP.length=0;FRAG.length=0;
    note((GARDIENS[id]?GARDIENS[id].tiers[0].nom:"Le gardien")+" t'attend au bout de la zone.")}
  else if(a==="mus"){MUS.on=!MUS.on;e.target.textContent="鼓 tambour : "+(MUS.on?"oui":"non");
    if(!MUS.on)musArreter();else if(E&&E.zone&&!E.mort)musDemarrer();
    note("Tambour "+(MUS.on?"rallumé":"coupé")+".")}
  else if(a==="palier"){
    if(!E||!E.zone)note("Le gardien n'est pas là.");
    else{const n=Math.min(G_SEUIL.length-1,E.tier+1);
      E.pv=E.pvMax*G_SEUIL[n]+1;verifPalier();
      note("Garde poussée au palier "+n+".")}}
  else if(a==="finzone"){
    /* on se pose juste avant la derniere halte de la region courante */
    const cible=Math.max(1,zoneFin(S.voie)-ETP_HALTE+1);
    ouvrirEtape(cible);S.station=iHalte();E=null;ROUTE.arret=false;
    note("Fin de région : étape "+S.voie+", le gardien est à l'étape "+zoneFin(S.voie)+".")}
  else if(a.indexOf("ha_")===0){
    /* l ancienne table STATIONS n existe plus : on pioche dans le vivier
       de noms du type demande, pour la region courante */
    const t=a.slice(3);
    const V=NOMS_HALTE[monde().id]||NOMS_HALTE.route;
    const L=V[t];
    S.station=iHalte();
    HALTE.wx=ROUTE.d+660;HALTE.type=t;
    HALTE.nom=t==="appel"?"La ferme du bas-village":(L?L[0]:t);
    HALTE.fait=0;HALTE.actif=1;HALTE.ban=0;
    note("Station forcée : "+HALTE.nom+".")}
  else if(a==="fincine"){
    if(mode==="zone")finZone();
    else if(mode==="succession")finSuccession();
    else if(mode==="intro"||mode==="titre"){INTRO.f=ACTE.titre;mode="titre";majEcrans()}}
  else if(a==="raz"){S.mon=0;S.honneur=0;S.retraites=0;AMEL.forEach(x=>S.niv[x.id]=0);
    setVoie(1);VIT=1;AUTO=0;majBoutons();note("Tout est remis à zéro.")}
  maj();adRefresh()
}
$("admin").addEventListener("click",e=>{
  const a=e.target.dataset&&e.target.dataset.a;
  if(a)agirAdmin(a)});
addEventListener("keydown",e=>{
  if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==="a"){e.preventDefault();adminSet(!estAdmin())}
  /* 墨 · bascule des deux rendus sans passer par le panneau : c'est en
     plein combat qu'on voit lequel des deux tient. */
  if(false){e.preventDefault();
    FIG.on=FIG.on?0:1;
    const b=document.querySelector('[data-a="rendu"]');
    if(b)b.textContent="墨 rendu : "+(FIG.on?"figure":"brut");
    note(FIG.on?"Rendu figure.":"Rendu brut.")}});
let sc=0,st=0;
$("sceau").style.cursor="pointer";
$("sceau").title="Triple-clic : mode admin";
$("sceau").onclick=()=>{const n=Date.now();if(n-st>700)sc=0;st=n;
  if(++sc>=3){sc=0;adminSet(!estAdmin())}};
if(/admin/i.test(location.hash+location.search))adminSet(true);

$("passer").onclick=()=>{
  if(mode==="zone"){finZone();return}
  if(mode==="succession"){finSuccession();return}
  INTRO.f=ACTE.titre;mode="titre";majEcrans()};
/* Une fois qu'on est passe du titre a la route, on l'inscrit dans la
   partie : Sekigahara ne se raconte qu'une fois par ronin. */
function lancerJeu(){if(mode!=="titre")return;
  S.introVue=1;svMarque();
  /* 装 · on ne part pas sans savoir qui part. Une fois l'allure arretee,
     on ne repasse plus par ici : le bouton de la barre suffit. */
  if(!S.look||!S.look.fait){atOuvrir("route",1);return}
  allerA("route");majEcrans()}
cv.addEventListener("click",lancerJeu);
/* --- 記 · la barre des comptes --- */
function majComptes(){
  const sel=$("cptSel");if(!sel)return;
  const l=svComptes();
  sel.innerHTML="";
  const o0=document.createElement("option");
  o0.value="";o0.textContent=SV_OK?"— aucun compte —":"enregistrement indisponible";
  sel.appendChild(o0);
  l.forEach(c=>{const o=document.createElement("option");
    o.value=c.id;o.textContent=c.nom+"  · étape "+(c.voie||1);
    if(c.id===SV_compte)o.selected=true;sel.appendChild(o)});
  $("cptEtat").textContent=SV_compte?"enregistré automatiquement":
    (SV_OK?"rien n'est enregistré tant qu'aucun compte n'existe":"");
}
$("cptSel").onchange=e=>{const id=e.target.value;
  if(!id){SV_compte=null;majComptes();return}
  if(!svCharger(id))note("Ce compte est illisible.")};
$("cptNew").onclick=()=>{
  const n=prompt("Nom du compte :","");
  if(n===null)return;svNouveau(n)};
$("cptSave").onclick=()=>{
  if(!SV_compte){note("Crée d'abord un compte.");return}svSauver()};
$("cptDel").onclick=()=>{
  if(!SV_compte){note("Aucun compte sélectionné.");return}
  const c=svComptes().find(x=>x.id===SV_compte);
  if(confirm("Effacer le compte « "+(c?c.nom:"?")+" » ? C'est définitif."))
    svSupprimer(SV_compte)};
$("cptExp").onclick=()=>{
  const t=svCode();
  if(!t){note("Rien à copier.");return}
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(t).then(
      ()=>note("Code copié : "+t.length+" caractères. Colle-le sur l'autre appareil."),
      ()=>prompt("Copie ce code :",t));
  else prompt("Copie ce code :",t)};
/* Reprendre une partie venue d'ailleurs — d'un code ou d'un fichier.
   Sans compte ouvert, on en cree un : sinon la partie importee vivait le
   temps de l'onglet et disparaissait a la fermeture. C'etait le cas le
   plus courant, puisqu'on importe justement quand on n'a rien ici. */
function svReprendre(p,source){
  if(!p||!p.s){note("Sauvegarde illisible.");return false}
  if(SV_compte&&!confirm("Remplacer la partie en cours par celle-ci ?"))return false;
  svAppliquer(p);
  if(!SV_compte){
    const nom=(p.nom||"").slice(0,18)||("reprise "+new Date().toLocaleDateString("fr-FR"));
    const id=svIdNeuf();
    const l=svComptes();
    l.push({id,nom,cree:Date.now(),vu:Date.now(),voie:S.voie,record:S.record});
    svListe(l);SV_compte=id}
  /* TR.actif garde la distance a laquelle la transition a commence. Si
     ROUTE.d repart de zero sans le desarmer, l'ecart ne repasse jamais
     au-dessus de TR.len : majRegion() sort alors sur son premier test, a
     chaque image, et plus aucune region ne change. allerMonde() et
     finSuccession() le desarment deja ; les chargements l'oubliaient. */
  TR.actif=0;
  E=null;ROUTE.d=0;ROUTE.arret=false;DROP.length=0;FRAG.length=0;
  allerMonde(S.monde|0);allerA("route");
  if(!S.etpN)ouvrirEtape(S.voie||1);
  S.station=iHalte();HALTE.actif=0;pondre();maj();
  svSauver(1);majComptes();sonLire();
  note("Partie reprise depuis "+source+" : étape "+S.voie+".");
  return true}

$("cptImp").onclick=()=>{
  const t=prompt("Colle ici le code d'une partie :","");
  if(!t)return;
  svReprendre(svLireCode(t),"un code")};

/* Le fichier plutot que le code : le code d'une partie avancee depasse la
   longueur qu'une boite de dialogue accepte, et se coupait en silence. */
$("cptDl").onclick=()=>{
  const c=SV_compte?svComptes().find(x=>x.id===SV_compte):null;
  const nom=(c?c.nom:"partie").replace(/[^\w\-]+/g,"-").slice(0,18)||"partie";
  const d=new Date(), p2=n=>String(n).padStart(2,"0");
  const a=document.createElement("a");
  const b=new Blob([JSON.stringify(svPaquet())],{type:"application/json"});
  a.href=URL.createObjectURL(b);
  a.download="itto-"+nom+"-"+d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+".json";
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
  note("Sauvegarde téléchargée. Garde ce fichier : il rouvre la partie n'importe où.")};

$("cptFic").onclick=()=>$("cptFicIn").click();
$("cptFicIn").onchange=e=>{
  const f=e.target.files&&e.target.files[0];
  e.target.value="";
  if(!f)return;
  const r=new FileReader();
  r.onload=()=>{let p=null;
    try{p=JSON.parse(r.result)}catch(err){p=svLireCode(r.result)}
    svReprendre(p,"le fichier")};
  r.onerror=()=>note("Ce fichier n'a pas pu être lu.");
  r.readAsText(f)};
/* on n'enregistre pas a chaque geste, mais on n'en perd jamais un a la
   fermeture : la derniere ecriture se fait au moment ou l'on s'en va */
addEventListener("beforeunload",()=>{if(SV_compte)svSauver(1)});
addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden"&&SV_compte)svSauver(1)});
/* le dernier compte ouvert se recharge tout seul */
let SV_reprise=0;
(function(){
  if(!SV_OK)return;
  const l=svComptes();
  if(!l.length)return;
  const der=l.slice().sort((a,b)=>(b.vu||0)-(a.vu||0))[0];
  if(der&&svCharger(der.id,1))SV_reprise=1})();
if(SV_OK&&!SV_compte){
  /* CrazyGames : pas de gestion de comptes à l'écran, la partie s'enregistre toute seule */
  const l=svComptes(), id=svIdNeuf();
  l.push({id,nom:"Ronin",cree:Date.now(),vu:Date.now(),voie:S.voie,record:S.record});
  svListe(l);SV_compte=id;svSauver(1)}
majComptes();
$("pleinBtn").onclick=()=>{pleinEcran();bruit("clic")};
$("recBtn").onclick=()=>recBasculer();
recMaj();
majPlein();
/* Une premiere mesure une fois la page posee : avant la mise en page, la
   toile n'a pas encore sa largeur d'affichage. */
majResolution(1);
addEventListener("load",()=>majResolution(1));

$("sonBtn").onclick=()=>{SN.on=SN.on?0:1;snReveiller();sonMaj();
  if(SN.on)bruit("clic")};
$("sonM").oninput=e=>{SN.volM=+e.target.value;snReveiller();sonMaj()};
$("sonB").oninput=e=>{SN.volB=+e.target.value;snReveiller();sonMaj();bruit("clic")};
$("sonM").value=SN.volM;$("sonB").value=SN.volB;

sonLire();

/* Ouvert par double-clic, le jeu tourne en file:// — et la, chaque fichier
   a son propre coffre : itto_44.html ne voit pas les comptes crees dans
   itto_43.html, ni la meme page rangee dans un autre dossier. Ce n'est pas
   la sauvegarde qui casse, c'est l'adresse qui change. On le dit une bonne
   fois, plutot que de laisser croire a une perte. */
(function(){
  const av=$("cptAvert");if(!av)return;
  if(location.protocol!=="file:"){
    if(!SV_OK){
      av.innerHTML="<b>Ce navigateur refuse d'enregistrer.</b> "
        +"Vérifie qu'il n'est pas en navigation privée, et que les cookies "
        +"ne sont pas bloqués pour cette page.";
      av.classList.add("on")}
    return}
  const n=svComptes().length;
  av.innerHTML="<b>Cette page est ouverte depuis un fichier.</b> "
    +"Les comptes sont alors attachés à ce fichier précis : le renommer, le déplacer, "
    +"ou ouvrir une nouvelle version repart d'une ardoise vide. Les anciens comptes "
    +"ne sont pas perdus — ils sont restés avec l'ancien fichier."
    +"<br>Pour reprendre une partie ici : rouvre l'ancienne page, "
    +"<b>télécharger</b>, puis reviens et <b>ouvrir un fichier</b>."
    +(n?"":"<br>Pour n'avoir plus à le refaire : garde toujours le même nom de fichier "
        +"au même endroit, et écrase-le à chaque mise à jour.");
  av.classList.add("on")})();

