/* ---------- 手ほどき · l'apprentissage ---------- */
/* On n'explique pas le jeu, on le fait faire. Cinq gestes, dans l'ordre,
   et chacun ne se debloque qu'une fois le precedent accompli. Le
   didacticiel ne parle jamais de « bouton » ni de « menu » : il dit ce
   que le personnage fait, et l'interface suit.
   TU_FIN atteint, plus une ligne de code du module ne s'execute. */
const TU_FRAPPE=0, TU_VIVRE=1, TU_VILLAGE=2, TU_FORGE=3, TU_ACHAT=4,
      TU_ROUTE=5, TU_FIN=6;
const tu=()=>S.tuto|0;
const tuActif=()=>tu()<TU_FIN;
const TU_TXT={
  0:["La lame ne sort pas seule.","Frappe : clique, ou appuie sur la barre d'espace."],
  1:["Marche tant que la garde tient.","Elle ne tiendra pas."],
  2:["Une lame nue ne vaut rien.","Retourne au village."],
  3:["Le forgeron t'attend.","Suis le chemin jusqu'à la forge."],
  4:["Ce qu'on donne à la lame, la lame le rend.","Achète de quoi affûter."],
  /* La derniere etape ne montre rien et ne bloque rien : elle dit qu'il y
     a plus loin, et laisse le joueur decider d'aller voir ou non. */
  5:["Le village ne se finit pas ici.","Il continue sur la droite. Va voir, puis reprends la route."]
};
function tuAvancer(n){
  if(tu()!==n-1)return;                  /* on ne saute jamais une etape */
  S.tuto=n;
  if(n===TU_VIVRE)note("Le premier est tombé. Continue — la route est longue.");
  else if(n===TU_VILLAGE)note("Tu es mort ignorant. Le village, cette fois.");
  else if(n===TU_FORGE)note("Le village. La forge est au bout du chemin.");
  else if(n===TU_ACHAT)note("Le forgeron ouvre son coffre.");
  else if(n===TU_ROUTE)note("La lame mord mieux. Le village s'étend encore vers l'est.");
  else if(n===TU_FIN)note("Tu sais ce qu'il faut savoir. Le reste s'apprend en marchant.");
  maj()
}
/* --- aller directement a une etape, pour la tester --- */
/* Poser S.tuto ne suffit pas : chaque etape suppose un lieu. On deplace
   donc le jeu d'abord, le didacticiel neutralise — sinon entrer au
   village ou ouvrir le coffre declencherait tuAvancer en chemin et l'on
   arriverait une etape trop loin. */
function tutoAller(n){
  n=Math.max(0,Math.min(TU_FIN,n));
  if(BOU.ouvert)fermerBoutique();
  if(ARB.ouvert)basculerVoie();
  S.tuto=TU_FIN;                         /* le trajet ne doit rien declencher */
  if(n>=TU_FIN){                         /* « terminé » ne deplace personne */
    note("Didacticiel : terminé.");maj();return}
  if(n<=TU_VILLAGE){
    if(mode!=="route")allerA("route");
  }else{
    if(mode!=="village")allerA("village");
    PJ.x=(n===TU_ACHAT?470:(n===TU_ROUTE?320:170));
    PJ.y=294;PJ.tx=null;CAMV.x=0;PJ.pres=proche();
    if(n===TU_ACHAT){BOU.ouvert=1;BOU.sec=0;BOU.surv=-1;ARB.ouvert=0}
  }
  S.tuto=n;
  const L=TU_TXT[n];
  note(n>=TU_FIN?"Didacticiel : terminé.":
       ("Didacticiel : étape "+n+"/"+TU_FIN+" — "+(L?L[0]:"")));
  maj()
}
/* --- le cartouche : une bande d'encre sous le canvas, en HTML --- */
/* Il etait peint dans la scene, donc en noir sur du papier clair, et il
   se noyait dans le decor. En HTML il a un fond opaque : il reste lisible
   quel que soit le lieu, et il ne rogne plus la scene. */
function tuCartouche(){
  const T=$("tuto"), L=tuActif()?TU_TXT[tu()]:null;
  T.classList.toggle("on",!!L);
  if(!L)return;
  const a=T.querySelector(".t1"), b=T.querySelector(".t2");
  if(a.dataset.f!==L[0]){a.dataset.f=L[0];a.textContent=L[0]}
  if(b.dataset.f!==L[1]){b.dataset.f=L[1];b.textContent=L[1]}
}
/* --- ce qu'il faut toucher, a cette etape --- */
/* Renvoie l'element HTML a detourer, ou null si la cible est dans le
   canvas (auquel cas c'est tuVoileScene qui s'en charge). */
function tuCibleHTML(){
  if(!tuActif())return null;
  if(tu()===TU_FRAPPE&&mode==="route")return $("frapper");
  if(tu()===TU_VILLAGE&&mode==="route")return $("basc");
  return null
}
function tuVoile(){
  const c=tuCibleHTML();
  /* on ne laisse jamais deux cibles allumees : on eteint avant d'allumer */
  [$("frapper"),$("basc")].forEach(e=>{if(e&&e!==c)e.classList.remove("tuCible")});
  if(c)c.classList.add("tuCible");
  $("voile").classList.toggle("on",!!c)
}
/* --- l'assombrissement dans la scene, avec une trouee sur la cible --- */
/* Quatre bandes autour du trou plutot qu'une decoupe : le canvas 2D n'a
   pas de « fill avec trou » simple, et quatre rectangles se lisent
   exactement pareil une fois le degrade pose. */
