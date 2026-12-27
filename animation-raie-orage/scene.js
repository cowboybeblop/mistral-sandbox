// RAIE D'ORAGE : animation 2D dessinee par le code. Tout est une fonction du temps.
const W=1280,H=720,TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ph=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const out=k=>1-(1-k)**3,inn=k=>k*k*k,dx=k=>k*k*(3-2*k),back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2;
const hs=(i,k=0)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s)};
const key=(t,ks)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<ks[i][0]){const e=ks[i][2]||dx;return mix(ks[i-1][1],ks[i][1],e(ph(t,ks[i-1][0],ks[i][0])))}return ks[ks.length-1][1]};
const T={charge:.45,frappe:1.12,ombre:1.2,sous:1.6,jaillit:1.98,sommet:2.75,plonge:3.5,impact:3.72,eclate:3.85,fin:6.4};
const P={encre:'#0d0628',encre2:'#1f1160',encre3:'#3a2aa8',cyan:'#2fd0ff',clair:'#a8f4ff',blanc:'#f4ffff',mag:'#c04bff',magc:'#f0b4ff'};
const X0=-13,XC=17; // lanceur, cibles
const can=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const main=document.getElementById('c');main.width=W;main.height=H;const M=main.getContext('2d');

/* ---------- camera ---------- */
let cam;
let force=null;window.forcer=f=>force=f;
function camera(t){if(force)return cam={...force,r:0};
 let x=key(t,[[0,0],[.45,-3],[1.05,-9.5],[1.2,-8,inn],[1.62,10,inn],[1.95,16],[2.6,14],[3.5,13],[3.72,12.5,inn],[4.55,6],[6.4,1.5]]);
 let y=key(t,[[0,6.5],[1.05,4.2],[1.2,4.6],[1.7,5],[1.96,4.6],[2.6,22,out],[3.5,23.6],[3.71,7.5,inn],[4.55,8],[6.4,7]]);
 let z=key(t,[[0,24],[.5,25],[1.08,46],[1.2,34,out],[1.62,30],[1.95,38],[2.5,19.5,out],[3.5,22],[3.72,24,inn],[3.84,26],[4.13,18.5,out],[6.4,23]]);
 let r=key(t,[[0,0],[1.08,-.035],[1.2,.02],[1.95,.03],[2.6,-.05],[3.5,-.07],[3.72,.05,inn],[4.5,0]]);
 const s=(a,f,d)=>t>=a?f*(1-ph(t,a,a+d))**2:0;
 const f=s(T.frappe,.5,.3)+s(T.jaillit,.8,.45)+s(T.impact,.5,.12)+s(T.eclate,1.5,.7)+.09*ph(t,T.sous,T.jaillit)*(t<T.jaillit);
 const q=Math.floor(t*30);x+=(hs(q,1)-.5)*f*1.6;y+=(hs(q,2)-.5)*f*1.6;r+=(hs(q,3)-.5)*f*.02;
 return cam={x,y,z,r}}
function monde(c,par=1){const z=mix(20,cam.z,par);c.setTransform(1,0,0,1,W/2,H*.56);c.rotate(cam.r);c.scale(z,-z);c.translate(-cam.x*par,-mix(7,cam.y,par))}
const net=c=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.clearRect(0,0,c.canvas.width,c.canvas.height)};

