/* =========================================================
   金 · LES PIECES DE PRIX — une par emplacement, ouvertes par une pub
   ---------------------------------------------------------
   Mêmes règles que les autres pièces (une pièce déborde du corps ou se
   creuse en clair), plus deux choses qu'elles sont seules à avoir : l'or
   et le mouvement. L'or reste rare sur chacune — un liseré, une pointe,
   un éclat qui court — sinon la silhouette cesse d'être de l'encre.
   ========================================================= */
const KIN="#c9962f", KIN_L="#f0cf7a";
/* l'éclat qui passe : 0 la plupart du temps, 1 quand il traverse */
const kinEclat=(ph)=>Math.max(0,Math.sin(tick*.11+ph))**8;

/* 龍兜 · le casque au croissant. Le croissant dépasse largement : c'est lui
   qu'on doit reconnaître à vingt pas, même au milieu d'une mêlée. */
function ryuKabuto(S,e){
  const[x,y]=S.tete;
  /* le couvre-nuque, large, en trois lames */
  forme([[x-9.5*e,y-1*e],[x-19*e,y+9*e],[x-15*e,y+12*e],[x-4*e,y+10*e],
         [x+9*e,y+9*e],[x+10*e,y]],.9);
  cx.globalAlpha=.85;
  for(let k=0;k<3;k++)ligne([[x-9*e-k*2.6*e,y+2*e+k*3*e],[x+8.5*e-k*.4*e,y+2.4*e+k*2.6*e]],.9*e,.4,KIN);
  cx.globalAlpha=1;
  /* le bol, et son rivet d'or */
  const bol=[[x-9*e,y+1*e],[x-8.5*e,y-7*e],[x-1*e,y-12.5*e],[x+7.5*e,y-8.5*e],[x+9.5*e,y+.5*e]];
  forme(bol,.7);
  ligne([[x-8.6*e,y-1*e],[x+9.2*e,y-1.4*e]],1.2*e,.4,KIN);
  tache(x+.5*e,y-11*e,1.3*e,.2,KIN_L);
  /* l'agemaki : le noeud rouge de la nuque, qui pend et bat un peu */
  const nb=Math.sin(tick*.12)*1.2*e;
  forme([[x-13*e,y+9*e],[x-10*e,y+9*e],[x-11*e+nb,y+16*e],[x-14.5*e+nb,y+15*e]],.5,ROUGE);
  tache(x-11.5*e,y+9*e,1.5*e,.2,ROUGE);
  /* le croissant d'or, planté sur le front : ses deux pointes montent */
  const C=[],cx0=x+5*e,cy0=y-8*e;
  for(let k=0;k<=10;k++){const a=Math.PI*(1.05+k*.09);C.push([cx0+Math.cos(a)*14*e,cy0+Math.sin(a)*11*e])}
  for(let k=10;k>=0;k--){const a=Math.PI*(1.12+k*.076);C.push([cx0+Math.cos(a)*10.5*e,cy0+Math.sin(a)*6.5*e])}
  forme(C,.5,KIN);
  cx.globalAlpha=.8;ligne(C.slice(0,11),.7*e,.3,ENCRE);cx.globalAlpha=1;
  tache(cx0-.5*e,cy0-5.6*e,2*e,.3,KIN);ligne([[cx0-.5*e,cy0-5*e],[cx0-1*e,cy0-1*e]],1.4*e,.3);   /* le pied */
  const g=kinEclat(0), q=C[Math.floor((tick*.6)%11)];
  if(g>.05){cx.globalAlpha=g;tache(q[0],q[1],2.2*e,.3,KIN_L);cx.globalAlpha=1}
}

/* 金面 · le masque d'oni laqué d'or. Le seul masque clair qui ne soit pas
   de bois : il prend la lumière, et ses yeux en gardent un peu. */
function mKinmen(S,e,r){
  const[x,y]=S.tete,R=(r||5.4)*e,P=(u,v)=>[x+u*R,y+v*R];
  const F=[P(-.80,-.96),P(.60,-1.10),P(1.40,-.58),P(1.22,-.04),P(1.70,.28),
           P(1.14,.62),P(1.06,1.06),P(-.10,1.12),P(-.80,.52)];
  forme(F,.9);forme(inset(F,x+.15*R,y,.88),.45,KIN);
  cx.globalAlpha=.9;
  forme([P(-.05,-1.02),P(-.35,-1.85),P(.36,-1.30)],.4,ENCRE);          /* les cornes */
  forme([P(.55,-1.02),P(.80,-1.80),P(1.02,-1.02)],.4,ENCRE);
  ligne([P(.18,-.60),P(1.00,-.36)],1.8*e,.5,ENCRE);                    /* le sourcil */
  forme([P(.48,.34),P(1.34,.38),P(1.14,.82),P(.52,.76)],.4,ENCRE);      /* la gueule */
  for(let k=0;k<3;k++)ligne([P(.62+k*.22,.38),P(.60+k*.22,.66)],.9*e,.2,PAPIER);
  ligne([P(.40,.18),P(1.30,.12),P(1.62,-.10)],1.3*e,.4,ROUGE);          /* la moustache */
  cx.globalAlpha=1;
  /* l'oeil : une braise qui respire */
  cx.globalAlpha=.55+.45*Math.sin(tick*.18);tache(x+.78*R,y-.18*R,.2*R,.2,ROUGE);cx.globalAlpha=1;
  const g=kinEclat(1.7);if(g>.05){cx.globalAlpha=g*.9;tache(x+.2*R,y-.7*R,.32*R,.3,KIN_L);cx.globalAlpha=1}
}

