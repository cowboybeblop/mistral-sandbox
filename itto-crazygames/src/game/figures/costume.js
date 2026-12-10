/* ---------- pieces du costume ---------- */
function tube(P,W){                      /* contour effile le long d'une polyligne */
  const g=[],d=[];
  for(let i=0;i<P.length;i++){
    const p=P[i],q=P[Math.min(P.length-1,i+1)],r=P[Math.max(0,i-1)];
    const dx=q[0]-r[0],dy=q[1]-r[1],n=Math.hypot(dx,dy)||1;
    g.push([p[0]-dy/n*W[i],p[1]+dx/n*W[i]]);
    d.push([p[0]+dy/n*W[i],p[1]-dx/n*W[i]])}
  return g.concat(d.reverse())
}
function bras(a,b,c,e,ampleur){           /* manche large, poignet fin, main au bout */
  const m=ampleur||1;
  const poi=[b[0]+(c[0]-b[0])*.74,b[1]+(c[1]-b[1])*.74];
  forme(tube([a,b,poi],[6.0*e*m,5.4*e*m,4.8*e*m]),1.1);
  ligne([poi,c],1.9*e,.5);
  tache(c[0],c[1],2.9*e,.6)
}

function jambeH(h,gn,ch,e,large,dech){   /* jambe de hakama : le genou doit se lire */
  const w0=7.6*e,w1=8.2*e,w2=large*e;
  const av=[[h[0]+w0,h[1]],[gn[0]+w1,gn[1]],[ch[0]+w2,ch[1]+2*e]];
  const ar=[[ch[0]-w2*.78,ch[1]+2*e-(dech?dech*3.5*e:0)],
            [gn[0]-w1,gn[1]],[h[0]-w0,h[1]]];
  forme(av.concat(ar),1.0)
}
function piedH(ch,e,ang){                /* sandale orientee selon la phase */
  const c=Math.cos(ang||0),s=Math.sin(ang||0);
  const R=(u,v)=>[ch[0]+u*c-v*s,ch[1]+u*s+v*c];
  forme([R(-4.4*e,.5*e),R(8*e,0),R(9.6*e,5*e),R(-5.2*e,5.4*e)],.7)
}
function bassin(S,e){                    /* panneau central du hakama */
  const h=S.hanche;
  forme([[h[0]-9*e,h[1]-2*e],[h[0]+9*e,h[1]-2*e],
         [h[0]+7.6*e,h[1]+21*e],[h[0]-7.6*e,h[1]+21*e]],.9)
}
function torse(S,e){                  /* kataginu : epaules anguleuses */
  const c=S.cou,o=S.obi,h=S.hanche;
  forme([[S.epG[0],S.epG[1]+3*e],[c[0]-4.4*e,c[1]-1*e],[c[0]+4.4*e,c[1]-1*e],
         [S.epD[0],S.epD[1]+3*e],[(S.epD[0]+o[0])/2+2*e,S.epD[1]+15*e],
         [o[0]+7.5*e,o[1]],[h[0]+9*e,h[1]],[h[0]-9*e,h[1]],[o[0]-7.5*e,o[1]],
         [(S.epG[0]+o[0])/2-2*e,S.epG[1]+15*e]],1.0);
  cx.fillStyle=PAPIER;             /* col croise, en negatif */
  cx.beginPath();
  cx.moveTo(c[0]-3.6*e,c[1]+2*e);cx.lineTo(c[0]+3.6*e,c[1]+2*e);
  cx.lineTo(o[0]+1.5*e,o[1]-3*e);cx.lineTo(o[0]-1.5*e,o[1]-3*e);
  cx.closePath();cx.fill();
  forme([[o[0]-8*e,o[1]-2.8*e],[o[0]+8*e,o[1]-2.8*e],
         [o[0]+8*e,o[1]+2.8*e],[o[0]-8*e,o[1]+2.8*e]],.55)
}
function daisho(S,e,degaine){         /* les deux sabres a la ceinture */
  const o=S.obi;
  /* Le fourreau ne quitte jamais la ceinture : c'est la lame qui en sort.
     On dessinait l'arme entiere quand elle etait rangee et plus rien du
     tout quand elle etait tiree — l'homme perdait donc son fourreau
     chaque fois qu'il degainait, et se retrouvait avec deux grands sabres
     des lors qu'il en tenait un a la main. Le fourreau reste ; seule la
     poignee depasse, et seulement quand la lame est dedans. */
  {
    const a=[o[0]+5*e,o[1]-1*e],b=[o[0]-36*e,o[1]+15*e];
    const m=degaine?.72:1;            /* vide, il est un peu plus mince */
    forme([[a[0],a[1]-2.7*e*m],[b[0],b[1]-1.5*e*m],
           [b[0]-3.4*e,b[1]+.8*e*m],[a[0],a[1]+2.7*e*m]],.6);
    if(!degaine)ligne([[o[0]+5*e,o[1]-1*e],[o[0]+17*e,o[1]-6*e]],3*e,.55)
  }
  const c=[o[0]+4*e,o[1]+4*e],d=[o[0]-25*e,o[1]+17*e];
  forme([[c[0],c[1]-2.2*e],[d[0],d[1]-1.2*e],[d[0]-2.6*e,d[1]+.6*e],[c[0],c[1]+2.2*e]],.6);
  ligne([[o[0]+4*e,o[1]+4*e],[o[0]+14*e,o[1]+.5*e]],2.5*e,.55)
}
function sode(S,e){                   /* epaulieres qui debordent */
  [[S.epG,-1],[S.epD,1]].forEach(p=>{
    const[q,d]=p;
    forme([[q[0]-d*2*e,q[1]-4*e],[q[0]+d*9*e,q[1]-2*e],
           [q[0]+d*10.5*e,q[1]+18*e],[q[0]-d*1*e,q[1]+16*e]],.9)})
}
function teteProfil(S,e,r){            /* profil : le contour porte le caractere */
  const[x,y]=S.tete,k=(r||5.2)/5.2;
  const P=(a,b)=>[x+a*k*e,y+b*k*e];
  forme([P(0,-5.6),P(3.6,-4.9),P(5.1,-2.8),P(4.2,-1.4),P(7.6,.2),P(4.9,1.0),
         P(5.9,2.1),P(5.2,3.8),P(1.4,5.0),P(-2.8,4.0),P(-5.0,1.2),P(-5.5,-2.2),
         P(-3.0,-5.2)],.45)
}
function craneDos(S,e,r){              /* vu de dos : crane symetrique, mage vers le haut */
  const[x,y]=S.tete, R=r*e, P=(u,v)=>[x+u*R,y+v*R];
  forme([P(-.98,-.30),P(-.86,-.80),P(-.44,-1.06),P(0,-1.12),P(.44,-1.06),
         P(.86,-.80),P(.98,-.30),P(.72,.34),P(0,.56),P(-.72,.34)],.5);
  forme([P(-1.02,-.44),P(-.52,-1.10),P(0,-1.20),P(.52,-1.10),P(1.02,-.44),
         P(.80,.30),P(0,.50),P(-.80,.30)],.9);
  forme([P(-.34,-1.10),P(-.10,-1.66),P(.30,-1.72),P(.44,-1.40),P(.20,-1.16)],.6);
  tache(x,y-1.10*R,.44*R,.45);
  ligne([P(-.20,-1.30),P(-.90,-1.52)],1.2*e,1.1);
  cx.globalAlpha*=.5;ligne([P(-.5,.30),P(.5,.30)],1.4*e,.7);cx.globalAlpha/=.5
}
function crane(S,e,r,type){            /* profil : front, arcade, nez, levres, menton */
  const[x,y]=S.tete, R=r*e, P=(u,v)=>[x+u*R,y+v*R];
  const brut=type==="brut";
  forme([P(-.92,-.52),P(-.44,-1.00),P(.28,-1.02),P(.86,-.64),
         P(.90,-.28),P(brut?1.32:1.24,-.04),P(.84,.14),P(.98,.32),
         P(brut?.88:.74,.60),P(.30,brut?.86:.78),P(-.34,.70),P(-.90,.26)],.45)
}
function nuque(S,e,r){                 /* cheveux : arriere du crane et nuque */
  const[x,y]=S.tete, R=r*e, P=(u,v)=>[x+u*R,y+v*R];
  forme([P(-.98,-.66),P(-.30,-1.16),P(.36,-1.06),P(.46,-.80),
         P(-.20,-.74),P(-.72,-.22),P(-.78,.42),P(-1.20,.12)],.85)
}
/* Trois etats de chevelure :
   attache  = au repos, un seul faisceau noue, parfaitement immobile
   vol      = en course, les meches se defont et ondulent
   coup     = a l'attaque, fouettement sec dicte par la pose, sans interpolation */
