/* ---------- 米 · l'appel ---------- */
/* Au bout du champ de bataille, la terre cesse d'etre retournee. C'est la
   premiere fois que le jeu propose autre chose que continuer : une
   grange, un panneau, et un homme qui recrute pour les rizieres. Derriere
   soi les piques et la boue ; devant, du vert qui commence.
   La composition dit la bascule — tout ce qui est mort est a gauche, tout
   ce qui pousse est a droite, et la grange est la charniere. */

const AP_TERRE="#7d7361", AP_TERRE_S="#574f41";
const AP_VERT="#8aa863", AP_VERT_S="#5e7a44", AP_VERT_C="#a9c47e";
const AP_BOIS="#6b5540", AP_BOIS_S="#41331f";
const AP_CHAUME="#c7a869", AP_CHAUME_S="#8e7440";
const AP_MUR="#efe9d8", AP_OR="#d8b44a";

/* --- le sol : la boue derriere, la pousse devant --- */
function solAppel(sx){
  const b=sx(0);
  /* la bande morte, cote champ de bataille */
  const g=cx.createLinearGradient(b-560,0,b+180,0);
  g.addColorStop(0,"rgba(87,79,65,.62)");
  g.addColorStop(.72,"rgba(125,115,97,.44)");
  g.addColorStop(1,"rgba(138,168,99,0)");
  cx.fillStyle=g;cx.fillRect(b-620,PIED_S-14,820,H-PIED_S+34);
  /* la bande vivante, cote rizieres */
  const g2=cx.createLinearGradient(b-60,0,b+700,0);
  g2.addColorStop(0,"rgba(138,168,99,0)");
  g2.addColorStop(.34,"rgba(138,168,99,.46)");
  g2.addColorStop(1,"rgba(138,168,99,.70)");
  cx.fillStyle=g2;cx.fillRect(b-60,PIED_S-10,860,H-PIED_S+34);
  /* les sillons : ils se redressent a mesure qu'on avance */
  for(let i=0;i<26;i++){
    const x=b-560+i*54;
    const u=Math.max(0,Math.min(1,(x-b+400)/900));
    cx.globalAlpha=.20+ .16*(1-u);
    ligne([[x,PIED_S+6],[x+16-u*22,H+10]],1.4,.9,u<.5?AP_TERRE_S:AP_VERT_S);
    cx.globalAlpha=1}
  /* et les premieres pousses, a droite seulement */
  for(let i=0;i<70;i++){
    const x=b-40+i*13+((i*7)%9);
    const y=PIED_S+8+((i*23)%40);
    const u=Math.max(0,Math.min(1,(x-b)/620));
    if(Math.random()>u*.9+.08)continue;
    cx.globalAlpha=.55+u*.4;
    const h=4+u*9;
    for(let k=-1;k<=1;k++)
      ligne([[x+k*1.1,y],[x+k*1.5+Math.sin(tick*.05+i)*1.2,y-h]],.8,.2,
            (i%3)?AP_VERT_S:AP_VERT);
    cx.globalAlpha=1}
}
/* --- ce qui reste de la guerre, a gauche --- */
function reliquesGuerre(sx){
  [[-470,1],[-390,.8],[-300,1.1],[-210,.75]].forEach((q,i)=>{
    const x=sx(q[0]); if(x<-70||x>W+70)return;
    cx.globalAlpha=.42;
    /* des piques fichees, penchees, sans personne au bout */
    ligne([[x,PIED_S+4],[x+q[1]*14,PIED_S-52*q[1]]],2.2,.8,AP_TERRE_S);
    if(i%2)forme([[x+q[1]*14,PIED_S-52*q[1]],[x+q[1]*19,PIED_S-64*q[1]],
                  [x+q[1]*17,PIED_S-50*q[1]]],.7,AP_TERRE_S);
    cx.globalAlpha=.22;
    tache(x+3,PIED_S+6,12*q[1],1.6,AP_TERRE_S);
    cx.globalAlpha=1});
  /* un casque abandonne, dans lequel l'herbe a pousse */
  const cx0=sx(-150);
  if(cx0>-40&&cx0<W+40){
    cx.globalAlpha=.5;
    forme([[cx0-13,PIED_S+8],[cx0+13,PIED_S+8],[cx0+10,PIED_S-4],
           [cx0-10,PIED_S-4]],1,AP_TERRE_S);
    cx.globalAlpha=.8;
    for(let k=0;k<5;k++)
      ligne([[cx0-6+k*3,PIED_S-3],[cx0-7+k*3.6+Math.sin(tick*.05+k)*1.4,PIED_S-15-((k*5)%7)]],
            .9,.2,AP_VERT);
    cx.globalAlpha=1}
}
/* --- la grange : le bâtiment de la bascule --- */
/* Un grenier a riz sureleve, immense pour la route : c'est le premier
   endroit du jeu qui appartient a des vivants qui ne se battent pas. */
