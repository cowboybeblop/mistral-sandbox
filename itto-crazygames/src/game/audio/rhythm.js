/* ══════════════════════════════════════════════════════════════════
   譜 · LES PASSAGES ECRITS
   Jusqu'ici ouvrirRythme() FABRIQUAIT la mesure : quatre a six cercles
   poses sur les demi-temps du tambour, aux points du corps, dans l'ordre.
   C'etait bon pour tenir debout, mauvais pour avoir du caractere — toutes
   les levees de tous les gardiens se ressemblaient a la cadence pres.
   Celles-ci sont ecrites au banc de montage et exportees telles quelles.
   Un passage ecrit remplace entierement la fabrication pour ce palier-la ;
   les paliers sans passage continuent d'etre fabriques, donc on peut en
   ajouter un a la fois sans jamais casser les autres.
   Colonnes · instant (s) · verbe (p pointe / g garde / f feinte)
              point du corps ("" = pose libre) · decalage x · y
              approche (s) · rayon · couleur · opacite · style
   Les decalages sont en unites de SQUELETTE et le x est compte vers
   l'avant : ryPos() les multiplie par l'echelle reelle de l'archetype et
   retourne le signe, exactement comme le banc les a poses. */
const PASSAGES={
 /* 関守 le Gardien de barriere · palier 1 — 22 ronds, 9.05 s, dessine le 2026-09-19 */
 "route:0":{duree:9.60, fen:0.260, coeur:0.40, ral:0.56, n:[
   [ 0.65,"p","",    2.9,  -30.3,1.01,18,"#f0c46a",0.92,"serre"],
   [ 0.90,"p","",    4.8,  -56.8,0.90,26,"#e8a24a",0.85,"simple"],
   [ 2.00,"p","jarret",    2.0,  -18.0,0.50,20,"#210ff9",0.85,"chaine"],
   [ 2.15,"p","jarret",    2.0,  -18.0,0.50,20,"#210ff9",0.85,"chaine"],
   [ 2.30,"p","jarret",    2.0,  -18.0,0.50,20,"#210ff9",0.85,"chaine"],
   [ 3.40,"p","",   54.5,  -99.5,0.95,26,"#d98f3c",0.85,"oscil"],
   [ 3.60,"p","",   51.6,  -22.8,1.18,26,"#d98f3c",0.85,"oscil"],
   [ 3.80,"p","",  -42.3,  -16.8,1.35,26,"#d98f3c",0.85,"oscil"],
   [ 4.00,"p","",  -50.6, -113.3,1.49,26,"#d98f3c",0.85,"oscil"],
   [ 4.35,"p","",   27.6,  -39.6,0.49,41,"#f7c877",1.00,"gorge"],
   [ 4.70,"p","gorge",    4.0,  -80.0,0.70,25,"#f7c877",1.00,"gorge"],
   [ 5.35,"g","",   25.4, -133.1,0.65,28,"#c0563f",0.90,"garde"],
   [ 5.60,"g","",   19.0, -103.6,0.95,28,"#c0563f",0.90,"garde"],
   [ 5.80,"g","",   28.0,  -66.2,1.20,28,"#c0563f",0.90,"garde"],
   [ 6.25,"g","fer",   30.0,  -74.0,1.15,28,"#a8442f",0.90,"hors"],
   [ 6.55,"g","fer",   30.0,  -74.0,1.15,28,"#a8442f",0.90,"hors"],
   [ 7.35,"p","flanc",    8.0,  -58.0,0.90,26,"#210ff9",0.85,"simple"],
   [ 7.40,"p","flanc",    8.0,  -58.0,0.90,26,"#210ff9",0.85,"simple"],
   [ 7.45,"p","flanc",    8.0,  -58.0,0.90,26,"#210ff9",0.85,"simple"],
   [ 7.60,"p","flanc",    8.0,  -58.0,0.90,26,"#80ff00",0.85,"simple"],
   [ 8.50,"f","",   -3.4,  -78.1,0.85,44,"#e8a24a",0.36,"feinte"],
   [ 9.05,"f","",    4.4,  -36.2,0.85,47,"#e8a24a",0.80,"feinte"]]},
 /* 鬼灯 le Porteur de lanternes · palier 1 — 26 ronds, 8.75 s, dessine le 2026-09-19 */
 "oni:0":{duree:9.30, fen:0.260, coeur:0.40, ral:0.56, n:[
   [ 1.00,"p","",   21.2,  -96.3,1.11,24,"#ff8080",0.85,"chaine"],
   [ 1.10,"p","",   18.6,  -87.6,0.99,26,"#ff8080",0.85,"chaine"],
   [ 1.50,"p","",   20.9,  -62.4,0.75,20,"#ff0000",0.85,"chaine"],
   [ 1.60,"p","",   18.9,  -50.5,0.61,20,"#ff0000",0.85,"chaine"],
   [ 2.00,"p","",   16.4,  -29.6,0.53,20,"#804040",0.85,"chaine"],
   [ 2.10,"p","",   15.4,  -19.0,0.41,20,"#804040",0.85,"chaine"],
   [ 2.85,"g","fer",   30.0,  -74.0,1.15,28,"#ffffff",0.90,"hors"],
   [ 3.20,"g","",   -0.4,  -91.1,1.15,28,"#ffffff",0.90,"hors"],
   [ 3.70,"g","",  -26.2,  -78.9,1.15,28,"#ffffff",0.90,"hors"],
   [ 4.05,"g","",  -52.2,  -87.2,1.15,28,"#ffffff",0.90,"hors"],
   [ 5.40,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 5.55,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 5.70,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 5.85,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 6.00,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 6.15,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 6.30,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 6.45,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 6.60,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 6.75,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 7.60,"p","",    2.8, -113.6,0.50,20,"#00ff80",0.85,"chaine"],
   [ 7.80,"p","",  -41.9,  -21.2,0.50,20,"#00ff40",0.85,"chaine"],
   [ 8.00,"p","",   53.7,  -75.6,0.50,20,"#008080",0.85,"chaine"],
   [ 8.20,"p","",  -44.8,  -75.3,0.50,20,"#008040",0.85,"chaine"],
   [ 8.40,"p","",   22.2,  -14.4,0.50,20,"#808080",0.85,"chaine"],
   [ 8.75,"p","",    5.1,  -57.0,3.00,36,"#0000a0",1.00,"oscil"]]},
 /* 軍配 le General au faucon · palier 1 — 31 ronds, 10.00 s, dessine le 2026-09-19 */
 "guerre:0":{duree:10.55, fen:0.260, coeur:0.40, ral:0.56, n:[
   [ 0.70,"p","",  138.2,  -12.3,0.77,30,"#efb85c",1.00,"chaine"],
   [ 0.85,"p","",  169.2,  -37.7,1.37,30,"#efb85c",1.00,"chaine"],
   [ 1.00,"p","",  134.3,  -65.6,1.32,30,"#efb85c",1.00,"chaine"],
   [ 1.15,"p","",  173.1, -108.2,1.42,30,"#efb85c",1.00,"chaine"],
   [ 1.50,"g","",  141.4,  -88.1,1.15,28,"#a8442f",0.90,"hors"],
   [ 1.65,"g","",  114.2,  -79.3,1.15,28,"#a8442f",0.90,"hors"],
   [ 1.95,"p","",   80.7, -119.2,0.50,20,"#efb85c",0.85,"chaine"],
   [ 2.10,"p","",   63.4, -118.8,0.50,20,"#efb85c",0.85,"chaine"],
   [ 2.20,"p","",   48.6, -118.1,0.50,20,"#efb85c",0.85,"chaine"],
   [ 2.50,"f","",   28.1,  -61.7,0.53,35,"#e8a24a",0.80,"feinte"],
   [ 2.80,"f","",    5.9, -105.1,0.53,35,"#e8a24a",0.80,"feinte"],
   [ 3.40,"g","",   30.3,  -74.0,0.65,28,"#210ff9",0.70,"garde"],
   [ 3.50,"g","fer",   30.0,  -74.0,0.51,28,"#210ff9",0.70,"garde"],
   [ 3.65,"g","fer",   30.0,  -74.0,0.56,35,"#80ff80",1.00,"garde"],
   [ 3.90,"g","",    3.5,  -45.8,0.53,28,"#ffff80",0.60,"garde"],
   [ 4.00,"g","",    3.5,  -46.2,0.49,28,"#ffff80",0.60,"garde"],
   [ 4.15,"g","",    3.5,  -45.8,0.49,35,"#d50000",1.00,"garde"],
   [ 4.45,"g","",  -24.8,  -67.7,0.49,28,"#ff80ff",0.50,"garde"],
   [ 4.55,"g","",  -25.8,  -67.7,0.49,28,"#ff80ff",0.50,"garde"],
   [ 4.70,"g","",  -24.8,  -67.3,0.49,35,"#800080",1.00,"garde"],
   [ 6.15,"p","",   40.8,  -27.5,1.10,34,"#2888d7",0.95,"gorge"],
   [ 6.55,"p","",   41.2,  -95.5,1.10,34,"#2377bc",0.95,"gorge"],
   [ 6.95,"p","",  -38.2,  -95.2,1.10,34,"#2273b5",0.95,"gorge"],
   [ 7.45,"p","",  -38.2,  -22.5,1.10,34,"#1f68a5",0.95,"gorge"],
   [ 7.85,"p","",   21.1,  -23.6,1.10,34,"#185383",0.95,"gorge"],
   [ 8.25,"p","",   21.4,  -74.0,1.10,34,"#144670",0.95,"gorge"],
   [ 8.70,"p","",  -17.4,  -71.9,1.10,34,"#103554",0.95,"gorge"],
   [ 9.25,"p","",  -16.6,  -28.9,1.10,34,"#0a2134",0.95,"gorge"],
   [ 9.70,"p","",    4.5,  -43.7,1.10,34,"#061624",0.95,"gorge"],
   [ 9.85,"p","gorge",    4.0,  -80.0,1.10,34,"#000000",0.95,"gorge"],
   [10.00,"p","gorge",    4.0,  -80.0,1.10,34,"#f7c877",0.95,"gorge"]]},
 /* 泥主 le Maitre de la boue · palier 1 — 29 ronds, 7.90 s, dessine le 2026-09-19 */
 "riz:0":{duree:8.45, fen:0.260, coeur:0.40, ral:0.56, n:[
   [ 0.35,"p","",   41.4,  -40.0,1.10,34,"#f7c877",0.95,"gorge"],
   [ 0.65,"p","",   23.6,  -94.0,1.10,34,"#ffffff",0.95,"gorge"],
   [ 1.00,"p","",   11.8,  -53.3,0.60,18,"#ffff00",0.92,"serre"],
   [ 1.15,"p","",   -4.9,  -56.2,0.60,18,"#ff8040",0.92,"serre"],
   [ 1.30,"p","",  -29.3,  -70.3,0.60,18,"#804000",0.92,"serre"],
   [ 1.80,"p","",   16.2,  -65.1,0.60,18,"#f0c46a",0.92,"serre"],
   [ 1.95,"p","",    0.3,  -52.5,0.60,18,"#f0c46a",0.92,"serre"],
   [ 2.05,"p","poing",   16.0,  -66.0,0.60,18,"#f9e6bd",0.92,"serre"],
   [ 2.40,"p","",   23.6,   -1.1,0.60,35,"#d59715",0.92,"serre"],
   [ 2.50,"p","",    1.0,   -1.4,0.60,30,"#808000",0.92,"serre"],
   [ 2.60,"p","",  -23.0,   -1.1,0.60,26,"#804000",0.92,"serre"],
   [ 3.40,"p","poing",   16.0,  -66.0,0.60,18,"#f0c46a",0.92,"serre"],
   [ 3.60,"p","",   30.3,  -48.1,0.60,18,"#ffff93",0.92,"serre"],
   [ 3.80,"p","poing",   16.0,  -66.0,0.29,18,"#f0c46a",0.92,"serre"],
   [ 4.00,"p","",   36.6,  -82.5,0.29,18,"#ffff93",0.92,"serre"],
   [ 4.20,"p","poing",   16.0,  -66.0,0.29,18,"#f0c46a",0.92,"serre"],
   [ 4.40,"p","",   -2.3,  -80.0,0.32,18,"#ffff93",0.92,"serre"],
   [ 4.60,"p","poing",   16.0,  -66.0,0.27,18,"#f0c46a",0.92,"serre"],
   [ 4.80,"p","",   -1.6,  -45.5,0.32,18,"#ffff93",0.92,"serre"],
   [ 5.00,"p","poing",   16.0,  -66.0,0.32,18,"#f0c46a",0.92,"serre"],
   [ 5.20,"p","",   32.1,  -45.1,0.29,18,"#ffff93",0.92,"serre"],
   [ 5.85,"p","",   -0.4, -108.8,0.90,26,"#e8a24a",0.85,"simple"],
   [ 6.15,"p","",   11.0,  -78.1,0.90,26,"#e8a24a",0.85,"simple"],
   [ 6.45,"p","",  -11.2,  -66.2,0.90,26,"#e8a24a",0.85,"simple"],
   [ 6.75,"p","",    0.7,  -54.8,0.90,26,"#e8a24a",0.85,"simple"],
   [ 6.95,"p","",    1.4,  -54.4,0.90,26,"#e8a24a",0.85,"simple"],
   [ 7.30,"p","",   15.9,  -31.4,0.90,26,"#e8a24a",0.85,"simple"],
   [ 7.60,"p","",   -7.9,  -24.8,0.90,26,"#e8a24a",0.85,"simple"],
   [ 7.90,"p","",    1.0,   -2.9,0.90,36,"#aa0000",0.85,"simple"]]},
 /* 吹雪主 le Maitre du blizzard · palier 1 — 35 ronds, 9.55 s, dessine le 2026-09-19 */
 "col:0":{duree:10.10, fen:0.260, coeur:0.40, ral:0.56, n:[
   [ 0.75,"p","",    0.5,  -16.5,0.87,36,"#400040",0.85,"chaine"],
   [ 1.50,"p","",   17.9,  -33.3,0.32,20,"#0000ff",0.85,"chaine"],
   [ 1.60,"p","",   29.3,  -16.5,0.32,20,"#0000ff",0.85,"chaine"],
   [ 1.70,"p","",   21.3,   -2.2,0.32,20,"#0000ff",0.85,"chaine"],
   [ 1.80,"p","",    2.5,    4.0,0.32,20,"#0000ff",0.85,"chaine"],
   [ 1.90,"p","",  -16.9,   -2.0,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.00,"p","",  -24.0,  -11.4,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.10,"p","",  -22.0,  -21.0,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.20,"p","",  -10.3,  -35.9,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.30,"p","",    4.5,  -37.0,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.40,"p","",   15.6,  -26.5,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.50,"p","",   22.5,  -12.5,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.60,"p","",   13.3,   -1.1,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.70,"p","",   -2.9,   -0.2,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.80,"p","",  -18.0,  -10.2,0.32,20,"#0000ff",0.85,"chaine"],
   [ 2.90,"p","",  -13.2,  -29.9,0.32,20,"#0000ff",0.85,"chaine"],
   [ 3.45,"g","fer",   30.0,  -74.0,1.15,28,"#a8442f",0.90,"hors"],
   [ 3.65,"g","",    2.5,  -76.6,1.15,28,"#a8442f",0.90,"hors"],
   [ 3.85,"g","",  -25.4,  -73.2,1.15,28,"#a8442f",0.90,"hors"],
   [ 4.75,"p","",   49.5,  -42.1,0.95,26,"#d98f3c",0.85,"oscil"],
   [ 5.00,"p","",    8.8,  -54.4,0.95,26,"#d98f3c",0.85,"oscil"],
   [ 5.25,"p","",  -19.1,  -52.7,0.95,26,"#d98f3c",0.85,"oscil"],
   [ 5.50,"p","",  -35.4,  -31.0,0.95,26,"#d98f3c",0.85,"oscil"],
   [ 5.85,"p","",   -0.6,  -32.2,0.95,26,"#d98f3c",0.85,"oscil"],
   [ 6.00,"p","",   26.4,   -8.2,0.95,26,"#d98f3c",0.85,"oscil"],
   [ 6.15,"p","",  -25.1,   -7.9,0.95,26,"#d98f3c",0.85,"oscil"],
   [ 6.95,"p","",   58.3,    6.3,0.50,20,"#efb85c",0.85,"chaine"],
   [ 7.25,"p","",    1.9,  -12.2,0.50,20,"#efb85c",0.85,"chaine"],
   [ 7.55,"p","",  -45.9,    3.5,0.50,20,"#efb85c",0.85,"chaine"],
   [ 8.05,"p","jarret",    2.0,  -18.0,0.50,20,"#808000",0.85,"chaine"],
   [ 8.25,"p","jarret",    2.0,  -18.0,0.50,20,"#004040",0.85,"chaine"],
   [ 8.45,"p","jarret",    2.0,  -18.0,0.50,20,"#408080",0.85,"chaine"],
   [ 8.95,"p","",   46.1,  -47.3,0.50,20,"#efb85c",0.85,"chaine"],
   [ 9.25,"p","jarret",    2.0,  -18.0,0.50,20,"#efb85c",0.85,"chaine"],
   [ 9.55,"p","",  -34.5,  -44.1,0.50,20,"#efb85c",0.85,"chaine"]]},
};

