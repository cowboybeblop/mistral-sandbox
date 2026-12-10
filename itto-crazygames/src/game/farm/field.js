/* =========================================================
   田 · LE CHAMP
   Porte de la maquette, prefixe CH_ pour ne heurter aucun nom
   du jeu. Le plan est une feuille qu'on deroule ; son axe
   vertical est une profondeur, pas une hauteur.
   ========================================================= */
let RETOUR_CH="village";
/* Le heros fait 95 px pour 1,70 m : le champ se dessine en centimetres
   reels, pas en pixels au juger. */
const CH_PXM=42;
const CH_cm=(v,ech)=>v/100*CH_PXM*(ech===undefined?1:ech);

function CH_plant(x,y,h,col,v){
  if(h<1.5)return;
  const p=v*h*.15;
  cx.beginPath();
  cx.moveTo(x,y);            cx.lineTo(x+p*.9,y-h);
  cx.moveTo(x-1.1,y);        cx.lineTo(x-1.1+p*1.15,y-h*.85);
  cx.moveTo(x+1.1,y);        cx.lineTo(x+1.1+p*.7,y-h*.9);
  cx.strokeStyle=col;cx.lineWidth=.8;cx.lineCap="round";cx.stroke()
}
/* 畦 · le CH_rebord d'une riziere. Ce n'est CH_pas une ligne : c'est une petite
   crete de CH_terre, large de quelques centimetres, coiffee d'herbe rase et
   drue. On la voit de dessus quand elle est loin, de profil quand elle est
   proche. Les brins sont traces en trois passes — une par vert — et chaque
   passe est un seul chemin : mille brins coutent trois appels. */
/* Le CH_rebord d'une riziere n'est CH_pas un trait : c'est une petite levee de
   CH_terre battue, large de quelques centimetres, sur laquelle l'herbe tient.
   On en voit le dessus, sa tranche du cote de l'eau, et l'ombre qu'elle
   porte dedans. */
function CH_rebord(xa,ya,xb,yb,ech,al,ph,versEau){
  const ep=Math.max(1.6,CH_cm(30,ech));     /* trente centimetres de large : on
                                            y marche, c'est un sentier */
  const ht=Math.max(1.1,CH_cm(15,ech));     /* et quinze de haut */
  const d=Math.hypot(xb-xa,yb-ya)||1;
  const nx=-(yb-ya)/d*ep, ny=(xb-xa)/d*ep;
  const s=versEau?1:-1;
  cx.globalAlpha=al;
  /* le dessus, en CH_terre claire */
  forme([[xa,ya-ht],[xb,yb-ht],[xb+nx*s,yb+ny*s-ht],[xa+nx*s,ya+ny*s-ht]],.35,RIZ_CH);
  /* la tranche, cote eau : c'est elle qui donne l'epaisseur */
  cx.globalAlpha=al*.72;
  forme([[xa+nx*s,ya+ny*s-ht],[xb+nx*s,yb+ny*s-ht],
         [xb+nx*s,yb+ny*s],[xa+nx*s,ya+ny*s]],.3,RIZ_CH_O);
  /* et l'ombre qu'elle jette dans l'eau */
  cx.globalAlpha=al*.24;
  forme([[xa+nx*s,ya+ny*s],[xb+nx*s,yb+ny*s],
         [xb+nx*s*1.9,yb+ny*s*1.9],[xa+nx*s*1.9,ya+ny*s*1.9]],.3,ENCRE);
  cx.globalAlpha=1;
  /* l'herbe qui tient dessus, plus drue que sur le sol nu */
  const CH_pas=Math.max(1.9,4.8-ech*1.5);
  const ux=(xb-xa)/d, uy=(yb-ya)/d;
  cx.globalAlpha=al*.92;
  for(let t=0;t<d;t+=CH_pas){
    const q=(t*7+xa)|0;
    const px=xa+ux*t+nx*s*(.15+((q*5)%6)/9), py=ya+uy*t+ny*s*(.15+((q*5)%6)/9)-ht;
    const hh=Math.max(1.3,CH_cm(20+((q*11)%18),ech));
    ligne([[px,py],[px+Math.sin(tick*.05+t*.12)*hh*.3,py-hh]],.7,.18,
          (q%3)?RIZ_V3:RIZ_V4);
    if(ep>3.4&&q%2){                     /* assez large pour deux rangs */
      const px2=px+nx*s*.55, py2=py+ny*s*.55;
      ligne([[px2,py2],[px2+Math.sin(tick*.05+t*.1)*hh*.24,py2-hh*.72]],.65,.18,
            (q%3)?RIZ_V4:RIZ_V3)}}
  cx.globalAlpha=1
}
function CH_herbeFine(xa,ya,xb,yb,h,al,ph){
  if(h<1)return;
  const d=Math.hypot(xb-xa,yb-ya)||1;
  const ux=(xb-xa)/d, uy=(yb-ya)/d;
  /* la crete de CH_terre, sous l'herbe */
  cx.globalAlpha=al*.62;
  forme([[xa,ya-h*.26],[xb,yb-h*.26],[xb,yb+h*.20],[xa,ya+h*.20]],.35,RIZ_CH);
  cx.globalAlpha=al*.30;
  forme([[xa,ya+h*.02],[xb,yb+h*.02],[xb,yb+h*.20],[xa,ya+h*.20]],.3,RIZ_CH_O);
  cx.globalAlpha=1;
  /* l'herbe : serree, sinon on lit des touffes et non un CH_rebord */
  const CH_pas=Math.max(1.1,2.4-h*.10);
  /* rase : quelques centimetres a l'echelle du marcheur, CH_pas une prairie */
  const passes=[[RIZ_V4,.50,.80],[RIZ_V3,.66,.95],[RIZ_V1,.56,.62]];
  passes.forEach((P,pi)=>{
    cx.beginPath();
    for(let t=pi*CH_pas/3;t<d;t+=CH_pas){
      const x=xa+ux*t, y=ya+uy*t, q=(t*13+pi*7)|0;
      const hh=h*P[1]*(.60+((q*11)%9)/13);
      const v=Math.sin(tick*.05+ph+t*.14)*hh*.20;
      cx.moveTo(x,y+h*.14);cx.lineTo(x+v,y-hh)}
    cx.globalAlpha=al*P[2];
    cx.strokeStyle=P[0];cx.lineWidth=.72;cx.lineCap="round";cx.stroke();
    cx.globalAlpha=1})
}

/* =========================================================
   LA PARCELLE
   Un quadrillage. Sur le plan c'est une carte ; sur le terrain,
   la colonne est l'abscisse et LA RANGEE EST LA PROFONDEUR.
   C'est tout le pont entre les deux lectures.
   ========================================================= */
const CH_COL=16, CH_RANG=5;
const CH_VIDE=0, CH_CREUSE=1, CH_TUYAU=2, CH_SEME=3, CH_VANNE=4;
const CH_terre=[];
for(let r=0;r<CH_RANG;r++){CH_terre.push([]);for(let c=0;c<CH_COL;c++)CH_terre[r].push(CH_VIDE)}

/* L'eau ne se CH_conduit plus case par case : on ouvre UNE vanne sur la
   riviere, et elle se repand d'elle-meme dans tout ce qui est creuse et
   qui se touche. Deux rizieres cote a cote partagent leur eau — c'est ce
   que fait une vraie riziere, ou l'on perce simplement la levee.
   Le tuyau ne sert plus qu'a franchir ce qui n'est CH_pas creuse : porter
   l'eau par-dessus un chemin, atteindre une parcelle isolee. */
