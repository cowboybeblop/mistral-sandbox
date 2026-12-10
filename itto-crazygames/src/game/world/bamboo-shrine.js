/* ---------- 竹林 · la forêt de bambous et son sanctuaire ---------- */

function bambouT(x,y,h,w,op,ph){
  cx.globalAlpha=op;
  const on=Math.sin(tick*.045+ph)*(2.2+h*.013);
  forme([[x-w,y],[x-w+on*.35,y-h*.45],[x-w*.72+on*.8,y-h*.8],[x-w*.6+on,y-h],
         [x+w*.6+on,y-h],[x+w*.72+on*.8,y-h*.8],[x+w-on*.35+on,y-h*.45],[x+w,y]],.9);
  for(let k=1;k<=5;k++){                 /* noeuds */
    const u=k/6, yy=y-h*u, dx=on*u*.9, ww=w*(1-u*.18)+2.4;
    forme([[x-ww+dx,yy],[x+ww+dx,yy],[x+ww+dx,yy+3.4],[x-ww+dx,yy+3.4]],.6)}
  for(let k=0;k<4;k++){                  /* feuilles */
    const u=.46+k*.14, yy=y-h*u, d=(k%2)?1:-1, dx=on*u*.9;
    forme([[x+dx,yy],[x+d*(15+k*3)+dx,yy-8-k],[x+d*(31+k*4)+dx,yy-4-k],[x+d*(15+k*2)+dx,yy+3]],1.2)}
  cx.globalAlpha=1
}
function rais(x0,y0,l,w,op){             /* rayon qui perce la canopee */
  cx.globalAlpha=op;
  forme([[x0,y0],[x0+w,y0],[x0+w-l*.52,y0+l],[x0-l*.52,y0+l]],1.6,PAPIER_J);
  cx.globalAlpha=1
}
function shide(x,y,s){                   /* papier plie du shimenawa */
  forme([[x-3.4*s,y],[x+3.4*s,y],[x+3.4*s,y+5*s],[x-.6*s,y+5*s],
         [x-.6*s,y+10*s],[x+4.4*s,y+10*s],[x+4.4*s,y+15*s],[x-3.4*s,y+15*s]],.5,PAPIER_J)
}
function toro(x,y,s){                    /* lanterne de pierre */
  forme([[x-10*s,y],[x+10*s,y],[x+7.6*s,y-6*s],[x-7.6*s,y-6*s]],1.1);
  ligne([[x,y-5*s],[x,y-19*s]],4.6*s,.8);
  forme([[x-11.5*s,y-19*s],[x+11.5*s,y-19*s],[x+9*s,y-25*s],[x-9*s,y-25*s]],1.0);
  forme([[x-8.4*s,y-25*s],[x+8.4*s,y-25*s],[x+8.4*s,y-37*s],[x-8.4*s,y-37*s]],1.0);
  cx.fillStyle=PAPIER_J;cx.fillRect(x-4.6*s,y-35*s,9.2*s,8.4*s);
  cx.globalAlpha=.45;tache(x,y-31*s,7*s,1.2,"#b0872f");cx.globalAlpha=1;
  forme([[x-15*s,y-37*s],[x+15*s,y-37*s],[x+9.4*s,y-47*s],[x-9.4*s,y-47*s]],1.3);
  forme([[x-16.5*s,y-37*s],[x-13*s,y-40*s],[x-15*s,y-35*s]],.8);
  forme([[x+16.5*s,y-37*s],[x+13*s,y-40*s],[x+15*s,y-35*s]],.8);
  tache(x,y-49*s,3.2*s,.6)
}
function toriiPierre(x,y,w,h){
  const R="#a8413a";
  forme([[x-w*.5,y],[x-w*.5+10,y],[x-w*.5+8.5,y-h],[x-w*.5+1.5,y-h]],1.1,R);
  forme([[x+w*.5-10,y],[x+w*.5,y],[x+w*.5-1.5,y-h],[x+w*.5-8.5,y-h]],1.1,R);
  forme([[x-w*.80,y-h+2],[x+w*.80,y-h+2],[x+w*.70,y-h+13],[x-w*.70,y-h+13]],1.3,R);
  forme([[x-w*.86,y-h-1],[x+w*.86,y-h-1],[x+w*.80,y-h+3],[x-w*.80,y-h+3]],.9,R);
  forme([[x-w*.5,y-h+22],[x+w*.5,y-h+22],[x+w*.5,y-h+30],[x-w*.5,y-h+30]],1,R);
  ligne([[x-w*.42,y-h+40],[x,y-h+50],[x+w*.42,y-h+40]],5,1.2);
  [-.30,-.10,.10,.30].forEach(u=>shide(x+u*w,y-h+44+Math.abs(u)*16,.95))
}
function templeBois(x,y,s){
  for(let i=0;i<3;i++)                    /* marches */
    forme([[x-32*s-i*6,y-i*4.5],[x+32*s+i*6,y-i*4.5],
           [x+32*s+i*6,y-4.5-i*4.5],[x-32*s-i*6,y-4.5-i*4.5]],.7);
  forme([[x-46*s,y-13],[x+46*s,y-13],[x+42*s,y-22],[x-42*s,y-22]],1.1);
  for(let i=-3;i<=3;i++)ligne([[x+i*13*s,y-13],[x+i*13*s,y-4]],1.6,.6);
  mur(x,y-22,31*s,36*s);
  for(const d of[-1,1])ligne([[x+d*26*s,y-24],[x+d*26*s,y-56*s]],3,.6);
  porte(x,y-22,10.5*s,25*s,1);
  toiture(x,y-22-36*s,54*s,32*s,.70,.30);
  mur(x,y-22-36*s-30*s,17*s,13*s);
  toiture(x,y-22-36*s-43*s,32*s,22*s,.70,.32);
  ligne([[x,y-22-36*s-63*s],[x,y-22-36*s-76*s]],2.8,.5);
  tache(x,y-22-36*s-79*s,3.4,.6);
  ligne([[x-24*s,y-22-36*s+4],[x,y-22-36*s+11],[x+24*s,y-22-36*s+4]],5,1.2);
  [-.55,-.18,.18,.55].forEach(u=>shide(x+u*30*s,y-22-36*s+8+Math.abs(u)*6,.9));
  forme([[x-13*s,y-22],[x+13*s,y-22],[x+13*s,y-36],[x-13*s,y-36]],.9);
  for(let i=0;i<6;i++)ligne([[x-10*s+i*4*s,y-36],[x-10*s+i*4*s,y-30]],1.2,.5);
  ligne([[x,y-22-36*s+11],[x,y-40]],1.4,.9)
}
function dalles(x0,x1,y){
  for(let i=0;x0+i*26<x1;i++){
    const x=x0+i*26, d=(i%2)?3:-2;
    cx.globalAlpha=.30;
    forme([[x,y+d],[x+19,y-1+d],[x+21,y+7+d],[x+2,y+8+d]],1.4);
    cx.globalAlpha=1}
}

