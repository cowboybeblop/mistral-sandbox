"use strict";
const cv=document.getElementById("cv"); let cx=cv.getContext("2d");
/* ---------- 解 · la resolution ----------
   Le jeu dessine dans un repere fixe de 680 x 330, et c'est tres bien :
   toutes les coordonnees du fichier en dependent. Mais la toile faisait
   elle aussi 680 x 330 pixels reels, etiree par le navigateur — sur un
   ecran large, et surtout en plein ecran, chaque trait etait grossi trois
   fois et l'encre devenait un escalier.
   On agrandit donc la toile jusqu'a la resolution de l'ecran, et l'on
   pose une echelle de base dans le contexte : le jeu continue de compter
   en 680 x 330, le navigateur n'etire plus rien. */
const RES={k:1, max:3, force:0};
function repere(){cx.setTransform(RES.k,0,0,RES.k,0,0)}
const W=680,H=330,SOL=196;
const PIED_S=300, PIED_E=296;
const VENT=()=>.55+Math.sin(tick*.07)*.45;
let ENCRE="#191713";                    /* couleur de trait, inversee dans certains mondes */
const ENCRE_J="#191713", PAPIER_J="#e8dec5";
const ENCRE_N="#e2d8c0", PAPIER_N="#17140f";
let PAPIER=PAPIER_J, INV=0;
/* 九 · un neuvieme par clic. De quoi traverser les trois paliers d'un
   gardien en neuf coups pour aller voir ce qui se passe aux mues, sans
   avoir a jouer douze minutes a chaque essai. La fraction se prend sur la
   garde TOTALE, pas sur celle qui reste : sinon on n'arrive jamais a
   zero, on s'en approche seulement. */
const NEUF={on:0};

/* 試 · le mode d'essai. Il ne touche a rien d'autre qu'a la frappe et a la
   garde : les paliers, la mesure, l'esquive et le butin marchent comme en
   partie normale, donc ce qu'on observe sous ce mode reste vrai sans lui.
   Il n'est jamais sauvegarde — il vit le temps de l'onglet. */
const TEST={on:0, deg:15000};
const ROUGE="#a8413a", OR="#b0872f";
function lav(a){return INV?"rgba(226,216,192,"+a+")":"rgba(25,23,19,"+a+")"}

/* ---------- alea deterministe (pour le boiling) ---------- */
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);
  t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let SEED=1, R=rng(1);
const jx=a=>(R()*2-1)*a;

function trait(pts,amp,ferme){cx.beginPath();
  for(let i=0;i<pts.length;i++){const[x,y]=pts[i];
    i?cx.lineTo(x+jx(amp),y+jx(amp)):cx.moveTo(x+jx(amp),y+jx(amp))}
  if(ferme)cx.closePath()}
function forme(pts,amp,col){trait(pts,amp||1,true);cx.fillStyle=col||ENCRE;cx.fill()}
function ligne(pts,ep,amp,col){trait(pts,amp||1,false);cx.strokeStyle=col||ENCRE;
  cx.lineWidth=ep;cx.lineCap="round";cx.lineJoin="round";cx.stroke()}
function tache(x,y,r,amp,col){cx.beginPath();
  for(let i=0;i<=26;i++){const a=i/26*Math.PI*2,rr=r+jx(amp);
    const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr; i?cx.lineTo(px,py):cx.moveTo(px,py)}
  cx.closePath();cx.fillStyle=col||ENCRE;cx.fill()}

/* ---------- papier ---------- */
/* Le grain se refait a chaque changement de resolution. On ne grossit pas
   les grains avec l'echelle — une fibre de papier fait un pixel, qu'on
   regarde la feuille de pres ou de loin — on en met simplement autant de
   fois plus qu'il y a de pixels. */
function papier(cnv,k,fond,teinte,graine){
  cnv.width=Math.round(W*k);cnv.height=Math.round(H*k);
  const p=cnv.getContext("2d"), w=cnv.width, h=cnv.height, r=rng(graine);
  p.fillStyle=fond;p.fillRect(0,0,w,h);
  const n=Math.round(1500*k*k);
  for(let i=0;i<n;i++){p.fillStyle=teinte(r(),0);p.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
  for(let i=0;i<Math.round(70*k);i++){p.fillStyle=teinte(r(),1);
    p.fillRect(r()*w,r()*h,(60+r()*400)*k,(r()<.5?1:2)*k)}
}
const pap=document.createElement("canvas");
const papN=document.createElement("canvas");
const PAP_J=(u,l)=>l?"rgba(150,135,100,"+(.05+u*.1).toFixed(3)+")"
                    :"rgba(150,135,100,"+(u*.16).toFixed(3)+")";
const PAP_N=(u,l)=>l?"rgba(226,216,192,"+(.02+u*.05).toFixed(3)+")"
                    :"rgba(226,216,192,"+(u*.07).toFixed(3)+")";
papier(pap,1,"#e8dec5",PAP_J,99);
papier(papN,1,PAPIER_N,PAP_N,41);

