/* =========================================================
   装 · L'ATELIER — la creation du personnage
   ---------------------------------------------------------
   Cinq emplacements, une allure. Rien de tout cela ne touche a
   l'equilibre : un homme masque ne frappe pas plus fort qu'un homme
   nu-tete, et c'est voulu. Le jeu se joue au rythme ; l'allure sert a
   une seule chose — que le joueur reconnaisse SON ronin d'une
   generation a l'autre. La lame, elle, ne se choisit pas ici.

   L'ecran est peint sur la toile, comme la forge et l'auberge, et non
   plus en HTML sous le jeu. C'est le plein ecran qui a tranche : la
   toile y prend toute la hauteur et tout ce qui vit dessous devient
   inatteignable. Une page qu'on ne peut pas ouvrir vaut moins qu'une
   page moins jolie qu'on ouvre toujours.
   ========================================================= */

const COSM={
 tete:{kan:"冠",nom:"HEAD",l:[
  {id:"chonmage",  kan:"髷",nom:"The topknot",         v:"chonmage",
   txt:""},
  {id:"hachimaki", kan:"鉢",nom:"The headband",      v:"hachimaki",
   txt:""},
  {id:"maegami",   kan:"角",nom:"The forelock",        v:"maegami",
   txt:""},
  {id:"libre",     kan:"乱",nom:"Loose hair", v:"chevelureLibre",
   txt:""},
  {id:"rase",      kan:"剃",nom:"The shaved head",   v:"rase",
   txt:""},
  {id:"eboshi",    kan:"烏",nom:"The eboshi",        v:"eboshi",
   txt:""},
  {id:"jingasa",   kan:"陣",nom:"The jingasa",      v:"jingasa",
   txt:""},
  {id:"tenugui",   kan:"手",nom:"The head cloth",v:"tenugui",
   txt:""},
  {id:"kasa",      kan:"笠",nom:"The kasa",         v:"kasa",
   txt:""},
  {id:"amigasa",   kan:"編",nom:"The amigasa",       v:"amigasa",
   txt:""},
  {id:"zukin",     kan:"巾",nom:"The hood",      v:"zukin",
   txt:""},
  {id:"tengai",    kan:"蓋",nom:"The basket",       v:"tengai",
   txt:""},
  {id:"kabuto",    kan:"兜",nom:"The kabuto",       v:"kabuto",
   txt:""},
  {id:"ryukabuto", kan:"龍",nom:"The dragon kabuto", v:"ryuKabuto", pub:1, txt:""}
 ]},
 masque:{kan:"面",nom:"MASK",l:[
  {id:"",          kan:"素",nom:"Bare face",       v:null,
   txt:""},
  {id:"hachigane", kan:"鉢",nom:"The hachigane",    v:mHachigane,
   txt:""},
  {id:"sarashi",   kan:"晒",nom:"The linen band", v:mSarashi,
   txt:""},
  {id:"menpo",     kan:"頬",nom:"The menpō",        v:mMenpo,
   txt:""},
  {id:"kitsune",   kan:"狐",nom:"The fox",       v:mKitsune,
   txt:""},
  {id:"hyottoko",  kan:"火",nom:"Hyottoko",        v:mHyottoko,
   txt:""},
  {id:"hannya",    kan:"般",nom:"Hannya",          v:mHannya,
   txt:""},
  {id:"kinmen",    kan:"金",nom:"The golden oni mask", v:mKinmen, pub:1, txt:""}
 ]},
 buste:{kan:"衣",nom:"CLOTHING",l:[
  {id:"",          kan:"素",nom:"The kataginu",     v:null,
   txt:""},
  {id:"mon",       kan:"紋",nom:"The crest",       v:mon,
   txt:""},
  {id:"tasuki",    kan:"襷",nom:"The tasuki",       v:tasuki,
   txt:""},
  {id:"kusari",    kan:"鎖",nom:"The mail coat",        v:kusari,
   txt:""},
  {id:"kesa",      kan:"袈",nom:"The kesa",         v:kesa,
   txt:""},
  {id:"haori",     kan:"羽",nom:"The haori",        v:haori,
   txt:""},
  {id:"domaru",    kan:"胴",nom:"The dō-maru",      v:doMaru,
   txt:""},
  {id:"nishiki",   kan:"錦",nom:"The brocade jinbaori", v:nishiki, pub:1, txt:""}
 ]},
 dos:{kan:"背",nom:"BACK",l:[
  {id:"",          kan:"素",nom:"Nothing on the back",v:null,
   txt:""},
  {id:"kasados",   kan:"笠",nom:"The hat on the back",v:kasaDos,
   txt:""},
  {id:"corbeau",   kan:"烏",nom:"The crow",      v:corbeau,
   txt:""},
  {id:"mino",      kan:"蓑",nom:"The straw cape",v:mino,
   txt:""},
  {id:"horo",      kan:"母",nom:"The horo",         v:horo,
   txt:""},
  {id:"sashimono", kan:"指",nom:"The banner",     v:sashimonoP,
   txt:""},
  {id:"kyubi",     kan:"尾",nom:"The nine tails",  v:kyubi, pub:1, txt:""}
 ]},
 bas:{kan:"帯",nom:"BELT",l:[
  {id:"",          kan:"素",nom:"The obi alone",      v:null,
   txt:""},
  {id:"tenuguiC",  kan:"手",nom:"The cloth",        v:tenuguiC,
   txt:""},
  {id:"inro",      kan:"印",nom:"The inrō",          v:inro,
   txt:""},
  {id:"hyotan",    kan:"瓢",nom:"The gourd",       v:hyotan,
   txt:""},
  {id:"kusazuri",  kan:"草",nom:"The tassets",   v:kusazuri,
   txt:""},
  {id:"juzu",      kan:"数",nom:"The prayer beads",     v:juzu,
   txt:""},
  {id:"magatama",  kan:"玉",nom:"The magatama",    v:magatama, pub:1, txt:""}
 ]}
};
const COSM_SLOTS=["tete","masque","buste","dos","bas"];
/* sans pubs, les pieces de prix n'existent pas (elles sont en fin de liste) */
if(!PUBS_RECOMPENSES)COSM_SLOTS.forEach(s=>{COSM[s].l=COSM[s].l.filter(o=>!o.pub)});