/* 二手 · DEUX ENTREES, DEUX VERBES
   弾 se garder — ESPACE. Un anneau vermillon se resserre sur SON FER.
      Rien a viser : c'est un reflexe.
   突 frapper le defaut — SOURIS. Un point d'or s'ouvre sur son corps.
      Il faut cliquer dessus : c'est un geste.
   La lecture de chaque temps n'est donc plus « quand » mais « me
   defendre ou frapper », et la mauvaise main coute la serie. C'est la
   que se gagne l'attention.
   影 la feinte ment sur le verbe, pas sur le temps : ca ressemble a une
   breche, et c'est une garde. */
/* ce que chaque style fait de plus : c'est le banc qui les nomme, et
   c'est ici qu'ils veulent dire quelque chose */
const RY_STYLE={
  simple:{}, serre:{fen:.55}, oscil:{osc:14}, gorge:{gros:1},
  garde:{},  hors:{ent:1},   feinte:{feint:1}, chaine:{}
};
/* Un passage ecrit ne se joue PAS a chaque levee. Il dure dix-sept
   secondes d'ecran : a chaque levee il userait le joueur avant la
   moitie de la garde, et il perdrait son caractere d'evenement.
   Il sort donc quand le gardien change de palier — deux fois par
   combat, apres l'animation de mue — et c'est toujours celui du
   palier 1, celui qu'on a dessine au banc. Entre-temps les levees
   ordinaires gardent leurs mesures fabriquees, courtes. */
