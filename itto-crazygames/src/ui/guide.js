/* ---------- 導 · le guide ----------
   Un panneau qui dit tout ce que le jeu permet — et surtout ce qu'il fait
   tout seul. Les chiffres sont lus dans l'état de la partie, à chaque
   ouverture puis chaque seconde : rien n'est recopié en dur. */
function initGuide(){
  var panel=document.createElement("div");panel.id="guide";
  var X=I18N.T, Z=I18N.tr;                    /* X : phrase à trous traduite · Z : texte du jeu traduit */
  I18N.raw(panel,'<button class="ovx" id="guideX">'+X("✕ CLOSE")+'</button><h2>'+X("導 The guide")+'</h2>'
    +'<p class="chapo">'+X("Everything you can do, everything you can buy — and what plays on without you.")+'</p>'
    +'<div class="gtabs" id="gtabs"></div><div id="gbody"></div>');
  document.getElementById("feuille").appendChild(panel);
  var btn=document.getElementById("guideBtn"), body=document.getElementById("gbody"), tabs=document.getElementById("gtabs");
  var TABS=[["auto","自動 Automation",1],["acheter","銭 Buy"],["avenir","次 Next steps"],
            ["lieux","里 Where to go"],["bases","基 The basics"]];
  var cur="auto", timer=null;

  function F(x,n){return x.toFixed(n).replace('.',I18N.dot)}
  function N(x){try{return num(x)}catch(e){return String(Math.round(x))}}
  function esc(t){return String(Z(String(t))).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
  function row(k,n,d,c,cls){return '<div class="grow '+(cls||"")+'"><span class="k">'+k+'</span><span class="n">'+n
    +'</span><span class="d">'+d+'</span><span class="c">'+(c||"")+'</span></div>'}
  function card(v,l){return '<div class="gcard"><b>'+v+'</b><span>'+l+'</span></div>'}
  function tip(t){return '<div class="gtip">'+t+'</div>'}
  function manque(c){var m=c-S.mon;return m>0?X("{0} 銭 short",N(m)):X("✓ affordable")}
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
    h+='<h3>'+X("What your blade does by itself")+'</h3>';
    h+='<p class="gnote">'+X("You don't need to hammer away: <em>your allies strike the enemy every second</em>, once you've reached it, even with hands off. The more you pay them, the more the game runs without you — it's the heart of progression.")+'</p>';
    h+='<div class="gcards">'+card(N(d),X("auto damage / second"))+card(N(c),X("damage per strike"))
      +card(sec?F(sec,1)+" %":"—",X("guard restored / second"))+card("×"+F(multGlobal(),2),X("global multiplier"))+'</div>';
    if(d<=0)h+=tip(X("You have no ally yet: <em>the inn</em> (in the village) hires the first Rōnin for {0} 銭. It's the first step toward a game that moves on its own.",
      N(cout(AMEL.filter(function(a){return a.id==="ronin"})[0]))));
    else h+=tip(X("One strike is worth {0} [0:second|seconds] of your allies.",F(c/d,1))+" "
      +(c/d>5?X("Invest in the inn: tapping is no longer your best source of damage."):X("Your army is already steadier than your arm.")));

    h+='<h3>'+X("Allies — damage per second")+'</h3>';
    var best=null,bestR=1e99,allies=colAmel(1).filter(function(a){return a.dp});
    allies.forEach(function(a){var r=cout(a)/(a.dp*multGlobal());if(r<bestR){bestR=r;best=a.id}});
    allies.forEach(function(a){
      var n=lvl(a.id), c1=cout(a), gain=a.dp*multGlobal();
      h+=row(a.kan,esc(a.nom),(n?X("rank {0} · {1} damage/s right now",n,N(n*gain)):X("not recruited yet"))
        +' · '+X("+{0}/s per rank",N(gain))+(a.id===best?' · <b>'+X("★ best value")+'</b> ('+X("{0} 銭 per damage/s",N(bestR))+')':''),
        prix(c1),S.mon>=c1?"ok":"")});
    colAmel(1).filter(function(a){return a.mg}).forEach(function(a){
      var n=lvl(a.id), c1=cout(a);
      h+=row(a.kan,esc(a.nom),X("multiplies <em>everything</em>: strikes and allies.")+" "+(n?X("rank {0} → ×{1}",n,F(1+n*a.mg,2)):X("not bought yet"))
        +' · '+X("each rank adds +{0} %",Math.round(a.mg*100)),prix(c1),S.mon>=c1?"ok":"")});

    h+='<h3>'+X("術 The shrine arts")+' <small style="font-weight:400;color:var(--lavis)">'+X("— events that come back")+'</small></h3>';
    h+='<p class="gnote">'+X("At the <em>shrine</em> (village, left of the forge), you learn arts: every 8 to 30 seconds, <em>something descends from the sky</em> — arrows, dragon, lightning, tengu, moon — and strikes the enemy in your place. Each rank of an art adds <em>a percentage of your power</em> (auto damage + 3 strikes per second): it ages well, since it grows with everything else. They trigger as soon as you've reached an enemy, <em>pass down to the heir</em>, but fall silent during guardian passages.")+'</p>';
    ARTS.forEach(function(a){
      var n=lvl(a.id), c1=cout(a), ct=RIT.cd[a.id];
      h+=row(a.kan,esc(a.nom),esc(a.txt)+' · <em>'+X("every {0} s",a.T)+'</em>'+(n?' · '+X("+{0} % of your power (≈ {1} damage per trigger{2})",
        Math.round(n*a.k*100),N(artTotal(a)),ct>0?X(", next in {0} s",Math.ceil(ct)):X(", ready")):''),
        prix(c1),S.mon>=c1?"ok":"")});
    h+='<h3>'+X("The other automatic mechanics")+'</h3>';
    h+=row("歩",X("The march"),X("The hero walks on alone from enemy to enemy. Tapping speeds up the run until you reach the enemy{0}.",
      aRang("foulee")?" "+X("(stride ×{0})",F(1+aRang("foulee")*.18,2)):""),"");
    h+=row("薬",X("Salve"),X("Restores guard continuously, even mid-fight. {0}",sec?X("Today: {0} % per second.",F(sec,1)):X("Not bought yet (forge).")),"");
    h+=row("井",X("The well"),X("An offering every 30 s: <em>{0} 銭</em> right now. It grows with your automatic damage — a well is passive income.",
      N(Math.ceil(dps()*12+22*S.voie))),"");
    h+=row("田",X("The rice fields"),X("Water flows from basin to basin and the rice grows by itself ({0} s). All you do is reap and sell: <em>{1} 銭 a sheaf</em> at the junk dealer. Manure, rows and sickle speed it all up.",
      Math.round(frPousse()),frPrix()),(S.appelFait||aDon("parchemin"))?X("open"):X("closed"),"");
    h+=row("族",X("The lineage"),X("Each succession leaves honor (+6 % damage everywhere, for life) and a trait that adds up: allies, strike, loot or oni timer. Your purse, the forge and the armory pass to the heir — but <em>the camp disperses</em>: allies and Banner start again from zero, so recruit them anew."),"");
    h+=row("魂",X("The passages"),X("During a guardian passage, the bars are displayed: neither your allies nor your strikes count, only the passage strike gets through. It's the only time your hand takes over again."),"");
    h+=tip(X("<b>Warning:</b> at each succession (retirement or fall), your <em>allies and the Banner drop back to zero</em> and temporary Way points fade. Forge, armory, purse, honor and permanent points remain."));
    h+=tip(X("<b>Strategy:</b> 1) hire Rōnin from the start, 2) move on to archers then monks as soon as the 銭 / damage ratio improves, 3) the Banner multiplies everything — buy it when your allies outweigh your strikes, 4) the shrine arts are worth it once your power is solid: it's the best investment that stays with the heir, 5) let the well and the rice fields enrich you while you advance."));
    return h}

  /* ---- 銭 · tout ce qui s'achète ---- */
  function lignesAmel(col,titre,sous){
    var h='<h3>'+titre+' <small style="font-weight:400;color:var(--lavis)">'+sous+'</small></h3>';
    colAmel(col).forEach(function(a){
      var n=lvl(a.id), c1=cout(a);
      h+=row(a.kan,esc(a.nom),(n?X("rank {0}: {1} →",n,esc(Z(a.eff(n))))+" ":"")+X("rank {0}: {1}",n+1,esc(Z(a.eff(n+1)))),
        prix(c1),S.mon>=c1?"ok":"")});
    return h}
  function tabAcheter(){
    var h='<p class="gnote">'+X("Your purse: <em>{0} 銭</em>. Each rank costs more than the last (×1.14 to ×2.6 depending on the item).",N(S.mon))+'</p>';
    h+=lignesAmel(0,X("鍛 The forge"),X("— what you carry yourself"));
    if(S.breches>0)h+=row("打",X("Reforge the blade"),S.breches>=100?X("broken: it only bites at ×0.15"):X("{0} nicks, damage −{1} %",S.breches,Math.round((1-usure())*100)),
      prix(coutReparation()),S.mon>=coutReparation()?"ok":"");
    h+=lignesAmel(1,X("宿 The inn"),X("— those who strike without you"));
    h+=lignesAmel(2,X("具 The armory"),X("— what keeps you standing"));
    h+=lignesAmel(3,X("術 The shrine"),X("— events that come back (kept by the heir)"));
    h+='<h3>'+X("装 The dyer — your look")+'</h3>';
    var tot=0;try{Object.keys(COSM).forEach(function(k){COSM[k].l.forEach(function(x){tot++})});}catch(e){}
    h+=row("装",X("{0} pieces of attire",tot),X("Head, mask, clothing, back, belt. Purely cosmetic: changes no combat number. Prices rise with each piece."),X("throughout the game"));
    h+='<h3>'+X("道 The Way tree — points, not 銭")+'</h3>';
    h+=row("日",X("Permanent points"),X("1 point every 3 stages of your best run ({0} → {1} points). Free: <em>{2}</em>. To place before taking the road again.",S.record,ptsPerm(),permLibres()),"");
    h+=row("拝",X("Temporary points"),X("Earned by praying at rest-stop altars (2 with Reflection) and die with the hero. Free: <em>{0}</em>.",tempLibres()),"");
    h+='<p class="gnote">'+X("12 nodes in 3 ways — <b>the blade</b> (strike, chipping, first blood), <b>the soul</b> (guard, blessing, honor), <b>the road</b> (run, loot, double strike). Open the tree by touching the <em>sun 日 at the top right of the scene</em>.")+'</p>';
    h+='<h3>'+X("米 The farm — sheaves, not 銭")+'</h3>';
    FR_AMEL.forEach(function(a){
      var n=frNiv(a), max=a.max, c1=frCout(a), fin=n>=max;
      h+=row(a.kan,esc(a.nom),esc(Z(a.eff(n)))+(fin?" · "+X("at maximum"):" → "+esc(Z(a.eff(n+1)))),
        fin?X("max"):c1+' 米<br><small>'+(S.riz>=c1?X("✓ affordable"):X("{0} sheaves short",c1-S.riz))+'</small>',(!fin&&S.riz>=c1)?"ok":"")});
    h+='<p class="gnote">'+X("Sheaves in the granary: <em>{0}</em>. The junk dealer buys them back at {1} 銭 each — it's the farm's only bridge to your purse.",S.riz,frPrix())+'</p>';
    h+='<h3>'+X("店 What can be resold")+'</h3>';
    h+=row("刃",X("Gilded blades"),S.armes?X("{0} in hand, worth {1} 銭 (junk dealer or rest-stop peddler)",S.armes,N(S.armesVal)):X("Nothing in hand. They are sometimes found on battlefields."),"");
    return h}

  /* ---- 次 · ce qui vient ---- */
  function prochain(col){
    var l=colAmel(col).slice().sort(function(a,b){return cout(a)-cout(b)});return l[0]}
  function tabAvenir(){
    var h='<h3>'+X("Your next purchases")+'</h3>';
    [[0,"鍛",X("The forge")],[1,"宿",X("The inn")],[2,"具",X("The armory")],[3,"術",X("The shrine")]].forEach(function(t){
      var a=prochain(t[0]);if(!a)return;var c1=cout(a);
      h+=row(t[1],t[2]+" — "+esc(Z(a.nom)),X("rank {0}: {1}",lvl(a.id)+1,esc(Z(a.eff(lvl(a.id)+1)))),prix(c1),S.mon>=c1?"ok":"")});
    var neuf=AMEL.filter(function(a){return lvl(a.id)===0}).sort(function(a,b){return cout(a)-cout(b)}).slice(0,3);
    if(neuf.length){h+='<h3>'+X("Not yet unlocked at the merchants")+'</h3>';
      neuf.forEach(function(a){var c1=cout(a);h+=row(a.kan,esc(a.nom),X("{0} (rank 1)",esc(Z(a.eff(1)))),prix(c1),S.mon>=c1?"ok":"")})}

    h+='<h3>'+X("The road ahead")+'</h3>';
    try{
      var z=zoneDe(S.voie), M=MONDES[z], reste=zoneFin(S.voie), G=GARDIENS[M.id];
      h+=row(M.kan,X("Region: {0}",esc(Z(M.nom))),X("stage {0}",S.voie)+" · "+(G?(gardienFait(M.id)?X("its guardian has fallen"):X("guardian <em>{0}</em> in {1} [1:stage|stages]",esc(Z(G.tiers[0].nom)),reste)):X("no guardian here for now")),"");
      var deb=0;
      MONDES.forEach(function(m,i){
        var fin=deb+zoneLong(i), vu=S.record>=deb+1||S.voie>deb;
        var g=GARDIENS[m.id];
        h+=row(m.kan,esc(m.nom),X("stages {0} to {1}",deb+1,fin)+" · "+(g?X("guardian {0}",esc(Z(g.tiers[0].nom)))+(gardienFait(m.id)?" ✓":""):X("no guardian")),vu?X("seen"):X("to discover"),vu?"":"lock");
        deb=fin});
      var xv=S.record>ZONE_CYCLE||S.voie>ZONE_CYCLE;
      h+=row("無限",X("The endless road"),X("from stage {0}",ZONE_CYCLE+1)+" · "+X("all lands and all their inhabitants, a master every {0} stages",EXTRA_BOSS),
        xv?X("seen"):X("to discover"),xv?"":"lock");
    }catch(e){}
    h+='<p class="gnote">'+X("A rest stop every 10 stages: rest (full guard, blade repaired by 6 nicks), altar (Way point + blessing), peddler (buys your gilded blades), encounter, and the <em>village gate</em> — the only way back to shop.")+'</p>';

    if(PUBS_RECOMPENSES)h+=tip(X("<b>Ads are always your choice</b> (▶ AD): a blessing or a head start at the beginning of a life, rising again or doubling your gold at its end, and one premium piece per slot at the dyer's."));
    h+='<h3>'+X("Progress goals")+'</h3>';
    var et=etapeRetraite(), g=gainRetraite();
    h+=row("寺",X("Retire to the temple"),g>=1?X("Now: <em>+{0} honor</em> (+{1} % permanent damage), an heir takes your blade. Falling in battle earns half.",g,g*6)
      :X("Possible from stage <em>{0}</em> (you are at {1}). Falling earlier earns less, but never nothing after stage 4.",et,S.voie),
      g>=1?X("ready"):X("stage {0}",et),g>=1?"ok":"lock");
    var prochainPt=(ptsPerm()+1)*3;
    h+=row("日",X("Next Way point"),X("at stage {0} of your best run (record: {1})",prochainPt,S.record),(prochainPt-S.record>0?X("{0} [0:stage|stages]",prochainPt-S.record):"✓"),"");
    if(permLibres()+tempLibres()>0)h+=row("日",X("Points to place"),X("You have <em>{0}</em> unplaced point(s) — touch the sun at the top right.",permLibres()+tempLibres()),X("to place"),"ok");
    var ferme=(S.appelFait||aDon("parchemin"));
    h+=row("田",X("The rice fields"),ferme?X("Open. Go down from the village (the fields, far right)."):X("Closed: answer the farm's call (rest stop \"call\"), or take the plan from the road's guardian."),
      ferme?X("open"):X("closed"),ferme?"ok":"lock");
    h+=row("族",X("Lineage"),X("{0} [0:generation|generations], honor {1} (+{2} %)",S.lignee.length,S.honneur,S.honneur*6),"");
    h+=row("獣",X("Bestiary"),X("Every enemy you meet is recorded there — the BESTIARY button (or the B key) shows what's left to meet."),"");
    return h}

  /* ---- 里 · où aller ---- */
  function tabLieux(){
    var h='<h3>'+X("The village")+'</h3><p class="gnote">'+X("You enter at the very start of a road (before the first enemy), after a succession, or through the <em>village gate</em> of a rest stop. Walk with the arrow keys / WASD, or touch the scene; <span class=\"gkey\">E</span> (or the button) to act.")+'</p>';
    [["鳥",X("The torii"),X("Take the road again.")],
     ["鍛",X("The forge"),X("Sharpen the blade, kata, breath, spirit, armor, salve; reforge if it's nicked.")],
     ["宿",X("The inn"),X("Recruit Rōnin, archers, monks, onmyōji — and the Clan Banner.")],
     ["具",X("The armory"),X("Guard: dō, kote, kabuto, jinbaori.")],
     ["社",X("The shrine"),X("Learn the arts: arrow rain, dragon's breath, lightning, tengu blades, scarlet moon.")],
     ["装",X("The dyer"),X("Change your look (35 pieces, no effect on combat).")],
     ["店",X("The junk dealer"),X("Sell rice sheaves, then gilded blades.")],
     ["井",X("The well"),X("An offering of 銭 every 30 s (grows with your auto damage).")],
     ["寺",X("The temple"),X("Retire: succession, honor, new hero.")],
     ["田",X("The fields"),X("The farm: dig, connect, sow, reap, sell.")]].forEach(function(r){h+=row(r[0],r[1],r[2],"")});
    h+='<h3>'+X("The rest stops")+'</h3>';
    [["休",X("Rest"),X("Full guard, 6 nicks repaired.")],["拝",X("Altar"),X("Prayer: full guard, blessing (strike ×1.6), 1 temporary Way point.")],
     ["商",X("Peddler"),X("Buys your gilded blades.")],["逢",X("Encounter"),X("A woman at the roadside. She remembers you.")],
     ["門",X("Village gate"),X("Back to the village.")],["募",X("The call"),X("The farm awaits you (rice fields).")]].forEach(function(r){h+=row(r[0],r[1],r[2],"")});
    h+='<h3>'+X("Keys")+'</h3><p class="gnote">'+X("<span class=\"gkey\">Space</span> strike / parry · <span class=\"gkey\">E</span> act · <span class=\"gkey\">V</span> village · <span class=\"gkey\">B</span> bestiary · <span class=\"gkey\">G</span> guide · <span class=\"gkey\">Esc</span> close. On mobile: the big red seal strikes, touch the scene to walk in the village.")+'</p>';
    return h}

  /* ---- 基 · les bases ---- */
  function tabBases(){
    return '<h3>'+X("A run")+'</h3>'
      +'<p class="gnote">'+X("You are a rōnin on a road. Each <em>stage</em> is an enemy: until you reach it, <b>striking makes you run</b>; on contact, it hurts. Its death leaves 銭 (and sometimes a gilded blade). A <em>rest stop</em> every 10 stages; at the end of each region, a <em>guardian</em> you face to the beat of the drum (parry with the space bar).")+'</p>'
      +'<h3>'+X("Your guard")+'</h3><p class="gnote">'+X("It's your life. It drops when the enemy hits you (from stage 2), and refills at rest stops, with the salve or the blessing. At zero, you fall: an heir takes up your blade, and you earn a little honor.")+'</p>'
      +'<h3>'+X("The blade wears")+'</h3><p class="gnote">'+X("Each enemy slain may nick it (up to 100 nicks: it barely bites anymore). Repair it at the forge or by resting.")+'</p>'
      +'<h3>'+X("Four currencies")+'</h3>'
      +row("銭",X("Mon (銭)"),X("Loot, gilded blades, well, sold rice. Buys everything above."),"")
      +row("米",X("Sheaves"),X("From the farm only. They buy rows, manure, sickle; they sell for 銭."),"")
      +row("日",X("Way points"),X("Permanent (record ÷ 3) and temporary (prayers). The Way tree."),"")
      +row("誉",X("Honor"),X("Succession or fall. +6 % damage everywhere, permanently."),"")}

  var FN={auto:tabAuto,acheter:tabAcheter,avenir:tabAvenir,lieux:tabLieux,bases:tabBases};
  function render(){
    var y=panel.scrollTop;
    try{I18N.raw(body,FN[cur]())}catch(e){I18N.raw(body,'<p class="gnote">'+X("The guide couldn't read the game ({0}).",esc(e.message))+'</p>')}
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