/* 錠 · ce qu'on a en arrivant, et ce qu'on achete.
   Quatre pieces par emplacement sont donnees : de quoi faire quelque
   chose de soi des la premiere minute sans que le choix soit un
   catalogue. Le reste se paie chez le teinturier, et nulle part
   ailleurs — c'est ce qui donne un motif de revenir au village quand
   on n'a plus rien a y forger.
   Le prix double a chaque cran. Ce n'est pas une courbe de puissance :
   rien de tout cela ne frappe, donc rien n'oblige a l'acheter. */
const COSM_LIBRE=4;
function prixCosm(i){
  if(i<COSM_LIBRE)return 0;
  const brut=900*Math.pow(2.2,i-COSM_LIBRE);
  const r=Math.pow(10,Math.max(0,Math.floor(Math.log10(brut))-1));
  return Math.round(brut/r)*r
}
const cosmCle=(slot,id)=>slot+":"+id;
function cosmOuvert(slot,i){
  const it=COSM[slot].l[i];
  return (i<COSM_LIBRE&&!it.pub)||(S.cosm||[]).indexOf(cosmCle(slot,it.id))>=0
}
function cosmIndex(slot,id){
  const L=COSM[slot].l, i=L.findIndex(o=>o.id===(id||""));
  return i<0?0:i
}
function cosmTrouve(slot,id){return COSM[slot].l[cosmIndex(slot,id)]}

/* On ecrit dans ARCH.samourai, et nulle part ailleurs : c'est le seul
   archetype que le joueur porte, et tous les dessins du jeu le relisent
   a chaque image. */