/* 錦陣羽織 · le manteau de guerre de brocart. Un liseré d'or sur les bords,
   un blason d'or sur la poitrine, et la doublure rouge qui bat au vent. */
function nishiki(S,e){
  const g=S.epG,d=S.epD,c=S.cou,o=S.obi,h=S.hanche, v=VENT();
  const fl=(3+v*8)*e, on=Math.sin(tick*.15)*v*2*e;
  /* la doublure rouge, derrière : elle déborde au vent */
  forme([[g[0]-2*e,g[1]+4*e],[g[0]-6*e,h[1]],[g[0]-13*e-fl,h[1]+15*e+on],
         [g[0]-3*e,h[1]+18*e],[g[0]+3*e,h[1]]],1.2,ROUGE);
  forme([[g[0]-3.5*e,g[1]-1*e],[c[0]-3.4*e,c[1]+2*e],[c[0]+3.4*e,c[1]+2*e],
         [d[0]+3.5*e,d[1]-1*e],[d[0]+4.5*e,o[1]+2*e],[h[0]+10*e,h[1]+16*e],
         [h[0]-10*e,h[1]+16*e],[g[0]-4.5*e,o[1]+2*e]],1.1);
  cx.globalAlpha=.95;
  ligne([[c[0]-2.6*e,c[1]+3*e],[o[0]-2.6*e,o[1]+3*e],[h[0]-3.4*e,h[1]+15*e]],1.5*e,.4,KIN);
  ligne([[c[0]+2.6*e,c[1]+3*e],[o[0]+3.6*e,o[1]+3*e],[h[0]+5.4*e,h[1]+15*e]],1.5*e,.4,KIN);
  ligne([[h[0]-9.6*e,h[1]+15.4*e],[h[0]+9.6*e,h[1]+15.4*e]],1.2*e,.4,KIN);
  cx.globalAlpha=1;
  /* le blason : un cercle d'or et ses trois virgules */
  const p=S.poitrine, mx=p[0]+3.2*e, my=p[1]+1*e;
  tache(mx,my,3.4*e,.25,KIN);
  for(let k=0;k<3;k++){const a=k/3*6.283+tick*.02;
    tache(mx+Math.cos(a)*1.4*e,my+Math.sin(a)*1.4*e,.9*e,.2,ENCRE)}
  const gl=kinEclat(3.1);if(gl>.05){cx.globalAlpha=gl;tache(mx-1*e,my-1.2*e,1.4*e,.2,KIN_L);cx.globalAlpha=1}
}

/* 九尾 · les queues du renard. Cinq suffisent pour qu'on en compte neuf.
   Elles partent des reins, ondulent chacune à son rythme, et leurs pointes
   sont d'or : c'est la seule chose claire, donc ce que l'oeil suit. */
function kyubi(S,e,vent){
  const o=S.obi, v=(vent===undefined?VENT():vent);
  const bx=o[0]-6*e, by=o[1]+4*e;
  for(let q=0;q<5;q++){
    const a0=Math.PI*(1.06+q*.12), L=(28+q%2*6)*e;
    const pts=[],cote=[];
    for(let k=0;k<=8;k++){const u=k/8;
      const on=Math.sin(tick*.12+q*1.3+u*3)*(2+v*3)*e*u;
      const a=a0-u*1.25;
      const px=bx+Math.cos(a)*L*u*1.1+on, py=by+Math.sin(a)*L*u*.95-u*u*8*e;
      const w=(1-Math.abs(u-.6)*1.1)*5.6*e+.8*e;
      pts.push([px-Math.sin(a)*w,py+Math.cos(a)*w]);cote.unshift([px+Math.sin(a)*w,py-Math.cos(a)*w])}
    cx.globalAlpha=.92-q*.06;forme(pts.concat(cote),.7);
    const t=pts[8];cx.globalAlpha=.95;tache(t[0],t[1],2.4*e,.4,KIN);
    cx.globalAlpha=1}
  const g=kinEclat(4.4);if(g>.05){cx.globalAlpha=g;tache(bx-18*e,by-20*e,2*e,.3,KIN_L);cx.globalAlpha=1}
}

/* 勾玉 · trois virgules d'or sur un cordon, et un gland rouge qui balance */
function magatama(S,e){
  const o=S.obi, b=Math.sin(tick*.09)*1.6*e;
  const x0=o[0]+7*e, y0=o[1]+3*e;
  ligne([[x0,y0],[x0+1*e+b*.3,y0+7*e],[x0+b,y0+14*e]],.9*e,.3);
  for(let k=0;k<3;k++){
    const t=(k+1)/3.4, px=x0+b*t+(k%2?1.8:-1.6)*e, py=y0+4*e+k*4.2*e;
    tache(px,py,1.7*e,.2,KIN);tache(px+.9*e,py+1.3*e,.9*e,.2,KIN);
    tache(px-.3*e,py-.3*e,.5*e,.1,ENCRE)}
  forme([[x0+b-1.4*e,y0+14*e],[x0+b+1.4*e,y0+14*e],[x0+b*1.3+2*e,y0+21*e],[x0+b*1.3-2*e,y0+21*e]],.5,ROUGE);
  const g=kinEclat(5.6);if(g>.05){cx.globalAlpha=g;tache(x0+b*.4,y0+8*e,1.6*e,.2,KIN_L);cx.globalAlpha=1}
}