/* ---------- passe shader : masque -> flamme peinte en aplats ---------- */
const gc=can(),gl=gc.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true});
const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 u;uniform sampler2D m;uniform float t,amp,ero,ech,mode;uniform vec2 flux,centre,ori;uniform vec4 seuil;uniform vec3 c0,c1,c2,c3;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.3)*.3+n(p*4.3+3.1)*.15;}
void main(){vec2 px=(u-ori)*vec2(1280.,720.)/ech;vec2 d=length(flux)>0.?normalize(flux):vec2(0,-1);vec2 q;
 if(mode<.5){vec2 s=vec2(-d.y,d.x);q=vec2(dot(px,s),dot(px,d)*.34-t*length(flux));}
 else{vec2 r=(u-centre)*vec2(1280.,720.)/ech;q=vec2((atan(r.y,r.x)+3.2)*4.5,length(r)*.3-t*length(flux));}
 float a=fb(q*1.0),b=fb(q*1.0+vec2(19.7,5.1));
 vec2 w=(vec2(a,b)-.5)*amp/vec2(1280.,720.);if(mode<.5)w-=d*(a-.35)*amp*1.1/vec2(1280.,720.);
 else{vec2 r=normalize((u-centre)*vec2(1280.,720.)+.01);w-=r*(a-.35)*amp*1.2/vec2(1280.,720.);}
 float v=texture2D(m,u+w).r;v-=ero*(fb(q*1.9+31.)-.25)*(1.-v*.55);
 float e=.022;vec4 k=smoothstep(seuil-e,seuil+e,vec4(v));
 vec3 c=c0;c=mix(c,c1,k.y);c=mix(c,c2,k.z);c=mix(c,c3,k.w);gl_FragColor=vec4(c*k.x,k.x);}`));
gl.linkProgram(pr);gl.useProgram(pr);const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
const un={};for(const k of ['t','amp','ero','ech','mode','flux','centre','ori','seuil','c0','c1','c2','c3'])un[k]=gl.getUniformLocation(pr,k);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const PAL={cyan:['#123c9c','#1f9cff','#8cf0ff','#ffffff'],encre:['#2a1c8c','#150a40','#0b0524','#07031a'],mag:['#4a1390','#a83cff','#f3a8ff','#ffffff'],poudre:['#4a4270','#7d74a6','#b9b2d8','#ece8ff']};
const mc=can(),mk=mc.getContext('2d');
function masque(f){net(mk);mk.fillStyle='#000';mk.fillRect(0,0,W,H);monde(mk);mk.fillStyle=mk.strokeStyle='#fff';mk.globalCompositeOperation='lighter';f(mk)}
const ecran=(x,y)=>{const c=Math.cos(cam.r),s=Math.sin(cam.r),a=(x-cam.x)*cam.z,b=-(y-cam.y)*cam.z;return[W/2+a*c-b*s,H*.56+a*s+b*c]};
function flamme(dest,pal,o){ // o: t, amp, ero, ech, flux, centre(monde), seuil, lueur
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mc);const z=cam.z/22,or=ecran(0,0);
 gl.uniform1f(un.t,o.t);gl.uniform1f(un.amp,(o.amp??60)*z);gl.uniform1f(un.ero,o.ero??.5);gl.uniform1f(un.ech,(o.ech??46)*z);gl.uniform1f(un.mode,o.centre?1:0);
 const f=o.flux||[0,-1];gl.uniform2f(un.flux,...f);const c=o.centre?ecran(...o.centre):[0,0];gl.uniform2f(un.centre,c[0]/W,c[1]/H);gl.uniform2f(un.ori,or[0]/W,or[1]/H);
 gl.uniform4f(un.seuil,...(o.seuil||[.13,.27,.48,.74]));PAL[pal].forEach((h,i)=>gl.uniform3f(un['c'+i],...rgb(h)));
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
 dest.save();dest.setTransform(1,0,0,1,0,0);dest.globalAlpha=o.alpha??1;dest.drawImage(gc,0,0);
 dest.restore();if(o.lueur)lueur(dest,gc,o.lueur)}
function lueur(d,src,k){d.save();d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation='screen';d.filter='blur(14px)';d.globalAlpha=.6*k;d.drawImage(src,0,0);d.filter='blur(40px)';d.globalAlpha=.55*k;d.drawImage(src,0,0);d.restore()}

/* ---------- pinceaux ---------- */
function trait(c,pts,l,col){ // trait effile. l(k)=demi-largeur
 const g=[],d=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let x=b[0]-a[0],y=b[1]-a[1];const m=Math.hypot(x,y)||1,w=l(i/(n-1));x/=m;y/=m;g.push([pts[i][0]-y*w,pts[i][1]+x*w]);d.unshift([pts[i][0]+y*w,pts[i][1]-x*w])}
 poly(c,g.concat(d),col)}
function poly(c,p,col){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(col)c.fillStyle=col;c.fill()}
const effile=w=>k=>w*Math.sin(Math.PI*cl(k*.94+.03))**.8;
function arc(cx,cy,rx,ry,a,b,n=36){const r=[];for(let i=0;i<=n;i++){const u=mix(a,b,i/n);r.push([cx+Math.cos(u)*rx,cy+Math.sin(u)*ry])}return r}
function eclairPts(x1,y1,x2,y2,g,amp){let p=[[x1,y1],[x2,y2]];for(let e=0;e<5;e++){const q=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),o=(hs(g*7.7+e*31+i,e)-.5)*L*amp;const nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,k=mix(.35,.65,hs(g+i,e+9));q.push([mix(a[0],b[0],k)+nx*o,mix(a[1],b[1],k)+ny*o],b)}p=q}return p}
function eclair(c,x1,y1,x2,y2,g,w,br=3,cols=[P.encre3,P.cyan,P.blanc]){
 const p=eclairPts(x1,y1,x2,y2,g,.62),f=k=>1-.75*k;const B=[[p,w]];
 for(let i=0;i<br;i++){const s=p[Math.floor(mix(5,24,hs(g,i+40)))],an=Math.atan2(y2-y1,x2-x1)+(hs(g,i+50)-.5)*2.2,L=Math.hypot(x2-x1,y2-y1)*mix(.18,.42,hs(g,i+60));B.push([eclairPts(s[0],s[1],s[0]+Math.cos(an)*L,s[1]+Math.sin(an)*L,g+i*3.3,.6),w*.5])}
 [[2.1,cols[0]],[1.35,cols[1]],[.6,cols[2]]].forEach(([m,col])=>B.forEach(([q,l])=>trait(c,q,k=>l*m*f(k),col)))}
function etoile(c,x,y,R,r,n,g,col,sy=1){const p=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+(hs(g,i)-.5)*.16,k=i%2?r*mix(.8,1.2,hs(g,i+9)):R*mix(.45,1,hs(g,i+5)**.8);p.push([x+Math.cos(a)*k,y+Math.sin(a)*k*sy])}poly(c,p,col)}
function fumee(c,L,cols){ // nuage de dessin anime : ombre, corps, lumiere. L=[x,y,r]
 [[1.0,0,0,cols[0],.16],[1,0,0,cols[1],0],[.8,-.14,.2,cols[2],0],[.46,-.3,.4,cols[3],0]].forEach(([k,ox,oy,col,b])=>{c.fillStyle=col;for(const [x,y,r] of L){c.beginPath();c.arc(x+ox*r,y+oy*r,r*k+b*Math.min(1,r),0,TAU);c.fill()}})}

/* ---------- decor peint (une seule fois) ---------- */
const D={};
function decor(){const S=20,mkc=(x0,y0,x1,y1)=>{const c=can((x1-x0)*S,(y1-y0)*S),g=c.getContext('2d');g.setTransform(S,0,0,-S,-x0*S,y1*S);return{c,g,x0,y0,x1,y1}};
 let L=D.ciel=mkc(-50,-8,60,56),g=L.g;['#8f6fd0','#7558c4','#5b48b4','#4439a0','#332d8c','#262476','#1b1b60','#13134c'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.moveTo(-50,60);g.lineTo(60,60);const y=[-8,7.5,10,13,17,22,29,38][i];for(let x=60;x>=-50;x--)g.lineTo(x,y+Math.sin(x*.17+i*2)*.7+Math.sin(x*.41+i)*.3);g.fill()});
 for(let i=0;i<230;i++){const x=mix(-50,60,hs(i,1)),y=mix(15,56,hs(i,2)),r=mix(.04,.13,hs(i,3)**3);g.fillStyle=hs(i,4)>.8?'#ffe6ff':'#cfe6ff';g.beginPath();g.moveTo(x,y+r*2.4);g.lineTo(x+r*.6,y);g.lineTo(x,y-r*2.4);g.lineTo(x-r*.6,y);g.fill()}
 // lune geante
 const [lx,ly,lr]=[4.2,19.5,8.6];[[1.42,'#4a4cc0',.35],[1.22,'#6a7ae0',.4],[1.08,'#a9c4ff',.5]].forEach(([k,c,a])=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.arc(lx,ly,lr*k,0,TAU);g.fill()});g.globalAlpha=1;
 g.fillStyle='#eaf4ff';g.beginPath();g.arc(lx,ly,lr,0,TAU);g.fill();g.save();g.clip();g.fillStyle='#c3d6fb';g.beginPath();g.arc(lx,ly,lr*1.02,0,TAU);g.arc(lx-1.6,ly+1.2,lr*.98,0,TAU,true);g.fill();
 for(const [a,b,r] of [[-3,2.5,1.7],[2.4,4,1.1],[3.6,-1.4,2],[-1.4,-3.8,1.35],[-5.3,-1,.9],[.6,.6,.7],[5.6,3.2,.8]]){g.fillStyle='#b4c9f5';g.beginPath();g.arc(lx+a,ly+b,r,0,TAU);g.fill();g.fillStyle='#d6e4ff';g.beginPath();g.arc(lx+a+.18*r,ly+b-.2*r,r*.82,0,TAU);g.fill()}g.restore();
 L=D.nuages=mkc(-60,-4,80,40);g=L.g;const nu=(x,y,n,e,s,co)=>{const l=[];for(let i=0;i<n;i++){const k=i/(n-1)*2-1;l.push([x+k*e,y+(1-k*k)*e*.22*hs(s,i+3),e*mix(.12,.26,hs(s,i))*(1-.5*k*k)])}g.save();g.beginPath();g.rect(-60,y-e*.07,140,60);g.clip();fumee(g,l,co);g.restore()};
 const c1=['#3b3594','#4d46ae','#6a62cc','#948ce6'],c2=['#5a4bb0','#7a66c8','#a48ae0','#d4bcf6'];nu(-30,17,16,13,1,c1);nu(36,15,17,14,2,c1);nu(62,23,14,11,5,c1);nu(-44,26,12,9,7,c1);nu(-14,10.5,15,10,3,c2);nu(24,9.6,16,11,4,c2);nu(52,10,16,10,6,c2);nu(-42,9.6,16,11,8,c2);
 L=D.mer=mkc(-70,-6,90,24);g=L.g;['#3f5ed0','#3450bc','#2a42a4','#22358c'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(-70,-6,160,[14,12.9,11.6,10][i]-.4)});
 for(let i=0;i<260;i++){const y=mix(3.4,7.5,hs(i,1)),x=i<110?mix(-6,10,hs(i,2)):mix(-70,90,hs(i,2)),w=mix(.3,1.8,hs(i,3))*(8.6-y)*.35;g.fillStyle=i<110?'#cfe4ff':'#5a7ce4';trait(g,[[x-w,y],[x,y+.03],[x+w,y]],effile(.055),g.fillStyle)}
 const ile=(x,l,h,s,a,b)=>{const p=[[x-l,7.4]];for(let i=0;i<=14;i++){const k=i/14*2-1;p.push([x+k*l*.94,7.4+h*(1-Math.abs(k)**1.7)*mix(.6,1,hs(s,i))])}p.push([x+l,7.4]);poly(g,p,a);poly(g,p.map(([u,v])=>[mix(x-l*.18,u,.72),7.4+(v-7.4)*.8]),b)};
 ile(-34,13,7.5,3,'#2c2a7c','#3a389a');ile(38,17,10,5,'#2c2a7c','#3a389a');ile(68,12,6,6,'#2c2a7c','#3a389a');ile(-62,9,5,8,'#2c2a7c','#3a389a');
 L=D.sol=mkc(-60,-16,80,14);g=L.g;const herbe=(y,c,a,s)=>{g.fillStyle=c;g.beginPath();g.moveTo(-60,-16);for(let x=-60;x<=80;x+=.45){const v=y+Math.sin(x*.23+s)*.28;g.lineTo(x,v);g.lineTo(x+.2,v+a*hs(x*2.2,s))}g.lineTo(80,-16);g.fill()};
 herbe(3.55,'#17356e',.55,1);herbe(3.15,'#1f5a86',.5,2);herbe(2.35,'#27749a',.3,3);
 g.fillStyle='#7f7bb4';g.beginPath();g.moveTo(-60,-16);for(let x=-60;x<=80;x+=1)g.lineTo(x,1.75+Math.sin(x*.4)*.13);g.lineTo(80,-16);g.fill();
 for(let r=0;r<9;r++){const y0=1.6-r*(1+r*.24),y1=1.6-(r+1)*(1+(r+1)*.24)+.12,w=4+r*.9;for(let i=-22;i<24;i++){const x=i*w+(r%2)*w/2+hs(i,r)*.4,sk=.12*(y1-y0),h=hs(i*3,r+20);g.fillStyle=['#a09cd0','#938fc6','#aba7da'][Math.floor(h*3)];const j=.1+.03*r;poly(g,[[x+j,y0],[x+w-j,y0],[x+w-j+sk,y1+j],[x+j+sk,y1+j]]);g.fillStyle='#c4c0ec';poly(g,[[x+j,y0],[x+w-j,y0],[x+w-j-.1,y0-.1-.02*r],[x+j+.1,y0-.1-.02*r]]);if(h>.72){g.fillStyle='#6f6aa8';trait(g,[[x+w*.3,y0-.1],[x+w*.42,mix(y0,y1,.4)],[x+w*.36,mix(y0,y1,.8)]],effile(.06),'#6f6aa8')}}}
 for(let i=0;i<120;i++){const x=mix(-60,80,hs(i,31)),y=1.75+Math.sin(x*.4)*.13;for(let j=0;j<4;j++)poly(g,[[x+j*.17,y-.1],[x+j*.17+.16,y-.1],[x+j*.17+(hs(i,j)-.4)*.6,y+mix(.35,.8,hs(i,j+5))]],j%2?'#2f86a4':'#3fa3b4')}
 // palmiers
 const palm=(x,h,s,k)=>{const p=[];for(let i=0;i<=12;i++){const u=i/12;p.push([x+Math.sin(u*1.5)*k,2.4+u*h])}trait(g,p,u=>mix(.5,.26,u)+.09,P.encre);trait(g,p,u=>mix(.5,.26,u),'#4a3c84');trait(g,p.map(([a,b],i)=>[a-.12,b]),u=>mix(.22,.1,u),'#6f5cac');const [tx,ty]=p[12];
  for(const [o,co] of [[.12,P.encre],[0,'#1f6a88']])for(let i=0;i<9;i++){const a=i/8*Math.PI*1.25-.4,L=mix(3.2,4.6,hs(s,i)),q=[];for(let j=0;j<=10;j++){const u=j/10;q.push([tx+Math.cos(a)*L*u,ty+Math.sin(a)*L*u*.75-2.6*u*u])}trait(g,q,u=>(.42*Math.sin(Math.PI*(u*.9+.08))+o)*(j=>1)(0),i%2&&!o?'#2a86a0':co)}};
 palm(-29,9,1,2.4);palm(-25,6.5,2,-1.8);palm(41,10,3,-2.6);palm(46,7.5,4,2);
}
function plan(L,par){monde(M,par);M.save();M.scale(1,-1);M.drawImage(L.c,L.x0,-L.y1,L.x1-L.x0,L.y1-L.y0);M.restore()}

/* ---------- personnages : avatar en blocs dessine a plat, contour encre ---------- */
const I=[1,0,0,0,1,0,0,0,1],mm=(a,b)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return r};
const mv=(a,v)=>[0,1,2].map(i=>a[i*3]*v[0]+a[i*3+1]*v[1]+a[i*3+2]*v[2]),ad=(a,b)=>a.map((x,i)=>x+b[i]);
const rx=a=>{a*=TAU/360;const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,-s,0,s,c]},ry=a=>{a*=TAU/360;const c=Math.cos(a),s=Math.sin(a);return[c,0,s,0,1,0,-s,0,c]},rz=a=>{a*=TAU/360;const c=Math.cos(a),s=Math.sin(a);return[c,-s,0,s,c,0,0,0,1]};
const eul=([x,y,z])=>mm(ry(y),mm(rz(z),rx(x)));
const OS=[['bas',0,'racine',[0,-.8,0],[0,0,0],[2,.5,1],'pant'],['torse','bas','taille',[0,.2,0],[0,.8,0],[2,1.6,1],'haut'],['tete','torse','cou',[0,1.58,0],[0,.6,0],[1.25,1.2,1.2],'peau'],
['bdh','torse','epD',[1.45,1.35,0],[0,-.4,0],[.9,1.15,.95],'manche'],['bdb','bdh','coD',[0,-.9,0],[0,-.5,0],[.86,1.1,.9],'peau'],['bgh','torse','epG',[-1.45,1.35,0],[0,-.4,0],[.9,1.15,.95],'manche'],['bgb','bgh','coG',[0,-.9,0],[0,-.5,0],[.86,1.1,.9],'peau'],
['jdh','bas','haD',[.5,-.18,0],[0,-.46,0],[.95,1,.97],'pant'],['jdb','jdh','geD',[0,-.92,0],[0,-.52,0],[.92,1.1,.93],'botte'],['jgh','bas','haG',[-.5,-.18,0],[0,-.46,0],[.95,1,.97],'pant'],['jgb','jgh','geG',[0,-.92,0],[0,-.52,0],[.92,1.1,.93],'botte']];
const HEROS={peau:['#ffd9b4','#f0b088','#b87468'],haut:['#4a58c8','#303a9c','#1f2468'],manche:['#4a58c8','#303a9c','#1f2468'],pant:['#5a5470','#3a3452','#241e3a'],botte:['#c89a58','#8c5f3c','#573a30'],cheveu:['#f4f6ff','#b9c4ee'],trait:P.encre};
const BANDIT=(a)=>({peau:['#e8b48c','#c88860','#8c5448'],haut:a?['#d8544a','#a83440','#6c2038']:['#d89a3c','#a8682c','#6c3c28'],manche:a?['#f0e4d8','#c4b4b8','#84749c']:['#f0e4d8','#c4b4b8','#84749c'],pant:['#5a4c44','#3c302e','#261c24'],botte:['#4a4048','#302830','#1c1620'],bandeau:a?'#8c1f34':'#5c2f1c',trait:P.encre});
function perso(c,o){ // o:{x,y,pose,sens,rot,cols,yeux,heros}
 const beta=26*TAU/360,cb=Math.cos(beta),sb=Math.sin(beta),al=.17,m={},po=o.pose||{};
 const R0=eul(po.tourne||[0,0,0]),haut=3+(po.baisse||0);
 const pj=v=>{let f=-v[2],d=v[0]*cb+f*sb,x=f*cb-v[0]*sb,y=v[1]*Math.cos(al)-d*Math.sin(al);x*=o.sens;if(o.rot){const a=o.rot,cy=2.6,Y=y-cy,q=x*Math.cos(a)-Y*Math.sin(a);y=x*Math.sin(a)+Y*Math.cos(a)+cy;x=q}return[o.x+x,o.y+y,d]};
 const B=[];for(const [n,pa,j,c0,ce,ta,co] of OS){const p=pa?m[pa]:{R:R0,p:[0,haut,0]};const R=mm(p.R,j&&po[j]?eul(po[j]):I),pv=ad(p.p,mv(p.R,c0)),ct=ad(pv,mv(R,ce));m[n]={R,p:pv};
  // la base du repere enfant est le pivot
  B.push({n,R,ct,ta,co,d:pj(ct)[2]})}
 const F=b=>{const r=[],[a,h,p]=b.ta.map(x=>x/2);for(const [nx,cs,k] of [[[0,1,0],[[-a,h,-p],[a,h,-p],[a,h,p],[-a,h,p]],0],[[0,-1,0],[[-a,-h,-p],[a,-h,-p],[a,-h,p],[-a,-h,p]],2],[[0,0,-1],[[-a,-h,-p],[a,-h,-p],[a,h,-p],[-a,h,-p]],0.5],[[0,0,1],[[-a,-h,p],[a,-h,p],[a,h,p],[-a,h,p]],2],[[1,0,0],[[a,-h,-p],[a,-h,p],[a,h,p],[a,h,-p]],1],[[-1,0,0],[[-a,-h,-p],[-a,-h,p],[-a,h,p],[-a,h,-p]],2]]){const w=mv(b.R,nx),dep=(w[0]*cb-w[2]*sb)*Math.cos(al)+w[1]*Math.sin(al);if(dep>.01)r.push([cs.map(q=>pj(ad(b.ct,mv(b.R,q)))),w,k])}return r};
 B.sort((a,b)=>a.d-b.d);c.lineJoin='round';
 const sil=()=>{for(const b of B)for(const [q] of F(b)){c.beginPath();q.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fill();c.stroke()}};
 const T0=B.find(b=>b.n=='tete'),tl=v=>pj(ad(T0.ct,mv(T0.R,v)));
 const meches=o.heros?[[-.6,.3,.62,-.9,.1,1.5,.5],[.62,.2,.6,.95,-.1,1.55,.5],[0,.55,.6,.1,.9,1.75,.6],[-.4,.6,.2,-.7,1.5,.7,.5],[.4,.6,.2,.75,1.6,.75,.55],[0,.6,-.1,.15,1.75,.1,.55],[-.45,.6,-.5,-.6,1.15,-1.1,.42],[.45,.6,-.5,.6,1.2,-1.15,.42],[0,.6,-.6,-.1,.95,-1.35,.4]]:[];
 const mech=(e)=>meches.forEach(([a,b,d,a2,b2,d2,w],i)=>{const v=Math.sin((o.t||0)*9+i)*.05,p=tl([a-w,b,d]),q=tl([a+w,b,d]),r=tl([a,b,d+w]),s=tl([a2+v,b2,d2]);if(e){for(const g of [[p,q,s],[q,r,s],[p,r,s]]){c.beginPath();g.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fill();c.stroke()}}else{poly(c,[p,r,s],o.cols.cheveu[1]);poly(c,[q,r,s],o.cols.cheveu[1]);poly(c,[p,q,s],o.cols.cheveu[0])}});
 c.save();if(o.alpha!=null)c.globalAlpha=o.alpha;
 // echarpe derriere le personnage
 if(o.heros){const n=pj(ad(m.cou?m.cou.p:m.tete.p,mv(m.torse.R,[0,.0,.3])));for(const [k,w,cc] of [[0,.42,P.mag],[1,.34,'#8a2ee0']]){const p=[];for(let i=0;i<=16;i++){const u=i/16,tt=(o.t||0)*(o.vent||5);p.push([n[0]-o.sens*u*(4.6+k*.6)*(o.long||1),n[1]+.1-k*.25+Math.sin(tt-u*6+k*1.4)*.75*u*(o.long||1)+u*(o.leve||.3)])}trait(c,p,u=>w*(1-.45*u)+.1,P.encre);trait(c,p,u=>w*(1-.45*u),cc);trait(c,p.map(([x,y])=>[x,y+.12]),u=>w*.32*(1-u),P.magc)}}
 c.fillStyle=c.strokeStyle=o.flash?P.blanc:o.cols.trait;c.lineWidth=.26;sil();if(o.heros)mech(1);
 if(o.silh){c.fillStyle=o.silh;c.strokeStyle=o.silh;c.lineWidth=.02;sil();if(o.heros)mech(1);c.restore();return m}
 for(const b of B){const cs=o.cols[b.co];for(const [q,w,k] of F(b)){c.beginPath();q.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();const li=w[1]*.6-w[2]*.5+w[0]*.15;c.fillStyle=li>.35?cs[0]:li>-.12?cs[1]:cs[2];c.fill();c.strokeStyle=o.cols.trait;c.lineWidth=.07;c.stroke();
   if(b.n=='torse'&&w&&k==.5&&o.heros){const g=v=>pj(ad(b.ct,mv(b.R,v)));poly(c,[g([-.3,.8,-.51]),g([.3,.8,-.51]),g([.12,-.8,-.51]),g([-.12,-.8,-.51])],'#f0b088');poly(c,[g([-1,-.55,-.51]),g([1,-.55,-.51]),g([1,-.8,-.51]),g([-1,-.8,-.51])],'#f2c44c')}
   if(b.n=='torse'&&k==1&&o.heros){const g=v=>pj(ad(b.ct,mv(b.R,v)));poly(c,[g([1.01,-.55,-.5]),g([1.01,-.55,.5]),g([1.01,-.8,.5]),g([1.01,-.8,-.5])],'#c8923c')}}
  if(b.n=='tete'){const f=v=>tl([v[0],v[1],-.61]),ey=o.yeux||'#1a1238';if(F(b).some(q=>q[2]==.5)){for(const s of [-1,1]){if(o.ko){for(const g of [[-.13,.13],[.13,-.13]])trait(c,[f([s*.3-.13,g[0]+.0]),f([s*.3+.13,g[1]])],()=>.035,'#1a1238')}else{poly(c,[f([s*.3-.13,-.22]),f([s*.3+.13,-.22]),f([s*.3+.13,.12]),f([s*.3-.13,.12])],ey);if(o.lum)poly(c,[f([s*.3-.06,-.12]),f([s*.3+.06,-.12]),f([s*.3+.06,.06]),f([s*.3-.06,.06])],P.blanc);trait(c,[f([s*.12,.18]),f([s*.5,o.colere===0?.24:.36])],()=>.045,'#1a1238')}}trait(c,[f([-.16,-.4]),f([.2,o.ko?-.4:-.36])],()=>.03,'#5a2434')}
   if(o.cols.bandeau){for(const [q] of F({...b,ct:ad(b.ct,mv(b.R,[0,.42,0])),ta:[1.32,.42,1.28]}))poly(c,q,o.cols.bandeau)}if(o.heros)mech(0)}}
 c.restore();return {m,pj}}
const POSES={idle:{taille:[-4,-8,0],cou:[2,6,0],epD:[-8,0,8],coD:[22,0,0],epG:[12,0,-8],coG:[26,0,0],haD:[-14,0,3],geD:[-10,0,0],haG:[16,0,-3],geG:[-14,0,0],baisse:-.1},
 charge:{taille:[14,-46,0],cou:[-6,40,0],epD:[-70,0,36],coD:[96,0,0],epG:[76,0,-12],coG:[20,0,0],haD:[-34,0,6],geD:[-34,0,0],haG:[52,0,-6],geG:[-66,0,0],baisse:-.72},
 saut:{taille:[20,-40,0],cou:[-18,30,0],epD:[165,0,20],coD:[50,0,0],epG:[60,0,-30],coG:[30,0,0],haD:[-20,0,6],geD:[-80,0,0],haG:[70,0,-6],geG:[-95,0,0],baisse:1.5},
 frappe:{tourne:[-14,0,0],taille:[-62,24,0],cou:[52,-14,0],epD:[72,0,0],coD:[10,0,0],epG:[-64,0,-30],coG:[20,0,0],haD:[-12,0,10],geD:[-88,0,0],haG:[104,0,-8],geG:[-92,0,0],baisse:-1.42},
 leve:{taille:[14,-16,0],cou:[20,8,0],epD:[158,0,-6],coD:[10,0,0],epG:[-26,0,-34],coG:[34,0,0],haD:[-22,0,8],geD:[-16,0,0],haG:[30,0,-8],geG:[-34,0,0],baisse:-.28},
 abat:{tourne:[-6,0,0],taille:[-34,34,0],cou:[26,-26,0],epD:[34,0,-26],coD:[8,0,0],epG:[-52,0,-36],coG:[24,0,0],haD:[-46,0,8],geD:[-22,0,0],haG:[58,0,-8],geG:[-70,0,0],baisse:-.85},
 calme:{taille:[2,-14,0],cou:[-6,-24,0],epD:[-4,0,10],coD:[14,0,0],epG:[-2,0,-8],coG:[12,0,0],haD:[-6,0,5],geD:[-4,0,0],haG:[8,0,-5],geG:[-8,0,0],baisse:-.03},
 peur:{taille:[12,0,0],cou:[-26,0,0],epD:[40,0,50],coD:[60,0,0],epG:[40,0,-50],coG:[60,0,0],haD:[20,0,8],geD:[-30,0,0],haG:[-6,0,-8],geG:[-20,0,0],baisse:-.2},
 vol:{taille:[26,20,0],cou:[26,0,0],epD:[130,0,50],coD:[20,0,0],epG:[100,0,-60],coG:[30,0,0],haD:[40,0,14],geD:[-60,0,0],haG:[-20,0,-14],geG:[-50,0,0],baisse:0}};
const mp=(a,b,k)=>{const r={};for(const n of new Set([...Object.keys(a),...Object.keys(b)])){const u=a[n],v=b[n];if(n=='baisse')r[n]=mix(u||0,v||0,k);else{const p=u||[0,0,0],q=v||[0,0,0];r[n]=p.map((x,i)=>mix(x,q[i],k))}}return r};
const suite=(t,ks)=>{let r=POSES[ks[0][1]];if(t<=ks[0][0])return r;for(let i=1;i<ks.length;i++){if(t<ks[i][0])return mp(POSES[ks[i-1][1]],POSES[ks[i][1]],(ks[i][2]||dx)(ph(t,ks[i-1][0],ks[i][0])))}return POSES[ks[ks.length-1][1]]};

/* ---------- la raie ---------- */
function raiePath(c,s,b,on){ // tete vers +y, demi-envergure 15*s, b = courbure des pointes
 const cote=e=>{const X=15*s;return{X,tip:[e*X,-1.5+b],a:on}};c.beginPath();c.moveTo(0,5.6);
 for(const e of [1]){c.quadraticCurveTo(.9,5.5,1.5,6.0);c.bezierCurveTo(1.7,7.6,2.7,8.4,3.0,8.2);c.bezierCurveTo(2.9,7.2,2.8,6.2,3.3,5.0);c.bezierCurveTo(6*s+1,4.6+b*.12,11*s,3.2+b*.5,15*s,-1.5+b);c.bezierCurveTo(11*s,-.6+b*.45,8*s,-2.2+b*.1,5.6*s+.4,-4.4);c.bezierCurveTo(3.6*s+.4,-5.4,2.2,-5.4,1.3,-7.4);c.lineTo(0,-8.4)}
 c.lineTo(-1.3,-7.4);c.bezierCurveTo(-2.2,-5.4,-3.6*s-.4,-5.4,-5.6*s-.4,-4.4);c.bezierCurveTo(-8*s,-2.2+b*.1,-11*s,-.6+b*.45,-15*s,-1.5+b);c.bezierCurveTo(-11*s,3.2+b*.5,-6*s-1,4.6+b*.12,-3.3,5.0);c.bezierCurveTo(-2.8,6.2,-2.9,7.2,-3.0,8.2);c.bezierCurveTo(-2.7,8.4,-1.7,7.6,-1.5,6.0);c.quadraticCurveTo(-.9,5.5,0,5.6);c.closePath()}
const queue=(t,L=17)=>{const p=[];for(let i=0;i<=20;i++){const u=i/20;p.push([Math.sin(t*6-u*5)*1.7*u,-7.6-u*L])}return p};
function etatRaie(t){if(t<T.jaillit-.02||t>=T.eclate)return null;
 const y=key(t,[[T.jaillit-.02,-9],[T.sommet-.12,24.5,k=>1-(1-k)**2.4],[T.plonge-.12,25.6],[T.plonge,27],[T.impact,5,k=>k**1.8]]);
 const x=key(t,[[T.jaillit,XC-2],[T.sommet,13.2],[T.plonge,12.6],[T.impact,XC-1.5,k=>k**1.6]]);
 const a=key(t,[[T.jaillit,.12],[T.sommet-.1,-.10],[T.plonge-.16,-.02],[T.plonge+.05,-2.7,inn],[T.impact,-2.86]]);
 const s=key(t,[[T.jaillit,.30],[2.32,.42],[T.sommet-.1,1.08,back],[T.plonge-.2,.98],[T.plonge,.7],[T.plonge+.08,.4],[T.impact,.36]]);
 const b=key(t,[[T.jaillit,-7],[2.32,-7.5],[T.sommet-.16,4.6,out],[T.sommet+.1,1.2],[T.plonge-.14,2.8],[T.plonge+.03,-6],[T.impact,-7.5]]);
 return{x,y,a,s,b,e:1.02}}
function pose_(c,r){c.translate(r.x,r.y);c.rotate(r.a);c.scale(r.e,r.e)}
function raieCorps(c,r,t){c.save();pose_(c,r);trait(c,queue(t),u=>.62*(1-u)+.16,P.cyan);trait(c,queue(t),u=>.5*(1-u)+.03,P.encre);
 raiePath(c,r.s,r.b);c.lineJoin='round';c.strokeStyle=P.cyan;c.lineWidth=.75;c.stroke();c.strokeStyle=P.blanc;c.lineWidth=.32;c.stroke();c.fillStyle=P.encre;c.fill();c.save();c.clip();
 const X=r.s;c.fillStyle=P.encre2;for(const e of [1,-1]){c.beginPath();c.moveTo(e*1.2,4.6);c.bezierCurveTo(e*(6*X+1),3.6+r.b*.12,e*11*X,2+r.b*.5,e*14.6*X,-1.7+r.b);c.bezierCurveTo(e*10*X,.8+r.b*.5,e*5*X,-.6,e*2.6,-3.4);c.closePath();c.fill()}
 c.fillStyle=P.encre3;for(const e of [1,-1]){c.beginPath();c.moveTo(e*3.4,4.5);c.bezierCurveTo(e*(6*X+1),4.1+r.b*.12,e*11*X,2.8+r.b*.5,e*14.8*X,-1.5+r.b);c.bezierCurveTo(e*10*X,2+r.b*.5,e*6*X,3+r.b*.1,e*3.4,3.5);c.closePath();c.fill()}
 // marques lumineuses
 const pu=.75+.25*Math.sin(t*14);for(const e of [1,-1]){for(let i=0;i<5;i++){const y=2.7-i*1.15;trait(c,[[e*(1.0+.1*i),y],[e*(1.9),y-.18],[e*(2.7-.18*i),y-.75]],effile(.24),P.cyan);trait(c,[[e*(1.0+.1*i),y],[e*(1.9),y-.18],[e*(2.7-.18*i),y-.75]],effile(.11),P.blanc)}
  for(let i=0;i<3;i++){const k=.36+i*.19,x=e*15*X*k,y=mix(2.4,-1.2,k)+r.b*k*k*.75,l=1.5-.3*i;const q=[[x-e*l*X,y+l*.55],[x,y+.1],[x+e*.25*X,y-l*.95]];trait(c,q,effile(.34*pu),P.mag);trait(c,q,effile(.14),P.magc)}}
 c.restore();for(const e of [1,-1]){poly(c,[[e*2.05,5.0],[e*3.15,5.35],[e*2.9,4.5]],P.mag);poly(c,[[e*2.3,4.98],[e*3.0,5.2],[e*2.8,4.72]],P.blanc)}
 trait(c,[[-1.3,5.0],[0,4.6],[1.3,5.0]],effile(.16),P.cyan);c.restore()}

/* ---------- rendu d'une image ---------- */
const ec=can(),E=ec.getContext('2d');
function calque(dest,f,glow){net(E);monde(E);f(E);dest.setTransform(1,0,0,1,0,0);dest.drawImage(ec,0,0);if(glow)lueur(dest,ec,glow)}
function heros(c,t,extra={}){const p=suite(t,[[0,'idle'],[T.charge,'idle'],[.8,'charge',out],[.98,'charge'],[1.06,'saut',out],[T.frappe,'frappe',inn],[1.95,'frappe'],[2.2,'leve',back],[T.plonge-.05,'leve'],[T.plonge+.12,'abat',inn],[4.6,'abat'],[5.25,'calme'],[9,'calme']]);
 const resp=t<T.charge||t>5.25?Math.sin(t*5)*.04:0,tr=t>.75&&t<1.0?(hs(Math.floor(t*30))-.5)*.12:0;const vent=t>T.jaillit&&t<4.65?1.6:1;
 return perso(c,{x:X0+tr,y:0,sens:1,pose:{...p,baisse:p.baisse+resp},cols:HEROS,heros:1,t,yeux:t>.7&&t<4.85?P.cyan:null,lum:t>.7&&t<4.85,long:vent*(t>.98&&t<1.2?1.4:1),leve:t>1&&t<1.15?-2:(t>T.jaillit&&t<4.65?1.2:.35),vent:t>T.jaillit&&t<4.65?17:6,...extra})}
const CIB=[[-3.6,0],[3.4,1]];
function cible(c,t,i,extra={}){const [dx0,v]=CIB[i];let x=XC+dx0,y=0,rot=0,pose=mp(POSES.idle,POSES.peur,ph(t,1.32,1.5));let ko=false;
 const ti=ph(t,T.sous,T.jaillit);x=mix(x,XC+dx0*.45,inn(ti));if(ti>0)pose=mp(pose,POSES.vol,ti*.35);
 if(t>=T.jaillit){const h=t<T.impact?key(t,[[T.jaillit,0],[2.6,15.5+i*2.4,out],[T.plonge+.05,16+i*2.4],[T.impact,2.4,k=>k*k]]):0;y=h;rot=(i?-1:1)*(t-T.jaillit)*2.3;x=key(t,[[T.jaillit,XC+dx0*.45],[2.6,i?23.5:3.5,out],[T.plonge,i?23.8:3],[T.impact,XC+dx0*.45,inn]]);pose=POSES.vol;ko=true}
 if(t>=T.eclate){const k=ph(t,T.eclate,4.6),d=i?1:-.62;x=XC+dx0*.45+d*out(k)*13;y=7*4*k*(1-k)*(1-.3*i);rot=d*-1*mix(1,k<1?5.2:5.2,k);const bo=ph(t,4.6,4.85);y+=bo<1&&bo>0?Math.sin(bo*Math.PI)*.8:0;if(k>=1){rot=d>0?-Math.PI/2:Math.PI/2;y-=1.9}}
 return perso(c,{x,y,sens:-1,pose,cols:BANDIT(i),rot,ko,colere:t>1.3?0:1,t,flash:(t>=T.jaillit&&t<T.jaillit+.07)||(t>=T.impact&&t<T.eclate),...extra})}

function sol2D(c,t,tq){ // tout ce qui est peint a plat sur le sol
 const R=.27;
 // ombre de la raie qui file sous le sol
 if(t>=T.ombre-.05&&t<T.jaillit+.1){const k=inn(ph(t,T.ombre-.05,T.sous))**.6,x=mix(X0+4,XC,k),g=out(ph(t,T.sous-.05,T.jaillit)),sc=mix(.42,.78,g)*(1-.0*g),an=-Math.PI/2+g*3.2;
  const f=(c)=>{c.save();c.translate(x,-.55);c.scale(1,R*1.25);c.rotate(an);c.scale(sc,sc);raiePath(c,.8,-2.5+Math.sin(t*22)*1.6)};
  if(t<T.sous+.05){const L=Math.min(x-X0-2.6,16*(1-ph(t,T.sous-.12,T.sous+.05)));masque(m=>{m.filter='blur(5px)';trait(m,[[x-L,-.5],[x-L*.4,-.45],[x+2,-.55]],k=>1.7*k**1.4,'#fff')});flamme(c,'cyan',{t:tq,amp:46,ero:.75,ech:40,flux:[-2.2,-.5],lueur:.7});monde(c)}
  f(c);c.lineWidth=1.7;c.strokeStyle=P.cyan;c.stroke();c.lineWidth=.8;c.strokeStyle=P.blanc;c.stroke();c.fillStyle=P.encre;c.fill();c.restore()}
 // tourbillon d'aspiration
 const s=ph(t,T.sous-.05,T.jaillit);if(s>0&&t<T.jaillit+.12){const fo=1-ph(t,T.jaillit,T.jaillit+.12);for(let i=0;i<13;i++){const a=i/13*TAU-tq*9-hs(i)*1,r=mix(12.5,4.5,(s*1.4+hs(i,2))%1),p=[];for(let j=0;j<=16;j++){const u=j/16,ra=r*(1-u*.28);p.push([XC+Math.cos(a-u*1.35)*ra,-.55+Math.sin(a-u*1.35)*ra*R])}const co=i%3==0?P.mag:i%3==1?P.cyan:P.encre2;trait(c,p,effile(.34*s*fo),co);if(i%3!=2)trait(c,p,effile(.12*s*fo),P.blanc)}}
 // flaque d'encre et rides apres l'explosion
 const f=ph(t,T.eclate,T.eclate+.35),d=ph(t,5.35,6.3);if(f>0&&d<1){const r=mix(4,11.5,out(f))*(1-.25*d);masque(m=>{m.globalAlpha=1-d*.9;m.filter='blur(7px)';m.beginPath();m.ellipse(XC,-.7,r,r*R,0,0,TAU);m.fill()});flamme(c,'encre',{t:tq*.3,amp:46,ero:.45,ech:60,flux:[.3,0],seuil:[.2,.34,.6,.8]});monde(c);
  for(let i=0;i<4;i++){const k=((t-T.eclate)*.55+i/4)%1,rr=r*mix(.12,.95,k),w=.2*(1-k)*(1-d);for(let j=0;j<3;j++){const a=j*2.1+i*1.3+.4;trait(c,arc(XC,-.7,rr,rr*R,a,a+1.5),effile(w*1.7),j==1?P.mag:P.cyan);trait(c,arc(XC,-.7,rr,rr*R,a,a+1.5),effile(w*.6),P.blanc)}}}}

function dessine(t){camera(t);const tq=Math.floor(t*15+1e-6)/15,g=Math.floor(t*15+1e-6);const c=M;net(c);
 plan(D.ciel,.22);plan(D.nuages,.4);plan(D.mer,.62);plan(D.sol,1);
 // le monde s'assombrit
 const nuit=key(t,[[T.charge,0],[1.05,.28],[1.6,.3],[T.jaillit,.42],[2.5,.22],[T.plonge,.42],[T.impact,.5],[4.4,.25],[5.6,0]]);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.fillStyle=`rgb(${255-nuit*200|0},${255-nuit*185|0},${255-nuit*95|0})`;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
 monde(c);
 // ombres portees
 c.fillStyle='rgba(18,10,60,.45)';const omb=(x,r)=>{c.beginPath();c.ellipse(x,-.12,r,r*.26,0,0,TAU);c.fill()};omb(X0,1.9);if(t<T.jaillit)CIB.forEach(q=>omb(mix(XC+q[0],XC+q[0]*.45,inn(ph(t,T.sous,T.jaillit))),1.8));
 sol2D(c,t,tq);const r=etatRaie(t);
 // eclairs dans le ciel
 if(t>2.45&&t<3.56)calque(c,q=>{for(let i=0;i<3;i++){if(hs(g>>1,i+3)>.42){const x=[-3,30,14][i]+(hs(g>>1,i)-.5)*10;eclair(q,x,40,x+(hs(g>>1,i+7)-.5)*9,mix(14,24,hs(g>>1,i+8)),(g>>1)+i*17,.17,3)}}},.8);
 // colonne de jaillissement
 const kc=ph(t,T.jaillit-.03,T.jaillit+.62);if(kc>0&&kc<1){const h=out(ph(t,T.jaillit-.03,T.jaillit+.22))*31,w=mix(6.2,2.2,kc),f=1-inn(kc);
  masque(m=>{m.globalAlpha=f;m.filter='blur(10px)';poly(m,[[XC-w*1.25,-1],[XC-w*.55,h*.5],[XC-w*.25,h],[XC+w*.15,h],[XC+w*.6,h*.5],[XC+w*1.25,-1]],'#fff')});flamme(c,'encre',{t:tq,amp:110,ero:.55,ech:70,flux:[0,-4],seuil:[.12,.24,.5,.8]});
  masque(m=>{m.globalAlpha=f;m.filter='blur(8px)';for(let i=0;i<6;i++){const a=(i/6)*TAU+tq*8,p=[];for(let j=0;j<=16;j++){const u=j/16;p.push([XC+Math.cos(a+u*4)*w*(1.05-u*.6),-1+u*h])}trait(m,p,u=>.85*(1-u*.7),'#fff')}});flamme(c,'cyan',{t:tq,amp:70,ero:.7,ech:44,flux:[0,-5],lueur:.9})}
 monde(c);
 if(t<T.jaillit||t>=T.eclate||(t>=T.jaillit&&t<T.impact))for(const i of [0,1])if(!(r&&t<T.impact))cible(c,t,i);
 // la raie : aura de flammes, corps d'encre, eclairs
 if(r){const v=etatRaie(Math.max(t-.05,T.jaillit-.02))||r,vx=r.x-v.x,vy=r.y-v.y,vit=Math.hypot(vx,vy),fl=vit>.25?[-vx/vit*3.2,vy/vit*3.2]:[0,-1.6];
  masque(m=>{m.filter='blur(9px)';for(let i=vit>.4?4:1;i>=0;i--){const q=etatRaie(Math.max(t-i*.028,T.jaillit-.02));if(!q)continue;m.save();m.globalAlpha=i?.5-.08*i:1;pose_(m,q);m.scale(1.05,1.05);raiePath(m,q.s,q.b);m.fill();m.lineWidth=1.2;m.stroke();trait(m,queue(t-i*.028),u=>.9*(1-u)+.2,'#fff');m.restore()}});
  flamme(c,'mag',{t:tq,amp:135,ero:.6,ech:62,flux:fl,lueur:.5,seuil:[.16,.34,.8,.98]});
  masque(m=>{m.filter='blur(6px)';for(let i=vit>.4?3:0;i>=0;i--){const q=etatRaie(Math.max(t-i*.024,T.jaillit-.02));if(!q)continue;m.save();m.globalAlpha=i?.42:1;pose_(m,q);raiePath(m,q.s,q.b);m.lineWidth=1.5;m.stroke();if(!i)m.fill();m.restore()}});
  flamme(c,'cyan',{t:tq,amp:78,ero:.5,ech:46,flux:fl,lueur:.9});monde(c);
  if(t<T.impact)for(const i of [0,1])cible(c,t,i);
  calque(c,q=>raieCorps(q,r,tq),.28);
  if(t>2.35&&t<T.impact)calque(c,q=>{for(let i=0;i<4;i++){if(hs(g,i+20)<.35)continue;const a=hs(g,i)*TAU,b=a+mix(.6,1.6,hs(g,i+4)),R1=r.s*13;eclair(q,r.x+Math.cos(a)*R1,r.y+Math.sin(a)*5,r.x+Math.cos(b)*R1*1.15,r.y+Math.sin(b)*8.5,g*3+i,.13,2,[P.encre3,i%2?P.mag:P.cyan,P.blanc])}},.7)}
 monde(c);const H0=heros(c,t);
 // charge dans la main
 if(t>.5&&t<T.frappe){const k=ph(t,.5,1.0),b=H0.m.bdb,h=H0.pj(ad(b.p,mv(b.R,[0,-1.05,0])));
  masque(m=>{m.filter='blur(5px)';m.beginPath();m.arc(h[0],h[1],mix(.2,1.15,k),0,TAU);m.fill();});calque(c,q=>{for(let i=0;i<10;i++){const u=(tq*2.2+hs(i))%1,a=i/10*TAU+u*3.2,ra=mix(6,.7,u**1.6),p=[];for(let j=0;j<=12;j++){const w=j/12,rr=ra*(1+w*.5);p.push([h[0]+Math.cos(a-w*.95)*rr,h[1]+Math.sin(a-w*.95)*rr])}const w=k*Math.sin(u*Math.PI)*.3;trait(q,p,effile(w*1.5),i%3?P.encre3:'#6a1fc0');trait(q,p,effile(w),i%3?P.cyan:P.mag);trait(q,p,effile(w*.4),P.blanc)}},.7);
  masque(m=>{m.filter='blur(5px)';m.beginPath();m.arc(h[0],h[1],mix(.2,1.15,k),0,TAU);m.fill()});flamme(c,'cyan',{t:tq,amp:34,ero:.55,ech:26,flux:[-1.2,-2],lueur:1.1});
  if(k>.35)calque(c,q=>{for(let i=0;i<3;i++){const a=hs(g,i)*TAU;eclair(q,h[0],h[1],h[0]+Math.cos(a)*mix(1.6,3.2,hs(g,i+3)),h[1]+Math.sin(a)*2.4,g*5+i,.075,1,[P.encre3,P.mag,P.blanc])}},.8)}
 // coup au sol
 const kf=ph(t,T.frappe-.01,T.frappe+.32);if(kf>0&&kf<1){const x=X0+3.1;calque(c,q=>{if(kf<.45){const e=out(kf/.45);etoile(q,x,.1,mix(4,8.5,e),1.5,13,5,P.encre3,.75);etoile(q,x,.1,mix(3.4,7.2,e),1.2,13,5,P.cyan,.75);etoile(q,x,.1,mix(2.6,5,e)*(1-e*.5),.9,13,5,P.blanc,.75)}for(let i=0;i<2;i++){const e=out(ph(kf,i*.12,1)),R=mix(1,7.5+i*2.5,e);trait(q,arc(x,-.3,R,R*.27,.2,TAU-.1,50),effile(.42*(1-e)),i?P.mag:P.cyan);trait(q,arc(x,-.3,R,R*.27,.2,TAU-.1,50),effile(.18*(1-e)),P.blanc)}},.9)}
 poussiere(c,t,T.frappe,X0+3,10,.5,.62,1);poussiere(c,t,T.jaillit,XC,15,.8,1.6,2);cailloux(c,t,T.jaillit,XC,12,17,3);
 explosion(c,t,tq,g);
 // braises
 if(t>3.92){monde(c);for(let i=0;i<46;i++){const v=mix(.6,2,hs(i,1)),a=(t-3.92)*v,y=mix(1,17,hs(i,2))-a*1.6+Math.sin(t*2+i)*.3,x=XC+mix(-19,17,hs(i,3))+Math.sin(t*1.6+i*2)*.7,s=mix(.08,.26,hs(i,4))*ph(t,3.92,4.2)*(1-ph(t,5.2+hs(i,5),6.4));if(y>-.6)poly(c,[[x,y+s*1.7],[x+s,y],[x,y-s*1.7],[x-s,y]],i%3?P.clair:P.magc)}}
 lignes(c,t,g);
 if(t>=T.impact&&t<T.eclate)imageImpact(t);
 // vignette
 c.setTransform(1,0,0,1,0,0);const v=c.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.08);v.addColorStop(0,'rgba(10,4,40,0)');v.addColorStop(1,'rgba(10,4,40,.55)');c.fillStyle=v;c.fillRect(0,0,W,H);
 const fd=1-ph(t,0,.18)+ph(t,6.2,6.4);if(fd>0){c.fillStyle=`rgba(8,3,26,${fd})`;c.fillRect(0,0,W,H)}}
function poussiere(c,t,t0,x,n,d,S,s){const k=ph(t,t0,t0+d);if(k<=0||k>=1)return;const l=[];for(let i=0;i<n;i++){const e=i%2?1:-1,u=(Math.floor(i/2)+hs(i,s))/(n/2),fin=mix(1,.55,u),v=k/fin;if(v>=1)continue;
 const g=S*mix(1.15,.6,u)*(v<.18?v/.18:(1-ph(v,.3,1))**.8),X=x+e*(1.2+out(k)*mix(1.2,9.5,u)*S**.5),Y=-.35+out(k)*(1-u)*1.1*S;
 for(let j=0;j<5;j++){const w=j/5*TAU+hs(i,j+s),q=g*mix(.55,.95,hs(i*5+j,s));l.push([X+Math.cos(w)*g*.85,Math.max(-.6,Y+Math.sin(w)*g*.4)+q*.3,q])}}
 calque(c,q=>fumee(q,l.filter(v=>v[2]>.12),[P.encre,'#5d5698','#928ac8','#d6d0f8']))}
function cailloux(c,t,t0,x,n,V,s){const a=t-t0;if(a<=0||a>1.3)return;monde(c);for(let i=0;i<n;i++){const vx=(hs(i,s)-.5)*V*1.5,vy=mix(.5,1,hs(i,s+1))*V,y=vy*a-22*a*a,X=x+vx*a,r=mix(.3,1,hs(i,s+2))*(1-ph(a,.9,1.3));if(y<-.8)continue;const p=[];for(let j=0;j<6;j++){const u=j/6*TAU+a*7*(hs(i,s+3)-.5);p.push([X+Math.cos(u)*r*mix(.7,1.1,hs(i,j)),y+Math.sin(u)*r*mix(.7,1.1,hs(i,j+8))])}c.lineJoin='round';c.strokeStyle=P.encre;c.lineWidth=.22;poly(c,p,'#7f79b8');c.stroke();poly(c,p,'#6a64a6');poly(c,[p[1],p[2],p[3],[X,y]],'#b8b2e6')}}
function explosion(c,t,tq,g){const a=t-T.eclate;if(a<0||a>1.35)return;const cy=1.2,k=ph(a,0,.95),R=mix(5,14.5,out(ph(a,0,.3)))+k*1.5;
 // grand souffle magenta, encre, puis cyan ; tout s'effiloche en partant
 const boule=(m,r,h,al)=>{m.globalAlpha=al;m.beginPath();m.ellipse(XC,cy+r*.3*h,r,r*h,0,0,TAU);m.fill()};const fo=1-ph(a,.38,.95)**1.2;
 if(fo>0){c.save();monde(c);c.beginPath();c.rect(-90,-.5,220,90);c.ellipse(XC,-.5,R*1.12,R*.27,0,0,TAU);c.clip('nonzero');masque(m=>{m.filter='blur(26px)';boule(m,R*1.02,.86,fo)});flamme(c,'mag',{t:tq,amp:170,ero:.6+k*.5,ech:86,flux:[0,-2.4],centre:[XC,cy],lueur:.6,seuil:[.12,.3,.72,.96]});
  masque(m=>{m.filter='blur(20px)';boule(m,R*.86,.84,fo)});flamme(c,'encre',{t:tq,amp:140,ero:.55+k*.6,ech:74,flux:[0,-2.8],centre:[XC,cy],seuil:[.16,.26,.5,.8]});
  masque(m=>{m.filter='blur(14px)';boule(m,R*.7,.82,fo);m.globalCompositeOperation='destination-out';const v=ph(a,.12,.7);if(v>0){m.globalAlpha=1;m.beginPath();m.ellipse(XC,cy+1,R*.72*out(v),R*.62*out(v),0,0,TAU);m.fill()}m.globalCompositeOperation='destination-over';m.fillStyle='#000';m.globalAlpha=1;m.fillRect(-99,-99,299,299)});flamme(c,'cyan',{t:tq,amp:120,ero:.6+k*.5,ech:60,flux:[0,-3.4],centre:[XC,cy],lueur:1.15});c.restore()}
 poussiere(c,t,T.eclate+.03,XC,22,1.25,1.9,11);
 calque(c,q=>{const s=ph(a,0,.24);if(s<1){const e=out(s);etoile(q,XC,cy+1,mix(9,24,e),3.2*(1-s*.6),17,3,P.cyan,.8);etoile(q,XC,cy+1,mix(8,20,e)*(1-s*.35),2.6*(1-s*.8),17,3,P.blanc,.8)}
  // ondes de choc au pinceau
  for(let i=0;i<3;i++){const e=ph(a,.02+i*.08,.62+i*.1);if(e<=0||e>=1)continue;const r=mix(4,20+i*5,out(e)),w=(1-e)**1.3;if(w<.09)continue;for(let j=0;j<4;j++){const u=j*TAU/4+i*.9+hs(i,j)*.4,p=arc(XC,-.2+i*.5,r,r*.24,u,u+mix(1,1.5,hs(j,i)),30);trait(q,p,effile(.95*w),i==1?P.mag:P.encre3);trait(q,p,effile(.62*w),i==1?P.magc:P.cyan);trait(q,p,effile(.26*w),P.blanc)}}
  // croissants qui montent, facon coups de pinceau
  const cr=ph(a,.03,.5);if(cr<.88&&cr>0)for(let i=0;i<5;i++){const s=i%2?1:-1,u0=[.25,.5,.9,.1,.75][i]*Math.PI*.5,r=mix(7,17+i*1.4,out(cr)),p=[];for(let j=0;j<=24;j++){const v=u0+(j/24-.5)*1.15;p.push([XC+s*Math.cos(v)*r,cy+Math.sin(v)*r*.95])}trait(q,p,effile(1.05*(1-cr)),i%2?P.mag:P.cyan);trait(q,p,effile(.5*(1-cr)),P.blanc)}
  if(a<.75)for(let i=0;i<7;i++){if(hs(g,i+30)<.3)continue;const an=mix(.12,.88,hs(g,i))*Math.PI,l=mix(11,19,hs(g,i+5));eclair(q,XC+Math.cos(an)*3,cy+Math.sin(an)*3,XC+Math.cos(an)*l,cy+Math.sin(an)*l*.9,g*7+i,.24*(1-ph(a,.3,.75)),3,[P.encre3,i%3?P.cyan:P.mag,P.blanc])}},1);
 cailloux(c,t,T.eclate,XC,20,24,21)}
function lignes(c,t,g){const f=Math.max(ph(t,T.plonge+.02,T.plonge+.08)*(t<T.impact),(t>1.18&&t<1.6)*.45,(t>=T.jaillit&&t<T.jaillit+.2)*.8,(t>=T.eclate&&t<T.eclate+.2)*.7);if(!f)return;c.setTransform(1,0,0,1,0,0);const o=t<1.7?[W*.95,H*.62]:ecran(XC,t<T.impact&&t>2.5?4:8);for(let i=0;i<64;i++){const a=i/64*TAU+hs(i,g)*.12,r0=mix(330,520,hs(i,g+3)),r1=1300,w=mix(2,13,hs(i,g+6)**2)*f,s=Math.sin(a),k=Math.cos(a);c.globalAlpha=.8*f;poly(c,[[o[0]+k*r0,o[1]+s*r0*.8],[o[0]+k*r1-s*w,o[1]+s*r1+k*w],[o[0]+k*r1+s*w,o[1]+s*r1-k*w]],i%4?'#e8fbff':P.encre)}c.globalAlpha=1}
function imageImpact(t){ // une seule image d'impact, 3 teintes, sans clignotement
 const c=M;c.setTransform(1,0,0,1,0,0);c.fillStyle=P.encre;c.fillRect(0,0,W,H);const o=ecran(XC,3);for(let i=0;i<46;i++){const a=i/46*TAU+hs(i,7)*.12,w=mix(6,46,hs(i,8)**1.6),r=1500,s=Math.sin(a),k=Math.cos(a);poly(c,[[o[0]+k*mix(60,190,hs(i,9)),o[1]+s*mix(60,190,hs(i,9))],[o[0]+k*r-s*w,o[1]+s*r+k*w],[o[0]+k*r+s*w,o[1]+s*r-k*w]],i%5?'#f6fbff':P.cyan)}
 monde(c);c.fillStyle='#f6fbff';c.fillRect(-90,-40,220,40.0-.4);etoile(c,XC,2.4,17,5.5,15,4,P.encre,.85);etoile(c,XC,2.4,13.5,4.2,15,4,'#ffffff',.85);etoile(c,XC,2.4,8,2.4,11,8,P.cyan,.85);
 const r=etatRaie(T.impact-.02);c.save();pose_(c,r);trait(c,queue(t),u=>.6*(1-u)+.05,P.encre);raiePath(c,r.s,r.b);c.fillStyle=P.encre;c.fill();c.strokeStyle='#fff';c.lineWidth=.3;c.stroke();c.restore();heros(c,t,{silh:P.encre});}
decor();window.image=(t)=>{dessine(t);return main.toDataURL('image/jpeg',.93)};window.pret=true;
