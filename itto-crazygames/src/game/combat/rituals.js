/* ═══════ 術 · LES ARTS DU SANCTUAIRE ═══════
   Des alliés qui frappent chaque seconde, le jeu en a. Ici, ce sont des
   événements : toutes les N secondes, quelque chose descend du ciel.
   Cinq arts, cinq cadences, cinq tableaux peints à l'encre.

   Chaque art vaut « k × rang » de ta puissance (dégâts auto par seconde +
   trois frappes à la main) sur toute sa cadence : un art de rang 1 qui
   revient toutes les 15 s ajoute donc la même chose, en moyenne, qu'une
   fraction de tout ce que tu possèdes déjà — il vieillit bien.
   Ils se transmettent d'une génération à l'autre (contrairement au camp).
   Ce module est injecté par tools/build.py : il n'est pas dans le source. */

const ARTS=[
 {id:"fleches",kan:"矢",nom:"Pluie de flèches", T:8, k:.14,base:2600,   g:1.34,dur:36,
  txt:"Une rangée d'archers tire depuis la crête : la volée retombe sur l'ennemi."},
 {id:"dragon", kan:"龍",nom:"Souffle du dragon",T:15,k:.30,base:24000,  g:1.38,dur:46,
  txt:"Un dragon d'encre descend du ciel et souffle sa flamme sur l'ennemi."},
 {id:"foudre", kan:"雷",nom:"Foudre de Raijin", T:12,k:.24,base:110000, g:1.40,dur:34,
  txt:"Raijin bat ses tambours : trois éclairs, tombés l'un après l'autre."},
 {id:"tengu",  kan:"風",nom:"Lames du tengu",   T:10,k:.20,base:420000, g:1.42,dur:30,
  txt:"Un tengu plonge du ciel et tranche l'air : cinq lames de vent."},
 {id:"lune",   kan:"月",nom:"Lune écarlate",    T:30,k:.70,base:1800000,g:1.50,dur:60,
  txt:"La lune se lève rouge : les âmes des vaincus reviennent mordre."}
];
const RIT={cd:{},fx:[],son:0};
function puissance(){return dps()+degClic()*3}
function artTotal(a){return puissance()*a.T*a.k*lvl(a.id)}
ARTS.forEach(a=>AMEL.push({id:a.id,col:3,kan:a.kan,nom:a.nom,base:a.base,g:a.g,art:1,
  eff:n=>"toutes les "+a.T+" s · +"+Math.round(Math.max(1,n)*a.k*100)+" % de ta puissance"}));
ARTS.forEach(a=>{if(typeof S.niv[a.id]!=="number")S.niv[a.id]=0});   /* l'init de S.niv est déjà passée */
/* le sanctuaire : un lieu de plus au village, entre le torii et la forge */
LIEUX.push({id:"sanctuaire",kan:"社",nom:"Le sanctuaire",x:372,by:266,w:34,h:60,act:"S'AGENOUILLER",sec:3,
  txt:"Un autel, une cloche. Ce qu'on y apprend frappe à ta place, de loin en loin."});

function artSons(){
  if(RIT.son)return;RIT.son=1;
  Object.assign(BRUITS,{
    art_fleches:t=>{for(let k=0;k<5;k++)snSouffle(t+k*.07,.22,3200,900,1.2,.12,null,"bandpass")},
    art_dragon: t=>{taiko(t,70,32,.9,.34);snSouffle(t,1.3,500,140,.6,.30,null,"lowpass");
                    snSouffle(t+.4,1.0,1800,500,.9,.16)},
    art_foudre: t=>{snSouffle(t,.16,5200,700,1.6,.34);taiko(t+.02,60,26,.8,.36);
                    snSouffle(t+.05,.6,300,90,.6,.26,null,"lowpass")},
    art_tengu:  t=>{for(let k=0;k<3;k++)snSouffle(t+k*.16,.3,500,3200,1.4,.14,null,"bandpass");
                    snCloche(t+.35,1320,.5,.08)},
    art_lune:   t=>{snCloche(t,110,4.5,.30);snCloche(t+.4,164,3.4,.16);snSouffle(t,1.8,260,700,.7,.10,null,"bandpass")},
    art_coup:   t=>{snSouffle(t,.09,2400,900,1.4,.14)}
  });
  BR_REPOS.art_coup=.12
}

