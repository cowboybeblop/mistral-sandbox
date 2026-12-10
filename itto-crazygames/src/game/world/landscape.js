/* =========================================================
   1 · LE CIEL — fixe a l'ecran, c'est le fond du monde
   ========================================================= */
const SUNX=492, SUNY=118;
function rCiel(x0,x1){
  const g=cx.createLinearGradient(0,0,0,SOL+14);
  g.addColorStop(0,R_CIEL_T);g.addColorStop(.42,R_CIEL_M);
  g.addColorStop(.80,R_CIEL_B);g.addColorStop(1,R_CIEL_H);
  cx.fillStyle=g;cx.fillRect(x0,0,x1-x0,SOL+14);
  /* le halo du soleil bas */
  const h=cx.createRadialGradient(SUNX,SUNY,4,SUNX,SUNY,210);
  h.addColorStop(0,"rgba(255,250,224,.98)");h.addColorStop(.26,"rgba(255,232,175,.60)");
  h.addColorStop(.62,"rgba(252,222,166,.20)");h.addColorStop(1,"rgba(252,222,166,0)");
  cx.fillStyle=h;cx.fillRect(x0,0,x1-x0,SOL+14);
  /* rais obliques, tres pales */
  cx.globalAlpha=.09;
  for(let i=0;i<7;i++){const a=-1.05+i*.17+Math.sin(tick*.006+i)*.02;
    forme([[SUNX,SUNY],[SUNX+Math.cos(a)*300-9,SUNY+Math.sin(a)*300],
           [SUNX+Math.cos(a)*300+9,SUNY+Math.sin(a)*300]],.4,"#fff6dc")}
  cx.globalAlpha=1;
  cx.globalAlpha=.82;pastille(SUNX,SUNY,30,R_SOL_H);
  cx.globalAlpha=.96;pastille(SUNX,SUNY,19,R_SOL_C);cx.globalAlpha=1
}
function rNuages(x0,x1,dec){
  for(let i=0;i<9;i++){
    const k=.09+hsf(i,7)*.05;
    const cxx=x0+((i*233+dec*k*-1)%(x1-x0+520))-260;
    const cy=34+hsh(i,52)+(i%3)*7;
    const L=60+hsh(i,110), ep=3+hsf(i,5)*5;
    cx.globalAlpha=.16+hsf(i,9)*.16;
    for(let j=0;j<4;j++){
      const u=j/3;
      cx.beginPath();
      cx.ellipse(cxx+Math.sin(i+j)*L*.22,cy+j*ep*.62,L*(.5+u*.5)*(1-j*.11),ep*(1-j*.16),0,0,6.283);
      cx.fillStyle=j<2?"#ffffff":"#f0d9bd";cx.fill()}
    cx.globalAlpha=1}
}
function rOiseaux(x0,x1,dec){
  for(let i=0;i<7;i++){
    const p=((tick*.16+i*97)%1400)/1400;
    const bx=x0-90+((i*311+p*1500)%(x1-x0+180));
    const by=52+hsh(i,44)+Math.sin(tick*.05+i*2)*4;
    const b=Math.sin(tick*.34+i*1.4)*3.4;
    cx.globalAlpha=.34;
    ligne([[bx-5,by+b],[bx,by-1.6],[bx+5,by+b]],1.1,.3,"#4b5a52");
    cx.globalAlpha=1}
}

/* =========================================================
   2 · LES RELIEFS — parallaxe lente, brume entre chaque plan
   ========================================================= */
function rCrete(x0,x1,k,yb,amp,col,al,ph,dec){
  cx.globalAlpha=al;cx.beginPath();
  const n=44;
  for(let i=0;i<=n;i++){
    const X=x0+(x1-x0)*i/n;
    const u=((X-212)/k-dec)/320+ph;
    const y=yb-(Math.sin(u*1.9)*amp+Math.sin(u*4.4+1.7)*amp*.40+Math.sin(u*.81+.5)*amp*.78);
    i?cx.lineTo(X,y):cx.moveTo(X,y)}
  cx.lineTo(x1,SOL+12);cx.lineTo(x0,SOL+12);cx.closePath();
  cx.fillStyle=col;cx.fill();cx.globalAlpha=1
}
function rBrume(x0,x1,y,h,al){
  const g=cx.createLinearGradient(0,y-h,0,y+h*.5);
  g.addColorStop(0,"rgba(233,239,223,0)");g.addColorStop(.55,"rgba(238,242,226,"+al+")");
  g.addColorStop(1,"rgba(238,242,226,0)");
  cx.fillStyle=g;cx.fillRect(x0,y-h,x1-x0,h*1.5)
}
function rPinLoin(x,y,s,col,al){
  cx.globalAlpha=al;
  ligne([[x,y],[x,y-13*s]],1.3*s,.3,"#4d6148");
  for(let i=0;i<4;i++){const u=i/3, w=(9-i*2.1)*s, yy=y-6*s-i*5*s;
    forme([[x-w,yy],[x+w,yy],[x,yy-8*s]],.5,col)}
  cx.globalAlpha=1
}
function rSakuraLoin(x,y,s,al){
  cx.globalAlpha=al;
  ligne([[x,y],[x-1*s,y-9*s]],1.4*s,.3,"#6a5344");
  for(let i=0;i<5;i++){
    pastille(x+(hsf(i,7)-.5)*15*s,y-13*s-hsf(i+3,5)*7*s,(4.6-i*.35)*s,i%2?R_SAKU:R_SAKUS)}
  cx.globalAlpha=1
}

/* =========================================================
   3 · LA RIVE D'EN FACE
   ========================================================= */
const LOIN_PINS=[-470,-330,-180,40,150,330,470,640,780,900,1030,1180,1270],
      LOIN_SAKU=[-400,-250,-90,110,250,430,560,700,860,1010,1120,1250],
      LOIN_TOITS=[520,566,610];
function rRiveLoin(x0,x1,base){
  /* la bande verte de l'autre bord, du haut de l'eau jusqu'a la brume */
  cx.beginPath();
  const n=42;
  for(let i=0;i<=n;i++){const X=x0+(x1-x0)*i/n;
    const y=yLoin(X-base)+Math.sin((X-base)*.031)*.9;
    i?cx.lineTo(X,y):cx.moveTo(X,y)}
  cx.lineTo(x1,SOL-26);cx.lineTo(x0,SOL-26);cx.closePath();
  cx.fillStyle=R_VLOIN;cx.fill();
  cx.globalAlpha=.5;
  cx.beginPath();
  for(let i=0;i<=n;i++){const X=x0+(x1-x0)*i/n;
    const y=yLoin(X-base)-2.5; i?cx.lineTo(X,y):cx.moveTo(X,y)}
  cx.lineTo(x1,SOL-26);cx.lineTo(x0,SOL-26);cx.closePath();
  cx.fillStyle=R_V3;cx.fill();cx.globalAlpha=1;
  /* les hameaux d'en face, minuscules */
  LOIN_TOITS.forEach((o,i)=>{const X=base+o;if(X<x0-30||X>x1+30)return;
    const y=yLoin(o)-3;
    cx.globalAlpha=.75;
    forme([[X-7,y],[X+7,y],[X+7,y-4],[X-7,y-4]],.4,"#8d7a5c");
    forme([[X-9,y-4],[X+9,y-4],[X,y-10]],.5,R_CHAUMES);cx.globalAlpha=1});
  /* arbres du bord oppose */
  LOIN_PINS.forEach((o,i)=>{const X=base+o;if(X<x0-30||X>x1+30)return;
    rPinLoin(X,yLoin(o)-1,.9+hsf(i,5)*.5,i%2?"#5f7d55":"#54704c",.82)});
  LOIN_SAKU.forEach((o,i)=>{const X=base+o;if(X<x0-30||X>x1+30)return;
    rSakuraLoin(X,yLoin(o)-1,.9+hsf(i,7)*.55,.9)});
  /* roseaux du bord oppose, tres fins */
  semis(base,26,(i,o,X)=>{
    const y=yLoin(o), h=4+hsh(i,8);
    cx.globalAlpha=.6;
    ligne([[X,y],[X+Math.sin(tick*.05+i)*1.1,y-h]],1,.3,"#557444");cx.globalAlpha=1})
}

