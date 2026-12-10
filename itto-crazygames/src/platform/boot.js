/* ---------- amorce CrazyGames ----------
   1. initialise le SDK (si présent), 2. branche le stockage, 3. charge les
   polices, 4. lance le jeu, 5. accroche pubs / gameplayStart / sauvegarde. */
(function(){
  "use strict";
  var SDK=null, useSdkData=false;
  /* 番付 · le classement. CrazyGames ne l'ouvre qu'aux jeux invités et fournit alors
     une clé de chiffrement et la méthode exacte (voir LISEZ-MOI). Tant que LB_CLE est
     vide, rien n'est envoyé ; le compte des ennemis tués, lui, est déjà tenu. */
  var LB_CLE="";
  function lbChiffrer(n){return Promise.reject(new Error("classement : chiffrement à brancher"))}
  window.CG_PAUSE=false;
  function sdkOk(){return !!(window.CrazyGames&&window.CrazyGames.SDK)}
  window.LS={
    getItem:function(k){
      try{if(useSdkData)return SDK.data.getItem(k)}catch(e){}
      try{return localStorage.getItem(k)}catch(e){return null}},
    setItem:function(k,v){
      try{if(useSdkData){SDK.data.setItem(k,v);return}}catch(e){}
      localStorage.setItem(k,v)},
    removeItem:function(k){
      try{if(useSdkData){SDK.data.removeItem(k);return}}catch(e){}
      localStorage.removeItem(k)}
  };
  var started=false;
  function go(withSdk){
    if(started)return;started=true;
    if(withSdk&&sdkOk()){SDK=window.CrazyGames.SDK;useSdkData=!!SDK.data}
    try{if(SDK)SDK.game.loadingStart()}catch(e){}
    var fonts=["400 16px 'Shippori Mincho'","600 16px 'Shippori Mincho'",
               "400 16px 'Zen Kaku Gothic New'","500 16px 'Zen Kaku Gothic New'"];
    var code=I18N.detect(SDK);
    var LS=/*LSAMPLE*/{}, smp="一刀自ō"+(LS[code]||"");
    var loads=document.fonts?Promise.all(fonts.map(function(f){return document.fonts.load(f,smp)})):Promise.resolve();
    Promise.all([Promise.race([loads,new Promise(function(r){setTimeout(r,2500)})]),I18N.fetchPack(code)]).then(launch,launch)}
  function launch(){
    try{I18N.start()}catch(e){console.error("[cg] i18n",e)}
    var s=document.createElement("script");
    s.textContent=document.getElementById("gameSrc").textContent;
    document.body.appendChild(s);
    try{hooks()}catch(e){console.error("[cg] hooks",e)}
    try{if(SDK)SDK.game.loadingStop()}catch(e){}}

  function hooks(){
    var T0=Date.now(), lastAd=0, playing=false;
    function pause(){window.CG_PAUSE=true;
      try{if(SN.ac)SN.ac.suspend()}catch(e){}
      try{if(MUS.ac)MUS.ac.suspend()}catch(e){}}
    function resume(){window.CG_PAUSE=false;
      try{snReveiller()}catch(e){}}
    /* --- son coupé depuis les réglages CrazyGames (muteAudio) --- */
    function cgMuet(r){window.CG_MUET=!!(r&&r.muteAudio);try{snVol()}catch(e){}}
    try{if(SDK&&SDK.game){cgMuet(SDK.game.settings);SDK.game.addSettingsChangeListener(cgMuet)}}catch(e){}
    /* --- son : pastille + curseurs --- */
    var bar=document.getElementById("sonBar"), pill=document.getElementById("cgSon");
    pill.onclick=function(){bar.classList.toggle("open");lm.classList.remove("open")};
    var lb=document.getElementById("cgLang"), lm=document.getElementById("langMenu");
    I18N.LANGS.forEach(function(l){var b=document.createElement("button");b.textContent=l[1];b.setAttribute("data-c",l[0]);
      if(l[0]===I18N.lang)b.className="on";lm.appendChild(b)});
    lb.onclick=function(e){e.stopPropagation();lm.classList.toggle("open");bar.classList.remove("open")};
    lm.onclick=function(e){var c=e.target.getAttribute&&e.target.getAttribute("data-c");if(c&&c!==I18N.lang)I18N.set(c);else lm.classList.remove("open")};
    document.addEventListener("click",function(e){if(!lm.contains(e.target)&&e.target!==lb)lm.classList.remove("open")});
    document.getElementById("sonBtn").addEventListener("click",function(){
      pill.classList.toggle("mute",!SN.on)});
    pill.classList.toggle("mute",!SN.on);
    /* --- bestiaire / lignée en panneaux --- */
    ["bestiaire","lignee"].forEach(function(id){
      var p=document.getElementById(id), b=document.createElement("button");
      b.className="ovx";b.textContent="✕ CLOSE";
      b.onclick=function(){p.classList.remove("on");
        var bb=document.getElementById(id==="bestiaire"?"bestBtn":"ligBtn");if(bb)bb.classList.remove("on")};
      p.insertBefore(b,p.firstChild)});
    document.getElementById("ligBtn").onclick=function(){
      var p=document.getElementById("lignee");p.classList.toggle("on");
      this.classList.toggle("on",p.classList.contains("on"))};
    addEventListener("keydown",function(e){
      if(e.key==="Escape"){["bestiaire","lignee"].forEach(function(id){
        document.getElementById(id).classList.remove("on")});
        document.getElementById("sonBar").classList.remove("open");document.getElementById("langMenu").classList.remove("open")}});
@@include ui/guide.js

    try{initGuide()}catch(e){console.error("[cg] guide",e)}
    /* --- taille de la scène : toute la hauteur que laissent barre + bouton --- */
    var cvEl=document.getElementById("scene"), fe=document.getElementById("feuille"), lastKey="";
    var cvCanvas=document.getElementById("cv"), mqP=matchMedia("(max-width:620px) and (orientation:portrait)"), zoomEtat="";
    var PG={s:1,cw:0,vw:0,cur:0,on:0};
    function fitPortrait(){
      var vw=fe.clientWidth, vh=fe.clientHeight;
      if(fe.classList.contains("cine")||fe.classList.contains("pano")){PG.on=0;cvEl.style.height=cvEl.style.top="";cvCanvas.style.width=cvCanvas.style.marginLeft="";return}
      var zoom=!!{route:1,village:1,champ:1,halte:1}[mode], ch=zoom?vh*.48:vw*330/680, s=ch/330, cw=680*s;
      if(cw<vw){cw=vw;s=cw/680;ch=330*s}
      cvEl.style.width=vw+"px";cvEl.style.height=Math.round(ch)+"px";
      cvEl.style.top=Math.round((vh-ch)/2-vh*.02)+"px";
      cvCanvas.style.width=Math.round(cw)+"px";
      PG.s=s;PG.cw=cw;PG.vw=vw;PG.on=1;
      var k=Math.round(cw)+"|"+Math.round(ch);
      if(k!==zoomEtat){zoomEtat=k;try{majResolution(1)}catch(e){}}}
    /* caméra : suit le combat (fixe) ou le personnage (village), en douceur */
    function pan(){
      requestAnimationFrame(pan);
      var pw=!!(mqP.matches&&((typeof BOU!=="undefined"&&(BOU.ouvert||ARB.ouvert))||(mode==="champ"&&typeof CH_planOuvert!=="undefined"&&CH_planOuvert)));
      if(pw!==fe.classList.contains("pano")){fe.classList.toggle("pano",pw);zoomEtat="";fitPortrait();try{majResolution(1)}catch(e){}}
      if(!PG.on||!mqP.matches)return;
      var cx=(mode==="route")?310:((typeof PJ!=="undefined"&&PJ.x)||340);
      var t=Math.max(PG.vw-PG.cw,Math.min(0,PG.vw/2-cx*PG.s));
      PG.cur+=(t-PG.cur)*.14;if(Math.abs(t-PG.cur)<.5)PG.cur=t;
      cvCanvas.style.marginLeft=Math.round(PG.cur)+"px"}
    pan();
    var vb=document.getElementById("voieBtn");
    vb.onclick=function(){if(typeof BOU==="undefined"||BOU.ouvert||ARB.ouvert)return;
      if({route:1,village:1,halte:1}[mode])try{basculerVoie()}catch(e){}};
    setInterval(function(){try{var n=permLibres()+tempLibres();vb.textContent="道 WAY"+(n>0?" · "+n:"");vb.classList.toggle("nouveau",n>0)}catch(e){}},500);
    function fit(){
      if(mqP.matches){fitPortrait();return}
      if(zoomEtat){zoomEtat="";cvEl.style.height=cvEl.style.top="";cvCanvas.style.width=cvCanvas.style.marginLeft="";lastKey=""}
      var others=0, kids=fe.children;
      for(var i=0;i<kids.length;i++){var el=kids[i];if(el===cvEl)continue;
        var cs=getComputedStyle(el);if(cs.display==="none"||cs.position==="fixed"||cs.position==="absolute")continue;
        others+=el.offsetHeight}   /* sans les marges : celle de FRAPPER (auto) vaut la place libre, et la compter faisait ramper la scène */
      var vh=fe.clientHeight, vw=fe.clientWidth;
      var h=Math.max(vh-others-2,vh*.5), w=Math.min(vw,h*680/330);
      var key=Math.round(w)+"|"+vw+"|"+vh;
      if(key===lastKey)return;lastKey=key;
      cvEl.style.width=Math.floor(w)+"px"}
    addEventListener("resize",fit);addEventListener("orientationchange",fit);
    var jr=document.getElementById("jrPlein"), fr=document.getElementById("frapper");
    function placeJr(){var mob=innerWidth<=620;
      if(mob&&jr.parentNode!==fe)fe.insertBefore(jr,fr);
      else if(!mob&&jr.parentNode===fe)cvEl.appendChild(jr)}
    setInterval(function(){placeJr();fit();cvEl.dataset.mode=mode;fr.dataset.mode=mode},250);placeJr();fit();
    /* retour tactile : une vibration brève à chaque frappe */
    fr.addEventListener("pointerdown",function(e){if(e.pointerType==="touch"&&navigator.vibrate)try{navigator.vibrate(8)}catch(_){}});
    /* --- gameplayStart / Stop --- */
    var JEU={route:1,halte:1,champ:1,village:1};
    function wantPlay(){return !window.CG_PAUSE&&document.visibilityState==="visible"&&!!JEU[mode]}
    setInterval(function(){
      var w=wantPlay();if(w===playing)return;playing=w;
      try{if(SDK)w?SDK.game.gameplayStart():SDK.game.gameplayStop()}catch(e){}},400);
    /* --- pubs : seulement aux coupures naturelles, et pas trop souvent --- */
    function pause2(){if(playing){try{if(SDK)SDK.game.gameplayStop()}catch(e){}playing=false}pause()}
    function pub(){
      if(!SDK||window.CG_PAUSE)return;
      var now=Date.now();
      if(now-T0<150000||now-lastAd<240000)return;
      lastAd=now;
      try{SDK.ad.requestAd("midgame",{
        adStarted:pause2,
        adFinished:function(){lastAd=Date.now();resume()},
        adError:function(){resume()}})}catch(e){resume()}}
    /* --- pub récompensée : le joueur la choisit, la récompense ne tombe qu'à la fin.
       Hors CrazyGames (pas de SDK), on accorde directement : utile pour tester. --- */
    window.pubRecompense=function(ok,ko){
      if(!SDK){ok();return}
      try{SDK.ad.requestAd("rewarded",{
        adStarted:pause2,
        adFinished:function(){lastAd=Date.now();resume();ok()},
        adError:function(){resume();if(ko)ko()}})}catch(e){resume();if(ko)ko()}};
    /* --- classement : ennemis tués, toutes générations confondues --- */
    window.scoreClassement=function(n){
      try{if(SDK&&LB_CLE&&SDK.user&&SDK.user.submitScore)lbChiffrer(n).then(function(c){SDK.user.submitScore({encryptedScore:c,score:n})})}catch(e){}};
    var _aller=allerA;
    allerA=function(m){var prec=mode,r=_aller.apply(this,arguments);
      if(m==="village"&&prec!=="village")setTimeout(pub,1200);return r};
    var _fz=finZone;finZone=function(){var r=_fz.apply(this,arguments);setTimeout(pub,1500);return r};
    var _ls=lancerSuccession;lancerSuccession=function(){
      var r=_ls.apply(this,arguments);try{if(SDK)SDK.game.happytime()}catch(e){}return r};
  }

  if(sdkOk()){
    var t=setTimeout(function(){go(false)},6000);
    window.CrazyGames.SDK.init().then(function(){clearTimeout(t);go(true)},
                                      function(){clearTimeout(t);go(false)})
  }else go(false)
})();
