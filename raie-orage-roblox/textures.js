// Dessine les planches d'images animees a partir des pinceaux de scene.js, sur fond transparent
const feuilles={};
// halo court seulement : le grand halo vient du Bloom de Roblox (et ferait des marches avec 256 couleurs)
lueur=function(d,src,k){d.save();d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation='destination-over';d.filter='blur(7px)';d.globalAlpha=Math.min(1,.7*k);d.drawImage(src,0,0);d.restore()};
function feuille(nom,cols,rows,cw,ch){const c=can(cols*cw,rows*ch);feuilles[nom]=c;const g=c.getContext('2d');
 return (i,w,h,f,ox=0,oy=0)=>{ // cellule i : w x h studs, centree sur (ox,oy)
  const z=Math.min(1270/w,628/h);force={x:ox,y:oy,z,r:0};camera(0);net(M);monde(M);f(M);
  const [cx,cy]=ecran(ox,oy),t=can(cw,ch),q=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(main,cx-w*z/2,cy-h*z/2,w*z,h*z,0,0,cw,ch);
  // bord fondu : aucune coupure nette ni bavure entre cellules
  q.globalCompositeOperation='destination-in';q.filter='blur(4px)';q.fillStyle='#000';q.fillRect(9,9,cw-18,ch-18);
  g.drawImage(t,i%cols*cw,Math.floor(i/cols)*ch)}}
// ---- la raie, 18 images
function dessinRaie(c,s,b,t,mode){ // mode 0 montee, 1 vol, 2 plongee
 const r={x:0,y:0,a:0,s,b,e:1.02},fl=mode==1?[0,-1.7]:[0,3.2],n=mode==1?0:4,pas=mode==2?1.9:1.6;
 masque(m=>{m.filter='blur(9px)';for(let i=n;i>=0;i--){m.save();m.globalAlpha=i?.5-.08*i:1;m.translate(0,-i*pas);m.scale(1.07,1.07);raiePath(m,s,b);m.fill();m.lineWidth=1.3;m.stroke();trait(m,queue(t),u=>.9*(1-u)+.2,'#fff');m.restore()}});
 flamme(c,'mag',{t,amp:135,ero:.6,ech:62,flux:fl,lueur:.35,seuil:[.16,.34,.8,.98]});
 masque(m=>{m.filter='blur(6px)';for(let i=n?3:0;i>=0;i--){m.save();m.globalAlpha=i?.42:1;m.translate(0,-i*pas*.8);raiePath(m,s,b);m.lineWidth=1.5;m.stroke();if(!i)m.fill();m.restore()}});
 flamme(c,'cyan',{t,amp:78,ero:.5,ech:46,flux:fl,lueur:.5});calque(c,q=>raieCorps(q,r,t),.15)}
const R=[feuille('raie1',3,3,341,341),feuille('raie2',3,3,341,341)];
const IMG=[[.30,-7,0],[.33,-7.4,0],[.38,-7.6,0],[.46,-7,0],[.72,-3,0],[.98,3.2,1],[1.08,4.8,1],
 [1.05,2.4,1],[1.04,1.4,1],[1.04,.8,1],[1.03,.6,1],[1.03,1.0,1],[1.04,1.8,1],[.82,-1.5,2],[.52,-5.4,2],[.42,-6.6,2],[.38,-7.2,2],[.36,-7.5,2]];
IMG.forEach(([s,b,m],i)=>R[Math.floor(i/9)](i%9,40,40,c=>dessinRaie(c,s,b,.13+i*.0667*(m==1?1:1),m),0,-6));
// ---- explosion, 12 images
const X=feuille('explosion',3,4,341,256);
for(let i=0;i<12;i++){const a=[.0,.04,.09,.15,.22,.3,.39,.49,.6,.71,.82,.94][i];X(i,50,37.5,c=>{const cy=1.2,k=ph(a,0,.95),Rr=mix(6,14.5,out(ph(a,0,.3)))+k*1.5,fo=1-ph(a,.38,1.02)**1.2,tq=a;
  const bo=(m,r,h)=>{m.globalAlpha=fo;m.beginPath();m.ellipse(0,cy+r*.3*h,r,r*h,0,0,TAU);m.fill()};c.save();c.beginPath();c.rect(-90,-.3,180,90);c.ellipse(0,-.3,Rr*1.1,Rr*.12,0,0,TAU);c.clip();
  masque(m=>{m.filter='blur(26px)';bo(m,Rr*1.02,.86)});flamme(c,'mag',{t:tq,amp:170,ero:.6+k*.5,ech:86,flux:[0,-2.4],centre:[0,cy],lueur:.4,seuil:[.12,.3,.72,.96]});
  masque(m=>{m.filter='blur(20px)';bo(m,Rr*.86,.84)});flamme(c,'encre',{t:tq,amp:140,ero:.55+k*.6,ech:74,flux:[0,-2.8],centre:[0,cy],seuil:[.16,.26,.5,.8]});
  masque(m=>{m.filter='blur(14px)';bo(m,Rr*.7,.82);m.globalCompositeOperation='destination-out';const v=ph(a,.12,.7);if(v>0){m.globalAlpha=1;m.beginPath();m.ellipse(0,cy+1,Rr*.72*out(v),Rr*.62*out(v),0,0,TAU);m.fill()}m.globalCompositeOperation='destination-over';m.fillStyle='#000';m.globalAlpha=1;m.fillRect(-99,-99,299,299)});
  flamme(c,'cyan',{t:tq,amp:120,ero:.6+k*.5,ech:60,flux:[0,-3.4],centre:[0,cy],lueur:.7});c.restore()},0,15.5)}