/* ---------- la logique : cadence, lancer, frappes ---------- */
function lancerArt(a,n){
  artSons();
  const f={id:a.id,f:0,dur:a.dur,tx:E.x,tot:artTotal(a),hits:[],fl:[],seed:(Math.random()*9973)|0,rg:null};
  f.rg=rng(f.seed);
  const H=(fr,sh)=>f.hits.push({f:fr,s:sh,done:0});
  if(a.id==="fleches"){
    const N=14+Math.min(10,n*2);
    for(let i=0;i<N;i++){
      const t0=7+Math.floor(i*14/N)+(i%3), vol=11+(i%4);
      f.fl.push({t0,vol,ox:150+(i%5)*26,tx:(f.rg()*2-1)*30,ty:(f.rg()*2-1)*12});
      H(t0+vol,1/N)}
  }else if(a.id==="dragon"){
    for(let k=0;k<10;k++)H(13+k*2,.1)
  }else if(a.id==="foudre"){
    [[10,.25],[16,.30],[22,.45]].forEach(([fr,s],k)=>{f.fl.push({t0:fr,k});H(fr,s)})
  }else if(a.id==="tengu"){
    for(let k=0;k<5;k++){const fr=9+k*3;f.fl.push({t0:fr,a:-.9+k*.45+f.rg()*.2,k});H(fr,.2)}
  }else if(a.id==="lune"){
    const N=12;
    for(let i=0;i<N;i++){const t0=14+i*2,vol=14;
      f.fl.push({t0,vol,dy:(f.rg()*2-1)*30,ph:i*7});H(t0+vol,1/N)}
  }
  RIT.fx.push(f);
  bruit("art_"+a.id);
  note(a.kan+"  "+I18N.tr(a.nom)+".")
}
function artCoup(f,share,gros){
  if(mode!=="route"||!E||E.mort||!ROUTE.arret)return;
  const d=f.tot*share;
  frapper(true,d);
  if(gros&&degats.length<14)degats.push({x:E.x-16+jx(18),y:PIED_E-108+jx(10),v:d,t:1.2});
  if(!gros)bruit("art_coup")
}
function majRituels(){
  if(mode!=="route")return;
  const eng=!!(E&&!E.mort&&ROUTE.arret&&!cineBloque());
  ARTS.forEach(a=>{
    const n=lvl(a.id);
    if(!n){delete RIT.cd[a.id];return}
    let c=RIT.cd[a.id];if(c===undefined)c=a.T;
    c-=DT;
    if(c<=0){if(eng){lancerArt(a,n);c=a.T}else c=0}
    RIT.cd[a.id]=c});
  for(let i=RIT.fx.length-1;i>=0;i--){
    const f=RIT.fx[i];f.f++;
    if(E&&!E.mort&&ROUTE.arret)f.tx=Math.min(E.x,470);
    f.hits.forEach(h=>{if(!h.done&&f.f>=h.f){h.done=1;
      artCoup(f,h.s,h.s>=.4||f.id==="dragon"&&h===f.hits[f.hits.length-1]);
      if(f.id==="foudre")secousse(6)}});
    if(f.f>=f.dur)RIT.fx.splice(i,1)}
}

/* ---------- le pinceau ---------- */
const easeA=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const presence=(u,a,b)=>u<a?easeA(u/a):(u>1-b?easeA((1-u)/b):1);
function flamme(x,y,h,w,ang,col,al){            /* une langue de feu, pointe vers ang */
  const dx=Math.cos(ang),dy=Math.sin(ang),px=-dy,py=dx;
  const fl=Math.sin(tick*.9+x*.31+y*.17)*w*.22;
  cx.globalAlpha=al;
  forme([[x-px*w*.5,y-py*w*.5],
         [x+dx*h*.38-px*w*.62,y+dy*h*.38-py*w*.62],
         [x+dx*h*.74-px*w*.30+px*fl,y+dy*h*.74-py*w*.30+py*fl],
         [x+dx*h+px*fl*1.4,y+dy*h+py*fl*1.4],
         [x+dx*h*.70+px*w*.34+px*fl,y+dy*h*.70+py*w*.34+py*fl],
         [x+dx*h*.36+px*w*.62,y+dy*h*.36+py*w*.62],
         [x+px*w*.5,y+py*w*.5]],.9,col);
  cx.globalAlpha=1
}
function kanCoupe(f,kan,x,y){                   /* le nom de l'art, en grand, qui s'efface */
  const u=f.f/f.dur;if(u>.5)return;
  const a=u<.08?u/.08:1-(u-.08)/.42;
  cx.save();cx.globalAlpha=Math.max(0,a)*.55;cx.fillStyle=ROUGE;cx.textAlign="center";
  cx.font='600 64px "Shippori Mincho",serif';cx.fillText(kan,x,y);
  cx.globalAlpha=Math.max(0,a)*.30;ligne([[x+34,y-52],[x+34,y+6]],2.4,.8,ROUGE);
  cx.restore()
}

