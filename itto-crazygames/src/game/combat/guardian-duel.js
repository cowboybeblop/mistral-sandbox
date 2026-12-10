/* ---------- 関守 · la mecanique du gardien ---------- */
/* Une seule idee au depart, et elle doit s'apprendre sans un mot :
   tant que le fer est devant lui, frapper ne sert a rien. Il faut le
   laisser faucher, et frapper dans le temps ou il se rattrape.
   S'y ajoutent deux choses, et deux seulement :
   — la parade : au bout de sa levee s'ouvre une fenetre ou la barre
     d'espace renvoie le coup au lieu de le subir ;
   — les paliers : a 66 % puis 33 % de sa garde, il perd une piece de
     lui-meme et change d'arme. Sa vie est bloquee au seuil pendant la
     rupture, sinon un gros coup sautait le palier et l'on ne voyait rien.
   Les zones suivantes empileront sur ce squelette. */

/* Chaque palier a son rythme, sa fenetre de parade et son kanji. Plus il
   se decouvre, plus il frappe vite et plus la fenetre se resserre :
   c'est la seule courbe de difficulte du combat. */
/* Un gardien par region. Chacun a ses trois paliers : le rythme du
   tambour, le nombre de cercles, la fenetre d'esquive et ce qu'il devient.
   Tout le reste du combat — blocage de garde, mesure, rupture, eclats —
   est commun, donc ajouter une region revient a ajouter une entree ici. */
function tiers(bpm,notes,esq,fen,kan,nom,dit,bP,bN,bS){
  return {bPoste:bP,bNagi:bN,bSuki:bS,bpm:bpm,notes:notes,esq:esq,fen:fen,
          ech:1,kan:kan,nom:nom,dit:dit}
}
const GARDIENS={
 route:{types:["sekimori","sekimori2","sekimori3"],mult:30,meca:"feinte",mecaDes:1,dgt:.16,dons:1,
  tiers:[
   tiers(76,4,11,.40,"関","関守 le Gardien",
     "Il tient encore le poste. Le fer est trop long pour toi.",4,1.5,3),
   tiers(88,4,9,.58,"破","関守 · l'armure tombée",
     "L'armure a sauté. Il prend un sabre — et il se rapproche.",4,1.4,2.5),
   tiers(100,4,8,.72,"狂","関守 · le dernier souffle",
     "Le casque roule dans la poussière. Il n'a plus qu'un tronçon.",3.5,1.3,2.5)]},

 oni:{types:["hozuki1","hozuki2","hozuki3"],mult:36,meca:"oscille",mecaDes:0,dgt:.19,
  tiers:[
   tiers(84,4,10,.42,"灯","鬼灯 le Porteur de lanternes",
     "Sept lanternes se balancent. Elles ne s'éteignent pas.",4,1.5,3),
   tiers(96,4,8,.56,"焔","鬼灯 · le fléau",
     "Quatre lanternes éclatent. Ce qui en sort ne redescend pas.",4,1.4,2.5),
   tiers(108,4,7,.70,"灰","鬼灯 · les fils nus",
     "La perche a cassé. Il lui reste trois fils et trois crânes.",3.5,1.3,2.5)]},

 guerre:{types:["gunbai1","gunbai2","gunbai3"],mult:42,meca:"horschamp",mecaDes:0,dgt:.22,
  tiers:[
   tiers(92,4,10,.44,"軍","軍配 le Général au faucon",
     "Il ne frappe pas lui-même. Il fait signe, et le ciel tombe.",4,1.5,3),
   tiers(104,4,8,.58,"刀","軍配 · le tachi",
     "Le gunbai est fendu. Il dégaine — il a décidé de se battre.",3.5,1.4,2.5),
   tiers(116,6,7,.72,"旗","軍配 · la hampe",
     "Le faucon ne revient pas. Il arrache une bannière et la tient.",3,1.3,2.5)]},

 riz:{types:["doro1","doro2","doro3"],mult:48,meca:"plonge",mecaDes:0,dgt:.25,
  tiers:[
   tiers(88,4,10,.44,"鎌","泥主 le Maître de la boue",
     "La faucille part au bout de la chaîne. L'eau ne bouge pas.",4,1.5,3),
   tiers(100,4,8,.58,"鎖","泥主 · la faucille",
     "La chaîne casse. Il doit venir à toi — et l'eau monte.",3.5,1.4,2.5),
   tiers(112,4,7,.72,"泥","泥主 · les mains nues",
     "La faucille reste plantée dans la digue. L'eau t'arrive au mollet.",3,1.3,2.5)]},

 col:{types:["fubuki1","fubuki2","fubuki3"],mult:54,meca:"blanc",mecaDes:1,dgt:.28,
  tiers:[
   tiers(100,4,10,.46,"風","吹雪主 le Maître du blizzard",
     "Il souffle. On ne voit pas où il finit.",4,1.5,3),
   tiers(112,4,8,.60,"氷","吹雪主 · les éclats",
     "La glace du torse se fend. Ce qui était pris dedans s'envole.",3.5,1.4,2.5),
   tiers(126,6,6,.74,"主","吹雪主 · l'homme dessous",
     "La neige tombe de lui. C'est un vieillard, et il est très maigre.",3,1.3,2.5)]}
};
/* le gardien de la region courante, ou rien si elle n'en a pas encore */
const gardienIci=()=>GARDIENS[monde().id]||null;
/* la seconde mecanique du gardien, si son palier l'a deja ouverte */
const meca=()=>(E&&E.zone&&E.M&&E.tier>=E.Mdes)?E.M:null;
const gardienFait=id=>!!(S.gardiens&&S.gardiens[id]);
const G_SEUIL=[1,.66,.33];
/* 床 · LE PLANCHER DU PALIER.
   Pendant la phase fissure sa garde est calee sur le seuil : le passage
   ne se paie pas en points de vie, il se paie a sa conclusion. Ce
   verrouillage etait pose une fois par IMAGE, dans majGardien — donc
   deux ou trois clics tombant dans le meme intervalle de 83 ms passaient
   dessous, et au second palier (33 %) ils suffisaient a le tuer avant que
   le verrou ne repasse. Il est maintenant applique au moment ou les
   degats sont retires, ce qui ne laisse aucun intervalle. */
