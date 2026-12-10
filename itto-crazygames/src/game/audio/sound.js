/* ═══════════════════════════════════════════════════════════════════════
   音 · LE SON
   Aucun fichier audio. Un jeu qui tient en une page HTML ne peut pas
   trainer des mp3 : tout est synthetise a la volee, comme l'etait deja le
   tambour du gardien. Un taiko, c'est une sinusoide qui chute ; un koto,
   c'est une corde pincee qu'on laisse mourir ; le vent, c'est du bruit
   qu'on filtre lentement. Le reste n'est que dosage.

   Trois bus : la musique, les bruitages, et un maitre par-dessus. Les
   deux premiers ont leur propre volume, parce qu'on veut souvent couper
   la nappe sans perdre le fer.
   ═══════════════════════════════════════════════════════════════════════ */

const SN={ac:null,maitre:null,busM:null,busB:null,
          on:1,volM:.45,volB:.60,pret:0,dernier:{}};

function snCtx(){
  if(SN.ac)return SN.ac;
  const a=musCtx();                        /* le meme contexte que le tambour */
  if(!a)return null;
  SN.ac=a;
  SN.maitre=a.createGain();SN.maitre.gain.value=SN.on&&!window.CG_MUET?1:0;
  SN.busM=a.createGain();SN.busM.gain.value=SN.volM;
  SN.busB=a.createGain();SN.busB.gain.value=SN.volB;
  /* un peu d'air autour du son : sans lui tout sonne colle au haut-parleur */
  const cv2=a.createConvolver();
  const n=Math.floor(a.sampleRate*1.5), b=a.createBuffer(2,n,a.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.4)*.5}
  cv2.buffer=b;
  const env=a.createGain();env.gain.value=.20;
  SN.busM.connect(SN.maitre);SN.busB.connect(SN.maitre);
  SN.busM.connect(env);SN.busB.connect(env);
  env.connect(cv2);cv2.connect(SN.maitre);
  SN.maitre.connect(a.destination);
  SN.pret=1;
  return a
}
/* Les navigateurs refusent de sonner avant un geste : on rattrape le
   contexte au premier clic, ou il reste muet toute la partie. */
function snReveiller(){
  if(window.CG_PAUSE)return;
  const a=snCtx();if(!a)return;
  if(a.state==="suspended")a.resume()
}
const snT=()=>SN.ac?SN.ac.currentTime:0;
function snVol(){
  if(!SN.maitre)return;
  SN.maitre.gain.value=SN.on&&!window.CG_MUET?1:0;   /* CG_MUET : son coupé par CrazyGames */
  SN.busM.gain.value=SN.volM;SN.busB.gain.value=SN.volB
}

/* ---------- les briques ---------- */
/* du bruit blanc filtre : le fer, le vent, la paille, l'eau */
function snSouffle(t,dur,f0,f1,q,vol,bus,type){
  const a=SN.ac;if(!a)return;
  const n=Math.max(1,Math.floor(a.sampleRate*dur));
  const b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const s=a.createBufferSource();s.buffer=b;
  const f=a.createBiquadFilter();f.type=type||"bandpass";
  f.frequency.setValueAtTime(f0,t);
  f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur);
  f.Q.value=q;
  const g=a.createGain();
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(vol,t+dur*.14);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(bus||SN.busB);s.start(t);s.stop(t+dur+.02)
}
/* une corde pincee — Karplus-Strong : du bruit dans une boucle qui
   s'amortit. C'est tout ce qu'il faut pour un koto. */
