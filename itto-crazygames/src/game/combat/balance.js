/* ---------- l'equilibre ---------- */
/* Trois molettes, et rien d'autre a toucher pour durcir ou adoucir la
   route : ce que l'ennemi encaisse, ce qu'il rend, ce qu'on recupere. */
/* Ce qui suit tenait en cinq constantes figees. Le probleme n'etait pas
   leur valeur mais leur forme : la montee a l'interieur d'une etape ne
   portait que sur la garde de l'ennemi (1 + u × .55), jamais sur sa
   frappe — le dernier petit homme d'une etape cognait exactement comme
   le premier. Et chaque mort rendait 20 % de garde : a huit hommes par
   etape, on en recuperait 160 %. Les petits ne pouvaient pas tuer.
   Tout le danger etait donc reporte sur le masque, qui valait a lui seul
   sept petits en garde et deux fois et demie leur frappe : dix-sept fois
   la ponction. D'ou le mur.
   Les valeurs sont maintenant reglables en cours de partie, depuis
   l'admin : c'est en jouant qu'on voit ou est le mur, pas dans un
   tableau. EQ_DEF garde la version d'origine pour comparer. */
const EQ={
  pvBase:16,    pvPas:1.36,   /* garde du petit homme, et sa croissance   */
  pvBoss:4.5,   pvMonte:.55,  /* le masque en petits hommes ; montee dans l'etape */
  dgt:22,       dgtBoss:28,   /* frappe du petit homme, du masque         */
  dgtPas:.24,   dgtMonte:.35, /* croissance par palier, et dans l'etape   */
  cad:1.95,     cadBoss:1.55, /* secondes entre deux coups                */
  rendMort:.09, rendEtape:.14,/* garde reprise par mort, par etape        */
  /* 陣 · le front. Deux ou trois hommes se presentent de face au lieu
     d'attendre leur tour, et ne font plus qu'un adversaire : garde
     additionnee, frappe additionnee.
     Attention a ce que cela fait : un front de trois a trois fois la
     garde, donc le combat dure trois fois plus, sous une frappe triple —
     on encaisse neuf fois ce que couteraient les trois hommes pris un a
     un. C'est a quoi sert frontDgt : a 1 la somme est pure et le front
     est le moment le plus dur de l'etape, a .75 il reste deux fois plus
     cher que les memes hommes separes, ce qui se tient. */
  frontDes:6,   /* premiere etape ou un front peut se former  */
  front2:.25,   /* chance qu'ils se mettent a deux            */
  front3:.12,   /* ... ou a trois                             */
  frontPv:1,    /* part de la garde additionnee               */
  frontDgt:.75, /* part de la frappe additionnee              */
  gardien:1     /* la garde des gardiens, d'un cran           */
};
const EQ_DEF={pvBase:14,pvPas:1.36,pvBoss:7,pvMonte:.55,
              dgt:26,dgtBoss:48,dgtPas:.15,dgtMonte:0,
              cad:2.1,cadBoss:1.55,rendMort:.20,rendEtape:.12,
              frontDes:6,front2:0,front3:0,frontPv:1,frontDgt:.75,gardien:1};
/* Ce que coute un masque, en petits hommes de la meme etape. C'est le
   seul chiffre qui dit si la courbe monte ou si elle saute. */
const eqMarche=()=>EQ.pvBoss*(EQ.dgtBoss/EQ.dgt)*(EQ.cad/EQ.cadBoss);
/* Le premier coup ne doit pas arriver apres la fin du combat : un echange
   dure une seconde et demie, une garde levee a 2,2 s ne servait a rien. */
const ATT_1=.30, ATT_1_BOSS=.25;

const ETAPE_DEGATS=2;                    /* on encaisse a partir de la deuxieme etape */

/* 段 · LES PALIERS DE FRAPPE
   La frappe montait d'un cran a chaque etape, en continu, et le debut
   ne pardonnait pas : on n'a alors aucune reduction, la garde vaut
   cent, et le premier homme qui cogne en emportait plus du tiers en un
   coup. Le joueur payait donc le plus cher au moment ou il avait le
   moins de quoi payer — c'est l'inverse de ce qu'on veut d'une courbe.
   Elle monte maintenant par PALIERS : trois etapes a frappe constante
   au debut, puis deux, puis une pour toujours. Deux choses en sortent.
   D'abord le repit : les etapes 2 et 3 frappent comme la premiere, on a
   le temps d'apprendre le rythme avant de le payer. Ensuite la lecture :
   une frappe qui ne bouge pas pendant trois etapes se SENT monter quand
   elle monte, alors qu'une montee continue ne se sent jamais.
   Le pas par palier a ete releve (.15 → .24) pour compenser : au-dela
   de l'etape 16 la courbe est la meme qu'avant, a quelques pour cent.
   Tout le cadeau est fait au debut, et rien n'est repris a la fin.
   PAL_DGT donne la longueur de chaque palier ; passe la liste, un. */
const PAL_DGT=[3,3,3,2,2,2];
function voieDgt(v){
  let d=1;                               /* premiere etape du palier courant */
  for(let i=0;i<PAL_DGT.length;i++){
    if(v<d+PAL_DGT[i])return d;
    d+=PAL_DGT[i]}
  return v                               /* un palier par etape : c'est l'etape */
}
/* u = ou l'on en est dans l'etape, de 0 a 1. Il portait la garde de
   l'ennemi ; il porte maintenant aussi sa frappe, sinon l'etape ne monte
   pas — elle se contente d'etre plus longue. */
function degatsEnnemi(boss,u){
  return (boss?EQ.dgtBoss:EQ.dgt)*(1+(voieDgt(S.voie)-1)*EQ.dgtPas)
         *(1+(u||0)*EQ.dgtMonte)
}
