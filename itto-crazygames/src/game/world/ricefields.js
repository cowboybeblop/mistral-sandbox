/* ---------- 田 · les rizieres ---------- */
/* Le jeu est a l'encre ; ici on laisse entrer le vert. Pas la couleur
   pleine de l'aire de repos, qui est celle du repit : un vert d'eau pose
   en lavis sur le papier.

   Trois lecons de la version precedente :
   — un etage par couche de parallaxe, ce sont des couches qui glissent
     les unes sur les autres et ouvrent du papier nu entre elles. Ici
     chaque bloc peint opaque depuis son bord haut jusqu'en bas du cadre :
     quoi qu'il glisse, il ne peut pas rester de vide.
   — le chemin est en hauteur, la riziere est en contrebas. On voit donc
     la levee par la tranche, puis l'eau qui commence plus bas, avec la
     petite chute a la jonction.
   — un chemin de riziere est clair : de la terre seche battue, semee de
     cailloux, mangee d'herbe sur ses deux bords. */

const RIZ_V1="#7d9a5e", RIZ_V2="#9db572", RIZ_V3="#5f7a46", RIZ_V4="#425a34";
const RIZ_EAU="#a9bfb4", RIZ_EAU_S="#8aa39c";
const RIZ_CH="#dcd6c4", RIZ_CH_H="#efeade", RIZ_CH_O="#b3ab95", RIZ_CH_T="#8e836c";
const RIZ_FUITE=[300,SOL-40];            /* tout converge vers ce point */

/* --- le plant : trois fils droits, serres, a peine ouverts --- */
function plantRiz(x,y,h,col,v){
  if(h<1.6)return;
  const p=v*h*.15;
  /* Un seul chemin pour les trois fils : a cette taille le trait ne se
     distingue pas, mais l'appel se paie a chaque fois. */
  cx.beginPath();
  cx.moveTo(x,y);     cx.lineTo(x+p*.9,y-h);
  cx.moveTo(x-1.1,y); cx.lineTo(x-1.1+p*1.15,y-h*.85);
  cx.moveTo(x+1.1,y); cx.lineTo(x+1.1+p*.7,y-h*.91);
  if(h>9){cx.moveTo(x-.2,y);cx.lineTo(x-.2+p*1.3,y-h*.73)}
  cx.strokeStyle=col;cx.lineWidth=.78;cx.lineCap="round";cx.stroke()
}
/* --- le liseré d'herbe qui mange les bords --- */
function herbeBord(xa,ya,xb,yb,h,al,ph){
  /* 畦 · le rebord d'une riziere : une petite crete de terre coiffee
     d'herbe rase et drue, quelques centimetres a peine. Les brins etaient
     espaces de six pixels — on lisait des touffes eparses, pas un rebord.
     Ils sont maintenant serres, et traces en trois passes d'un seul
     chemin chacune : mille brins ne coutent que trois appels, donc c'est
     a la fois plus dense et moins cher qu'avant. */
  if(h<1)return;
  const dx=cx.getTransform().e;
  if(Math.max(xa,xb)<-dx-14||Math.min(xa,xb)>-dx+W+14)return;
  const d=Math.hypot(xb-xa,yb-ya)||1;
  const ux=(xb-xa)/d, uy=(yb-ya)/d;
  cx.globalAlpha=al*.58;
  forme([[xa,ya-h*.24],[xb,yb-h*.24],[xb,yb+h*.18],[xa,ya+h*.18]],.35,RIZ_CH);
  cx.globalAlpha=1;
  /* au loin le rebord fait deux pixels : une seule passe suffit, et les
     brins peuvent s'espacer sans qu'on le voie */
  const pas=Math.max(1.5,2.8-h*.10);
  const passes=h<2.6?[[RIZ_V3,.62,.9]]
                    :[[RIZ_V4,.50,.80],[RIZ_V3,.66,.95],[RIZ_V1,.56,.60]];
  passes.forEach((P,pi)=>{
    cx.beginPath();
    for(let t=pi*pas/3;t<d;t+=pas){
      const x=xa+ux*t, y=ya+uy*t, q=(t*13+pi*7)|0;
      const hh=h*P[1]*(.60+((q*11)%9)/13);
      const v=Math.sin(tick*.05+ph+t*.14)*hh*.20;
      cx.moveTo(x,y+h*.14);cx.lineTo(x+v,y-hh)}
    cx.globalAlpha=al*P[2];
    cx.strokeStyle=P[0];cx.lineWidth=.72;cx.lineCap="round";cx.stroke();
    cx.globalAlpha=1})
}
/* --- le chemin : sec, clair, caillouteux, herbeux sur les bords --- */
/* Il domine la riziere : on en voit la tranche, et l'eau ne commence
   qu'en dessous. C'est cette marche qui donne le relief. */
