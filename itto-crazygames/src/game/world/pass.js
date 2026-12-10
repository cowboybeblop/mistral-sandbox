/* ---------- 吹雪 · le col ---------- */
/* Partout ailleurs le blanc est le papier, c'est-a-dire le vide ; ici le
   blanc est une matiere. Il tombe, il s'entasse, il efface. Le monde ne
   s'eloigne plus vers le beige mais vers le blanc pur, si bien que les
   cretes lointaines s'annulent au lieu de palir.
   Le rouge des bavoirs de pierre est la seule couleur qui tienne : c'est
   ce qu'on met sur les statues pour que les morts aient chaud. */

const NG_HAUT="#c9d3dc", NG_BAS="#eef2f5", NG_OMBRE="#aebbc7";
const NG_CRETE=["#c4d0da","#d5dee5","#e6ecf0"];
const NG_NEIGE="#f7fafb", NG_CREUX="#c3ceda", NG_BOIS="#4a4740";
const NG_ROUGE="#b8453c";

/* La bourrasque : elle monte, aveugle, retombe. Trois etats qui se
   suivent — on ne voit jamais le col deux fois pareil. */
const RAFALE={f:0,t:220,fort:0};
function majRafale(){
  RAFALE.f++;
  if(RAFALE.f>RAFALE.t){RAFALE.f=0;RAFALE.t=200+Math.floor(Math.random()*320)}
  const u=RAFALE.f/RAFALE.t;
  /* une cloche etroite : le gros du temps il ne se passe rien */
  RAFALE.fort=u>.62&&u<.86?Math.sin((u-.62)/.24*Math.PI):0
}
const vent=()=>1.1+RAFALE.fort*2.6;

/* --- la neige, a trois profondeurs --- */
function flocons(nb,vit,taille,al,ph){
  const v=vent();
  for(let i=0;i<nb;i++){
    const p=((tick*vit+i*97)%520)/520;
    const x=((i*163+p*300*v+Math.sin(tick*.03+i)*22)%780)-50;
    const y=((i*211+p*400)%400)-40;
    if(y<-6||y>H+6)continue;
    cx.globalAlpha=al*(.5+.5*Math.sin(i*2.1));
    pastille(x,y,taille*(.6+((i*7)%5)/6),NG_NEIGE)}
  cx.globalAlpha=1
}
/* les trainees couchees : c'est elles qui disent la force du vent */
function trainees(nb,al,lg){
  const v=vent();
  for(let i=0;i<nb;i++){
    const y=((i*137+tick*.4)%360)-20;
    const x=((i*211+tick*(3.4+ (i%3))*v)%860)-90;
    cx.globalAlpha=al*(.25+.35*Math.sin(i*1.3))*(.4+RAFALE.fort*.9);
    ligne([[x,y],[x+lg*(1+RAFALE.fort*1.4),y+2.5]],.9,.3,NG_NEIGE)}
  cx.globalAlpha=1
}

