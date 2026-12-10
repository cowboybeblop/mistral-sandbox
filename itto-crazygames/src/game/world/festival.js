/* ---------- 祭 · la nuit du festival ---------- */
const FE_N1="#141b31", FE_N2="#262c4a", FE_N3="#39405f";
const FE_OR="#e8a24a", FE_LU="#f7c877", FE_RG="#c0563f";
const FE_TOI="#0d1120";

/* 祭 · l'humeur de la fete.
    0 : la fete telle que le combat la trouve. C'est l'etat du jeu, et rien
        de ce qui suit ne le touche tant que personne n'y a mis la main.
    1 : la fete vivante, celle d'avant la chute. Le ciel se rechauffe, les
        lanternes debordent, les braises montent par dizaines.
   -1 : la meme fete une fois que ce ne sont plus des hommes qui dansent.
        Les memes lanternes, virees au rouge, et une nuit plus dure.
   Un seul chiffre, parce que le basculement doit etre UN geste. Si la
   lumiere, les lanternes et les braises se reglaient chacune de leur cote,
   on n'aurait pas une bascule mais trois fondus qui se marchent dessus —
   et c'est exactement ce qui manquait : la fete d'avant et la fete d'apres
   etaient la MEME peinture, avec d'autres figures devant. */
let FE_JOIE=0;
/* melange de deux couleurs hexadecimales */
function feMel(a,b,u){
  const A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16);
  const r=Math.round(((A>>16)&255)+((((B>>16)&255)-((A>>16)&255))*u));
  const v=Math.round(((A>>8)&255)+((((B>>8)&255)-((A>>8)&255))*u));
  const z=Math.round((A&255)+(((B&255)-(A&255))*u));
  return "rgb("+r+","+v+","+z+")"
}