const CH_alim=[];
const CH_conduit=e=>e===CH_CREUSE||e===CH_SEME||e===CH_TUYAU||e===CH_VANNE;
function CH_calculerEau(){
  for(let r=0;r<CH_RANG;r++){CH_alim[r]=[];for(let c=0;c<CH_COL;c++)CH_alim[r][c]=false}
  const pile=[];
  /* la vanne doit toucher la riviere, donc etre au fond du champ */
  for(let c=0;c<CH_COL;c++)if(CH_terre[0][c]===CH_VANNE){CH_alim[0][c]=true;pile.push([0,c])}
  while(pile.length){
    const[r,c]=pile.pop();
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{
      const nr=r+dr,nc=c+dc;
      if(nr<0||nr>=CH_RANG||nc<0||nc>=CH_COL)return;
      if(CH_alim[nr][nc]||!CH_conduit(CH_terre[nr][nc]))return;
      CH_alim[nr][nc]=true;pile.push([nr,nc])})}
}
/* une parcelle est en eau si l'eau lui est arrivee, tout simplement */
function CH_irrigable(r,c){
  const e=CH_terre[r][c];
  return (e===CH_CREUSE||e===CH_SEME)&&CH_alim[r][c]
}
CH_calculerEau();

/* Le sens du canal. Une rigole ne remplit CH_pas sa case : elle la traverse.
   Il faut donc savoir si elle court vers le fond ou en travers — sinon on
   ne sait CH_pas dans quel sens l'amincir. */
/* Le tuyau se pose dans le sens ou il CH_relie deux choses. */
const CH_relie=(r,c)=>r<0||r>=CH_RANG||c<0||c>=CH_COL?false:CH_conduit(CH_terre[r][c]);
function CH_tuyauV(r,c){
  if(CH_terre[r][c]!==CH_TUYAU)return false;
  return CH_relie(r-1,c)||CH_relie(r+1,c)||r===0
}
function CH_tuyauH(r,c){
  if(CH_terre[r][c]!==CH_TUYAU)return false;
  return CH_relie(r,c-1)||CH_relie(r,c+1)
}

/* pousse : chaque case semee retient l'instant ou elle l'a ete */
const CH_seme=[];
for(let r=0;r<CH_RANG;r++){CH_seme.push([]);for(let c=0;c<CH_COL;c++)CH_seme[r].push(0)}
/* La pousse se comptait en images depuis tick, qui repart de zero a chaque
   rechargement : une fois la partie enregistree, tout le riz serait
   revenu a l'etat de semis. Elle se compte donc en secondes de jeu
   cumulees, et c'est cette horloge-la qu'on sauvegarde. */
const CH_POUSSE=43;                         /* secondes de jeu */
const CH_maturite=(r,c)=>CH_terre[r][c]!==CH_SEME?0:
  Math.min(1,(S.horloge-CH_seme[r][c])/frPousse());

/* ---------- 農 · ce que la ferme rend ---------- */
/* Un bassin mur donne des gerbes. Trois choses seulement font varier le
   rendement : l'engrais accelere la pousse, la faucille augmente ce qu'on
   ramasse, et le nombre de rangs ouverts limite la surface. On achete ces
   trois choses avec le riz lui-meme : la ferme se paie toute seule, et
   n'a pas besoin de la bourse du sabre pour demarrer. */
const FR=()=>S.ferme||(S.ferme={rangs:3,engrais:0,faucille:0});
const frRangs=()=>Math.max(1,Math.min(CH_RANG,FR().rangs|0));
const frPousse=()=>CH_POUSSE/(1+FR().engrais*.28);
const frGerbes=()=>1+FR().faucille;
const frOuvert=r=>r<frRangs();
const FR_AMEL=[
 {id:"rangs",   kan:"畝",nom:"Open a row",  base:8, g:2.4,max:CH_RANG,
  eff:n=>I18N.T("{0} [0:row|rows] of {1}",n,CH_RANG)},
 {id:"engrais", kan:"肥",nom:"Manure",          base:6, g:1.9,max:6,
  eff:n=>I18N.T("grows ×{0}",(1+n*.28).toFixed(2))},
 {id:"faucille",kan:"鎌",nom:"Better sickle",base:10,g:2.1,max:5,
  eff:n=>I18N.T("{0} [0:sheaf|sheaves] per basin",1+n)}
];
const frNiv=a=>a.id==="rangs"?FR().rangs:(FR()[a.id]|0);
const frCout=a=>Math.ceil(a.base*Math.pow(a.g,
  a.id==="rangs"?(FR().rangs-3):frNiv(a)));
function frAcheter(i){
  const a=FR_AMEL[i];if(!a)return;
  if(frNiv(a)>=a.max){note("It's already at the end.");return}
  const c=frCout(a);
  if(S.riz<c){note(I18N.T("You need {0} sheaves. You have {1}.",c,S.riz));return}
  S.riz-=c;
  if(a.id==="rangs")FR().rangs++;else FR()[a.id]=(FR()[a.id]|0)+1;
  note(a.nom+" — "+a.eff(frNiv(a))+".");
  svMarque();maj()
}
/* la maturite d'un bassin, et ce qu'il rend une fois fauche */
const CH_mur=(r,c)=>CH_maturite(r,c)>=1;
function frFaucher(col){
  let n=0, g=0;
  for(let r=0;r<frRangs();r++){
    if(!CH_mur(r,col))continue;
    n++;g+=frGerbes();
    CH_terre[r][col]=CH_CREUSE;CH_seme[r][col]=0}
  if(!n)return 0;
  S.riz+=g;S.rizTotal+=g;
  CH_calculerEau();svMarque();maj();
  note(I18N.T("You reap {0} [0:basin|basins]",n)+" — "+I18N.T("{0} [0:sheaf|sheaves]",g)+".");
  return g
}
/* le prix d'une gerbe au village : il suit l'etape, comme tout le reste */
const frPrix=()=>Math.max(4,Math.ceil(8*Math.pow(1.06,S.voie-1)));

/* =========================================================
   LE TERRAIN, VU DE COTE
   ========================================================= */
const CH_PAS=88;                            /* largeur d'une colonne, au sol */
const CH_LONG=CH_COL*CH_PAS;
let CH_camX=0, CH_pjX=150, CH_pjV=0, CH_pas=0;
const CH_FUITE=[W/2,SOL-30];

/* la rangee r occupe la bande [yh,yb] : les rangees proches sont plus hautes */
function CH_bandeY(r){
  const u0=Math.pow(r/CH_RANG,1.45), u1=Math.pow((r+1)/CH_RANG,1.45);
  return [SOL+16+u0*(H+26-SOL-16), SOL+16+u1*(H+26-SOL-16)]
}
/* une abscisse du monde, vue a la profondeur y */
function CH_proj(x,y){
  const k=(y-CH_FUITE[1])/(CH_bandeY(0)[0]-CH_FUITE[1]);
  return CH_FUITE[0]+(x-CH_camX-CH_FUITE[0])*k
}
function CH_coinsCase(r,c){
  const[yh,yb]=CH_bandeY(r);
  const xg=c*CH_PAS, xd=(c+1)*CH_PAS;
  return [CH_proj(xg,yh),CH_proj(xd,yh),CH_proj(xg,yb),CH_proj(xd,yb),yh,yb]
}