function appliquerLook(){
  const A=ARCH.samourai, L=S.look||{};
  /* Un emplacement qui porte une piece non possedee retombe sur la
     premiere : sans ce filet, une remise a zero de la bourse laissait
     le personnage avec un masque qu'il n'avait plus. */
  COSM_SLOTS.forEach(sl=>{
    const i=cosmIndex(sl,L[sl]);
    if(!cosmOuvert(sl,i)||!COSM[sl].l.some(o=>o.id===(L[sl]||"")))L[sl]=COSM[sl].l[0].id});
  A.tete  =cosmTrouve("tete",L.tete).v;
  A.masque=cosmTrouve("masque",L.masque).v;
  A.buste =cosmTrouve("buste",L.buste).v;
  A.dos   =cosmTrouve("dos",L.dos).v;
  A.bas   =cosmTrouve("bas",L.bas).v;
}
function lookParDefaut(){return{tete:"chonmage",masque:"",buste:"",dos:"",bas:"",fait:0}}
function lookAuHasard(){
  const L={fait:S.look?S.look.fait:0};
  COSM_SLOTS.forEach(s=>{
    const l=COSM[s].l.filter((o,i)=>cosmOuvert(s,i));
    L[s]=l[Math.floor(Math.random()*l.length)].id});
  return L
}

/* ---------- l'ecran ---------- */
const AT={retour:"route",premiere:0,marchand:0,p:0,slot:0,saisie:0,
          msg:null,zones:[],surv:null,
          poses:["garde","marche","frappe","souffle","course"]};
const AT_POSE={garde:"guard",marche:"walk",frappe:"strike",souffle:"breath",course:"run"};
/* la mise en page, en un seul endroit : deux colonnes a gauche,
   l'homme a droite, et rien au-dessous de la toile */
const AT_XS=18,  AT_WS=126;              /* colonne des emplacements */
const AT_XP=152, AT_WP=170;              /* colonne des pieces */
const AT_Y0=78,  AT_HS=30, AT_HP=18;     /* hauts et pas des lignes */
const AT_HX=470, AT_HY=292;              /* ou se tient l'homme */

function atOuvrir(retour,premiere,marchand){
  AT.retour=retour||"route";AT.premiere=premiere?1:0;AT.p=0;
  AT.marchand=marchand?1:0;AT.slot=0;AT.msg=null;AT.saisie=0;
  if(!S.look)S.look=lookParDefaut();
  if(!S.nom)S.nom=nomGen(S.lignee.length+1);
  mode="atelier";
  BOU.ouvert=0;ARB.ouvert=0;
  $("lieu").style.display="none";
  $("bestiaire").classList.remove("on");$("bestBtn").classList.remove("on");
  appliquerLook();majEcrans();maj()
}
function atFermer(){
  S.look.fait=1;AT.saisie=0;appliquerLook();svMarque();
  /* On ressort la ou l'on etait entre. Sans cette ligne, allerA() repose
     le personnage devant le torii : on changeait de chapeau et l'on se
     retrouvait a l'autre bout du village. */
  if(AT.retour==="village")VILLAGE_X=PJ.x;
  allerA(AT.retour);majEcrans();maj()
}
function atDire(it){AT.msg=it||null}

/* 買 · l'achat. Il ne se fait que chez le teinturier : ailleurs, une
   piece verrouillee dit ou la trouver et rien de plus. */
function atAcheter(slot,i){
  const it=COSM[slot].l[i], px=prixCosm(i);
  if(it.pub){atPub(slot,it);return}
  if(!AT.marchand){
    atDire({kan:"錠",nom:it.nom,
      txt:I18N.T("Locked. The village dyer sells it for {0} 銭.",num(px))});
    bruit("refus");return}
  if(S.mon<px){
    atDire({kan:"銭",nom:it.nom,
      txt:I18N.T("You are short {0} 銭. It costs {1}.",num(px-S.mon),num(px))});
    bruit("refus");return}
  S.mon-=px;S.cosm.push(cosmCle(slot,it.id));
  S.look[slot]=it.id;appliquerLook();svMarque();
  bruit("achat");atDire(it);maj()
}
/* 金 · une piece de prix : une pub, ou nulle part ailleurs, et partout */
function atPub(slot,it){
  if(AT.pub)return;AT.pub=1;
  atDire({kan:"金",nom:it.nom,txt:"The ad is loading…"});
  const ok=()=>{AT.pub=0;S.cosm.push(cosmCle(slot,it.id));
    S.look[slot]=it.id;appliquerLook();svMarque();bruit("achat");atDire(it)};
  const ko=()=>{AT.pub=0;atDire({kan:"錠",nom:it.nom,txt:"No ad available right now. Try again in a moment."})};
  if(window.pubRecompense)pubRecompense(ok,ko);else ok()
}
function atChoisir(slot,i){
  if(!cosmOuvert(slot,i)){atAcheter(slot,i);return}
  const it=COSM[slot].l[i];
  S.look[slot]=it.id;appliquerLook();atDire(it);bruit("clic")
}

