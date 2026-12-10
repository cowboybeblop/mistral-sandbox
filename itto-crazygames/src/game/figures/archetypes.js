/* ---------- archetypes ---------- */
/* ep = demi-largeur d'epaules · jupe = largeur du bas · tete = coiffe */
const ARCH={
  samourai:{ech:1.12,ep:13.5,jupe:19,dech:1,tete:"chonmage",daisho:1,sode:0,arme:"katana",meches:1},
  musha:   {ech:1.34,ep:17.5,jupe:23,dech:1,tete:"kabuto",  daisho:1,sode:1,arme:"katana"},
  ronin:   {ech:1.02,ep:12.0,jupe:17,dech:2,tete:"chonmage",daisho:1,sode:0,arme:"katana",meches:1},
  bandit:  {ech:0.88,ep:8.5, jupe:9, dech:2,tete:"hirsute", daisho:0,sode:0,arme:"couperet",profil:"brut"},
  archer:  {ech:0.94,ep:9.5, jupe:11,dech:0,tete:"kasa",    daisho:0,sode:0,arme:"arc"},
  oni:     {ech:1.52,ep:16.0,jupe:13,dech:2,tete:"cornes",  daisho:0,sode:0,arme:"kanabo",profil:"brut",crane:6.0},
  /* 関守 · le gardien du dernier poste. Plus grand que tout ce qui marche
     sur cette route : il doit se lire comme un mur avant de se lire comme
     un homme. */
  sekimori:{ech:1.98,ep:20.0,jupe:27,dech:2,tete:"sekikabuto",daisho:0,sode:1,
            arme:"naginata",profil:"brut",crane:6.3,manche:1.3,
            dos:sashimono,ceinture:tegata},
  /* 破 · l'armure a saute : plus de sode, plus de banniere, un grand sabre */
  sekimori2:{ech:1.98,ep:17.0,jupe:22,dech:3,tete:"sekikabuto",daisho:0,sode:0,
             arme:"odachi",profil:"brut",crane:6.3,manche:1.3,ceinture:tegata},
  /* 狂 · le casque est tombe, le fer est casse : il n'a plus que sa tete */
  sekimori3:{ech:1.98,ep:15.5,jupe:17,dech:4,tete:"hirsute",daisho:0,sode:0,
             arme:"brisee",profil:"brut",crane:6.3,manche:1.3},
  /* les gardiens des quatre autres regions */
  hozuki1:{ech:2.30,ep:13.0,jupe:20,dech:3,tete:"oniCasse",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:5.2,manche:1.2,
  armeF:function(S,e,a){armePerche(S,e,a,7,0)}},
  hozuki2:{ech:2.30,ep:13.0,jupe:16,dech:4,tete:"oniCasse",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:5.2,manche:1.2,
  armeF:function(S,e,a){armePerche(S,e,a,3,1)}},
  hozuki3:{ech:2.30,ep:12.0,jupe:12,dech:5,tete:"oniCasse",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:5.2,manche:1.2,armeF:armeFils},
  /* 軍 · l'eventail de commandement, et le faucon au poing. Il portait le
     kabuto du musha de troupe : celui qu'on croise a l'etape quatre. */
  gunbai1:{ech:2.10,ep:20.0,jupe:24,dech:1,tete:"gunbai",daisho:1,sode:1,
  arme:"x",profil:"brut",crane:6.2,manche:1.25,
  buste:function(S,e){armureGunbai(S,e,0)},
  armeF:function(S,e,a){armeGunbai(S,e,a);faucon(S,e,0)}},
  /* 刀 · l'eventail est fendu, il degaine. L'oiseau a lache prise et
     tourne au-dessus de lui : il ne commande plus, il se bat. */
  gunbai2:{ech:2.10,ep:18.5,jupe:21,dech:2,tete:"gunbai2",daisho:0,sode:1,
  arme:"katana",profil:"brut",crane:6.2,manche:1.25,
  buste:function(S,e){armureGunbai(S,e,1)},
  dos:function(S,e,v){faucon(S,e,1)}},
  /* 旗 · le casque a roule, le faucon est parti. Restent les jets vides,
     une plume qui descend, et un visage. */
  gunbai3:{ech:2.10,ep:17.0,jupe:17,dech:3,tete:"gunbai3",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:6.2,manche:1.25,
  buste:function(S,e){armureGunbai(S,e,2)},
  armeF:function(S,e,a){armeHampe(S,e,a);faucon(S,e,2)}},
  /* 泥主 · il ne marche pas : il sort. Jupe courte, et la flaque mange
     tout ce qui est sous la mi-cuisse. */
  /* 泥主 · il ne marche pas : il sort. Jupe courte, et la flaque mange
     tout ce qui est sous la mi-cuisse. */
  doro1:{ech:2.00,ep:21.0,jupe:11,dech:2,tete:"riz",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:6.4,manche:1.3,bas:basBoue,
  armeF:function(S,e,a){armeKusarigama(S,e,a,1)}},
  doro2:{ech:2.00,ep:20.0,jupe:10,dech:3,tete:"riz",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:6.4,manche:1.3,bas:basBoue,
  armeF:function(S,e,a){armeKusarigama(S,e,a,0)}},
  doro3:{ech:2.00,ep:19.0,jupe:9,dech:4,tete:"riz",daisho:0,sode:0,
  arme:"aucune",profil:"brut",crane:6.4,manche:1.3,bas:basBoue},
  /* 吹雪主 · il se tient dans une colonne d'air qui tourne, pas sur le
     sol. Au dernier palier la tourmente tombe avec la glace : c'est la
     qu'on decouvre l'homme, et il a de nouveau des jambes d'homme. */
  /* 吹雪主 · il n'a pas de jambes : sous la ceinture il n'y a que la
     colonne d'air qui tourne. Trois couches — derriere, a la place des
     jambes, et devant le buste : c'est la couche de devant qui fait la
     profondeur, les deux autres ne font que le decor. */
  fubuki1:{ech:2.60,ep:19.0,jupe:0,dech:4,tete:"givre",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:7.0,manche:1.35,sansJambes:1,
  bas:basTourmente,dos:tourmenteFond,
  armeF:function(S,e,a){armeSouffle(S,e,a);tourmenteAvant(S,e)}},
  fubuki2:{ech:2.60,ep:18.0,jupe:0,dech:5,tete:"givre",daisho:0,sode:0,
  arme:"x",profil:"brut",crane:7.0,manche:1.35,sansJambes:1,
  bas:basTourmente,
  armeF:function(S,e,a){armeSouffle(S,e,a);fragmentsGlace(S,e);tourmenteAvant(S,e)},
  dos:function(S,e,v){tourmenteFond(S,e);fragmentsGlace(S,e)}},
  fubuki3:{ech:2.30,ep:13.5,jupe:15,dech:5,tete:"hirsute",daisho:0,sode:0,
  arme:"aucune",profil:"maigre",crane:5.6,manche:1.1},
  /* villageois */
  paysan:  {ech:0.86,ep:8.5, jupe:11,dech:0,tete:"kasa",    daisho:0,sode:0,arme:"none"},
  femme:   {ech:0.86,ep:8.0, jupe:15,dech:0,tete:"chignonf",daisho:0,sode:0,arme:"balai"},
  marchand:{ech:0.90,ep:9.5, jupe:12,dech:0,tete:"rase",    daisho:0,sode:0,arme:"none"},
  enfant:  {ech:0.56,ep:7.5, jupe:9, dech:0,tete:"touffe",  daisho:0,sode:0,arme:"none"},
  forgeron:{ech:0.94,ep:11.5,jupe:8, dech:0,tete:"bandeau", daisho:0,sode:0,arme:"marteau"},
  moine:   {ech:0.92,ep:9.0, jupe:16,dech:0,tete:"rase",    daisho:0,sode:0,arme:"baton"},
  /* ceux qui ramassent la lame : aucun n'est encore un samourai */
  errant:  {ech:1.06,ep:12.0,jupe:16,dech:1,tete:"kasa",    daisho:0,sode:0,arme:"balluchon"},
  jeune:   {ech:0.97,ep:11.0,jupe:13,dech:0,tete:"chonmage",daisho:0,sode:0,arme:"none",meches:1},
  pelerin: {ech:1.02,ep:11.5,jupe:18,dech:1,tete:"rase",    daisho:0,sode:0,arme:"baton"}
};
const ERRANTS=["errant","jeune","pelerin"];
ERRANTS.forEach(k=>{                     /* mains vides, puis armes de la lame trouvee */
  ARCH[k+"_n"]=Object.assign({},ARCH[k],{arme:"none"});
  ARCH[k+"_a"]=Object.assign({},ARCH[k],{arme:"katana",daisho:1})});