/* --- le CH_plant de riz : trois fils droits, comme dans le jeu --- */
/* Trois fils en un seul trace : a cette taille le trait ne se voit CH_pas
   individuellement, mais l'appel, lui, se paie trois fois. */
function CH_dessinerTerrain(){
  /* le ciel et les monts */
  /* le ciel : le degrade est ici legitime — dans le jeu ils ne servent
     qu'aux ciels, aux brumes et aux voiles */
  const g=cx.createLinearGradient(0,0,0,SOL+8);
  g.addColorStop(0,"rgba(190,200,196,.30)");g.addColorStop(1,"rgba(226,224,204,.08)");
  cx.fillStyle=g;cx.fillRect(0,0,W,SOL+8);
  cx.globalAlpha=.20;
  cx.beginPath();cx.moveTo(-20,SOL);
  for(let i=0;i<=16;i++)cx.lineTo(-20+i*46,148+Math.sin(i*.9-CH_camX*.0006)*20);
  cx.lineTo(W+20,SOL);cx.closePath();cx.fillStyle=ENCRE;cx.fill();cx.globalAlpha=1;

  /* la riviere, au fond : c'est d'elle que vient l'eau */
  const yr=CH_bandeY(0)[0];
  cx.globalAlpha=.78;
  forme([[-40,yr-16],[W+40,yr-16],[W+40,yr-3],[-40,yr-3]],1.1,RIZ_EAU);
  cx.globalAlpha=.34;
  forme([[-40,yr-16],[W+40,yr-16],[W+40,yr-10],[-40,yr-10]],.8,RIZ_EAU_S);
  cx.globalAlpha=.34;
  for(let k=0;k<3;k++)ligne([[-40,yr-13+k*4],[W+40,yr-13+k*4+Math.sin(tick*.05+k)]],
    1,.8,RIZ_CH_H);
  cx.globalAlpha=1;
  CH_herbeFine(-40,yr-3,W+40,yr-3,4,.5);

  /* le sol nu : un lavis leger, comme la route du jeu — le papier reste
     visible dessous, c'est lui qui porte tout */
  cx.globalAlpha=1;
  cx.fillStyle=lav(.055);cx.fillRect(-40,yr-2,W+80,H+30);
  cx.globalAlpha=.30;ligne([[-40,yr-2],[W+40,yr-2]],1.1,.7,ENCRE);cx.globalAlpha=1;

  /* les cases, du fond vers l'avant */
  for(let r=0;r<CH_RANG;r++)for(let c=0;c<CH_COL;c++){
    const[xhg,xhd,xbg,xbd,yh,yb]=CH_coinsCase(r,c);
    if(Math.max(xhd,xbd)<-40||Math.min(xhg,xbg)>W+40)continue;
    const e=CH_terre[r][c], prof=yb-yh;
    if(e===CH_VIDE){
      /* la friche : trois brins secs, a l'encre, et le papier respire */
      cx.globalAlpha=.26;
      for(let k=0;k<4;k++){const u=(k+.5)/4;
        const x=xhg+(xhd-xhg)*u+(xbg-xhg)*u*.2;
        ligne([[x,yh+prof*u],[x+2,yh+prof*u-4-prof*.06]],.9,.5,ENCRE)}
      cx.globalAlpha=1;continue}

    const irr=CH_irrigable(r,c), vif=CH_alim[r][c];
    const creusee=(rr,cc)=>rr<0||rr>=CH_RANG||cc<0||cc>=CH_COL?false:CH_terre[rr][cc]!==CH_VIDE;
    const ouvHaut=creusee(r-1,c), ouvBas=creusee(r+1,c);
    const ouvG=creusee(r,c-1), ouvD=creusee(r,c+1);

    /* La paroi ne se creuse qu'a l'entree de l'excavation. A l'interieur,
       les cases sont DEJA au fond : sans ca, chaque rangee laissait une
       bande de sol jamais peinte entre elle et la precedente. */
    const dd=5+prof*.30;
    const t=ouvHaut?0:Math.min(.46,dd/Math.max(1,prof));
    const yh2=ouvHaut?yh:yh+dd;
    const xhg2=xhg+(xbg-xhg)*t, xhd2=xhd+(xbd-xhd)*t;

    if(!ouvHaut){
      cx.globalAlpha=.34;
      forme([[xhg,yh],[xhd,yh],[xhd2,yh2],[xhg2,yh2]],.7,ENCRE);
      cx.globalAlpha=.20;
      forme([[xhg,yh],[xhd,yh],[xhd2,yh2-dd*.45],[xhg2,yh2-dd*.45]],.6,PAPIER);
      cx.globalAlpha=1}
    if(!ouvG){cx.globalAlpha=.28;
      forme([[xhg,yh],[xhg2,yh2],[xbg+dd*.4,yb],[xbg,yb]],.6,ENCRE);cx.globalAlpha=1}
    if(!ouvD){cx.globalAlpha=.20;
      forme([[xhd,yh],[xhd2,yh2],[xbd-dd*.4,yb],[xbd,yb]],.6,ENCRE);cx.globalAlpha=1}

    const XG=u=>xhg2+(xbg-xhg2)*u, XD=u=>xhd2+(xbd-xhd2)*u;
    const prof2=yb-yh2;
    const quad=[[xhg2,yh2],[xhd2,yh2],[xbd,yb],[xbg,yb]];
    const P=(u,v)=>{const g1=XG(v), d1=XD(v);return [g1+(d1-g1)*u, yh2+prof2*v]};

    if(e===CH_TUYAU){
      /* Un demi-bambou pose sur ses treteaux, au-dessus du sol. Ce n'est
         plus une case remplie : c'est un objet qu'on enjambe. */
      cx.globalAlpha=.22;forme(quad,.6,ENCRE);cx.globalAlpha=1;
      const V=CH_tuyauV(r,c), Hz=CH_tuyauH(r,c);
      const axes=[];
      if(V||(!V&&!Hz))axes.push("v");
      if(Hz)axes.push("h");
      const lev=3+prof*.10;              /* de combien il est surleve */
      axes.forEach(ax=>{
        const A=ax==="v"?[[.5,0],[.5,1]]:[[0,.5],[1,.5]];
        const a=P(A[0][0],A[0][1]), b=P(A[1][0],A[1][1]);
        const ep=2.2+prof*.055;
        const nx=-(b[1]-a[1]), ny=b[0]-a[0];
        const d=Math.hypot(nx,ny)||1;
        const ux=nx/d*ep, uy=ny/d*ep;
        /* les treteaux */
        cx.globalAlpha=.5;
        for(let k=0;k<=2;k++){const u=k/2;
          const px=a[0]+(b[0]-a[0])*u, py=a[1]+(b[1]-a[1])*u;
          ligne([[px,py],[px+1,py+lev]],1.6,.5,ENCRE)}
        cx.globalAlpha=1;
        /* le corps du bambou, et sa gouttiere */
        cx.globalAlpha=.82;
        forme([[a[0]-ux,a[1]-uy-lev],[a[0]+ux,a[1]+uy-lev],
               [b[0]+ux,b[1]+uy-lev],[b[0]-ux,b[1]-uy-lev]],.5,RIZ_CH);
        cx.globalAlpha=.45;
        forme([[a[0]+ux*.2,a[1]+uy*.2-lev],[a[0]+ux,a[1]+uy-lev],
               [b[0]+ux,b[1]+uy-lev],[b[0]+ux*.2,b[1]+uy*.2-lev]],.4,RIZ_CH_O);
        cx.globalAlpha=1;
        /* les nœuds du bambou */
        cx.globalAlpha=.4;
        for(let k=1;k<=2;k++){const u=k/3;
          const px=a[0]+(b[0]-a[0])*u, py=a[1]+(b[1]-a[1])*u;
          ligne([[px-ux,py-uy-lev],[px+ux,py+uy-lev]],1,.4,ENCRE)}
        cx.globalAlpha=1;
        /* l'eau qui court dedans */
        if(vif){
          cx.globalAlpha=.9;
          forme([[a[0]-ux*.5,a[1]-uy*.5-lev-.6],[a[0]+ux*.5,a[1]+uy*.5-lev-.6],
                 [b[0]+ux*.5,b[1]+uy*.5-lev-.6],[b[0]-ux*.5,b[1]-uy*.5-lev-.6]],
                .4,RIZ_EAU);
          cx.globalAlpha=.45;
          const f=((tick*.06)%1);
          const px=a[0]+(b[0]-a[0])*f, py=a[1]+(b[1]-a[1])*f;
          tache(px,py-lev-.6,1.3,.4,RIZ_CH_H);
          cx.globalAlpha=1}})
    }else if(e===CH_VANNE){
      /* la prise d'eau : une planche qu'on souleve dans la levee */
      cx.globalAlpha=.24;forme(quad,.6,ENCRE);cx.globalAlpha=1;
      const m=P(.5,.5), h=8+prof*.20;
      cx.globalAlpha=.85;
      forme([[m[0]-9,m[1]-h],[m[0]+9,m[1]-h],[m[0]+9,m[1]],[m[0]-9,m[1]]],.5,RIZ_CH);
      cx.globalAlpha=.5;
      forme([[m[0]-9,m[1]-h],[m[0]+9,m[1]-h],[m[0]+9,m[1]-h*.72],[m[0]-9,m[1]-h*.72]],
            .4,RIZ_CH_O);
      cx.globalAlpha=1;
      ligne([[m[0]-11,m[1]-h],[m[0]-11,m[1]+3]],1.6,.5,ENCRE);
      ligne([[m[0]+11,m[1]-h],[m[0]+11,m[1]+3]],1.6,.5,ENCRE);
      /* l'eau qui tombe de la riviere dans le champ */
      if(vif){cx.globalAlpha=.75;
        forme([[m[0]-5,m[1]-h*.6],[m[0]+5,m[1]-h*.6],[m[0]+7,m[1]+4],[m[0]-7,m[1]+4]],
              .6,RIZ_EAU);
        cx.globalAlpha=.4;
        for(let k=0;k<3;k++){const p=((tick*.09+k*.33)%1);
          tache(m[0]-3+k*3,m[1]-h*.5+p*h*.7,1.1,.4,RIZ_CH_H)}
        cx.globalAlpha=1}
    }else if(irr){
      /* en eau : le miroir de la riziere, en aplat tremble */
      cx.globalAlpha=.88;forme(quad,.6,RIZ_EAU);
      cx.globalAlpha=.34;
      forme([[xhg2,yh2],[xhd2,yh2],[XD(.30),yh2+prof2*.30],[XG(.30),yh2+prof2*.30]],
            .5,RIZ_EAU_S);
      cx.globalAlpha=1;
      cx.save();cx.beginPath();
      cx.moveTo(xhg2,yh2);cx.lineTo(xhd2,yh2);cx.lineTo(xbd,yb);cx.lineTo(xbg,yb);
      cx.closePath();cx.clip();
      cx.globalAlpha=.34;
      for(let k=1;k<=2;k++){const u=k/3.2;
        ligne([[XG(u)-4,yh2+prof2*u+Math.sin(tick*.06+k)*1],
               [XD(u)+4,yh2+prof2*u]],1,.6,RIZ_CH_H)}
      cx.globalAlpha=1;
      if(e===CH_SEME){
        /* Le champ entier peut desormais etre en eau : on ne peut plus se
           permettre la meme densite partout. Les rangs lointains en ont
           deux au lieu de trois, et rien ne se dessine hors du cadre. */
        const m=CH_maturite(r,c), nr=prof2<20?2:3;
        for(let k=0;k<nr;k++){
          const u=(k+.5)/nr, y=yh2+prof2*u;
          const pasP=3.6+u*3.8, h=(2+u*7)*(.25+m*.9);
          const g0=Math.max(XG(u)+2,-8), d0=Math.min(XD(u)-1,W+8);
          for(let x=g0+((k%2)*pasP*.5);x<d0;x+=pasP){
            const q=(x*3+k*7)|0;
            CH_plant(x,y,h*(.85+((q*5)%5)/15),
                  m>.85?OR:((q%3)?RIZ_V1:RIZ_V3),
                  Math.sin(tick*.05+k*.5)*.9)}}}
      cx.restore()
    }else{
      /* creusee mais seche : de la CH_terre, donc du lavis, et les sillons */
      cx.globalAlpha=.32;forme(quad,.6,ENCRE);cx.globalAlpha=1;
      cx.save();cx.beginPath();
      cx.moveTo(xhg2,yh2);cx.lineTo(xhd2,yh2);cx.lineTo(xbd,yb);cx.lineTo(xbg,yb);
      cx.closePath();cx.clip();
      cx.globalAlpha=.26;
      for(let k=1;k<5;k++){const u=k/5;
        ligne([[XG(u)-6,yh2+prof2*u],[XD(u)+6,yh2+prof2*u]],1.1,.7,ENCRE)}
      cx.globalAlpha=1;cx.restore();
      if(e===CH_SEME){                      /* CH_seme sans eau : il ne lève CH_pas */
        cx.globalAlpha=.34;
        for(let k=0;k<3;k++){const u=(k+.5)/3;
          for(let x=XG(u)+3;x<XD(u)-2;x+=5+u*3)
            ligne([[x,yh2+prof2*u],[x+.6,yh2+prof2*u-2.4]],.7,.2,RIZ_V4)}
        cx.globalAlpha=1}
    }

    /* le CH_rebord, sur les cotes qui donnent sur la friche */
    const ech=Math.max(.25,prof/40);     /* la perspective, ramenee a l'echelle */
    if(!ouvBas)CH_rebord(xbg,yb,xbd,yb,ech,.95,0,0);
    if(!ouvHaut)CH_rebord(xhg,yh,xhd,yh,ech*.66,.72,1,1);
    if(!ouvG)CH_rebord(xhg,yh,xbg,yb,ech*.8,.8,2,1);
    if(!ouvD)CH_rebord(xhd,yh,xbd,yb,ech*.8,.8,3,0);
  }
}

