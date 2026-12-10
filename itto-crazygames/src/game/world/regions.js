/* ---------- les mondes ---------- */
/* Chaque monde fournit son ciel, ses cretes, son sol, son avant-plan
   et son bestiaire. La route reste le monde de depart. */

function dents(pts,op,base){            /* crete anguleuse, pour les terres d'oni */
  cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]+jx(1.4));
  for(let i=1;i<pts.length;i++)cx.lineTo(pts[i][0],pts[i][1]+jx(1.4));
  cx.lineTo(pts[pts.length-1][0],base);cx.lineTo(pts[0][0],base);cx.closePath();
  cx.fillStyle=lav(op);cx.fill()
}
function arbreMort(x,y,e){
  ligne([[x,y],[x+2*e,y-16*e],[x-2*e,y-32*e]],3.2*e,.9);
  ligne([[x-1*e,y-24*e],[x-12*e,y-32*e],[x-18*e,y-30*e]],2*e,1.2);
  ligne([[x-1*e,y-28*e],[x+11*e,y-38*e],[x+16*e,y-36*e]],1.8*e,1.2);
  ligne([[x-2*e,y-32*e],[x-6*e,y-44*e]],1.5*e,1.2)
}
function rocher(x,y,e){
  forme([[x-14*e,y],[x-10*e,y-13*e],[x-2*e,y-20*e],[x+8*e,y-15*e],
         [x+15*e,y-4*e],[x+12*e,y]],1.6)
}
function braise(x,y,r){cx.globalAlpha=.5;tache(x,y,r,1.1,"#a8413a");cx.globalAlpha=1}
function faille(x,y,l){                 /* fissure rougeoyante au sol */
  ligne([[x,y],[x+l*.4,y+3],[x+l*.7,y-2],[x+l,y+2]],2.2,1.6,"#a8413a")
}
function pieuOs(x,y,h){
  forme([[x-3,y],[x-2,y-h*.7],[x-4,y-h],[x+1,y-h*.9],[x+4,y-h*.6],[x+3,y]],1.3)
}

function mortAuSol(x,y,s,d){          /* ronin tombe : tete, torse, deux bras, deux jambes */
  const P=(u,v)=>[x+u*s*d,y+v*s];
  /* jambe allongee, puis jambe repliee : le hakama s'evase aux chevilles */
  forme(tube([P(-3,-7),P(-16,-4),P(-31,-2)],[6.2*s,5.4*s,7.4*s]),1.2);
  forme(tube([P(-3,-8),P(-15,-13),P(-26,-8)],[5.6*s,4.8*s,6.6*s]),1.2);
  /* bassin et torse, legerement de trois quarts */
  forme([P(-6,-13),P(3,-15),P(6,-6),P(-8,-2)],1.2);
  forme(tube([P(2,-11),P(11,-13),P(19,-11)],[7.4*s,7*s,5.6*s]),1.2);
  /* ceinture */
  cx.globalAlpha=.55;ligne([P(2,-16),P(4,-4)],2.4*s,.9);cx.globalAlpha=1;
  /* bras rejete au-dessus de la tete, main ouverte */
  forme(tube([P(15,-14),P(25,-19),P(34,-16)],[3.6*s,3*s,2.3*s]),1.1);
  tache(P(35,-16)[0],P(35,-16)[1],2.5*s,.7);
  /* bras replie sous le corps */
  forme(tube([P(12,-8),P(19,-4),P(25,-5)],[3.2*s,2.7*s,2.2*s]),1.1);
  tache(P(26,-5)[0],P(26,-5)[1],2.2*s,.7);
  /* nuque, tete de profil tournee vers le sol, chignon defait */
  forme(tube([P(19,-12),P(23,-14)],[3.2*s,2.8*s]),.8);
  tache(P(25,-14)[0],P(25,-14)[1],4.7*s,.6);
  tache(P(21,-18)[0],P(21,-18)[1],2.6*s,.5);
  ligne([P(20,-18),P(13,-21),P(6,-20)],1.35*s,1.2);
  /* le sabre lache, a portee de main */
  cx.globalAlpha=.85;
  ligne([P(33,-14),P(46,-9)],1.9*s,1.0);
  ligne([P(31,-15),P(35,-14)],3*s,.7);
  cx.globalAlpha=1
}
function sabrePlante(x,y,e,incl){
  cx.save();cx.translate(x,y);cx.rotate(incl);
  lame(0,0,-Math.PI/2,44*e,e);
  cx.restore()
}
function nobori(x,y,h,dechire){         /* banniere de guerre, souvent en lambeaux */
  ligne([[x,y],[x,y-h]],2.2,.7);
  ligne([[x-2,y-h],[x+16,y-h]],1.8,.6);
  const pts=[];
  for(let k=0;k<=5;k++){const u=k/5;
    pts.push([x+3+Math.sin(tick*.09+u*3)*(1.5+u*3),y-h+6+u*(h*.62)])}
  for(let k=5;k>=0;k--){const u=k/5;
    const w=dechire?(13-u*7):13;
    pts.push([x+3+w+Math.sin(tick*.09+u*3)*(1.5+u*3),y-h+6+u*(h*.62)])}
  forme(pts,1.1)
}
function mareSang(x,y,rx,ry){           /* mer de sang : nappe puis coeur plus sombre */
  cx.globalAlpha=.30;
  cx.beginPath();
  for(let i=0;i<=26;i++){const a=i/26*Math.PI*2;
    const px=x+Math.cos(a)*(rx+jx(rx*.16)), py=y+Math.sin(a)*(ry+jx(ry*.22));
    i?cx.lineTo(px,py):cx.moveTo(px,py)}
  cx.closePath();cx.fillStyle="#a8413a";cx.fill();
  cx.globalAlpha=.46;
  cx.beginPath();
  for(let i=0;i<=20;i++){const a=i/20*Math.PI*2;
    const px=x+Math.cos(a)*(rx*.52+jx(rx*.1)), py=y+Math.sin(a)*(ry*.52+jx(ry*.14));
    i?cx.lineTo(px,py):cx.moveTo(px,py)}
  cx.closePath();cx.fill();cx.globalAlpha=1
}
function corbeaux(){
  for(let i=0;i<4;i++){
    const p=((tick*.9+i*180)%1400)/1400;
    const x=-40+p*760, y=52+i*17+Math.sin(p*6+i)*9;
    const o=Math.sin(tick*.5+i*1.3)*4;
    cx.globalAlpha=.45;
    ligne([[x-6,y+o],[x,y],[x+6,y+o]],1.3,.6);cx.globalAlpha=1}
}

/* --- donnees des trois mondes --- */
const CRETE_O1=[[0,152],[70,96],[140,150],[210,84],[280,146],[350,100],[420,140],
                [490,88],[560,148],[620,110],[680,152]];
const CRETE_O2=[[0,172],[86,124],[170,170],[256,112],[340,164],[430,126],[520,168],
                [600,132],[680,172]];
const CRETE_G1=[[0,158],[130,142],[260,152],[390,138],[520,150],[680,158]];
const CRETE_G2=[[0,176],[120,164],[250,172],[380,160],[510,170],[680,176]];