const passage=()=>((E&&E.gros)?PASSAGES[(E.reg||"route")+":0"]:null)||null;
/* La fenetre. Un passage ecrit apporte la sienne ; sinon celle du palier.
   Viser reste plus serre que se garder, et le style « serre » l'est
   encore davantage. */
function ryFen(o){
  const P=passage();
  const b=P?P.fen:RY_FEN[E.tier];
  const st=RY_STYLE[o.st]||{};
  return b*(o.v==="pointe"?(1-gt().fen*.42):1)*(st.fen||1);
}

/* La mesure est un FLUX : les cercles tombent sur les demi-temps, pas sur
   les temps. Quatre a six a la file, et le dernier est toujours une garde
   — on l'ouvre, on l'ouvre, on l'ouvre, et son contre arrive. C'est ce qui
   donne sa forme au passage : une montee et une chute. */
function ouvrirRythme(){
  const P=passage();
  if(P){
    /* un passage ecrit : on le recopie tel quel, sans rien recalculer.
       C'est le banc qui a decide, y compris des couleurs et des tailles. */
    const N=P.n.map((c,k)=>{
      const st=RY_STYLE[c[9]]||{};
      return{s:c[0], v:c[1]==="g"?"garde":"pointe", feint:c[1]==="f"?1:0,
             a:c[2]||"", dx:c[3], dy:c[4], appr:c[5], r:c[6], col:c[7], op:c[8],
             st:c[9], no:k+1, dern:k===P.n.length-1?1:0,
             fait:0,bon:0,parf:0,pop:0,ph:k*1.7,
             osc:st.osc||0, ent:st.ent||0, gros:st.gros||0}});
    E.ry={n:N, t:0, touche:0, rate:0, parf:0, evite:0, ecrit:1};
    return}
  /* aucun passage pour ce palier : on fabrique, comme avant. */
  const T=gt(), n=T.notes, spb=60/T.bpm, M=meca();
  const N=[];
  for(let k=0;k<n;k++){
    const dern=(k===n-1);
    const a=dern?"fer":(k===n-2?"gorge":G_SUITE[(k+E.tier)%G_SUITE.length]);
    const S=dern?"garde":"simple";
    const o={s:(k+1)*spb*.5, v:dern?"garde":"pointe", dern:dern?1:0, no:k+1,
             a:a, dx:0, dy:0, appr:.9, r:dern?28:26,
             col:dern?ROUGE:OR, op:.88, st:S,
             fait:0,bon:0,parf:0,pop:0,ph:k*1.7,osc:0,ent:0,feint:0,gros:0};
    if(M==="oscille"&&!dern)o.osc=[0,11,17][E.tier]||8;
    if(M==="horschamp"&&dern)o.ent=1;
    if(M==="feinte"&&E.tier>=1&&k===n-3)o.feint=1;
    N.push(o)}
  E.ry={n:N, t:0, touche:0, rate:0, parf:0, evite:0, ecrit:0}
}
/* Ou se trouve un temps maintenant. Le dessin et le clic passent tous les
   deux par ici : sans ca on viserait a un endroit et verrait a un autre. */