function snCorde(t,freq,dur,vol,bril,bus){
  const a=SN.ac;if(!a)return;
  const n=Math.max(1,Math.floor(a.sampleRate*dur));
  const b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0);
  const L=Math.max(2,Math.round(a.sampleRate/freq));
  const amo=.996-(1-(bril===undefined?.6:bril))*.02;
  for(let i=0;i<L;i++)d[i]=Math.random()*2-1;
  for(let i=L;i<n;i++)d[i]=(d[i-L]+d[i-L+1])*.5*amo;
  const s=a.createBufferSource();s.buffer=b;
  const g=a.createGain();
  g.gain.setValueAtTime(vol,t);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  const f=a.createBiquadFilter();f.type="lowpass";f.frequency.value=freq*7+900;
  s.connect(f);f.connect(g);g.connect(bus||SN.busM);s.start(t);s.stop(t+dur+.02)
}
/* une cloche : deux partiels inharmoniques qui tiennent longtemps */
function snCloche(t,freq,dur,vol,bus){
  const a=SN.ac;if(!a)return;
  [[1,1],[2.76,.42],[5.4,.16]].forEach(p=>{
    const o=a.createOscillator(), g=a.createGain();
    o.type="sine";o.frequency.value=freq*p[0];
    g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(vol*p[1],t+.008);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur*(p[0]===1?1:.5));
    o.connect(g);g.connect(bus||SN.busB);o.start(t);o.stop(t+dur+.05)})
}
/* un bloc de bois : la claque seche des interfaces */
function snBois(t,freq,vol){
  const a=SN.ac;if(!a)return;
  const o=a.createOscillator(), g=a.createGain();
  o.type="triangle";
  o.frequency.setValueAtTime(freq,t);
  o.frequency.exponentialRampToValueAtTime(freq*.55,t+.05);
  g.gain.setValueAtTime(vol,t);
  g.gain.exponentialRampToValueAtTime(.0001,t+.07);
  o.connect(g);g.connect(SN.busB);o.start(t);o.stop(t+.09);
  snSouffle(t,.035,2600,1400,1.2,vol*.5)
}

/* ---------- 效 · les bruitages ----------
   Un nom, un geste. Chacun se lit en une ligne, et c'est voulu : si un
   bruitage demande dix lignes, c'est qu'il essaie d'etre de la musique. */
const BRUITS={
  /* le fer */
  lame:      t=>{snSouffle(t,.11,1100,3400,1.1,.30)},
  lameLourde:t=>{snSouffle(t,.17,700,2400,.9,.36);snBois(t,180,.10)},
  crit:      t=>{snSouffle(t,.13,1500,4200,1.4,.34);snCloche(t+.02,1560,.5,.10)},
  touche:    t=>{snSouffle(t,.09,420,180,.8,.15,null,"lowpass");taiko(t,110,52,.10,.06)},
  fer:       t=>{snCloche(t,2100,.34,.11);snSouffle(t,.05,3200,2200,2.4,.14)},
  mort:      t=>{taiko(t,90,34,.42,.24);snSouffle(t+.03,.34,600,140,.7,.18,null,"lowpass")},
  /* ce qu'on encaisse */
  garde:     t=>{taiko(t,74,30,.30,.30);snSouffle(t,.14,300,120,.8,.24,null,"lowpass")},
  chute:     t=>{taiko(t,60,24,.9,.34);snCloche(t+.1,196,1.6,.10)},
  /* le rythme du gardien */
  parade:    t=>{snCloche(t,2600,.42,.15);snSouffle(t,.06,4000,2600,2.6,.16)},
  rate:      t=>{snSouffle(t,.13,260,120,.7,.20,null,"lowpass")},
  rupture:   t=>{snSouffle(t,.30,900,180,.6,.34);taiko(t,140,40,.5,.26)},
  /* l'interface */
  clic:      t=>{snBois(t,420,.11)},
  refus:     t=>{snBois(t,150,.13)},
  achat:     t=>{snCorde(t,392,.7,.20,.7,SN.busB);snCorde(t+.09,587,.9,.18,.75,SN.busB)},
  piece:     t=>{snCloche(t,1760,.5,.12)},
  niveau:    t=>{[392,523,659,784].forEach((f,i)=>snCorde(t+i*.075,f,1.1,.16,.8,SN.busB))},
  /* le pays */
  pas:       t=>{snSouffle(t,.07,520,240,.9,.10,null,"lowpass")},
  porte:     t=>{snSouffle(t,.38,900,420,.7,.16,null,"bandpass")},
  cloche:    t=>{snCloche(t,164,3.2,.26);snCloche(t+.015,246,2.4,.10)},
  suzu:      t=>{for(let k=0;k<7;k++)snCloche(t+k*.055+Math.random()*.02,
                    2400+Math.random()*900,.34,.055)},
  marteau:   t=>{snCloche(t,1180,.26,.16);taiko(t,180,60,.12,.16);
                 snCloche(t+.19,1240,.22,.11);taiko(t+.19,180,60,.10,.12)},
  etape:     t=>{snCorde(t,294,1.2,.13,.6,SN.busB)},
  region:    t=>{snCloche(t,110,4.5,.30);snCloche(t+.5,164,3.4,.16)},
  /* le champ */
  houe:      t=>{snSouffle(t,.16,340,150,.8,.24,null,"lowpass");snBois(t,140,.07)},
  semis:     t=>{snSouffle(t,.07,1800,900,1.6,.11)},
  eau:       t=>{snSouffle(t,.55,300,1400,1.1,.16,null,"bandpass")},
  gerbe:     t=>{snSouffle(t,.28,1400,600,.8,.20);snSouffle(t+.08,.22,1100,500,.9,.14)}
};
/* On sonne beaucoup — chaque frappe automatique, chaque pas. Sans garde-
   fou, dix sources partent sur la meme image et le son sature en bouillie.
   Chaque nom a son propre delai minimum. */