/* ---------- 矢 · la pluie de flèches ---------- */
function dessinerFleches(f){
  const u=f.f/f.dur, p=presence(u,.16,.20);
  kanCoupe(f,"矢",f.tx+44,92);
  /* la rangée d'archers sur la crête, derrière tout le monde */
  if(p>.02){
    const nb=5;
    for(let i=0;i<nb;i++){
      const x=146+i*26-(1-p)*70, y=228+(i%2)*6;
      const cyc=(f.f+i*3)%11, po=cyc<4?"arme":(cyc<7?"tire":"garde");
      ombre(x,y,12,.10*p);
      cx.globalAlpha=.84*p;
      guerrier(x,y,"archer",po,tick+i*5,1,.60,0);
      cx.globalAlpha=1}}
  cx.save();
  f.fl.forEach(r=>{
    const a=f.f-r.t0;if(a<0||a>r.vol+5)return;
    const q=Math.min(1,a/r.vol);
    const sx=r.ox+10, sy=224;
    const ex=f.tx+r.tx, ey=PIED_E-14+r.ty;
    const x=sx+(ex-sx)*q, y=sy+(ey-sy)*q-Math.sin(q*Math.PI)*(120-r.tx*.4);
    const x2=sx+(ex-sx)*Math.max(0,q-.07), y2=sy+(ey-sy)*Math.max(0,q-.07)-Math.sin(Math.max(0,q-.07)*Math.PI)*(120-r.tx*.4);
    if(q<1){
      cx.globalAlpha=.9;
      ligne([[x2,y2],[x,y]],1.7,.5,ENCRE);
      const ang=Math.atan2(y-y2,x-x2);
      forme([[x+Math.cos(ang)*5,y+Math.sin(ang)*5],[x-Math.cos(ang)*1+Math.sin(ang)*2.6,y-Math.sin(ang)*1-Math.cos(ang)*2.6],
             [x-Math.cos(ang)*1-Math.sin(ang)*2.6,y-Math.sin(ang)*1+Math.cos(ang)*2.6]],.4,ENCRE);
      ligne([[x2,y2],[x2-Math.cos(ang)*3+Math.sin(ang)*2.4,y2-Math.sin(ang)*3-Math.cos(ang)*2.4]],1,.3,ROUGE);
    }else{                                     /* plantée : elle reste un instant */
      const k=1-(a-r.vol)/5;cx.globalAlpha=Math.max(0,k)*.9;
      ligne([[ex,ey],[ex-3,ey-18]],1.8,.5,ENCRE);
      ligne([[ex-3,ey-18],[ex-5,ey-22]],1.2,.3,ROUGE);
      cx.globalAlpha=Math.max(0,k)*.35;tache(ex,ey+2,5,1.2,ENCRE)}
  });
  cx.restore()
}

