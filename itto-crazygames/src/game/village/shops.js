/* ---------- 鍛 · les comptoirs du village ---------- */
/* Les rangs ne s'achetent plus dans une page sous le jeu : on va les
   chercher la ou ils se justifient. Le forgeron tient la lame, l'aubergiste
   loue des bras. Le village cesse d'etre un decor. */
const BOU={ouvert:0,sec:0,surv:-1};
const BOU_Y0=92, BOU_H=31;
function ouvrirBoutique(sec){
  BOU.ouvert=1;BOU.sec=sec;BOU.surv=-1;ARB.ouvert=0;
  if(sec===0&&tu()===TU_FORGE)tuAvancer(TU_ACHAT);
  maj()
}
function fermerBoutique(){BOU.ouvert=0;BOU.surv=-1;maj()}
function lignesBoutique(){
  const l=AMEL.filter(a=>a.col===BOU.sec).map(a=>({t:"amel",a}));
  if(BOU.sec===0&&S.breches>0)l.unshift({t:"forge"});
  return l
}
function ligneSous(y){
  const l=lignesBoutique();
  for(let i=0;i<l.length;i++){
    const yy=BOU_Y0+i*BOU_H;
    if(y>=yy-4&&y<yy+BOU_H-6)return i}
  return -1
}
function acheterLigne(i){
  const l=lignesBoutique()[i];if(!l)return;
  if(l.t==="forge"){reparer();return}
  const c=cout(l.a);
  if(S.mon<c){note("Il te manque "+num(c-S.mon)+" 銭.");return}
  const av=gardeMax();
  S.mon-=c;S.niv[l.a.id]++;bruit("achat");svMarque();
  /* on n'enfile pas un plastron troue : le gain de garde arrive rempli */
  if(l.a.pv||l.a.pvm)S.vie=Math.min(gardeMax(),S.vie+Math.max(0,gardeMax()-av));
  if(tu()===TU_ACHAT)tuAvancer(TU_ROUTE);
  maj()
}
function dessinerBoutique(){
  /* la cible du didacticiel se signale avant que le reste soit peint */
  if(!BOU.ouvert)return;
  const forge=BOU.sec===0;
  const ENS=[["鍛","LA FORGE","Ce que tu portes toi-même."],
             ["宿","L'AUBERGE","Ceux qui frappent sans toi."],
             ["具","L'ARMURERIE","Ce qui te garde debout."],
             ["術","LE SANCTUAIRE","Ce qui frappe à ta place, de loin en loin."]][BOU.sec]||[];
  cx.save();
  cx.fillStyle=PAPIER_J;cx.globalAlpha=.94;cx.fillRect(0,0,W,H);cx.globalAlpha=1;
  cx.drawImage(pap,0,0,W,H);
  /* l'enseigne */
  cx.fillStyle=ENCRE_J;cx.textAlign="left";
  cx.font='600 26px "Shippori Mincho",serif';cx.fillText(ENS[0],26,50);
  cx.font='600 13px "Shippori Mincho",serif';
  cx.fillText(ENS[1],60,38);
  cx.globalAlpha=.62;cx.font='10.5px system-ui,sans-serif';
  cx.fillText(ENS[2],60,52);
  cx.globalAlpha=1;
  /* la bourse */
  cx.textAlign="right";
  cx.font='600 15px "Shippori Mincho",serif';cx.fillText(num(S.mon)+" 銭",W-58,42);
  cx.globalAlpha=.5;cx.font='9.5px system-ui,sans-serif';
  cx.fillText("en bourse",W-58,54);cx.globalAlpha=1;
  cx.globalAlpha=surFermerB(ARB.mx||0,ARB.my||0)?1:.55;
  ligne([[W-40,26],[W-24,42]],1.8,.6,ENCRE_J);
  ligne([[W-24,26],[W-40,42]],1.8,.6,ENCRE_J);
  cx.globalAlpha=1;
  cx.globalAlpha=.3;ligne([[26,66],[W-26,66]],1,.8,ENCRE_J);cx.globalAlpha=1;
  /* les rangs */
  const __tuCible=tuLigneCible();
  lignesBoutique().forEach((l,i)=>{
    const y=BOU_Y0+i*BOU_H, surv=BOU.surv===i;
    let kan,nom,eff,rg,prix,peut;
    if(l.t==="forge"){
      kan="打";nom="Reforger la lame";
      eff=S.breches>=100?"la lame est brisée — elle ne mord plus qu'à ×0,15"
                        :S.breches+" brèches, dégâts −"+Math.round((1-usure())*100)+" %";
      rg="";prix=coutReparation();peut=S.mon>=prix
    }else{
      const a=l.a, v=lvl(a.id);
      kan=a.kan;nom=a.nom;eff=a.eff(v);rg=v?"rang "+v:"";
      prix=cout(a);peut=S.mon>=prix
    }
    if(surv){cx.globalAlpha=.07;cx.fillStyle=ENCRE_J;
      cx.fillRect(26,y-6,W-52,BOU_H-6);cx.globalAlpha=1}
    if(i===__tuCible){                   /* la ligne que le didacticiel montre */
      /* pas de liseré ici : c'est la trouee du voile qui l'encadre. On ne
         garde que le chevron dans la marge, pour dire de quel cote lire. */
      const b=.5+.5*Math.sin(tick*.13);
      cx.globalAlpha=.45+b*.45;
      forme([[16,y+1],[24,y+7],[16,y+13],[19,y+7]],1,ROUGE);
      cx.globalAlpha=1;cx.fillStyle=ENCRE}
    cx.globalAlpha=peut?1:.38;
    cx.textAlign="left";cx.fillStyle=ENCRE_J;
    cx.font='600 17px "Shippori Mincho",serif';cx.fillText(kan,32,y+13);
    cx.font='600 12px "Shippori Mincho",serif';cx.fillText(nom,62,y+8);
    cx.globalAlpha=peut?.62:.28;cx.font='10px system-ui,sans-serif';
    cx.fillText(eff,62,y+20);
    cx.globalAlpha=peut?.8:.32;cx.textAlign="right";
    cx.font='10px system-ui,sans-serif';cx.fillText(rg,W-140,y+14);
    cx.globalAlpha=1;
    cx.fillStyle=peut?ENCRE_J:ENCRE_J;cx.globalAlpha=peut?1:.34;
    cx.font='600 12px "Shippori Mincho",serif';
    cx.fillText(num(prix)+" 銭",W-32,y+14);
    cx.globalAlpha=1
  });
  /* le pied */
  const nb=lignesBoutique().length, yb=Math.max(BOU_Y0+nb*BOU_H+8,300);
  cx.globalAlpha=.3;ligne([[26,yb-14],[W-26,yb-14]],1,.8,ENCRE_J);cx.globalAlpha=1;
  cx.textAlign="left";cx.globalAlpha=.55;cx.fillStyle=ENCRE_J;
  cx.font='10.5px system-ui,sans-serif';
  cx.fillText("Clique une ligne pour l'acheter  ·  Échap ou E pour ressortir",26,yb+2);
  cx.globalAlpha=1;
  cx.restore();cx.textAlign="left";cx.textBaseline="alphabetic"
}
function surFermerB(x,y){return BOU.ouvert&&x>W-48&&x<W-16&&y>18&&y<48}