function grangeAppel(x,y,e){
  if(x<-260*e||x>W+260*e)return;
  const s=e;
  const sv=ENCRE;
  cx.globalAlpha=.16;cx.beginPath();
  cx.ellipse(x,y+5*s,104*s,12*s,0,0,6.283);cx.fillStyle=AP_TERRE_S;cx.fill();
  cx.globalAlpha=1;
  /* les pilotis, et les disques anti-rongeurs */
  for(let d=-2;d<=2;d++){
    const px=x+d*38*s;
    ligne([[px,y],[px-1*s,y-26*s]],4.4*s,.6,AP_BOIS_S);
    forme([[px-9*s,y-26*s],[px+9*s,y-26*s],[px+7*s,y-30*s],[px-7*s,y-30*s]],.7,AP_BOIS)}
  /* le plancher */
  forme([[x-92*s,y-30*s],[x+92*s,y-30*s],[x+86*s,y-38*s],[x-86*s,y-38*s]],.9,AP_BOIS);
  cx.globalAlpha=.42;
  for(let i=-5;i<=5;i++)ligne([[x+i*16*s,y-38*s],[x+i*17*s,y-30*s]],1.3,.4,AP_BOIS_S);
  cx.globalAlpha=1;
  /* le corps : bardage clair, poutres apparentes */
  forme([[x-74*s,y-38*s],[x+74*s,y-38*s],[x+74*s,y-96*s],[x-74*s,y-96*s]],.9,AP_MUR);
  cx.globalAlpha=.55;
  for(let i=-4;i<=4;i++)ligne([[x+i*17*s,y-94*s],[x+i*17*s,y-40*s]],1.8*s,.4,AP_BOIS);
  ligne([[x-74*s,y-68*s],[x+74*s,y-68*s]],1.8*s,.4,AP_BOIS);cx.globalAlpha=1;
  /* la grande porte ouverte, et le grain dedans */
  forme([[x-26*s,y-38*s],[x+26*s,y-38*s],[x+26*s,y-86*s],[x-26*s,y-86*s]],.7,"#3b3227");
  cx.globalAlpha=.55;
  forme([[x-20*s,y-38*s],[x+22*s,y-38*s],[x+14*s,y-56*s],[x-14*s,y-56*s]],1.2,AP_OR);
  cx.globalAlpha=1;
  /* les bottes de paille entassees a l'interieur */
  for(let k=0;k<3;k++){
    cx.globalAlpha=.7;
    tache(x-14*s+k*14*s,y-48*s-((k%2)*6*s),9*s,1.4,AP_CHAUME);cx.globalAlpha=1}
  /* le toit de chaume, tres large : il abrite, c'est son propos */
  ENCRE=AP_CHAUME;toiture(x,y-96*s,120*s,52*s,1.9,.20);
  cx.globalAlpha=.28;ENCRE=AP_CHAUME_S;toiture(x,y-96*s,120*s,16*s,1.9,.20);
  cx.globalAlpha=1;
  ENCRE=AP_CHAUME_S;faite(x,y-96*s,120*s,52*s);ENCRE=sv;
  /* les chevrons croises du faite, marque des greniers */
  [-1,1].forEach(d=>{
    ligne([[x+d*26*s,y-140*s],[x+d*8*s,y-158*s]],3.2*s,.5,AP_BOIS_S);
    ligne([[x+d*8*s,y-140*s],[x+d*26*s,y-158*s]],3.2*s,.5,AP_BOIS_S)});
  /* la banniere de recrutement */
  ligne([[x+108*s,y],[x+108*s,y-104*s]],3*s,.5,AP_BOIS_S);
  const fl=Math.sin(tick*.055)*3;
  forme([[x+108*s,y-102*s],[x+134*s+fl,y-99*s],[x+132*s+fl*.6,y-34*s],
         [x+108*s,y-38*s]],.8,AP_MUR);
  cx.globalAlpha=.85;
  for(let i=0;i<4;i++)
    tache(x+120*s+fl*.7,y-92*s+i*17*s,3.2*s,.5,i===0?ROUGE:AP_BOIS_S);
  cx.globalAlpha=1;
  /* la fumee : quelqu'un vit la */
  cx.globalAlpha=.42;
  for(let i=0;i<6;i++){const p=((tick*.4+i*24)%144)/144;
    tache(x-52*s+Math.sin(p*5+i)*10*s,y-150*s-p*54*s,(2.4+p*7)*s,1.2,"#ded8c4")}
  cx.globalAlpha=1
}
/* --- le panneau : c'est lui qu'on vient lire --- */
function panneauAppel(x,y,e){
  if(x<-160||x>W+160)return;
  const s=e;
  /* deux montants et une traverse */
  ligne([[x-42*s,y],[x-40*s,y-56*s]],4*s,.6,AP_BOIS_S);
  ligne([[x+42*s,y],[x+40*s,y-56*s]],4*s,.6,AP_BOIS_S);
  forme([[x-52*s,y-52*s],[x+52*s,y-52*s],[x+52*s,y-92*s],[x-52*s,y-92*s]],1,AP_MUR);
  cx.globalAlpha=.5;
  forme([[x-52*s,y-52*s],[x+52*s,y-52*s],[x+52*s,y-56*s],[x-52*s,y-56*s]],.6,AP_BOIS);
  cx.globalAlpha=1;
  /* le petit auvent, pour que l'encre ne coule pas */
  forme([[x-58*s,y-92*s],[x+58*s,y-92*s],[x+52*s,y-101*s],[x-52*s,y-101*s]],.9,AP_CHAUME_S);
  /* le texte */
  cx.save();cx.textAlign="center";cx.fillStyle="#3b3227";
  cx.font='600 '+(9*s).toFixed(1)+'px "Shippori Mincho",serif';
  cx.fillText("Vagabond, homme et soldat",x,y-80*s);
  cx.fillText("en tout genre, venez découvrir",x,y-70*s);
  cx.fillText("la culture du riz au village !",x,y-60*s);
  cx.restore();cx.textAlign="left";
  /* le sceau rouge, en bas a droite */
  cx.globalAlpha=.8;
  forme([[x+36*s,y-70*s],[x+47*s,y-70*s],[x+47*s,y-59*s],[x+36*s,y-59*s]],.6,ROUGE);
  cx.globalAlpha=1
}
/* --- le recruteur, assis sur une botte de paille --- */
function recruteur(x,y,e){
  if(x<-90||x>W+90)return;
  cx.globalAlpha=.9;
  tache(x+2,y-6*e,13*e,1.6,AP_CHAUME);
  cx.globalAlpha=1;
  ombre(x,y+2,20*e,.16);
  guerrier(x,y-9*e,"paysan","assis",tick*.5,-1,e*.92,.25)
}