function planchePalier(){
  if(!E||!E.zone||E.phase!=="fissure")return;
  const i=Math.min(G_SEUIL.length-1,(E.suiv===undefined?E.tier+1:E.suiv));
  const s=E.pvMax*G_SEUIL[i];
  if(E.pv<s)E.pv=s;
}               /* la garde ou chaque palier se declenche */
/* La garde des gardiens etait absolue — de 300 000 a 1 400 000 — parce
   qu'une region commencait a l'etape 300, ou un homme ordinaire en vaut
   deja 10^41 : elle ne pesait rien, et tout le combat tenait au rythme.
   Ramenee a l'etape 15, la meme valeur fait cent soixante fois la garde
   d'un homme du moment : le premier gardien devenait un mur de patience.
   On l'exprime donc en hommes de la meme etape, comme le masque, ce qui
   la fait suivre la courbe ou qu'on la place. `mult` est ce compte, par
   region ; EQ.gardien regle l'ensemble d'un cran. */
function gardienPv(GD){
  const homme=EQ.pvBase*Math.pow(EQ.pvPas,S.voie-1)*(1+EQ.pvMonte);
  return Math.max(40,Math.floor(homme*(GD.mult||30)*EQ.gardien))
}
const G_CHUTE=34, G_RUPT=66;             /* durees, en images */
const gt=()=>(E&&E.G?E.G:GARDIENS.route.tiers)[(E&&E.tier)|0];
/* l'avancee du geste en cours, de 0 a 1 : c'est elle qui anime la fauche */
const nagiU=()=>{const d=dNagi();return d?Math.max(0,Math.min(1,1-E.pt/d)):1};
/* la fauche se joue image par image : cinq etapes, du fer haut au bras tendu */
const POSE_FAUCHE=["fauche1","fauche2","fauche3","fauche4","nagi"];
/* Un temps du tambour, en secondes. Toutes les durees du combat en
   derivent : la levee dure exactement une note de plus qu'il n'y a de
   cercles, donc la mesure ne peut pas deborder sur la fauche. */
const bt=n=>n*60/gt().bpm;
const dPoste=()=>bt(gt().bPoste),
      /* un passage ecrit dure ce qu'il dure : il ne se compte plus en
         temps de tambour, sinon la mesure deborderait sur la fauche */
      dLeve=()=>{const P=passage();return P?P.duree:bt(gt().notes*.5+1)},
      dNagi=()=>bt(gt().bNagi),   dSuki=()=>bt(gt().bSuki);