function ryPos(o){
  /* un rond ecrit peut etre pose n'importe ou, pas seulement sur un point
     nomme : dans ce cas il porte son decalage avec lui */
  const P=o.a?(G_PTS[o.a]||G_PTS.fer):[o.dx||0,o.dy||0], e=gEch();
  let x=E.x-P[0]*e, y=PIED_E+P[1]*e;     /* -P[0] : il te fait face */
  if(o.osc)x+=Math.sin(tick*.11+o.ph)*o.osc;        /* 鬼灯 · le defaut se balance */
  if(o.ent){                                        /* 軍配 · le coup vient du bord */
    /* il entre pendant SON approche, pas pendant un temps de tambour :
       un rond ecrit avec une approche courte doit surgir, pas glisser */
    const av=Math.max(0,o.s-E.ry.t);
    const u=Math.min(1,av/Math.max(.12,o.appr||.9));
    x+=(W+70-x)*u; y-=38*u}
  return[x,y]
}
function ryCible(){
  if(!E||!E.ry)return null;
  const R=E.ry;
  for(const o of R.n)if(!o.fait&&R.t<=o.s+ryFen(o))return o;
  return null
}
function majRythme(){
  const R=E.ry;if(!R)return;
  R.t+=dtj();
  R.n.forEach(o=>{
    if(o.pop>0)o.pop--;
    if(!o.fait&&R.t>o.s+ryFen(o)){
      o.fait=1;o.bon=0;R.rate++;o.pop=10;ryFaute(0)}})
}
/* Une faute casse la serie. C'est tout ce qu'elle fait — le prix reel se
   paie au bout de la levee, la ou il se payait deja. */
function ryFaute(pique){
  /* La serie ne vit plus dans la mesure : avec un ou deux temps par levee
     elle n'y aurait rien voulu dire. Elle vit sur le gardien, d'un bout a
     l'autre du combat, et c'est elle qui donne envie de ne pas se rater. */
  E.elan=0;
  bruit("rate");secousse(pique?7:3);
  poseF=pique?["touche","touche","touche","garde"]:["touche","garde"]
}
function ryReussite(o,parf){
  const R=E.ry;
  o.fait=1;o.bon=1;o.parf=parf?1:0;o.pop=14;R.touche++;
  if(parf)R.parf++;
  E.elan=(E.elan||0)+1;
  const[px,py]=ryPos(o);
  if(o.v==="garde"){
    poseF=["parade","parade","garde"];
    secousse(4);bruit("parade");
    for(let k=0;k<12&&eclabs.length<80;k++)
      eclabs.push({x:px+jx(10),y:py+jx(10),vx:jx(3.4),vy:-1+jx(2.4),
                   r:.8+Math.random()*1.9,t:.9,col:OR})
  }else{
    /* un defaut touche entame vraiment sa garde : sans degats immediats,
       viser ne rapporterait rien avant la fin de la levee */
    poseF=["arme","frappe","frappe","suivi","garde"];
    secousse(5);E.rec=-10;E.hitT=4;
    QTE_COUP=1;frapper(false,degClic()*(parf?1.9:1.1)*(o.gros?2.0:1)
      *(1+Math.min(1.4,(E.elan||0)*.11)));QTE_COUP=0;
    for(let k=0;k<18&&eclabs.length<80;k++)
      eclabs.push({x:px+jx(8),y:py+jx(8),vx:-1.4+jx(3.8),vy:-1.5+jx(2.8),
                   r:.9+Math.random()*2.3,t:1,col:OR})}
  /* le shime monte avec la serie : on entend la chaine se tendre */
  shime(MUS.ac?MUS.ac.currentTime:0,.10+Math.min(.10,E.elan*.022))
}
/* L'entree unique des deux mains. src vaut "garde" (espace) ou "pointe"
   (clic sur le defaut). */
/* 照準 · CE QUE LA SOURIS VISE.
   ryCible() rend le PREMIER cercle dans le temps. Ca suffit a la barre,
   qui ne vise rien. Pour la souris c'etait le bug : dans une grappe, cinq
   cercles sont ouverts en meme temps a cinq endroits differents, et le
   test de distance se faisait contre le premier seulement — donc les
   quatre autres etaient litteralement impossibles a valider, ou qu'on
   clique. On cherche maintenant sous le curseur, et parmi ceux qui s'y
   trouvent, le plus proche de son temps. */
function ryViser(x,y){
  if(!E||!E.ry)return null;
  const R=E.ry, z=1+CIN.u*cinZoom();
  let best=null, bd=1e9;
  for(const o of R.n){
    if(o.fait||o.v!=="pointe")continue;
    const f=ryFen(o), d=Math.abs(R.t-o.s);
    if(d>f*2.0)continue;
    const p=cinEcran.apply(null,ryPos(o));
    if(Math.hypot(x-p[0],y-p[1])>(o.r||RY_R)*2.4*z)continue;
    if(d<bd){bd=d;best=o}}
  return best
}
function ryTenter(src,vise){
  if(!E||!E.zone||E.mort||E.rupt>0||!E.ry)return false;
  const o=vise||ryCible();if(!o)return false;
  const R=E.ry, f=ryFen(o), d=Math.abs(R.t-o.s);
  if(d>f*2.0)return false;                /* trop loin : on n'a rien engage */
  const veut=o.feint?"garde":o.v;         /* 影 · la breche etait une garde */
  if(src!==veut){                         /* la mauvaise main */
    o.fait=1;o.bon=0;o.pop=14;R.rate++;
    ryFaute(src==="pointe");              /* piquer dans sa garde coute plus cher */
    return true}
  if(d>f){                                /* la bonne main, le mauvais temps */
    o.fait=1;o.bon=0;o.pop=14;R.rate++;ryFaute(0);return true}
  /* 的 dans le coeur de la fenetre, 良 dans le reste. Sans ces deux degres
     un cercle pris de justesse vaut un cercle pris net, et il n'y a plus
     rien a viser une fois qu'on sait appuyer. */
  ryReussite(o, d<=f*.40);return true
}
function frapperRythme(){return ryTenter("garde")}
/* 空 · la parade a ete retiree. ouvrirParade() n'etait appelee de nulle
   part : E.qte restait null du debut a la fin, tenterParade() rendait
   toujours false et dessinerParade() sortait a sa premiere ligne. Tout
   ce systeme — l'anneau, le prompt, la gerbe — ne s'affichait jamais.
   Son role est repris par le verbe 弾 de la mesure. Le champ `fen` des
   paliers, qu'elle seule lisait, sert maintenant a resserrer la fenetre
   de visee : une breche se prend toujours plus juste qu'une garde. */
function tenterEsquive(){
  if(!E||!E.zone||E.mort||!E.esq||E.esq.fait||E.esq.ok)return false;
  const e=E.esq;
  if(Math.abs(e.t-e.fen)>e.fen)return false;
  e.ok=1;e.fait=1;E.elan=(E.elan||0)+1;
  SAUT.t=22;                             /* le heros bondit en arriere */
  secousse(5);
  for(let k=0;k<16&&eclabs.length<80;k++)
    eclabs.push({x:236+jx(18),y:PIED_S-40+jx(30),vx:-2+jx(3),vy:-1.4+jx(2.4),
                 r:.9+Math.random()*2,t:1,col:OR});
  shime(MUS.ac?MUS.ac.currentTime:0,.13);
  note("You pass over the wave.");
  return true
}
const SAUT={t:0};                        /* le bond du heros, en images */
/* 一閃 · l'eclair d'encre. Trois images, plein cadre, coupe franche : le
   vocabulaire des cinematiques applique au combat. */