/* ---------- 龍 · le souffle du dragon ---------- */
function dessinerDragon(f){
  const u=f.f/f.dur, p=presence(u,.22,.24), tx=f.tx;
  kanCoupe(f,"龍",tx+30,96);
  if(p<=.01)return;
  const Hx=tx-124-(1-p)*140, Hy=84-(1-p)*80+Math.sin(tick*.2)*3;
  const souffle=u>.26&&u<.72?Math.min(1,(u-.26)/.06)*Math.min(1,(.72-u)/.06):0;
  cx.save();
  /* le corps : une ligne qui ondule du coin du ciel jusqu'à la tête */
  const N=30, P=[], A0=[-50,-40];
  for(let i=0;i<=N;i++){
    const s=i/N, bx=Hx+(A0[0]-Hx)*s, by=Hy+(A0[1]-Hy)*s;
    const off=Math.sin(s*6.2-tick*.22)*(6+24*s)*Math.min(1,s*4);
    const dx=A0[0]-Hx, dy=A0[1]-Hy, l=Math.hypot(dx,dy)||1;
    P.push([bx-dy/l*off, by+dx/l*off])}
  const L=[],Rr=[];
  for(let i=0;i<=N;i++){
    const a=P[Math.max(0,i-1)], b=P[Math.min(N,i+1)];
    const tx2=b[0]-a[0], ty2=b[1]-a[1], l=Math.hypot(tx2,ty2)||1;
    const w=Math.max(1.4,14*(1-i/N*.86)), nx=-ty2/l*w, ny=tx2/l*w;
    L.push([P[i][0]+nx,P[i][1]+ny]);Rr.push([P[i][0]-nx,P[i][1]-ny])}
  cx.globalAlpha=.96*p;
  forme(L.concat(Rr.reverse()),.9,ENCRE);
  /* écailles en réserve, crête rouge sur le dos */
  cx.globalAlpha=.30*p;
  for(let i=2;i<N;i+=2){const a=P[i-1],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    const w=Math.max(1.2,14*(1-i/N*.86))*.7, nx=-(b[1]-a[1])/l*w, ny=(b[0]-a[0])/l*w;
    ligne([[P[i][0]+nx*.2,P[i][1]+ny*.2],[P[i][0]+nx,P[i][1]+ny],[P[i][0]+nx*.2+(b[0]-a[0])/l*3,P[i][1]+ny*.2+(b[1]-a[1])/l*3]],1.1,.4,PAPIER_J)}
  cx.globalAlpha=.9*p;
  for(let i=2;i<N-2;i+=2){const a=P[i-1],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    const w=Math.max(1.4,14*(1-i/N*.86)), nx=(b[1]-a[1])/l, ny=-(b[0]-a[0])/l;
    forme([[P[i][0]+nx*w,P[i][1]+ny*w],[P[i][0]+nx*(w+5)+(b[0]-a[0])/l*3,P[i][1]+ny*(w+5)+(b[1]-a[1])/l*3],
           [P[i+1][0]+nx*w,P[i+1][1]+ny*w]],.4,ROUGE)}
  /* la tête, de profil, la gueule ouverte quand il souffle */
  const o=4+souffle*9;
  cx.globalAlpha=p;
  forme([[Hx-16,Hy-6],[Hx-4,Hy-17],[Hx+9,Hy-15],[Hx+27,Hy-9],[Hx+34,Hy-4],[Hx+27,Hy-o*.2],[Hx+8,Hy-o*.3],[Hx-6,Hy]],.9,ENCRE);
  forme([[Hx-6,Hy+1],[Hx+9,Hy+o*.3],[Hx+26,Hy+o*.9],[Hx+30,Hy+o+3],[Hx+12,Hy+o+5],[Hx-5,Hy+9]],.9,ENCRE);
  /* corne, crinière, moustaches, œil */
  ligne([[Hx-4,Hy-15],[Hx-14,Hy-27],[Hx-24,Hy-26]],2.2,.5,ENCRE);
  for(let k=0;k<4;k++)forme([[Hx-8-k*4,Hy-8-k*2],[Hx-18-k*5,Hy-16-k*3+Math.sin(tick*.3+k)*2],[Hx-6-k*4,Hy-3]],.4,ROUGE);
  ligne([[Hx+30,Hy-3],[Hx+48,Hy-12+Math.sin(tick*.25)*3],[Hx+62,Hy-4+Math.sin(tick*.25+1)*4],[Hx+76,Hy-14]],1.2,.7,ENCRE);
  ligne([[Hx+28,Hy+5],[Hx+44,Hy+14+Math.sin(tick*.25+2)*3],[Hx+58,Hy+8]],1.1,.7,ENCRE);
  tache(Hx+8,Hy-9,2.6,.3,PAPIER_J);tache(Hx+9,Hy-9,1.2,.2,ROUGE);
  /* le souffle : des langues qui partent de la gueule et s'ouvrent sur l'ennemi */
  if(souffle>0){
    const Mx=Hx+32, My=Hy+o*.55+1, Tx=tx-6, Ty=PIED_E-46;
    halo(Tx,Ty,90*souffle,56*souffle);
    for(let j=0;j<18;j++){
      const q=j/17, wob=Math.sin(tick*.8+j*1.3)*5*q;
      const x=Mx+(Tx-Mx)*q, y=My+(Ty-My)*q-Math.sin(q*Math.PI)*16+wob;
      const ang=Math.atan2(Ty-My,Tx-Mx)+Math.sin(tick*.5+j)*.22;
      flamme(x,y,12+q*30,6+q*26,ang,j%3===0?OR:ROUGE,.62*souffle)}
    for(let j=0;j<9;j++){                       /* le brasier sur l'ennemi */
      const fx=Tx-30+j*8+Math.sin(tick*.6+j*2)*4;
      flamme(fx,PIED_E-4,38+((j*13)%24)+Math.sin(tick*.7+j)*8,14,-1.5708+Math.sin(tick*.4+j)*.18,j%2?OR:ROUGE,.58*souffle)}
    cx.globalAlpha=.7*souffle;
    for(let j=0;j<8;j++)tache(Tx-24+Math.random()*50,Ty-30-Math.random()*70,.8+Math.random()*1.6,.5,j%2?OR:ENCRE)}
  cx.restore()
}

