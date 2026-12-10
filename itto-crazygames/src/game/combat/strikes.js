/* ---------- la peinture du combat ---------- */
/* L'intro peignait ses coups au pinceau, la route se contentait de deux
   traits gris. On reprend le meme outil : des traces qui se revelent en
   trois images, s'epaississent au milieu, et lachent leurs gouttes en
   fin de course. Un coup doit se voir avant de compter. */
const PEINT=[];
function trace(pts,w,col,a,vit,ttl){
  if(PEINT.length>26)PEINT.shift();
  PEINT.push({pts,rev:2,w,a:a===undefined?.9:a,col:col||ENCRE,vit:vit||4,
              vie:ttl||18})
}
function arcPeint(cx0,cy0,r,a0,a1,w,col,a,vit,ttl){
  const pts=[];
  for(let i=0;i<=14;i++){const q=a0+(a1-a0)*i/14;
    pts.push([cx0+Math.cos(q)*r*(1+i*.010),cy0+Math.sin(q)*r*(1+i*.010)])}
  trace(pts,w,col,a,vit,ttl)
}
function gicle(x,y,nb,force,col,gros){
  for(let i=0;i<nb&&eclabs.length<90;i++){
    const a=-2.5+Math.random()*2.4;
    const v=force*(.4+Math.random()*.9);
    eclabs.push({x:x+jx(9),y:y+jx(13),vx:Math.cos(a)*v+jx(1.2),vy:Math.sin(a)*v,
                 r:(gros||1)*(.9+Math.random()*2.3),t:1,col:col})}
}
function majPeinture(){
  for(let i=PEINT.length-1;i>=0;i--){const t=PEINT[i];
    if(t.rev<t.pts.length)t.rev=Math.min(t.pts.length,t.rev+t.vit);
    else if(--t.vie<=0)PEINT.splice(i,1)}
}
function dessinerPeinture(){
  PEINT.forEach(t=>{
    const fin=t.rev>=t.pts.length;
    const sv=t.a;
    if(fin&&t.vie<7)t.a=sv*(t.vie/7);     /* elle seche et s'efface */
    pinceau(t);t.a=sv})
}

/* ---------- le coup du heros ---------- */
/* Une diagonale qui descend de droite a gauche et traverse l'homme, puis
   le sang qui part dans le sens du fer. */
let coupCD=0;
function coupHeros(fort){
  if(coupCD>0)return; coupCD=fort?3:5;
  const ex=E?E.x:300, ey=PIED_E-58*(E?E.ech:1)*(E&&E.boss?1.5:1);
  const L=fort?178:142;                  /* un fer trace long et mince */
  const a=-.62+jx(.14);
  const P=[];
  for(let i=0;i<=7;i++){const u=i/7*1.55-.62;
    P.push([ex+Math.cos(a)*L*u, ey+Math.sin(a)*L*u+Math.sin((u+.62)/1.55*Math.PI)*7])}
  trace(P,fort?3.6:2.7,ENCRE,.92,7,12);
  poseF=ATTAQUE.slice();
  secousse(fort?5:3)
}
function sangHeros(){
  if(!E||E.mort)return;
  const ex=E.x, ey=PIED_E-56*E.ech*(E.boss?1.5:1);
  /* l'estafilade, en rouge, dans le sens du fer */
  const a=-.62+jx(.2), L=48*E.ech;
  trace([[ex-Math.cos(a)*L,ey-Math.sin(a)*L],
         [ex-Math.cos(a)*L*.3,ey-Math.sin(a)*L*.3],
         [ex+Math.cos(a)*L*.45,ey+Math.sin(a)*L*.45],
         [ex+Math.cos(a)*L*.95,ey+Math.sin(a)*L*.95]],
        1.9*E.ech,ROUGE,.85,8,11);
  gicle(ex-4,ey,E.boss?9:6,3.4,ROUGE,E.ech);
}

/* ---------- le coup de l'adversaire ---------- */
/* Il s'arme une demi-seconde avant de frapper : c'est cette demi-seconde
   qui rend le combat lisible. On la voit meme quand on est en train de le
   tailler — sinon on ne sait jamais d'ou vient le coup. */
const CHARGE=.55;
function coupEnnemi(){
  const ex=E.x, ey=PIED_E-60*E.ech*(E.boss?1.5:1);
  const L=E.boss?196:158;
  /* l'arc part de l'ennemi et balaie vers le heros */
  arcPeint(ex-L*.26,ey+8,L*.60,-.86,-2.42,E.boss?4.6:3.4,ENCRE,.9,7,13);
  /* ce qu'on prend, en rouge, sur notre bord */
  trace([[256,PIED_S-104],[243,PIED_S-88],[233,PIED_S-68],[240,PIED_S-46]],
        E.boss?2.9:2.2,ROUGE,.9,8,12);
  gicle(238,PIED_S-76,E.boss?10:7,3.2,ROUGE,1.15);
  secousse(E.boss?9:5)
}
/* Ce qui part de la bete au moment ou le coup touche. C'est le style, pas
   le type, qui decide : plusieurs betes peuvent partager un geste sans
   partager une silhouette. */