const ECLAT={t:0};
function eclairEncre(){ECLAT.t=4}
function dessinerEclat(){
  if(ECLAT.t<=0)return;
  ECLAT.t--;
  const u=1-ECLAT.t/4;
  cx.globalAlpha=Math.max(0,.88-u*.88);
  cx.fillStyle=INV?PAPIER_N:ENCRE_J;cx.fillRect(0,0,W,H);
  cx.globalAlpha=1
}
function majGardien(){
  if(E.rupt>0)return majRupture();
  const T=gt();
  E.pt-=dtj();
  if(E.phase==="poste"){
    E.charge=0;E.ry=null;E.pare=0;
    /* 泥主 · il plonge au milieu de son repos et ressort ailleurs. Le
       tambour continue de compter pendant qu'il est dessous : c'est la
       premiere fois que le son sert a autre chose qu'a donner le rythme. */
    if(meca()==="plonge"&&!E.plonge&&E.pt<dPoste()*.55){
      E.plonge=1;E.sub=Math.round((E.tier>=2?1:2)*60/gt().bpm*60);
      E.remous=[jx(90),jx(90),jx(90)];
      note("He vanishes under the water. Listen to the drum.")}
    if(E.sub>0){
      E.sub--;
      if(E.sub===0){                       /* il ressort, ailleurs */
        const ec=120+Math.random()*85;
        E.wx=ROUTE.d+ec;E.x=212+ec;
        secousse(6);
        for(let k=0;k<18&&eclabs.length<80;k++)
          eclabs.push({x:E.x+jx(26),y:PIED_E+jx(8),vx:jx(2.6),vy:-2+jx(1.8),
                       r:1+Math.random()*2.4,t:.9,col:"#96aea6"})}
      return}
    if(E.pt<=0){E.phase="leve";E.pt=dLeve();E.plonge=0}
  }else if(E.phase==="fissure"){
    /* L'armure se fend au rythme du passage : chaque cercle pris ajoute
       une fissure. Sa garde est calee sur le seuil pendant tout ce temps —
       le passage ne se paie pas en points de vie, il se paie a la fin. */
    if(!E.ry)ouvrirRythme();
    majRythme();
    const R=E.ry;
    E.fis=R?R.touche/Math.max(1,R.n.length):0;
    planchePalier();
    if(E.pt<=0){
      const tot=R?R.n.length:0, ok=R?R.touche:0, parf=R?R.parf:0;
      E.ry=null;E.gros=0;
      /* maintenant seulement, l'armure part */
      E.rupt=G_RUPT;E.phase="rupture";secousse(17);
      if(ok>=tot&&tot){
        E.ouvert=1;eclairEncre();
        note("一閃 — you held the pass. His armor goes with his guard.")
      }else if(ok>=tot*.55){
        E.ouvert=0;
        note("The armor gives. You didn't take it all, but he steps back.")
      }else{
        E.ouvert=0;
        if(S.voie>=ETAPE_DEGATS)frapperJoueur(1.1-ok/Math.max(1,tot)*.6);
        note("It gives anyway — on you.")}}
  }else if(E.phase==="leve"){
    E.charge=1-Math.max(0,E.pt)/dLeve();   /* le croissant rouge se remplit */
    if(!E.ry)ouvrirRythme();
    majRythme();
    if(E.pt<=0){
      E.charge=0;
      const R=E.ry, tot=R?R.n.length:0, ok=R?R.touche:0;
      const etaitGros=!!(R&&R.ecrit);
      E.ry=null;E.gros=0;                /* le grand passage est consomme */
      if(ok>=tot&&tot){
        /* mesure pleine : le coup est renvoye, il part en avant, decouvert */
        /* 一閃 · la mesure tenue n'etait qu'un texte et une secousse. Elle
           vaut le plan qu'elle merite : un eclair d'encre plein cadre, une
           coupe franche, et il part en arriere. C'est le seul moment du
           combat ou l'ecran change entierement — donc c'est celui qu'on
           retient. */
        E.phase="suki";E.pt=dSuki()*1.9;E.pare=1;E.rec=-30;
        eclairEncre();secousse(13);
        poseF=["frappe","frappe","suivi","suivi","garde"];
        note(etaitGros?"一閃 — the pass is held from end to end."
                      :"一閃 — the beat is held. The iron goes back where it came from.")
      }else if(ok>0){
        /* mesure entamee : la fauche part, mais amortie */
        E.phase="nagi";E.pt=dNagi();E.pare=0;
        secousse(6);
        trainee(E.x-26,PIED_E-52*E.ech,-.55,.75,74*E.ech,E.ech);
        if(S.voie>=ETAPE_DEGATS)frapperJoueur(1-ok/tot*.7);
        note("You only took half the time. The iron gets through anyway.")
      }else{
        E.phase="nagi";E.pt=dNagi();E.pare=0;
        secousse(7);
        trainee(E.x-26,PIED_E-52*E.ech,-.55,.75,74*E.ech,E.ech);
        if(S.voie>=ETAPE_DEGATS)frapperJoueur()}}
  }else if(E.phase==="nagi"){
    if(E.pt<=0){E.phase="suki";E.pt=dSuki();E.pare=0;
      if(E.attend){E.attend=0;verifPalier();return}
      note("The iron has passed. He recovers — it's now.")}
  }else{                                  /* suki : il est decouvert */
    if(E.attend){E.attend=0;verifPalier();return}
    if(E.pt<=0){E.phase="poste";E.pt=dPoste();E.pare=0}
  }
}
/* --- le palier : sa garde est bloquee, il perd une piece de lui-meme --- */
function verifPalier(){
  if(!E||!E.zone||E.mort||E.rupt>0||E.phase==="fissure")return;
  const n=E.tier+1;
  if(n>=G_SEUIL.length)return;
  const seuil=E.pvMax*G_SEUIL[n];
  if(E.pv>seuil)return;
  /* On cale la garde tout de suite — il ne peut plus descendre — mais on
     laisse le geste en cours aller au bout : sinon l'animation d'attaque
     se superposait a la rupture et l'on ne voyait que l'armure sauter. */
  E.pv=seuil;
  if(E.phase==="leve"||E.phase==="nagi"){E.attend=n;return}
  /* on cale la garde sur le seuil : sans ca un gros coup sautait le palier
     et toute l'animation passait a la trappe */
  /* 罅 · IL SE BLOQUE.
     L'armure sautait toute seule, en deux secondes, et le grand passage
     arrivait ensuite — a la levee d'apres, sans lien avec elle. On avait
     donc deux evenements separes la ou il n'y en a qu'un.
     Desormais le seuil ouvre une phase d'attente : il se cale, son armure
     se fend au rythme du passage, et elle ne saute qu'une fois le passage
     fini. L'animation ne precede plus le QTE — elle EST sa jauge, et sa
     conclusion est la recompense. */
  E.suiv=n;E.attend=0;bruit("rupture");
  E.phase="fissure";E.ry=null;E.esq=null;E.pare=0;E.charge=0;
  E.gros=1;E.pt=dLeve();E.fis=0;
  secousse(11);
  note(n===1?"Something gave way under the iron. He braces — it's now."
            :"He has nothing left to lose. He braces — it's now.")
}
function majRupture(){
  E.rupt--;
  const p=1-E.rupt/G_RUPT;
  /* L'onde a sauter a ete retiree d'ici. Elle demandait un second geste a
     deux secondes du grand passage, et surtout elle arrivait AVANT lui :
     le joueur voyait l'armure sauter sans comprendre que le morceau
     n'avait pas encore commence. La rupture est maintenant ce qu'elle
     aurait toujours du etre — la consequence, pas l'annonce. */
  /* a mi-course, la mue : l'armure part et le type du guerrier change */
  const dep2=Math.round(G_RUPT*.46);
  if(E.rupt===dep2){
    E.tier=E.suiv;E.type=(E.GT||GARDIENS.route.types)[E.tier];
    fragArmure(E.x,PIED_E,E.ech,E.tier===1);
    secousse(14);
    note(gt().dit)}
  /* deux vagues de plus, apres coup : l'armure se detache en trois temps
     au lieu de disparaitre en une image */
  if(E.rupt===dep2-7||E.rupt===dep2-15){
    fragArmure(E.x,PIED_E,E.ech,0);secousse(6)}
  if(p>.12&&p<.46&&tick%3===0)           /* il tremble avant de rompre */
    for(let k=0;k<2&&eclabs.length<80;k++)
      eclabs.push({x:E.x+jx(26),y:PIED_E-50+jx(50),vx:jx(1.4),vy:-1+jx(1),
                   r:1+Math.random()*2.4,t:.9,col:ENCRE_J});
  if(E.rupt<=0){
    /* Passage tenu : il ressort decouvert, et longtemps. C'est la seule
       recompense qui ait du sens ici — on ne lui a pas pris de garde
       pendant le passage, on lui prend le temps qui suit. */
    if(E.ouvert){E.ouvert=0;E.phase="suki";E.pt=dSuki()*2.4;E.pare=1;E.rec=-26}
    else{E.phase="poste";E.pt=dPoste()}
    E.rec=E.rec||0;E.esq=null;MUS.bpm=gt().bpm}
}
/* 罅 · LES FISSURES.
   Elles sont la jauge du passage : autant de fentes ouvertes que de
   cercles pris. Une barre de progression aurait dit la meme chose — mais
   sur lui, donc on regarde le gardien au lieu de regarder un chiffre, et
   la fin du passage est litteralement l'armure qui n'en peut plus.
   Chaque fente est un trait d'encre double d'un fil rouge : une fissure
   peinte a l'encre seule, sur un corps d'encre, n'existe pas. */