/* --- 提灯 · une lanterne de papier --- */
function feLanterne(x,y,s,ph,rouge){
  const b=Math.sin(tick*.045+ph)*.06;
  const w=5.4*s, h=8.6*s;
  /* La lueur, d'abord : c'est elle qu'on voit de loin, pas la lanterne.
     C'est aussi elle qui porte l'humeur — une lanterne de fete deborde,
     une lanterne de veille se contente d'etre allumee. */
  const j=FE_JOIE, ch=Math.max(0,j), fr=Math.max(0,-j);
  const lu=feMel(FE_LU, fr?"#d4744f":"#fff0cf", fr?fr:ch*.45);
  const gl=(1+ch*1.9)*(1-fr*.52), gr=1+ch*.55-fr*.22;
  cx.globalAlpha=.13*gl;tache(x,y+h*.5,w*3.4*gr,2.4,lu);
  cx.globalAlpha=.20*gl;tache(x,y+h*.5,w*1.9*gr,1.8,lu);cx.globalAlpha=1;
  cx.save();cx.translate(x,y);cx.rotate(b);
  ligne([[0,-h*.2],[0,-h*.7]],1*s,.5,FE_TOI);          /* le fil */
  /* le corps : un fuseau, plus large au milieu */
  const P=[];
  for(let i=0;i<=8;i++){const u=i/8;
    P.push([Math.sin(u*Math.PI)*w, -h*.2+u*h*1.15])}
  for(let i=8;i>=0;i--){const u=i/8;
    P.push([-Math.sin(u*Math.PI)*w, -h*.2+u*h*1.15])}
  /* le papier lui-meme : dore quand ce sont des hommes qui l'ont accroche,
     rouge sourd quand ce ne le sont plus */
  forme(P,.6,feMel(rouge?FE_RG:FE_OR, "#8f3a30", Math.max(0,-FE_JOIE)*.75));
  /* les cotes de bambou */
  cx.globalAlpha=.26;
  for(let k=1;k<5;k++){const u=k/5, yy=-h*.2+u*h*1.15, ww=Math.sin(u*Math.PI)*w;
    ligne([[-ww,yy],[ww,yy]],.7*s,.3,FE_TOI)}
  cx.globalAlpha=1;
  /* les deux cercles de bois, en haut et en bas */
  forme([[-w*.42,-h*.24],[w*.42,-h*.24],[w*.42,-h*.06],[-w*.42,-h*.06]],.5,FE_TOI);
  forme([[-w*.36,h*.9],[w*.36,h*.9],[w*.36,h*1.02],[-w*.36,h*1.02]],.5,FE_TOI);
  /* le caractere peint, un seul trait suffit a l'echelle */
  cx.globalAlpha=.5;
  ligne([[-w*.3,h*.28],[w*.3,h*.28]],1.1*s,.4,FE_TOI);
  ligne([[0,h*.14],[0,h*.5]],1.1*s,.4,FE_TOI);
  cx.globalAlpha=1;
  cx.restore()
}
/* --- une guirlande : la corde pend, les lanternes suivent --- */
function feGuirlande(x0,y0,x1,y1,n,s,ph){
  const fl=(x1-x0)*.14;                                /* la fleche de la corde */
  const P=[];
  for(let i=0;i<=12;i++){const u=i/12;
    P.push([x0+(x1-x0)*u, y0+(y1-y0)*u+Math.sin(u*Math.PI)*fl])}
  cx.globalAlpha=.5;ligne(P,1.2*s,.4,FE_TOI);cx.globalAlpha=1;
  for(let k=0;k<n;k++){
    const u=(k+.5)/n;
    const x=x0+(x1-x0)*u, y=y0+(y1-y0)*u+Math.sin(u*Math.PI)*fl;
    feLanterne(x,y+3*s,s,ph+k*1.3,(k%4)===1)}
}
/* --- 屋台 · une echoppe de fete, l'auvent et la lumiere qui en sort --- */
function feYatai(x,y,s,ph){
  const w=30*s, h=20*s;
  cx.globalAlpha=.16;tache(x,y-h*.4,w*2.2,2.6,FE_LU);cx.globalAlpha=1;
  /* le comptoir et les montants */
  forme([[x-w,y],[x+w,y],[x+w,y-h*.55],[x-w,y-h*.55]],1.0,FE_TOI);
  ligne([[x-w*.9,y],[x-w*.9,y-h*1.5]],1.6*s,.5,FE_TOI);
  ligne([[x+w*.9,y],[x+w*.9,y-h*1.5]],1.6*s,.5,FE_TOI);
  /* l'auvent raye, en pente */
  forme([[x-w*1.15,y-h*1.5],[x+w*1.15,y-h*1.5],
         [x+w*1.0,y-h*1.9],[x-w*1.0,y-h*1.9]],1.1,FE_TOI);
  cx.globalAlpha=.55;
  for(let k=-2;k<=2;k++)
    forme([[x+k*w*.42,y-h*1.5],[x+k*w*.42+w*.2,y-h*1.5],
           [x+k*w*.42+w*.18,y-h*1.9],[x+k*w*.42-w*.02,y-h*1.9]],.6,FE_RG);
  cx.globalAlpha=1;
  /* le noren qui pend, fendu au milieu */
  cx.globalAlpha=.8;
  forme([[x-w*.8,y-h*1.46],[x-w*.1,y-h*1.46],[x-w*.1,y-h*.95],[x-w*.8,y-h*.95]],.8,FE_RG);
  forme([[x+w*.1,y-h*1.46],[x+w*.8,y-h*1.46],[x+w*.8,y-h*.95],[x+w*.1,y-h*.95]],.8,FE_RG);
  cx.globalAlpha=1;
  feLanterne(x-w*.9,y-h*1.42,s*.8,ph);
  feLanterne(x+w*.9,y-h*1.42,s*.8,ph+2.1)
}
/* --- 櫓 · la tour du tambour, au centre de la fete --- */
/* Elle est le seul aplat vraiment massif de la region : tout le reste est
   de la lumiere et des silhouettes. C'est elle qui donne l'echelle. */