const BR_REPOS={lame:.05,touche:.22,pas:.26,piece:.10,semis:.06,gerbe:.12,eau:.30};
function bruit(nom,retard){
  if(!SN.on||!SN.pret||SN.volB<=0)return;
  const B=BRUITS[nom];if(!B)return;
  const t=snT()+(retard||0);
  const r=BR_REPOS[nom];
  if(r){if(t-(SN.dernier[nom]||-9)<r)return; SN.dernier[nom]=t}
  try{B(t)}catch(e){}
}

/* ═══════ 調 · la nappe ═══════
   Une bande sonore generative : un bourdon accorde sur la region, une
   nappe de vent, et une phrase de koto qui tombe de loin en loin. Les
   gammes sont celles qu'on entend dans la musique de scene japonaise —
   hirajoshi pour ce qui est calme, iwato pour ce qui inquiete, kumoi pour
   le froid. La region choisit sa gamme et sa fondamentale ; le reste se
   joue tout seul. */
const GAMMES={
  hira:[0,2,3,7,8],      /* 平調子 · sobre, un peu triste */
  iwato:[0,1,5,6,10],    /* 岩戸 · deux demi-tons, rien n'y est stable */
  kumoi:[0,2,3,7,9],     /* 雲井 · le froid, plus ouvert */
  ritsu:[0,2,5,7,9],     /* 律 · martial, presque sans couleur */
  minyo:[0,2,5,7,9]      /* 民謡 · la meme, mais on la joue vite */
};
const AMB_REG=[
  {g:"hira", base:146.83, vent:.10, cad:2.30, den:.55, oct:1},  /* 道   la route      */
  {g:"iwato",base:130.81, vent:.16, cad:2.90, den:.42, oct:1},  /* 鬼界 le pays des oni*/
  {g:"ritsu",base:110.00, vent:.13, cad:1.55, den:.62, oct:1},  /* 合戦 la bataille    */
  {g:"hira", base:196.00, vent:.08, cad:2.60, den:.50, oct:0},  /* 田   les rizieres   */
  {g:"kumoi",base:164.81, vent:.30, cad:3.40, den:.34, oct:1},  /* 吹雪 le col         */
  {g:"minyo",base:174.61, vent:.09, cad:1.20, den:.75, oct:0}   /* 祭   le festival    */
];
const AMB={on:1, reg:-1, drone:null, gain:null, vent:null, ventG:null,
           proch:0, pas:0, lieu:"route"};