function decorAppel(sx,complet,ouv){
  const b=sx(0), x0=sx(-620), x1=sx(760);
  cx.save();cx.beginPath();cx.rect(x0,0,x1-x0,H);cx.clip();
  solAppel(sx);
  reliquesGuerre(sx);
  /* la haie de bambous qui borne le champ, cote vivant */
  for(let i=0;i<14;i++){
    const x=sx(120+i*62);
    if(x<-30||x>W+30)continue;
    cx.globalAlpha=.30;
    bambouT(x,PIED_S-6,54+((i*13)%26),2.4,.30,i*.7);
    cx.globalAlpha=1}
  grangeAppel(sx(320),PIED_S-4,.92);
  panneauAppel(sx(90),PIED_S+4,1);
  recruteur(sx(196),PIED_S+2,1);
  /* des gerbes de riz posees a secher, le long du chemin */
  [430,520,600,690].forEach((o,i)=>{
    const x=sx(o); if(x<-40||x>W+40)return;
    cx.globalAlpha=.85;
    for(let k=0;k<3;k++)
      ligne([[x+k*4-4,PIED_S+4],[x+(k-1)*9,PIED_S-26-((i*5)%8)]],3.4,.7,AP_CHAUME);
    ligne([[x-6,PIED_S-14],[x+8,PIED_S-16]],1.6,.5,AP_BOIS_S);
    cx.globalAlpha=1});
  cx.restore();cx.globalAlpha=1;
  borne(sx(-190),PIED_S+8,44,"appel")
}