/* =========================================================
   4 · L'EAU
   ========================================================= */
function rNappe(x0,x1,base,f0,f1,col,al){
  cx.globalAlpha=al;cx.beginPath();
  const n=46;
  for(let i=0;i<=n;i++){const X=x0+(x1-x0)*i/n;
    const y=yFrac(X-base,f0); i?cx.lineTo(X,y):cx.moveTo(X,y)}
  for(let i=n;i>=0;i--){const X=x0+(x1-x0)*i/n;cx.lineTo(X,yFrac(X-base,f1))}
  cx.closePath();cx.fillStyle=col;cx.fill();cx.globalAlpha=1
}
function rCourant(x0,x1,base,f,ep,al,ph,vit){
  cx.globalAlpha=al;cx.beginPath();
  const n=40;
  for(let i=0;i<=n;i++){const X=x0+(x1-x0)*i/n;const o=X-base;
    const w=yBerge(o)-yLoin(o);
    const y=yFrac(o,f)+Math.sin(o*.028+tick*vit+ph)*w*.055;
    i?cx.lineTo(X,y):cx.moveTo(X,y)}
  cx.strokeStyle=R_ECUME;cx.lineWidth=ep;cx.lineCap="round";cx.stroke();cx.globalAlpha=1
}
function rEau(x0,x1,base){
  rNappe(x0,x1,base,0,1,R_EAU,1);
  rNappe(x0,x1,base,0,.30,R_EAU_L,.9);
  rNappe(x0,x1,base,.60,1,R_EAU_P,.6);
  /* le chemin du soleil sur l'eau */
  const g=cx.createLinearGradient(SUNX-96,0,SUNX+96,0);
  g.addColorStop(0,"rgba(252,240,200,0)");g.addColorStop(.5,"rgba(252,240,200,.42)");
  g.addColorStop(1,"rgba(252,240,200,0)");
  cx.save();cx.beginPath();
  const n=46;
  for(let i=0;i<=n;i++){const X=x0+(x1-x0)*i/n;
    const y=yFrac(X-base,0); i?cx.lineTo(X,y):cx.moveTo(X,y)}
  for(let i=n;i>=0;i--){const X=x0+(x1-x0)*i/n;cx.lineTo(X,yFrac(X-base,1))}
  cx.closePath();cx.clip();
  cx.fillStyle=g;cx.fillRect(SUNX-96,SOL-20,192,150);
  /* reflets des arbres d'en face : des trainees qui ondulent */
  LOIN_SAKU.forEach((o,i)=>{const X=base+o;if(X<x0-20||X>x1+20)return;
    const yt=yLoin(o), w=yBerge(o)-yt;
    for(let j=0;j<7;j++){const u=j/6;
      cx.globalAlpha=(.30-u*.22);
      const on=Math.sin(tick*.13+j*.9+i)*(1.2+u*4);
      cx.fillStyle=R_SAKUS;
      cx.fillRect(X-4.5+on,yt+u*w*.72,9-u*3,w*.11+1)}
    cx.globalAlpha=1});
  LOIN_PINS.forEach((o,i)=>{const X=base+o;if(X<x0-20||X>x1+20)return;
    const yt=yLoin(o), w=yBerge(o)-yt;
    for(let j=0;j<6;j++){const u=j/5;
      cx.globalAlpha=(.26-u*.20);
      const on=Math.sin(tick*.11+j*1.1+i)*(1+u*3.4);
      cx.fillStyle="#4f6b4c";
      cx.fillRect(X-3+on,yt+u*w*.66,6-u*2,w*.10+1)}
    cx.globalAlpha=1});
  cx.restore();
  /* fils de courant */
  rCourant(x0,x1,base,.16,1,.30,0,.09);
  rCourant(x0,x1,base,.31,1.2,.24,2.1,.07);
  rCourant(x0,x1,base,.52,1.4,.20,4.3,.055);
  rCourant(x0,x1,base,.74,1.7,.16,1.2,.045);
  /* eclats : la lumiere qui saute d'une ride a l'autre */
  for(let i=0;i<54;i++){
    const o=RZA+((i*163+tick*.5)%(RZB-RZA));
    const X=base+o; if(X<-6||X>W+6)continue;
    const f=.08+hsf(i,11)*.86;
    const w=yBerge(o)-yLoin(o);
    const y=yFrac(o,f)+Math.sin(o*.03+tick*.07)*w*.05;
    const pr=1-Math.min(1,Math.abs(X-SUNX)/230);
    const s=Math.abs(Math.sin(tick*.16+i*1.7));
    cx.globalAlpha=(.14+.55*s)*(.35+pr*.65);
    ligne([[X,y],[X+2.6+w*.16,y]],1.1+w*.016,.3,R_ECUME)}
  cx.globalAlpha=1
}

function rCarpe(x,y,s,ph,col){
  const q=tick*.03+ph;
  const on=Math.sin(q*2)*1.6;
  cx.globalAlpha=.6;
  forme([[x-8*s,y+on*.3],[x+2*s,y-3.4*s+on*.3],[x+9*s,y+on*.3],[x+2*s,y+3.4*s+on*.3]],.5,col);
  forme([[x-8*s,y+on*.3],[x-14*s,y-3*s+on],[x-14*s,y+3*s+on]],.5,col);
  cx.globalAlpha=.3;pastille(x+2*s,y-1*s+on*.3,1.8*s,R_BLANC);
  cx.globalAlpha=1
}
function rRond(x,y,r,al){                /* rond dans l'eau : un poisson a gobe */
  cx.globalAlpha=al;cx.beginPath();cx.ellipse(x,y,r,r*.32,0,0,6.283);
  cx.strokeStyle=R_ECUME;cx.lineWidth=.9;cx.stroke();cx.globalAlpha=1
}

/* =========================================================
   5 · L'ECHELLE — tout est mesure, plus rien n'est au juge
   ========================================================= */
/* Le heros fait 95 px du pied au sommet du crane, soit 1,70 m :
   l'unite du lieu est donc le metre, et non le pixel. Un objet pose
   en y se dessine a MET * ech(y) par metre. C'est la seule facon
   d'obtenir une maison plus grande que l'homme qui la regarde. */
const HOR=192, MET=56;
function ech(y){return Math.max(.05,(y-HOR)/(PIED_S-HOR))}
/* les traits ne grossissent pas comme les objets : sinon tout devient
   pateux des qu'on approche. Ils suivent une racine. */
function tr(m){return Math.pow(Math.max(.15,m),.55)}

/* =========================================================
   6 · LES PLANTES — hauteurs en metres
   ========================================================= */