function feYagura(x,y,s,ph){
  const w=26*s, h=64*s;
  /* les quatre pieds, en biais */
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q,i){
    ligne([[x+q[0]*w*(i<2?.9:.6),y],[x+q[0]*w*.42,y-h*.62]],2.2*s,.5,FE_TOI)});
  /* les traverses */
  for(let k=1;k<=3;k++){const yy=y-h*.62*k/3.4, ww=w*(.9-k*.14);
    cx.globalAlpha=.85;ligne([[x-ww,yy],[x+ww,yy]],1.5*s,.4,FE_TOI);cx.globalAlpha=1}
  /* la plateforme et son garde-corps */
  forme([[x-w*.62,y-h*.62],[x+w*.62,y-h*.62],[x+w*.56,y-h*.70],[x-w*.56,y-h*.70]],1.0,FE_TOI);
  for(let k=-2;k<=2;k++)ligne([[x+k*w*.26,y-h*.70],[x+k*w*.26,y-h*.86]],1.2*s,.4,FE_TOI);
  ligne([[x-w*.56,y-h*.86],[x+w*.56,y-h*.86]],1.4*s,.4,FE_TOI);
  /* le toit a quatre pentes */
  forme([[x-w*.86,y-h*.88],[x+w*.86,y-h*.88],[x,y-h*1.12]],1.2,FE_TOI);
  /* le tambour, et celui qui frappe dessus */
  cx.globalAlpha=.9;
  forme([[x-w*.3,y-h*.70],[x+w*.3,y-h*.70],[x+w*.26,y-h*.86],[x-w*.26,y-h*.86]],.8,FE_RG);
  cx.globalAlpha=1;
  const bat=Math.sin(tick*.14+ph);
  ligne([[x+w*.34,y-h*.72],[x+w*.52,y-h*.80-bat*4*s]],1.4*s,.5,ENCRE);
  forme([[x+w*.2,y-h*.70],[x+w*.42,y-h*.70],[x+w*.36,y-h*.94],[x+w*.24,y-h*.94]],.9,ENCRE);
  /* les guirlandes qui partent du toit vers les cotes */
  feGuirlande(x-w*3.4,y-h*.55,x,y-h*1.08,4,s*.7,ph);
  feGuirlande(x,y-h*1.08,x+w*3.4,y-h*.55,4,s*.7,ph+3.1)
}
/* --- 面 · les masques : c'est tout le personnage --- */
function feMasque(x,y,s,type){
  /* renard : deux oreilles pointues ; hyottoko : rond, bouche en o */
  if(type===0){
    forme([[x-3.4*s,y-2*s],[x+3.4*s,y-2*s],[x+2.6*s,y+4.4*s],[x-2.6*s,y+4.4*s]],.7,ENCRE);
    forme([[x-3.4*s,y-2*s],[x-4.2*s,y-4.8*s],[x-1.2*s,y-3.2*s]],.6,ENCRE);
    forme([[x+3.4*s,y-2*s],[x+4.2*s,y-4.8*s],[x+1.2*s,y-3.2*s]],.6,ENCRE);
    /* le museau : c'est lui qui dit renard, pas les oreilles */
    forme([[x-1.4*s,y+2.4*s],[x+1.4*s,y+2.4*s],[x+.8*s,y+6*s],[x-.8*s,y+6*s]],.6,ENCRE);
    cx.globalAlpha=.85;
    forme([[x-2.2*s,y-.4*s],[x-.6*s,y-.4*s],[x-1*s,y+1*s],[x-2*s,y+1*s]],.4,FE_RG);
    forme([[x+.6*s,y-.4*s],[x+2.2*s,y-.4*s],[x+2*s,y+1*s],[x+1*s,y+1*s]],.4,FE_RG);
    cx.globalAlpha=1;return}
  forme([[x-3.2*s,y-2.6*s],[x+3.2*s,y-2.6*s],[x+3*s,y+3.8*s],[x-3*s,y+3.8*s]],.8,ENCRE);
  cx.globalAlpha=.8;
  tache(x,y+1.6*s,1.3*s,.5,FE_TOI);
  tache(x-1.7*s,y-.6*s,.8*s,.4,FE_TOI);
  tache(x+1.7*s,y-.6*s,.8*s,.4,FE_TOI);
  cx.globalAlpha=1
}
/* --- 踊り · un danseur : bras leves, il tourne et ne s'arrete pas --- */
function feDanseur(x,y,s,ph){
  const b=Math.sin(tick*.07+ph), b2=Math.cos(tick*.07+ph);
  const e=s;
  cx.save();cx.translate(x,y);cx.rotate(b*.08);
  /* le yukata : un cone simple, c'est la masse qui danse */
  forme([[-5*e,-26*e],[5*e,-26*e],[8*e,0],[-8*e,0]],1.1,ENCRE);
  cx.globalAlpha=.32;
  ligne([[-6*e,-9*e],[6*e,-9*e]],2.2*e,.5,FE_TOI);      /* l'obi */
  cx.globalAlpha=1;
  /* les bras, leves en alternance */
  ligne([[-4*e,-24*e],[-9*e-b*3*e,-32*e-b*4*e],[-7*e-b*5*e,-38*e-b*3*e]],2*e,.7,ENCRE);
  ligne([[4*e,-24*e],[9*e+b2*3*e,-31*e+b2*4*e],[7*e+b2*5*e,-37*e+b2*3*e]],2*e,.7,ENCRE);
  /* la tete et le masque */
  forme([[-3*e,-32*e],[3*e,-32*e],[3*e,-26*e],[-3*e,-26*e]],.8,ENCRE);
  feMasque(0,-33*e,e*.9,(Math.round(ph*7)%2));
  cx.restore()
}
/* --- ce qui monte de la fete : braises de four et lucioles --- */
function feEtincelles(n,vit,al,sem){
  /* Il en monte beaucoup d'une fete pleine, et presque plus d'une fete ou
     il ne reste que des masques. */
  const j=FE_JOIE;
  n=Math.round(n*(1+Math.max(0,j)*1.35)*(1-Math.max(0,-j)*.62));
  al*=(1+Math.max(0,j)*.55)*(1-Math.max(0,-j)*.45);
  for(let i=0;i<n;i++){
    const p=((tick*vit+i*97+sem*31)%520)/520;
    const x=(i*83+sem*41)%720-20+Math.sin(p*8+i)*12;
    const y=H-p*(H+40);
    cx.globalAlpha=al*(1-p)*(.5+.5*Math.sin(tick*.2+i));
    tache(x,y,1+((i*3)%3)*.5,1.2,(i%3)?FE_LU:FE_OR)}
  cx.globalAlpha=1
}
/* --- les toits du bourg, tres loin, qui ferment l'horizon --- */
function feToits(y,ech,al){
  cx.globalAlpha=al;
  for(let i=0;i<11;i++){
    const x=-40+i*72, h=(12+((i*7)%5)*5)*ech, w=(26+((i*5)%4)*7)*ech;
    forme([[x-w,y],[x+w,y],[x+w,y-h*.5],[x-w,y-h*.5]],.9,FE_TOI);
    forme([[x-w*1.2,y-h*.5],[x+w*1.2,y-h*.5],[x+w*.7,y-h],[x-w*.7,y-h]],1.0,FE_TOI);
    if(i%2===0)feLanterne(x+w*.8,y-h*.62,ech*.6,i*1.7)}
  cx.globalAlpha=1
}