const FOUET={arme:[ 13,-9],frappe:[-26, 7],suivi:[-15, 5],
             parade:[-8,-4],esquive:[ 11,-6],touche:[-6, 8],
             /* la chute : la queue est toujours en retard d'un temps sur
                le corps, c'est elle qui donne la vitesse */
             chute1:[-22,-6],chute2:[-26, 2],chute3:[-14,-12],
             chute4:[  8,-14],chute5:[  4,  6]};
function meches(S,e,r,t,vent,mode,pose){
  const[x,y]=S.tete, R=r*e, P=(u,v)=>[x+u*R,y+v*R];
  if(mode==="attache"){                /* queue nouee, immobile */
    forme(tube([P(-.70,-.72),P(-1.42,-.42),P(-2.00,.14),P(-2.22,.88)],
               [2.5*e,3.1*e,2.4*e,1.0*e]),.45);
    ligne([P(-1.16,-.66),P(-1.30,-.16)],1.7*e,.3);
    return
  }
  if(mode==="coup"){                   /* fouettement : pas de sinus, une impulsion */
    const f=FOUET[pose]||[0,0];
    for(let i=0;i<3;i++){
      const k=1+i*.34;
      ligne([P(-.66,-(.72-i*.42)),
             [x-(1.6+i*.26)*R+f[0]*.55*e*k, y-(.42-i*.5)*R+f[1]*.55*e*k],
             [x-(2.6+i*.40)*R+f[0]*e*k,     y-(.02-i*.62)*R+f[1]*e*k]],1.3*e,1.8)}
    return
  }
  for(let i=0;i<3;i++){                /* en course : ondulation */
    const a=Math.sin(t*.55+i*1.8)*(.9+(vent||0)*1.9);
    ligne([P(-.66,-(.72-i*.42)),
           [x-(1.7+i*.28)*R,y-(.44-i*.5)*R+a*e],
           [x-(2.7+i*.42)*R,y-(.02-i*.62)*R+a*2.1*e]],1.25*e,1.0)}
}
function chonmage(S,e,r){              /* sakayaki rase + mage couche vers l'avant */
  const R=(r||5.4)*e, x=S.tete[0], y=S.tete[1], P=(u,v)=>[x+u*R,y+v*R];
  forme([P(-.55,-1.02),P(-.05,-1.54),P(.64,-1.64),P(1.04,-1.34),
         P(1.00,-1.12),P(.34,-1.16),P(-.30,-.94)],.55);
  tache(x-.62*R,y-1.06*R,.46*R,.4);
  ligne([P(-.28,-1.32),P(.34,-1.44)],1.1*e,.35)
}
function kabuto(S,e){                 /* casque a cornes + couvre-nuque */
  const[x,y]=S.tete;
  forme([[x-9*e,y+1*e],[x-8*e,y-8*e],[x,y-12*e],[x+8*e,y-8*e],[x+9*e,y+1*e]],.7);
  forme([[x-9.5*e,y],[x-17*e,y+9*e],[x-8*e,y+10*e],
         [x+8*e,y+10*e],[x+17*e,y+9*e],[x+9.5*e,y]],.9);
  forme([[x-4*e,y-10*e],[x-17*e,y-27*e],[x-9*e,y-26*e],[x-1*e,y-12*e]],.7);
  forme([[x+4*e,y-10*e],[x+17*e,y-27*e],[x+9*e,y-26*e],[x+1*e,y-12*e]],.7);
  forme([[x-3*e,y+3*e],[x+3*e,y+3*e],[x+4*e,y+9*e],[x-4*e,y+9*e]],.6)
}
function rase(S,e){                    /* crane rase du moine */
  const[x,y]=S.tete;
  ligne([[x-5.4*e,y+1*e],[x-6.6*e,y+3*e]],1.4*e,.5)
}
function chignonf(S,e){                /* chignon de villageoise */
  const[x,y]=S.tete;
  tache(x-4.6*e,y-4.4*e,4.4*e,.6);
  ligne([[x-9*e,y-6*e],[x+1*e,y-9*e]],1.4*e,.6)
}
function mecheEnfant(S,e){             /* mèche d'enfant */
  const[x,y]=S.tete;
  ligne([[x,y-5*e],[x+2*e,y-11*e],[x+7*e,y-13*e]],2*e,.9);
  ligne([[x-3*e,y-4*e],[x-8*e,y-8*e]],1.6*e,.9)
}
function bandeau(S,e){                 /* bandeau du forgeron */
  const[x,y]=S.tete;
  forme([[x-6.4*e,y-3.4*e],[x+6.4*e,y-3.4*e],[x+6.4*e,y-.4*e],[x-6.4*e,y-.4*e]],.5);
  ligne([[x-6*e,y-2*e],[x-14*e,y+1*e],[x-19*e,y+6*e]],1.6*e,1.1)
}
function kasa(S,e){
  const[x,y]=S.tete,i=-.13,c=Math.cos(i),s=Math.sin(i);
  const R=(dx,dy)=>[x+dx*c-dy*s,y-3*e+dx*s+dy*c];
  forme([R(-16*e,1*e),R(-12*e,-5*e),R(-6*e,-9*e),R(0,-10.5*e),R(6*e,-9*e),
         R(12*e,-5*e),R(16*e,1*e),R(11*e,3*e),R(0,-2*e),R(-11*e,3*e)],.9)
}
function hirsute(S,e){
  const[x,y]=S.tete;
  for(let i=0;i<7;i++){const a=-2.6+i*.4;
    ligne([[x,y-2*e],[x+Math.cos(a)*12*e,y+Math.sin(a)*12*e]],1.7*e,1.2)}
}
function cornes(S,e){
  const[x,y]=S.tete;
  forme([[x-4*e,y-5*e],[x-10*e,y-20*e],[x-1*e,y-7*e]],.7);
  forme([[x+4*e,y-5*e],[x+10*e,y-20*e],[x+1*e,y-7*e]],.7);
  for(let i=0;i<6;i++){const a=-2.7+i*.44;
    ligne([[x,y-2*e],[x+Math.cos(a)*13*e,y+Math.sin(a)*13*e]],2*e,1.2)}
}

