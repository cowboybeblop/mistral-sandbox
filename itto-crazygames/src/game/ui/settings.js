/* ---------- 音 · les reglages du son ----------
   Les valeurs suivent la partie, comme le reste. */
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

/* 記 · le journal : les deux derniers messages, poses sur la scene */
function note(t){const p=$("jrPlein");
  const e=document.createElement("div");e.textContent=t;p.prepend(e);
  while(p.children.length>2)p.lastChild.remove()}

