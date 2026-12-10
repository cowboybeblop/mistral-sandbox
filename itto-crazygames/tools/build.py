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
_fx = pathlib.Path(__file__).with_name("fonts_extra.css")
if _fx.exists():
    FONTS += _fx.read_text(encoding="utf8")

CG_CSS = r"""

/* ---------- guide ---------- */
#guide{display:none;position:fixed;inset:0;z-index:56;overflow:auto;background:var(--papier);color:var(--encre);
  padding:18px max(18px,calc(50% - 380px)) 80px;-webkit-user-select:text;user-select:text}
#guide.on{display:block}
body:has(#guide.on) #voile,body:has(#lignee.on) #voile,body:has(#bestiaire.on) #voile,body:has(#guide.on) #cgSon,body:has(#guide.on) #cgLang{display:none!important}
#bestiaire,#lignee{color:var(--encre)}
.cine #guide{display:none}
#guide h2{font-family:"Shippori Mincho",serif;font-size:22px;margin:2px 0 2px;letter-spacing:.12em}
#guide .chapo{font-size:12px;color:var(--lavis);margin:0 0 12px}
#guide h3{font-family:"Shippori Mincho",serif;font-size:15px;margin:20px 0 6px;letter-spacing:.06em;
  border-bottom:1px solid var(--trait);padding-bottom:4px}
.gtabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 6px;position:sticky;top:0;background:var(--papier);padding:6px 0;z-index:1}
.gtab{padding:7px 11px;background:none;border:1px solid var(--trait);color:var(--encre);cursor:pointer;
  font-family:"Shippori Mincho",serif;font-size:12px;letter-spacing:.06em}
.gtab.on{background:var(--encre);color:var(--papier);border-color:var(--encre)}
.gtab.star{border-color:var(--rouge);color:var(--rouge)}.gtab.star.on{background:var(--rouge);color:var(--papier)}
.gcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:8px 0 4px}
.gcard{border:1px solid var(--trait);padding:8px 10px;background:rgba(255,255,255,.18)}
.gcard b{display:block;font-family:"Shippori Mincho",serif;font-size:20px;font-weight:600}
.gcard span{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--lavis)}
.grow{display:flex;gap:10px;align-items:baseline;border-top:1px solid var(--trait);padding:7px 2px;font-size:12px}
.grow:last-child{border-bottom:1px solid var(--trait)}
.grow .k{font-family:"Shippori Mincho",serif;font-size:16px;width:28px;flex:none;text-align:center}
.grow .n{font-family:"Shippori Mincho",serif;font-weight:600;width:150px;flex:none}
.grow .d{color:var(--lavis);flex:1}
.grow .c{color:var(--rouge);white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}
.grow.ok .c{color:#2f6b3a;font-weight:600}.grow.lock{opacity:.55}
.gnote{font-size:12px;line-height:1.7;margin:6px 0;color:var(--encre)}
.gnote em{font-style:normal;color:var(--rouge);font-weight:500}
.gtip{border-left:3px solid var(--rouge);background:rgba(168,65,58,.07);padding:8px 12px;margin:10px 0;font-size:12px;line-height:1.7}
.gkey{display:inline-block;border:1px solid var(--lavis);border-radius:3px;padding:0 5px;font-size:11px;margin:0 1px}
#guideBtn{padding:7px 14px;background:none;border:1px solid var(--encre);color:var(--encre);
  font-family:"Shippori Mincho",serif;font-size:11px;letter-spacing:.14em;cursor:pointer}
#guideBtn:hover,#guideBtn.on{background:var(--encre);color:var(--papier)}
#guideBtn.nouveau{border-color:var(--rouge);color:var(--rouge);animation:pulse .9s steps(2) 6}
@media(max-width:620px){.grow{flex-wrap:wrap;gap:2px 8px}.grow .n{width:auto;flex:1 1 60%}.grow .d{flex:1 1 100%;order:3}
  .grow .c{flex:none}}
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
#cgLang{position:fixed;top:8px;right:48px;z-index:58;width:34px;height:34px;padding:0;
  border:1px solid var(--encre);background:rgba(232,222,197,.86);color:var(--encre);
  font-size:16px;cursor:pointer;border-radius:2px;line-height:1}
#langMenu{display:none;position:fixed;top:48px;right:8px;z-index:59;margin:0;padding:6px;max-height:80vh;overflow:auto;
  background:var(--papier);border:1px solid var(--encre);flex-direction:column;gap:2px;min-width:160px}
#langMenu.open{display:flex}
#langMenu button{background:none;border:0;color:var(--encre);text-align:left;padding:8px 10px;font-size:13px;cursor:pointer;
  font-family:system-ui,sans-serif;letter-spacing:.02em;border-radius:2px}
#langMenu button:hover,#langMenu button.on{background:var(--encre);color:var(--papier)}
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

#voieBtn{display:none}
/* ===== Mobile portrait : scène plein écran, commandes posées dessus =====
   La scène est centrée (et zoomée pendant les combats) sur un fond d'encre ;
   le HUD flotte en haut, le sceau FRAPPER sous le pouce en bas. */
@media(max-width:620px) and (orientation:portrait){
  html,body{background:#191713}
  #feuille{display:block;position:fixed;inset:0;height:auto;overflow:hidden;background:#191713;color:var(--papier)}
  #scene{position:absolute;left:0;right:0;margin:0;overflow:hidden;background:#191713}
  #scene>canvas{max-width:none;-webkit-mask-image:linear-gradient(transparent,#000 13%,#000 87%,transparent);
    mask-image:linear-gradient(transparent,#000 13%,#000 87%,transparent)}
  #barre{position:absolute;top:0;left:0;right:0;z-index:30;pointer-events:none;border:none;color:var(--papier);
    background:linear-gradient(#191713 62%,rgba(25,23,19,0));
    padding:calc(8px + env(safe-area-inset-top)) 14px 30px;gap:6px 8px;
    display:grid;grid-template-columns:repeat(4,1fr)}
  #barre button,#barre input{pointer-events:auto}
  #barre #vieboite{order:1;grid-column:1/-1}#barre #gardeboite{order:2;grid-column:1/-1}
  #barre .stat{order:3;min-width:0}#barre #vieboite,#barre #gardeboite{min-width:0}
  #barre .stat:not(#vieboite):not(#gardeboite){background:rgba(37,34,28,.85);border-radius:3px;padding:3px 8px;align-items:flex-start}
  #barre button{order:4}
  .lab{color:#a79d80;font-size:8.5px;letter-spacing:.1em}.val{color:var(--papier);font-size:14px}
  #vienom,#gardenom,#etape{color:#c9bfa2;font-size:10px;margin:0 0 2px}#etape{margin:2px 0 0}#etape b{color:var(--papier)}
  #chrono{color:#d9776e}
  #vie{height:7px;background:rgba(53,49,42,.9);border-color:#8a8168}#viefill{background:var(--papier)}
  #garde{height:7px;background:rgba(53,49,42,.9)}
  #barre button{background:rgba(37,34,28,.88);color:var(--papier);border:1px solid #4a4538;border-radius:3px;
    padding:8px 2px;font-size:clamp(8px,2.4vw,10px);letter-spacing:.02em;grid-column:span 1;white-space:nowrap;overflow:hidden;margin:0}
  #barre button:active,#barre button.on{background:var(--papier);color:#191713}
  #barre #basc{grid-column:1/-1;font-size:11px;letter-spacing:.14em;padding:9px;order:3}
  #basc.guide{border-color:var(--rouge);color:#e0867d}
  #scene[data-mode=village]~#barre #vieboite,#scene[data-mode=village]~#barre #gardeboite{display:none}
  #lieu{position:absolute!important;left:12px;right:12px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:30;
    background:rgba(37,34,28,.9);color:var(--papier);border:1px solid #4a4538;border-radius:3px;padding:7px 12px;font-size:11px}
  #lieu b{color:var(--papier)}
  #jrPlein{position:absolute!important;left:0;right:0;bottom:calc(112px + env(safe-area-inset-bottom));z-index:29;
    color:#c9bfa2;font-size:11px;padding:0 16px;line-height:1.5;text-shadow:none;text-align:center;pointer-events:none}
  #scene[data-mode=route]~#jrPlein{bottom:calc(190px + env(safe-area-inset-bottom))}
  @media(max-height:700px){#jrPlein{display:none}}
  #jrPlein div:first-child{color:var(--papier)}
  #frapper{position:absolute!important;z-index:31;color:var(--papier);-webkit-touch-callout:none;
    left:96px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));width:auto;padding:16px;
    background:rgba(37,34,28,.92);border:1px solid #8a8168;border-radius:3px;font-size:13px;letter-spacing:.14em}
  #frapper:active,#frapper.tape{background:rgba(37,34,28,.92)}
  #frapper[data-mode=route]{left:50%;right:auto;bottom:calc(20px + env(safe-area-inset-bottom));
    width:min(38vw,150px);height:min(38vw,150px);padding:0;border-radius:50%;transform:translateX(-50%);
    background:var(--rouge);border:4px solid #191713;font-size:14px;letter-spacing:.12em;
    box-shadow:0 0 0 2px var(--rouge),0 0 34px rgba(168,65,58,.5);transition:filter .07s}
  #frapper[data-mode=route]:active,#frapper[data-mode=route].tape{background:#c0534a;transform:translateX(-50%) scale(.93)}
  #frapper:disabled{background:var(--lavis);box-shadow:none}
  #scene #tuto{position:fixed;top:auto;bottom:calc(min(38vw,150px) + 34px + env(safe-area-inset-bottom));left:0;right:0;margin:0}
  #scene:has(#tuto.on)~#jrPlein{display:none}
  #cgSon{top:auto;bottom:calc(24px + env(safe-area-inset-bottom));left:14px;right:auto;
    background:rgba(25,23,19,.72);color:var(--papier);border-color:#8a8168}
  #sonBar{top:auto;bottom:calc(66px + env(safe-area-inset-bottom));left:14px;right:auto}
  #cgLang{top:auto;bottom:calc(24px + env(safe-area-inset-bottom));left:54px;right:auto;
    background:rgba(25,23,19,.72);color:var(--papier);border-color:#8a8168}
  #langMenu{top:auto;bottom:calc(66px + env(safe-area-inset-bottom));left:14px;right:auto}
}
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
  /* panneaux peints sur la toile (forge, voie, plan du champ) : plein écran, couchés, et cliquables */
  #feuille.pano{background:#000}
  #feuille.pano #scene{position:fixed!important;left:50%;top:50%;margin:0;z-index:35;
    width:min(100vh,calc(100vw*2.0606))!important;
    transform:translate(-50%,-50%) rotate(90deg);background:#000}
  #feuille.pano #jrPlein{display:none!important}
  #feuille.cine #scene>canvas,#feuille.pano #scene>canvas{-webkit-mask-image:none;mask-image:none}
  #feuille.pano #barre,#feuille.pano #frapper,#feuille.pano #basc,#feuille.pano #lieu{visibility:hidden}
  #feuille.pano #scene #tuto{top:auto;bottom:6px;left:8px;right:8px}
  body:has(#feuille.pano) #cgSon,body:has(#feuille.pano) #cgLang{display:none!important}
  #voieBtn{display:block}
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
  #cgLang{top:auto;bottom:10px;left:46px;right:auto;width:30px;height:30px;font-size:14px;
    background:rgba(25,23,19,.72);color:var(--papier);border-color:#8a8168}
  #langMenu{top:auto;bottom:48px;left:10px;right:auto;max-height:70vh}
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
    '<button id="voieBtn" title="La Voie — points à poser">道 VOIE</button>\n    <button id="guideBtn" title="Guide — raccourci : G">導 GUIDE</button>\n    <button id="ligBtn" title="La lignée">族 LIGNÉE</button>\n    <button id="pleinBtn"', "ligBtn")
head_body = sub1(head_body, '<div id="voile"></div>',
    '<div id="voile"></div>\n<button id="cgSon" title="Son" aria-label="Son">♪</button>\n<button id="cgLang" title="Langue" aria-label="Langue">🌐</button>\n<div id="langMenu"></div>', "cgSon")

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

# 10 mon de départ pour une partie neuve (les sauvegardes existantes ne sont pas touchées)
game = sub1(game, "tuto:0,mon:0,voie:1,", "tuto:0,mon:10,voie:1,", "mon de départ")

# Audit : le trait « Souffle long » de la lignée (alliés ×1,12) existait mais n'était lu nulle part
game = sub1(game, "return d*multGlobal()}\nfunction", "return d*multGlobal()}\nfunction", "ctrl") if False else game
game = sub1(game, "function dps(){let d=0;AMEL.forEach(a=>{if(a.dp)d+=lvl(a.id)*a.dp});return d*multGlobal()}",
            "function dps(){let d=0;AMEL.forEach(a=>{if(a.dp)d+=lvl(a.id)*a.dp});return d*multGlobal()*cumul(\"mp\")}", "trait mp")

# 3. pause pendant une pub + son coupé
game = sub1(game, "const chXY=e=>{const r=cv.getBoundingClientRect();\n  return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};",
  "const chXY=e=>cvPt(e);", "chXY")
game = sub1(game, "cv.onmousemove=e=>{const r=cv.getBoundingClientRect();\n  ARB.mx=(e.clientX-r.left)/r.width*W; ARB.my=(e.clientY-r.top)/r.height*H;",
  "cv.onmousemove=e=>{const _p=cvPt(e);\n  ARB.mx=_p[0]; ARB.my=_p[1];", "onmousemove")
game = sub1(game, "  const r=cv.getBoundingClientRect();\n  const x=(e.clientX-r.left)/r.width*W, y=(e.clientY-r.top)/r.height*H;\n  const z=peSous(x,y);",
  "  const [x,y]=cvPt(e);\n  const z=peSous(x,y);", "mousemove village")
game = sub1(game, "cv.onclick=e=>{const r=cv.getBoundingClientRect();\n  const x=(e.clientX-r.left)/r.width*W, y=(e.clientY-r.top)/r.height*H;",
  "cv.onclick=e=>{const [x,y]=cvPt(e);", "onclick")
game = sub1(game, "function majResolution(force){\n  const r=cv.getBoundingClientRect();\n  const dpr=window.devicePixelRatio||1;\n  const larg=r.width||W;",
  "function cvPt(e){const r=cv.getBoundingClientRect();\n  if(document.getElementById('feuille').classList.contains('pano'))return[(e.clientY-r.top)/r.height*W,(1-(e.clientX-r.left)/r.width)*H];\n  return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}\nfunction majResolution(force){\n  const r=cv.getBoundingClientRect();\n  const dpr=window.devicePixelRatio||1;\n  const _fc=document.getElementById('feuille').classList;\n  const larg=((_fc.contains('pano')||_fc.contains('cine'))?Math.max(r.width,r.height):r.width)||W;", "majResolution")
# 術 · les arts du sanctuaire (tools/rituels.js) : actions récurrentes animées
RITUELS = (HERE / "rituels.js").read_text(encoding="utf-8")
game = sub1(game, 'const TYPES=[["Bandit","bandit"]', RITUELS + '\nconst TYPES=[["Bandit","bandit"]', "rituels")
game = sub1(game, 'L.id==="forge"?forgeB(L):', 'L.id==="sanctuaire"?sanctuaireB(L):L.id==="forge"?forgeB(L):', "sanctuaire dessin")
game = sub1(game, '["具","L\'ARMURERIE","Ce qui te garde debout."]][BOU.sec]||[];',
            '["具","L\'ARMURERIE","Ce qui te garde debout."],\n             ["術","LE SANCTUAIRE","Ce qui frappe à ta place, de loin en loin."]][BOU.sec]||[];', "sanctuaire enseigne")
game = sub1(game, "  for(let i=0;i<VIT;i++){\n    if(!E)pondre();", "  for(let i=0;i<VIT;i++){\n    majRituels();\n    if(!E)pondre();", "majRituels")
game = sub1(game, "dessinerRythme();dessinerEclat();", "dessinerRythme();dessinerEclat();dessinerRituels();", "dessinerRituels")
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

# 5. nettoyage : phrases sans objet (descriptions poétiques d'accessoires, messages de simple navigation)
_a = game.index("const COSM={"); _b = game.index("const COSM_SLOTS=")
_blk, _n = re.subn(r'txt:"[^"\n]*"', 'txt:""', game[_a:_b])
assert _n >= 30, _n
game = game[:_a] + _blk + game[_b:]
game = sub1(game, 'txt:it.txt+"   —   "+num(prixCosm(k.i))+" 銭"', 'txt:num(prixCosm(k.i))+" 銭"', "prix teinturier")
game = sub1(game,
  """cx.fillText(AT.marchand?"Ce qu'il vend ne rend pas la lame plus lourde."
    :(AT.premiere?"Rien ici ne change un chiffre du combat."
                 :"Ce que tu n'as pas encore s'achète chez le teinturier."),60,52);""",
  """cx.fillText("Apparence seulement : aucun effet sur le combat.",60,52);""", "teinturier entête")
game = sub1(game, "Il teint, il coupe, il rhabille. Ce qu'il vend ne rend pas la lame plus lourde.", "Il teint, il coupe, il rhabille.", "teinturier lieu")
# fautes de texte du source : « CH_ » est un reste de renommage, et le brocanteur vouvoie le joueur
game = sub1(game, "franchir ce qui n'est CH_pas creusé", "franchir ce qui n'est pas creusé", "CH_pas")
game = sub1(game, "Il faut d'abord retourner la CH_terre.", "Il faut d'abord retourner la terre.", "CH_terre")
game = sub1(game, 'note("Vous n\'avez pas encore d\'armes à vendre. Vous pourriez peut-être "+\n      "en trouver sur un grand champ de bataille.")',
            'note("Tu n\'as pas encore d\'armes à vendre. Tu pourrais peut-être en trouver sur un grand champ de bataille.")', "vouvoiement")
# l'en-tête de la Voie assemble une phrase en six morceaux : on la passe au traducteur d'un bloc
game = sub1(game,
  """cx.fillText("un point toutes les trois étapes — meilleure étape "+S.record+", soit "+ptsPerm()+" point"+(ptsPerm()>1?"s":"")+" permanent"+
              (ptsPerm()>1?"s":"")+(ouv?" · "+pl+" à poser":" · verrouillés")+
              " · "+tl+" prêté"+(tl>1?"s":"")+" par la prière",60,50);""",
  """cx.fillText(I18N.T("un point toutes les trois étapes — meilleure étape {0}, soit {1} point{2} permanent{3} · {4} · {5} prêté{6} par la prière",
              S.record,ptsPerm(),ptsPerm()>1?"s":"",ptsPerm()>1?"s":"",ouv?I18N.T("{0} à poser",pl):I18N.T("verrouillés"),tl,tl>1?"s":""),60,50);""", "voie entête")
for _o,_n in (("Un pinceau a hampe de bambou.","Un pinceau à hampe de bambou."),
              ("Un baton d'encre presse de la terre d'ici. Chaque region a la sienne.","Un bâton d'encre pressé de la terre d'ici. Chaque région a la sienne."),
              ("quadrille au fil. Une parcelle, pas encore tracee.","quadrillé au fil. Une parcelle, pas encore tracée.")):
    game = sub1(game, _o, _n, _o[:24])
game = sub1(game, "if(a.textContent!==L[0])a.textContent=L[0];\n  if(b.textContent!==L[1])b.textContent=L[1]",
  "if(a.dataset.f!==L[0]){a.dataset.f=L[0];a.textContent=L[0]}\n  if(b.dataset.f!==L[1]){b.dataset.f=L[1];b.textContent=L[1]}", "tuto cartouche")
for _m in ('note("Tu reprends la route.")', 'note("Tu remontes au village.")', 'note("Tu descends aux champs.")',
           'note("Tu déroules le plan sur le piquet.")', 'note("Te voilà devant "+L.nom.toLowerCase()+".")',
           'note("Tes alliés tiennent la route pendant que tu marches.")',
           'note("Tu ressors par le torii. La poussière, encore.")',
           'note("Quelque chose t\'observe : "+k.nom+".")',
           'note("Un sabre, une route, et personne pour t\'attendre.")',
           'note("Tu es entré dans "+monde().nom.toLowerCase()+".")',
           'note("Tu entres dans "+MONDES[i].nom.toLowerCase()+".")'):
    game = sub1(game, _m, "0", _m[:30])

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
        document.getElementById("sonBar").classList.remove("open");document.getElementById("langMenu").classList.remove("open")}});
    /*GUIDE*/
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
    setInterval(function(){try{var n=permLibres()+tempLibres();vb.textContent="道 VOIE"+(n>0?" · "+n:"");vb.classList.toggle("nouveau",n>0)}catch(e){}},500);
    function fit(){
      if(mqP.matches){fitPortrait();return}
      if(zoomEtat){zoomEtat="";cvEl.style.height=cvEl.style.top="";cvCanvas.style.width=cvCanvas.style.marginLeft="";lastKey=""}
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

# ---------------------------------------------------------------- traduction
import json
I18N_DIR = HERE / "i18n"
def lire_catalogue(f):
    d = {}
    for ln in f.read_text(encoding="utf-8").splitlines():
        if not ln.strip() or ln.startswith("#"): continue
        k, _, t = ln.partition("|")
        d[k.strip()] = t.replace("\\n", "\n")
    return d
FR = lire_catalogue(I18N_DIR / "fr.txt")
IDS = list(FR)
RUNTIME = (I18N_DIR / "runtime.js").read_text(encoding="utf-8")
RUNTIME = sub1(RUNTIME, "/*KEYS*/[]", json.dumps([FR[i] for i in IDS], ensure_ascii=False), "keys")
_sample = {}
for _p in sorted(I18N_DIR.glob("??.txt")):
    if _p.stem == "fr":
        continue
    _chars = set()
    for _l in _p.read_text(encoding="utf8").splitlines():
        _chars |= set(re.sub(r"<[^>]*>", "", _l.split("|", 1)[-1]))
    _sample[_p.stem] = "".join(sorted(c for c in _chars if ord(c) > 0xFF))
BOOT = sub1(BOOT, "/*LSAMPLE*/{}", json.dumps(_sample, ensure_ascii=False), "lsample")
BOOT = "<script>\n" + RUNTIME + "</script>\n" + BOOT

GUIDE = (HERE / "guide.js").read_text(encoding="utf-8")
BOOT = sub1(BOOT, "    /*GUIDE*/\n", GUIDE + '\n    try{initGuide()}catch(e){console.error("[cg] guide",e)}\n', "guide")
html = head_body + '<script type="text/plain" id="gameSrc">\n' + game + '</script>\n' + BOOT + "</body>\n</html>\n"
assert "</script>" not in game
OUT.write_text(html, encoding="utf-8")
# paquets de langue : un tableau aligné sur le catalogue français, chargé à la demande
LANG_DIR = OUT.parent / "lang"
if LANG_DIR.exists():
    for f in LANG_DIR.glob("*.js"): f.unlink()
LANG_DIR.mkdir(exist_ok=True)
rapport = []
for f in sorted(I18N_DIR.glob("*.txt")):
    code = f.stem
    if code in ("fr", "keys") or len(code) != 2: continue
    tr_ = lire_catalogue(f)
    inconnus = [k for k in tr_ if k not in FR]
    if inconnus: sys.exit(f"[build] {code}: ids inconnus {inconnus[:5]}")
    for k, t in tr_.items():
        a = set(re.findall(r"\{\d+", FR[k])); b = set(re.findall(r"\{\d+", t)) | set("{" + n for n in re.findall(r"\[(\d+)[:?]", t))
        if not b <= a or (a and not (set(re.findall(r"\{\d+", t)) & a) and not b): sys.exit(f"[build] {code} #{k}: variables {sorted(a)} / {sorted(b)}  ({FR[k][:50]})")
        if re.findall(r"</?\w+[^>]*>", FR[k]) != re.findall(r"</?\w+[^>]*>", t): sys.exit(f"[build] {code} #{k}: balises HTML différentes  ({FR[k][:50]})")
    arr = [tr_.get(i, "") for i in IDS]
    manque = sum(1 for i in IDS if not tr_.get(i))
    (LANG_DIR / f"{code}.js").write_text("I18N.pack(%s,%s);\n" % (json.dumps(code), json.dumps(arr, ensure_ascii=False)), encoding="utf-8")
    rapport.append(f"{code}:{len(IDS)-manque}/{len(IDS)}")
print("[build] langues :", " ".join(rapport) or "aucune")
print("[build] ok →", OUT, f"({len(html)/1024:.0f} Ko)")
