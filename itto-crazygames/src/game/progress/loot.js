/* ---------- 授 · ce que le boss laisse ---------- */
/* Ce n'etait pas pose la par personne : c'est le gardien de la barriere
   qui le portait. Quand il tombe, les trois objets partent de sa poitrine,
   volent, retombent sur le chemin, puis attendent en tournant sur eux-
   memes. Le heros les ramasse en avancant. C'est le materiel du champ. */

const DONS=[
  {id:"pinceau", kan:"筆",nom:"The brush",
   txt:"A brush with a bamboo shaft. The silk at the tip is still stiff."},
  {id:"encre",   kan:"墨",nom:"Road ink",
   txt:"An ink stick pressed from the earth of this place. Every region has its own."},
  {id:"parchemin",kan:"図",nom:"The blank plan",
   txt:"A roll of heavy paper, ruled with thread. A plot, not yet drawn."}
];
function aDon(id){return !!(S.dons&&S.dons[id])}

/* --- le dessin de chaque objet, en petit --- */
function objPinceau(s){
  ligne([[0,10*s],[0,-6*s]],2.6*s,.5,"#7d6242");
  forme([[-1.8*s,-6*s],[1.8*s,-6*s],[1.5*s,-9*s],[-1.5*s,-9*s]],.5,"#3b3227");
  forme([[-1.5*s,-9*s],[1.5*s,-9*s],[0,-15*s]],.6,ENCRE);
  cx.globalAlpha=.5;ligne([[0,8*s],[0,2*s]],1*s,.4,"#a68a5e");cx.globalAlpha=1
}
function objEncre(s){
  forme([[-4.5*s,7*s],[4.5*s,7*s],[4*s,-7*s],[-4*s,-7*s]],.5,ENCRE);
  cx.globalAlpha=.4;
  forme([[-4.5*s,7*s],[-1*s,7*s],[-1*s,-7*s],[-4*s,-7*s]],.4,PAPIER);
  cx.globalAlpha=1;
  cx.globalAlpha=.75;
  forme([[-3.4*s,-2*s],[3.2*s,-2*s],[3.2*s,-4.6*s],[-3.4*s,-4.6*s]],.4,OR);
  cx.globalAlpha=1
}
function objParchemin(s){
  forme([[-7*s,-5*s],[7*s,-5*s],[7*s,5*s],[-7*s,5*s]],.5,"#e6dcbe");
  cx.globalAlpha=.34;
  for(let k=-2;k<=2;k++)ligne([[k*2.6*s,-4.4*s],[k*2.6*s,4.4*s]],.7,.3,ENCRE);
  for(let k=-1;k<=1;k++)ligne([[-6.4*s,k*3*s],[6.4*s,k*3*s]],.7,.3,ENCRE);
  cx.globalAlpha=1;
  ligne([[-7.6*s,-6*s],[-7.6*s,6*s]],2.4*s,.4,"#7d6242");
  ligne([[7.6*s,-6*s],[7.6*s,6*s]],2.4*s,.4,"#7d6242")
}
const DESSIN_DON={pinceau:objPinceau,encre:objEncre,parchemin:objParchemin};

/* --- ce qui tombe du gardien --- */
/* Un objet vit trois temps : il vole (vol), il attend (pose), il rejoint
   la main (prise). Rien n'est ancre a l'ecran : tout est en coordonnees
   du monde, sinon le chemin defilerait sous les objets. */