function cheminRiz(y,ep,al,ph,dens){
  const dxc=cx.getTransform().e;
  const vg=Math.max(-70,-dxc-16), vd=Math.min(750,-dxc+W+16);
  if(vd<=vg)return;
  cx.globalAlpha=al;
  forme([[-70,y],[750,y],[750,y+ep],[-70,y+ep]],.4,RIZ_CH);
  /* le dessus attrape la lumiere, la tranche reste dans l'ombre */
  cx.globalAlpha=al*.75;
  forme([[-70,y],[750,y],[750,y+ep*.45],[-70,y+ep*.45]],.35,RIZ_CH_H);
  cx.globalAlpha=al*.55;
  forme([[-70,y+ep*.72],[750,y+ep*.72],[750,y+ep],[-70,y+ep]],.35,RIZ_CH_O);
  cx.globalAlpha=1;
  /* le grain de la terre battue, sinon le chemin fait aplat */
  cx.globalAlpha=al*.16;
  for(let x=vg;x<vd;x+=2.6){const q=(x*13)|0;
    if(q%3)continue;
    pastille(x,y+ep*(.15+((q*7)%8)/11),.55,RIZ_CH_T)}
  cx.globalAlpha=1;
  /* les cailloux : chacun sa lumiere et son ombre, sinon ils disparaissent */
  const pas=Math.max(3.2,10-dens*2);
  for(let x=vg;x<vd;x+=pas){
    const q=(x*7)|0, r=(.55+((q*11)%5)/4.2)*(.45+ep*.11);
    if(r<.55)continue;
    const px=x+((q*5)%4), cy=y+ep*(.20+((q*3)%6)/9);
    cx.globalAlpha=al*.55;                /* l ombre portee, cote bas */
    pastille(px+r*.45,cy+r*.55,r*1.05,RIZ_CH_T);
    cx.globalAlpha=al*.95;                /* le caillou */
    pastille(px,cy,r,(q%4)?"#f8f4ea":RIZ_CH_O);
    if(r>1.1){cx.globalAlpha=al*.5;       /* et son point de lumiere */
      pastille(px-r*.3,cy-r*.35,r*.34,"#ffffff")}
    cx.globalAlpha=1}
  /* l'herbe qui mange les deux rives */
  herbeBord(-70,y+1,750,y+1,1.6+ep*.34,al*.9,ph);
  herbeBord(-70,y+ep,750,y+ep,1.2+ep*.24,al*.8,ph+2);
  /* la chute vers l'eau, juste dessous */
  cx.globalAlpha=al*.34;
  forme([[-70,y+ep],[750,y+ep],[750,y+ep+2+ep*.3],[-70,y+ep+2+ep*.3]],.4,RIZ_CH_T);
  cx.globalAlpha=1
}
/* --- une parcelle d'eau, plantee au cordeau --- */
function parcelle(xg,xd,yh,yb,pente,al,ph,dens){
  const G=u=>xg+pente*(yb-yh)*u, D=u=>xd+pente*(yb-yh)*u;
  cx.save();
  cx.beginPath();
  cx.moveTo(xg,yh);cx.lineTo(xd,yh);cx.lineTo(D(1),yb);cx.lineTo(G(1),yb);
  cx.closePath();
  const g=cx.createLinearGradient(0,yh,0,yb);
  g.addColorStop(0,"rgba(150,174,166,"+(al*.92).toFixed(2)+")");
  g.addColorStop(.4,"rgba(172,193,182,"+(al*.80).toFixed(2)+")");
  g.addColorStop(1,"rgba(139,164,157,"+(al*.72).toFixed(2)+")");
  cx.fillStyle=g;cx.fill();
  cx.clip();
  cx.globalAlpha=al*.22;
  for(let k=1;k<=2;k++){const u=k/3.2, y=yh+(yb-yh)*u;
    ligne([[G(u)-4,y+Math.sin(tick*.05+k)*.8],[D(u)+4,y-Math.sin(tick*.045+k)*.9]],
          1,.5,"#f4f8f0")}
  cx.globalAlpha=1;
  /* Moins de rangs et des plants plus espaces : a l'ecran la difference
     ne se voit pas, mais on passait cinquante mille appels par image. */
  const prof=yb-yh;
  /* Une parcelle du fond fait quelques pixels de haut : ses plants y sont
     sous-pixel, on les paie sans jamais les voir. */
  if(prof<9){cx.restore();return}
  const nr=Math.max(2,Math.round(prof/(5.6+dens*1.7)));
  /* bande() repete le champ pour la parallaxe, et une parcelle s'etend sur
     toute la largeur du monde : sans cette coupe on peignait cinquante mille
     plants par image, dont quarante-cinq mille hors du cadre. */
  const dx=cx.getTransform().e;
  const vg=-dx-14, vd=-dx+W+14;
  if(D(0)<vg&&D(1)<vg){cx.restore();return}
  if(G(0)>vd&&G(1)>vd){cx.restore();return}
  for(let r=0;r<nr;r++){
    const u=(r+.55)/nr, y=yh+prof*u;
    const pas=3.7+u*4.4+dens*.8, h=(2.4+u*8.4)*(1+dens*.2);
    const dec=(r%2)*pas*.5;
    const g0=Math.max(G(u)+1.2+dec,vg), d0=Math.min(D(u)-.8,vd);
    for(let x=g0;x<d0;x+=pas){
      const q=(x*3+r*7)|0;
      const v=Math.sin(tick*.05+ph+r*.5)*.9;
      plantRiz(x,y,h*(.85+((q*5)%5)/15),(q%3)?RIZ_V1:((q%5)?RIZ_V2:RIZ_V3),v)}}
  cx.restore()
}
/* --- une levee mince entre deux parcelles, en biais --- */
function levee(xh,yh,yb,pente,ep,al,ph){
  const xb=xh+pente*(yb-yh);
  cx.globalAlpha=al;
  forme([[xh,yh],[xh+ep,yh],[xb+ep,yb],[xb,yb]],.4,RIZ_CH);
  cx.globalAlpha=al*.5;
  forme([[xh+ep*.55,yh],[xh+ep,yh],[xb+ep,yb],[xb+ep*.55,yb]],.35,RIZ_CH_O);
  cx.globalAlpha=1;
  herbeBord(xh+ep*.5,yh,xb+ep*.5,yb,1.4+ep*.8,al*.85,ph)
}

