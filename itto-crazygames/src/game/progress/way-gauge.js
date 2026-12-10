/* ---------- la jauge de la voie ---------- */
/* Elle ne s'impose pas : elle monte en fondu a chaque etape franchie, tient
   deux secondes, s'efface. Mais quand le point n'est plus qu'a une etape,
   elle reste — c'est le moment ou l'on decide de pousser encore un peu. */
const JAUGE={vu:-999,voie:0};
function etatJauge(){
  const r=Math.max(S.voie,S.record);
  const dans=r%ETP_PAR_POINT;
  return {pts:Math.floor(r/ETP_PAR_POINT), part:dans/ETP_PAR_POINT,
          reste:ETP_PAR_POINT-dans}
}
function majJauge(){
  if(S.voie!==JAUGE.voie){JAUGE.voie=S.voie;JAUGE.vu=tick}
}
function opJauge(){
  if(etatJauge().reste<=1)return 1;        /* si pres du but : elle demeure */
  const d=(tick-JAUGE.vu)/FPS;
  if(d<.35)return d/.35;
  if(d<2.2)return 1;
  if(d<3.0)return 1-(d-2.2)/.8;
  return 0
}
function dessinerJauge(){
  const o=opJauge(); if(o<=.02)return;
  const J=etatJauge(), L=176, x=W/2-L/2, y=17;
  cx.save();cx.globalAlpha=o;
  /* le cartouche */
  cx.globalAlpha=o*.86;
  forme([[x-9,y-11],[x+L+9,y-11],[x+L+9,y+15],[x-9,y+15]],.7,PAPIER);
  cx.globalAlpha=o*.34;
  ligne([[x-9,y+15],[x+L+9,y+15]],1,.5,ENCRE);
  cx.globalAlpha=o;
  /* le titre et le compte */
  cx.fillStyle=ENCRE;cx.textAlign="left";
  cx.font='600 10px "Shippori Mincho",serif';
  cx.fillText("道",x-3,y-2);
  cx.globalAlpha=o*.62;cx.font='9px system-ui,sans-serif';
  cx.fillText(J.reste===1?"un point à une étape d'ici"
                         :"prochain point dans "+J.reste+" étapes",x+13,y-2);
  cx.globalAlpha=o;
  cx.textAlign="right";cx.font='600 10px "Shippori Mincho",serif';
  cx.fillText(J.pts+" pt"+(J.pts>1?"s":""),x+L,y-2);
  /* la barre : trois crans, un par etape */
  cx.textAlign="left";
  cx.globalAlpha=o*.24;
  forme([[x,y+4],[x+L,y+4],[x+L,y+10],[x,y+10]],.5,ENCRE);
  cx.globalAlpha=o;
  if(J.part>0)forme([[x,y+4],[x+L*J.part,y+4],[x+L*J.part,y+10],[x,y+10]],.5,ENCRE);
  cx.globalAlpha=o*.45;
  for(let k=1;k<ETP_PAR_POINT;k++)
    ligne([[x+L*k/ETP_PAR_POINT,y+4],[x+L*k/ETP_PAR_POINT,y+10]],1,.4,PAPIER);
  /* a une etape du but, le cran qui reste bat doucement */
  if(J.reste===1){
    cx.globalAlpha=o*(.12+.11*Math.sin(tick*.16));
    const a=x+L*J.part;
    forme([[a,y+4],[x+L,y+4],[x+L,y+10],[a,y+10]],.5,ENCRE)}
  cx.globalAlpha=1;cx.restore();cx.textAlign="left"
}