const DROP=[];
function lacherDons(wx,y){
  DONS.forEach((d,i)=>{
    if(aDon(d.id))return;
    DROP.push({id:d.id,kan:d.kan,wx:wx,y:y,
      vx:-1.9-i*1.15+Math.random()*.6,     /* ils partent vers le heros */
      vy:-6.4-Math.random()*2.2,
      etat:"vol",t:0,ph:i*2.1,pris:0})});
  if(DROP.length)secousse(5)
}
function majDrop(){
  for(let i=DROP.length-1;i>=0;i--){
    const o=DROP[i];o.t++;
    if(o.etat==="vol"){
      o.wx+=o.vx;o.y+=o.vy;o.vy+=.62;
      if(o.y>=PIED_S){                      /* il touche le chemin */
        o.y=PIED_S;o.etat="pose";o.t=0;
        for(let k=0;k<7&&eclabs.length<80;k++)
          eclabs.push({x:212+(o.wx-ROUTE.d)+jx(7),y:PIED_S-2,vx:jx(1.6),vy:-.8+jx(.7),
                       r:.8+Math.random()*1.4,t:.8,col:OR})}
    }
    else if(o.etat==="pose"){
      const ex=212+(o.wx-ROUTE.d);
      if(Math.abs(ex-232)<40){o.etat="prise";o.t=0;   /* il vient a la main */
        o.x0=ex;o.y0=o.y-16}
    }
    else if(o.etat==="prise"){
      const p=Math.min(1,o.t/9);
      if(p>=1){
        if(!o.pris){
          o.pris=1;
          if(!S.dons)S.dons={};
          S.dons[o.id]=1;
          const d=DONS.find(z=>z.id===o.id);
          note(d.nom+" — "+d.txt);
          for(let k=0;k<16&&eclabs.length<80;k++)
            eclabs.push({x:238+jx(11),y:PIED_S-72+jx(20),vx:jx(2.6),vy:-2+jx(1.6),
                         r:.9+Math.random()*2,t:1,col:OR});
          maj()}
        if(o.t>26)DROP.splice(i,1)}
    }
  }
}
function dessinerDrop(){
  DROP.forEach(o=>{
    if(o.pris&&o.etat==="prise")return;
    const dess=DESSIN_DON[o.id];
    if(o.etat==="prise"){
      /* il file vers la ceinture du heros en retrecissant */
      const p=Math.min(1,o.t/9), e=1-p*p;
      const x=o.x0+(238-o.x0)*p, y=o.y0+((PIED_S-64)-o.y0)*p;
      cx.globalAlpha=.20*(1-p);tache(x,y,20*(1-p)+6,2,OR);cx.globalAlpha=1;
      cx.save();cx.translate(x,y);cx.scale(Math.max(.05,e),Math.max(.05,e));
      dess(1.15);cx.restore();
      /* le kanji monte et s'efface */
      cx.globalAlpha=Math.max(0,.75-p*.75);
      cx.textAlign="center";cx.fillStyle=ENCRE;
      cx.font='600 12px "Shippori Mincho",serif';cx.fillText(o.kan,x,y-26-p*16);
      cx.textAlign="left";cx.globalAlpha=1;return}
    const x=212+(o.wx-ROUTE.d);
    if(x<-40||x>W+40)return;
    if(o.etat==="vol"){
      cx.globalAlpha=.14;tache(x,PIED_S+2,7,1.6,ENCRE);cx.globalAlpha=1;
      cx.globalAlpha=.16;tache(x,o.y,14,2,OR);cx.globalAlpha=1;
      cx.save();cx.translate(x,o.y);cx.rotate(o.t*.34);dess(1.15);cx.restore();return}
    /* pose : il flotte, tourne lentement, et rend un peu de lumiere */
    const t=tick*.055+o.ph;
    const yy=o.y-16-Math.sin(t)*3.4;
    const l=Math.abs(Math.cos(t*.5));
    cx.globalAlpha=.16+Math.sin(t)*.05;
    cx.beginPath();cx.ellipse(x,o.y+2,9-Math.sin(t)*2,3,0,0,6.283);
    cx.fillStyle=ENCRE;cx.fill();cx.globalAlpha=1;
    cx.globalAlpha=.13+.07*Math.sin(tick*.09+o.ph);
    tache(x,yy,17,2,OR);
    cx.globalAlpha=.22;tache(x,yy,9,1.4,OR);cx.globalAlpha=1;
    cx.save();cx.translate(x,yy);cx.scale(Math.max(.18,l),1);dess(1.15);cx.restore();
    cx.globalAlpha=.5+.3*Math.sin(tick*.07+o.ph);
    cx.textAlign="center";cx.fillStyle=ENCRE;
    cx.font='600 11px "Shippori Mincho",serif';cx.fillText(o.kan,x,yy-22);
    cx.textAlign="left";cx.globalAlpha=1})
}