// ---- colonne de jaillissement, 8 images
const K=feuille('colonne',4,2,256,512);
for(let i=0;i<8;i++){const kc=[.03,.12,.24,.38,.52,.66,.8,.92][i],tq=i*.0667;K(i,19,38,c=>{const h=[13,22,29,32,32,32,32,32][i],w=mix(5.6,2.2,kc),f=1-kc**3;
  masque(m=>{m.globalAlpha=f;m.filter='blur(10px)';poly(m,[[-w*1.25,0],[-w*.55,h*.5],[-w*.25,h],[w*.15,h],[w*.6,h*.5],[w*1.25,0]],'#fff')});flamme(c,'encre',{t:tq,amp:100,ero:.55,ech:70,flux:[0,-4],seuil:[.12,.24,.5,.8]});
  masque(m=>{m.globalAlpha=f;m.filter='blur(8px)';for(let q=0;q<6;q++){const a=q/6*TAU+tq*8,p=[];for(let j=0;j<=16;j++){const u=j/16;p.push([Math.cos(a+u*4)*w*(1.05-u*.6),u*h])}trait(m,p,u=>.85*(1-u*.7),'#fff')}});flamme(c,'cyan',{t:tq,amp:66,ero:.7,ech:44,flux:[0,-5],lueur:.55})},0,17)}