/* ---------- 雷 · Raijin et ses tambours ---------- */
function dessinerFoudre(f){
  const u=f.f/f.dur, p=presence(u,.14,.16), tx=f.tx;
  kanCoupe(f,"雷",tx+60,100);
  cx.save();
  /* le ciel se couvre : un lavis d'encre, des nuages en taches */
  cx.fillStyle=lav(.12*p);cx.fillRect(0,0,W,SOL+30);
  for(let i=0;i<8;i++)tache(tx-110+i*32+Math.sin(tick*.07+i)*5,20+(i%3)*10,26+(i%2)*9,3,lav(.20*p));
  if(p>.05){
    const Rx=tx-8, Ry=86, s=1.2+.1*p;
    cx.globalAlpha=p;
    /* l'arc de tambours dans son dos */
    for(let k=0;k<7;k++){const a=-Math.PI*1.08+k/6*Math.PI*1.16;
      const dx=Rx+Math.cos(a)*36*s, dy=Ry-4+Math.sin(a)*30*s;
      cx.beginPath();cx.arc(dx,dy,7.2*s,0,6.283);cx.fillStyle=PAPIER_J;cx.globalAlpha=.9*p;cx.fill();
      cx.lineWidth=2;cx.strokeStyle=ENCRE;cx.stroke();
      tache(dx-1.2*s,dy,2*s,.3,ROUGE);tache(dx+1.6*s,dy+.4*s,1.4*s,.3,ENCRE)}
    cx.globalAlpha=p;
    /* le dieu : jambes croisées, buste, tête rouge cornue, cheveux dressés */
    forme([[Rx-20*s,Ry+20*s],[Rx-10*s,Ry+8*s],[Rx+10*s,Ry+8*s],[Rx+20*s,Ry+20*s],[Rx+4*s,Ry+24*s],[Rx-4*s,Ry+24*s]],.8,ENCRE);
    forme([[Rx-10*s,Ry+10*s],[Rx-12*s,Ry-6*s],[Rx+12*s,Ry-6*s],[Rx+10*s,Ry+10*s]],.8,ENCRE);
    tache(Rx,Ry-14*s,8*s,.5,ROUGE);
    for(let k=-2;k<=2;k++)ligne([[Rx+k*3*s,Ry-20*s],[Rx+k*6*s,Ry-31*s+Math.abs(k)*3*s]],1.8,.5,ENCRE);
    forme([[Rx-6*s,Ry-20*s],[Rx-9*s,Ry-29*s],[Rx-3*s,Ry-21*s]],.3,PAPIER_J);
    forme([[Rx+6*s,Ry-20*s],[Rx+9*s,Ry-29*s],[Rx+3*s,Ry-21*s]],.3,PAPIER_J);
    tache(Rx-3*s,Ry-14*s,1.4*s,.2,PAPIER_J);tache(Rx+3*s,Ry-14*s,1.4*s,.2,PAPIER_J);
    /* les bras battent les tambours, l'un après l'autre */
    for(const d of [-1,1]){
      const bat=Math.sin(tick*.9+(d>0?0:Math.PI))*.5+.5;
      const hx=Rx+d*(26+bat*6)*s, hy=Ry-8*s-bat*12*s;
      ligne([[Rx+d*9*s,Ry-3*s],[Rx+d*18*s,Ry-10*s-bat*4],[hx,hy]],3,.6,ENCRE);
      ligne([[hx,hy],[hx+d*7*s,hy-5*s]],1.8,.4,ENCRE)}
  }
  /* les éclairs : un trait noir, un halo blanc, une brûlure au sol */
  f.fl.forEach(b=>{
    const a=f.f-b.t0;if(a<0||a>4)return;
    const r=rng(f.seed+b.k*131), pts=[];
    const x0=tx-18+b.k*14, y0=70, x1=tx-10+(r()*2-1)*16, y1=PIED_E-8;
    for(let i=0;i<=9;i++){const q=i/9;pts.push([x0+(x1-x0)*q+(i&&i<9?(r()*2-1)*18:0),y0+(y1-y0)*q])}
    cx.globalAlpha=.85*(1-a/5);ligne(pts,15,.8,"#fffaf0");
    cx.globalAlpha=1;ligne(pts,6.4-a*.7,1.0,ENCRE);
    cx.globalAlpha=.9*(1-a/5);ligne(pts,1.6,.5,"#fffaf0");
    const br=[pts[4],[pts[4][0]+26,pts[4][1]+30],[pts[4][0]+34,pts[4][1]+52]];
    cx.globalAlpha=.8*(1-a/5);ligne(br,2,.9,ENCRE);
    for(let k=0;k<9;k++){const an=k/9*6.283+.3;
      cx.globalAlpha=.8*(1-a/5);ligne([[x1+Math.cos(an)*8,y1+Math.sin(an)*5],[x1+Math.cos(an)*(22+a*5),y1+Math.sin(an)*(14+a*3)]],1.6,.7,k%2?OR:ROUGE)}
    cx.globalAlpha=.30*(1-a/5);tache(x1,y1+2,18+a*3,2,ENCRE);
    if(a<2){cx.globalAlpha=.40*(1-a/2);cx.fillStyle="#fff8e4";cx.fillRect(0,0,W,H)}
  });
  cx.restore()
}