function ambDemarrer(){
  const a=snCtx();if(!a||AMB.drone)return;
  AMB.gain=a.createGain();AMB.gain.gain.value=0;AMB.gain.connect(SN.busM);
  /* le bourdon : deux oscillateurs a peine desaccordes, ca suffit a le
     faire respirer sans le faire vibrer */
  AMB.drone=[0,1].map(i=>{
    const o=a.createOscillator();o.type=i?"sine":"triangle";
    const g=a.createGain();g.gain.value=i?.05:.09;
    o.connect(g);g.connect(AMB.gain);o.start();
    return{o,g}});
  /* le vent : du bruit blanc en boucle, sous un passe-bas qui va et vient */
  const n=Math.floor(a.sampleRate*3), b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const s=a.createBufferSource();s.buffer=b;s.loop=true;
  const f=a.createBiquadFilter();f.type="lowpass";f.frequency.value=420;f.Q.value=.7;
  const lfo=a.createOscillator(), la=a.createGain();
  lfo.frequency.value=.06;la.gain.value=190;
  lfo.connect(la);la.connect(f.frequency);lfo.start();
  AMB.ventG=a.createGain();AMB.ventG.gain.value=0;
  s.connect(f);f.connect(AMB.ventG);AMB.ventG.connect(SN.busM);s.start();
  AMB.vent=s
}
/* La nappe suit la region et le lieu : au village et aux champs elle
   s'eclaircit, au combat elle se retire pour laisser la place au fer. */
function ambAccorder(){
  if(!AMB.drone)return;
  const a=SN.ac, t=a.currentTime;
  const i=Math.max(0,Math.min(AMB_REG.length-1,S.monde|0)), R=AMB_REG[i];
  if(AMB.reg!==i){
    AMB.reg=i;
    AMB.drone[0].o.frequency.setTargetAtTime(R.base,t,1.2);
    AMB.drone[1].o.frequency.setTargetAtTime(R.base*1.4983,t,1.2);   /* la quinte */
  }
  const lieu=mode==="village"?"village":(mode==="champ"?"champ":
             (mode==="halte"?"halte":(E&&E.zone?"gardien":"route")));
  AMB.lieu=lieu;
  const nap=lieu==="gardien"?.20:(lieu==="village"?.85:(lieu==="champ"?.75:
            (lieu==="halte"?.95:.62)));
  AMB.gain.gain.setTargetAtTime(AMB.on?nap:0,t,1.4);
  AMB.ventG.gain.setTargetAtTime(AMB.on?R.vent*(lieu==="village"?.4:1):0,t,2.0)
}
/* Les phrases : trois a cinq notes prises dans la gamme, jamais deux fois
   le meme dessin. On ne compose pas, on laisse tomber des notes — c'est
   la gamme qui fait qu'elles vont ensemble. */
function ambPhrase(){
  const R=AMB_REG[AMB.reg]||AMB_REG[0], G=GAMMES[R.g];
  const t=snT()+.05;
  const n=2+Math.floor(Math.random()*3);
  let k=Math.floor(Math.random()*G.length);
  const oct=R.oct+(AMB.lieu==="village"||AMB.lieu==="champ"?1:0);
  for(let i=0;i<n;i++){
    k=Math.max(0,Math.min(G.length-1,k+(Math.random()<.5?1:-1)*(1+(Math.random()<.3?1:0))));
    const f=R.base*Math.pow(2,oct)*Math.pow(2,G[k]/12);
    const d=.6+Math.random()*.9;
    snCorde(t+i*(.20+Math.random()*.26),f,d+.5,.085+Math.random()*.05,.55+Math.random()*.3)
  }
  /* le festival garde un shime sous la phrase : c'est sa fete, pas la notre */
  if(AMB.reg===5)for(let i=0;i<4;i++)shime(t+i*.24,.030)
}
function majAmbiance(){
  if(!SN.on||!SN.pret||!AMB.on){return}
  if(!AMB.drone)ambDemarrer();
  if(!AMB.drone)return;
  /* Rien ne change douze fois par seconde ici : on ne rejuge la nappe
     qu'a la seconde, ou tout de suite si l'on a change de lieu. */
  const li=mode==="village"?"village":(mode==="champ"?"champ":
           (mode==="halte"?"halte":(E&&E.zone?"gardien":"route")));
  if(li!==AMB.lieu||(S.monde|0)!==AMB.reg||tick%12===0)ambAccorder();
  const t=snT();
  if(t>AMB.proch){
    const R=AMB_REG[AMB.reg]||AMB_REG[0];
    if(AMB.proch>0&&Math.random()<R.den&&SN.volM>0)ambPhrase();
    AMB.proch=t+R.cad*(.7+Math.random()*1.1)
  }
}


