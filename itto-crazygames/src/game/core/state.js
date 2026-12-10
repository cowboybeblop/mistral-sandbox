/* 運 · pubs recompensees (offres de debut/fin de vie, pieces de prix).
   Coupees tant que le jeu est en Basic Launch sur CrazyGames : la
   monetisation y est desactivee. Passer a true pour le Full Launch. */
const PUBS_RECOMPENSES=false;

/* ---------- etat ---------- */
const AMEL=[
 {id:"lame",  col:0,kan:"刃",nom:"Sharpen the blade",  eff:n=>I18N.T("+{0} per strike",n),     base:12,   g:1.14,dc:1},
 {id:"kata",  col:0,kan:"型",nom:"Willow kata",     eff:n=>I18N.T("strike ×{0}",(1+n*.35).toFixed(2)),base:180,g:1.9, mc:.35},
 {id:"souffle",col:0,kan:"息",nom:"Long breath",     eff:n=>I18N.T("+{0} per strike",n*4),  base:900,  g:1.35,dc:4},
 {id:"esprit",col:0,kan:"心",nom:"Still spirit",   eff:n=>I18N.T("strike ×{0}",(1+n*1.2).toFixed(1)),base:26000,g:2.6,mc:1.2},
 {id:"armure",col:0,kan:"鎧",nom:"Leather armor",   eff:n=>I18N.T("damage taken −{0} %",Math.round((1-Math.pow(.94,n))*100)),base:420,g:1.42,red:.06},
 {id:"onguent",col:0,kan:"薬",nom:"Salve",         eff:n=>I18N.T("+{0} % guard per second",(n*.7).toFixed(1)),base:2600,g:1.46,soin:.7},
 {id:"ronin", col:1,kan:"浪",nom:"Rōnin",             eff:n=>I18N.T("{0} per second",n),         base:30,   g:1.16,dp:1},
 {id:"archer",col:1,kan:"弓",nom:"Archers",           eff:n=>I18N.T("{0} per second",n*7),     base:320,  g:1.18,dp:7},
 {id:"moine", col:1,kan:"僧",nom:"Sōhei monks",      eff:n=>I18N.T("{0} per second",n*45),    base:3800, g:1.2, dp:45},
 {id:"onmyo", col:1,kan:"陰",nom:"Onmyōji",           eff:n=>I18N.T("{0} per second",n*320),   base:52000,g:1.22,dp:320},
 {id:"banniere",col:1,kan:"旗",nom:"Clan banner",eff:n=>I18N.T("all ×{0}",(1+n*.2).toFixed(2)),base:9000,g:2.2,mg:.2},
 /* 具足 · l'armurerie. La forge sert la lame, l'armurerie sert le corps :
    ici on n'achete pas des degats, on achete du temps sous les coups. */
 {id:"do",      col:2,kan:"胴",nom:"Iron dō",        eff:n=>I18N.T("+{0} guard",n*20),  base:150,  g:1.30,pv:20},
 {id:"kote",    col:2,kan:"手",nom:"Kote and suneate",  eff:n=>I18N.T("+{0} guard",n*70),  base:1800, g:1.34,pv:70},
 {id:"kabuto2", col:2,kan:"兜",nom:"Chin-guard kabuto",eff:n=>I18N.T("+{0} guard",n*300),base:22000,g:1.42,pv:300},
 {id:"jinbaori",col:2,kan:"陣",nom:"Clan jinbaori", eff:n=>I18N.T("guard ×{0}",(1+n*.3).toFixed(2)),base:7000,g:2.1,pvm:.3}
];
const S={look:{tete:"chonmage",masque:"",buste:"",dos:"",bas:"",fait:0}, cosm:[],
  tuto:0,mon:10,voie:1,tues:0,honneur:0,niv:{},retraites:0,lignee:[],nom:"",vie:100,monde:0,auto:1,zones:{},armes:0,armesVal:0,breches:0,station:-1,affinite:0,bestiaire:{},benediction:0,record:0,arbre:{},ptsTemp:0,etpN:1,etpI:0,
  dons:{},gardiens:{},horloge:0,champ:0,lame:0,
  run:{},                                /* 運 · cette vie : bonus de pub, or gagné, relève */
  tuesTotal:0, extraVu:0,                /* le classement ; la route sans fin déjà ouverte */
  riz:0,rizTotal:0,ferme:{rangs:3,engrais:0,faucille:0},
  /* svAppliquer ne recopie que les cles deja presentes ici — c'est ce qui
     permet d'ajouter des choses au jeu sans casser les vieilles parties.
     La contrepartie : une cle oubliee dans cette liste n'est jamais
     rechargee. Ces trois-la l'etaient. */
  introVue:0,                            /* Sekigahara ne se raconte qu'une fois */
  appelFait:0,                           /* on a repondu a l'appel de la ferme   */
  fermeVue:0,                            /* le montage de la famine a deja joue  */
  son:null};                             /* volume de la nappe et des bruitages  */
const VIE_MAX=100;