/* ce que vaut un coup selon la phase : c'est tout l'equilibrage du combat */
const G_MULT={poste:.16,leve:.50,nagi:.65,suki:2.30};
function multGardien(){
  if(!E||!E.zone)return 1;
  if(E.rupt>0)return 0;                  /* pendant la rupture il est hors d'atteinte */
  if(E.sub>0)return 0;                   /* et sous l'eau, encore moins */
  if(E.phase==="suki"&&E.pare)return 3.60;
  return G_MULT[E.phase]!==undefined?G_MULT[E.phase]:1
}

/* --- 破 · les eclats d'armure --- */
/* De vrais morceaux qui tombent et roulent, pas une bouffee de particules :
   on doit reconnaitre une epauliere, un pan de kusazuri, un casque. */
const FRAG=[];
function eclat(x,y,pts,vx,vy,rv){
  if(FRAG.length>60)return;
  FRAG.push({x,y,pts,vx,vy,r:0,rv,t:0,sol:0})
}
function fragArmure(bx,by,e,gros){
  const P=(w,h)=>[[-w,-h],[w,-h*.8],[w*.8,h],[-w*.9,h*.85]];
  const n=gros?9:6;
  for(let k=0;k<n;k++){
    const w=(gros?4.5:3.2)*e*(.7+Math.random()*.8);
    const h=(gros?3.4:2.4)*e*(.7+Math.random()*.9);
    eclat(bx+jx(16*e),by-30*e+jx(40*e),P(w,h),
          -1.4-Math.random()*3.4, -3.2-Math.random()*3.6, (Math.random()-.5)*.42)}
}
function majFrag(){
  for(let i=FRAG.length-1;i>=0;i--){
    const f=FRAG[i];f.t++;
    if(!f.sol){
      f.x+=f.vx;f.y+=f.vy;f.vy+=.52;f.r+=f.rv;
      if(f.y>=PIED_E){                    /* il touche le sol et rebondit court */
        f.y=PIED_E;f.vy*=-.32;f.vx*=.55;f.rv*=.4;
        if(Math.abs(f.vy)<1.2){f.sol=1;f.vy=0;f.vx=0;f.rv=0}}
    }else f.x-=ROUTE.arret?0:2.2;         /* une fois pose, le chemin l'emporte */
    if(f.t>260||f.x<-60)FRAG.splice(i,1)}
}
function dessinerFrag(){
  FRAG.forEach(f=>{
    const a=f.t>210?Math.max(0,1-(f.t-210)/50):1;
    if(f.sol){cx.globalAlpha=.13*a;tache(f.x-2,PIED_E+2,5,1.4,ENCRE);cx.globalAlpha=1}
    cx.save();cx.translate(f.x,f.y);cx.rotate(f.r);
    cx.globalAlpha=a;forme(f.pts,.8);cx.globalAlpha=1;cx.restore()})
}

/* ---------- 間 · le temps du duel ---------- */
/* Le jeu tourne a 12 images par seconde : une image dure 83 ms, donc une
   fenetre de frappe « normale » n'en fait que deux ou trois — injouable.
   La reponse est de ralentir le temps pendant qu'elle est ouverte : le
   joueur retrouve des dixiemes de seconde reels, et le ralenti se voit,
   donc il previent.
   Un zoom avait ete essaye avec : il brouillait la lecture au lieu de
   l'aider, et il a ete retire. Le ralenti seul fait le travail. */
const VUE={ral:1,ralc:1};
/* ---------- 幕 · LE PASSAGE ----------
   Un temps de QTE n'etait qu'un anneau de plus par-dessus le jeu courant :
   on pouvait frapper normalement pendant, donc on ne savait jamais si l'on
   etait « dedans » ou non, et l'on tapait au hasard en esperant que ca
   compte. Un passage est maintenant un PLAN : deux bandes noires
   descendent, la camera avance d'un cran, le temps s'epaissit — et la lame
   est confisquee. Il n'y a plus qu'une chose a faire, donc on la fait.
   Le prix de cette lisibilite, c'est qu'un passage coute cher en duree :
   leur nombre a ete divise d'autant dans la table des paliers. */
