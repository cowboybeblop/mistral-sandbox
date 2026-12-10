/* ---------- bestiaire ---------- */
function noterBete(nom,type,boss){
  if(!S.bestiaire[nom])S.bestiaire[nom]={n:0,type:type,boss:boss?1:0,monde:monde().kan};
  S.bestiaire[nom].n++
}
function majBestiaire(){
  const b=$("bestListe");if(!b)return;
  const k=Object.keys(S.bestiaire);
  if(b.dataset.n===String(k.length)+"/"+k.map(x=>S.bestiaire[x].n).join(","))return;
  b.dataset.n=String(k.length)+"/"+k.map(x=>S.bestiaire[x].n).join(",");
  b.innerHTML=k.length?k.map(nom=>{
    const e=S.bestiaire[nom];
    return '<div class="bete"><span class="bk">'+e.monde+'</span>'+
      '<span class="bn">'+nom+'</span>'+
      '<span class="bd">'+(e.boss?"gang leader":"troupe")+'</span>'+
      '<span class="bc">'+I18N.T("{0} slain",e.n)+'</span></div>'}).join("")
    : '<p class="chapo">You haven\'t met anyone yet.</p>'
}