/* =========================================================
   絵図 · LE PLAN
   Une feuille qu'on deroule. Le haut est le fond du champ,
   le bas est le premier plan : le meme quadrillage se lit
   de haut comme une carte et de cote comme des bandes.
   ========================================================= */
let CH_planOuvert=0, CH_outil=CH_CREUSE, CH_peint=0, CH_dernier=null;
const CH_OUTILS=[
  {id:CH_VANNE, kan:"水口",nom:"Sluice",  aide:"at the far end, on the river"},
  {id:CH_CREUSE,kan:"鍬", nom:"Dig", aide:"water passes from one basin to the next"},
  {id:CH_TUYAU, kan:"樋", nom:"Pipe", aide:"cross what isn't dug"},
  {id:CH_SEME,  kan:"苗", nom:"Sow",   aide:"in a flooded basin"},
  {id:CH_VIDE,  kan:"消", nom:"Erase", aide:"leave fallow"}
];
const CH_PL={x:52,y:74,w:576,h:150};
const CH_cellW=()=>CH_PL.w/CH_COL, CH_cellH=()=>CH_PL.h/CH_RANG;
function CH_caseSous(mx,my){
  if(mx<CH_PL.x||mx>CH_PL.x+CH_PL.w||my<CH_PL.y||my>CH_PL.y+CH_PL.h)return null;
  return [Math.min(CH_RANG-1,Math.floor((my-CH_PL.y)/CH_cellH())),
          Math.min(CH_COL-1,Math.floor((mx-CH_PL.x)/CH_cellW()))]
}
const CH_LARGO=112;
const FR_Y=CH_PL.y+CH_PL.h+76;           /* la rangee des ameliorations */
function frAmelSous(mx,my){
  if(my<FR_Y||my>FR_Y+26)return -1;
  for(let i=0;i<FR_AMEL.length;i++){
    const bx=CH_PL.x+i*164;
    if(mx>bx&&mx<bx+156)return i}
  return -1
}
function CH_outilSous(mx,my){
  for(let i=0;i<CH_OUTILS.length;i++){
    const bx=CH_PL.x+i*CH_LARGO;
    if(mx>bx&&mx<bx+CH_LARGO-8&&my>CH_PL.y+CH_PL.h+14&&my<CH_PL.y+CH_PL.h+44)return i}
  return -1
}
function CH_poser(r,c){
  if(!frOuvert(r)){
    note("This row isn't open yet. It's earned at the stake, in sheaves.");return}
  if(CH_outil===CH_VANNE&&r!==0){
    note("The sluice is cut into the far levee, against the river.");return}
  if(CH_outil===CH_SEME){
    if(CH_terre[r][c]!==CH_CREUSE&&CH_terre[r][c]!==CH_SEME){
      note("The earth must be turned first.");return}
    if(!CH_alim[r][c]){
      note("This basin is dry. Bring it water; it will flow on to its neighbors by itself.");return}
    if(CH_terre[r][c]!==CH_SEME){CH_terre[r][c]=CH_SEME;CH_seme[r][c]=S.horloge;
      bruit("semis");svMarque()}
    return}
  if(CH_terre[r][c]===CH_outil)return;
  bruit(CH_outil===CH_VANNE?"eau":(CH_outil===CH_CREUSE?"houe":"gerbe"));
  CH_terre[r][c]=CH_outil;
  if(CH_outil!==CH_SEME)CH_seme[r][c]=0;
  CH_calculerEau();svMarque()
}
function CH_dessinerPlan(){
  if(!CH_planOuvert)return;
  /* la feuille */
  cx.fillStyle=PAPIER;cx.globalAlpha=.96;cx.fillRect(0,0,W,H);cx.globalAlpha=1;
  cx.drawImage(pap,0,0,W,H);
  cx.globalAlpha=.10;
  for(let i=0;i<4;i++)ligne([[0,42+i*76],[W,42+i*76]],1,1.6,ENCRE);
  cx.globalAlpha=1;
  /* le titre */
  cx.fillStyle=ENCRE;cx.textAlign="left";
  cx.font='600 24px "Shippori Mincho",serif';cx.fillText("絵図",24,44);
  cx.font='600 12px "Shippori Mincho",serif';cx.fillText("THE PLOT PLAN",62,34);
  cx.globalAlpha=.6;cx.font='10px system-ui,sans-serif';
  cx.fillText("the top of the sheet is the far end of the field · the river runs along the top",62,48);
  cx.globalAlpha=1;
  /* la croix pour refermer */
  cx.globalAlpha=.6;
  ligne([[W-38,26],[W-24,40]],1.8,.6,ENCRE);
  ligne([[W-24,26],[W-38,40]],1.8,.6,ENCRE);cx.globalAlpha=1;

  /* la riviere, en haut de la feuille */
  cx.globalAlpha=.5;
  forme([[CH_PL.x-14,CH_PL.y-15],[CH_PL.x+CH_PL.w+14,CH_PL.y-15],[CH_PL.x+CH_PL.w+14,CH_PL.y-5],[CH_PL.x-14,CH_PL.y-5]],
        1.2,"#8aa39c");
  cx.globalAlpha=1;
  cx.globalAlpha=.55;cx.font='9px system-ui,sans-serif';
  cx.fillStyle=ENCRE;cx.fillText("the river",CH_PL.x,CH_PL.y-19);cx.globalAlpha=1;

  const cw=CH_cellW(), ch=CH_cellH();
  /* les cases */
  for(let r=0;r<CH_RANG;r++)for(let c=0;c<CH_COL;c++){
    const x=CH_PL.x+c*cw, y=CH_PL.y+r*ch, e=CH_terre[r][c];
    if(e===CH_TUYAU){
      /* le CH_conduit : un trait epais, CH_pas un bloc */
      const col=CH_alim[r][c]?RIZ_EAU_S:RIZ_CH_O;
      const V=CH_tuyauV(r,c), Hz=CH_tuyauH(r,c);
      cx.globalAlpha=.9;
      if(V||(!V&&!Hz))forme([[x+cw*.42,y],[x+cw*.58,y],[x+cw*.58,y+ch],[x+cw*.42,y+ch]],.4,col);
      if(Hz)forme([[x,y+ch*.42],[x+cw,y+ch*.42],[x+cw,y+ch*.58],[x,y+ch*.58]],.4,col);
      cx.globalAlpha=1}
    else if(e===CH_VANNE){
      cx.globalAlpha=.5;
      forme([[x+1,y+1],[x+cw-1,y+1],[x+cw-1,y+ch-1],[x+1,y+ch-1]],.6,RIZ_CH_O);
      cx.globalAlpha=.95;
      forme([[x+cw*.28,y+ch*.2],[x+cw*.72,y+ch*.2],[x+cw*.72,y+ch*.8],[x+cw*.28,y+ch*.8]],
            .4,CH_alim[r][c]?RIZ_EAU:RIZ_CH_T);
      cx.globalAlpha=1}
    else if(e===CH_CREUSE||e===CH_SEME){
      /* en eau ou a sec : c'est la premiere chose qu'on doit lire */
      cx.globalAlpha=CH_alim[r][c]?.62:.42;
      forme([[x+2,y+2],[x+cw-2,y+2],[x+cw-2,y+ch-2],[x+2,y+ch-2]],.7,
            CH_alim[r][c]?RIZ_EAU:"#7a6a50");
      cx.globalAlpha=1;
      /* la berme herbeuse — bord bas et bord droit seulement, plus les
         autres quand la parcelle voisine est en friche */
      cx.globalAlpha=.5;
      const bords=[[x+2,y+ch-2,x+cw-2,y+ch-2],[x+cw-2,y+2,x+cw-2,y+ch-2]];
      if(r===0||CH_terre[r-1][c]===CH_VIDE)bords.push([x+2,y+2,x+cw-2,y+2]);
      if(c===0||CH_terre[r][c-1]===CH_VIDE)bords.push([x+2,y+2,x+2,y+ch-2]);
      bords.forEach(q=>{
        const dd=Math.hypot(q[2]-q[0],q[3]-q[1])||1;
        for(let t2=0;t2<dd;t2+=4.2){
          const px=q[0]+(q[2]-q[0])*t2/dd, py=q[1]+(q[3]-q[1])*t2/dd;
          ligne([[px,py],[px+.6,py-2.2]],.6,.2,"#5f7a46")}});
      cx.globalAlpha=1;
      /* les sillons, a l'encre */
      cx.globalAlpha=.34;
      for(let k=1;k<4;k++)ligne([[x+3,y+ch*k/4],[x+cw-3,y+ch*k/4]],.8,.4,ENCRE);
      cx.globalAlpha=1;
      if(e===CH_SEME){
        const ok=CH_alim[r][c], m=CH_maturite(r,c);
        cx.globalAlpha=ok?.95:.35;
        for(let k=0;k<3;k++){const px=x+cw*(k+.5)/3;
          CH_plant(px,y+ch-4,3+m*7,ok?(m>.85?"#b8a24e":"#5f7a46"):"#9a9280",.4)}
        cx.globalAlpha=1;
        if(!ok){cx.globalAlpha=.8;cx.fillStyle=ROUGE;
          cx.font='9px system-ui,sans-serif';cx.textAlign="center";
          cx.fillText("!",x+cw/2,y+ch-3);cx.textAlign="left";cx.globalAlpha=1}}
    }
  }
  /* les rangs pas encore ouverts : hachures, on n'y touche pas */
  for(let r=frRangs();r<CH_RANG;r++){
    const y=CH_PL.y+r*ch;
    cx.globalAlpha=.30;
    forme([[CH_PL.x,y],[CH_PL.x+CH_PL.w,y],[CH_PL.x+CH_PL.w,y+ch],[CH_PL.x,y+ch]],.5,"#b9ad8e");
    cx.globalAlpha=.35;
    for(let k=-2;k<CH_COL*2;k++)
      ligne([[CH_PL.x+k*18,y+ch],[CH_PL.x+k*18+ch,y]],.8,.3,ENCRE);
    cx.globalAlpha=1}
  /* le quadrillage, par-dessus */
  cx.globalAlpha=.30;
  for(let c=0;c<=CH_COL;c++)ligne([[CH_PL.x+c*cw,CH_PL.y],[CH_PL.x+c*cw,CH_PL.y+CH_PL.h]],
    c%4===0?1.1:.6,.4,ENCRE);
  for(let r=0;r<=CH_RANG;r++)ligne([[CH_PL.x,CH_PL.y+r*ch],[CH_PL.x+CH_PL.w,CH_PL.y+r*ch]],
    r===0||r===CH_RANG?1.1:.6,.4,ENCRE);
  cx.globalAlpha=1;
  /* la marque de l'endroit ou l'on se tient, sur le plan */
  const cc=Math.max(0,Math.min(CH_COL-1,Math.floor(CH_pjX/CH_PAS)));
  cx.globalAlpha=.75;
  forme([[CH_PL.x+cc*cw+cw*.5-4,CH_PL.y+CH_PL.h+4],[CH_PL.x+cc*cw+cw*.5+4,CH_PL.y+CH_PL.h+4],
         [CH_PL.x+cc*cw+cw*.5,CH_PL.y+CH_PL.h-3]],.6,ROUGE);
  cx.globalAlpha=1;
  cx.globalAlpha=.5;cx.font='9px system-ui,sans-serif';cx.fillStyle=ENCRE;
  cx.fillText("you are here",CH_PL.x+cc*cw+cw*.5-16,CH_PL.y+CH_PL.h+16);cx.globalAlpha=1;

  /* les outils */
  CH_OUTILS.forEach((o,i)=>{
    const bx=CH_PL.x+i*CH_LARGO, by=CH_PL.y+CH_PL.h+14, sel=CH_outil===o.id;
    cx.globalAlpha=sel?1:.5;
    forme([[bx,by],[bx+CH_LARGO-8,by],[bx+CH_LARGO-8,by+30],[bx,by+30]],.7,sel?ENCRE:"#d8cfae");
    cx.fillStyle=sel?PAPIER:ENCRE;
    cx.font='600 13px "Shippori Mincho",serif';cx.fillText(o.kan,bx+6,by+20);
    cx.font='600 9.5px "Shippori Mincho",serif';cx.fillText(o.nom,bx+34,by+14);
    cx.globalAlpha=sel?.72:.42;
    cx.font='7.5px system-ui,sans-serif';cx.fillText(o.aide,bx+34,by+25);
    cx.globalAlpha=1});
  /* le compte */
  const n={};[CH_VIDE,CH_CREUSE,CH_TUYAU,CH_SEME,CH_VANNE].forEach(k=>n[k]=0);
  let enEau=0,pousse=0;
  for(let r=0;r<CH_RANG;r++)for(let c=0;c<CH_COL;c++){n[CH_terre[r][c]]++;
    if(CH_alim[r][c]&&(CH_terre[r][c]===CH_CREUSE||CH_terre[r][c]===CH_SEME))enEau++;
    if(CH_terre[r][c]===CH_SEME&&CH_alim[r][c])pousse++}
  /* le grenier et les trois ameliorations, payees en gerbes */
  cx.globalAlpha=.8;cx.textAlign="right";cx.fillStyle=ENCRE;
  cx.font='600 14px "Shippori Mincho",serif';
  cx.fillText("米 "+num(S.riz),W-24,44);cx.textAlign="left";cx.globalAlpha=1;
  FR_AMEL.forEach((a,i)=>{
    const bx=CH_PL.x+i*164, by=FR_Y, au=frNiv(a)>=a.max, c=frCout(a);
    const peut=!au&&S.riz>=c;
    cx.globalAlpha=au?.30:(peut?.95:.5);
    forme([[bx,by],[bx+156,by],[bx+156,by+26],[bx,by+26]],.6,peut?ENCRE:"#d8cfae");
    cx.fillStyle=peut?PAPIER:ENCRE;
    cx.font='600 12px "Shippori Mincho",serif';cx.fillText(a.kan,bx+6,by+18);
    cx.font='600 9px "Shippori Mincho",serif';cx.fillText(a.nom,bx+26,by+11);
    cx.font='7.5px system-ui,sans-serif';
    cx.fillText(au?"at the end":a.eff(frNiv(a)+1),bx+26,by+21);
    cx.textAlign="right";cx.font='600 9.5px system-ui,sans-serif';
    cx.fillText(au?"—":c+" 米",bx+150,by+17);cx.textAlign="left";
    cx.globalAlpha=1});
  cx.globalAlpha=.62;cx.fillStyle=ENCRE;cx.font='10px system-ui,sans-serif';
  cx.fillText((n[CH_VANNE]?I18N.T("{0} [0:sluice|sluices]",n[CH_VANNE]):"no sluice")+
              "   ·   "+I18N.T("basins {0} of which {1} flooded",n[CH_CREUSE]+n[CH_SEME],enEau)+
              "   ·   "+I18N.T("sown {0} of which {1} growing",n[CH_SEME],pousse),CH_PL.x,CH_PL.y+CH_PL.h+66);
  cx.globalAlpha=1
}

