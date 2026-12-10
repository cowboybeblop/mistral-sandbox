/* ---------- la femme des stations ---------- */
const PEAU="#f2e6d6", KIMONO="#5d7a89", KIM2="#46606e", OBI="#b23a2e",
      MOTIF="#dccdb0", LEVRE="#a8392f", CHEVEUX="#17140f";
const RENC={actif:0,t:0};
const REPLIQUES=[
 "une femme s'écarte pour te laisser passer. Elle ne baisse pas les yeux.",
 "elle est là encore. Elle te regarde plus longtemps qu'il ne faudrait.",
 "elle t'attendait, cette fois. Elle ne dit rien, mais elle sourit.",
 "elle te tend une gourde d'eau sans un mot.",
 "elle marche un moment à ton côté, puis s'arrête. « Reviens. »"
];
function repliqueFemme(){
  const i=Math.min(REPLIQUES.length-1,(S.affinite||1)-1);
  return REPLIQUES[i]
}
function femme(x,y,s,t,dir){
  cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);
  const P=(u,v)=>[u*s,v*s];
  const on=Math.sin(t*.05)*1.5;
  /* kimono vu de profil : colonne etroite, ourlet a peine evase */
  forme([P(-10,0),P(-8.6,-46),P(-7,-70),P(8,-70),P(9.6,-46),P(11,0)],1.1,KIMONO);
  cx.globalAlpha=.5;forme([P(-10,0),P(11,0),P(9.6,-15),P(-8.6,-15)],.9,KIM2);cx.globalAlpha=1;
  cx.globalAlpha=.5;
  [[-3,-20],[3,-32],[-2,-44],[5,-12]].forEach(q=>tache(q[0]*s,q[1]*s,1.6*s,.6,MOTIF));
  cx.globalAlpha=1;
  /* la manche du bras visible, qui pend devant */
  forme([P(6,-64),P(16,-59),P(18,-27+on*.4),P(8,-25),P(6,-45)],1.2,KIMONO);
  /* obi, avec le noeud derriere */
  forme([P(-9,-50),P(10,-50),P(10,-38),P(-9,-38)],.7,OBI);
  cx.globalAlpha=.45;ligne([P(-9,-44),P(10,-44)],1.2*s,.6,MOTIF);cx.globalAlpha=1;
  forme([P(-9,-49),P(-20,-54),P(-23,-41),P(-10,-37)],1.0,OBI);
  /* col croise, cote face */
  forme([P(2,-70),P(7,-57),P(9.4,-70)],.6,"#efe4d2");
  tache(11.5*s,-29*s,3*s,.5,PEAU);
  /* cou et nuque decouverte */
  forme(tube([P(1,-69),P(2.2,-77)],[3.3*s,2.9*s]),.5,PEAU);
  /* tete de profil */
  const R=6.5*s, hx=2.2*s, hy=-85.5*s;
  const T=(u,v)=>[hx+u*R,hy+v*R];
  forme([T(-.92,-.50),T(-.44,-.98),T(.28,-1.00),T(.86,-.62),T(.90,-.26),T(1.18,-.02),
         T(.82,.16),T(.94,.34),T(.72,.60),T(.28,.78),T(-.34,.70),T(-.90,.26)],.5,PEAU);
  /* chevelure : bandeau frontal, meche laterale, chignon shimada derriere */
  forme([T(-.98,-.34),T(-.52,-1.06),T(.24,-1.10),T(.80,-.72),T(.62,-.62),T(.02,-.86),
         T(-.52,-.72),T(-.72,-.20)],.9,CHEVEUX);
  forme([T(-.86,-.24),T(-1.06,.30),T(-.74,.68),T(-.52,.34),T(-.62,-.06)],1.0,CHEVEUX);
  forme([T(-.70,-.86),T(-1.60,-1.16),T(-2.10,-.52),T(-1.70,.10),T(-.94,.06),T(-.66,-.36)],1.2,CHEVEUX);
  forme([T(-1.40,-1.10),T(-1.96,-1.34),T(-2.24,-.86),T(-1.86,-.66)],1.1,CHEVEUX);
  ligne([T(-1.30,-1.06),T(-.30,-1.34)],1.5*s,.7,OBI);
  cx.restore()
}
function portraitFemme(x,y,s,t){         /* gros plan : c'est la qu'on retient un visage */
  const P=(u,v)=>[x+u*s,y+v*s];
  /* epaules et col */
  forme([P(-46,58),P(-30,22),P(-12,12),P(12,12),P(30,22),P(46,58)],1.4,KIMONO);
  forme([P(-15,14),P(0,40),P(15,14),P(9,10),P(0,30),P(-9,10)],.9,"#efe4d2");
  forme([P(-30,40),P(30,40),P(32,58),P(-32,58)],1.0,OBI);
  /* cou */
  forme([P(-9,4),P(9,4),P(11,20),P(-11,20)],.7,PEAU);
  cx.globalAlpha=.35;ligne([P(-8,10),P(8,10)],1.6*s,.8,"#d8c4ac");cx.globalAlpha=1;
  /* visage */
  forme([P(-19,-30),P(-20,-8),P(-15,10),P(-6,18),P(6,18),P(15,10),P(20,-8),P(19,-30),
         P(10,-40),P(-10,-40)],.8,PEAU);
  /* chevelure : bandeaux lateraux et chignon shimada */
  forme([P(-21,-30),P(-26,-6),P(-24,10),P(-19,4),P(-20,-14),P(-16,-30)],1.0,CHEVEUX);
  forme([P(21,-30),P(26,-6),P(24,10),P(19,4),P(20,-14),P(16,-30)],1.0,CHEVEUX);
  forme([P(-20,-30),P(-14,-42),P(0,-46),P(14,-42),P(20,-30),P(12,-33),P(0,-36),P(-12,-33)],.9,CHEVEUX);
  forme([P(-24,-40),P(-34,-56),P(-12,-64),P(12,-64),P(34,-55),P(24,-40),P(0,-46)],1.2,CHEVEUX);
  forme([P(-30,-56),P(-10,-70),P(12,-70),P(30,-55),P(10,-62),P(-10,-62)],1.3,CHEVEUX);
  ligne([P(20,-58),P(40,-64)],2.6*s,.8,OBI);ligne([P(38,-66),P(44,-60)],2*s,.7,OBI);
  cx.globalAlpha=.6;ligne([P(-16,-44),P(-2,-50)],1.6*s,.9,"#3a332a");cx.globalAlpha=1;
  /* sourcils */
  cx.globalAlpha=.85;
  ligne([P(-15,-18),P(-7,-21),P(-3,-19)],1.7*s,.5,CHEVEUX);
  ligne([P(3,-19),P(7,-21),P(15,-18)],1.7*s,.5,CHEVEUX);
  cx.globalAlpha=1;
  /* yeux : paupiere haute epaisse, iris, cil */
  [-1,1].forEach(d=>{
    const ox=d*9;
    ligne([P(ox-6*d,-11),P(ox,-13.4),P(ox+5*d,-10.6)],1.9*s,.4,CHEVEUX);
    tache(x+ox*s,y-10.4*s,2.1*s,.3,CHEVEUX);
    cx.globalAlpha=.55;
    ligne([P(ox-4*d,-7.6),P(ox+3*d,-7.4)],1*s,.4,"#6b5c4a");cx.globalAlpha=1;
    ligne([P(ox+5*d,-10.8),P(ox+8.4*d,-12.2)],1.3*s,.5,CHEVEUX)});
  /* nez et bouche */
  cx.globalAlpha=.5;
  ligne([P(2,-8),P(3,-2),P(0,-.5)],1.2*s,.5,"#c8ab8e");cx.globalAlpha=1;
  forme([P(-4,5),P(0,3.4),P(4,5),P(0,8)],.5,LEVRE);
  cx.globalAlpha=.4;tache(x-11*s,y-1*s,4*s,.6,"#e2b3a4");
  tache(x+11*s,y-1*s,4*s,.6,"#e2b3a4");cx.globalAlpha=1
}
function cartouche(){                    /* le portrait s'ouvre a droite pendant la rencontre */
  if(!RENC.actif)return;
  const d=tick-RENC.t;
  if(d>112){RENC.actif=0;return}
  const a=Math.min(1,d/12)*Math.max(0,Math.min(1,(112-d)/16));
  cx.save();cx.globalAlpha=a;
  cx.fillStyle=PAPIER_J;cx.fillRect(W-232,H-206,222,196);
  cx.globalAlpha=a*.35;ligne([[W-232,H-206],[W-10,H-206]],1.4,.8,ENCRE_J);
  ligne([[W-232,H-206],[W-232,H-10]],1.4,.8,ENCRE_J);cx.globalAlpha=a;
  portraitFemme(W-124,H-104,1.05,tick);
  cx.globalAlpha=a*.8;cx.textAlign="left";cx.fillStyle=ENCRE_J;
  cx.font='11px "Shippori Mincho",serif';
  cx.fillText("rencontre "+(S.affinite||1),W-224,H-190);
  cx.restore();cx.globalAlpha=1
}