function dessinerFissures(){
  if(!E||!E.zone||E.mort||E.phase!=="fissure"||!E.ry)return;
  const R=E.ry, e=gEch(), pris=R.touche, n=Math.max(1,R.n.length);
  const u=pris/n;
  /* la lueur qui monte dessous : elle dit combien il en reste a tenir */
  cx.globalAlpha=.07+u*.30;
  tache(E.x-6*e,PIED_E-58*e,(20+u*42)*e,4,ROUGE);
  cx.globalAlpha=1;
  cx.lineCap="round";
  for(let k=0;k<pris&&k<44;k++){
    const bx=E.x-(trH(k,11)*26-5)*e;
    const by=PIED_E-(26+trH(k,12)*60)*e;
    const L=(6+trH(k,14)*12)*e;
    let x=bx,y=by,a=trH(k,13)*6.283;
    const P=[[x,y]];
    for(let s=0;s<3;s++){
      a+=(trH(k*7+s,15)-.5)*1.6;
      x+=Math.cos(a)*L*.42;y+=Math.sin(a)*L*.42;P.push([x,y])}
    cx.globalAlpha=.88;ligne(P,2.3,.7,ENCRE);
    cx.globalAlpha=.80;ligne(P,1.0,.7,ROUGE);
    cx.globalAlpha=1}
  cx.lineCap="butt";
  /* la poussiere qui tombe des fentes */
  for(let k=0;k<Math.min(pris,9);k++){
    const v=((tick*1.4+k*23)%44)/44;
    cx.globalAlpha=.45*(1-v);
    tache(E.x-(trH(k,16)*24-4)*e, PIED_E-(62-v*54)*e, 1.2*e,.8,ENCRE);
    cx.globalAlpha=1}
  /* il tremble de plus en plus a mesure qu'elle lache */
  if(u>.3&&tick%4===0)secousse(1+u*2);
}
/* --- 破 · la rupture, a l'ecran --- */
/* Trois temps : il se cabre, l'encre eclate, il se releve dans son nouvel
   etat. Le fond blanchit une image sur deux au moment de la mue — c'est
   ce blanc qui fait lire le choc, plus que la secousse. */
function dessinerRupture(){
  const p=1-E.rupt/G_RUPT;
  /* le halo qui monte pendant qu'il se cabre */
  if(p<.46){
    const u=p/.46;
    cx.globalAlpha=.10+u*.26;
    tache(E.x,PIED_E-58*E.ech,(30+u*54)*E.ech,4,ROUGE);
    cx.globalAlpha=1;
    /* les traits d'encre qui remontent du sol */
    for(let k=0;k<7;k++){
      const a=(k/7)*Math.PI*2+tick*.04;
      const r=(34+u*46)*E.ech;
      cx.globalAlpha=.14+u*.34;
      ligne([[E.x+Math.cos(a)*r*.5,PIED_E-30+Math.sin(a)*r*.22],
             [E.x+Math.cos(a)*r,PIED_E-30+Math.sin(a)*r*.42]],1.6*E.ech,.8,ENCRE_J)}
    cx.globalAlpha=1}
  /* la mue : quatre images de blanc plein, puis l'onde de choc */
  const dep=Math.round(G_RUPT*.46);
  if(E.rupt<=dep&&E.rupt>dep-4){
    cx.globalAlpha=(E.rupt-(dep-4))/4*(E.esq&&!E.esq.fait?.42:.80);
    cx.fillStyle=PAPIER;cx.fillRect(0,0,W,H);cx.globalAlpha=1}
  if(p>.46){
    const u=(p-.46)/.54;
    cx.globalAlpha=Math.max(0,.40-u*.40);
    cx.strokeStyle=ENCRE_J;cx.lineWidth=(1-u)*7+1;
    cx.beginPath();cx.ellipse(E.x,PIED_E-52*E.ech,u*260,u*116,0,0,6.283);
    cx.stroke();cx.globalAlpha=1}
  /* le kanji du nouvel etat, qui grandit et s'efface */
  if(p>.46){
    const u=(p-.46)/.54;
    cx.globalAlpha=Math.max(0,.72-u*.72);
    cx.textAlign="center";cx.fillStyle=ROUGE;
    cx.font='600 '+Math.round(52+u*44)+'px "Shippori Mincho",serif';
    cx.fillText(gt().kan,E.x,PIED_E-108*E.ech-u*26);
    cx.textAlign="left";cx.globalAlpha=1}
  /* et lui, cabre, qui vibre de plus en plus fort jusqu'a la mue */
  const tr=p<.46?(p/.46)*3.4:0;
  cx.save();cx.translate(jx(tr),jx(tr*.6));
  guerrier(E.x,PIED_E,E.type||"sekimori","rupture",tick,-1,E.ech,.5);
  cx.restore()
}
/* --- 薙 · la trace du fer --- */
/* Un croissant d'encre dont la pointe suit exactement l'avancee du geste :
   c'est lui qui donne le mouvement, la silhouette seule ne suffisait pas
   a faire lire un coup. */
/* --- 泥 · pendant qu'il est dessous --- */
/* Trois remous a la surface. Deux sont faux : c'est la seule information
   trompeuse du jeu, et elle est honnete puisqu'on peut l'ignorer. */
function dessinerRemous(){
  if(!E||!E.zone||!E.sub||!E.remous)return;
  E.remous.forEach((dx,k)=>{
    const x=E.x+dx, p=(tick*.06+k*1.3)%1;
    cx.globalAlpha=.34*(1-p);
    cx.strokeStyle="#96aea6";cx.lineWidth=2;
    cx.beginPath();cx.ellipse(x,PIED_E+2,10+p*30,4+p*11,0,0,6.283);cx.stroke();
    cx.globalAlpha=1});
  cx.globalAlpha=.5;
  cx.textAlign="center";cx.fillStyle=ENCRE_J;
  cx.font='600 12px "Shippori Mincho",serif';
  cx.fillText("泥",E.x,PIED_E-40);
  cx.textAlign="left";cx.globalAlpha=1
}
/* --- 白 · le voile du col --- */
/* Au dernier palier, pendant la mesure, l'ecran s'efface. Il ne reste que
   les cercles et le tambour : si le joueur a appris a ecouter, il peut
   jouer les yeux fermes. C'est la seule fois ou le jeu retire son propre
   dessin — dans un jeu dont toute l'identite est graphique, ca veut dire
   quelque chose. */
