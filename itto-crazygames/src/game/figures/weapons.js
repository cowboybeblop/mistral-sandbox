/* ---------- armes ---------- */
/* ---------- 刃 · les lames ---------- */
/* Dix fers, de l'encre pleine a la lumiere. Chacun n'est qu'un jeu de
   parametres : la couleur du fer, celle de la garde, la ligne de trempe,
   et ce que la lame rend comme lumiere. Le dessin, lui, ne change pas —
   sinon dix lames auraient voulu dire dix fonctions a maintenir.
   L'ordre du tableau est l'ordre du plus sombre au plus clair : il sert
   aussi de progression. */
const LAMES=[
 {id:"fer",   kan:"鉄",nom:"Le fer brut",     col:ENCRE_J,  tr:ENCRE_J,man:ENCRE_J,
  lg:1,   cb:.055,ep:2.1, ts:"carre", mn:14, ham:0,   lu:0,  ec:0, txt:"Un fer de forge, sans trempe visible. Il coupe, c'est tout."},
 {id:"laque", kan:"黒",nom:"La laque noire",  col:"#100e0c",tr:"#241f18",man:"#241f18",
  lg:1.04,cb:.075,ep:1.85,ts:"rond",  mn:15, ham:.14, lu:0,  ec:0, txt:"Laquée au noir pour ne rien renvoyer. On la voit venir trop tard."},
 {id:"rouille",kan:"錆",nom:"La lame rouillée",col:"#3a2b22",tr:"#2b211a",man:"#4a3526",
  lg:.90, cb:.045,ep:2.4, ts:"carre", mn:13, pr:"rouille",ham:.20,lu:0,ec:0, txt:"Piquée jusqu'à l'âme. Elle a dormi dans une grange."},
 {id:"ombre", kan:"影",nom:"L'ombre",         col:"#14120f", tr:"#14120f",man:"#14120f",
  lg:1.16,cb:.095,ep:1.7, ts:"aucune",mn:17, ham:.10, lu:.20,luc:"#211f30",ec:0,
  txt:"Elle traîne un peu de nuit derrière elle. Personne ne sait d'où elle vient."},
 {id:"pierre",kan:"石",nom:"La pierre",       col:"#5c5a52",tr:"#3b3931",man:"#2f2b23",
  lg:.84, cb:.015,ep:3.5, ts:"aucune",mn:12, pr:"pierre",ham:.28,lu:0,ec:0, txt:"Taillée dans un éclat de meule. Lourde, franche, sans éclat."},
 {id:"os",    kan:"骨",nom:"L'os",            col:"#9c9484",tr:"#4a4338",man:"#6b6152",
  lg:.94, cb:.035,ep:2.5, ts:"aucune",mn:12, pr:"os",ham:.34,lu:.10,luc:"#c9c2ae",ec:0,bord:1,
  txt:"Un os long, poli par les mains. Elle ne rouille pas, elle se fend."},
 {id:"argent",kan:"銀",nom:"L'argent",        col:"#b8bcc0",tr:"#5a5c5e",man:"#3a3c3e",
  lg:1.06,cb:.060,ep:2.0, ts:"disque",mn:15, ham:.55, lu:.22,luc:"#dfe4e8",ec:0,bord:1,
  txt:"Le fer poli au dernier grain. La trempe s'y lit comme une côte."},
 {id:"blanc", kan:"白",nom:"La lame blanche", col:"#efe9d8",tr:"#8a8375",man:"#6f6a5c",
  lg:1.18,cb:.040,ep:1.95,ts:"fleur", mn:16, ham:.30, lu:.30,luc:"#ffffff",ec:0,bord:1,
  txt:"Blanche sur le papier : on ne la voit qu'au vide qu'elle laisse."},
 {id:"or",    kan:"金",nom:"L'or",            col:OR,       tr:"#6b5220",man:"#3a2d14",
  lg:1.02,cb:.070,ep:2.35,ts:"fleur", mn:14, ham:.50, lu:.46,luc:OR, ec:1,bord:1,
  txt:"Une lame d'apparat qui a fini par servir. Elle jette des étincelles."},
 {id:"lumiere",kan:"光",nom:"La lumière",     col:"#fdf6e3",tr:"#c9a227",man:"#8a6f1e",
  lg:1.30,cb:.105,ep:1.75,ts:"croix", mn:18, ham:.20, lu:.85,luc:"#fff3c4",ec:2,bord:1,
  txt:"On ne regarde plus la lame, on regarde ce qu'elle éclaire."}
];
const laSkin=()=>LAMES[Math.max(0,Math.min(LAMES.length-1,S.lame|0))];