const CIN={u:0, c:0, x:340, y:220};
let QTE_COUP=0;                          /* le seul coup qui passe les barres */
function majCine(){
  CIN.c=cineViser();
  CIN.u+=(CIN.c-CIN.u)*(CIN.c>CIN.u?.34:.20);   /* il entre vite, il sort doux */
  if(Math.abs(CIN.c-CIN.u)<.006)CIN.u=CIN.c;
  if(E&&!E.mort){
    /* le cadre se pose entre les deux, penche vers lui : c'est lui qu'on
       vient regarder, mais on doit continuer a se voir */
    CIN.x+=(212+(E.x-212)*.56-CIN.x)*.24;
    CIN.y+=((PIED_S-64)-CIN.y)*.24}
}
function cineViser(){
  if(!E||!E.zone||E.mort)return 0;
  if(E.rupt>0)return (E.esq&&!E.esq.fait)?1:0;
  if(!E.ry)return 0;
  const R=E.ry, D=R.n[R.n.length-1];
  /* Les barres doivent etre en place AVANT le premier cercle, sinon le
     flux commence hors cadre. On se cale donc sur l'approche du premier,
     pas sur un temps de tambour : un passage ecrit n'en a plus. */
  const e0=Math.max(0,R.n[0].s-(R.n[0].appr||.9)*.9);
  const ent=Math.max(0,Math.min(1,(R.t-e0)/Math.max(.12,R.n[0].s-e0)));
  const q=ryFen(D);
  const sor=Math.max(0,Math.min(1,(R.t-(D.s+q+.30))/.45));
  return Math.max(0,ent-sor)
}
/* La lame est confisquee des que les barres sont franchement la. */
const cineBloque=()=>CIN.u>.34;
/* De combien le cadre se resserre. Une mesure FABRIQUEE pose ses cercles
   sur le corps, au milieu de l'image : elle supporte le resserrement, et
   il lui fait du bien. Un passage ECRIT se sert de tout le cadre — au
   banc on place jusqu'au bord — et le resserrement en rognait sept, de
   deux a dix-huit pixels. Un cercle qu'on ne voit pas entier est une
   faute qu'on ne comprend pas : le passage ecrit se joue donc a plat. */
const cinZoom=()=>(E&&E.ry&&E.ry.ecrit)?0:.14;
/* Ou tombe un point du monde une fois le cadre resserre. Le clic passe
   par ici comme le dessin : sans ca on viserait a l'endroit non zoome. */
function cinEcran(px,py){
  const zo=cinZoom();
  if(CIN.u<=.01||zo<=0)return[px,py];
  const z=1+CIN.u*zo;
  return[CIN.x+(px-CIN.x)*z, CIN.y+(py-CIN.y)*z]
}
/* Les bandes noires faisaient quarante pixels en haut et en bas — et les
   passages ecrits posent des cercles a moins de quarante pixels du bord.
   Elles en cachaient donc, et un cercle qu'on ne voit pas est une faute
   qu'on ne comprend pas. On garde le signal, on retire l'occultation :
   deux filets d'or au ras du cadre et un assombrissement des bords qui ne
   mange rien. */
function dessinerBarres(){
  if(CIN.u<=.01)return;
  const u=CIN.u;
  const g=cx.createLinearGradient(0,0,0,26);
  g.addColorStop(0,"rgba(10,8,16,"+(u*.42).toFixed(3)+")");
  g.addColorStop(1,"rgba(10,8,16,0)");
  cx.fillStyle=g;cx.fillRect(0,0,W,26);
  const g2=cx.createLinearGradient(0,H-26,0,H);
  g2.addColorStop(0,"rgba(10,8,16,0)");
  g2.addColorStop(1,"rgba(10,8,16,"+(u*.42).toFixed(3)+")");
  cx.fillStyle=g2;cx.fillRect(0,H-26,W,26);
  cx.globalAlpha=u*.55;
  cx.fillStyle=OR;cx.fillRect(0,0,W,2);cx.fillRect(0,H-2,W,2);
  cx.globalAlpha=1
}
const dtj=()=>DT*VUE.ral;                /* le temps vu par le gardien */
function majCam2(){
  /* on suit la consigne en douceur : une cassure nette se lirait comme
     une saccade plutot que comme un ralenti */
  VUE.ral+=(VUE.ralc-VUE.ral)*.28;
  if(Math.abs(VUE.ral-VUE.ralc)<.01)VUE.ral=VUE.ralc
}
/* La consigne est deduite de l'etat du gardien : un seul endroit ou
   decider, donc pas de risque que deux mises en scene se contredisent. */