/* ---------- le dessin ----------
   Les zones cliquables sont posees pendant qu'on peint : c'est de la
   toile, il n'y a pas de DOM a interroger au clic. */
function atZone(x0,y0,x1,y1,k){AT.zones.push({x0,y0,x1,y1,k});return k}
function atSous(x,y){
  for(let i=AT.zones.length-1;i>=0;i--){const z=AT.zones[i];
    if(x>=z.x0&&x<=z.x1&&y>=z.y0&&y<=z.y1)return z.k}
  return null
}
const atMemeZone=(a,b)=>a&&b&&a.t===b.t&&a.i===b.i&&a.s===b.s;

function atCoupe(txt,larg){                /* un retour a la ligne, pas plus */
  const m=[];let l="";
  I18N.tr(txt).split(" ").forEach(w=>{   /* traduire avant de couper : une moitié de phrase n'a pas de clé */
    const t=l?l+" "+w:w;
    if(cx.measureText(t).width>larg&&l){m.push(l);l=w}else l=t});
  if(l)m.push(l);
  return m.slice(0,2)
}

function dessinerAtelier(){
  const v=VENT();
  AT.zones.length=0;
  cx.save();
  cx.fillStyle=PAPIER_J;cx.globalAlpha=.94;cx.fillRect(0,0,W,H);cx.globalAlpha=1;
  cx.drawImage(pap,0,0,W,H);
  cx.fillStyle=ENCRE_J;cx.textAlign="left";cx.textBaseline="alphabetic";

  /* --- l'enseigne --- */
  cx.font='600 26px "Shippori Mincho",serif';cx.fillText("装",26,50);
  cx.font='600 13px "Shippori Mincho",serif';
  cx.fillText(AT.marchand?"THE DYER":(AT.premiere?"THE ONE WHO TAKES THE BLADE":"THE LOOK"),60,38);
  cx.globalAlpha=.62;cx.font='10.5px system-ui,sans-serif';
  cx.fillText("Appearance only: no effect on combat.",60,52);
  cx.globalAlpha=1;

  /* --- la bourse, seulement quand elle sert --- */
  if(AT.marchand){
    cx.textAlign="right";
    cx.font='600 15px "Shippori Mincho",serif';cx.fillText(num(S.mon)+" 銭",W-58,42);
    cx.globalAlpha=.5;cx.font='9.5px system-ui,sans-serif';
    cx.fillText("in purse",W-58,54);cx.globalAlpha=1}
  /* --- la croix : elle valide et elle sort, c'est le meme geste --- */
  const zF=atZone(W-48,18,W-16,48,{t:"sortir"});
  cx.globalAlpha=atMemeZone(AT.surv,zF)?1:.55;
  ligne([[W-40,26],[W-24,42]],1.8,.6,ENCRE_J);
  ligne([[W-24,26],[W-40,42]],1.8,.6,ENCRE_J);
  cx.globalAlpha=1;
  cx.globalAlpha=.3;ligne([[26,66],[W-26,66]],1,.8,ENCRE_J);cx.globalAlpha=1;

  /* --- colonne 1 : les cinq emplacements --- */
  COSM_SLOTS.forEach((sl,i)=>{
    const y=AT_Y0+i*AT_HS, d=COSM[sl], ouvert=AT.slot===i;
    const z=atZone(AT_XS,y-4,AT_XS+AT_WS,y+AT_HS-8,{t:"slot",i:i});
    if(ouvert){cx.globalAlpha=.10;cx.fillStyle=ENCRE_J;
      cx.fillRect(AT_XS,y-4,AT_WS,AT_HS-6);cx.globalAlpha=1}
    else if(atMemeZone(AT.surv,z)){cx.globalAlpha=.05;cx.fillStyle=ENCRE_J;
      cx.fillRect(AT_XS,y-4,AT_WS,AT_HS-6);cx.globalAlpha=1}
    cx.fillStyle=ENCRE_J;cx.textAlign="left";
    cx.font='600 15px "Shippori Mincho",serif';cx.fillText(d.kan,AT_XS+7,y+11);
    cx.font='600 10px "Shippori Mincho",serif';
    cx.globalAlpha=ouvert?1:.72;
    cx.fillText(d.nom,AT_XS+28,y+6);
    cx.globalAlpha=.52;cx.font='9.5px system-ui,sans-serif';
    cx.fillText(cosmTrouve(sl,S.look[sl]).nom,AT_XS+28,y+17);
    cx.globalAlpha=1;
    /* le chevron : il dit de quel cote la liste se deplie */
    cx.globalAlpha=ouvert?.85:.30;
    forme([[AT_XS+AT_WS-11,y+2],[AT_XS+AT_WS-5,y+7],[AT_XS+AT_WS-11,y+12]],.5,
          ouvert?ROUGE:ENCRE_J);
    cx.globalAlpha=1
  });

  /* --- le nom, et les deux raccourcis --- */
  {
    const y=AT_Y0+5*AT_HS+6;
    const z=atZone(AT_XS,y,AT_XS+AT_WS,y+22,{t:"nom"});
    cx.globalAlpha=AT.saisie?.14:(atMemeZone(AT.surv,z)?.07:.04);
    cx.fillStyle=ENCRE_J;cx.fillRect(AT_XS,y,AT_WS,22);cx.globalAlpha=1;
    cx.globalAlpha=AT.saisie?.9:.35;
    ligne([[AT_XS,y+22],[AT_XS+AT_WS,y+22]],1,.5,AT.saisie?ROUGE:ENCRE_J);
    cx.globalAlpha=1;
    cx.fillStyle=ENCRE_J;cx.textAlign="left";
    cx.font='600 12px "Shippori Mincho",serif';
    const caret=(AT.saisie&&Math.floor(tick/4)%2)?"|":"";
    cx.fillText((S.nom||"sans nom")+caret,AT_XS+7,y+15);
    cx.globalAlpha=.42;cx.font='8.5px system-ui,sans-serif';cx.textAlign="right";
    cx.fillText(AT.saisie?"enter":"name",AT_XS+AT_WS-6,y+15);cx.globalAlpha=1;

    const y2=y+30;
    [["籤 random",{t:"hasard"}],["素 original",{t:"defaut"}]].forEach((b,i)=>{
      const x0=AT_XS+i*(AT_WS/2+1), w=AT_WS/2-2;
      const z2=atZone(x0,y2,x0+w,y2+18,b[1]);
      cx.globalAlpha=atMemeZone(AT.surv,z2)?.12:.05;
      cx.fillStyle=ENCRE_J;cx.fillRect(x0,y2,w,18);cx.globalAlpha=1;
      cx.globalAlpha=.74;cx.textAlign="center";
      cx.fillStyle=ENCRE_J;cx.font='9.5px "Shippori Mincho",serif';
      cx.fillText(b[0],x0+w/2,y2+12);cx.globalAlpha=1});

    /* le compte : ce qu'on possede sur ce qui existe */
    const ouv=COSM_SLOTS.reduce((n,s)=>n+COSM[s].l.filter((o,k)=>cosmOuvert(s,k)).length,0);
    const tot=COSM_SLOTS.reduce((n,s)=>n+COSM[s].l.length,0);
    cx.textAlign="left";cx.globalAlpha=.42;
    cx.font='9px system-ui,sans-serif';
    cx.fillText(I18N.T("{0} / {1} pieces",ouv,tot),AT_XS,y2+34);
    cx.globalAlpha=1
  }

  /* --- colonne 2 : les pieces de l'emplacement ouvert --- */
  {
    const sl=COSM_SLOTS[AT.slot], L=COSM[sl].l;
    const porte=cosmIndex(sl,S.look[sl]);
    /* une longue liste se resserre plutot que de passer sous la ligne d'aide */
    const hp=Math.min(AT_HP,(H-36-AT_Y0)/L.length);
    L.forEach((it,i)=>{
      const y=AT_Y0+i*hp;
      const ouv=cosmOuvert(sl,i), mis=(i===porte);
      const z=atZone(AT_XP,y-4,AT_XP+AT_WP,y+hp-5,{t:"piece",s:sl,i:i});
      const surv=atMemeZone(AT.surv,z);
      if(mis){cx.globalAlpha=.11;cx.fillStyle=ENCRE_J;
        cx.fillRect(AT_XP,y-4,AT_WP,hp-3);cx.globalAlpha=1}
      else if(surv){cx.globalAlpha=.055;cx.fillStyle=ENCRE_J;
        cx.fillRect(AT_XP,y-4,AT_WP,hp-3);cx.globalAlpha=1}
      if(it.pub){cx.globalAlpha=.10+.05*Math.sin(tick*.2);cx.fillStyle=KIN;
        cx.fillRect(AT_XP,y-4,AT_WP,hp-3);cx.globalAlpha=1}
      const peut=ouv||it.pub||(AT.marchand&&S.mon>=prixCosm(i));
      cx.fillStyle=ENCRE_J;cx.textAlign="left";
      cx.globalAlpha=ouv?1:(peut?.85:.34);
      cx.font='600 12px "Shippori Mincho",serif';cx.fillText(it.kan,AT_XP+6,y+9);
      cx.globalAlpha=ouv?(mis?1:.82):(peut?.7:.3);
      cx.font='10px system-ui,sans-serif';cx.fillText(it.nom,AT_XP+24,y+9);
      cx.globalAlpha=1;
      if(!ouv){
        /* le prix, en rouge quand la bourse suit : c'est la seule
           couleur de l'ecran, donc la seule chose qu'on cherche */
        cx.textAlign="right";
        cx.font='9.5px ui-monospace,Menlo,monospace';
        cx.globalAlpha=peut?.95:.34;
        cx.fillStyle=peut?ROUGE:ENCRE_J;
        cx.fillText(it.pub?"▶ AD":num(prixCosm(i))+" 銭",AT_XP+AT_WP-6,y+9);
        cx.globalAlpha=1;cx.fillStyle=ENCRE_J}
      else if(mis){
        cx.textAlign="right";cx.globalAlpha=.5;
        cx.font='9px system-ui,sans-serif';
        cx.fillText("worn",AT_XP+AT_WP-6,y+9);cx.globalAlpha=1}
    })
  }

  /* --- les poses : on ne juge pas une silhouette a l'arret --- */
  AT.poses.forEach((p,i)=>{
    const w=54, x0=W-26-(AT.poses.length-i)*(w+4);
    const z=atZone(x0,H-26,x0+w,H-8,{t:"pose",i:i});
    const on=AT.p===i;
    cx.globalAlpha=on?.13:(atMemeZone(AT.surv,z)?.07:.035);
    cx.fillStyle=ENCRE_J;cx.fillRect(x0,H-26,w,18);cx.globalAlpha=1;
    cx.globalAlpha=on?.95:.5;cx.textAlign="center";cx.fillStyle=ENCRE_J;
    cx.font='9.5px ui-monospace,Menlo,monospace';
    cx.fillText(AT_POSE[p],x0+w/2,H-13);cx.globalAlpha=1});

  /* --- l'homme, en grand, et le meme a l'echelle ou on le verra --- */
  cx.globalAlpha=.14;ligne([[AT_HX-120,AT_HY],[W-30,AT_HY]],1,.4,ENCRE_J);
  cx.globalAlpha=1;
  ombre(AT_HX,AT_HY,26,.15);
  guerrier(AT_HX,AT_HY,"samourai",AT.poses[AT.p],tick,1,1.45,v);
  ombre(W-52,AT_HY,16,.12);
  guerrier(W-52,AT_HY,"samourai",AT.poses[AT.p],tick,1,1,v);
  cx.textAlign="center";cx.globalAlpha=.42;cx.fillStyle=ENCRE_J;
  cx.font='8.5px ui-monospace,Menlo,monospace';
  cx.fillText("equipped",W-52,AT_HY+12);cx.globalAlpha=1;

  /* --- ce que dit la piece qu'on regarde --- */
  {
    const it=AT.msg;
    cx.textAlign="left";cx.fillStyle=ENCRE_J;
    if(it){
      cx.globalAlpha=.9;cx.font='600 11px "Shippori Mincho",serif';
      cx.fillText(it.kan+"  "+it.nom,AT_XP+AT_WP+22,AT_Y0+4);
      cx.globalAlpha=.6;cx.font='10px system-ui,sans-serif';
      atCoupe(it.txt,W-(AT_XP+AT_WP+22)-30).forEach((l,k)=>
        cx.fillText(l,AT_XP+AT_WP+22,AT_Y0+20+k*13));
      cx.globalAlpha=1}
  }

  /* --- le pied --- */
  cx.textAlign="left";cx.globalAlpha=.5;cx.fillStyle=ENCRE_J;
  cx.font='9.5px system-ui,sans-serif';
  cx.fillText(AT.premiere?"Click a piece  ·  the cross or Esc to take the road"
                         :"Click a piece  ·  the cross or Esc to step out",
              AT_XS,H-13);
  cx.globalAlpha=1;
  cx.restore();cx.textAlign="left";cx.textBaseline="alphabetic"
}