function voileBlanc(){
  if(!E||!E.zone||meca()!=="blanc"||!E.ry)return;
  const R=E.ry, spb=60/gt().bpm;
  /* il monte sur un temps, redescend sur le dernier */
  const a=Math.min(1,R.t/spb)*Math.min(1,Math.max(0,(R.n[R.n.length-1].s+spb-R.t)/spb));
  cx.globalAlpha=a*.90;
  cx.fillStyle="#eef2f5";cx.fillRect(0,0,W,H);
  cx.globalAlpha=1;
  /* on laisse le heros : sans lui le joueur ne sait plus ou il se tient,
     et le blanc devient une panne plutot qu'un effet */
  cx.globalAlpha=Math.max(0,1-a*.45);
  guerrier(212,PIED_S,"samourai","garde",tick,1,1,.3);
  cx.globalAlpha=1
}
/* --- 拍 · la mesure a l'ecran --- */
/* Chaque note est un cercle fixe et un anneau qui se resserre sur lui.
   Rouge tant que c'est trop tot, or dans la fenetre : la couleur seule
   dit quand frapper, sans un chiffre ni une jauge. */
function dessinerRythme(){
  if(!E||!E.zone||E.mort||E.rupt>0||!E.ry)return;
  const R=E.ry, cible=ryCible();
  /* 流 · le fil du trajet : de la cible au suivant. C'est lui qui dit ou
     va la main avant qu'on y soit — sans lui on decouvre chaque cercle au
     moment de le prendre, et un flux devient une suite de sursauts. */
  if(cible){
    const i0=R.n.indexOf(cible);
    for(let k=i0;k<Math.min(R.n.length-1,i0+2);k++){
      const a=ryPos(R.n[k]), b=ryPos(R.n[k+1]);
      cx.globalAlpha=Math.max(0,.17-(k-i0)*.06);
      ligne([a,b],1.6,.4,ENCRE_J)}
    cx.globalAlpha=1}
  R.n.forEach(o=>{
    /* Chaque cercle porte son propre temps d'approche, son rayon, sa
       couleur et son opacite : c'est le banc de montage qui les a fixes,
       et les ecraser sous une valeur unique aplatissait tout ce qu'il
       avait ecrit. Un rond qui arrive lentement et un rond qui surgit ne
       se jouent pas pareil. */
    const[px,py]=ryPos(o);
    const f=ryFen(o);
    const PRE=Math.max(.12,o.appr||.9);
    const RA=o.r||RY_R;
    const COL=o.col||(o.v==="pointe"?OR:ROUGE);
    const OP=(o.op===undefined?.88:o.op);
    if(o.fait){
      /* 的 · l'eclat. Il part du cercle, il grossit, il emporte le
         jugement avec lui : tout le retour tient sur la meme image. */
      if(o.pop>0){
        const u=1-o.pop/14;
        cx.globalAlpha=Math.max(0,(o.bon?.95:.50)*(1-u));
        cx.strokeStyle=o.bon?COL:lav(.6);cx.lineWidth=(1-u)*5+.8;
        cx.beginPath();cx.arc(px,py,RA*.7+u*40,0,6.283);cx.stroke();
        cx.globalAlpha=Math.max(0,(o.bon?.92:.55)*(1-u*u));
        cx.textAlign="center";cx.fillStyle=o.bon?COL:lav(.5);
        cx.font='600 '+(o.parf?16:13)+'px "Shippori Mincho",serif';
        cx.fillText(o.parf?"的":(o.bon?"良":"×"),px,py-18-u*22);
        cx.textAlign="left";cx.globalAlpha=1}
      return}
    const d=R.t-o.s, av=Math.max(0,-d);
    if(av>PRE||d>f+.02)return;            /* pas encore ne, ou deja passe */
    const u=av/PRE;                       /* 1 tout juste ne, 0 sur le temps */
    const dans=Math.abs(d)<=f;
    const par=Math.abs(d)<=f*.40;
    const ouvert=Math.abs(d)<=f*2.0;      /* n'importe lequel est validable */
    const pointe=(o.v==="pointe");
    const rr=RA+u*58;                     /* l'anneau tombe pile sur le cercle */
    /* Les cercles qui ne sont pas « la cible » etaient estompes a 52 % —
       un reste du temps ou l'on n'en visait qu'un. Maintenant que tous
       ceux dont la fenetre est ouverte se valent, les estomper mentait. */
    const ap=Math.min(1,(1-u)/.26)*(ouvert?1:.62)*OP;
    cx.globalAlpha=ap*.80;
    cx.strokeStyle=COL;cx.lineWidth=2.0;
    if(o.feint)cx.setLineDash([5,5]);     /* 影 · le trait coupe est le seul aveu */
    cx.beginPath();cx.arc(px,py,pointe?RA*.78:RA,0,6.283);cx.stroke();
    cx.setLineDash([]);
    /* l'anneau d'approche */
    cx.globalAlpha=ap;cx.lineWidth=2.6;
    cx.beginPath();cx.arc(px,py,rr,0,6.283);cx.stroke();
    /* le numero : l'ordre ne doit jamais se deviner */
    cx.globalAlpha=ap*.88;
    cx.textAlign="center";cx.fillStyle=COL;
    cx.font='600 13px system-ui,sans-serif';
    cx.fillText(pointe?String(o.no):"弾",px,py+5);
    cx.textAlign="left";
    /* le coeur de la fenetre s'allume : c'est le 的 qu'on vise */
    if(dans){cx.globalAlpha=(par?.55:.26)*OP;
      tache(px,py,RA*(par?.52:.34),1.4,COL)}
    cx.globalAlpha=1});
  /* 連 · la serie, gros, et elle sursaute a chaque prise */
  const el=E.elan||0;
  if(el>0){
    const bx=E.x-24, by=PIED_E-158*E.ech;
    const pop=R.n.some(o=>o.fait&&o.pop>9)?1.28:1;
    cx.save();cx.translate(bx,by);cx.scale(pop,pop);
    cx.globalAlpha=.42+Math.min(.50,el*.05);
    cx.textAlign="center";cx.fillStyle=OR;
    cx.font='600 22px "Shippori Mincho",serif';cx.fillText("×"+el,0,0);
    cx.globalAlpha=.34;
    cx.font='600 10px system-ui,sans-serif';cx.fillText("連",0,12);
    cx.textAlign="left";cx.globalAlpha=1;cx.restore()}
}
/* --- l'onde de la rupture, et la fenetre pour la sauter --- */
function dessinerEsquive(){
  if(!E||!E.zone||!E.esq||E.rupt<=0)return;
  const e=E.esq;
  if(e.fait&&!e.ok)return;
  const u=Math.min(1,e.t/(e.fen*2));
  /* l'onde court du gardien vers le heros, au ras du sol, et grossit */
  const x=E.x+(226-E.x)*u, gr=1+u*1.5;
  cx.globalAlpha=e.ok?.18:.60;
  cx.strokeStyle=e.ok?OR:ROUGE;cx.lineWidth=3.4;
  cx.beginPath();cx.ellipse(x,PIED_E+2,26*gr,11*gr,0,0,6.283);cx.stroke();
  cx.globalAlpha=e.ok?.09:.30;
  cx.beginPath();cx.ellipse(x,PIED_E+2,44*gr,17*gr,0,0,6.283);cx.stroke();
  /* la poussiere qu'elle souleve devant elle */
  if(!e.ok){cx.globalAlpha=.20;
    for(let k=0;k<5;k++)
      ligne([[x+18+k*7,PIED_E+2],[x+22+k*7,PIED_E-8-((k*5)%11)]],1.2,.5,ENCRE_J);
    cx.globalAlpha=1}
  cx.globalAlpha=1;
  if(e.ok)return;
  /* L'anneau se resserre sur le heros — meme langage que les cercles de la
     mesure, donc rien de neuf a apprendre : quand il touche le cercle
     interieur, on saute. */
  const hx=232, hy=PIED_S-70;
  const R0=22, rr=R0+Math.max(0,e.fen-e.t)*7;
  const dans=Math.abs(e.t-e.fen)<=e.fen*.62;
  cx.globalAlpha=.60;
  cx.strokeStyle=dans?OR:ROUGE;cx.lineWidth=2.2;
  cx.beginPath();cx.arc(hx,hy,R0,0,6.283);cx.stroke();
  if(rr<200){cx.globalAlpha=.85;cx.lineWidth=3;
    cx.beginPath();cx.arc(hx,hy,rr,0,6.283);cx.stroke()}
  cx.globalAlpha=1;
  if(dans){cx.globalAlpha=.22+.22*Math.sin(tick*.5);
    tache(hx,hy,R0*.85,1.4,OR);cx.globalAlpha=1}
  /* le mot, gros, au-dessus de lui */
  cx.globalAlpha=.72+.28*Math.sin(tick*.42);
  cx.textAlign="center";cx.fillStyle=dans?OR:ROUGE;
  cx.font='600 17px "Shippori Mincho",serif';
  cx.fillText("跳",hx,hy-R0-20);
  cx.font='600 10px system-ui,sans-serif';
  cx.fillText("SPACE",hx,hy-R0-6);
  cx.textAlign="left";cx.globalAlpha=1
}
/* --- sa chute : il plie le genou, puis bascule et part en encre --- */
function gardienChute(){
  const p=1-Math.max(0,E.mort)/G_CHUTE;        /* 0 au coup fatal, 1 a la fin */
  const bas=Math.max(0,(p-.42)/.58);           /* il ne bascule qu'apres */
  cx.save();
  cx.translate(E.x,PIED_E);cx.rotate(bas*bas*.62);cx.translate(-E.x,-PIED_E);
  cx.globalAlpha=Math.max(0,1-bas*.9);
  dessinerEtre(E.x,PIED_E+bas*7,E.type||"sekimori",p<.30?"suki":"genoux",tick,-1,E.ech,.35);
  cx.restore();cx.globalAlpha=1;
  if(tick%2===0&&bas>0&&bas<.9&&eclabs.length<80)
    for(let k=0;k<3;k++)
      eclabs.push({x:E.x+jx(30),y:PIED_E-40+jx(46),vx:jx(1.1),vy:-.9+jx(.7),
                   r:1+Math.random()*3.2,t:1,col:ENCRE_J})
}
const BUTIN=[];
function sabreOr(x,y,e,incl,ph){        /* un sabre de mort, planté, mais celui-ci vaut cher */
  cx.globalAlpha=.16+.10*Math.sin(ph*.15);
  for(let k=3;k>=1;k--)tache(x-3,y-24*e,9+k*6,1.7,OR);
  cx.globalAlpha=1;
  const sv=ENCRE;ENCRE=OR;
  sabrePlante(x,y,e,incl);
  ENCRE=sv;
  cx.globalAlpha=.5+.3*Math.sin(ph*.19);
  tache(x+jx(9),y-34*e+jx(11),1.1,.8,OR);
  cx.globalAlpha=1
}
function majButin(){
  for(let i=BUTIN.length-1;i>=0;i--){
    const b=BUTIN[i];
    b.wx-=0;                            /* il reste ou il est tombe */
    const ex=212+(b.wx-ROUTE.d);
    if(ex<200&&!b.pris){                /* le heros le ramasse en passant */
      b.pris=1;S.armes++;S.armesVal+=b.val;
      note("You pick up a gilded blade.");
      degats.push({x:236,y:PIED_S-118,v:b.val,t:1,or2:1});maj()}
    if(ex<-60)BUTIN.splice(i,1)}
}
function dessinerButin(){
  BUTIN.forEach(b=>{
    if(b.pris)return;
    const ex=212+(b.wx-ROUTE.d);
    if(ex<-40||ex>W+40)return;
    sabreOr(ex,PIED_S+3,.92,b.incl,tick+b.ph)})
}
function tuer(){
  E.mort=1;
  /* Tuer ne rend plus toute la garde — sinon nul ne meurt jamais. On
     souffle un peu, et c'est l'etape franchie qui soulage vraiment. */
  S.vie=Math.min(gardeMax(),S.vie+gardeMax()*EQ.rendMort*(E.compte||1));
  const gain=Math.ceil(E.pvMax*.52*(E.boss?3:1)*cumul("mo")*(1+aRang("pillard")*.2));
  S.mon+=gain;S.tues++;S.run.or=(S.run.or||0)+gain;
  if(++S.tuesTotal%100===0&&window.scoreClassement)scoreClassement(S.tuesTotal);
  if(S.voie>S.record)S.record=S.voie;      /* le record commande les points permanents */
  for(let i=0;i<(E.boss?18:11)&&eclabs.length<80;i++)
    eclabs.push({x:E.x-6,y:PIED_E-62+jx(30),vx:jx(4.6),vy:-1.8+jx(2.8),
                 r:1.4+Math.random()*3.6,t:1});
  degats.push({x:E.x,y:PIED_E-116,v:gain,t:1,or:1});
  secousse(E.boss?9:4);
  /* sur le champ de bataille, on trouve parfois une lame de prix */
  if(monde().id==="guerre"&&Math.random()<((E.boss?.55:.11)+aRang("glaneur")*.06)&&BUTIN.length<8)
    BUTIN.push({wx:E.wx-24,val:Math.ceil(E.pvMax*(E.boss?9:3.2)*cumul("mo")),
               ph:(tick*7)%60,incl:.22-Math.random()*.5,pris:0});
  ebrecher();bruit("mort");
  /* le bestiaire compte des hommes, pas des rencontres */
  noterBete(E.solo||E.nom,E.type,E.boss);
  if(E.front)E.front.forEach(m=>noterBete(m.nom,m.type,0));
  if(E.zone){
    /* Il ne s'ecroule pas d'un coup : il plie le genou, et ce qu'il gardait
       depuis des annees lui part de la poitrine. */
    E.mort=G_CHUTE;secousse(13);musArreter();
    note("The guardian bends his knee. No one will come to lift him.");
    if(!S.gardiens)S.gardiens={};
    S.gardiens[E.reg||"route"]=1;        /* il ne se relevera pas non plus */
    svMarque();
    /* seul celui de la route porte le materiel du champ */
    if((GARDIENS[E.reg]||{}).dons)lacherDons(E.wx-16,PIED_E-96);
    S.etpI=(S.etpI||0)+1;
    if(S.etpI>=S.etpN){S.vie=Math.min(gardeMax(),S.vie+gardeMax()*EQ.rendEtape);
      ouvrirEtape(S.voie+1)}
    maj();return}
  S.etpI=(S.etpI||0)+(E.compte||1);
  if(S.etpI>=S.etpN){
    S.vie=Math.min(gardeMax(),S.vie+gardeMax()*EQ.rendEtape);
    ouvrirEtape(S.voie+1);
    note(I18N.T(S.etpN>1?"The Way opens — stage {0} · {1} men ahead of you"
                        :"The Way opens — stage {0} · {1} man ahead of you",S.voie,S.etpN))}
  else if(E.boss)note("The oni falls.");
  E.mort=7;maj()
}
function echouer(){
  note("The oni pushes you back. You fall back one stage.");
  ROUTE.arret=false;
  ouvrirEtape(Math.max(1,S.voie-1));
  E=null;maj()
}