const TU_NUIT="rgba(12,10,8,";
function tuTrouee(x,y,w,h,al){
  const A=al===undefined?.62:al;
  cx.fillStyle=TU_NUIT+A+")";
  cx.fillRect(0,0,W,y);                  /* au-dessus */
  cx.fillRect(0,y+h,W,H-(y+h));          /* en dessous */
  cx.fillRect(0,y,x,h);                  /* a gauche   */
  cx.fillRect(x+w,y,W-(x+w),h);          /* a droite   */
  /* le liseré : c'est lui qui designe, le noir ne fait que retirer le reste */
  const p=.5+.5*Math.sin(tick*.13);
  cx.globalAlpha=.55+p*.45;
  cx.strokeStyle=ROUGE;cx.lineWidth=1.6+p*1.1;
  cx.beginPath();cx.rect(x,y,w,h);cx.stroke();
  cx.globalAlpha=1;cx.fillStyle=ENCRE
}
function tuVoileScene(){
  if(!tuActif())return;
  /* au village : la forge, en coordonnees d'ecran */
  if(tu()===TU_FORGE&&mode==="village"){
    const F=LIEUX.find(L=>L.id==="forge");if(!F)return;
    const sx=F.x-CAMV.x;
    if(sx<-90||sx>W+90)return;            /* hors champ : le voile gênerait */
    tuTrouee(sx-62,F.by-F.h-30,124,F.h+54,.58);return}
  /* dans le coffre du forgeron : la ligne a acheter */
  if(tu()===TU_ACHAT&&BOU.ouvert){
    const i=tuLigneCible();if(i<0)return;
    tuTrouee(24,BOU_Y0+i*BOU_H-8,W-48,BOU_H-2,.52)}
}
/* --- les fleches au sol : elles montrent, elles ne parlent pas --- */
/* Dessinees en coordonnees du monde, sous les batiments : elles suivent
   le chemin de terre au lieu de flotter par-dessus le village. */
function tuChevron(x,y,d,a,s){
  cx.globalAlpha=a;
  forme([[x-13*d*s,y-10*s],[x-2*d*s,y],[x-13*d*s,y+10*s],
         [x-8*d*s,y],[x-13*d*s,y-10*s]],1.1,ROUGE);
  cx.globalAlpha=1;
  cx.fillStyle=ENCRE            /* on ne laisse pas le vermillon derriere soi */
}
function tuFleches(){
  if(tu()!==TU_FORGE)return;
  const F=LIEUX.find(L=>L.id==="forge");if(!F)return;
  const dx=F.x-PJ.x;
  if(Math.abs(dx)<70)return;             /* arrive : on cesse de montrer */
  const d=dx>0?1:-1;
  const n=Math.min(6,Math.max(2,Math.floor(Math.abs(dx)/110)));
  for(let k=0;k<n;k++){
    const u=(k+1)/(n+1);
    const x=PJ.x+dx*u, y=PJ.y+14+Math.sin(u*2.1)*6;
    /* l'onde part du heros et court vers la forge */
    const ph=(tick*.09-k*.55)%(Math.PI*2);
    const b=Math.max(0,Math.sin(ph));
    tuChevron(x,y,d,.34+.50*b,1+b*.22)}
  /* et une marque qui pulse au pied de la forge */
  const p=.5+.5*Math.sin(tick*.13);
  cx.globalAlpha=.16+p*.22;
  cx.beginPath();cx.ellipse(F.x,F.by+11,30+p*8,9+p*2.6,0,0,6.283);
  cx.fillStyle=ROUGE;cx.fill();
  cx.globalAlpha=1;cx.fillStyle=ENCRE
}
/* --- l'appel vers l'est : on suggere, on n'indique pas --- */
/* Volontairement plus pale et plus lent que les chevrons de la forge :
   ceux-la disaient « va la » , ceux-ci disent seulement « il y a ». Ils
   s'effacent des que le joueur s'engage vers la droite. */
function tuVersLaDroite(){
  if(tu()!==TU_ROUTE||mode!=="village")return;
  if(PJ.x>MONDE-420)return;              /* il y est : on se tait */
  const y=BAS-6;
  for(let k=0;k<3;k++){
    const ph=(tick*.055-k*.75)%(Math.PI*2);
    const b=Math.max(0,Math.sin(ph));
    cx.globalAlpha=.10+.20*b;
    forme([[W-58+k*15,y-9],[W-49+k*15,y],[W-58+k*15,y+9],
           [W-54+k*15,y],[W-58+k*15,y-9]],1.1,ROUGE)}
  cx.globalAlpha=1;cx.fillStyle=ENCRE
}
/* --- la ligne a acheter, soulignee dans le coffre du forgeron --- */
function tuLigneCible(){
  if(tu()!==TU_ACHAT)return -1;
  const l=lignesBoutique();
  for(let i=0;i<l.length;i++)if(l[i].t==="amel"&&l[i].a.id==="lame")return i;
  return -1
}

