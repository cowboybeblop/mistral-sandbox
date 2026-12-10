/* =========================================================
   運 · LES OFFRES — ce qu'une pub récompensée peut donner
   ---------------------------------------------------------
   Toujours un choix du joueur, jamais imposé : une pub ne part que s'il
   appuie, et la récompense ne tombe qu'une fois la pub finie.
   · au début d'une vie : une bénédiction au choix (×1,5 frappe, +100
     garde, +3 points de Voie), et sauter les terres déjà traversées ;
   · à la fin : se relever avec un bouclier pour l'étape, ou doubler l'or
     gagné pendant cette vie.
   Le panneau est en HTML posé sur la scène ; tant qu'il est ouvert, la
   boucle ne tourne pas (voir pasBoucle).
   ========================================================= */
const OFFRE={on:0,occupe:0,el:null};
const BOUCL={t:0};                       /* l'éclat du bouclier quand un coup glisse */

function ofEl(tag,cls,txt){const e=document.createElement(tag);
  if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}

/* le panneau : un titre, des groupes de boutons, un bouton pour partir */
function ofOuvrir(kan,titre,sous){
  if(!OFFRE.el){OFFRE.el=ofEl("div");OFFRE.el.id="offre";document.body.appendChild(OFFRE.el)}
  const p=OFFRE.el;p.textContent="";
  const c=ofEl("div","ofc");p.appendChild(c);
  c.appendChild(ofEl("div","ofk",kan));
  c.appendChild(ofEl("h2","",titre));
  if(sous)c.appendChild(ofEl("p","ofs",sous));
  OFFRE.msg=ofEl("p","ofm","");
  OFFRE.on=1;OFFRE.occupe=0;p.classList.add("on");
  return c
}
function ofFermer(){OFFRE.on=0;if(OFFRE.el)OFFRE.el.classList.remove("on")}
function ofGroupe(c,titre){
  const g=ofEl("div","ofg");const h=ofEl("h3");
  h.appendChild(ofEl("span","",titre));h.appendChild(ofEl("span","ofpub","▶ AD"));
  g.appendChild(h);const b=ofEl("div","ofb");g.appendChild(b);c.appendChild(g);return b
}
function ofBouton(parent,kan,nom,sous,action){
  const b=ofEl("button","ofbt");
  b.appendChild(ofEl("b","",kan));b.appendChild(ofEl("span","ofn",nom));
  if(sous)b.appendChild(ofEl("small","",sous));
  b.onclick=()=>{if(OFFRE.occupe)return;bruit("clic");action(b)};
  parent.appendChild(b);return b
}
/* une pub, puis la récompense ; en cas d'échec, on le dit et rien ne change */
function ofPub(ok){
  OFFRE.occupe=1;OFFRE.msg.textContent="";
  const fin=()=>{OFFRE.occupe=0};
  const accorder=()=>{fin();ok();svMarque();maj()};
  const refus=()=>{fin();OFFRE.msg.textContent="No ad available right now. Try again in a moment."};
  if(window.pubRecompense)pubRecompense(accorder,refus);else accorder()
}
function ofFin(c,txt,action){
  c.appendChild(OFFRE.msg);
  const b=ofEl("button","ofx",txt);
  b.onclick=()=>{if(OFFRE.occupe)return;bruit("clic");ofFermer();action()};
  c.appendChild(b)
}

