/* ---------- etat ---------- */
const AMEL=[
 {id:"lame",  col:0,kan:"刃",nom:"Aiguiser la lame",  eff:n=>"+"+n+" par frappe",     base:12,   g:1.14,dc:1},
 {id:"kata",  col:0,kan:"型",nom:"Kata du saule",     eff:n=>"frappe ×"+(1+n*.35).toFixed(2),base:180,g:1.9, mc:.35},
 {id:"souffle",col:0,kan:"息",nom:"Souffle long",     eff:n=>"+"+(n*4)+" par frappe",  base:900,  g:1.35,dc:4},
 {id:"esprit",col:0,kan:"心",nom:"Esprit immobile",   eff:n=>"frappe ×"+(1+n*1.2).toFixed(1),base:26000,g:2.6,mc:1.2},
 {id:"armure",col:0,kan:"鎧",nom:"Armure de cuir",   eff:n=>"dégâts subis −"+Math.round((1-Math.pow(.94,n))*100)+" %",base:420,g:1.42,red:.06},
 {id:"onguent",col:0,kan:"薬",nom:"Onguent",         eff:n=>"+"+(n*.7).toFixed(1)+" % de garde par seconde",base:2600,g:1.46,soin:.7},
 {id:"ronin", col:1,kan:"浪",nom:"Rōnin",             eff:n=>n+" par seconde",         base:30,   g:1.16,dp:1},
 {id:"archer",col:1,kan:"弓",nom:"Archers",           eff:n=>(n*7)+" par seconde",     base:320,  g:1.18,dp:7},
 {id:"moine", col:1,kan:"僧",nom:"Moines sōhei",      eff:n=>(n*45)+" par seconde",    base:3800, g:1.2, dp:45},
 {id:"onmyo", col:1,kan:"陰",nom:"Onmyōji",           eff:n=>(n*320)+" par seconde",   base:52000,g:1.22,dp:320},
 {id:"banniere",col:1,kan:"旗",nom:"Bannière du clan",eff:n=>"tout ×"+(1+n*.2).toFixed(2),base:9000,g:2.2,mg:.2},
 /* 具足 · l'armurerie. La forge sert la lame, l'armurerie sert le corps :
    ici on n'achete pas des degats, on achete du temps sous les coups. */
 {id:"do",      col:2,kan:"胴",nom:"Dō de fer",        eff:n=>"+"+(n*20)+" de garde",  base:150,  g:1.30,pv:20},
 {id:"kote",    col:2,kan:"手",nom:"Kote et suneate",  eff:n=>"+"+(n*70)+" de garde",  base:1800, g:1.34,pv:70},
 {id:"kabuto2", col:2,kan:"兜",nom:"Kabuto à mentonnière",eff:n=>"+"+(n*300)+" de garde",base:22000,g:1.42,pv:300},
 {id:"jinbaori",col:2,kan:"陣",nom:"Jinbaori du clan", eff:n=>"garde ×"+(1+n*.3).toFixed(2),base:7000,g:2.1,pvm:.3}
];
const S={look:{tete:"chonmage",masque:"",buste:"",dos:"",bas:"",fait:0}, cosm:[],
  tuto:0,mon:10,voie:1,tues:0,honneur:0,niv:{},retraites:0,lignee:[],nom:"",vie:100,monde:0,auto:1,zones:{},armes:0,armesVal:0,breches:0,station:-1,affinite:0,bestiaire:{},benediction:0,record:0,arbre:{},ptsTemp:0,etpN:1,etpI:0,
  dons:{},gardiens:{},horloge:0,champ:0,lame:0,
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