function dessinerChamp(){
  repere();
  cx.fillStyle=PAPIER;cx.fillRect(0,0,W,H);cx.drawImage(INV?papN:pap,0,0,W,H);
  CH_dessinerTerrain();
  /* le piquet ou le plan est roule */
  const px=112-CH_camX;
  if(px>-60&&px<W+60){
    ligne([[px,PIED_S+6],[px-1,PIED_S-46]],3.4,.6,ENCRE);
    forme([[px-13,PIED_S-46],[px+13,PIED_S-48],[px+13,PIED_S-30],[px-13,PIED_S-28]],.9,PAPIER);
    cx.globalAlpha=.6;
    ligne([[px-8,PIED_S-42],[px+8,PIED_S-43]],1,.4,ENCRE);
    ligne([[px-8,PIED_S-38],[px+4,PIED_S-39]],1,.4,ENCRE);cx.globalAlpha=1;
    forme([[px+11,PIED_S-40],[px+19,PIED_S-41],[px+19,PIED_S-22],[px+11,PIED_S-21]],.7,"#d8cfae");
    if(Math.abs(CH_pjX-112)<58&&!CH_planOuvert){
      cx.globalAlpha=.55+.45*Math.sin(tick*.14);
      cx.textAlign="center";cx.fillStyle=ROUGE;
      cx.font='600 12px "Shippori Mincho",serif';
      cx.fillText("E · unroll the plan",px,PIED_S-62);
      cx.textAlign="left";cx.globalAlpha=1}}
  /* la sortie, a gauche : on remonte au village */
  const sx0=-30-CH_camX;
  if(sx0>-70&&sx0<W+70){
    ligne([[sx0,PIED_S+4],[sx0+2,PIED_S-42]],3,.6,ENCRE);
    forme([[sx0-2,PIED_S-42],[sx0+24,PIED_S-45],[sx0+24,PIED_S-31],[sx0-2,PIED_S-33]],1.1,ENCRE);
    if(CH_pjX<70&&!CH_planOuvert){
      cx.globalAlpha=.5+.4*Math.sin(tick*.12);
      cx.textAlign="center";cx.fillStyle=ROUGE;
      cx.font='600 11px "Shippori Mincho",serif';
      cx.fillText("E · go back up to the village",sx0+40,PIED_S-56);
      cx.textAlign="left";cx.globalAlpha=1}}
  /* 稔 · les colonnes mures : une marque doree au sol, visible de loin */
  for(let c=0;c<CH_COL;c++){
    const n=frColMure(c);if(!n)continue;
    const x=c*CH_PAS+CH_PAS/2-CH_camX;
    if(x<-40||x>W+40)continue;
    const b=.5+.5*Math.sin(tick*.09+c);
    cx.globalAlpha=.30+b*.30;cx.textAlign="center";cx.fillStyle=OR;
    cx.font='600 12px "Shippori Mincho",serif';cx.fillText("稔",x,PIED_S-84);
    cx.textAlign="left";cx.globalAlpha=1}
  const colIci=Math.max(0,Math.min(CH_COL-1,Math.floor(CH_pjX/CH_PAS)));
  if(frColMure(colIci)&&!CH_planOuvert){
    cx.globalAlpha=.55+.45*Math.sin(tick*.14);
    cx.textAlign="center";cx.fillStyle=ROUGE;
    cx.font='600 12px "Shippori Mincho",serif';
    cx.fillText("E · reap",CH_pjX-CH_camX,PIED_S-104);
    cx.textAlign="left";cx.globalAlpha=1}
  /* le grenier, en haut a droite : on doit voir ce qu'on a */
  /* le grenier, en bas a gauche : en haut a droite il passait sous le
     sceau et sous la barre d'etape */
  cx.globalAlpha=.72;cx.textAlign="left";cx.fillStyle=ENCRE;
  cx.font='600 13px "Shippori Mincho",serif';
  cx.fillText("米 "+num(S.riz),16,H-24);
  cx.globalAlpha=.5;cx.font='9px system-ui,sans-serif';
  cx.fillText("sheaves · "+I18N.T("{0} [0:row|rows] open",frRangs()),16,H-11);
  cx.globalAlpha=1;
  ombre(CH_pjX-CH_camX,PIED_S,24,.18);
  guerrier(CH_pjX-CH_camX,PIED_S,"samourai",
           Math.abs(CH_pjV)>.4?"marche":"garde",
           Math.abs(CH_pjV)>.4?CH_pas*7:tick,CH_pjV<0?-1:1,1,1);
  CH_dessinerPlan()
}
function bougerChamp(){
  if(CH_planOuvert)return;
  let d=0;
  if(touches["arrowleft"]||touches["q"]||touches["a"])d=-1;
  if(touches["arrowright"]||touches["d"])d=1;
  CH_pjV+=(d*3.4-CH_pjV)*.22;
  if(Math.abs(CH_pjV)>.1)CH_pas+=Math.abs(CH_pjV)*.34;
  CH_pjX=Math.max(20,Math.min(CH_LONG-20,CH_pjX+CH_pjV));
  CH_camX+=((CH_pjX-260)-CH_camX)*.14;
  CH_camX=Math.max(-120,Math.min(CH_LONG-W+120,CH_camX))
}
function agirChamp(){
  if(CH_planOuvert){CH_planOuvert=0;return}
  if(CH_pjX<70){allerA("village");0;return}
  if(Math.abs(CH_pjX-112)<58){CH_planOuvert=1;0;return}
  /* faucher la colonne devant soi : c'est ce qui donne un sens a la
     marche dans le champ, qui jusqu'ici ne menait qu'au piquet */
  const col=Math.max(0,Math.min(CH_COL-1,Math.floor(CH_pjX/CH_PAS)));
  if(frFaucher(col))return;
  const att=frColMure(col)===0&&frColSemee(col)>0;
  note(att?"It isn't ripe yet.":"Nothing to reap here.")
}
const frColMure=c=>{let n=0;for(let r=0;r<frRangs();r++)if(CH_mur(r,c))n++;return n};
const frColSemee=c=>{let n=0;for(let r=0;r<frRangs();r++)if(CH_terre[r][c]===CH_SEME)n++;return n};