/* --- ce que la neige n'a pas fini d'avaler --- */
function pinNeige(x,y,e,al){
  cx.globalAlpha=al;
  /* le tronc, presque efface */
  ligne([[x,y],[x-2*e,y-26*e],[x+1*e,y-46*e]],3.4*e,.7,NG_BOIS);
  /* les plateaux ploient sous la charge */
  for(let i=0;i<4;i++){
    const w=(24-i*4.6)*e, yy=y-13*e-i*10*e, pl=(4-i)*.9*e;
    forme([[x-w,yy],[x-w*.4,yy-3*e],[x,yy-7*e],[x+w*.4,yy-3*e],[x+w,yy],
           [x+w*.5,yy+3*e+pl],[x-w*.5,yy+3*e+pl]],1,"#3f4a44");
    /* la neige posee dessus */
    cx.globalAlpha=al*.95;
    forme([[x-w*1.02,yy+1*e],[x-w*.4,yy-3.4*e],[x,yy-7.6*e],[x+w*.4,yy-3.4*e],
           [x+w*1.02,yy+1*e],[x+w*.6,yy-.6*e],[x,yy-4*e],[x-w*.6,yy-.6*e]],.9,NG_NEIGE);
    cx.globalAlpha=al}
  cx.globalAlpha=1
}
/* le jizo : une pierre debout, un bavoir rouge, et la neige au sommet */
function jizo(x,y,e,al){
  cx.globalAlpha=al;
  forme([[x-9*e,y],[x-8*e,y-20*e],[x-5*e,y-27*e],[x,y-29*e],
         [x+5*e,y-27*e],[x+8*e,y-20*e],[x+9*e,y]],1,NG_OMBRE);
  cx.globalAlpha=al*.5;
  forme([[x-5*e,y-8*e],[x+5*e,y-8*e],[x+4*e,y-22*e],[x-4*e,y-22*e]],.8,NG_CREUX);
  cx.globalAlpha=al;
  /* le bavoir : la seule couleur du col */
  forme([[x-8*e,y-17*e],[x+8*e,y-17*e],[x+6*e,y-4*e],[x-6*e,y-4*e]],.9,NG_ROUGE);
  cx.globalAlpha=al*.35;
  ligne([[x-6*e,y-13*e],[x+6*e,y-13*e]],1*e,.5,"#7d2b25");
  cx.globalAlpha=al;
  /* la coiffe de neige */
  forme([[x-7*e,y-25*e],[x,y-32*e],[x+7*e,y-25*e],[x+5*e,y-24*e],
         [x,y-28*e],[x-5*e,y-24*e]],.8,NG_NEIGE);
  /* et le congere a son pied */
  forme([[x-15*e,y],[x+15*e,y],[x+11*e,y-5*e],[x-11*e,y-4*e]],1.1,NG_NEIGE);
  cx.globalAlpha=1
}
/* un torii dont il ne reste que le haut */
function toriiEnfoui(x,y,e,al){
  cx.globalAlpha=al;
  forme([[x-30*e,y-22*e],[x+30*e,y-22*e],[x+34*e,y-27*e],[x-34*e,y-27*e]],1,NG_ROUGE);
  forme([[x-24*e,y-13*e],[x+24*e,y-13*e],[x+24*e,y-17*e],[x-24*e,y-17*e]],.8,NG_ROUGE);
  ligne([[x-19*e,y-22*e],[x-19*e,y+2*e]],4*e,.6,NG_ROUGE);
  ligne([[x+19*e,y-22*e],[x+19*e,y+2*e]],4*e,.6,NG_ROUGE);
  /* la neige accumulee sur la traverse, et celle qui l'ensevelit */
  forme([[x-35*e,y-27*e],[x+35*e,y-27*e],[x+33*e,y-31*e],[x-33*e,y-31*e]],1,NG_NEIGE);
  forme([[x-40*e,y+4*e],[x+40*e,y+4*e],[x+26*e,y-5*e],[x-4*e,y-2*e],
         [x-26*e,y-6*e]],1.4,NG_NEIGE);
  cx.globalAlpha=1
}
/* les congeres : des vagues de neige qui barrent le sol */
function congere(y,amp,al,ph,per){
  cx.globalAlpha=al;
  cx.beginPath();cx.moveTo(-70,H+30);
  for(let x=-70;x<=750;x+=14){
    const u=(x+ph*40)/per;
    cx.lineTo(x,y-Math.sin(u)*amp-Math.sin(u*2.3+1.1)*amp*.45)}
  cx.lineTo(750,H+30);cx.closePath();
  cx.fillStyle=NG_NEIGE;cx.fill();
  /* le creux d'ombre juste sous la crete */
  cx.globalAlpha=al*.30;
  cx.beginPath();cx.moveTo(-70,H+30);
  for(let x=-70;x<=750;x+=14){
    const u=(x+ph*40)/per;
    cx.lineTo(x,y-Math.sin(u)*amp-Math.sin(u*2.3+1.1)*amp*.45+amp*.6+3)}
  cx.lineTo(750,H+30);cx.closePath();
  cx.fillStyle=NG_CREUX;cx.fill();
  cx.globalAlpha=1
}
/* la corde du col : on la suit a la main quand on n'y voit plus */
function cordeCol(y,al){
  cx.globalAlpha=al;
  for(let i=-1;i<7;i++){
    const x=-40+i*130;
    ligne([[x,y],[x+3,y-34]],2.6,.7,NG_BOIS);
    forme([[x-5,y-36],[x+11,y-38],[x+10,y-33],[x-4,y-31]],.8,NG_NEIGE)}
  const p=[];
  for(let i=0;i<=24;i++){const x=-40+i*32;
    p.push([x,y-32+Math.sin(i*.52)*7+Math.sin(tick*.05+i*.4)*1.6*vent()])}
  ligne(p,1.6,.4,NG_BOIS);
  cx.globalAlpha=al*.7;
  for(let i=0;i<=24;i+=2){const q=p[i];
    forme([[q[0]-3,q[1]-1],[q[0]+3,q[1]-1],[q[0]+2,q[1]+2],[q[0]-2,q[1]+2]],.5,NG_NEIGE)}
  cx.globalAlpha=1
}
/* le voile de la bourrasque : quand elle passe, le col disparait */
function voileRafale(){
  if(RAFALE.fort<=.02)return;
  cx.globalAlpha=RAFALE.fort*.72;
  const g=cx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"rgba(247,250,251,.95)");
  g.addColorStop(.55,"rgba(238,244,248,.85)");
  g.addColorStop(1,"rgba(226,234,240,.72)");
  cx.fillStyle=g;cx.fillRect(-40,0,760,H+20);
  cx.globalAlpha=1
}