/* graminee (susuki) : 1,7 m — l'eventail de lames, l'epi qui prend le jour */
function rGraminee(x,y,e,ph,al){
  /* La susuki monte en gerbe, pas en eventail : les lames partent presque
     droit et ne s'ecartent qu'en haut, ou l'epi retombe. On lit une colonne,
     pas une fleur bombee. */
  const H=1.7*MET*e, t=tr(H/26);
  if(H<3)return;
  cx.globalAlpha=al;
  const v=Math.sin(tick*.038+ph)*.10+Math.sin(tick*.097+ph*1.7)*.04;
  const n=H>44?9:(H>18?7:5);
  for(let k=0;k<n;k++){
    const d=n>1?(k/(n-1))*2-1:0;          /* rang de la lame, de -1 a 1 */
    const L=H*(.70+.30*(1-Math.abs(d)));  /* les lames du coeur sont les plus hautes */
    const ec=d*H*.17+v*L*.42;             /* l'ecart lateral, pris seulement au sommet */
    const pts=[[x,y],[x+ec*.10,y-L*.42],[x+ec*.46,y-L*.78],[x+ec,y-L]];
    ligne(pts,1.2*t,.35,mod(k,3)===0?R_V2:R_V1);
    if(mod(k,2)===0){                     /* l'epi dore prolonge la lame */
      const dx=ec-ec*.46, dy=-L*.22, dd=Math.hypot(dx,dy)||1;
      const ux=dx/dd, uy=dy/dd, LE=H*.20;
      for(let j=0;j<7;j++){const u=j/6;
        cx.globalAlpha=al*(1-u*.32);
        pastille(x+ec+ux*u*LE,y-L+uy*u*LE+u*u*H*.045,
                 (H*.032)*(1-u*.6)+.5,u<.45?R_OR:R_ORC)}
      cx.globalAlpha=al}}
  cx.globalAlpha=1
}
/* roseau : 2,6 m — le faisceau droit, la massette brune */
function rRoseau(x,y,e,al,ph,mass){
  const H=2.6*MET*e, t=tr(H/30);
  if(H<3)return;
  cx.globalAlpha=al;
  const on=Math.sin(tick*.052+ph)*(1.4+H*.022);
  const n=H>50?7:(H>20?5:3);
  for(let k=0;k<n;k++){
    const d=(k-(n-1)/2)*H*.052, hh=H*(.62+hsf(k*3+1,9)*.44);
    ligne([[x+d,y],[x+d+on*.45,y-hh*.55],[x+d+on,y-hh]],1.2*t,.45,k%2?R_V3:"#628f3e");
    if(mass&&k%2===0)
      forme([[x+d+on-.9*t,y-hh],[x+d+on+.9*t,y-hh],
             [x+d+on+.75*t,y-hh-hh*.16],[x+d+on-.75*t,y-hh-hh*.16]],.5,"#8a6535");
    else if(!mass&&k%3===0)
      forme([[x+d+on-.7*t,y-hh],[x+d+on+.7*t,y-hh],[x+d+on,y-hh-hh*.13]],.4,R_VSEC)}
  cx.globalAlpha=1
}
/* iris du bord de l'eau : 0,9 m */
function rIris(x,y,e,ph,col){
  const H=.9*MET*e, t=tr(H/16);
  if(H<3)return;
  const on=Math.sin(tick*.05+ph)*1.5;
  cx.globalAlpha=.96;
  for(let k=-2;k<=2;k++)
    ligne([[x+k*H*.055,y],[x+k*H*.07+on*.5,y-H*.5],[x+k*H*.09+on,y-H*.9]],1.3*t,.4,
          k%2?R_V3:R_V1);
  const fy=y-H, F=H*.24;
  forme([[x+on,fy+F*.6],[x+on-F,fy-F*.2],[x+on-F*.7,fy-F*1.1],[x+on,fy-F*.75]],.4,col);
  forme([[x+on,fy+F*.6],[x+on+F,fy-F*.2],[x+on+F*.7,fy-F*1.1],[x+on,fy-F*.75]],.4,col);
  forme([[x+on-F*.42,fy-F*.6],[x+on+F*.42,fy-F*.6],
         [x+on+F*.24,fy-F*2],[x+on-F*.24,fy-F*2]],.4,R_LILAS);
  pastille(x+on,fy-F*.35,F*.24,R_JAUNE);
  cx.globalAlpha=1
}
/* hampe fleurie : 1,1 m — de la verticale dans une prairie qui n'en a pas */
function rHampe(x,y,e,ph,col){
  const H=1.1*MET*e, t=tr(H/18);
  if(H<3)return;
  const on=Math.sin(tick*.043+ph)*(1.4+H*.03);
  const T=[];
  for(let j=0;j<=6;j++){const u=j/6;T.push([x+on*u*u,y-u*H])}
  cx.globalAlpha=.95;ligne(T,1.3*t,.4,R_V3);
  for(let j=1;j<=6;j++){const u=j/6, px=x+on*u*u, py=y-u*H;
    pastille(px+(j%2?1:-1)*H*.08,py,(H*.09)*(1-u*.5)+.4,u>.7?R_BLANC:col);
    if(j%2===0)ligne([[px,py],[px-H*.13,py+H*.06]],.9*t,.3,R_V1)}
  cx.globalAlpha=1
}
/* fleur des champs : 0,45 m — six especes, meme squelette */
const ESP=[{p:R_BLANC,c:R_JAUNE,n:7,r:.20,h:.86},
           {p:R_ROUGE,c:"#33231a",n:4,r:.26,h:1.0},
           {p:R_BLEU,c:R_BLANC,n:5,r:.18,h:.72},
           {p:R_JAUNE,c:"#b8762c",n:6,r:.17,h:.64},
           {p:R_VIOLET,c:R_ORC,n:5,r:.19,h:.92},
           {p:R_ROSE,c:R_BLANC,n:6,r:.21,h:.80}];
function rFleur(x,y,i,e,ph){
  const E=ESP[i], H=.45*MET*e;
  if(H<2.2)return;
  const t=tr(H/9), on=Math.sin(tick*.062+ph)*(1+H*.05);
  const tige=H*E.h, R=H*E.r;
  const fx=x+on, fy=y-tige-R;
  if(H<7){cx.globalAlpha=.92;
    ligne([[x,y],[fx,fy]],.9*t,.3,R_V3);
    pastille(fx,fy,R*1.5+.4,E.p);cx.globalAlpha=1;return}
  cx.globalAlpha=.96;
  ligne([[x,y],[x+on*.4,y-tige*.5],[fx,y-tige]],1.05*t,.4,R_V3);
  ligne([[x+on*.3,y-tige*.45],[x+on*.3-H*.16,y-tige*.64]],.9*t,.4,R_V1);
  for(let p=0;p<E.n;p++){const a=p/E.n*6.283+ph;
    pastille(fx+Math.cos(a)*R,fy+Math.sin(a)*R,R*.8,E.p)}
  pastille(fx,fy,R*.62,E.c);
  cx.globalAlpha=1
}
/* touffe d'herbe : 0,5 m */
function rToufe(x,y,e,ph,col,n){
  const H=.5*MET*e, t=tr(H/9);
  if(H<2)return;
  const v=Math.sin(tick*.045+ph)*.11;
  for(let k=0;k<n;k++){const a=-2.5+k*(2.0/(n-1))+v;
    ligne([[x,y],[x+Math.cos(a)*H*.55,y+Math.sin(a)*H*.5],
           [x+Math.cos(a)*H,y+Math.sin(a)*H*.92]],1.15*t,.4,col)}
}
/* fougere : 0,7 m */
function rFougere(x,y,e,ph){
  const H=.7*MET*e, t=tr(H/13);
  if(H<3)return;
  cx.globalAlpha=.92;
  for(let k=0;k<5;k++){
    const a=-2.58+k*.54+Math.sin(tick*.04+ph)*.07, L=H*(.7+.3*Math.sin(k*.9+1));
    const ex=x+Math.cos(a)*L, ey=y+Math.sin(a)*L*.92;
    ligne([[x,y],[ex,ey]],1.1*t,.4,R_V3);
    for(let j=1;j<=6;j++){const u=j/6.6;
      const px=x+(ex-x)*u, py=y+(ey-y)*u, w=(1-u)*H*.26+1;
      ligne([[px,py],[px-Math.sin(a)*w,py+Math.cos(a)*w]],.95*t,.3,R_V1);
      ligne([[px,py],[px+Math.sin(a)*w,py-Math.cos(a)*w]],.95*t,.3,R_V1)}}
  cx.globalAlpha=1
}
/* buisson fleuri : 1,3 m */
function rBuisson(x,y,e,ph,fl){
  const H=1.3*MET*e;
  if(H<4)return;
  cx.globalAlpha=.95;
  for(let k=0;k<12;k++){const a=k/12*6.283, rr=1+hsf(k,7)*.5;
    pastille(x+Math.cos(a)*H*.42*rr,y-H*.5+Math.sin(a)*H*.28*rr,
             H*(.24-hsf(k,5)*.07),k%3?R_V1:R_V3)}
  if(fl)for(let k=0;k<11;k++){const a=k*1.9+ph;
    pastille(x+Math.cos(a)*H*.46,y-H*.55+Math.sin(a)*H*.3,H*.08,k%3?fl:R_BLANC)}
  cx.globalAlpha=1
}
/* pierre : 0,4 m */
function rCaillou(x,y,e){
  const s=.4*MET*e/6;
  if(s<.2)return;
  cx.globalAlpha=.9;
  forme([[x-7*s,y],[x-5*s,y-4.4*s],[x+1*s,y-6*s],[x+6*s,y-3.4*s],[x+7.5*s,y]],.7,"#a2977c");
  cx.globalAlpha=.45;
  forme([[x-4*s,y-4*s],[x+1*s,y-5.4*s],[x+4*s,y-3*s],[x-1*s,y-2*s]],.5,"#cbc2a4");
  cx.globalAlpha=1
}
/* nenuphar : 0,5 m de diametre */
function rNenuphar(x,y,e,ph,fleur){
  const s=.5*MET*e/16;
  if(s<.14)return;
  const on=Math.sin(tick*.045+ph)*1.4;
  cx.globalAlpha=.94;
  forme([[x-11*s+on,y],[x-4*s+on,y-4.4*s],[x+7*s+on,y-3.6*s],[x+11*s+on,y+1.8*s],
         [x+2*s+on,y+4.6*s],[x-8*s+on,y+3.6*s]],.9,R_V1);
  cx.globalAlpha=.5;ligne([[x+on,y],[x+8.5*s+on,y-1.8*s]],.9,.4,R_V2);
  cx.globalAlpha=1;
  if(fleur){
    const fy=y-6*s-Math.abs(Math.sin(tick*.03+ph))*1.2;
    for(let p=0;p<6;p++){const a=p/6*6.283+.3;
      cx.globalAlpha=.96;
      forme([[x+on,fy+1.4*s],[x+on+Math.cos(a)*2.4*s,fy+Math.sin(a)*2.4*s-2.8*s],
             [x+on+Math.cos(a+.55)*2.4*s,fy+Math.sin(a+.55)*2.4*s-2.8*s]],.4,
            p%2?R_SAKU:R_BLANC)}
    cx.globalAlpha=1;pastille(x+on,fy-1.6*s,1.5*s,R_JAUNE)}
}