/* La forme change autant que la couleur : longueur, courbe, epaisseur,
   dessin de la garde, et un profil de tranchant propre a certaines. Une
   seule fonction pilotee par le tableau — dix geometries ecrites a la
   main auraient ete dix fois le meme travail. */
function laTsuba(R,e,K){
  const t=K.ts||"carre";
  if(t==="aucune"){                       /* un simple anneau de cuir */
    cx.globalAlpha=.8;
    forme([R(-.6*e,-2.6*e),R(1.4*e,-2.6*e),R(1.4*e,2.6*e),R(-.6*e,2.6*e)],.5,K.tr);
    cx.globalAlpha=1;return}
  if(t==="rond"||t==="disque"){
    const r=(t==="disque"?5.4:4.2)*e, n=12, p=[];
    for(let i=0;i<n;i++){const a=i/n*6.283;
      p.push(R(Math.cos(a)*1.3*e, Math.sin(a)*r))}
    forme(p,.45,K.tr);
    if(t==="disque"){cx.globalAlpha=.34;
      const q=[];for(let i=0;i<n;i++){const a=i/n*6.283;
        q.push(R(Math.cos(a)*.7*e, Math.sin(a)*r*.52))}
      forme(q,.4,PAPIER);cx.globalAlpha=1}
    return}
  if(t==="fleur"){                        /* mitsu-mokko : trois lobes */
    for(let k=-1;k<=1;k++)
      forme([R(-1.4*e,k*3.4*e-1.9*e),R(1.4*e,k*3.4*e-1.9*e),
             R(1.4*e,k*3.4*e+1.9*e),R(-1.4*e,k*3.4*e+1.9*e)],.5,K.tr);
    return}
  if(t==="croix"){                        /* quatre branches rayonnantes */
    forme([R(-1.2*e,-6.4*e),R(1.2*e,-6.4*e),R(1.2*e,6.4*e),R(-1.2*e,6.4*e)],.5,K.tr);
    forme([R(-3.4*e,-1.2*e),R(3.4*e,-1.2*e),R(3.4*e,1.2*e),R(-3.4*e,1.2*e)],.5,K.tr);
    return}
  forme([R(-1.5*e,-4.8*e),R(1.5*e,-4.8*e),R(1.5*e,4.8*e),R(-1.5*e,4.8*e)],.5,K.tr)
}
function lame(x,y,ang,len0,e,sk){
  const K=sk||LAMES[0];
  const c=Math.cos(ang),s=Math.sin(ang),R=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
  const len=len0*(K.lg||1), cb=(K.cb===undefined?.055:K.cb), ep=(K.ep||2.1);
  const n=14, haut=[],bas=[];
  const larg=(u)=>{let w=(1-u*.72)*ep*e;
    /* 骨 · l'os n'est pas droit : deux renflements et une taille au milieu */
    if(K.pr==="os")w*=1+.62*Math.sin(u*6.2)-.22*u;
    return w};
  for(let i=0;i<=n;i++){
    const u=i/n, px=u*len, py=-Math.sin(u*2.1)*len*cb, w=larg(u);
    /* 錆 · le tranchant est mange : une dent sur trois manque */
    const d=(K.pr==="rouille"&&i>3&&i%3===0)?1.5*e:0;
    haut.push(R(px,py-w+d));
    bas.push(R(px,py+w*.42))}
  if(K.lu>0){
    const nn=n*2;
    for(let i=0;i<=nn;i++){
      const u=i/nn,px=u*len,py=-Math.sin(u*2.1)*len*cb;
      const P=R(px,py);
      cx.globalAlpha=K.lu*.34*(.45+.55*(1-u));
      tache(P[0],P[1],(2.4+K.lu*4.4)*e,1.2,K.luc||OR)}
    cx.globalAlpha=1}
  /* un fer clair sur du papier clair n'existe pas : liseré d'encre */
  if(K.bord){
    const H2=[],B2=[];
    for(let i=0;i<=n;i++){
      const u=i/n,px=u*len,py=-Math.sin(u*2.1)*len*cb,w=larg(u)+.9;
      H2.push(R(px,py-w));B2.push(R(px,py+w*.42))}
    cx.globalAlpha=.55;forme(H2.concat(B2.reverse()),.55,ENCRE_J);cx.globalAlpha=1}
  forme(haut.concat(bas.reverse()),.55,K.col);
  /* 骨 · les deux tetes de l'os, au talon */
  if(K.pr==="os"){
    forme([R(1*e,-4.2*e),R(7*e,-6*e),R(9*e,-1.2*e),R(3*e,-.4*e)],.8,K.col);
    forme([R(1*e,1*e),R(7*e,2*e),R(8*e,5.6*e),R(2.6*e,3.8*e)],.8,K.col)}
  /* 石 · la pierre s'ecaille : trois eclats plus clairs sur le plat */
  if(K.pr==="pierre"){cx.globalAlpha=.22;
    for(let k=0;k<3;k++){const u=.18+k*.24;
      forme([R(u*len,-1.4*e),R(u*len+8*e,-.4*e),R(u*len+4*e,1.6*e)],.7,PAPIER)}
    cx.globalAlpha=1}
  if(K.ham>0){
    const hm=[];
    for(let i=0;i<=n;i++){
      const u=i/n,px=u*len,py=-Math.sin(u*2.1)*len*cb;
      hm.push(R(px,py+larg(u)*.10))}
    cx.globalAlpha=K.ham;
    ligne(hm,.9*e,.4,K.col===PAPIER?ENCRE_J:PAPIER);
    cx.globalAlpha=1}
  if(K.ec&&eclabs.length<80&&tick%(K.ec>1?2:5)===0){
    const u=.55+Math.random()*.45, P=R(u*len,-Math.sin(u*2.1)*len*cb);
    eclabs.push({x:P[0],y:P[1],vx:jx(.7),vy:-.5+jx(.5),
                 r:.6+Math.random()*1.1,t:.6,col:K.luc||OR})}
  laTsuba(R,e,K);
  ligne([R(-2*e,0),R(-(K.mn||14)*e,0)],3.2*e,.55,K.man)
}
function arc(x,y,ang,e,tension){
  const c=Math.cos(ang),s=Math.sin(ang),R=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
  const pts=[];
  for(let i=0;i<=8;i++){const u=i/8-.5;pts.push(R(Math.cos(u*Math.PI)*11*e,u*48*e))}
  ligne(pts,1.9*e,.6);
  ligne([R(0,-24*e),R(-tension*11*e,0),R(0,24*e)],.9,.5);
  ligne([R(-tension*11*e,0),R(21*e,0)],1.5*e,.5)
}
function kanabo(x,y,ang,e){
  const c=Math.cos(ang),s=Math.sin(ang),R=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
  forme([R(0,-2.4*e),R(30*e,-6.4*e),R(52*e,-7.4*e),R(56*e,0),
         R(52*e,7.4*e),R(30*e,6.4*e),R(0,2.4*e)],.9);
  for(let i=0;i<5;i++){const u=26+i*7;
    forme([R(u*e,-7*e),R((u+2)*e,-12*e),R((u+4)*e,-7*e)],.6);
    forme([R(u*e,7*e),R((u+2)*e,12*e),R((u+4)*e,7*e)],.6)}
}
/* --- 関 · l'attirail du gardien de la barriere --- */
/* La naginata suit l'axe des deux mains : la pose commande l'arme, et non
   l'inverse. Sans ca il aurait fallu un angle a la main par pose, et le
   fer aurait glisse dans les paumes des qu'on touche au squelette. */