/* ---------- 風 · le tengu et ses lames de vent ---------- */
function dessinerTengu(f){
  const u=f.f/f.dur, tx=f.tx;
  kanCoupe(f,"風",tx+40,96);
  cx.save();
  /* il traverse le ciel de droite à gauche, en piqué au-dessus de l'ennemi */
  const q=Math.min(1,u*1.15);
  const X=tx+230-460*q, Y=44+Math.sin(Math.min(1,q)*Math.PI)*92, al=presence(u,.10,.14);
  if(al>.02){
    cx.save();cx.translate(X,Y);cx.scale(1.55,1.55);cx.translate(-X,-Y);
    cx.globalAlpha=al;
    const bat=Math.sin(tick*.75), d=-1;
    /* les ailes : deux éventails de plumes, qui battent */
    for(const side of [-1,1]){
      for(let k=0;k<6;k++){
        const a=-1.1+k*.28, bl=40-k*3, up=side*(.9+bat*.5);
        const ex=X+Math.cos(a)*bl*(.6+.4*Math.abs(Math.cos(up))) ,ey=Y+Math.sin(a)*bl*.5*up-6;
        forme([[X,Y-4],[X+(ex-X)*.5,Y-4+(ey-(Y-4))*.5-3],[ex,ey],[X+(ex-X)*.5+3,Y-4+(ey-(Y-4))*.5+2]],.7,ENCRE)}}
    /* le corps : robe de yamabushi, jambes ramassées, haut geta */
    forme([[X-9,Y-6],[X+9,Y-6],[X+13,Y+20],[X-13,Y+20]],.8,ENCRE);
    forme([[X-5,Y+3],[X+5,Y+3],[X+7,Y+14],[X-7,Y+14]],.5,ROUGE);
    ligne([[X-6,Y+20],[X-8,Y+30]],2.2,.5,ENCRE);ligne([[X+6,Y+20],[X+8,Y+30]],2.2,.5,ENCRE);
    /* le masque : rouge, nez immense, tokin noir sur le front */
    tache(X-1,Y-14,8,.5,ROUGE);
    forme([[X-4,Y-12],[X-26,Y-10],[X-5,Y-8]],.4,ROUGE);
    forme([[X-6,Y-23],[X+4,Y-23],[X+3,Y-19],[X-5,Y-19]],.4,ENCRE);
    tache(X-3,Y-16,1.7,.2,PAPIER_J);tache(X-3.4,Y-16,.8,.2,ENCRE);
    ligne([[X-4,Y-22],[X-9,Y-26]],1.4,.4,ENCRE);
    /* l'éventail de plumes, qui fend l'air */
    const fa=-.6+bat*.7;
    for(let k=-2;k<=2;k++){const a=fa+k*.32+Math.PI;
      forme([[X-12,Y+2],[X-12+Math.cos(a)*30,Y+2+Math.sin(a)*30],[X-12+Math.cos(a+.2)*26,Y+2+Math.sin(a+.2)*26]],.4,k%2?PAPIER_J:ENCRE)}
    ligne([[X-12,Y+2],[X-8,Y+9]],2,.4,ENCRE);
    /* le sillage : des traits de vent */
    cx.globalAlpha=.35*al;
    for(let k=0;k<5;k++)ligne([[X+14+k*8,Y-10+k*5],[X+60+k*14,Y-10+k*5+Math.sin(tick*.4+k)*3]],1.2,.6,ENCRE);
    cx.restore()}
  /* les lames : des croissants d'encre qui tranchent l'ennemi */
  f.fl.forEach(b=>{
    const a=f.f-b.t0;if(a<0||a>6)return;
    const cxx=tx-4+(b.k-2)*4, cyy=PIED_E-52, R0=52+b.k*3, an=b.a;
    const sw=(a/4);const a0=an-1.05, a1=an+1.05;
    const pts1=[],pts2=[];
    for(let i=0;i<=12;i++){const t=i/12,aa=a0+(a1-a0)*t,th=Math.sin(t*Math.PI)*7;
      pts1.push([cxx+Math.cos(aa)*(R0+th)*1.0-8,cyy+Math.sin(aa)*(R0+th)*.62]);
      pts2.push([cxx+Math.cos(aa)*(R0-th*.4)-8,cyy+Math.sin(aa)*(R0-th*.4)*.62])}
    cx.globalAlpha=Math.max(0,.92-a*.14)*Math.min(1,sw*1.5+.3);
    forme(pts1.concat(pts2.reverse()),.7,ENCRE);
    cx.globalAlpha=Math.max(0,.6-a*.10);
    ligne(pts1.map(p=>[p[0]+4,p[1]-3]),1.3,.6,PAPIER_J);
    for(let k=0;k<4;k++)tache(cxx+jx(34),cyy+jx(26),.9+Math.random()*1.7,.5,ROUGE)});
  /* des feuilles emportées */
  for(let i=0;i<10;i++){const t=((u*1.2+i*.13)%1);
    cx.globalAlpha=.7*Math.sin(t*Math.PI)*presence(u,.1,.2);
    const lx=tx+150-t*330+Math.sin(i*5+tick*.2)*14, ly=70+i*18+Math.sin(t*9+i)*16;
    forme([[lx,ly],[lx+5,ly-2],[lx+9,ly+1],[lx+4,ly+3]],.3,i%3?ENCRE:ROUGE)}
  cx.restore()
}