/* ---------- 始 · le début d'une vie ---------- */
/* la première étape de chaque terre, et la route sans fin */
const zoneDebut=i=>{let e=1;for(let j=0;j<i;j++)e+=zoneLong(j);return e};
function sauterA(e){
  ouvrirEtape(e);S.station=iHalte();S.vie=gardeMax();
  allerMonde(regionCible());troupeVider();
  note(I18N.T("You set out from stage {0}.",S.voie))
}
function offreDebut(){
  if(!PUBS_RECOMPENSES||tuActif())return; /* le didacticiel d'abord */
  const c=ofOuvrir("運","A new blade takes the road",
    "An ad, if you want it, for a better start. Everything else stays as it is.");
  /* 1 · une bénédiction pour cette vie */
  const b=ofGroupe(c,"A blessing for this life");
  const benir=(f,txt)=>ofPub(()=>{f();b.textContent="";b.appendChild(ofEl("p","ofok","✓ "+txt));
    note(txt)});
  ofBouton(b,"刃","×1.5 attack","strikes and allies, for this life",
    ()=>benir(()=>{S.run.atk=1},I18N.T("×1.5 attack for this life.")));
  ofBouton(b,"盾","+100 guard","for this life",
    ()=>benir(()=>{S.run.garde=100;S.vie=gardeMax()},I18N.T("+100 guard for this life.")));
  ofBouton(b,"道","+3 Way points","to place in the tree, for this life",
    ()=>benir(()=>{S.ptsTemp=(S.ptsTemp|0)+3},I18N.T("+3 Way points for this life.")));
  /* 2 · repartir plus loin : seulement des terres déjà atteintes */
  const L=[];
  for(let i=1;i<ZONE_N;i++){const e=zoneDebut(i);
    if(S.record>=e)L.push([MONDES[i].kan,MONDES[i].nom,e])}
  if(S.record>ZONE_CYCLE)L.push(["無限","The endless road",ZONE_CYCLE+1]);
  if(L.length){
    const g=ofGroupe(c,"Skip the lands you have already crossed");
    L.forEach(([k,n,e])=>ofBouton(g,k,n,I18N.T("from stage {0}",e),
      ()=>ofPub(()=>{ofFermer();sauterA(e)})))}
  ofFin(c,"Set out",()=>{})
}

/* ---------- 終 · la fin d'une vie ---------- */
function offreFin(fin,g){
  const mort=fin==="combat";
  const passer=()=>lancerSuccession(mort?"combat":undefined,g);
  const peutRelever=mort&&!S.run.rev, peutDoubler=(S.run.or|0)>0&&!S.run.x2;
  if(!PUBS_RECOMPENSES||(!peutRelever&&!peutDoubler)){passer();return}
  const c=ofOuvrir("終",mort?I18N.T("You fall at stage {0}.",S.voie):"You lay down the blade.",
    "Before the blade passes on:");
  const b=ofGroupe(c,"One last chance");
  if(peutRelever)ofBouton(b,"甦","Rise again","full guard, and a shield until the end of this stage",
    ()=>ofPub(()=>{S.run.rev=1;S.vie=gardeMax();S.run.boucl=S.voie;BOUCL.t=1;ofFermer();
      note("You rise again. A shield holds until the end of the stage.")}));
  if(peutDoubler){const or=S.run.or|0;
    ofBouton(b,"銭","×2 gold of this life",I18N.T("+{0} 銭",num(or)),
      el=>ofPub(()=>{S.mon+=or;S.run.x2=1;el.disabled=true;el.classList.add("pris");
        note(I18N.T("The gold of this life is doubled: +{0} 銭.",num(or)))}))}
  ofFin(c,mort?"Pass the blade":"Lay it down",passer)
}

/* ---------- 盾 · le bouclier de la relève ---------- */
const bouclierActif=()=>S.run.boucl&&S.run.boucl===S.voie;
/* un cercle d'encre dorée autour de lui, qui respire ; il s'éclaire quand un coup glisse */
function dessinerBouclier(x,y){
  if(!bouclierActif())return;
  const r=52+Math.sin(tick*.25)*2, a=.48+BOUCL.t*.45;
  cx.save();cx.globalAlpha=a;cx.strokeStyle=OR;cx.lineWidth=2.2+BOUCL.t*2;
  cx.beginPath();cx.ellipse(x+4,y-50,r*.72,r,0,.25,6.1);cx.stroke();
  cx.globalAlpha=a*.5;cx.lineWidth=1;
  cx.beginPath();cx.ellipse(x+4,y-50,r*.82,r*1.1,0,3.4,9.2);cx.stroke();
  cx.restore();
  BOUCL.t=Math.max(0,BOUCL.t-.12)
}
