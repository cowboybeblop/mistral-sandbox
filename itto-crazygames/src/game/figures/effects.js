/* ---------- effets ---------- */
function trainee(x,y,a0,a1,r,e){       /* croissant laisse par la lame */
  cx.beginPath();
  for(let i=0;i<=12;i++){const a=a0+(a1-a0)*i/12;
    const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;i?cx.lineTo(px,py):cx.moveTo(px,py)}
  for(let i=12;i>=0;i--){const a=a0+(a1-a0)*i/12,rr=r-7*e;
    cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}
  cx.closePath();cx.fillStyle=ENCRE;cx.globalAlpha=.28;cx.fill();cx.globalAlpha=1
}
function entaille(x,y,e,ph){           /* estafilade sur l'ennemi touche */
  const a=-.72+ph*.22,l=34*e;
  cx.globalAlpha=.85;
  ligne([[x-Math.cos(a)*l,y-Math.sin(a)*l],[x,y],
         [x+Math.cos(a)*l*.85,y+Math.sin(a)*l*.85]],3.4-ph,1.5);
  cx.globalAlpha=.7;
  for(let i=0;i<5;i++)tache(x+jx(20*e),y+jx(18*e),.9+Math.random()*2.1,.6,ROUGE);
  cx.globalAlpha=1
}
function halo(x,y,rx,ry){             /* lueur en lavis : on voit a travers */
  for(let k=6;k>=1;k--){
    const f=k/6;
    cx.globalAlpha=.10;
    cx.beginPath();
    for(let i=0;i<=26;i++){const a=i/26*Math.PI*2;
      const px=x+Math.cos(a)*(rx*f+jx(1.8)), py=y+Math.sin(a)*(ry*f+jx(1.8));
      i?cx.lineTo(px,py):cx.moveTo(px,py)}
    cx.closePath();cx.fillStyle=PAPIER_J;cx.fill()}
  cx.globalAlpha=1
}
function fantome(x,y,s,ph){            /* petite ame en veille, elle regarde */
  const b=Math.sin(ph*.13)*2.4;
  const pts=[];
  for(let i=0;i<=14;i++){const a=Math.PI+i/14*Math.PI;
    pts.push([x+Math.cos(a)*8*s,y+b+Math.sin(a)*9*s])}
  for(let k=4;k>=0;k--){const u=k/4;
    pts.push([x-8*s+u*16*s,y+b+9*s+Math.sin(ph*.2+u*5)*2.4*s+(k%2?3*s:0)])}
  cx.globalAlpha=.72;forme(pts,.8);cx.globalAlpha=1;
  cx.globalAlpha=.9;
  tache(x-3.2*s,y+b-2*s,1.5*s,.4,PAPIER_N);
  tache(x+3.2*s,y+b-2*s,1.5*s,.4,PAPIER_N);
  cx.globalAlpha=1
}
function ombre(x,y,r,a){               /* ombre portee, allongee vers la gauche */
  cx.save();cx.globalAlpha=a;cx.fillStyle=ENCRE;
  cx.beginPath();cx.ellipse(x-r*.35,y,r,r*.26,0,0,7);cx.fill();
  cx.globalAlpha=a*.42;
  cx.beginPath();cx.moveTo(x-r*.5,y-2);cx.lineTo(x-r*3.4,y+r*.20);
  cx.lineTo(x-r*3.4,y+r*.30);cx.lineTo(x-r*.4,y+3);cx.closePath();cx.fill();
  cx.restore()
}