/* =========================================================
   7 · LES ARBRES — 5 a 9 m : ils dominent tout
   ========================================================= */
function rSaule(x,y,e,ph){
  const H=6*MET*e, t=tr(H/60);
  if(H<10)return;
  const T=H/70;                            /* unite du dessin d'origine */
  ligne([[x,y],[x-6*T,y-28*T],[x+1*T,y-54*T],[x+14*T,y-70*T]],7*t,.7,R_BOIS);
  ligne([[x+1*T,y-54*T],[x-16*T,y-65*T],[x-30*T,y-67*T]],4*t,.7,R_BOIS);
  ligne([[x+14*T,y-70*T],[x+34*T,y-72*T]],3.2*t,.7,R_BOIS);
  cx.globalAlpha=.32;ligne([[x-4*T,y-30*T],[x-2*T,y-52*T]],2*t,.5,R_BOISS);cx.globalAlpha=1;
  for(let k=0;k<15;k++){
    const a=k/14, ax=x+(-40+a*80)*T, ay=y-63*T-Math.sin(a*3.14159)*17*T;
    cx.globalAlpha=.92;pastille(ax,ay,14*T,k%3?R_V1:R_V3);cx.globalAlpha=1}
  for(let k=0;k<30;k++){
    const a=k/29, ax=x+(-42+a*86)*T, ay=y-61*T-Math.sin(a*3.14159)*16*T+7*T;
    let L=(30+hsh(k,44))*T*(.5+Math.sin(a*3.14159)*.8);
    L=Math.min(L,y-6*T-ay);              /* jamais plus bas que le pied */
    const v=Math.sin(tick*.036+ph+k*.4);
    const pts=[];
    for(let j=0;j<=5;j++){const u=j/5;
      pts.push([ax+v*u*u*8*T+Math.sin(u*3+k)*1.8*T, ay+u*L])}
    cx.globalAlpha=.88;
    ligne(pts,1.4*t,.4,k%3===0?R_V2:(k%3===1?R_V1:R_V3));
    for(let j=2;j<=5;j++)pastille(pts[j][0],pts[j][1],1.7*T,k%2?R_V2:R_V1);
    cx.globalAlpha=1}
}
function rSakura(x,y,e,ph){
  const H=5.5*MET*e, t=tr(H/50);
  if(H<10)return;
  const T=H/86;
  ligne([[x,y],[x+4*T,y-26*T],[x-2*T,y-48*T]],7*t,.7,"#6c5240");
  const br=[[-1,-42,-34,-64],[1,-44,32,-66],[-1,-52,-18,-78],[1,-54,17,-80],[0,-50,-2,-86]];
  br.forEach(b=>ligne([[x+b[0]*3*T,y+b[1]*T],[x+b[2]*.5*T,y+(b[1]+b[3])*.5*T],
                       [x+b[2]*T,y+b[3]*T]],2.6*t,.7,"#6c5240"));
  for(let k=0;k<30;k++){
    const a=k/29*6.283, rr=.55+hsf(k,11)*.55;
    const px=x+Math.cos(a)*38*T*rr+(hsf(k+2,7)-.5)*11*T;
    const py=y-70*T+Math.sin(a)*23*T*rr+(hsf(k+5,7)-.5)*9*T;
    cx.globalAlpha=.94;
    pastille(px,py,(10-hsf(k,5)*3.6)*T,k%3===0?R_SAKUS:(k%3===1?R_SAKU:"#fde4ea"));
    cx.globalAlpha=1}
  for(let k=0;k<13;k++){const a=k*1.4;
    cx.globalAlpha=.75;
    pastille(x+Math.cos(a)*33*T,y-72*T+Math.sin(a)*19*T,2.6*T,R_BLANC);cx.globalAlpha=1}
}
function rPinNoir(x,y,e){
  const H=9*MET*e, t=tr(H/60);
  if(H<10)return;
  const T=H/66;
  ligne([[x,y],[x-3*T,y-22*T],[x+2*T,y-44*T]],5*t,.7,R_BOISS);
  for(let i=0;i<4;i++){const w=(28-i*5.4)*T, yy=y-18*T-i*12*T;
    cx.globalAlpha=.96;
    forme([[x-w,yy],[x-w*.4,yy-4*T],[x,yy-12*T],[x+w*.4,yy-4*T],[x+w,yy],
           [x+w*.5,yy+3*T],[x-w*.5,yy+3*T]],1,i%2?"#4a6b3f":"#3a5836");
    cx.globalAlpha=1}
}
/* branche fleurie qui entre par le haut du cadre : la profondeur, d'un coup */
function rBranche(x,sens,ph){
  const pts=[];
  for(let j=0;j<=7;j++){const u=j/7;
    pts.push([x+sens*u*200+Math.sin(u*2.2+ph)*11,-34+u*u*92+Math.sin(u*3.1)*7])}
  const v=Math.sin(tick*.022+ph)*2.2;
  cx.globalAlpha=1;
  for(let j=0;j<7;j++)ligne([pts[j],pts[j+1]],9-j*1.05,.5,"#573f31");
  for(let j=1;j<=7;j++){const u=j/7, p=[pts[j][0]+v*u,pts[j][1]];
    ligne([[p[0],p[1]],[p[0]+sens*16,p[1]+23+u*12]],3-u*1.2,.5,"#573f31");
    for(let k=0;k<8;k++){const a=k*.85+ph+j*1.7;
      pastille(p[0]+sens*10+Math.cos(a)*17,p[1]+13+Math.sin(a)*13,
               9-hsf(k+j,5)*3,mod(k+j,3)===0?R_SAKUS:(mod(k+j,3)===1?R_SAKU:"#fde4ea"))}
    for(let k=0;k<3;k++){const a=k*2.1+j;
      pastille(p[0]+sens*10+Math.cos(a)*12,p[1]+12+Math.sin(a)*10,2.8,R_BLANC)}}
  cx.globalAlpha=1
}

