/* ---------- 導 · le guide ----------
   Un panneau qui dit tout ce que le jeu permet — et surtout ce qu'il fait
   tout seul. Les chiffres sont lus dans l'état de la partie, à chaque
   ouverture puis chaque seconde : rien n'est recopié en dur. */
function initGuide(){
  var panel=document.createElement("div");panel.id="guide";
  var X=I18N.T, Z=I18N.tr;                    /* X : phrase à trous traduite · Z : texte du jeu traduit */
  I18N.raw(panel,'<button class="ovx" id="guideX">'+X("✕ FERMER")+'</button><h2>'+X("導 Le guide")+'</h2>'
    +'<p class="chapo">'+X("Tout ce que tu peux faire, tout ce que tu peux acheter — et ce qui se joue sans toi.")+'</p>'
    +'<div class="gtabs" id="gtabs"></div><div id="gbody"></div>');
  document.getElementById("feuille").appendChild(panel);
  var btn=document.getElementById("guideBtn"), body=document.getElementById("gbody"), tabs=document.getElementById("gtabs");
  var TABS=[["auto","自動 Automatisation",1],["acheter","銭 Acheter"],["avenir","次 Prochaines étapes"],
            ["lieux","里 Où aller"],["bases","基 Les bases"]];
  var cur="auto", timer=null;

  function F(x,n){return x.toFixed(n).replace('.',I18N.dot)}
  function N(x){try{return num(x)}catch(e){return String(Math.round(x))}}
  function esc(t){return String(Z(String(t))).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
  function row(k,n,d,c,cls){return '<div class="grow '+(cls||"")+'"><span class="k">'+k+'</span><span class="n">'+n
    +'</span><span class="d">'+d+'</span><span class="c">'+(c||"")+'</span></div>'}
  function card(v,l){return '<div class="gcard"><b>'+v+'</b><span>'+l+'</span></div>'}
  function tip(t){return '<div class="gtip">'+t+'</div>'}
  function manque(c){var m=c-S.mon;return m>0?X("manque {0} 銭",N(m)):X("✓ abordable")}
  function prix(c1){return N(c1)+' 銭<br><small>'+manque(c1)+'</small>'}
  function colAmel(col){return AMEL.filter(function(a){return a.col===col})}

  /* l'étape à partir de laquelle le temple accepte de te laisser partir */
  function etapeRetraite(){
    for(var v=1;v<60;v++){
      if(Math.floor(Math.pow(Math.max(0,v-3)/2,1.3)*(1+aRang("volonte")*.25))>=1)return v}
    return 5}

  /* ---- 自動 · ce qui se fait sans toi ---- */
  function tabAuto(){
    var h="", d=dps(), c=degClic(), sec=soinSec();
    h+='<h3>'+X("Ce que ta lame fait toute seule")+'</h3>';
    h+='<p class="gnote">'+X("Tu n'as pas besoin de marteler : <em>tes alliés frappent l'ennemi à chaque seconde</em>, dès que tu l'as rejoint, même les mains lâchées. Plus tu les paies, plus le jeu tourne sans toi — c'est le cœur de la progression.")+'</p>';
    h+='<div class="gcards">'+card(N(d),X("dégâts auto / seconde"))+card(N(c),X("dégâts par frappe"))
      +card(sec?F(sec,1)+" %":"—",X("garde rendue / seconde"))+card("×"+F(multGlobal(),2),X("multiplicateur global"))+'</div>';
    if(d<=0)h+=tip(X("Tu n'as encore aucun allié : <em>l'auberge</em> (au village) loue le premier Rōnin pour {0} 銭. C'est le premier pas vers un jeu qui avance seul.",
      N(cout(AMEL.filter(function(a){return a.id==="ronin"})[0]))));
    else h+=tip(X("Une frappe vaut {0} seconde{1} de tes alliés.",F(c/d,1),c/d>=2?"s":"")+" "
      +(c/d>5?X("Investis dans l'auberge : taper n'est plus ta meilleure source de dégâts."):X("Ton armée est déjà plus régulière que ton bras.")));

    h+='<h3>'+X("Les alliés — des dégâts par seconde")+'</h3>';
    var best=null,bestR=1e99,allies=colAmel(1).filter(function(a){return a.dp});
    allies.forEach(function(a){var r=cout(a)/(a.dp*multGlobal());if(r<bestR){bestR=r;best=a.id}});
    allies.forEach(function(a){
      var n=lvl(a.id), c1=cout(a), gain=a.dp*multGlobal();
      h+=row(a.kan,esc(a.nom),(n?X("rang {0} · {1} dégâts/s en ce moment",n,N(n*gain)):X("pas encore recruté"))
        +' · '+X("+{0}/s par rang",N(gain))+(a.id===best?' · <b>'+X("★ meilleur rapport")+'</b> ('+X("{0} 銭 par dégât/s",N(bestR))+')':''),
        prix(c1),S.mon>=c1?"ok":"")});
    colAmel(1).filter(function(a){return a.mg}).forEach(function(a){
      var n=lvl(a.id), c1=cout(a);
      h+=row(a.kan,esc(a.nom),X("multiplie <em>tout</em> : frappes et alliés.")+" "+(n?X("rang {0} → ×{1}",n,F(1+n*a.mg,2)):X("pas encore acheté"))
        +' · '+X("chaque rang ajoute +{0} %",Math.round(a.mg*100)),prix(c1),S.mon>=c1?"ok":"")});

    h+='<h3>'+X("術 Les arts du sanctuaire")+' <small style="font-weight:400;color:var(--lavis)">'+X("— des événements qui reviennent")+'</small></h3>';
    h+='<p class="gnote">'+X("Au <em>sanctuaire</em> (village, à gauche de la forge), tu apprends des arts : toutes les 8 à 30 secondes, <em>quelque chose descend du ciel</em> — flèches, dragon, foudre, tengu, lune — et frappe l'ennemi à ta place. Chaque rang d'un art ajoute <em>un pourcentage de ta puissance</em> (dégâts auto + 3 frappes par seconde) : il vieillit bien, puisqu'il grossit avec tout le reste. Ils se déclenchent dès que tu as rejoint un ennemi, <em>se transmettent à l'héritier</em>, mais se taisent pendant les passages de gardien.")+'</p>';
    ARTS.forEach(function(a){
      var n=lvl(a.id), c1=cout(a), ct=RIT.cd[a.id];
      h+=row(a.kan,esc(a.nom),esc(a.txt)+' · <em>'+X("toutes les {0} s",a.T)+'</em>'+(n?' · '+X("+{0} % de ta puissance (≈ {1} dégâts par déclenchement{2})",
        Math.round(n*a.k*100),N(artTotal(a)),ct>0?X(", prochain dans {0} s",Math.ceil(ct)):X(", prêt")):''),
        prix(c1),S.mon>=c1?"ok":"")});
    h+='<h3>'+X("Les autres mécaniques automatiques")+'</h3>';
    h+=row("歩",X("La marche"),X("Le héros avance seul d'ennemi en ennemi. Taper accélère la course tant que tu n'as pas rejoint l'ennemi{0}.",
      aRang("foulee")?" "+X("(foulée ×{0})",F(1+aRang("foulee")*.18,2)):""),"");
    h+=row("薬",X("Onguent"),X("Rend de la garde en continu, même en plein combat. {0}",sec?X("Aujourd'hui : {0} % par seconde.",F(sec,1)):X("Pas encore acheté (forge).")),"");
    h+=row("井",X("Le puits"),X("Une offrande toutes les 30 s : <em>{0} 銭</em> en ce moment. Elle grossit avec tes dégâts automatiques — un puits, c'est du revenu passif.",
      N(Math.ceil(dps()*12+22*S.voie))),"");
    h+=row("田",X("Les rizières"),X("L'eau circule d'un bassin à l'autre et le riz pousse seul ({0} s). Tu n'as qu'à faucher et vendre : <em>{1} 銭 la gerbe</em> au brocanteur. Fumure, rangs et faucille accélèrent le tout.",
      Math.round(frPousse()),frPrix()),(S.appelFait||aDon("parchemin"))?X("ouvert"):X("fermé"),"");
    h+=row("族",X("La lignée"),X("Chaque succession laisse de l'honneur (+6 % de dégâts partout, à vie) et un trait qui s'ajoute : alliés, frappe, butin ou chrono des oni. Ta bourse, la forge et l'armurerie passent à l'héritier — mais <em>le camp se disperse</em> : alliés et Bannière repartent à zéro, à toi de les recruter de nouveau."),"");
    h+=row("魂",X("Les passages"),X("Pendant un passage de gardien, les barres sont affichées : ni tes alliés ni tes frappes ne comptent, seul le coup du passage traverse. C'est le seul moment où la main reprend la main."),"");
    h+=tip(X("<b>Attention :</b> à chaque succession (retrait ou chute), tes <em>alliés et la Bannière retombent à zéro</em> et les points de voie temporaires s'éteignent. Forge, armurerie, bourse, honneur et points permanents restent."));
    h+=tip(X("<b>Stratégie :</b> 1) loue des Rōnin dès le départ, 2) passe aux archers puis aux moines dès que le rapport 銭 / dégâts s'améliore, 3) la Bannière multiplie le tout — achète-la quand tes alliés pèsent plus que tes frappes, 4) les arts du sanctuaire valent le coup dès que ta puissance est solide : c'est le meilleur investissement qui reste à l'héritier, 5) laisse le puits et les rizières t'enrichir pendant que tu avances."));
    return h}

  /* ---- 銭 · tout ce qui s'achète ---- */
  function lignesAmel(col,titre,sous){
    var h='<h3>'+titre+' <small style="font-weight:400;color:var(--lavis)">'+sous+'</small></h3>';
    colAmel(col).forEach(function(a){
      var n=lvl(a.id), c1=cout(a);
      h+=row(a.kan,esc(a.nom),(n?X("rang {0} : {1} →",n,esc(Z(a.eff(n))))+" ":"")+X("rang {0} : {1}",n+1,esc(Z(a.eff(n+1)))),
        prix(c1),S.mon>=c1?"ok":"")});
    return h}
  function tabAcheter(){
    var h='<p class="gnote">'+X("Ta bourse : <em>{0} 銭</em>. Chaque rang coûte plus cher que le précédent (×1,14 à ×2,6 selon l'objet).",N(S.mon))+'</p>';
    h+=lignesAmel(0,X("鍛 La forge"),X("— ce que tu portes toi-même"));
    if(S.breches>0)h+=row("打",X("Reforger la lame"),S.breches>=100?X("brisée : elle ne mord plus qu'à ×0,15"):X("{0} brèches, dégâts −{1} %",S.breches,Math.round((1-usure())*100)),
      prix(coutReparation()),S.mon>=coutReparation()?"ok":"");
    h+=lignesAmel(1,X("宿 L'auberge"),X("— ceux qui frappent sans toi"));
    h+=lignesAmel(2,X("具 L'armurerie"),X("— ce qui te garde debout"));
    h+=lignesAmel(3,X("術 Le sanctuaire"),X("— des événements qui reviennent (restent à l'héritier)"));
    h+='<h3>'+X("装 Le teinturier — l'apparence")+'</h3>';
    var tot=0;try{Object.keys(COSM).forEach(function(k){COSM[k].l.forEach(function(x){tot++})});}catch(e){}
    h+=row("装",X("{0} pièces d'allure",tot),X("Tête, masque, vêtement, dos, ceinture. Purement esthétique : ne change aucun chiffre du combat. Les prix montent à chaque pièce."),X("tout au long de la partie"));
    h+='<h3>'+X("道 L'arbre de la voie — des points, pas des 銭")+'</h3>';
    h+=row("日",X("Points permanents"),X("1 point toutes les 3 étapes de ton meilleur parcours ({0} → {1} points). Libres : <em>{2}</em>. À poser avant de reprendre la route.",S.record,ptsPerm(),permLibres()),"");
    h+=row("拝",X("Points temporaires"),X("Se gagnent en priant aux autels des haltes (2 avec Recueillement) et meurent avec le héros. Libres : <em>{0}</em>.",tempLibres()),"");
    h+='<p class="gnote">'+X("12 nœuds en 3 voies — <b>la lame</b> (frappe, ébrèchement, premier sang), <b>l'âme</b> (garde, bénédiction, honneur), <b>la route</b> (course, butin, double coup). Ouvre l'arbre en touchant le <em>soleil 日 en haut à droite de la scène</em>.")+'</p>';
    h+='<h3>'+X("米 La ferme — des gerbes, pas des 銭")+'</h3>';
    FR_AMEL.forEach(function(a){
      var n=frNiv(a), max=a.max, c1=frCout(a), fin=n>=max;
      h+=row(a.kan,esc(a.nom),esc(Z(a.eff(n)))+(fin?" · "+X("au maximum"):" → "+esc(Z(a.eff(n+1)))),
        fin?X("max"):c1+' 米<br><small>'+(S.riz>=c1?X("✓ abordable"):X("manque {0} gerbes",c1-S.riz))+'</small>',(!fin&&S.riz>=c1)?"ok":"")});
    h+='<p class="gnote">'+X("Gerbes en grenier : <em>{0}</em>. Le brocanteur les rachète {1} 銭 pièce — c'est la seule passerelle de la ferme vers la bourse.",S.riz,frPrix())+'</p>';
    h+='<h3>'+X("店 Ce qui se revend")+'</h3>';
    h+=row("刃",X("Lames dorées"),S.armes?X("{0} en main, valeur {1} 銭 (brocanteur ou colporteur des haltes)",S.armes,N(S.armesVal)):X("Rien en main. Elles se trouvent parfois sur les champs de bataille."),"");
    return h}

  /* ---- 次 · ce qui vient ---- */
  function prochain(col){
    var l=colAmel(col).slice().sort(function(a,b){return cout(a)-cout(b)});return l[0]}
  function tabAvenir(){
    var h='<h3>'+X("Tes prochains achats")+'</h3>';
    [[0,"鍛",X("La forge")],[1,"宿",X("L'auberge")],[2,"具",X("L'armurerie")],[3,"術",X("Le sanctuaire")]].forEach(function(t){
      var a=prochain(t[0]);if(!a)return;var c1=cout(a);
      h+=row(t[1],t[2]+" — "+esc(Z(a.nom)),X("rang {0} : {1}",lvl(a.id)+1,esc(Z(a.eff(lvl(a.id)+1)))),prix(c1),S.mon>=c1?"ok":"")});
    var neuf=AMEL.filter(function(a){return lvl(a.id)===0}).sort(function(a,b){return cout(a)-cout(b)}).slice(0,3);
    if(neuf.length){h+='<h3>'+X("Pas encore débloqué chez les marchands")+'</h3>';
      neuf.forEach(function(a){var c1=cout(a);h+=row(a.kan,esc(a.nom),X("{0} (rang 1)",esc(Z(a.eff(1)))),prix(c1),S.mon>=c1?"ok":"")})}

    h+='<h3>'+X("La route devant toi")+'</h3>';
    try{
      var z=zoneDe(S.voie), M=MONDES[z], reste=zoneFin(S.voie), G=GARDIENS[M.id];
      h+=row(M.kan,X("Région : {0}",esc(Z(M.nom))),X("étape {0}",S.voie)+" · "+(G?(gardienFait(M.id)?X("son gardien est tombé"):X("gardien <em>{0}</em> dans {1} étape{2}",esc(Z(G.tiers[0].nom)),reste,reste>1?"s":"")):X("pas de gardien ici pour l'instant")),"");
      var deb=0;
      MONDES.forEach(function(m,i){
        var fin=deb+zoneLong(i), vu=S.record>=deb+1||S.voie>deb;
        var g=GARDIENS[m.id];
        h+=row(m.kan,esc(m.nom),X("étapes {0} à {1}",deb+1,fin)+" · "+(g?X("gardien {0}",esc(Z(g.tiers[0].nom)))+(gardienFait(m.id)?" ✓":""):X("pas de gardien")),vu?X("vue"):X("à découvrir"),vu?"":"lock");
        deb=fin});
    }catch(e){}
    h+='<p class="gnote">'+X("Une halte toutes les 10 étapes : repos (garde pleine, lame réparée de 6 brèches), autel (point de voie + bénédiction), colporteur (rachète tes lames dorées), rencontre, et la <em>porte du village</em> — seule façon de revenir acheter.")+'</p>';

    h+='<h3>'+X("Objectifs de progression")+'</h3>';
    var et=etapeRetraite(), g=gainRetraite();
    h+=row("寺",X("Se retirer au temple"),g>=1?X("Maintenant : <em>+{0} honneur</em> (+{1} % de dégâts permanents), un héritier prend ta lame. Tomber au combat rapporte la moitié.",g,g*6)
      :X("Possible dès l'étape <em>{0}</em> (tu es à {1}). Tomber plus tôt rapporte moins, mais jamais rien après l'étape 4.",et,S.voie),
      g>=1?X("prêt"):X("étape {0}",et),g>=1?"ok":"lock");
    var prochainPt=(ptsPerm()+1)*3;
    h+=row("日",X("Prochain point de voie"),X("à l'étape {0} de ton meilleur parcours (record : {1})",prochainPt,S.record),(prochainPt-S.record>0?X("{0} étapes",prochainPt-S.record):"✓"),"");
    if(permLibres()+tempLibres()>0)h+=row("日",X("Points à poser"),X("Tu as <em>{0}</em> point(s) non posés — touche le soleil en haut à droite.",permLibres()+tempLibres()),X("à poser"),"ok");
    var ferme=(S.appelFait||aDon("parchemin"));
    h+=row("田",X("Les rizières"),ferme?X("Ouvertes. Descends depuis le village (les champs, tout à droite)."):X("Fermées : réponds à l'appel de la ferme (halte « appel »), ou prends le plan sur le gardien de la route."),
      ferme?X("ouvert"):X("fermé"),ferme?"ok":"lock");
    h+=row("族",X("Lignée"),X("{0} génération{1}, honneur {2} (+{3} %)",S.lignee.length,S.lignee.length>1?"s":"",S.honneur,S.honneur*6),"");
    h+=row("獣",X("Bestiaire"),X("Chaque ennemi rencontré s'y inscrit — le bouton BESTIAIRE (ou la touche B) montre ce qu'il reste à croiser."),"");
    return h}

  /* ---- 里 · où aller ---- */
  function tabLieux(){
    var h='<h3>'+X("Le village")+'</h3><p class="gnote">'+X("On y entre au tout début d'une route (avant le premier ennemi), après une succession, ou par la <em>porte du village</em> d'une halte. Marche avec les flèches / ZQSD, ou touche la scène ; <span class=\"gkey\">E</span> (ou le bouton) pour agir.")+'</p>';
    [["鳥",X("Le torii"),X("Reprendre la route.")],
     ["鍛",X("La forge"),X("Aiguiser la lame, kata, souffle, esprit, armure, onguent ; reforger si elle est ébréchée.")],
     ["宿",X("L'auberge"),X("Recruter des Rōnin, archers, moines, onmyōji — et la Bannière du clan.")],
     ["具",X("L'armurerie"),X("Garde : dō, kote, kabuto, jinbaori.")],
     ["社",X("Le sanctuaire"),X("Apprendre les arts : pluie de flèches, souffle du dragon, foudre, lames du tengu, lune écarlate.")],
     ["装",X("Le teinturier"),X("Changer d'allure (35 pièces, sans effet sur le combat).")],
     ["店",X("Le brocanteur"),X("Vendre les gerbes de riz, puis les lames dorées.")],
     ["井",X("Le puits"),X("Une offrande de 銭 toutes les 30 s (grossit avec tes dégâts auto).")],
     ["寺",X("Le temple"),X("Se retirer : succession, honneur, nouveau héros.")],
     ["田",X("Les champs"),X("La ferme : creuser, relier, semer, faucher, vendre.")]].forEach(function(r){h+=row(r[0],r[1],r[2],"")});
    h+='<h3>'+X("Les haltes")+'</h3>';
    [["休",X("Repos"),X("Garde pleine, 6 brèches réparées.")],["拝",X("Autel"),X("Prière : garde pleine, bénédiction (frappe ×1,6), 1 point de voie temporaire.")],
     ["商",X("Colporteur"),X("Rachète tes lames dorées.")],["逢",X("Rencontre"),X("Une femme au bord du chemin. Elle se souvient de toi.")],
     ["門",X("Porte du village"),X("Retour au village.")],["募",X("L'appel"),X("La ferme t'attend (rizières).")]].forEach(function(r){h+=row(r[0],r[1],r[2],"")});
    h+='<h3>'+X("Touches")+'</h3><p class="gnote">'+X("<span class=\"gkey\">Espace</span> frapper / parer · <span class=\"gkey\">E</span> agir · <span class=\"gkey\">V</span> village · <span class=\"gkey\">B</span> bestiaire · <span class=\"gkey\">G</span> guide · <span class=\"gkey\">Échap</span> fermer. Sur mobile : le grand sceau rouge frappe, touche la scène pour marcher au village.")+'</p>';
    return h}

  /* ---- 基 · les bases ---- */
  function tabBases(){
    return '<h3>'+X("Une partie")+'</h3>'
      +'<p class="gnote">'+X("Tu es un rōnin sur une route. Chaque <em>étape</em> est un ennemi : tant que tu ne l'as pas rejoint, <b>frapper fait courir</b> ; au contact, ça blesse. Sa mort laisse des 銭 (et parfois une lame dorée). Une <em>halte</em> toutes les 10 étapes ; au bout de chaque région, un <em>gardien</em> qu'on affronte au rythme du tambour (parade à la barre d'espace).")+'</p>'
      +'<h3>'+X("Ta garde")+'</h3><p class="gnote">'+X("C'est ta vie. Elle baisse quand l'ennemi te touche (à partir de l'étape 2), et remonte aux haltes, avec l'onguent ou la bénédiction. À zéro, tu tombes : un héritier reprend ta lame, et tu gagnes un peu d'honneur.")+'</p>'
      +'<h3>'+X("La lame s'use")+'</h3><p class="gnote">'+X("Chaque ennemi tué peut l'ébrécher (jusqu'à 100 brèches : elle ne mord presque plus). Répare-la à la forge ou en te reposant.")+'</p>'
      +'<h3>'+X("Quatre monnaies")+'</h3>'
      +row("銭",X("Mon (銭)"),X("Butin, lames dorées, puits, riz vendu. Achète tout ce qui précède."),"")
      +row("米",X("Gerbes"),X("Uniquement de la ferme. Achètent rangs, fumure, faucille ; se vendent en 銭."),"")
      +row("日",X("Points de voie"),X("Permanents (record ÷ 3) et temporaires (prières). Arbre de la voie."),"")
      +row("誉",X("Honneur"),X("Succession ou chute. +6 % de dégâts partout, définitivement."),"")}

  var FN={auto:tabAuto,acheter:tabAcheter,avenir:tabAvenir,lieux:tabLieux,bases:tabBases};
  function render(){
    var y=panel.scrollTop;
    try{I18N.raw(body,FN[cur]())}catch(e){I18N.raw(body,'<p class="gnote">'+X("Le guide n'a pas pu lire la partie ({0}).",esc(e.message))+'</p>')}
    I18N.raw(tabs,TABS.map(function(t){return '<button class="gtab'+(t[2]?" star":"")+(t[0]===cur?" on":"")+'" data-t="'+t[0]+'">'+X(t[1])+'</button>'}).join(""));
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