/* ---------- 拍 · le rythme du fer ---------- */
/* La parade n'est plus une pression unique mais une mesure : trois a cinq
   cercles qui tombent sur les temps du tambour. Chacun a son anneau qui
   se resserre ; on frappe quand l'anneau touche le cercle. Le compte des
   reussites decide de ce qui arrive au bout de la levee. */
/* La tolerance, en secondes. Tout le rythme est compte en secondes comme
   le reste des phases : en images, la mesure et la levee derivaient l'une
   par rapport a l'autre des que la vitesse du jeu changeait. */
/* Fenetres genereuses ET ralenti : a 0.46× de vitesse, ±0.42 s de temps
   de jeu font presque une seconde reelle a l'ecran. C'est le ralenti qui
   rend la chose jouable, la fenetre seule n'y suffisait pas. */
const RY_FEN=[.26,.22,.18];
const RY_R=26;                           /* le rayon d'un cercle */

/* 弱点 · LES POINTS DE SON CORPS
   Les cercles se posaient a `E.x-118+u*196`, en arc au-dessus de lui :
   une position arbitraire, decorrelee de son geste. Pendant toute la
   mesure le joueur regardait des anneaux et plus le gardien — on avait
   anime une fauche en cinq images que personne ne voyait.
   Ils se posent maintenant SUR lui. Decalages en unites de squelette,
   multiplies par son echelle ; x negatif = le cote qui te fait face. */
const G_PTS={
  tempe :[ -4,-92], gorge:[  4,-80], flanc:[  8,-58],
  poing :[ 16,-66], jarret:[  2,-18], fer  :[ 30,-74]
};
/* L'ECHELLE REELLE d'un gardien. ARCH lui donne deja 1.98 a 2.60, et
   guerrier() la multiplie encore par E.ech. Les points etaient poses en
   unites de squelette mais multiplies par E.ech seul (qui vaut 1) : ils
   tombaient donc a moitie de la hauteur voulue — la « gorge » sortait a
   sa ceinture et le « jarret » sous ses pieds.
   Et guerrier() fait `if(dir<0)cx.scale(-1,1)` : le gardien te faisant
   face, un x de squelette vers l'avant sort a GAUCHE de l'ecran. D'ou le
   signe. Les deux erreurs se compensaient a moitie, ce qui est la pire
   des situations : ca avait l'air presque juste. */
const gEch=()=>((E&&ARCH[E.type]&&ARCH[E.type].ech)||1)*((E&&E.ech)||1);
/* 流 · LE TRAJET. Les defauts ne sortent plus au hasard : ils montent le
   long de lui, du jarret a la tempe. Un flux se lit a sa direction — si
   le curseur saute dans tous les sens on joue au pigeon, pas a l'escrime.
   L'avant-dernier est toujours la gorge : c'est la grande ouverture, et
   elle tombe juste avant qu'il se rattrape. */
const G_SUITE=["jarret","flanc","poing","tempe","flanc","poing"];