/* ---------- les mains ---------- */
function atClic(x,y){
  const k=atSous(x,y);
  if(!k){AT.saisie=0;return}
  if(k.t!=="nom")AT.saisie=0;
  if(k.t==="sortir"){atFermer();return}
  if(k.t==="slot"){AT.slot=k.i;AT.msg=null;bruit("clic");return}
  if(k.t==="piece"){atChoisir(k.s,k.i);return}
  if(k.t==="pose"){AT.p=k.i;return}
  if(k.t==="nom"){AT.saisie=1;return}
  if(k.t==="hasard"){const f=S.look.fait;S.look=lookAuHasard();S.look.fait=f;
    appliquerLook();atDire(null);bruit("clic");return}
  if(k.t==="defaut"){const f=S.look.fait;S.look=lookParDefaut();S.look.fait=f;
    appliquerLook();atDire(null);bruit("clic");return}
}
function atSurvol(x,y){
  const k=atSous(x,y);
  AT.surv=k;
  if(k&&k.t==="piece"){
    const it=COSM[k.s].l[k.i];
    atDire(cosmOuvert(k.s,k.i)?it
      :{kan:it.pub?"金":"錠",nom:it.nom,txt:it.pub?"Premium piece: watch an ad to unlock it.":num(prixCosm(k.i))+" 銭"})}
  cv.style.cursor=k?"pointer":"default"
}
/* La saisie du nom : quelques touches, et rien de plus. Un champ HTML
   aurait ete plus simple, mais il aurait vecu sous la toile — donc
   nulle part, en plein ecran. */
function atTouche(e){
  if(!AT.saisie)return false;
  if(e.key==="Enter"||e.key==="Escape"){AT.saisie=0;svMarque();return true}
  if(e.key==="Backspace"){S.nom=(S.nom||"").slice(0,-1);return true}
  if(e.key.length===1&&(S.nom||"").length<22){S.nom=(S.nom||"")+e.key;return true}
  return true
}
$("lookBtn").onclick=()=>{if(mode==="atelier")return;atOuvrir(mode,0,0)};
appliquerLook();