/* =========================================================
   8 · LE SOL PROCHE
   ========================================================= */
function rSable(x0,x1,base){
  const n=44;
  cx.beginPath();
  for(let i=0;i<=n;i++){const X=x0+(x1-x0)*i/n;
    const y=yBerge(X-base); i?cx.lineTo(X,y):cx.moveTo(X,y)}
  for(let i=n;i>=0;i--){const X=x0+(x1-x0)*i/n;cx.lineTo(X,yPrairie(X-base)+2)}
  cx.closePath();cx.fillStyle=R_SABLE;cx.fill();
  cx.globalAlpha=.5;
  cx.beginPath();
  for(let i=0;i<=n;i++){const X=x0+(x1-x0)*i/n;
    const y=yBerge(X-base)+1.4; i?cx.lineTo(X,y):cx.moveTo(X,y)}
  for(let i=n;i>=0;i--){const X=x0+(x1-x0)*i/n;cx.lineTo(X,yBerge(X-base)+3.8)}
  cx.closePath();cx.fillStyle=R_SABLE2;cx.fill();cx.globalAlpha=1;
  semis(base,22,(i,o,X)=>{
    const y=yBerge(o)+1.5+hsf(i,9)*(yPrairie(o)-yBerge(o)-1);
    cx.globalAlpha=.4+hsf(i,7)*.34;
    pastille(X,y,(.7+hsf(i,11)*1.6)*ech(y),mod(i,3)?"#bfae87":"#a09372");cx.globalAlpha=1})
}
function rPrairie(x0,x1,base){
  const n=44;
  const bande=(dec,col,al)=>{
    cx.globalAlpha=al;cx.beginPath();
    for(let i=0;i<=n;i++){const X=x0+(x1-x0)*i/n;const o=X-base;
      const y=yPrairie(o)+dec+Math.sin(o*.017+dec)*3.4+Math.sin(o*.045)*1.8;
      i?cx.lineTo(X,y):cx.moveTo(X,y)}
    cx.lineTo(x1,H+12);cx.lineTo(x0,H+12);cx.closePath();
    cx.fillStyle=col;cx.fill();cx.globalAlpha=1};
  bande(0,R_V1,1);
  bande(2,R_V2,.8);
  bande(12,R_V1,.95);
  bande(30,R_V3,.45);
  bande(58,R_V1,.5);
  bande(84,R_V3,.6);
  bande(110,R_V4,.5);
  for(let i=0;i<8;i++){
    const o=RZA+i*232+hsh(i,90), X=base+o;
    if(X<-220||X>W+220)continue;
    cx.globalAlpha=.14+.05*Math.sin(tick*.02+i);
    cx.beginPath();
    cx.ellipse(X,yPrairie(o)+36+hsh(i,44),120+hsh(i,60),20,0,0,6.283);
    cx.fillStyle=R_ORC;cx.fill();cx.globalAlpha=1}
  /* le grain de l'herbe : chaque brin a la taille de sa distance */
  semis(base,7,(i,o,X)=>{
    const y=yPrairie(o)+3+hsh(i,104), e=ech(y);
    const v=Math.sin(tick*.05+i*.6)*(1+e*3);
    cx.globalAlpha=.28+e*.30;
    ligne([[X,y],[X+v,y-.28*MET*e]],.7+e*1.5,.3,
          (mod(i,4)===0)?R_V2:((mod(i,4)===1)?R_V3:R_V4));cx.globalAlpha=1})
}

/* =========================================================
   9 · CE QUE LES HOMMES ONT POSE LA
   ========================================================= */
function rPont(base){
  const A=[base+30,yBerge(30)+3], B=[base+214,yLoin(214)-1];
  if(A[0]>W+140||B[0]<-140)return;
  const dx=B[0]-A[0], dy=B[1]-A[1], d=Math.hypot(dx,dy);
  const nx=-dy/d, ny=dx/d;
  const cam=u=>Math.sin(u*3.14159)*16;
  /* la largeur du tablier suit la perspective : large pres, etroit au loin */
  const LG=u=>13*(1-u*.62);
  const P=(u,v)=>{const c=cam(u);return[A[0]+dx*u+nx*(v*LG(u)-c),A[1]+dy*u+ny*(v*LG(u)-c)]};
  cx.globalAlpha=.22;
  for(let i=0;i<10;i++){const q=P(i/9,0);
    cx.fillStyle=R_VERM;cx.fillRect(q[0]-8+Math.sin(tick*.12+i)*2.4,q[1]+6+i*1.5,16,2.4)}
  cx.globalAlpha=1;
  [.28,.55,.8].forEach(u=>{const q=P(u,0);
    ligne([[q[0],q[1]],[q[0]+1.5,q[1]+20*(1-u*.6)]],3.4*(1-u*.5),.5,R_VERMS)});
  const h=[],b=[];
  for(let i=0;i<=14;i++){const u=i/14;h.push(P(u,-1));b.push(P(u,1))}
  forme(h.concat(b.slice().reverse()),.8,R_VERM);
  cx.globalAlpha=.34;
  for(let i=0;i<=14;i++){const u=i/14;ligne([P(u,-1),P(u,1)],.9,.3,R_VERMS)}
  cx.globalAlpha=1;
  [-1,1].forEach((v,s)=>{
    const r=[];
    for(let i=0;i<=14;i++){const u=i/14;const q=P(u,v);r.push([q[0],q[1]-19*(1-u*.55)])}
    ligne(r,2.6,.4,s?R_VERM:R_VERMS);
    for(let i=0;i<=7;i++){const u=i/7;const q=P(u,v);
      ligne([[q[0],q[1]],[q[0],q[1]-20*(1-u*.55)]],2.2*(1-u*.4),.4,s?R_VERM:R_VERMS)}})
}
function rPonton(x,y){
  const e=ech(y), L=2.4*MET*e, ep=.28*MET*e;
  if(L<6)return;
  forme([[x-L/2,y],[x+L/2,y],[x+L/2,y-ep],[x-L/2,y-ep]],.8,R_BOIS);
  cx.globalAlpha=.5;
  for(let i=0;i<7;i++)ligne([[x-L/2+i*L/7,y-ep],[x-L/2+i*L/7,y]],.9,.3,R_BOISS);
  cx.globalAlpha=1;
  for(const d of[-1,0,1])ligne([[x+d*L*.4,y],[x+d*L*.4,y+ep*2]],1.8*tr(e),.5,R_BOISS);
  cx.globalAlpha=.2;cx.fillStyle=R_BOISS;cx.fillRect(x-L*.45,y+ep*2,L*.9,ep*.6);cx.globalAlpha=1
}
function rBarque(x,y,ph){
  const e=ech(y), L=4.5*MET*e;
  if(L<8)return;
  const b=Math.sin(tick*.05+ph)*1.3, u=L/62;
  cx.globalAlpha=.22;cx.fillStyle=R_BOISS;
  for(let i=0;i<5;i++)cx.fillRect(x-24*u+Math.sin(tick*.1+i)*2,y+10*u+i*2.6*u+b,(48-i*7)*u,1.7*u);
  cx.globalAlpha=1;
  forme([[x-31*u,y+b],[x+31*u,y+b],[x+25*u,y+9*u+b],[x-25*u,y+9*u+b]],.8,R_BOIS);
  ligne([[x-28*u,y+b],[x+28*u,y+b]],1.4*tr(u),.4,R_BOISS);
  ligne([[x+11*u,y-2*u+b],[x+26*u,y-32*u+b]],1.8*tr(u),.6,R_BOIS);
  forme([[x-14*u,y-2*u+b],[x+4*u,y-2*u+b],[x+4*u,y-12*u+b],[x-14*u,y-12*u+b]],.7,R_CHAUME)
}
function rLanterne(x,y,e){
  const T=2.2*MET*e/40;                    /* poteau de 2,2 m */
  ligne([[x,y],[x,y-36*T]],1.7*tr(T),.4,R_BOISS);
  ligne([[x,y-36*T],[x+12*T,y-36*T]],1.5*tr(T),.4,R_BOISS);
  const bat=Math.sin(tick*.07+x*.1)*.9;
  ligne([[x+12*T,y-36*T],[x+12*T+bat,y-29*T]],1*tr(T),.3,R_BOISS);
  cx.globalAlpha=.38;pastille(x+12*T+bat,y-23*T,10*T,R_ORC);cx.globalAlpha=1;
  forme([[x+12*T+bat-5.4*T,y-29*T],[x+12*T+bat+5.4*T,y-29*T],
         [x+12*T+bat+6.4*T,y-20*T],[x+12*T+bat-6.4*T,y-20*T]],.5,R_VERM);
  cx.globalAlpha=.85;
  forme([[x+12*T+bat-4.2*T,y-28*T],[x+12*T+bat+4.2*T,y-28*T],
         [x+12*T+bat+4.9*T,y-21*T],[x+12*T+bat-4.9*T,y-21*T]],.4,"#ffeec0");
  cx.globalAlpha=1
}
/* la maison de the : 6,2 m de large, 3,8 m au faite — soit deux fois
   la taille du heros. C'est une batisse, pas une cabane a jouets. */