/* =========================================================
   Un bloc de rizieres : plusieurs niveaux etages, chacun son
   chemin en surplomb et ses parcelles en contrebas. Il peint
   opaque de son bord haut jusqu'en bas du cadre.
   ========================================================= */
function blocRiz(yh,niv,nbP,al,ph,dens){
  /* bande() repete la couche pour la parallaxe ; un bloc entierement hors
     du cadre ne doit pas etre peint du tout. */
  const dxb=cx.getTransform().e;
  if(750+dxb<-12||-70+dxb>W+12)return;
  const yb=H+34;
  /* le fond : aucune chance de laisser du papier nu */
  const g=cx.createLinearGradient(0,yh,0,yb);
  g.addColorStop(0,"rgba(157,180,170,"+al.toFixed(2)+")");
  g.addColorStop(1,"rgba(130,156,148,"+al.toFixed(2)+")");
  cx.fillStyle=g;cx.fillRect(-70,yh,820,yb-yh);
  const [fx,fy]=RIZ_FUITE;
  for(let i=0;i<niv;i++){
    /* les niveaux s'ecartent en approchant */
    const u0=Math.pow(i/niv,1.5), u1=Math.pow((i+1)/niv,1.5);
    const y0=yh+(yb-yh)*u0, y1=yh+(yb-yh)*u1;
    const ep=1.6+(y1-y0)*.17;
    const yEau=y0+ep+2+ep*.3;
    if(yEau>=y1-1){cheminRiz(y0,Math.max(1.4,y1-y0-1),al,ph+i,dens);continue}
    /* les parcelles de ce niveau, coupees par des levees obliques */
    const nb=Math.max(1,nbP-i);
    const larg=820/nb;
    for(let k=-1;k<=nb;k++){
      const xh=-70+k*larg;
      /* la pente de la levee : d'autant plus forte qu'on est loin du
         point de fuite — c'est ce qui fait diverger tout le champ */
      const pente=(xh+larg*.5-fx)/(y0-fy)*-1;
      const xd=xh+larg;
      if(xh+pente*(y1-y0)>760&&xh>760)continue;
      if(xd+pente*(y1-y0)<-80&&xd<-80)continue;
      parcelle(xh+1.4,xd-1.4,yEau,y1,pente,al,ph+k*.7+i,dens);
      levee(xh-1.4,yEau,y1,pente,2.8+ep*.5,al*.95,ph+k)}
    cheminRiz(y0,ep,al,ph+i,dens)}
}