function attaqueEffet(){
  if(!E||E.mort||E.zone)return;
  const st=E.st||"vif", e=E.ech, y=PIED_E-52*e, x=E.x-14;
  secousse(st==="charge"?9:(st==="fauche"?6:4));
  if(st==="fauche"){
    trainee(x-10,y,-.5,.7,58*e,e);return}
  if(st==="charge"){
    /* il te rentre dedans : il avance vraiment, puis recule */
    E.rec=-26;
    trainee(x-4,PIED_E-34*e,-.15,.4,44*e,e);
    for(let k=0;k<12&&eclabs.length<80;k++)
      eclabs.push({x:236+jx(20),y:PIED_S-20+jx(24),vx:-1.4+jx(2.4),vy:-1.6+jx(1.6),
                   r:1+Math.random()*2.4,t:.9});
    return}
  if(st==="estoc"){
    /* la pointe part droit : un trait, pas un croissant */
    E.rec=-14;
    cx&&0;
    for(let k=0;k<7&&eclabs.length<80;k++)
      eclabs.push({x:250+jx(26),y:PIED_S-52+jx(12),vx:-2.2+jx(1.4),vy:jx(1),
                   r:.8+Math.random()*1.4,t:.7});
    return}
  if(st==="bond"){
    /* elle saute sur toi et retombe */
    E.rec=-20;
    for(let k=0;k<8&&eclabs.length<80;k++)
      eclabs.push({x:240+jx(18),y:PIED_S+jx(6),vx:jx(2),vy:-1.4+jx(1),
                   r:.9+Math.random()*1.8,t:.8});
    return}
  if(st==="souffle"){
    /* elle projette : une gerbe qui traverse l'ecart */
    for(let k=0;k<16&&eclabs.length<80;k++){
      const u=Math.random();
      eclabs.push({x:x-(x-244)*u+jx(8),y:y+jx(14),vx:-3.4+jx(1.6),vy:-.6+jx(1.4),
                   r:.8+Math.random()*2,t:.9,col:E.type==="onibi"?ON_BR:MT_LU})}
    return}
  if(st==="saisie"){
    /* elle t'attrape : rien ne vole, tout se resserre */
    E.rec=-10;
    for(let k=0;k<10&&eclabs.length<80;k++)
      eclabs.push({x:238+jx(22),y:PIED_S-40+jx(34),vx:jx(1.2),vy:jx(1.2),
                   r:.7+Math.random()*1.4,t:.7});
    return}
  for(let k=0;k<6&&eclabs.length<80;k++)   /* vif : deux ou trois etincelles */
    eclabs.push({x:242+jx(16),y:PIED_S-46+jx(20),vx:-1.6+jx(1.6),vy:-.8+jx(1.2),
                 r:.7+Math.random()*1.3,t:.7})
}
function auraCharge(){
  if(!E||E.mort||!E.charge)return;
  const u=Math.min(1,E.charge);
  const ex=E.x, ey=PIED_E-66*E.ech*(E.boss?1.5:1);
  /* le fer qui se leve : un croissant qui se remplit au-dessus de lui */
  cx.globalAlpha=.20+u*.55;
  const r=(E.boss?34:26)*E.ech;
  cx.beginPath();
  cx.arc(ex,ey,r,-2.5,-2.5+u*1.9);
  cx.strokeStyle=ROUGE;cx.lineWidth=(E.boss?4.5:3)*E.ech;
  cx.lineCap="round";cx.stroke();
  cx.globalAlpha=1;
  if(u>.75){                              /* juste avant : trois eclats */
    cx.globalAlpha=(u-.75)*3.4;
    for(let k=0;k<3;k++){const a=-2.2+k*.42;
      ligne([[ex+Math.cos(a)*r*1.15,ey+Math.sin(a)*r*1.15],
             [ex+Math.cos(a)*r*1.5,ey+Math.sin(a)*r*1.5]],2*E.ech,.6,ROUGE)}
    cx.globalAlpha=1}
}
const ATTAQUE=["arme","arme","frappe","frappe","suivi","suivi","garde"];

/* Une amelioration ajoutee apres coup n'existe pas dans les parties deja
   commencees : sans ce garde-fou, son rang vaut undefined et toute somme
   qui le touche devient NaN. */
const lvl=id=>S.niv[id]|0;
const cout=a=>Math.ceil(a.base*Math.pow(a.g,lvl(a.id)));
function multGlobal(){let m=(1+S.honneur*.06)*cumul("mg")*(S.run.atk?1.5:1);   /* ×1,5 : pub de début de vie */
  AMEL.forEach(a=>{if(a.mg)m*=(1+lvl(a.id)*a.mg)});return m}
function reduction(){let m=1;AMEL.forEach(a=>{if(a.red)m*=Math.pow(1-a.red,lvl(a.id))});
  return Math.max(.22,m)}
function soinSec(){let x=0;AMEL.forEach(a=>{if(a.soin)x+=lvl(a.id)*a.soin});return x}
function degClic(){
  let d=1;AMEL.forEach(a=>{if(a.dc)d+=lvl(a.id)*a.dc});
  let m=cumul("mc");AMEL.forEach(a=>{if(a.mc)m*=(1+lvl(a.id)*a.mc)});return d*m*multGlobal()*usure()*beni()*(1+aRang("tranchant")*.25)}
function dps(){let d=0;AMEL.forEach(a=>{if(a.dp)d+=lvl(a.id)*a.dp});return d*multGlobal()*cumul("mp")}