function naginata(S,e,ang){
  const a=S.mainG,b=S.mainD;
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<2*e){dx=Math.cos(ang);dy=Math.sin(ang);d=1}
  const ux=dx/d,uy=dy/d, nx=-uy, ny=ux;
  const P=(u,v)=>[b[0]+ux*u*e+nx*v*e, b[1]+uy*u*e+ny*v*e];
  /* la hampe : du talon, derriere la main arriere, jusqu'au col du fer */
  const talon=-(d/e)-26;
  forme([P(talon,-1.7),P(30,-2.3),P(30,2.3),P(talon,1.7)],.8);
  /* les ligatures de cuir : les trois seuls blancs de la silhouette avec
     le mon de la banniere — c'est ce qui fait tenir le noir */
  cx.fillStyle=PAPIER;
  for(let k=0;k<3;k++){const u=talon+8+k*9;
    cx.beginPath();cx.moveTo(...P(u,-1.6));cx.lineTo(...P(u+2.2,-1.6));
    cx.lineTo(...P(u+2.2,1.6));cx.lineTo(...P(u,1.6));cx.closePath();cx.fill()}
  forme([P(talon,-2.4),P(talon-5,-1.4),P(talon-5,1.4),P(talon,2.4)],.7);  /* le talon ferre */
  forme([P(29,-3.2),P(34,-3.2),P(34,3.2),P(29,3.2)],.6);                  /* la bague */
  /* le fer : large au col, il se courbe et se referme en pointe. Le dos est
     presque droit, c'est le tranchant qui donne la courbe — l'inverse
     faisait une faucille, et le gardien n'est pas un paysan. */
  const dos=[],tranchant=[];
  for(let i=0;i<=9;i++){
    const u=i/9, x=34+u*38, c=u*u*9.4;
    dos.push(P(x,c+.4+u*1.2));
    tranchant.push(P(x,c-6.6-Math.sin(u*2.5)*3.4+u*u*4.2))}
  forme(dos.concat(tranchant.reverse()),.7);
  /* la ligne de trempe, un cheveu clair le long du tranchant */
  cx.globalAlpha=.42;
  const hm=[];
  for(let i=0;i<=9;i++){const u=i/9,x=35+u*35,c=u*u*9.4;
    hm.push(P(x,c-5.0-Math.sin(u*2.5)*2.6+u*u*4.0))}
  ligne(hm,.9,.4,PAPIER);cx.globalAlpha=1
}
function odachi(S,e,ang){
  /* 大太刀 · le grand sabre de terrain. Une fois l'armure tombee il ne
     tient plus une hampe mais une lame : plus courte, donc plus proche,
     donc plus dangereuse. Meme principe que la naginata, l'axe des mains
     commande le fer. */
  const a=S.mainG,b=S.mainD;
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<2*e){dx=Math.cos(ang);dy=Math.sin(ang);d=1}
  const ux=dx/d,uy=dy/d, nx=-uy, ny=ux;
  const P=(u,v)=>[b[0]+ux*u*e+nx*v*e, b[1]+uy*u*e+ny*v*e];
  const talon=-(d/e)-13;
  forme([P(talon,-1.5),P(4,-1.9),P(4,1.9),P(talon,1.5)],.7);   /* la poignee */
  cx.fillStyle=PAPIER;                                          /* le tressage */
  for(let k=0;k<4;k++){const u=talon+3+k*4;
    cx.beginPath();cx.moveTo(...P(u,-1.4));cx.lineTo(...P(u+1.7,-1.4));
    cx.lineTo(...P(u+1.7,1.4));cx.lineTo(...P(u,1.4));cx.closePath();cx.fill()}
  forme([P(4,-5),P(8,-5),P(8,5),P(4,5)],.7);                    /* la tsuba */
  const dos=[],tr=[];
  for(let i=0;i<=10;i++){
    const u=i/10, x=8+u*62, c=u*u*7.2;
    dos.push(P(x,c+.5+u*.6));
    tr.push(P(x,c-4.4-Math.sin(u*2.2)*1.5+u*u*3.0))}
  forme(dos.concat(tr.reverse()),.6);
  cx.globalAlpha=.40;                                            /* la trempe */
  const hm=[];
  for(let i=0;i<=10;i++){const u=i/10,x=9+u*57,c=u*u*7.2;
    hm.push(P(x,c-3.2-Math.sin(u*2.2)*1.1+u*u*2.8))}
  ligne(hm,.8,.4,PAPIER);cx.globalAlpha=1
}
function lameBrisee(S,e,ang){
  /* Ce qu'il en reste. Le fer casse net a mi-longueur : la silhouette
     doit dire d'un coup d'oeil qu'il n'a plus de portee, seulement de
     la volonte. */
  const a=S.mainG,b=S.mainD;
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  if(d<2*e){dx=Math.cos(ang);dy=Math.sin(ang);d=1}
  const ux=dx/d,uy=dy/d, nx=-uy, ny=ux;
  const P=(u,v)=>[b[0]+ux*u*e+nx*v*e, b[1]+uy*u*e+ny*v*e];
  const talon=-(d/e)-11;
  forme([P(talon,-1.4),P(4,-1.8),P(4,1.8),P(talon,1.4)],.9);
  forme([P(4,-4.4),P(7.5,-4.4),P(7.5,4.4),P(4,4.4)],.8);
  /* le troncon : il s'arrete sur une cassure en dents */
  forme([P(7.5,-1.0),P(20,-1.6),P(25,-2.6),P(27,.4),
         P(23,1.2),P(25,3.0),P(18,3.4),P(7.5,3.6)],.9);
  cx.globalAlpha=.5;ligne([P(9,.6),P(22,-.2)],.9,.5,PAPIER);cx.globalAlpha=1
}
function sekikabuto(S,e){              /* casque a large couvre-nuque + masque */
  const[x,y]=S.tete;
  /* la bombe : basse, ecrasee, un bandeau de fer sur le front */
  forme([[x-7.4*e,y-1*e],[x-6.6*e,y-7.6*e],[x-1*e,y-11.4*e],
         [x+6*e,y-8.6*e],[x+8.4*e,y-2*e],[x+8*e,y+.6*e]],.8);
  /* le shikoro : quatre lames de nuque qui s'evasent */
  for(let k=0;k<4;k++){
    const yy=y+k*3.4*e;
    forme([[x-6.4*e-k*1.9*e,yy],[x+3*e,yy-.6*e],
           [x+3.6*e,yy+3.2*e],[x-7*e-k*2.3*e,yy+3.6*e]],.7);
    cx.globalAlpha=.34;
    ligne([[x-6*e-k*1.9*e,yy+1.6*e],[x+3*e,yy+1.2*e]],.7,.3,PAPIER);
    cx.globalAlpha=1}
  /* le maedate : une lame haute, et l'autre cassee net. Personne ne l'a
     jamais reparee — c'est tout ce qu'on a besoin de savoir de lui. */
  forme([[x-2.6*e,y-10.4*e],[x-8.2*e,y-24*e],[x-4.6*e,y-24.6*e],[x+.6*e,y-12.2*e]],.6);
  forme([[x+1.8*e,y-10.2*e],[x+3.2*e,y-15*e],[x+4.4*e,y-11.2*e]],.55);
  /* le mengu : le bas du visage en fer */
  forme([[x+2.4*e,y-1.4*e],[x+8.6*e,y-.4*e],[x+8.2*e,y+3*e],
         [x+4.4*e,y+5*e],[x+2*e,y+3.8*e]],.7);
  /* la moustache de crin : deux masses fuselees plutot que deux paves — la
     touffe part large a la racine et finit en pointe, sinon le bas du
     masque s'empate et le profil perd sa finesse */
  forme([[x+7.2*e,y+.5*e],[x+13.2*e,y-.4*e],[x+14.2*e,y+1.4*e],[x+8*e,y+2.1*e]],.9);
  forme([[x+7.1*e,y+2.5*e],[x+12.4*e,y+3.6*e],[x+11.6*e,y+5.4*e],[x+7.4*e,y+4.2*e]],.9);
  cx.globalAlpha=.45;
  ligne([[x+8.4*e,y+1.6*e],[x+14.8*e,y+2.8*e]],1,.7);
  cx.globalAlpha=1;
  /* l'oeil : une fente claire, seule chose vivante dans tout ce fer */
  forme([[x+2.8*e,y-3.5*e],[x+7*e,y-3.1*e],[x+6.7*e,y-2.1*e],[x+3*e,y-2.4*e]],.4,PAPIER)
}
function sashimono(S,e,vent){          /* la banniere de dos, en lambeaux */
  /* Elle part en biais vers l'arriere : plantee droite, elle doublait la
     hampe de la naginata et la silhouette devenait illisible. Le rond
     clair du mon repond aux ligatures claires de la hampe. */
  const o=S.obi, p=S.poitrine;
  const hx=o[0]-7*e, hy=o[1]-1*e;
  const tx=p[0]-26*e, ty=p[1]-40*e;
  ligne([[hx,hy],[tx,ty]],1.7*e,.5);
  forme([[tx-2.4*e,ty-1*e],[tx+1.6*e,ty-3.4*e],[tx+2.6*e,ty+.4*e]],.5);
  /* le pan de toile pend le long de la hampe et fuit avec le vent */
  const on=(vent===undefined?1:vent)*3.2;
  const dx=(hx-tx)/34, dy=(hy-ty)/34;      /* on redescend le long de la hampe */
  const fl=u=>Math.sin(tick*.085+u*2.2)*on*u;
  const A=[],B=[];
  for(let k=0;k<=6;k++){
    const u=k/6, L=u*30;
    const bx=tx+dx*L, by=ty+dy*L;
    A.push([bx-1.4*e-fl(u)*.5,by]);
    /* le bord libre est mange : une laniere sur deux s'arrete court */
    const larg=(k>=3&&k%2)?4.2:11.5-u*2.2;
    B.push([bx+larg*e+fl(u),by+u*3*e])}
  cx.globalAlpha=.9;forme(A.concat(B.reverse()),1.1);cx.globalAlpha=1;
  /* le mon du fief, un rond clair : le fief n'existe plus */
  cx.globalAlpha=.85;
  tache(tx+dx*8+4.6*e+fl(.27),ty+dy*8+1*e,2.4*e,.5,PAPIER);
  cx.globalAlpha=1
}
function tegata(S,e){                  /* les laissez-passer confisques, a la ceinture */
  const o=S.obi;
  for(let k=0;k<5;k++){
    const x=o[0]-2*e+k*3.2*e, y=o[1]+5*e+((k*3)%3)*1.4*e;
    const b=Math.sin(tick*.06+k*1.3)*.8*e;
    ligne([[x,o[1]+2*e],[x+b,y]],.9,.4);
    forme([[x-1.5*e+b,y],[x+1.5*e+b,y],[x+1.5*e+b,y+5*e],[x-1.5*e+b,y+5*e]],.5);
    cx.globalAlpha=.4;
    ligne([[x-.6*e+b,y+1.4*e],[x+.6*e+b,y+1.4*e]],.6,.3,PAPIER);
    ligne([[x-.6*e+b,y+3*e],[x+.6*e+b,y+3*e]],.6,.3,PAPIER);
    cx.globalAlpha=1}
}