function dessinerVillage(){
  majCamVillage();majPNJ();majFumee();majOiseaux();
  const v=VENT();
  /* 1 · montagnes lointaines */
  planV(.05,()=>crete([[0,148],[120,110],[240,140],[360,96],[480,136],[600,106],[680,142]],.08,SOLV));
  /* 2 · collines */
  planV(.12,()=>crete([[0,170],[110,146],[230,168],[350,138],[470,166],[590,144],[680,172]],.14,SOLV));
  /* 3 · rangee d'arbres au fond */
  planV(.26,()=>{for(let i=0;i<14;i++){const x=-40+i*58;
    cx.globalAlpha=.20;
    ligne([[x,SOLV-2],[x+1,SOLV-16]],2.2,.6);
    tache(x-6,SOLV-24,8,1.3);tache(x+6,SOLV-27,9,1.3);cx.globalAlpha=1}});
  brumeHorizon();
  /* 4 · sol et chemin, a l'echelle du monde */
  planV(1,()=>{solVillage();cheminVillage()});
  /* 5 · oiseaux, derriere les batiments */
  planV(.4,oiseaux);
  /* 6 · le village, trie par profondeur */
  planV(1,()=>{
    champsVillage();
    LINGE.forEach(([a,y,b])=>linge(a,y,b,tick));
    const file=[];
    MAISONS.forEach(m=>file.push({y:m.by,f:()=>(BATI[m.type]||minka)(m)}));
    LIEUX.forEach(L=>file.push({y:L.by,f:()=>
      L.id==="torii"?torii(L):L.id==="puits"?puits(L):
      L.id==="sanctuaire"?sanctuaireB(L):L.id==="forge"?forgeB(L):L.id==="auberge"?aubergeB(L):
      L.id==="armurerie"?armurerieB(L):
      L.id==="teinturier"?teinturierB(L):
      L.id==="boutique"?machiya({x:L.x,by:L.by,w:L.w,h:L.h,type:"machiya"}):templeB(L)}));
    ARBRES_V.forEach(([x,y])=>file.push({y:y,f:()=>arbreV(x,y)}));
    BANNIERES.forEach(([x,y,h],i)=>file.push({y:y+h,f:()=>banniere(x,y,h,tick,i)}));
    LANTERNES.forEach(([x,y],i)=>file.push({y:y+12,f:()=>lanterne(x,y,tick,i)}));
    YOKAI.forEach(k=>file.push({y:k.y,f:()=>dessinerYokai(k)}));
    PNJ.forEach(p=>file.push({y:p.y,f:()=>{
      const s=.52+(p.y-HAUT)/(BAS-HAUT)*.30;
      ombre(p.x,p.y,17*s,.13);
      guerrier(p.x,p.y,p.type,posePNJ(p),tick+p.ph,p.dir||1,s,v*.5)}}));
    file.push({y:PJ.y,f:()=>{
      const s=.60+(PJ.y-HAUT)/(BAS-HAUT)*.34;
      ombre(PJ.x,PJ.y,24*s,.17);
      guerrier(PJ.x,PJ.y,"samourai",PJ.pas?"marche":"garde",tick,PJ.dir,s,.4)}});
    tuFleches();                        /* au sol, sous tout le reste */
    file.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
    fumee();
    if(PJ.pres){const L=PJ.pres;
      cx.globalAlpha=.55;ligne([[L.x-14,L.by+12],[L.x+14,L.by+12]],1.5,.9,"#a8413a");
      cx.globalAlpha=1;
      cx.font='600 18px "Shippori Mincho",serif';cx.textAlign="center";cx.fillStyle=ENCRE;
      cx.fillText(L.kan,L.x,L.by-L.h*1.2)}
  });
  /* 7 · herbes de premier plan */
  planV(1.3,()=>HERBES_AV.forEach(([x,y,h])=>touffe(x*2.6%MONDE,y,h*.7,.8,2.2)));
  vignette();tuVoileScene();tuVersLaDroite();panneauEst()
}