function camGardien(){
  const r=v=>{VUE.ralc=v};
  if(!E||!E.zone||E.mort)return r(1);
  if(E.rupt>0){
    const p=1-E.rupt/G_RUPT;
    if(E.esq&&!E.esq.fait)return r(.34);  /* l'onde a sauter */
    return r(p<.62?.42:.72)}
  if(E.ry){
    /* Le temps est CONSTANT pendant le flux. Un ralenti qui pulse a chaque
       cercle detruirait le rythme — or c'est le rythme qu'on vient jouer,
       et un joueur d'osu! lit une cadence, pas une suite de moments. Seul
       le dernier cercle, la garde, se creuse : c'est la chute du passage. */
    const R=E.ry, D=R.n[R.n.length-1], P=passage();
    const fin=Math.max(0,1-Math.abs(R.t-D.s)/(ryFen(D)*2.2));
    return r((P?P.ral:.56)-fin*.20)}
  if(E.phase==="nagi")return r(.62);      /* assez lent pour se lire, pas fige */
  if(E.phase==="suki"&&E.pare)return r(.85);
  r(1)
}
/* ---------- 鼓 · le tambour ---------- */
/* Pas de fichier audio : tout est synthetise. Un taiko, c'est une note
   basse qui chute vite en frequence, et un shime, c'est du bruit court.
   Le tempo monte d'un palier a l'autre — c'est la meme montee que la
   fenetre qui se resserre, dite a l'oreille au lieu de l'oeil. */
const MUS={ac:null,on:1,depart:0,bat:-1,bpm:96};
function musCtx(){
  if(MUS.ac)return MUS.ac;
  try{MUS.ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){MUS.ac=null}
  return MUS.ac
}
function taiko(t,f0,f1,dur,vol){
  const a=MUS.ac;if(!a)return;
  const o=a.createOscillator(), g=a.createGain();
  o.type="sine";
  o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(f1,t+dur*.85);
  g.gain.setValueAtTime(vol,t);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.02)
}
function shime(t,vol){
  const a=MUS.ac;if(!a)return;
  const n=a.sampleRate*.06, b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);
  const src=a.createBufferSource();src.buffer=b;
  const f=a.createBiquadFilter();f.type="bandpass";f.frequency.value=1900;f.Q.value=.9;
  const g=a.createGain();g.gain.value=vol;
  src.connect(f);f.connect(g);g.connect(a.destination);src.start(t)
}
function musDemarrer(){
  const a=musCtx();if(!a)return;
  if(a.state==="suspended")a.resume();
  MUS.depart=a.currentTime+.12;MUS.bat=-1;MUS.bpm=gt().bpm
}
function musArreter(){MUS.depart=0;MUS.bat=-1}
/* On avance batte par batte : a chaque image on regarde si le prochain
   temps est passe, et on le joue. Aucune horloge a maintenir. */
function majMusique(){
  majAmbiance();
  if(!MUS.on||!MUS.depart||!MUS.ac)return;
  if(!E||!E.zone||E.mort){musArreter();return}
  const spb=60/MUS.bpm;
  const t=MUS.ac.currentTime;
  while((MUS.bat+1)*spb+MUS.depart < t+.10){
    MUS.bat++;
    const q=MUS.bat%8, tt=MUS.depart+MUS.bat*spb;
    /* la mesure : deux temps forts, un contretemps, un roulement au bout */
    if(q===0)taiko(tt,152,52,.34,.26);
    else if(q===4)taiko(tt,132,48,.30,.20);
    else if(q===2||q===6)shime(tt,.055);
    if(q===7){shime(tt+spb*.5,.075);taiko(tt+spb*.5,120,44,.18,.12)}
  }
}
/* la pulsation courante, 0 au temps, 1 juste avant le suivant */
function musPhase(){
  if(!MUS.ac||!MUS.depart)return (tick%30)/30;
  const spb=60/MUS.bpm;
  return ((MUS.ac.currentTime-MUS.depart)%spb)/spb
}

