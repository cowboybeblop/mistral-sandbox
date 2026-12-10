/* ---------- 全 · le plein ecran ----------
   Deux prefixes a couvrir : Safari n'a toujours que la version webkit. */
function pleinEcran(){
  const f=$("feuille");
  const on=document.fullscreenElement||document.webkitFullscreenElement;
  try{
    if(on){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
    else{(f.requestFullscreen||f.webkitRequestFullscreen).call(f)}
  }catch(e){note("Ce navigateur refuse le plein écran.")}
}
function majPlein(){
  const on=!!(document.fullscreenElement||document.webkitFullscreenElement);
  const b=$("pleinBtn");if(b)b.textContent=on?"⛶ QUITTER":"⛶ PLEIN ÉCRAN"
}
["fullscreenchange","webkitfullscreenchange"].forEach(ev=>
  document.addEventListener(ev,majPlein));

/* ---------- 音 · les reglages du son ----------
   Trois commandes, gardees hors de l'admin : couper le son n'est pas un
   outil de developpeur. Les valeurs suivent la partie, comme le reste. */
function sonMaj(){
  snVol();
  const b=$("sonBtn");if(b)b.classList.toggle("mute",!SN.on);
  if($("sonM"))$("sonM").value=SN.volM;
  if($("sonB"))$("sonB").value=SN.volB;
  if(S){S.son={on:SN.on,m:SN.volM,b:SN.volB};svMarque()}
}
function sonLire(){
  if(!S||!S.son)return;
  SN.on=S.son.on===undefined?1:(S.son.on?1:0);
  if(typeof S.son.m==="number")SN.volM=S.son.m;
  if(typeof S.son.b==="number")SN.volB=S.son.b;
  sonMaj()
}
/* Le navigateur ne sonne pas avant un geste : n'importe lequel reveille
   le contexte, et il ne se rendort plus. */
["pointerdown","keydown","touchstart"].forEach(ev=>
  window.addEventListener(ev,()=>snReveiller(),{passive:true}));

function note(t){const j=document.getElementById("journal");
  const d=document.createElement("div");d.textContent=t;j.prepend(d);
  while(j.children.length>4)j.lastChild.remove();
  /* En plein ecran le journal disparait avec le reste de la page : on en
     garde les deux dernieres lignes, posees sur la scene. */
  const p=document.getElementById("jrPlein");
  if(p){const e=document.createElement("div");e.textContent=t;p.prepend(e);
        while(p.children.length>2)p.lastChild.remove()}}

