#!/usr/bin/env python3
"""Transforme itto_45_002.source.html en dist/index.html prêt pour CrazyGames.
Chaque correctif est vérifié : si le source change et qu'un motif disparaît,
le build échoue au lieu de produire un jeu silencieusement cassé."""
import re, sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
SRC = (HERE / "itto_45_002.source.html").read_text(encoding="utf-8")
OUT = HERE.parent / "dist" / "index.html"

def sub1(text, old, new, label):
    n = text.count(old)
    if n != 1:
        sys.exit(f"[build] motif '{label}' trouvé {n} fois (attendu : 1)")
    return text.replace(old, new)

# ---------------------------------------------------------------- découpe
m = re.match(r"(?s)(.*?)<script>\n(\"use strict\";.*)</script>\s*$", SRC)
if not m:
    sys.exit("[build] structure <script> inattendue")
head_body, game = m.group(1), m.group(2)

# ---------------------------------------------------------------- <head>
head_body = sub1(head_body,
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', "", "preconnect")
head_body = re.sub(r'<link href="https://fonts\.googleapis\.com[^>]*>\n', "", head_body)
assert "googleapis" not in head_body

head_body = sub1(head_body,
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n'
    '<meta name="description" content="一刀 — chronique d\'une lame. Un ronin, un sabre, une route d\'encre : frappe, forge, transmets ta lame de génération en génération.">\n'
    '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>', "viewport")

FONTS = """
@font-face{font-family:"Shippori Mincho";font-weight:400;font-display:swap;src:url(fonts/shippori-400.woff2) format("woff2")}
@font-face{font-family:"Shippori Mincho";font-weight:600;font-display:swap;src:url(fonts/shippori-600.woff2) format("woff2")}
@font-face{font-family:"Zen Kaku Gothic New";font-weight:400;font-display:swap;src:url(fonts/zen-400.woff2) format("woff2")}
@font-face{font-family:"Zen Kaku Gothic New";font-weight:500;font-display:swap;src:url(fonts/zen-500.woff2) format("woff2")}
"""

CG_CSS = r"""
/* ================= CrazyGames : mise en page intégrée =================
   Le jeu vit dans une iframe de taille imposée, sans défilement de page :
   la scène prend toute la hauteur que lui laissent la barre et le bouton. */
html,body{height:100%;overflow:hidden;overscroll-behavior:none;
  -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#feuille{max-width:none;width:100%;height:100vh;height:100dvh;min-height:0;box-shadow:none;
  display:flex;flex-direction:column;overflow-x:hidden;overflow-y:auto;position:relative}
#feuille>header{display:none}
#scene{position:relative;flex:none;margin:0 auto;width:100%}
#scene>canvas{width:100%}
#scene #passer{right:12px;top:auto;bottom:12px;margin:0}
#scene #tuto{top:10px;margin:0}
#scene #jrPlein{position:absolute;bottom:4px}
#feuille>#barre,#feuille>#frapper,#feuille>#lieu{flex:none}
#admin,#cpt,#cptAvert,#journal,#recTemoin,#pleinBtn,#recBtn{display:none!important}
#jrPlein{display:block;z-index:30}
#barre{padding:7px 16px;gap:10px 14px}
#barre .val{font-size:17px}
/* bestiaire et lignée : panneaux plein cadre, ouverts à la demande */
#bestiaire,#lignee{display:none;position:fixed;inset:0;z-index:55;overflow:auto;
  background:var(--papier);padding:20px max(22px,calc(50% - 360px)) 70px;border:none}
#bestiaire.on,#lignee.on{display:block}
.cine #bestiaire,.cine #lignee{display:none}
.ovx{position:sticky;top:0;float:right;z-index:2;padding:7px 14px;background:var(--papier);
  border:1px solid var(--encre);color:var(--encre);cursor:pointer;
  font-family:"Shippori Mincho",serif;font-size:12px;letter-spacing:.12em}
.ovx:hover{background:var(--encre);color:var(--papier)}
#ligBtn{padding:7px 14px;background:none;border:1px solid var(--encre);color:var(--encre);
  font-family:"Shippori Mincho",serif;font-size:11px;letter-spacing:.14em;cursor:pointer}
#ligBtn:hover{background:var(--encre);color:var(--papier)}
/* son : une pastille en haut à droite, qui ouvre les deux curseurs */
#cgSon{position:fixed;top:8px;right:8px;z-index:58;width:34px;height:34px;padding:0;
  border:1px solid var(--encre);background:rgba(232,222,197,.86);color:var(--encre);
  font-size:16px;cursor:pointer;border-radius:2px;line-height:1}
#cgSon.mute{opacity:.55;text-decoration:line-through}
#sonBar{display:none;position:fixed;top:48px;right:8px;z-index:58;margin:0;padding:10px 12px;
  background:var(--papier);border:1px solid var(--encre);flex-direction:column;align-items:stretch;gap:8px}
#sonBar.open{display:flex}
#sonBar #recBtn{display:none}
#scene[data-mode=atelier] #jrPlein,#scene[data-mode=intro] #jrPlein,#scene[data-mode=titre] #jrPlein{display:none}
#frapper{margin-top:auto}
@media(max-width:620px){
  #barre{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 10px;padding:8px 10px}
  #barre .stat{min-width:0}#vieboite,#gardeboite{grid-column:span 2;min-width:0}
  #barre button{grid-column:span 2;margin:0;padding:8px 6px;font-size:10.5px;letter-spacing:.08em}
  .val{font-size:15px}.lab{font-size:9px;letter-spacing:.1em}
  #tuto .bande{padding:7px 14px 9px}#tuto .t1{font-size:13px}#tuto .t2{font-size:10px;letter-spacing:.08em;margin-top:3px}
  #frapper{padding:18px}
  #jrPlein{position:static!important;padding:8px 12px;line-height:1.6;color:var(--lavis)}}

/* ===== Mobile portrait : un poste de jeu, pas une page web =====
   Scène en haut, HUD sombre « encre », et en bas un grand sceau rouge à
   frapper sous le pouce. */
@media(max-width:620px) and (orientation:portrait){
  html,body{background:#191713}
  #feuille{background:#191713;color:var(--papier);padding-top:env(safe-area-inset-top)}
  #scene{background:var(--papier)}
  #barre{background:#191713;border:none;color:var(--papier);padding:10px 14px 4px;gap:7px 10px;
    grid-template-columns:repeat(4,1fr)}
  #barre #vieboite{order:1;grid-column:1/-1}#barre #gardeboite{order:2;grid-column:1/-1}
  #barre .stat{order:3}#barre #vieboite,#barre #gardeboite{order:unset}
  #barre #vieboite{order:1}#barre #gardeboite{order:2}#barre button{order:4}
  #barre .stat:not(#vieboite):not(#gardeboite){background:#25221c;border-radius:3px;padding:5px 8px;
    align-items:flex-start}
  .lab{color:#a79d80}.val{color:var(--papier)}
  #vienom,#gardenom,#etape{color:#a79d80;font-size:11px}#etape b{color:var(--papier)}
  #chrono{color:#d9776e}
  #vie{height:8px;background:#35312a;border-color:#8a8168}#viefill{background:var(--papier)}
  #garde{height:8px;background:#35312a}
  #barre button{background:#25221c;color:var(--papier);border:1px solid #4a4538;border-radius:3px;
    padding:10px 2px;font-size:clamp(8px,2.4vw,10px);letter-spacing:.02em;grid-column:span 1;white-space:nowrap;overflow:hidden}
  #barre #basc{grid-column:1/-1;font-size:12px;letter-spacing:.14em;padding:12px;order:3}
  #barre button:active,#barre button.on{background:var(--papier);color:#191713}
  #basc.guide{border-color:var(--rouge);color:#e0867d}
  #lieu{background:#25221c;color:var(--papier);border-top:1px solid #4a4538}#lieu b{color:var(--papier)}
  #jrPlein{color:#a79d80;font-size:11px;padding:6px 16px;text-shadow:none;min-height:42px}
  #jrPlein div:first-child{color:var(--papier)}
  #frapper{background:#191713;border:none;color:var(--papier);padding:16px;margin-top:auto;
    position:relative;z-index:0;isolation:isolate;-webkit-touch-callout:none}
  #frapper:active,#frapper.tape{background:#191713}
  #feuille>#frapper[data-mode=route]{flex:1 1 auto;min-height:130px;font-size:15px;letter-spacing:.16em;
    padding:0 0 env(safe-area-inset-bottom)}
  #frapper[data-mode=route]::before{content:"";position:absolute;inset:0;margin:auto;z-index:-1;
    height:min(60vw,88%);aspect-ratio:1;border-radius:50%;background:var(--rouge);
    box-shadow:0 0 0 5px #191713,0 0 0 7px #a8413a,0 0 38px rgba(168,65,58,.45);
    transition:transform .07s}
  #frapper[data-mode=route]:active::before,#frapper.tape::before{transform:scale(.92);background:#c0534a}
  #frapper:disabled::before{background:var(--lavis);box-shadow:none}
  #scene[data-mode=village]~#barre #vieboite,#scene[data-mode=village]~#barre #gardeboite{display:none}
  #cgSon{background:rgba(25,23,19,.72);color:var(--papier);border-color:#8a8168}
}
@media(max-height:480px){
  #barre{padding:3px 10px;gap:2px 12px}.val{font-size:13px}.lab{font-size:8.5px}
  #barre button{padding:5px 9px;font-size:9px}#frapper{padding:9px;font-size:13px}
  #tuto .bande{padding:5px 14px 7px}#tuto .t1{font-size:12px}#tuto .t2{font-size:9px;margin-top:2px}
  #jrPlein{font-size:10px;line-height:1.4}#etape,#gardenom,#vienom{font-size:9px;margin-bottom:1px}
  #garde,#vie{height:6px}}

/* ===== Portrait : les cinématiques passent en plein écran, couchées =====
   La scène est large (680x330) : en portrait elle ne peut remplir l'écran qu'en
   tournant d'un quart de tour. Aucune interaction n'y dépend des coordonnées. */
@media(max-width:620px) and (orientation:portrait){
  #feuille.cine{background:#000}
  #feuille.cine #scene{position:fixed!important;left:50%;top:50%;margin:0;z-index:20;
    width:min(100vh,calc(100vw*2.0606))!important;
    transform:translate(-50%,-50%) rotate(90deg);background:#000}
  #feuille.cine #jrPlein{display:none!important}
  #feuille.cine #passer{right:auto;left:12px;bottom:12px}
}
/* ===== Paysage (téléphone) : scène plein cadre, commandes posées dessus ===== */
@media(orientation:landscape) and (max-height:500px){
  html,body{background:#191713}
  #feuille{display:block;overflow:hidden;background:#191713;position:fixed;inset:0;height:auto}
  #scene{margin:0 auto}
  #barre,#frapper,#lieu{position:absolute!important}
  #barre{top:0;left:0;right:0;border:none;background:linear-gradient(rgba(25,23,19,.82),rgba(25,23,19,0));
    padding:5px 12px 22px;gap:2px 12px;align-items:flex-start;pointer-events:none;color:var(--papier);z-index:30}
  #barre button,#barre input{pointer-events:auto}
  #barre #vieboite,#barre #gardeboite{flex:none;width:104px;min-width:0}
  #barre{justify-content:flex-start}#barre>*{order:2}#barre>.stat:nth-child(-n+4){order:0}
  #barre::after{content:"";order:1;flex-basis:100%;height:0}
  .lab{color:#c9bfa2}.val{color:var(--papier);font-size:13px}
  #vienom,#gardenom,#etape{color:#d6ccae;font-size:9px;margin:0 0 1px}#etape b{color:var(--papier)}
  #vie{height:6px;background:rgba(25,23,19,.6);border-color:#d6ccae}#viefill{background:var(--papier)}
  #garde{height:6px;background:rgba(25,23,19,.6)}
  #barre button{background:rgba(25,23,19,.7);color:var(--papier);border:1px solid #8a8168;border-radius:3px;
    padding:4px 8px;font-size:9px;letter-spacing:.04em;margin:0}
  #barre button:active,#barre button.on{background:var(--papier);color:#191713}
  #basc{margin-left:0!important}
  #lieu{left:52px;right:200px;bottom:10px;padding:6px 12px;background:rgba(25,23,19,.72);color:var(--papier);
    border:1px solid #4a4538;border-radius:3px;font-size:11px;z-index:30;width:auto}
  #lieu b{color:var(--papier)}
  #frapper{right:16px;bottom:12px;z-index:31;width:auto;padding:10px 20px;border:1px solid #8a8168;
    background:rgba(25,23,19,.78);color:var(--papier);font-size:12px;letter-spacing:.14em;border-radius:3px}
  #frapper[data-mode=route]{width:92px;height:92px;padding:0;border-radius:50%;border:3px solid #191713;
    background:var(--rouge);box-shadow:0 0 0 2px var(--rouge),0 0 22px rgba(168,65,58,.5);font-size:11px;letter-spacing:.08em}
  #frapper[data-mode=route]:active,#frapper.tape{background:#c0534a;transform:scale(.94)}
  #frapper:disabled{background:var(--lavis)}
  #jrPlein{bottom:6px;font-size:10px;max-width:60%;margin:0 auto;left:0;right:0}
  #scene #tuto{top:78px;left:12px;right:auto;text-align:left}
  #cgSon{top:auto;bottom:10px;left:10px;right:auto;width:30px;height:30px;font-size:14px;
    background:rgba(25,23,19,.72);color:var(--papier);border-color:#8a8168}
  #sonBar{top:auto;bottom:48px;left:10px;right:auto}
}
"""

head_body = sub1(head_body, "<style>\n", "<style>\n" + FONTS, "style-open")
head_body = sub1(head_body, "</style>\n", CG_CSS + "</style>\n", "style-close")
if not head_body.lstrip().startswith("<!DOCTYPE"):
    head_body = '<!DOCTYPE html>\n<html lang="fr">\n<head>\n' + head_body
    head_body = sub1(head_body, "</style>\n", "</style>\n</head>\n<body>\n", "head-end")

# la scène devient un bloc qui porte aussi « passer », le cartouche du tuto et le journal
for frag in ('  <div id="jrPlein"></div>\n', '  <button id="passer">PASSER ›</button>\n',
             '  <div id="tuto"><span class="bande"><span class="t1"></span><span class="t2"></span></span></div>\n'):
    head_body = sub1(head_body, frag, "", frag.strip()[:20])
head_body = sub1(head_body, '<canvas id="cv" width="680" height="330" aria-label="Scène de combat à l\'encre"></canvas>',
  '<div id="scene"><canvas id="cv" width="680" height="330" aria-label="Scène de combat à l\'encre"></canvas>\n'
  '  <div id="jrPlein"></div>\n  <button id="passer">PASSER ›</button>\n'
  '  <div id="tuto"><span class="bande"><span class="t1"></span><span class="t2"></span></span></div></div>', "scene")

# bouton lignée + pastille de son (insérés dans le DOM)
head_body = sub1(head_body,
    '<button id="pleinBtn"',
    '<button id="ligBtn" title="La lignée">族 LIGNÉE</button>\n    <button id="pleinBtn"', "ligBtn")
head_body = sub1(head_body, '<div id="voile"></div>',
    '<div id="voile"></div>\n<button id="cgSon" title="Son" aria-label="Son">♪</button>', "cgSon")

# ---------------------------------------------------------------- jeu
# 1. stockage : passe par l'objet LS (données CrazyGames si dispo, sinon localStorage)
n_ls = game.count("localStorage.")
game = game.replace("localStorage.", "LS.")
assert n_ls >= 6, n_ls

# 2. pas de mode admin, d'enregistrement vidéo ni de plein écran maison
game = sub1(game, "function adminSet(on){", "function adminSet(on){return;", "adminSet")
game = sub1(game, 'if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==="r"){e.preventDefault();',
            'if(false){e.preventDefault();', "ctrl+shift+r")
game = sub1(game, 'if(k==="f"&&!e.repeat){pleinEcran();return}', "", "touche F")
game = sub1(game, 'if(k==="r"&&!e.repeat&&!e.ctrlKey&&!e.metaKey){recBasculer();return}', "", "touche R")

# tactile : l'aide du village ne parle plus de clavier
HINT='"Flèches, ZQSD ou clic pour marcher. E pour agir."'
assert game.count(HINT)==2
game = game.replace(HINT, '(matchMedia("(pointer:coarse)").matches?"Touche la scène pour marcher, le bouton pour agir.":'+HINT+')')

# 3. pause pendant une pub + son coupé
game = sub1(game, "function pasBoucle(){\n", "function pasBoucle(){\n  if(window.CG_PAUSE)return;\n", "pasBoucle")
game = sub1(game, "function snReveiller(){\n", "function snReveiller(){\n  if(window.CG_PAUSE)return;\n", "snReveiller")

# 4. un compte est créé d'office : sans compte, rien n'était enregistré
game = sub1(game, "majComptes();\n$(\"pleinBtn\").onclick",
"""if(SV_OK&&!SV_compte){
  /* CrazyGames : pas de gestion de comptes à l'écran, la partie s'enregistre toute seule */
  const l=svComptes(), id=svIdNeuf();
  l.push({id,nom:"Ronin",cree:Date.now(),vu:Date.now(),voie:S.voie,record:S.record});
  svListe(l);SV_compte=id;svSauver(1)}
majComptes();
$("pleinBtn").onclick""", "auto-compte")

# ---------------------------------------------------------------- amorce
BOOT = r"""
<script>
/* ---------- amorce CrazyGames ----------
   1. initialise le SDK (si présent), 2. branche le stockage, 3. charge les
   polices, 4. lance le jeu, 5. accroche pubs / gameplayStart / sauvegarde. */
(function(){
  "use strict";
  var SDK=null, useSdkData=false;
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
    var loads=document.fonts?Promise.all(fonts.map(function(f){return document.fonts.load(f,"一刀あ")})):Promise.resolve();
    Promise.race([loads,new Promise(function(r){setTimeout(r,2500)})]).then(launch,launch)}
  function launch(){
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
    /* --- son : pastille + curseurs --- */
    var bar=document.getElementById("sonBar"), pill=document.getElementById("cgSon");
    pill.onclick=function(){bar.classList.toggle("open")};
    document.getElementById("sonBtn").addEventListener("click",function(){
      pill.classList.toggle("mute",!SN.on)});
    pill.classList.toggle("mute",!SN.on);
    /* --- bestiaire / lignée en panneaux --- */
    ["bestiaire","lignee"].forEach(function(id){
      var p=document.getElementById(id), b=document.createElement("button");
      b.className="ovx";b.textContent="✕ FERMER";
      b.onclick=function(){p.classList.remove("on");
        var bb=document.getElementById(id==="bestiaire"?"bestBtn":"ligBtn");if(bb)bb.classList.remove("on")};
      p.insertBefore(b,p.firstChild)});
    document.getElementById("ligBtn").onclick=function(){
      var p=document.getElementById("lignee");p.classList.toggle("on");
      this.classList.toggle("on",p.classList.contains("on"))};
    addEventListener("keydown",function(e){
      if(e.key==="Escape"){["bestiaire","lignee"].forEach(function(id){
        document.getElementById(id).classList.remove("on")});
        document.getElementById("sonBar").classList.remove("open")}});
    /* --- taille de la scène : toute la hauteur que laissent barre + bouton --- */
    var cvEl=document.getElementById("scene"), fe=document.getElementById("feuille"), lastKey="";
    function fit(){
      var others=0, kids=fe.children;
      for(var i=0;i<kids.length;i++){var el=kids[i];if(el===cvEl)continue;
        var cs=getComputedStyle(el);if(cs.display==="none"||cs.position==="fixed"||cs.position==="absolute")continue;
        others+=el.offsetHeight+(parseFloat(cs.marginTop)||0)+(parseFloat(cs.marginBottom)||0)}
      var vh=fe.clientHeight, vw=fe.clientWidth;
      var h=Math.max(vh-others,vh*.5), w=Math.min(vw,h*680/330);
      var key=Math.round(w)+"|"+vw+"|"+vh;
      if(key===lastKey)return;lastKey=key;
      cvEl.style.width=Math.floor(w)+"px"}
    addEventListener("resize",fit);addEventListener("orientationchange",fit);
    var jr=document.getElementById("jrPlein"), fr=document.getElementById("frapper");
    function placeJr(){var mob=innerWidth<=620;
      if(mob&&jr.parentNode!==fe)fe.insertBefore(jr,fr);
      else if(!mob&&jr.parentNode===fe)cvEl.appendChild(jr)}
    setInterval(function(){placeJr();fit();
    /* retour tactile : une vibration brève à chaque frappe */
    fr.addEventListener("pointerdown",function(e){if(e.pointerType==="touch"&&navigator.vibrate)try{navigator.vibrate(8)}catch(_){}});cvEl.dataset.mode=mode;fr.dataset.mode=mode},250);placeJr();fit();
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
    var _aller=allerA;
    allerA=function(m){var prec=mode,r=_aller.apply(this,arguments);
      if(m==="village"&&prec!=="village")setTimeout(pub,1200);return r};
    var _fz=finZone;finZone=function(){var r=_fz.apply(this,arguments);setTimeout(pub,1500);return r};
    var _ls=lancerSuccession;lancerSuccession=function(){
      var r=_ls.apply(this,arguments);try{if(SDK)SDK.game.happytime()}catch(e){}return r};
    /* --- sauvegarde à la fermeture --- */
    document.addEventListener("visibilitychange",function(){
      if(document.visibilityState==="hidden"){try{if(SV_compte)svSauver(1)}catch(e){}}})
  }

  if(sdkOk()){
    var t=setTimeout(function(){go(false)},6000);
    window.CrazyGames.SDK.init().then(function(){clearTimeout(t);go(true)},
                                      function(){clearTimeout(t);go(false)})
  }else go(false)
})();
</script>
"""

html = head_body + '<script type="text/plain" id="gameSrc">\n' + game + '</script>\n' + BOOT + "</body>\n</html>\n"
assert "</script>" not in game
OUT.write_text(html, encoding="utf-8")
print("[build] ok →", OUT, f"({len(html)/1024:.0f} Ko)")