/* --- ce qui vit dans les rizieres --- */
function heron(x,y,e,ph){
  const q=(Math.sin(tick*.012+ph)+1)/2;
  cx.globalAlpha=.9;
  ligne([[x,y],[x-1*e,y-13*e]],1.2*e,.5,ENCRE);
  ligne([[x+3*e,y],[x+2*e,y-12*e]],1.2*e,.5,ENCRE);
  forme([[x-7*e,y-13*e],[x+8*e,y-14*e],[x+10*e,y-21*e],[x-5*e,y-22*e]],1,PAPIER);
  cx.globalAlpha=.55;
  forme([[x-6*e,y-15*e],[x+7*e,y-16*e],[x+8*e,y-20*e],[x-4*e,y-20*e]],.8,ENCRE);
  cx.globalAlpha=.9;
  const cy=y-22*e-q*10*e;
  ligne([[x+2*e,y-21*e],[x+4*e,cy]],1.5*e,.5,PAPIER);
  ligne([[x+2*e,y-21*e],[x+4*e,cy]],1*e,.5,ENCRE);
  tache(x+5*e,cy-2*e,2.4*e,.4,ENCRE);
  ligne([[x+6*e,cy-2*e],[x+13*e,cy-1*e]],1*e,.4,ENCRE);
  cx.globalAlpha=1
}
function repiqueur(x,y,e,ph){
  const q=Math.sin(tick*.045+ph);
  cx.globalAlpha=.82;
  guerrier(x,y,"paysan","courbe",tick+ph*30,q>0?1:-1,e*.62,.2);
  cx.globalAlpha=1
}
const PATROUILLE={x:-200,vit:.42,n:5,pause:0};
function majPatrouille(){
  if(PATROUILLE.pause>0){PATROUILLE.pause--;return}
  PATROUILLE.x+=PATROUILLE.vit;
  if(PATROUILLE.x>980){
    PATROUILLE.x=-260;
    PATROUILLE.n=3+Math.floor(Math.random()*4);
    PATROUILLE.pause=180+Math.floor(Math.random()*420)}
}
function patrouille(y,e,al){
  if(PATROUILLE.pause>0)return;
  cx.globalAlpha=al;
  for(let k=0;k<PATROUILLE.n;k++){
    const x=PATROUILLE.x-k*26;
    if(x<-60||x>740)continue;
    guerrier(x,y,k===0?"musha":"bandit","marche",tick*1.4+k*17,1,e,.9);
    if(k===0){
      const fl=Math.sin(tick*.07)*2;
      ligne([[x-4,y-46*e],[x-4,y-78*e]],1.6*e,.5,ENCRE);
      forme([[x-4,y-76*e],[x-4+13*e+fl,y-74*e],[x-4+12*e+fl,y-58*e],[x-4,y-60*e]],
            .7,ROUGE)}}
  cx.globalAlpha=1
}
function libellulesRiz(al){
  for(let i=0;i<5;i++){
    const q=tick*.022+i*2.1;
    const x=((i*151+Math.sin(q)*70+tick*.18)%780)-50;
    const y=214+((i*37)%40)+Math.cos(q*1.7)*9;
    const ail=Math.sin(tick*.9+i)*3;
    cx.globalAlpha=al*.8;
    ligne([[x-5,y],[x+6,y]],1.2,.3,"#4a6b62");
    cx.globalAlpha=al*.4;
    ligne([[x-1,y],[x-6,y-ail]],.9,.3,"#e6f0e8");
    ligne([[x-1,y],[x-6,y+ail]],.9,.3,"#e6f0e8");
    cx.globalAlpha=1}
}

