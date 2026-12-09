/* ---------- 導 · le guide ----------
   Un panneau qui dit tout ce que le jeu permet — et surtout ce qu'il fait
   tout seul. Les chiffres sont lus dans l'état de la partie, à chaque
   ouverture puis chaque seconde : rien n'est recopié en dur. */
function initGuide(){
  var panel=document.createElement("div");panel.id="guide";
  panel.innerHTML='<button class="ovx" id="guideX">✕ FERMER</button><h2>導 Le guide</h2>'
    +'<p class="chapo">Tout ce que tu peux faire, tout ce que tu peux acheter — et ce qui se joue sans toi.</p>'
    +'<div class="gtabs" id="gtabs"></div><div id="gbody"></div>';
  document.getElementById("feuille").appendChild(panel);
  var btn=document.getElementById("guideBtn"), body=document.getElementById("gbody"), tabs=document.getElementById("gtabs");
  var TABS=[["auto","自動 Automatisation",1],["acheter","銭 Acheter"],["avenir","次 Prochaines étapes"],
            ["lieux","里 Où aller"],["bases","基 Les bases"]];
  var cur="auto", timer=null;

  function F(x,n){return x.toFixed(n).replace('.',',')}
  function N(x){try{return num(x)}catch(e){return String(Math.round(x))}}
  function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
  function row(k,n,d,c,cls){return '<div class="grow '+(cls||"")+'"><span class="k">'+k+'</span><span class="n">'+n
    +'</span><span class="d">'+d+'</span><span class="c">'+(c||"")+'</span></div>'}
  function card(v,l){return '<div class="gcard"><b>'+v+'</b><span>'+l+'</span></div>'}
  function tip(t){return '<div class="gtip">'+t+'</div>'}
  function manque(c){var m=c-S.mon;return m>0?"manque "+N(m)+" 銭":"✓ abordable"}
  function colAmel(col){return AMEL.filter(function(a){return a.col===col})}

  /* l'étape à partir de laquelle le temple accepte de te laisser partir */
  function etapeRetraite(){
    for(var v=1;v<60;v++){
      if(Math.floor(Math.pow(Math.max(0,v-3)/2,1.3)*(1+aRang("volonte")*.25))>=1)return v}
    return 5}

  /* ---- 自動 · ce qui se fait sans toi ---- */
  function tabAuto(){
    var h="", d=dps(), c=degClic(), sec=soinSec();
    h+='<h3>Ce que ta lame fait toute seule</h3>';
    h+='<p class="gnote">Tu n\'as pas besoin de marteler : <em>tes alliés frappent l\'ennemi à chaque seconde</em>, '
      +'dès que tu l\'as rejoint, même les mains lâchées. Plus tu les paies, plus le jeu tourne sans toi — '
      +'c\'est le cœur de la progression.</p>';
    h+='<div class="gcards">'+card(N(d),"dégâts auto / seconde")+card(N(c),"dégâts par frappe")
      +card(sec?sec.toFixed(1)+" %":"—","garde rendue / seconde")+card("×"+F(multGlobal(),2),"multiplicateur global")+'</div>';
    if(d<=0)h+=tip('Tu n\'as encore aucun allié : <em>l\'auberge</em> (au village) loue le premier Rōnin pour '
      +N(cout(AMEL.filter(function(a){return a.id==="ronin"})[0]))+' 銭. C\'est le premier pas vers un jeu qui avance seul.');
    else h+=tip('Une frappe vaut '+(d>0?F(c/d,1):"∞")+' seconde'+(c/d>=2?"s":"")+' de tes alliés. '
      +(c/d>5?'Investis dans l\'auberge : taper n\'est plus ta meilleure source de dégâts.':
        'Ton armée est déjà plus régulière que ton bras.'));

    h+='<h3>Les alliés — des dégâts par seconde</h3>';
    var best=null,bestR=1e99,allies=colAmel(1).filter(function(a){return a.dp});
    allies.forEach(function(a){var r=cout(a)/(a.dp*multGlobal());if(r<bestR){bestR=r;best=a.id}});
    allies.forEach(function(a){
      var n=lvl(a.id), c1=cout(a), gain=a.dp*multGlobal();
      h+=row(a.kan,esc(a.nom),(n?"rang "+n+" · "+N(n*gain)+" dégâts/s en ce moment":"pas encore recruté")
        +' · +'+N(gain)+'/s par rang'+(a.id===best?' · <b>★ meilleur rapport</b> ('+N(bestR)+' 銭 par dégât/s)':''),
        N(c1)+' 銭<br><small>'+manque(c1)+'</small>',S.mon>=c1?"ok":"")});
    colAmel(1).filter(function(a){return a.mg}).forEach(function(a){
      var n=lvl(a.id), c1=cout(a);
      h+=row(a.kan,esc(a.nom),'multiplie <em>tout</em> : frappes et alliés. '+(n?"rang "+n+" → ×"+F(1+n*a.mg,2):"pas encore acheté")
        +' · chaque rang ajoute +'+Math.round(a.mg*100)+' %',N(c1)+' 銭<br><small>'+manque(c1)+'</small>',S.mon>=c1?"ok":"")});

    h+='<h3>術 Les arts du sanctuaire <small style="font-weight:400;color:var(--lavis)">— des événements qui reviennent</small></h3>';
    h+='<p class="gnote">Au <em>sanctuaire</em> (village, à gauche de la forge), tu apprends des arts : toutes les 8 à 30 secondes, <em>quelque chose descend du ciel</em> '
      +'— flèches, dragon, foudre, tengu, lune — et frappe l\'ennemi à ta place. Chaque rang d\'un art ajoute <em>un pourcentage de ta puissance</em> '
      +'(dégâts auto + 3 frappes par seconde) : il vieillit bien, puisqu\'il grossit avec tout le reste. '
      +'Ils se déclenchent dès que tu as rejoint un ennemi, <em>se transmettent à l\'héritier</em>, mais se taisent pendant les passages de gardien.</p>';
    ARTS.forEach(function(a){
      var n=lvl(a.id), c1=cout(a), ct=RIT.cd[a.id];
      h+=row(a.kan,esc(a.nom),esc(a.txt)+' · <em>toutes les '+a.T+' s</em>'+(n?' · +'+Math.round(n*a.k*100)+' % de ta puissance (≈ '+N(artTotal(a))+' dégâts par déclenchement'+(ct>0?', prochain dans '+Math.ceil(ct)+' s':', prêt')+')':''),
        N(c1)+' 銭<br><small>'+manque(c1)+'</small>',S.mon>=c1?"ok":"")});
    h+='<h3>Les autres mécaniques automatiques</h3>';
    h+=row("歩","La marche","Le héros avance seul d\'ennemi en ennemi. Taper accélère la course tant que tu n\'as pas rejoint l\'ennemi"
      +(aRang("foulee")?' (foulée ×'+(1+aRang("foulee")*.18).toFixed(2)+')':'')+'.',"");
    h+=row("薬","Onguent","Rend de la garde en continu, même en plein combat. "+(sec?"Aujourd\'hui : "+F(sec,1)+" % par seconde.":"Pas encore acheté (forge)."),"");
    h+=row("井","Le puits","Une offrande toutes les 30 s : <em>"+N(Math.ceil(dps()*12+22*S.voie))+" 銭</em> en ce moment. "
      +"Elle grossit avec tes dégâts automatiques — un puits, c'est du revenu passif.","");
    h+=row("田","Les rizières","L'eau circule d'un bassin à l'autre et le riz pousse seul ("+Math.round(frPousse())+" s). Tu n'as qu'à faucher et vendre : "
      +"<em>"+frPrix()+" 銭 la gerbe</em> au brocanteur. Fumure, rangs et faucille accélèrent le tout.",
      (S.appelFait||aDon("parchemin"))?"ouvert":"fermé","");
    h+=row("族","La lignée","Chaque succession laisse de l\'honneur (+6 % de dégâts partout, à vie) et un trait qui s\'ajoute : "
      +"alliés, frappe, butin ou chrono des oni. Ta bourse, la forge et l\'armurerie passent à l\'héritier — mais <em>le camp se disperse</em> : alliés et Bannière repartent à zéro, à toi de les recruter de nouveau.","");
    h+=row("魂","Les passages","Pendant un passage de gardien, les barres sont affichées : ni tes alliés ni tes frappes ne comptent, "
      +"seul le coup du passage traverse. C\'est le seul moment où la main reprend la main.","");
    h+=tip('<b>Attention :</b> à chaque succession (retrait ou chute), tes <em>alliés et la Bannière retombent à zéro</em> et les points de voie temporaires s\'éteignent. '
      +'Forge, armurerie, bourse, honneur et points permanents restent.');
    h+=tip('<b>Stratégie :</b> 1) loue des Rōnin dès le départ, 2) passe aux archers puis aux moines dès que le rapport 銭 / dégâts s\'améliore, '
      +'3) la Bannière multiplie le tout — achète-la quand tes alliés pèsent plus que tes frappes, '
      +'4) les arts du sanctuaire valent le coup dès que ta puissance est solide : c\'est le meilleur investissement qui reste à l\'héritier, '
      +'5) laisse le puits et les rizières t\'enrichir pendant que tu avances.');
    return h}

  /* ---- 銭 · tout ce qui s'achète ---- */
  function lignesAmel(col,titre,sous){
    var h='<h3>'+titre+' <small style="font-weight:400;color:var(--lavis)">'+sous+'</small></h3>';
    colAmel(col).forEach(function(a){
      var n=lvl(a.id), c1=cout(a);
      h+=row(a.kan,esc(a.nom),(n?"rang "+n+" : "+esc(a.eff(n))+" → ":"")+"rang "+(n+1)+" : "+esc(a.eff(n+1)),
        N(c1)+' 銭<br><small>'+manque(c1)+'</small>',S.mon>=c1?"ok":"")});
    return h}
  function tabAcheter(){
    var h='<p class="gnote">Ta bourse : <em>'+N(S.mon)+' 銭</em>. Chaque rang coûte plus cher que le précédent (×1,14 à ×2,6 selon l\'objet).</p>';
    h+=lignesAmel(0,"鍛 La forge","— ce que tu portes toi-même");
    if(S.breches>0)h+=row("打","Reforger la lame",S.breches>=100?"brisée : elle ne mord plus qu\'à ×0,15":S.breches+" brèches, dégâts −"+Math.round((1-usure())*100)+" %",
      N(coutReparation())+' 銭<br><small>'+manque(coutReparation())+'</small>',S.mon>=coutReparation()?"ok":"");
    h+=lignesAmel(1,"宿 L'auberge","— ceux qui frappent sans toi");
    h+=lignesAmel(2,"具 L'armurerie","— ce qui te garde debout");
    h+=lignesAmel(3,"術 Le sanctuaire","— des événements qui reviennent (restent à l\'héritier)");
    h+='<h3>装 Le teinturier — l\'apparence</h3>';
    var tot=0,pos=0;try{Object.keys(COSM).forEach(function(k){COSM[k].l.forEach(function(x){tot++})});}catch(e){}
    h+=row("装",tot+" pièces d\'allure","Tête, masque, vêtement, dos, ceinture. Purement esthétique : ne change aucun chiffre du combat. Les prix montent à chaque pièce.","tout au long de la partie");
    h+='<h3>道 L\'arbre de la voie — des points, pas des 銭</h3>';
    h+=row("日","Points permanents","1 point toutes les 3 étapes de ton meilleur parcours ("+S.record+" → "+ptsPerm()+" points). Libres : <em>"+permLibres()+"</em>. À poser avant de reprendre la route.","");
    h+=row("拝","Points temporaires","Se gagnent en priant aux autels des haltes (2 avec Recueillement) et meurent avec le héros. Libres : <em>"+tempLibres()+"</em>.","");
    h+='<p class="gnote">12 nœuds en 3 voies — <b>la lame</b> (frappe, ébrèchement, premier sang), <b>l\'âme</b> (garde, bénédiction, honneur), <b>la route</b> (course, butin, double coup). '
      +'Ouvre l\'arbre en touchant le <em>soleil 日 en haut à droite de la scène</em>.</p>';
    h+='<h3>米 La ferme — des gerbes, pas des 銭</h3>';
    FR_AMEL.forEach(function(a){
      var n=frNiv(a), max=a.max, c1=frCout(a), fin=n>=max;
      h+=row(a.kan,esc(a.nom),esc(a.eff(n))+(fin?" · au maximum":" → "+esc(a.eff(n+1))),
        fin?"max":c1+' 米<br><small>'+(S.riz>=c1?"✓ abordable":"manque "+(c1-S.riz)+" gerbes")+'</small>',(!fin&&S.riz>=c1)?"ok":"")});
    h+='<p class="gnote">Gerbes en grenier : <em>'+S.riz+'</em>. Le brocanteur les rachète '+frPrix()+' 銭 pièce — c\'est la seule passerelle de la ferme vers la bourse.</p>';
    h+='<h3>店 Ce qui se revend</h3>';
    h+=row("刃","Lames dorées",S.armes?S.armes+" en main, valeur "+N(S.armesVal)+" 銭 (brocanteur ou colporteur des haltes)":"Rien en main. Elles se trouvent parfois sur les champs de bataille.","");
    return h}

  /* ---- 次 · ce qui vient ---- */
  function prochain(col){
    var l=colAmel(col).slice().sort(function(a,b){return cout(a)-cout(b)});return l[0]}
  function tabAvenir(){
    var h='<h3>Tes prochains achats</h3>';
    [[0,"鍛","La forge"],[1,"宿","L'auberge"],[2,"具","L'armurerie"],[3,"術","Le sanctuaire"]].forEach(function(t){
      var a=prochain(t[0]);if(!a)return;var c1=cout(a);
      h+=row(t[1],t[2]+" — "+esc(a.nom),"rang "+(lvl(a.id)+1)+" : "+esc(a.eff(lvl(a.id)+1)),N(c1)+' 銭<br><small>'+manque(c1)+'</small>',S.mon>=c1?"ok":"")});
    var neuf=AMEL.filter(function(a){return lvl(a.id)===0}).sort(function(a,b){return cout(a)-cout(b)}).slice(0,3);
    if(neuf.length){h+='<h3>Pas encore débloqué chez les marchands</h3>';
      neuf.forEach(function(a){var c1=cout(a);h+=row(a.kan,esc(a.nom),esc(a.eff(1))+" (rang 1)",N(c1)+' 銭<br><small>'+manque(c1)+'</small>',S.mon>=c1?"ok":"")})}

    h+='<h3>La route devant toi</h3>';
    try{
      var z=zoneDe(S.voie), M=MONDES[z], reste=zoneFin(S.voie), G=GARDIENS[M.id];
      h+=row(M.kan,"Région : "+esc(M.nom),"étape "+S.voie+" · "+(G?(gardienFait(M.id)?"son gardien est tombé":"gardien <em>"+esc(G.tiers[0].nom)+"</em> dans "+reste+" étape"+(reste>1?"s":"")):"pas de gardien ici pour l\'instant"),"");
      var deb=0;
      MONDES.forEach(function(m,i){
        var fin=deb+zoneLong(i), vu=S.record>=deb+1||S.voie>deb;
        var g=GARDIENS[m.id];
        h+=row(m.kan,esc(m.nom),"étapes "+(deb+1)+" à "+fin+(g?" · gardien "+esc(g.tiers[0].nom)+(gardienFait(m.id)?" ✓":""):" · pas de gardien"),vu?"vue":"à découvrir",vu?"":"lock");
        deb=fin});
    }catch(e){}
    h+='<p class="gnote">Une halte toutes les 10 étapes : repos (garde pleine, lame réparée de 6 brèches), autel (point de voie + bénédiction), colporteur (rachète tes lames dorées), '
      +'rencontre, et la <em>porte du village</em> — seule façon de revenir acheter.</p>';

    h+='<h3>Objectifs de progression</h3>';
    var et=etapeRetraite(), g=gainRetraite();
    h+=row("寺","Se retirer au temple",g>=1?"Maintenant : <em>+"+g+" honneur</em> (+"+(g*6)+" % de dégâts permanents), un héritier prend ta lame. "
      +"Tomber au combat rapporte la moitié.":"Possible dès l\'étape <em>"+et+"</em> (tu es à "+S.voie+"). Tomber plus tôt rapporte moins, mais jamais rien après l\'étape 4.",
      g>=1?"prêt":"étape "+et,g>=1?"ok":"lock");
    var prochainPt=(ptsPerm()+1)*3;
    h+=row("日","Prochain point de voie","à l\'étape "+prochainPt+" de ton meilleur parcours (record : "+S.record+")",(prochainPt-S.record>0?prochainPt-S.record+" étapes":"✓"),"");
    if(permLibres()+tempLibres()>0)h+=row("日","Points à poser","Tu as <em>"+(permLibres()+tempLibres())+"</em> point(s) non posés — touche le soleil en haut à droite.","à poser","ok");
    h+=row("田","Les rizières",(S.appelFait||aDon("parchemin"))?"Ouvertes. Descends depuis le village (les champs, tout à droite).":"Fermées : réponds à l\'appel de la ferme (halte « appel »), ou prends le plan sur le gardien de la route.",
      (S.appelFait||aDon("parchemin"))?"ouvert":"fermé",(S.appelFait||aDon("parchemin"))?"ok":"lock");
    h+=row("族","Lignée",S.lignee.length+" génération"+(S.lignee.length>1?"s":"")+", honneur "+S.honneur+" (+"+(S.honneur*6)+" %)","");
    h+=row("獣","Bestiaire","Chaque ennemi rencontré s\'y inscrit — le bouton BESTIAIRE (ou la touche B) montre ce qu\'il reste à croiser.","");
    return h}

  /* ---- 里 · où aller ---- */
  function tabLieux(){
    var h='<h3>Le village</h3><p class="gnote">On y entre au tout début d\'une route (avant le premier ennemi), après une succession, ou par la '
      +'<em>porte du village</em> d\'une halte. Marche avec les flèches / ZQSD, ou touche la scène ; <span class="gkey">E</span> (ou le bouton) pour agir.</p>';
    [["鳥","Le torii","Reprendre la route."],
     ["鍛","La forge","Aiguiser la lame, kata, souffle, esprit, armure, onguent ; reforger si elle est ébréchée."],
     ["宿","L'auberge","Recruter des Rōnin, archers, moines, onmyōji — et la Bannière du clan."],
     ["具","L'armurerie","Garde : dō, kote, kabuto, jinbaori."],
     ["社","Le sanctuaire","Apprendre les arts : pluie de flèches, souffle du dragon, foudre, lames du tengu, lune écarlate."],
     ["装","Le teinturier","Changer d'allure (35 pièces, sans effet sur le combat)."],
     ["店","Le brocanteur","Vendre les gerbes de riz, puis les lames dorées."],
     ["井","Le puits","Une offrande de 銭 toutes les 30 s (grossit avec tes dégâts auto)."],
     ["寺","Le temple","Se retirer : succession, honneur, nouveau héros."],
     ["田","Les champs","La ferme : creuser, relier, semer, faucher, vendre."]].forEach(function(r){h+=row(r[0],r[1],r[2],"")});
    h+='<h3>Les haltes</h3>';
    [["休","Repos","Garde pleine, 6 brèches réparées."],["拝","Autel","Prière : garde pleine, bénédiction (frappe ×1,6), 1 point de voie temporaire."],
     ["商","Colporteur","Rachète tes lames dorées."],["逢","Rencontre","Une femme au bord du chemin. Elle se souvient de toi."],
     ["門","Porte du village","Retour au village."],["募","L'appel","La ferme t'attend (rizières)."]].forEach(function(r){h+=row(r[0],r[1],r[2],"")});
    h+='<h3>Touches</h3><p class="gnote"><span class="gkey">Espace</span> frapper / parer · <span class="gkey">E</span> agir · <span class="gkey">V</span> village · '
      +'<span class="gkey">B</span> bestiaire · <span class="gkey">G</span> guide · <span class="gkey">Échap</span> fermer. Sur mobile : le grand sceau rouge frappe, '
      +'touche la scène pour marcher au village.</p>';
    return h}

  /* ---- 基 · les bases ---- */
  function tabBases(){
    return '<h3>Une partie</h3>'
      +'<p class="gnote">Tu es un rōnin sur une route. Chaque <em>étape</em> est un ennemi : tant que tu ne l\'as pas rejoint, <b>frapper fait courir</b> ; au contact, ça blesse. '
      +'Sa mort laisse des 銭 (et parfois une lame dorée). Une <em>halte</em> toutes les 10 étapes ; au bout de chaque région, un <em>gardien</em> '
      +'qu\'on affronte au rythme du tambour (parade à la barre d\'espace).</p>'
      +'<h3>Ta garde</h3><p class="gnote">C\'est ta vie. Elle baisse quand l\'ennemi te touche (à partir de l\'étape 2), et remonte aux haltes, avec l\'onguent ou la bénédiction. '
      +'À zéro, tu tombes : un héritier reprend ta lame, et tu gagnes un peu d\'honneur.</p>'
      +'<h3>La lame s\'use</h3><p class="gnote">Chaque ennemi tué peut l\'ébrécher (jusqu\'à 100 brèches : elle ne mord presque plus). Répare-la à la forge ou en te reposant.</p>'
      +'<h3>Quatre monnaies</h3>'
      +row("銭","Mon (銭)","Butin, lames dorées, puits, riz vendu. Achète tout ce qui précède.","")
      +row("米","Gerbes","Uniquement de la ferme. Achètent rangs, fumure, faucille ; se vendent en 銭.","")
      +row("日","Points de voie","Permanents (record ÷ 3) et temporaires (prières). Arbre de la voie.","")
      +row("誉","Honneur","Succession ou chute. +6 % de dégâts partout, définitivement.","")}

  var FN={auto:tabAuto,acheter:tabAcheter,avenir:tabAvenir,lieux:tabLieux,bases:tabBases};
  function render(){
    var y=panel.scrollTop;
    try{body.innerHTML=FN[cur]()}catch(e){body.innerHTML='<p class="gnote">Le guide n\'a pas pu lire la partie ('+esc(e.message)+').</p>'}
    tabs.innerHTML=TABS.map(function(t){return '<button class="gtab'+(t[2]?" star":"")+(t[0]===cur?" on":"")+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join("");
    panel.scrollTop=y}
  tabs.addEventListener("click",function(e){var t=e.target.getAttribute&&e.target.getAttribute("data-t");if(t){cur=t;panel.scrollTop=0;render()}});
  function ouvrir(on){
    panel.classList.toggle("on",on);btn.classList.toggle("on",on);btn.classList.remove("nouveau");
    ["bestiaire","lignee"].forEach(function(id){if(on)document.getElementById(id).classList.remove("on")});
    clearInterval(timer);
    if(on){render();timer=setInterval(render,1000);try{LS.setItem("itto.cg.guide","1")}catch(e){}}}
  btn.onclick=function(){ouvrir(!panel.classList.contains("on"))};
  document.getElementById("guideX").onclick=function(){ouvrir(false)};
  addEventListener("keydown",function(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==="Escape")ouvrir(false);
    else if((e.key==="g"||e.key==="G")&&!e.repeat&&typeof mode!=="undefined"&&mode!=="titre"&&mode!=="intro")ouvrir(!panel.classList.contains("on"))});
  /* l'autre panneau ferme celui-ci */
  ["bestBtn","ligBtn"].forEach(function(id){document.getElementById(id).addEventListener("click",function(){
    if(panel.classList.contains("on"))ouvrir(false)})});
  /* un clin d'œil rouge tant qu'on ne l'a jamais ouvert, une fois le didacticiel fini */
  var vu=false;try{vu=!!LS.getItem("itto.cg.guide")}catch(e){}
  if(!vu)setTimeout(function(){btn.classList.add("nouveau")},4000);
}
