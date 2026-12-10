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
      '<span class="bd">'+(e.boss?"chef de bande":"troupe")+'</span>'+
      '<span class="bc">'+e.n+' tué'+(e.n>1?'s':'')+'</span></div>'}).join("")
    : '<p class="chapo">Tu n\'as encore croisé personne.</p>'
}