function rChaya(x,y,e){
  const s=3.8*MET*e/96;                    /* le dessin faisait 96 unites de haut */
  if(s<.12||x<-90*s||x>W+90*s)return;
  const sv=ENCRE, t=tr(s);
  cx.globalAlpha=.16;cx.beginPath();
  cx.ellipse(x,y+4*s,84*s,11*s,0,0,6.283);cx.fillStyle="#2b3d24";cx.fill();cx.globalAlpha=1;
  /* plancher sureleve */
  forme([[x-66*s,y],[x+66*s,y],[x+60*s,y-11*s],[x-60*s,y-11*s]],.8,R_BOIS);
  cx.globalAlpha=.45;
  for(let i=-4;i<=4;i++)ligne([[x+i*14*s,y-11*s],[x+i*15*s,y-1*s]],1.2*t,.3,R_BOISS);
  cx.globalAlpha=1;
  for(const d of[-1,1])ligne([[x+d*47*s,y-2*s],[x+d*45*s,y+9*s]],3*t,.4,R_BOISS);
  forme([[x-42*s,y-11*s],[x+42*s,y-11*s],[x+42*s,y-54*s],[x-42*s,y-54*s]],.8,"#eadcb6");
  cx.globalAlpha=.7;
  for(let i=-3;i<=3;i++)ligne([[x+i*12*s,y-52*s],[x+i*12*s,y-13*s]],1.1*t,.3,R_BOIS);
  ligne([[x-42*s,y-33*s],[x+42*s,y-33*s]],1.1*t,.3,R_BOIS);cx.globalAlpha=1;
  forme([[x-17*s,y-11*s],[x+17*s,y-11*s],[x+17*s,y-45*s],[x-17*s,y-45*s]],.6,"#40342a");
  cx.globalAlpha=.5;pastille(x+2*s,y-24*s,9*s,R_ORANGE);cx.globalAlpha=1;
  forme([[x-19*s,y-45*s],[x+19*s,y-45*s],[x+19*s,y-34*s],[x-19*s,y-34*s]],.6,R_VERM);
  cx.globalAlpha=.5;ligne([[x,y-45*s],[x,y-34*s]],1*t,.3,R_VERMS);cx.globalAlpha=1;
  for(const d of[-1,1])ligne([[x+d*45*s,y-11*s],[x+d*45*s,y-58*s]],3.4*t,.4,R_BOISS);
  ENCRE=R_CHAUME;toiture(x,y-54*s,76*s,42*s,2.0,.16);
  cx.globalAlpha=.30;ENCRE=R_CHAUMES;toiture(x,y-54*s,76*s,12*s,2.0,.16);cx.globalAlpha=1;
  ENCRE=R_CHAUMES;faite(x,y-54*s,76*s,42*s);ENCRE=sv;
  /* banc, wagasa, lanterne, banniere */
  forme([[x-99*s,y-8*s],[x-48*s,y-8*s],[x-48*s,y-15*s],[x-99*s,y-15*s]],.7,R_BOIS);
  forme([[x-97*s,y-15*s],[x-50*s,y-15*s],[x-50*s,y-18*s],[x-97*s,y-18*s]],.5,R_VERM);
  for(const d of[-95,-52])ligne([[x+d*s,y-8*s],[x+d*s,y]],2*t,.4,R_BOISS);
  ligne([[x-73*s,y-15*s],[x-73*s,y-78*s]],2.4*t,.5,R_BOISS);
  cx.globalAlpha=.97;
  const wp=[];
  for(let i=0;i<=10;i++){const u=i/10*2-1;wp.push([x+(-73+u*38)*s,y-72*s+u*u*7*s])}
  wp.push([x-73*s,y-87*s]);
  forme(wp,.6,R_VERM);
  cx.globalAlpha=.26;
  for(let i=0;i<7;i++){const u=(i/6)*2-1;
    ligne([[x-73*s,y-87*s],[x+(-73+u*38)*s,y-72*s+u*u*7*s]],.9*t,.3,R_VERMS)}
  cx.globalAlpha=1;
  rLanterne(x+58*s,y-4*s,e);
  ligne([[x+80*s,y],[x+80*s,y-70*s]],2.4*t,.5,R_BOISS);
  const fl=Math.sin(tick*.06)*2.6;
  forme([[x+80*s,y-68*s],[x+101*s+fl,y-66*s],[x+101*s+fl*.6,y-24*s],[x+80*s,y-26*s]],.7,"#f8f1da");
  cx.globalAlpha=.85;
  for(let i=0;i<3;i++)pastille(x+90*s+fl*.7,y-57*s+i*13*s,2.4*s,R_VERMS);
  cx.globalAlpha=1;
  cx.globalAlpha=.5;
  for(let i=0;i<6;i++){const p=((tick*.42+i*24)%144)/144;
    pastille(x+32*s+Math.sin(p*5+i)*9*s,y-100*s-p*60*s,(2.2+p*6.4)*s,"#ded8c4")}
  cx.globalAlpha=1
}

/* =========================================================
  10 · CE QUI VOLE — six especes de particules
   ========================================================= */