/* ---------- 月 · la lune écarlate et ses âmes ---------- */
function dessinerLune(f){
  const u=f.f/f.dur, p=presence(u,.18,.22), tx=f.tx;
  kanCoupe(f,"月",tx+70,104);
  cx.save();
  cx.fillStyle=lav(.16*p);cx.fillRect(0,0,W,H);          /* la nuit tombe d'un cran */
  const Mx=tx+30, My=92-(1-p)*40, Rm=54;
  if(p>.02){
    cx.globalAlpha=.16*p;tache(Mx,My,Rm+30,3,ROUGE);
    cx.globalAlpha=.20*p;tache(Mx,My,Rm+16,2.5,ROUGE);
    cx.globalAlpha=.97*p;tache(Mx,My,Rm,1.6,"#f1e6cf");           /* le disque pâle, cerné de rouge */
    cx.globalAlpha=.55*p;cx.beginPath();cx.arc(Mx,My,Rm,0,6.283);cx.lineWidth=3.2;cx.strokeStyle=ROUGE;cx.stroke();
    cx.globalAlpha=.22*p;
    for(let k=0;k<4;k++)tache(Mx-18+k*13,My-16+((k*17)%30),7+k*2,1.4,ENCRE);   /* les mers */
  }
  /* les âmes : elles partent de la lune, arquent, et se jettent sur l'ennemi */
  f.fl.forEach(g=>{
    const a=f.f-g.t0;if(a<0||a>g.vol+4)return;
    const q=Math.min(1,a/g.vol), e=q*q*(3-2*q);
    const sx=Mx-10+g.dy*.4, sy=My+g.dy*.4, ex=tx-14, ey=PIED_E-52+g.dy*.5;
    const x=sx+(ex-sx)*e+Math.sin(q*6+g.ph)*8*(1-q), y=sy+(ey-sy)*e-Math.sin(q*Math.PI)*40;
    if(q<1){
      cx.globalAlpha=.30;
      ligne([[x+24*(1-q)+8,y-20*(1-q)-6],[x+12,y-8],[x,y]],2.4,.8,ENCRE);
      fantome(x,y,1.7-q*.35,tick+g.ph);
    }else{
      cx.globalAlpha=Math.max(0,1-(a-g.vol)/4)*.8;
      for(let k=0;k<5;k++){const an=k/5*6.283;
        ligne([[ex+Math.cos(an)*5,ey+Math.sin(an)*5],[ex+Math.cos(an)*(14+a*2),ey+Math.sin(an)*(14+a*2)]],1.6,.6,ROUGE)}}
  });
  cx.restore()
}