/* ---------- 東 · ce qui reste a l'est ----------
   Le didacticiel dit une fois que le village continue a droite, puis se
   tait. Sans rien d'autre, on peut jouer vingt heures sans savoir qu'il y
   a une armurerie mille pixels apres la forge : rien ne depasse de la
   camera, et le chemin se ressemble.
   Ce panneau ne guide pas, il nomme. Il liste les batiments encore devant
   soi, le plus proche en tete, et s'efface d'un rang a chaque fois qu'on
   en depasse un. Arrive au bout du village, il n'a plus rien a dire et
   disparait. */
let PE_op=0;                              /* l'ouverture, lissee */
/* 4 · Les lignes du panneau sont maintenant des boutons. On garde leur
   rectangle a chaque image pour pouvoir le retrouver au clic : c'est du
   dessin sur toile, il n'y a pas de DOM a interroger.
   Le deplacement est instantane, et c'est voulu — le panneau sert a ne
   PAS retraverser le village a pied pour la quinzieme fois. */
const PE_zones=[];
function panneauEst(){
  const veut=(tu()>=TU_ROUTE)?1:0;
  PE_op+=(veut-PE_op)*.10;
  if(PE_op<.02)return;
  const L=LIEUX.filter(l=>l.id!=="torii"&&l.x>PJ.x+80)
               .sort((a,b)=>a.x-b.x).slice(0,4);
  PE_zones.length=0;
  if(!L.length){PE_op*=.85;return}
  const larg=152, x1=W-12, x0=x1-larg, y0=13, h=15;
  const ht=20+L.length*h;
  const o=PE_op*(tuActif()?1:.72);        /* une fois le didacticiel fini, il se fait discret */
  cx.save();
  /* le fond : un lavis de papier, pas un cadre — la scene doit rester visible */
  cx.globalAlpha=o*.84;
  forme([[x0,y0-1],[x1,y0-1],[x1,y0+ht],[x0,y0+ht]],.7,PAPIER);
  cx.globalAlpha=o*.30;
  ligne([[x0,y0-1],[x0,y0+ht]],1.1,.5,ENCRE);      /* une seule reglure, a gauche */
  ligne([[x0,y0+ht],[x1,y0+ht]],1,.5,ENCRE);
  /* le titre */
  cx.globalAlpha=o;
  cx.fillStyle=ENCRE;cx.textAlign="left";
  cx.font='600 10px "Shippori Mincho",serif';
  cx.fillText("東",x0+7,y0+11);
  cx.globalAlpha=o*.55;cx.font='9px system-ui,sans-serif';
  cx.fillText("the village continues",x0+21,y0+11);
  /* un batiment par ligne, le plus proche en pleine encre */
  L.forEach((l,i)=>{
    const y=y0+22+i*h;
    PE_zones.push({x0:x0,x1:x1,y0:y-10,y1:y+5,L:l});
    /* la ligne sous le curseur s'allume : sans ca rien ne dit qu'on peut
       cliquer dessus */
    if(PE_vise===l.id){cx.globalAlpha=o*.16;
      forme([[x0,y-10],[x1,y-10],[x1,y+5],[x0,y+5]],.4,ENCRE);cx.globalAlpha=1}
    /* a peine degressif : c'est l'armurerie, en quatrieme ligne, qu'on
       cherche a faire voir — la faire palir aurait tout annule. */
    const f=1-i*.06;
    cx.globalAlpha=o*f;
    cx.fillStyle=ENCRE;cx.textAlign="left";
    cx.font='600 11px "Shippori Mincho",serif';
    cx.fillText(l.kan,x0+7,y+3);
    cx.font='9px system-ui,sans-serif';
    cx.fillText(l.nom,x0+22,y+2);
    /* la fleche : elle bat, et le battement descend la liste */
    const ph=(tick*.10-i*.60)%(Math.PI*2), b=Math.max(0,Math.sin(ph));
    cx.globalAlpha=o*f*(.34+.55*b);
    const fx=x1-9+b*1.6;
    forme([[fx-6,y-3.4],[fx,y-.4],[fx-6,y+2.6],[fx-3.6,y-.4],[fx-6,y-3.4]],.5,ROUGE)});
  cx.globalAlpha=1;cx.fillStyle=ENCRE;
  cx.restore()
}
let PE_vise=null;
function peSous(x,y){
  for(const z of PE_zones)
    if(x>=z.x0&&x<=z.x1&&y>=z.y0&&y<=z.y1)return z.L;
  return null
}
/* 瞬 · s'y rendre. On depose le personnage devant le batiment, du bon
   cote, et la camera le suit sans transition : une marche de mille
   pixels qu'on a deja faite dix fois n'apprend plus rien. */
function peAller(L){
  PJ.x=Math.max(24,Math.min(MONDE-24,L.x-34));
  PJ.y=L.by+8;PJ.tx=null;PJ.ty=null;PJ.dir=1;
  CAMV.x=Math.max(0,Math.min(MONDE-W,PJ.x-W*.45));
  PJ.pres=proche();
  bruit("pas");0;maj()
}