function rParticules(base,ouv){
  /* a · la poussiere doree des epis */
  for(let i=0;i<58;i++){
    const p=((tick*.30+i*61)%420)/420;
    const o=RZA+i*32+hsh(i,40)+p*54, X=base+o;
    if(X<-4||X>W+4)continue;
    const y0=yPrairie(o)+16+hsh(i,74);
    cx.globalAlpha=(.74-p*.68)*ouv;
    pastille(X+Math.sin(tick*.05+i)*9,y0-p*114,.9+hsf(i,5)*1.7,i%3?R_OR:R_ORC)}
  /* b · les petales de cerisier */
  for(let i=0;i<32;i++){
    const p=((tick*.19+i*83)%620)/620;
    const o=RZA+i*58+hsh(i,60)+p*230, X=base+o;
    if(X<-6||X>W+6)continue;
    const y=(yPrairie(o)-108)+p*130+Math.sin(tick*.04+i*1.3)*13;
    const r=tick*.09+i;
    cx.globalAlpha=(.85-p*.5)*ouv;
    const w=2.9*Math.abs(Math.cos(r)), hh=3.1;
    cx.beginPath();cx.ellipse(X,y,Math.max(.7,w),hh,r*.4,0,6.283);
    cx.fillStyle=i%3?R_SAKU:R_SAKUS;cx.fill()}
  /* c · le duvet des chardons */
  for(let i=0;i<20;i++){
    const p=((tick*.11+i*137)%900)/900;
    const o=RZA+i*94+hsh(i,80)+p*300, X=base+o;
    if(X<-8||X>W+8)continue;
    const y=yPrairie(o)+52-p*96+Math.sin(tick*.03+i*2)*16;
    cx.globalAlpha=.5*ouv;
    pastille(X,y,1.1,R_BLANC);
    cx.globalAlpha=.24*ouv;
    for(let k=0;k<6;k++){const a=k*1.05+tick*.02;
      ligne([[X,y],[X+Math.cos(a)*4.4,y+Math.sin(a)*4.4]],.8,.2,R_BLANC)}
    cx.globalAlpha=1}
  /* d · les lucioles, quand le jour baisse */
  for(let i=0;i<24;i++){
    const o=RZA+i*77+hsh(i,70)+Math.sin(tick*.021+i)*46, X=base+o;
    if(X<-8||X>W+8)continue;
    const y=yPrairie(o)+24+hsh(i,52)+Math.cos(tick*.017+i*1.7)*22;
    const b=Math.pow(Math.max(0,Math.sin(tick*.055+i*2.2)),3);
    if(b<.02)continue;
    lueur(X,y,1.5+b*.9,R_LUC,b*.9*ouv)}
  /* e · les libellules au ras de l'eau */
  for(let i=0;i<6;i++){
    const q=tick*.02+i*2.4;
    const o=RZA+i*252+hsh(i,120)+Math.sin(q)*84, X=base+o;
    if(X<-20||X>W+20)continue;
    const y=yFrac(o,.5)-7+Math.cos(q*1.7)*7;
    const ail=Math.sin(tick*.9+i)*3.4;
    cx.globalAlpha=.8*ouv;
    ligne([[X-5,y],[X+6,y]],1.4,.3,"#3c5a58");
    cx.globalAlpha=.4*ouv;
    ligne([[X-1,y],[X-6,y-ail]],1,.3,"#cfe7e0");
    ligne([[X-1,y],[X-6,y+ail]],1,.3,"#cfe7e0");
    ligne([[X+2,y],[X+7,y-ail*.8]],1,.3,"#cfe7e0");
    ligne([[X+2,y],[X+7,y+ail*.8]],1,.3,"#cfe7e0");
    cx.globalAlpha=1}
  /* f · les papillons dans les fleurs */
  for(let i=0;i<11;i++){
    const q=tick*.026+i*1.9;
    const o=RZA+i*168+hsh(i,150)+Math.sin(q)*58, X=base+o;
    if(X<-20||X>W+20)continue;
    const y=yPrairie(o)+30+hsh(i,44)+Math.sin(q*2.3)*14;
    const b=Math.abs(Math.sin(tick*.42+i))*3.6+1.2;
    const c=[R_BLANC,R_JAUNE,R_ORANGE,R_LILAS][i%4];
    cx.globalAlpha=.92*ouv;
    forme([[X,y],[X-b,y-3.6],[X-b*1.2,y+.6]],.4,c);
    forme([[X,y],[X+b,y-3.6],[X+b*1.2,y+.6]],.4,c);
    cx.globalAlpha=1}
}

/* =========================================================
  11 · L'AVANT-PLAN — le repoussoir, tres pres, presque noir
   ========================================================= */
function rAvant(x0,x1,base){
  const a=Math.max(x0,-40), b=Math.min(x1,W+40);
  if(b<=a)return;
  /* l'ombre du bas du cadre */
  const g=cx.createLinearGradient(0,H-34,0,H);
  g.addColorStop(0,"rgba(31,59,28,0)");g.addColorStop(1,"rgba(31,59,28,.24)");
  cx.fillStyle=g;cx.fillRect(a,H-34,b-a,34);
  /* une frange de brins irreguliers — de l'herbe d'un metre, vue de tres pres */
  const dents=(col,al,pas,haut,dh)=>{
    cx.globalAlpha=al;cx.beginPath();cx.moveTo(a,H+18);
    for(let X=a;X<=b;X+=pas){
      const q=Math.round((X-base)/pas);
      const hh=haut*(.25+hsf(q,13)*1.05)+dh*Math.sin(q*.9);
      cx.lineTo(X,H-hh+Math.sin(tick*.04+q)*1.6);
      cx.lineTo(X+pas*.5,H+2)}
    cx.lineTo(b,H+18);cx.closePath();cx.fillStyle=col;cx.fill();cx.globalAlpha=1};
  dents(R_V4,.26,26,25,6);
  dents(R_V5,.36,17,16,4);
  semis(base,265,(i,o,X)=>rGraminee(X,H+20,ech(H+20)*.92,i*2.3,.62));
  semis(base,370,(i,o,X)=>{cx.globalAlpha=.42;
    rRoseau(X,H+16,ech(H+16)*.9,.42,i*1.4,mod(i,2)===0);cx.globalAlpha=1})
}

/* =========================================================
  12 · ASSEMBLAGE
   ========================================================= */
/* [offset, profondeur voulue] — la profondeur fixe la taille, et le sol
   se charge de rattraper si l'arbre tombait dans la riviere. */
const SAULES=[[-330,.60],[150,.52],[700,.46]],
      SAKURAS=[[520,.66],[1120,.58]],
      PINS=[[-140,.50],[900,.44]],
      BRANCHES=[[150,1],[880,-1]];
function poser(o,e){return Math.max(HOR+e*(PIED_S-HOR),yPrairie(o)+4)}