/* ---------- le tableau de bord : un cercle par art, qui se remplit ---------- */
function dessinerPastilles(){
  const L=ARTS.filter(a=>lvl(a.id)>0);if(!L.length)return;
  cx.save();
  const x0=340-(L.length-1)*13, y=66;
  L.forEach((a,i)=>{
    const x=x0+i*26, c=RIT.cd[a.id]===undefined?a.T:RIT.cd[a.id], pr=1-Math.max(0,c)/a.T, pret=c<=0;
    cx.globalAlpha=.80;cx.beginPath();cx.arc(x,y,10.5,0,6.283);cx.fillStyle=PAPIER;cx.fill();
    cx.globalAlpha=.34;cx.lineWidth=1.4;cx.strokeStyle=ENCRE;cx.stroke();
    cx.globalAlpha=.95;cx.lineWidth=2.4;cx.lineCap="round";cx.strokeStyle=pret?OR:ROUGE;
    cx.beginPath();cx.arc(x,y,10.5,-Math.PI/2,-Math.PI/2+pr*Math.PI*2);cx.stroke();
    cx.globalAlpha=pret?.95:.62;cx.fillStyle=ENCRE;cx.textAlign="center";
    cx.font='600 12px "Shippori Mincho",serif';cx.fillText(a.kan,x,y+4.2);
    if(pret){cx.globalAlpha=.4+.3*Math.sin(tick*.5);cx.beginPath();cx.arc(x,y,13.5,0,6.283);
      cx.lineWidth=1.2;cx.strokeStyle=OR;cx.stroke()}});
  cx.restore()
}
const DESSIN_ART={fleches:dessinerFleches,dragon:dessinerDragon,foudre:dessinerFoudre,tengu:dessinerTengu,lune:dessinerLune};
function dessinerRituels(){
  RIT.fx.forEach(f=>{try{DESSIN_ART[f.id](f)}catch(e){}});
  dessinerPastilles()
}

/* ---------- 社 · le sanctuaire, au village ---------- */
function sanctuaireB(L){
  const{x,by,w,h}=L;
  /* socle de pierre et marches */
  forme([[x-w*1.04,by+4],[x+w*1.04,by+4],[x+w*.92,by-h*.08],[x-w*.92,by-h*.08]],.9);
  for(let i=0;i<3;i++)
    forme([[x-w*.30-i*4,by-2+i*3.2],[x+w*.30+i*4,by-2+i*3.2],[x+w*.30+i*4,by+2.2+i*3.2],[x-w*.30-i*4,by+2.2+i*3.2]],.6);
  /* le petit hall : murs, toit en pente douce, poutre faîtière croisée */
  const y1=by-h*.08-h*.36;
  mur(x,by-h*.08,w*.62,h*.36);
  for(const d of[-1,1])ligne([[x+d*w*.52,by-h*.10],[x+d*w*.52,by-h*.42]],2.4,.5,"#a8413a");
  toiture(x,y1,w*1.02,h*.34,.86,.24);
  forme([[x-w*.14,y1-h*.34-3],[x+w*.14,y1-h*.34-3],[x+w*.12,y1-h*.34+3],[x-w*.12,y1-h*.34+3]],.5);
  ligne([[x-w*.52,y1-h*.40],[x-w*.30,y1-h*.30]],1.6,.5);ligne([[x+w*.52,y1-h*.40],[x+w*.30,y1-h*.30]],1.6,.5);
  porte(x,by-h*.08,w*.18,h*.24,0);
  /* la corde sacrée, ses papiers en zigzag, et la cloche */
  ligne([[x-w*.56,by-h*.40],[x,by-h*.34],[x+w*.56,by-h*.40]],1.5,.5,"#a8413a");
  for(const d of[-.38,-.12,.14,.40])forme([[x+d*w,by-h*.36],[x+d*w+3,by-h*.36],[x+d*w+2,by-h*.30],[x+d*w+5,by-h*.27],[x+d*w,by-h*.31]],.3,PAPIER_J);
  tache(x,by-h*.30,2.6,.3,OR);
  /* un petit torii devant, et une lanterne de pierre de chaque côté */
  const tx0=x-w*1.34, tb=by+6;
  forme([[tx0-9,tb],[tx0-6,tb],[tx0-6.5,tb-26],[tx0-8.5,tb-26]],.5,"#a8413a");
  forme([[tx0+6,tb],[tx0+9,tb],[tx0+8.5,tb-26],[tx0+6.5,tb-26]],.5,"#a8413a");
  forme([[tx0-13,tb-28],[tx0+13,tb-28],[tx0+11,tb-24],[tx0-11,tb-24]],.7,"#a8413a");
  for(const d of[-1,1]){
    const lx=x+d*w*.98;
    forme([[lx-3,by+3],[lx+3,by+3],[lx+2,by-8],[lx-2,by-8]],.5);
    forme([[lx-5,by-8],[lx+5,by-8],[lx+4,by-14],[lx-4,by-14]],.6);
    forme([[lx-7,by-14],[lx+7,by-14],[lx,by-20]],.6);
    tache(lx,by-11,1.5,.3,OR)}
}

const TYPES=[["Bandit","bandit"],["Rōnin déchu","ronin"],["Archer d'embuscade","archer"]];