function decorStation(sx,complet,ouv){
  if(HALTE.type==="village"){decorPorte(sx,complet,ouv);return}
  if(HALTE.type==="appel"){decorAppel(sx,complet,ouv);return}
  if(HALTE.type==="sanctuaire"){bosquet(sx,complet,ouv);return}
  if(HALTE.type==="repos"){decorRepos(sx,complet,ouv);return}
  if(HALTE.type==="marchand"){decorMarchand(sx,complet,ouv);return}
  cx.globalAlpha=1;
  borne(sx(0),PIED_S+2,44,HALTE.type);
  cx.globalAlpha=1
}
function poteauSortie(x){
  ligne([[x,PIED_S+2],[x,PIED_S-44]],3,.8);
  forme([[x-2,PIED_S-44],[x+24,PIED_S-47],[x+24,PIED_S-34],[x-2,PIED_S-36]],1.1)
}
function dessinerHalte(){
  const M=monde(), v=VENT();
  const sx=o=>212+(HALTE.wx+o-ROUTE.d);
  ENCRE=M.inverse?ENCRE_N:ENCRE_J;INV=M.inverse?1:0;PAPIER=INV?PAPIER_N:PAPIER_J;
  if(INV){cx.fillStyle=PAPIER_N;cx.fillRect(0,0,W,H);cx.drawImage(papN,0,0,W,H)}
  else{cx.fillStyle=PAPIER_J;cx.fillRect(0,0,W,H);cx.drawImage(pap,0,0,W,H)}
  M.ciel();M.fond();M.proche();
  brumeHorizon();
  planFixe(()=>{
    ligne([[-40,SOL],[W+40,SOL]],1.1,.6,lav(.42));
    cx.fillStyle=lav(.045);cx.fillRect(-40,SOL,W+80,H)});
  M.sol();
  ENCRE=ENCRE_J;
  decorStation(sx,1,1);
  poteauSortie(sx(sortieHalte()));
  if(HALTE.type==="rencontre"){
    const fx=sx(OFFSETS.elle);
    ombre(fx,PIED_S-12,20,.14);femme(fx,PIED_S-12,.94,tick,-1)}
  const s=.92+((HA.y-HAUT_H)/(BAS_H-HAUT_H))*.16;
  ombre(212,HA.y,25*s,.18);
  const po=HA.prier>0?"priere":(HA.pas?"marche":"garde");
  guerrier(212,HA.y,"samourai",po,HA.prier>0?tick:tick,HA.dir,s,v*.5);
  if(HA.prier>0){                        /* l'encens monte pendant la priere */
    cx.globalAlpha=.4;
    for(let i=0;i<3;i++){const p=((tick*.7+i*24)%72)/72;
      tache(226+Math.sin(p*6+i)*5,HA.y-70-p*44,1.4+p*2,1.2)}
    cx.globalAlpha=1}
  if(HA.pres){
    const q=sx(HA.pres.o);
    cx.globalAlpha=.5+.3*Math.sin(tick*.15);
    ligne([[q-13,PIED_S+12],[q+13,PIED_S+12]],1.6,.9,ROUGE);
    cx.globalAlpha=1}
  ENCRE=INV?ENCRE_N:ENCRE_J;
  if(HALTE.type!=="repos"&&HALTE.type!=="marchand")M.avant();
  ENCRE=ENCRE_J;
  poussiere(true);vignette();cartouche()
}

/* ---------- breches de la lame ---------- */
function usure(){                        /* la lame s'ebreche et mord moins bien */
  if(S.breches>=100)return aRang("inflexible")?.45:.15;
  return Math.max(.4,1-S.breches*.006)
}
function beni(){return S.benediction>0?1.6:1}
function gagnerPriere(){
  const g=1+aRang("zen");
  S.ptsTemp+=g;
  note(I18N.T("Reflection earns you {0} of Way",g>1?I18N.T("{0} points",g):"one point")+" — it will die with you.")
}
function ebrecher(){
  if(S.breches>=100)return;
  if(Math.random()<Math.max(.06,.34-aRang("fil")*.08))S.breches++;
  if(S.breches===100)note("Your blade breaks. It must be reforged.");
  else if(S.breches===70&&!S.avert70){S.avert70=1;note("The edge of your blade is dulling.")}
}
function coutReparation(){return Math.ceil(180*S.breches*(1+S.voie*.35))}
function reparer(){
  if(S.breches<1){note("Your blade is intact.");return}
  const c=coutReparation();
  if(S.mon<c){note(I18N.T("The blacksmith wants {0} 銭. You don't have it.",num(c)));return}
  S.mon-=c;S.breches=0;S.avert70=0;bruit("marteau");
  note("The blade is reforged. The edge is clean.");maj()
}