function sceneRepos(sx,complet,ouv){
  const base=sx(0), dec=base-212;
  const x0=sx(RZA), x1=sx(RZB);
  cx.save();cx.beginPath();cx.rect(x0,0,x1-x0,H);cx.clip();

  /* --- le fond --- */
  rCiel(x0,x1);
  rNuages(x0,x1,dec);
  rCrete(x0,x1,.14,166,32,R_MONT3,.5,.0,dec);
  rBrume(x0,x1,168,24,.55);
  rCrete(x0,x1,.24,179,23,R_MONT2,.6,2.7,dec);
  rBrume(x0,x1,181,17,.5);
  rCrete(x0,x1,.40,190,15,R_MONT1,.7,5.3,dec);
  rOiseaux(x0,x1,dec);
  rBrume(x0,x1,194,13,.62);

  /* --- l'autre rive --- */
  rRiveLoin(x0,x1,base);
  rBrume(x0,x1,197,7,.34);

  /* --- l'eau --- */
  rEau(x0,x1,base);
  semis(base,62,(i,o,X)=>{
    const y=yFrac(o,.28+hsf(i,9)*.58);
    rNenuphar(X,y,ech(y)*(.8+hsf(i,7)*.8),i*1.1,mod(i,3)===0)});
  semis(base,48,(i,o,X)=>{
    const y=yLoin(o)+1;
    rRoseau(X,y,ech(y)*(.85+hsf(i,5)*.4),.74,i*1.7,mod(i,4)===0)});

  /* --- ce qui vit dans l'eau --- */
  for(let i=0;i<5;i++){
    const q=tick*.012+i*1.7;
    const o=RZA+180+i*280+Math.sin(q)*120, X=base+o;
    if(X<-30||X>W+30)continue;
    const y=yFrac(o,.36+.3*Math.sin(q*1.6+i));
    rCarpe(X,y,ech(y)*2.4,i*2.1,
           mod(i,3)===0?"#e8722e":(mod(i,3)===1?"#f0f0e2":"#c9502a"))}
  for(let i=0;i<4;i++){
    const p=((tick*.5+i*90)%260)/260;
    const o=RZA+320+i*380, X=base+o;
    if(X<-20||X>W+20||p>.5)continue;
    const y=yFrac(o,.42);
    rRond(X,y,(2+p*26)*ech(y)*1.6,(.5-p)*.9)}

  /* --- la traversee --- */
  rPont(base);
  rPonton(base+380,yBerge(380)+3);
  rBarque(base+452,yFrac(452,.42),1.1);

  /* --- la greve --- */
  rSable(x0,x1,base);
  semis(base,120,(i,o,X)=>{const y=yPrairie(o)-1;
    rCaillou(X,y,ech(y)*(.8+hsf(i,5)*.9))});

  /* --- roseaux, joncs et iris du bord proche --- */
  semis(base,34,(i,o,X)=>{const y=yBerge(o)+2;
    rRoseau(X,y,ech(y)*(.75+hsf(i,7)*.55),.92,i*1.3,mod(i,3)===0)});
  semis(base,72,(i,o,X)=>{const y=yPrairie(o)+1;
    rIris(X,y,ech(y)*(.85+hsf(i,5)*.4),i*2.1,mod(i,3)===0?R_BLEU:R_VIOLET)});

  /* --- la prairie --- */
  rPrairie(x0,x1,base);

  /* --- les arbres : 5 a 9 m, ils crevent le cadre --- */
  PINS.forEach(q=>{const X=base+q[0];if(X<-180||X>W+180)return;
    const y=poser(q[0],q[1]);rPinNoir(X,y,ech(y))});
  SAULES.forEach((q,i)=>{const X=base+q[0];if(X<-280||X>W+280)return;
    const y=poser(q[0],q[1]);rSaule(X,y,ech(y),i*2.2)});
  SAKURAS.forEach((q,i)=>{const X=base+q[0];if(X<-260||X>W+260)return;
    const y=poser(q[0],q[1]);rSakura(X,y,ech(y),i*1.4)});

  /* --- la halte : 6,2 m de large, elle domine le voyageur --- */
  rChaya(base+300,PIED_S-18,ech(PIED_S-18));
  rChaya(base+840,yPrairie(840)+20,ech(yPrairie(840)+20));

  /* --- le tapis : touffes, fougeres, buissons, hampes, graminees, fleurs --- */
  semis(base,26,(i,o,X)=>{
    const y=yPrairie(o)+6+hsh(i,96);
    cx.globalAlpha=.88;
    rToufe(X,y,ech(y),i*.8,mod(i,4)===0?R_V2:(mod(i,4)===1?R_V1:R_V3),5);
    cx.globalAlpha=1});
  semis(base,104,(i,o,X)=>{const y=yPrairie(o)+36+hsh(i,54);
    rFougere(X,y,ech(y)*(.8+hsf(i,7)*.5),i*1.9)});
  semis(base,132,(i,o,X)=>{const y=yPrairie(o)+30+hsh(i,62);
    rBuisson(X,y,ech(y)*(.85+hsf(i,5)*.4),i*1.2,
      mod(i,3)===0?R_ROSE:(mod(i,3)===1?R_JAUNE:R_LILAS))});
  semis(base,86,(i,o,X)=>{const y=yPrairie(o)+18+hsh(i,80);
    rHampe(X,y,ech(y),i*1.6,
      mod(i,3)===0?R_LILAS:(mod(i,3)===1?R_ROSE:R_BLANC))});
  semis(base,42,(i,o,X)=>{const y=yPrairie(o)+10+hsh(i,94);
    rGraminee(X,y,ech(y)*(.85+hsf(i,7)*.4),i*1.7,.96)});
  semis(base,27,(i,o,X)=>{
    const y=yPrairie(o)+8+hsh(i,98), e=ech(y), n=2+mod(i,3);
    for(let k=0;k<n;k++)
      rFleur(X+(k-1)*8*e,y+hsh(i+k*3,7)-3,mod(i+k,6),e,i*.9+k)});

  /* --- ce qui vole --- */
  rParticules(base,ouv);

  /* --- tout pres --- */
  rAvant(x0,x1,base);
  BRANCHES.forEach((b,i)=>{const X=base+b[0];if(X<-280||X>W+280)return;
    rBranche(X,b[1],i*2.1)});

  /* --- un dernier voile de lumiere rasante --- */
  const g=cx.createLinearGradient(0,SOL-24,0,H);
  g.addColorStop(0,"rgba(255,238,192,.18)");g.addColorStop(1,"rgba(255,238,192,0)");
  cx.fillStyle=g;cx.fillRect(x0,SOL-24,x1-x0,H-SOL+24);
  cx.restore()
}

/* Le lieu est peint a part, puis dissous dans le papier par les deux bouts :
   en approchant, la couleur monte du bord de l'ecran au lieu de surgir d'un bloc. */
const cvRepos=document.createElement("canvas");cvRepos.width=W;cvRepos.height=H;
const cxRepos=cvRepos.getContext("2d");
/* On arrondit par quarts : sans cela, deux pixels de largeur en plus
   refaisaient toute la texture du papier. */
function cvPt(e){const r=cv.getBoundingClientRect();
  if(document.getElementById('feuille').classList.contains('pano'))return[(e.clientY-r.top)/r.height*W,(1-(e.clientX-r.left)/r.width)*H];
  return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
function majResolution(force){
  const r=cv.getBoundingClientRect();
  const dpr=window.devicePixelRatio||1;
  const _fc=document.getElementById('feuille').classList;
  const larg=((_fc.contains('pano')||_fc.contains('cine'))?Math.max(r.width,r.height):r.width)||W;
  /* Pendant une capture on peint en pleine finesse meme si la page est
     affichee en petit : la toile peut etre plus grande que la place
     qu'elle occupe a l'ecran, le navigateur la reduit a l'affichage et le
     film, lui, garde les 2040 pixels. Sans cela, filmer sans passer en
     plein ecran donnait du 680 x 330 — la taille de travail du jeu. */
  let k=RES.force?RES.max:Math.min(RES.max,Math.max(1,(larg*dpr)/W));
  k=Math.max(1,Math.round(k*4)/4);
  if(!force&&k===RES.k&&cv.width===Math.round(W*k))return;
  RES.k=k;
  cv.width=Math.round(W*k);cv.height=Math.round(H*k);
  papier(pap,k,"#e8dec5",PAP_J,99);
  papier(papN,k,PAPIER_N,PAP_N,41);
  cvRepos.width=cv.width;cvRepos.height=cv.height;
  cxRepos.setTransform(k,0,0,k,0,0);
  figSECP=null;                          /* le motif d'encre seche suit la toile */
  repere()
}
let RES_att=null;
function resDemander(){clearTimeout(RES_att);RES_att=setTimeout(()=>majResolution(),120)}
addEventListener("resize",resDemander);
["fullscreenchange","webkitfullscreenchange"].forEach(ev=>
  document.addEventListener(ev,()=>setTimeout(()=>majResolution(),60)));

function decorRepos(sx,complet,ouv){
  const vrai=cx;
  cxRepos.clearRect(0,0,W,H);
  cx=cxRepos;
  try{sceneRepos(sx,complet,Math.max(.35,ouv))}finally{cx=vrai}
  const x0=sx(RZA), x1=sx(RZB), F=250;
  cxRepos.save();cxRepos.globalCompositeOperation="destination-out";
  let g=cxRepos.createLinearGradient(x0,0,x0+F,0);
  g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(.55,"rgba(0,0,0,.42)");
  g.addColorStop(1,"rgba(0,0,0,0)");
  cxRepos.fillStyle=g;cxRepos.fillRect(x0-4,0,F+6,H);
  g=cxRepos.createLinearGradient(x1,0,x1-F,0);
  g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(.55,"rgba(0,0,0,.42)");
  g.addColorStop(1,"rgba(0,0,0,0)");
  cxRepos.fillStyle=g;cxRepos.fillRect(x1-F,0,F+6,H);
  cxRepos.restore();
  cx.drawImage(cvRepos,0,0,W,H);
  borne(sx(-60),PIED_S+8,44,"repos")
}