// ---- peint a plat sur le sol (vu du dessus) : ombre, tourbillon, flaque, onde
const G=feuille('sol',2,2,512,512);
G(0,34,34,c=>calque(c,q=>{raiePath(q,.95,-2.5);q.lineJoin='round';q.lineWidth=2.1;q.strokeStyle=P.cyan;q.stroke();q.lineWidth=1;q.strokeStyle=P.blanc;q.stroke();q.fillStyle=P.encre;q.fill();trait(q,queue(.3,9),u=>.7*(1-u)+.1,P.cyan);trait(q,queue(.3,9),u=>.45*(1-u),P.encre)},.4),0,-2);
G(1,30,30,c=>calque(c,q=>{for(let i=0;i<20;i++){const a=i/20*TAU+hs(i),r=mix(4.5,13.6,hs(i,2)),p=[];for(let j=0;j<=20;j++){const u=j/20,ra=r*(1-u*.34);p.push([Math.cos(a-u*1.5)*ra,Math.sin(a-u*1.5)*ra])}const co=i%3==0?P.mag:i%3==1?P.cyan:P.encre2;trait(q,p,effile(.5),co);if(i%3!=2)trait(q,p,effile(.19),P.blanc)}},.45));
G(2,30,30,c=>{masque(m=>{m.filter='blur(12px)';m.beginPath();m.arc(0,0,11.5,0,TAU);m.fill()});flamme(c,'encre',{t:.4,amp:110,ero:.5,ech:90,flux:[0,-.3],centre:[0,0],seuil:[.2,.34,.6,.8]});calque(c,q=>{for(let i=0;i<5;i++)for(let j=0;j<3;j++){const a=j*2.1+i*1.3,r=2+i*1.9,p=arc(0,0,r,r,a,a+1.5);trait(q,p,effile(.34),(i+j)%3==1?P.mag:P.cyan);trait(q,p,effile(.12),P.blanc)}},.5)});
G(3,30,30,c=>calque(c,q=>{for(let j=0;j<5;j++){const u=j*TAU/5+hs(j,3)*.4,p=arc(0,0,12.6,12.6,u,u+mix(1.15,1.6,hs(j,1)),40);trait(q,p,effile(1.25),j%2?P.mag:P.encre3);trait(q,p,effile(.85),j%2?P.magc:P.cyan);trait(q,p,effile(.38),P.blanc)}},.5));
// ---- petites images
const Q=feuille('petits',4,4,256,256);
for(let i=0;i<4;i++)Q(i,6,6,c=>{masque(m=>{m.filter='blur(26px)';m.beginPath();m.arc(0,0,1.7,0,TAU);m.fill()});flamme(c,'cyan',{t:i*.11,amp:16,ero:.6,ech:15,flux:[0,-2.4],centre:[0,0],lueur:.6})});
for(let i=0;i<4;i++)Q(4+i,20,20,c=>calque(c,q=>eclair(q,hs(i)*4-2,9,hs(i,2)*4-2,-9,i*7+3,.3,4,[P.encre3,i%2?P.mag:P.cyan,P.blanc]),.6));
for(let i=0;i<3;i++)Q(8+i,8,8,c=>{const l=[];for(let j=0;j<11;j++){const w=j/11*TAU,r=mix(.75,1.25,hs(j,i));l.push([Math.cos(w)*1.75,Math.sin(w)*.95-.2+hs(j,i+4)*.4,r])}l.push([0,.2,1.6]);fumee(c,l,[P.encre,'#625b9e','#9790cc','#9790cc']);c.fillStyle='#c6c0ec';for(const [x,y,r] of l.filter(v=>v[1]>.25)){c.beginPath();c.arc(x-.22*r,y+.3*r,r*.55,0,TAU);c.fill()}});
Q(11,20,20,c=>calque(c,q=>{etoile(q,0,0,9.3,2.4,15,5,P.encre3);etoile(q,0,0,8.3,2,15,5,P.cyan);etoile(q,0,0,6.6,1.5,15,5,P.blanc)},.5));
Q(12,20,20,c=>calque(c,q=>{for(let i=0;i<7;i++){const a=i/7*TAU,ra=mix(4.5,8.8,hs(i,1)),p=[];for(let j=0;j<=14;j++){const w=j/14;p.push([Math.cos(a-w*1.1)*ra*(1+w*.12),Math.sin(a-w*1.1)*ra*(1+w*.12)])}trait(q,p,effile(.55),i%3?P.encre3:'#6a1fc0');trait(q,p,effile(.4),i%3?P.cyan:P.mag);trait(q,p,effile(.17),P.blanc)}},.4));
Q(13,20,20,c=>calque(c,q=>{const p=arc(-3.5,-3.5,11.5,11.5,-.12,Math.PI/2+.12,40);trait(q,p,effile(1.5),P.encre3);trait(q,p,effile(1.2),P.cyan);trait(q,p,effile(.55),P.blanc)},.4),1,1);
Q(14,4,4,c=>calque(c,q=>{poly(q,[[0,1.5],[.8,0],[0,-1.5],[-.8,0]],P.cyan);poly(q,[[0,1],[.45,0],[0,-1],[-.45,0]],P.blanc)},.7));
Q(15,12,12,c=>{masque(m=>{m.filter='blur(9px)';trait(m,[[0,-5],[0,0],[0,4]],k=>.4+2.2*k**1.3,'#fff')});flamme(c,'cyan',{t:.3,amp:50,ero:.8,ech:34,flux:[0,2.4],lueur:.5})});
// ---- plein ecran : lignes de vitesse, image d'impact
const E2=feuille('ecran',1,2,1024,512);
{const c=can(1024,512),q=c.getContext('2d');for(let i=0;i<80;i++){const a=i/80*TAU+hs(i,3)*.1,r0=mix(270,400,hs(i,4)),w=mix(1.5,9,hs(i,6)**2),s=Math.sin(a),k=Math.cos(a);poly(q,[[512+k*r0*1.35,256+s*r0*.72],[512+k*1100-s*w,256+s*1100+k*w],[512+k*1100+s*w,256+s*1100-k*w]],i%4?'rgba(232,251,255,.85)':'rgba(13,6,40,.8)')}feuilles.ecran.getContext('2d').drawImage(c,0,0);}
{force={x:0,y:8.5,z:23,r:.04};camera(0);const c=M;net(c);c.fillStyle=P.encre;c.fillRect(0,0,W,H);const o=ecran(0,3);for(let i=0;i<46;i++){const a=i/46*TAU+hs(i,7)*.12,w=mix(6,46,hs(i,8)**1.6),s=Math.sin(a),k=Math.cos(a),d=mix(60,190,hs(i,9));poly(c,[[o[0]+k*d,o[1]+s*d],[o[0]+k*1500-s*w,o[1]+s*1500+k*w],[o[0]+k*1500+s*w,o[1]+s*1500-k*w]],i%5?'#f6fbff':P.cyan)}
 monde(c);c.fillStyle='#f6fbff';c.fillRect(-90,-40,220,39.6);etoile(c,0,2.4,17,5.5,15,4,P.encre,.85);etoile(c,0,2.4,13.5,4.2,15,4,'#fff',.85);etoile(c,0,2.4,8,2.4,11,8,P.cyan,.85);c.save();c.translate(-1,5);c.rotate(-2.95);raiePath(c,.36,-7.5);c.fillStyle=P.encre;c.fill();c.strokeStyle='#fff';c.lineWidth=.3;c.stroke();c.restore();
 feuilles.ecran.getContext('2d').drawImage(main,0,60,1280,640,0,512,1024,512)}
window.pretT=true;