function medaillon(){
  if(ARB.ouvert||BOU.ouvert)return;
  const att=permLibres()+tempLibres();
  const b=att>0?.5+.5*Math.sin(tick*.16):0;
  cx.save();cx.globalAlpha=.30;
  cx.beginPath();cx.arc(SOL_X,SOL_Y,SOL_R+5+b*2.5,0,6.283);
  cx.fillStyle=ROUGE;cx.fill();cx.restore();
  cx.beginPath();cx.arc(SOL_X,SOL_Y,SOL_R,0,6.283);cx.fillStyle=ROUGE;cx.fill();
  cx.globalAlpha=.32;cx.beginPath();cx.arc(SOL_X,SOL_Y,SOL_R-4,0,6.283);
  cx.strokeStyle=PAPIER_J;cx.lineWidth=1;cx.stroke();cx.globalAlpha=1;
  cx.fillStyle=PAPIER_J;cx.textAlign="center";cx.textBaseline="middle";
  cx.font='600 20px "Shippori Mincho",serif';cx.fillText("道",SOL_X,SOL_Y+1);
  cx.textBaseline="alphabetic";
  if(att>0){                              /* on prévient qu'il reste à poser */
    cx.beginPath();cx.arc(SOL_X+15,SOL_Y-14,8.5,0,6.283);
    cx.fillStyle=ENCRE_J;cx.fill();
    cx.fillStyle=PAPIER_J;cx.font='600 10px system-ui,sans-serif';
    cx.textBaseline="middle";cx.fillText(String(att),SOL_X+15,SOL_Y-13.5);
    cx.textBaseline="alphabetic"}
  cx.textAlign="left"
}
function arcVoie(x0,y0,x1,y1,plein){      /* la branche entre deux nœuds */
  cx.globalAlpha=plein?.85:.3;
  cx.beginPath();cx.moveTo(x0,y0);
  cx.lineTo(x1,y1);
  cx.strokeStyle=ENCRE_J;cx.lineWidth=plein?2.4:1.2;
  cx.setLineDash(plein?[]:[3,4]);cx.stroke();cx.setLineDash([]);
  cx.globalAlpha=1
}
function dessinerVoie(){
  if(!ARB.ouvert||BOU.ouvert)return;
  const ouv=voieOuverte(), pl=permLibres(), tl=tempLibres();
  /* le voile : la scène reste devinable dessous */
  cx.save();
  cx.fillStyle=PAPIER_J;cx.globalAlpha=.93;cx.fillRect(0,0,W,H);cx.globalAlpha=1;
  cx.drawImage(pap,0,0,W,H);
  cx.globalAlpha=.10;
  for(let i=0;i<3;i++)ligne([[0,64+i*84],[W,64+i*84]],1,1.4,ENCRE_J);
  cx.globalAlpha=1;
  /* le titre */
  cx.fillStyle=ENCRE_J;cx.textAlign="left";
  cx.font='600 26px "Shippori Mincho",serif';cx.fillText("道",26,48);
  cx.font='600 13px "Shippori Mincho",serif';cx.fillText("LA VOIE",60,36);
  cx.font='10.5px system-ui,sans-serif';cx.globalAlpha=.62;
  cx.fillText(I18N.T("un point toutes les trois étapes — meilleure étape {0}, soit {1} point{2} permanent{3} · {4} · {5} prêté{6} par la prière",
              S.record,ptsPerm(),ptsPerm()>1?"s":"",ptsPerm()>1?"s":"",ouv?I18N.T("{0} à poser",pl):I18N.T("verrouillés"),tl,tl>1?"s":""),60,50);
  cx.globalAlpha=1;
  /* fermer */
  cx.globalAlpha=surFermer(ARB.mx||0,ARB.my||0)?1:.55;
  ligne([[W-38,26],[W-22,42]],1.8,.6,ENCRE_J);
  ligne([[W-22,26],[W-38,42]],1.8,.6,ENCRE_J);
  cx.globalAlpha=1;
  /* les trois voies */
  ARBRE.forEach((v,vi)=>{
    const y=ARB_LY[vi];
    cx.textAlign="center";cx.fillStyle=ENCRE_J;
    cx.font='600 19px "Shippori Mincho",serif';cx.fillText(v.voie.slice(0,1),44,y+6);
    cx.globalAlpha=.5;cx.font='9px system-ui,sans-serif';
    cx.fillText(v.voie.slice(4),44,y+24);cx.globalAlpha=1;
    v.n.forEach((q,i)=>{
      const p=posNoeud(vi,i), r=aRang(q.id), ouvert=prereq(q.id);
      if(i>0){const a=posNoeud(vi,i-1);
        arcVoie(a[0]+ARB_NR,a[1],p[0]-ARB_NR,p[1],aRang(v.n[i-1].id)>0)}
      const surv=ARB.surv===q.id;
      if(surv){cx.globalAlpha=.13;cx.beginPath();
        cx.arc(p[0],p[1],ARB_NR+8,0,6.283);cx.fillStyle=ENCRE_J;cx.fill();cx.globalAlpha=1}
      cx.beginPath();cx.arc(p[0],p[1],ARB_NR,0,6.283);
      if(r>0){cx.fillStyle=ENCRE_J;cx.fill()}
      else{cx.fillStyle=PAPIER_J;cx.fill();
        cx.strokeStyle=ENCRE_J;cx.lineWidth=1.4;cx.globalAlpha=ouvert?.8:.3;
        cx.stroke();cx.globalAlpha=1}
      if(aTemp(q.id)){                    /* ce qui n'est que prêté */
        cx.beginPath();cx.arc(p[0],p[1],ARB_NR+3.5,0,6.283);
        cx.strokeStyle=ROUGE;cx.lineWidth=1.6;cx.stroke()}
      cx.textAlign="center";cx.textBaseline="middle";
      cx.globalAlpha=ouvert||r>0?1:.32;
      cx.fillStyle=r>0?PAPIER_J:ENCRE_J;
      cx.font='600 15px "Shippori Mincho",serif';cx.fillText(q.kan,p[0],p[1]+1);
      cx.textBaseline="alphabetic";
      cx.fillStyle=ENCRE_J;cx.font='9px system-ui,sans-serif';
      cx.fillText(q.nom,p[0],p[1]+ARB_NR+13);
      cx.globalAlpha=(ouvert||r>0)?.62:.22;
      cx.font='8.5px system-ui,sans-serif';
      cx.fillText(r+" / "+q.max,p[0],p[1]-ARB_NR-7);
      cx.globalAlpha=1})});
  /* le bandeau du bas : ce que fait le nœud sous le curseur */
  cx.globalAlpha=.30;ligne([[26,286],[W-26,286]],1,.8,ENCRE_J);cx.globalAlpha=1;
  cx.textAlign="left";cx.fillStyle=ENCRE_J;
  const q=ARB.surv?NOEUD(ARB.surv):null;
  if(q){
    const r=aRang(q.id);
    cx.font='600 12px "Shippori Mincho",serif';
    cx.fillText(q.kan+"  "+q.nom+"   "+r+" / "+q.max,26,306);
    cx.globalAlpha=.66;cx.font='10.5px system-ui,sans-serif';
    cx.fillText(r?q.eff(r):"aucun effet pour l'instant"+
      (q.max?" — au premier rang : "+q.eff(1):""),26,321);
    cx.globalAlpha=1
  }else{
    cx.globalAlpha=.55;cx.font='10.5px system-ui,sans-serif';
    cx.fillText(ouv
      ? "Clique un nœud pour y poser un point. Chaque nœud demande le précédent."
      : "Les points permanents se répartissent avant de reprendre la route. La prière, elle, prête à tout moment.",26,306);
    cx.fillText("Échap ou le soleil pour refermer"+(poses(1)>0||(ouv&&poses(0)>0)?"  ·  R pour tout reprendre":""),26,321);
    cx.globalAlpha=1}
  cx.restore();cx.textAlign="left";cx.textBaseline="alphabetic"
}
const dureeBeni=()=>Math.round(360*(1+aRang("kago")*.5));
AMEL.forEach(a=>S.niv[a.id]=0);
let E=null, pose="garde", poseF=[], degats=[], eclabs=[];