const MONDES=[
{id:"route",nom:"The road",kan:"道",
 ciel(){planFixe(()=>{tache(556,86,44,2.2,"rgba(168,65,58,.80)");
   cx.globalAlpha=.16;tache(556,86,58,3.4,"#a8413a");cx.globalAlpha=1})},
 fond(){bande(.06,680,()=>crete(CRETE1,.085,SOL));
        bande(.15,680,()=>crete(CRETE2,.15,SOL))},
 proche(){bande(.34,680,()=>{crete(CRETE3,.26,SOL);
   BOSQUET.forEach(x=>{cx.globalAlpha=.34;
     ligne([[x,SOL-2],[x+1,SOL-16],[x-1,SOL-27]],2.6,.7);
     tache(x-7,SOL-33,9,1.4);tache(x+7,SOL-36,10,1.4);tache(x,SOL-44,8,1.4);
     cx.globalAlpha=1})})},
 sol(){bande(1,340,()=>{for(let i=0;i<7;i++){const y=SOL+16+i*13;
   ligne([[10+i*18,y],[130+i*26,y-1],[250+i*12,y]],1+i*.14,.5,
         "rgba(25,23,19,"+(.09+i*.02)+")")}})},
 avant(){bande(1.55,680,()=>HERBES_AV.forEach(([x,y,h])=>touffe(x%680,y,h,.88,2.4)))},
 types:[["Bandit","bandit"],["Fallen rōnin","ronin"],["Ambush archer","archer"]],
 boss:[["Oni 鬼","oni"],["Armored general 武者","musha"]]},

{id:"oni",nom:"The land of the oni",kan:"鬼界",inverse:1,
 ciel(){planFixe(()=>{
   cx.globalAlpha=.20;tache(470,104,86,5,"#a8413a");cx.globalAlpha=1;
   tache(470,104,62,3.2,"rgba(168,65,58,.86)");
   cx.globalAlpha=.5;
   for(let i=0;i<9;i++){const p=((tick*.5+i*70)%420)/420;
     braise(60+i*74+Math.sin(p*7+i)*14,300-p*250,1+((i*3)%3)*.7)}
   cx.globalAlpha=1})},
 fond(){bande(.06,680,()=>dents(CRETE_O1,.11,SOL));
        bande(.16,680,()=>dents(CRETE_O2,.19,SOL))},
 proche(){bande(.34,680,()=>{
   dents([[0,192],[80,166],[160,194],[250,160],[340,190],[430,164],[520,192],
          [610,170],[680,192]],.30,SOL);
   [60,190,320,470,610].forEach((x,i)=>{cx.globalAlpha=.42;
     i%2?arbreMort(x,SOL-1,1):rocher(x,SOL-1,1.1);cx.globalAlpha=1})});
   /* des ames en veille, a des profondeurs differentes */
   bande(.52,680,()=>{
     [[80,150,.9],[300,124,.7],[500,158,1.0],[640,132,.75]]
       .forEach(([x,y,sc],i)=>fantome(x,y+Math.sin(tick*.07+i*1.7)*7,sc,tick+i*40))});
   bande(.8,680,()=>{
     [[190,206,1.25],[430,214,1.1]]
       .forEach(([x,y,sc],i)=>fantome(x,y+Math.sin(tick*.05+i*2.3)*5,sc,tick+i*90))})},
 sol(){bande(1,340,()=>{
   for(let i=0;i<6;i++)faille(14+i*54,SOL+22+i*16,40+i*12);
   cx.globalAlpha=.5;
   for(let i=0;i<5;i++)pieuOs(40+i*66,SOL+30+i*14,16+i*4);
   cx.globalAlpha=1})},
 avant(){bande(1.55,680,()=>{
   [30,180,330,470,610].forEach((x,i)=>{cx.globalAlpha=.9;
     rocher(x,H+16,1.7+((i*3)%3)*.3);cx.globalAlpha=1})})},
 types:[["Ko-oni 小鬼","kooni"],["Gaki 餓鬼","gaki"],["Onibi 鬼火","onibi"]],
 boss:[["Ushi-oni 牛鬼","ushioni"],["Ō-oni 大鬼","oni"]]},

{id:"guerre",nom:"The battlefield",kan:"合戦",
 ciel(){planFixe(()=>{
   cx.globalAlpha=.26;tache(520,92,50,3,"#8a7d5e");cx.globalAlpha=1;
   corbeaux()})},
 fond(){bande(.06,680,()=>crete(CRETE_G1,.08,SOL));
        bande(.15,680,()=>{crete(CRETE_G2,.14,SOL);
          [90,250,430,600].forEach((x,i)=>{cx.globalAlpha=.30;
            nobori(x,SOL-4,34+i*5,0);cx.globalAlpha=1})})},
 proche(){bande(.34,680,()=>{
   crete([[0,190],[140,178],[280,188],[420,176],[560,186],[680,190]],.24,SOL);
   [70,240,410,580].forEach((x,i)=>{cx.globalAlpha=.42;
     sabrePlante(x,SOL-1,.9,.18-(i%2)*.34);cx.globalAlpha=1})})},
 sol(){
   bande(1,680,()=>{
     mareSang(120,SOL+42,74,17);mareSang(400,SOL+70,96,21);
     mareSang(600,SOL+34,58,13);mareSang(280,SOL+104,82,18)});
   bande(1,680,()=>{
     mortAuSol(90,SOL+40,.92,1);mortAuSol(330,SOL+72,1.0,-1);
     mortAuSol(520,SOL+50,.86,1);mortAuSol(620,SOL+100,1.05,-1);
     [180,300,470,640].forEach((x,i)=>sabrePlante(x,SOL+30+i*18,.72,.26-(i%2)*.5));
     cx.globalAlpha=.6;
     [60,230,400,560].forEach((x,i)=>ligne([[x,SOL+58+i*12],[x+26,SOL+50+i*12]],1.8,1.3));
     cx.globalAlpha=1})},
 avant(){bande(1.55,680,()=>{
   mortAuSol(150,H+6,1.5,1);mortAuSol(520,H+14,1.6,-1);
   cx.globalAlpha=.9;
   [60,300,430,640].forEach((x,i)=>ligne([[x,H+10],[x+40,H-14-i*6]],3,1.6));
   cx.globalAlpha=1})},
 types:[["Ashigaru 足軽","ashigaru"],["Nagamaki bearer 長巻","nagamaki"],
        ["Siege archer","archer"]],
 boss:[["Horo-musha 母衣","horomusha"],["Taishō 大将","musha"]]},

{id:"riz",nom:"The rice fields",kan:"田",
 ciel(){planFixe(()=>{
   /* un ciel lave, presque blanc : c'est le vert d'en bas qui doit porter */
   const g=cx.createLinearGradient(0,0,0,SOL+6);
   g.addColorStop(0,"rgba(203,214,206,.62)");g.addColorStop(1,"rgba(223,228,216,.30)");
   cx.fillStyle=g;cx.fillRect(-40,0,760,SOL+6);
   cx.globalAlpha=.22;tache(190,74,38,2.6,"#c9cfbe");cx.globalAlpha=1;
   corbeaux()})},
 fond(){bande(.06,680,()=>crete(CRETE1,.075,SOL));
        bande(.15,680,()=>{crete(CRETE2,.13,SOL);
          /* le hameau perche au-dessus des terrasses */
          [120,330,540].forEach((x,i)=>{cx.globalAlpha=.34;
            forme([[x-11,SOL-4],[x+11,SOL-4],[x+8,SOL-13],[x-8,SOL-13]],.6);
            forme([[x-14,SOL-13],[x+14,SOL-13],[x,SOL-23]],.8);cx.globalAlpha=1})})},
 proche(){
   bande(.30,680,()=>{
     /* la diguette du fond, ou passe la patrouille — elle part sous la
        ligne d horizon pour qu il ne reste pas un fil de papier au-dessus */
     cx.globalAlpha=.9;
     forme([[-70,SOL-3],[750,SOL-3],[750,SOL+9],[-70,SOL+9]],.5,RIZ_EAU_S);
     cx.globalAlpha=1;
     forme([[-70,SOL],[750,SOL],[750,SOL+8],[-70,SOL+8]],.6,RIZ_CH);
     herbeBord(-70,SOL+2,750,SOL+2,2,.55,0);
     patrouille(SOL+4,.30,.52);
     cx.globalAlpha=.30;
     for(let i=0;i<9;i++){const x=-20+i*84;
       ligne([[x,SOL+1],[x+2,SOL-15]],1.8,.6);tache(x-5,SOL-20,6,1.2);
       tache(x+6,SOL-23,7,1.2)}
     cx.globalAlpha=1});
   /* le champ lointain : un seul bloc, opaque jusqu'en bas du cadre */
   bande(.38,680,()=>{
     blocRiz(SOL+5,5,8,.62,0,0);
     heron(150,SOL+30,.5,0);heron(492,SOL+33,.46,2.2)})},
 sol(){
   /* le champ proche : il recouvre le lointain a partir de son bord haut */
   bande(.82,680,()=>{
     blocRiz(SOL+40,4,4,.94,2.6,1);
     repiqueur(300,SOL+74,.85,0);repiqueur(560,SOL+79,.85,2);
     heron(70,SOL+108,.8,1.1)});
   bande(1,680,()=>libellulesRiz(.9))},
 avant(){bande(1.5,680,()=>{
   /* la levee sur laquelle on marche : un chemin, comme les autres */
   cheminRiz(H-30,17,.97,0,2);
   cx.globalAlpha=.96;
   const g=cx.createLinearGradient(0,H-9,0,H+24);
   g.addColorStop(0,"rgba(150,174,166,.96)");g.addColorStop(1,"rgba(126,152,144,.96)");
   cx.fillStyle=g;cx.fillRect(-70,H-9,820,40);
   for(let r=0;r<3;r++){const y=H-2+r*10;
     for(let x=-60;x<750;x+=8)plantRiz(x+((r%2)*4),y,16+((x*3)%6),
       ((x/8|0)%3)?RIZ_V3:RIZ_V4,Math.sin(tick*.05+r)*.9)}
   cx.globalAlpha=1})},
 types:[["Peasant 百姓","paysan"],["Nobushi 野伏","nobushi"],
        ["Levee archer","archer"]],
 boss:[["The man in the mino 蓑","minoOtoko"],["The village headman 庄屋","musha"]]},

{id:"col",nom:"The pass",kan:"吹雪",
 ciel(){planFixe(()=>{
   /* pas de soleil : une lueur sourde, et le ciel qui pese */
   const g=cx.createLinearGradient(0,0,0,SOL+10);
   g.addColorStop(0,"rgba(201,211,220,.92)");
   g.addColorStop(.6,"rgba(222,230,236,.80)");
   g.addColorStop(1,"rgba(238,242,245,.66)");
   cx.fillStyle=g;cx.fillRect(-40,0,760,SOL+10);
   cx.globalAlpha=.30;tache(430,70,44,4,"#e8eef2");cx.globalAlpha=1;
   flocons(26,.28,1.5,.34,0)})},
 fond(){
   /* les cretes s effacent vers le blanc, non vers le papier */
   bande(.05,680,()=>{cx.globalAlpha=.55;
     crete(CRETE1,.07,SOL);cx.globalAlpha=1});
   bande(.13,680,()=>{cx.globalAlpha=.72;
     crete(CRETE2,.12,SOL);cx.globalAlpha=1;
     cx.globalAlpha=.34;
     for(let i=0;i<7;i++)pinNeige(-30+i*112,SOL-2,.34,.5);
     cx.globalAlpha=1})},
 proche(){
   bande(.30,680,()=>{
     cx.globalAlpha=.9;
     forme([[-70,SOL-4],[750,SOL-4],[750,SOL+34],[-70,SOL+34]],1.2,NG_CRETE[2]);
     cx.globalAlpha=1;
     [40,210,395,560].forEach((x,i)=>pinNeige(x,SOL+8,.52,.62));
     toriiEnfoui(300,SOL+13,.62,.66)});
   bande(.52,680,()=>{
     congere(SOL+26,7,.82,0,150);
     [120,470].forEach((x,i)=>pinNeige(x,SOL+28,.78,.82))});
   bande(.74,680,()=>{
     congere(SOL+58,10,.9,1.4,190);
     jizo(180,SOL+58,.72,.9);jizo(540,SOL+56,.66,.88);
     trainees(16,.5,26)})},
 sol(){
   bande(1,680,()=>{
     congere(SOL+92,14,.96,2.7,230);
     cordeCol(SOL+96,.72);
     jizo(410,SOL+94,1,.95)});
   bande(1,680,()=>{flocons(30,.62,2.3,.6,1);trainees(20,.7,40)})},
 avant(){
   bande(1.45,680,()=>{congere(H-14,20,1,4.1,270)});
   bande(1,680,()=>{flocons(22,1.05,3.6,.72,2);trainees(14,.85,64);voileRafale()})},
 types:[["Yuki-bō 雪坊","yukiBo"],["Hyō-chū 氷蟲","hyoChu"],
        ["Yuki-ōkami 雪狼","yukiOkami"]],
 boss:[["Hyō-oni 氷鬼","hyoOni"],["Yuki-onna 雪女","oni"]]},

{id:"fete",nom:"The festival night",kan:"祭",inverse:1,
 ciel(){planFixe(()=>{
   /* la nuit bleue : c'est elle qui fait tout, le noir du papier inverse
      serait trop dur et mangerait la lumiere des lanternes */
   /* Une vraie fete eclaire sa propre nuit : le bas du ciel vire au chaud
      au-dessus du bourg, et c'est ce qu'on lit en premier, avant meme les
      lanternes. La fete des monstres, elle, rend le ciel au noir. */
   const j=FE_JOIE, ch=Math.max(0,j), fr=Math.max(0,-j);
   const g=cx.createLinearGradient(0,0,0,SOL+40);
   g.addColorStop(0, feMel(FE_N1, fr?"#0a0e1c":"#2c2657", fr?fr:ch));
   g.addColorStop(.62,feMel(FE_N2, fr?"#171b2e":"#55395f", fr?fr:ch));
   g.addColorStop(1, feMel(FE_N3, fr?"#282d43":"#9a5a42", fr?fr:ch));
   cx.fillStyle=g;cx.fillRect(-40,-20,760,SOL+70);
   /* la lune, basse et pale — la fete la mange un peu */
   cx.globalAlpha=.16*(1-ch*.5);tache(120,58,44,3,"#cdd6ee");cx.globalAlpha=1-ch*.35;
   tache(120,58,26,2.2,"#e6ecff");cx.globalAlpha=1;
   cx.globalAlpha=.10*(1-ch*.6);
   for(let i=0;i<40;i++){const x=(i*167)%700, y=(i*53)%120;
     tache(x,y,.9,1,"#e6ecff")}
   cx.globalAlpha=1;
   feEtincelles(16,.55,.5,0)})},
 fond(){
   bande(.05,680,()=>{cx.globalAlpha=.5;crete(CRETE2,.10,SOL);cx.globalAlpha=1});
   bande(.12,680,()=>feToits(SOL+4,.9,.85));
   bande(.20,680,()=>{
     feGuirlande(-60,44,300,30,5,.8,0);
     feGuirlande(300,30,760,52,6,.8,2.4)})},
 proche(){
   bande(.34,680,()=>{feYagura(340,SOL+34,1.45,0)});
   bande(.52,680,()=>{
     feYatai(90,SOL+40,.8,1.1);feYatai(560,SOL+44,.85,3.2)});
   bande(.72,680,()=>{
     /* la ronde : ils tournent autour de la tour et ne te voient pas */
     [70,215,455,610].forEach((x,i)=>
       feDanseur(x,SOL+58,1.05,i*1.9))})},
 sol(){
   bande(1,680,()=>{
     feGuirlande(-60,SOL+46,340,SOL+26,3,1.0,1.4);
     feGuirlande(340,SOL+26,760,SOL+50,3,1.0,4.2)});
   bande(1,340,()=>{cx.globalAlpha=.20;
     for(let i=0;i<6;i++){const y=SOL+70+i*14;
       ligne([[10+i*20,y],[160+i*30,y-2],[300+i*14,y]],1+i*.16,.5,FE_LU)}
     cx.globalAlpha=1})},
 avant(){
   bande(1.5,680,()=>{
     [110,520].forEach((x,i)=>feDanseur(x,H+34,1.75,i*2.7))});
   bande(1,680,()=>feEtincelles(22,.9,.75,2))},
 types:[["Chōchin-obake 提灯","chochin"],["Master pyrotechnist 火工","kakou"],
        ["Festival oni 祭鬼","matsuoni"]],
 boss:[["The demon of faces 面鬼","menki"],["The festival master 祭主","saishu"]]}
];
function monde(){return MONDES[S.monde||0]}
const TR={actif:0,de:0,vers:0,d0:0,len:1100};
TR.bord=function(){
  const p=Math.max(0,Math.min(1,(ROUTE.d-TR.d0)/TR.len));
  return W*(1-p*p*(3-2*p))            /* la frontiere ralentit en arrivant */
};
function regionCible(){return enExtra()?extraTuile(S.voie):zoneDe(S.voie)%MONDES.length}
function majRegion(){
  if(TR.actif){
    if(ROUTE.d-TR.d0>=TR.len){S.monde=TR.vers;TR.actif=0;
      0;
      /* La region 3 est la seule dont l'histoire ne se raconte pas au
         seuil : la famine se decouvre a la ferme, quand quelqu'un est la
         pour la raconter. Voir entrerHalte(). */
      if(!S.zones[S.monde]&&(S.monde===1||S.monde===3||S.monde===4||S.monde===5
                             ||ZTITRE[S.monde])){
        S.zones[S.monde]=1;lancerZone(S.monde,TR.de)}}
    return
  }
  if(!S.auto)return;
  const c=regionCible();
  if(c!==(S.monde||0)&&!ROUTE.arret){
    TR.actif=1;TR.de=S.monde||0;TR.vers=c;TR.d0=ROUTE.d;
    note("Another land looms.")
  }
}
function banniereRegion(){
  const p=Math.max(0,Math.min(1,(ROUTE.d-TR.d0)/TR.len));
  const a=Math.sin(p*Math.PI);
  const M=MONDES[TR.vers], X=enExtra();
  cx.globalAlpha=a*.9;cx.textAlign="center";cx.fillStyle=ENCRE_J;
  cx.font='600 30px "Shippori Mincho",serif';cx.fillText(X?"無限":M.kan,W/2,54);
  cx.font='13px "Shippori Mincho",serif';cx.globalAlpha=a*.7;
  cx.fillText(X?"The endless road · "+M.nom:M.nom,W/2,76);
  cx.globalAlpha=a*.5;ligne([[W/2-58,86],[W/2+58,86]],1,.6,ENCRE_J);
  cx.globalAlpha=1
}
function allerMonde(i){
  TR.actif=0;S.monde=i;E=null;ROUTE.d=0;ROUTE.boost=0;ROUTE.arret=false;
  0;
  maj()
}

