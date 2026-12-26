// Banc d'essai : les bots s'affrontent à 100 tables, chaque coup est gardé avec ses raisons.
{const {carte,nomAct,ordre,moteur,octets}=self.TAROT,$=i=>document.getElementById(i),P=self.POIDS;
const BOTS=[
 {nom:'Notre IA',note:"L'instinct formé par sa propre simulation. Elle devine les mains, imagine 30 répartitions et termine la donne dans chacune."},
 {nom:'FR 2',note:"Le bot que tu m'as envoyé. Il descend de notre premier instinct, réentraîné autrement, avec un réseau de plus pour les enchères et un autre pour les cartes."},
 {nom:'V4',note:"Les poids que tu m'as envoyés : notre premier instinct, retouché. Il joue sans aucun calcul."},
 {nom:'Le Prof',note:"Notre premier instinct, plus un alpha-bêta sur les 6 derniers plis. C'est lui qui a corrigé les premiers exercices de notre IA."},
 {nom:'Règles',note:"Aucun apprentissage : des principes de club écrits à la main, chacun avec un nombre de points."},
 {nom:'Champion',note:"Le modèle R3 que tu m'as envoyé. Il a appris en voyant les quatre mains. Ici il ne triche pas : il donne son avis sur 30 répartitions imaginées, et on garde la moyenne. Il ne sait que jouer les cartes : ses enchères et son écart sont ceux du Prof."}];
const CONTRATS=['Passe','Petite','Garde','Garde sans','Garde contre'],CIBLE=[56,51,41,36],N=100,MONDES=30;
const f1=x=>(x>0?'+':'')+x.toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1}),f0=x=>(x>0?'+':'')+Math.round(x),pc=x=>Math.round(x*100)+' %';
const mini=(c,k='')=>{const d=carte(c);return`<span class="mini ${d.k} ${k}" title="${d.n}">${d.h}${d.b?`<small>${d.b}</small>`:''}</span>`};
const court=c=>{const d=carte(c);return`<span${d.k==='r'?' class="rouge"':''}>${c===77?'Excuse':c>=56?'At. '+d.h:d.h+d.b}</span>`};
const puce=b=>`<i class="puce" style="--c:var(--c${b})"></i>`;

// Fait avancer une liste de tables, une décision à la fois. Tourne dans chaque travailleur.
const tourneur=(M,poster)=>{let file=[],suivie=-1,rythme=0,pause=false,tour=0,alterne=false,arme=false,R={};const ESSAI=100;
 const canal=new MessageChannel(),armer=()=>{if(!arme&&!pause&&file.length){arme=true;canal.port2.postMessage(0)}};
 canal.port1.onmessage=()=>{arme=false;if(pause||!file.length)return;
  const s=file.find(x=>x.t===suivie),libre=x=>x!==s||performance.now()>=(s.pret||0);let x=null;alterne=!alterne;
  if(alterne&&s&&libre(s))x=s;else for(let i=0;i<file.length&&!x;i++){const y=file[(tour+i)%file.length];if(libre(y)){x=y;tour=(tour+i+1)%file.length}}
  if(!x){setTimeout(armer,25);return}
  const d=performance.now(),e=M.bancJouer(x.t,x.bots[x.tour],R.plis,R.mondes);e.ms=performance.now()-d;x.tour=e.tour;
  if(x===s)x.pret=performance.now()+rythme*(e.par==='seul'||e.f===1?.35:1);
  if(e.phase===4)file=file.filter(y=>y!==x);poster({v:R.v,t:x.t,e});armer()};
 return{lancer(l,r){R=r;file=l;tour=0;for(const x of l)poster({v:r.v,t:x.t,mains:M.bancDonner(x.t,x.h,x.b,x.donneur)});armer()},
  pauser(p){pause=p;armer()},suivre(t,r){suivie=t;rythme=r;const s=file.find(x=>x.t===t);if(s)s.pret=0;armer()},
  // Ce que d'autres bots auraient joué à la place de celui-ci, dans la même position.
  demander(q){M.bancDonner(ESSAI,q.h,q.b,q.donneur);for(const a of q.actes)M.bancAgir(ESSAI,a);for(const b of q.bots){M.bancCopier(ESSAI,ESSAI+1);poster({v:q.v,t:q.t,n:q.n,b,autre:M.bancJouer(ESSAI+1,b,q.plis,q.mondes)})}}}};

const TEL=matchMedia('(max-width:700px)');
let lecture=0,joueurs=[0,1,2,5],choix=[...joueurs],ouvriers=null,tables=[],vague=0,enCours=false,pause=false,suivie=0,vueE=-1,direct=true,aRendre=true,coups=[],stats,courbe,groupes;
const zero=()=>{stats=BOTS.map(()=>({total:0,parties:0,prises:0,faites:0,ms:0,coups:0}));courbe=[];groupes=[]};zero();

async function embaucher(){const poids=[P.moteur,P.acteur,null,P.eleve,P.devin,P.v4,P.fr2,P.annonces,null,P.champion].map(x=>x&&octets(x)),init=M=>M.init(poids[0],...poids.slice(1)).then(()=>M.reglerEleve(P.plis_eleve));
 const n=Math.max(1,Math.min(matchMedia('(pointer:coarse)').matches?3:8,(navigator.hardwareConcurrency||4)-1)),l=[];
 try{const u=URL.createObjectURL(new Blob([`const M=(${moteur})(),T=(${tourneur})(M,m=>postMessage(m));onmessage=async({data:[o,...a]})=>{if(o==='init'){try{await M.init(...a[0]);M.reglerEleve(a[1]);postMessage({pret:1})}catch(x){postMessage({erreur:String(x)})}}else T[o](...a)}`],{type:'text/javascript'}));
  for(let i=0;i<n;i++){const w=new Worker(u);await new Promise((ok,non)=>{w.onerror=()=>non(Error('travailleur refusé'));w.onmessage=({data})=>data.pret?ok():non(Error(data.erreur));w.postMessage(['init',poids,P.plis_eleve])});
   w.onmessage=({data})=>recevoir(data);l.push({faire:(...a)=>w.postMessage(a)})}
 }catch(x){// Certains lecteurs interdisent les travailleurs : tout se calcule alors dans la page.
  if(!l.length){const M=moteur();await init(M);const T=tourneur(M,recevoir);l.push({faire:(o,...a)=>T[o](...a),seul:true})}}
 return l}

// Les six ordres possibles de quatre bots autour d'une table.
// Toutes les tablées de quatre parmi les bots choisis.
const tablees=l=>l.flatMap((a,i)=>l.slice(i+1).flatMap((b,j)=>l.slice(i+j+2).flatMap((c,k)=>l.slice(i+j+k+3).map(d=>[a,b,c,d]))));
const TOURS=[[0,1,2,3],[0,1,3,2],[0,2,1,3],[0,2,3,1],[0,3,1,2],[0,3,2,1]];
async function lancer(){$('b-lancer').disabled=true;if(!ouvriers){etat('Installation des bots…');await new Promise(r=>setTimeout(r,30));try{ouvriers=await embaucher()}catch(x){etat("Le banc d'essai n'a pas pu démarrer dans ce navigateur : "+x.message);$('b-lancer').disabled=false;return}}
 const T4=tablees(choix);if(String(choix)!==String(joueurs)){joueurs=[...choix];zero();survol=-1;legende()}
 const h=crypto.getRandomValues(new Uint32Array(N/2)),l=[];vague++;tables=[];
 for(let t=0;t<N;t++){const d=t>>2,presents=T4[(d+vague)%T4.length],o=TOURS[(Math.floor(d/T4.length)+vague)%6].map(i=>presents[i]),bots=[0,1,2,3].map(s=>o[(s+t)%4]),donneur=d%4;
  tables.push({t,bots,donneur,h:h[2*d],b:h[2*d+1],ev:[],fin:null,mains:null,autres:{}});l.push({t,h:h[2*d],b:h[2*d+1],donneur,bots,tour:(donneur+1)%4})}
 pause=false;enCours=true;direct=true;lire(false);vueE=-1;const r={v:vague,plis:+$('b-plis').value,mondes:MONDES};
 // Les quatre places d'une même donne vont à des travailleurs différents : tout avance de front.
 ouvriers.forEach((w,i)=>{w.faire('pauser',false);w.faire('suivre',suivie,+$('b-rythme').value);w.faire('lancer',l.filter(x=>x.t%ouvriers.length===i),r)});
 boutons();grille();if(TEL.matches)volet('partie');aRendre=true}

function recevoir(m){if(m.v!==vague)return;const T=tables[m.t];if(m.mains){Object.assign(T,m.mains);return}
 if(m.autre){(T.autres[m.n]=T.autres[m.n]||{})[m.b]=m.autre;aRendre=true;return}
 const e=m.e,b=T.bots[e.s];T.ev.push(e);coups.push(performance.now());if(e.par!=='seul'){stats[b].ms+=e.ms;stats[b].coups++}
 if(e.fin){T.fin=e.fin;T.preneur=e.preneur;T.bots.forEach((b,s)=>{const x=stats[b];x.total+=e.fin.scores[s];x.parties++;if(s===e.preneur){x.prises++;if(e.fin.scores[s]>0)x.faites++}});
  const g=tables.slice(T.t&~3,(T.t&~3)+4);if(g.every(x=>x.fin)){const l=BOTS.map(()=>null);for(const x of g)x.bots.forEach((b,s)=>l[b]=(l[b]||0)+x.fin.scores[s]/4);groupes.push(l)}
  courbe.push(stats.map(x=>x.parties?x.total/x.parties:null));
  if(tables.every(x=>x.fin)){enCours=false;boutons();if($('b-suite').checked)setTimeout(()=>{if(!enCours)lancer()},1500)}}
 if(m.t===suivie&&direct)vueE=T.ev.length-1;aRendre=true}

const etat=x=>{$('b-etat').textContent=x};
function boutons(){$('b-lancer').disabled=enCours||choix.length<4;$('b-lancer').textContent=vague?'Lancer 100 nouvelles parties':'Lancer 100 parties';$('b-pause').disabled=!enCours;$('b-pause').textContent=pause?'Reprendre':'Pause'}
const marge=b=>{const l=groupes.map(g=>g[b]).filter(x=>x!=null),n=l.length;if(n<5)return null;const m=l.reduce((a,x)=>a+x,0)/n;return 1.96*Math.sqrt(l.reduce((a,x)=>a+(x-m)**2,0)/(n-1)/n)};

function classement(){const l=BOTS.map((b,i)=>({...stats[i],i,m:stats[i].parties?stats[i].total/stats[i].parties:0})).filter(x=>joueurs.includes(x.i)).sort((a,b)=>b.m-a.m||a.i-b.i),h=Math.max(1,...l.map(x=>Math.abs(x.m)));
 $('b-rang').innerHTML=`<thead><tr><th>Bot</th><th class="large"></th><th>Points par donne</th><th>Prises réussies</th><th class="large">Temps par coup</th></tr></thead><tbody>`+l.map(x=>{const ic=marge(x.i);return`<tr><td>${puce(x.i)}${BOTS[x.i].nom}<small>${x.parties} partie${x.parties>1?'s':''}</small></td><td class="large"><span class="axe" style="--c:var(--c${x.i})"><i class="${x.m<0?'m':'p'}" style="width:${Math.abs(x.m)/h*50}%"></i></span></td><td>${x.parties?f1(x.m):'–'}<small>${ic?'± '+ic.toLocaleString('fr-FR',{maximumFractionDigits:1}):'marge à venir'}</small></td><td>${x.prises?`${x.faites} sur ${x.prises}<small>${pc(x.faites/x.prises)}</small>`:'–'}</td><td class="large">${x.coups?Math.max(1,Math.round(x.ms/x.coups)).toLocaleString('fr-FR')+' ms':'–'}</td></tr>`}).join('')+'</tbody>'}

function grille(){let h='';for(let g=0;g<N/4;g++)h+=`<div class="groupe">${[0,1,2,3].map(i=>`<button data-t="${4*g+i}"></button>`).join('')}</div>`;$('b-grille').innerHTML=h}
function cases(){for(const c of $('b-grille').querySelectorAll('button')){const T=tables[c.dataset.t],e=T&&T.ev[T.ev.length-1];let k='',x='',d='pas encore commencée',n=0,b=null;
  if(T&&T.fin){k='finie';if(T.preneur<0){x='–';d='tout le monde a passé'}else{const s=T.fin.scores,i=s.indexOf(Math.max(...s));b=T.bots[i];x=f0(s[i]).replace('+','');d=`finie, preneur ${BOTS[T.bots[T.preneur]].nom}, meilleur score ${BOTS[b].nom} ${f0(s[i])}`}}
  else if(e){b=T.bots[e.tour];n=(e.plis[0]+e.plis[1])/18;x=e.phase<3&&!n?'…':Math.min(18,e.plis[0]+e.plis[1]+1);d=`pli ${x}, ${BOTS[b].nom} réfléchit`}
  if(+c.dataset.t===suivie)k+=' vue';if(c.className!==k)c.className=k;if(c.textContent!==String(x))c.textContent=x;c.style.setProperty('--n',n);if(b==null)c.style.removeProperty('--c');else c.style.setProperty('--c',`var(--c${b})`);c.setAttribute('aria-label',`Table ${+c.dataset.t+1}, ${d}`);c.title=`Table ${+c.dataset.t+1} : ${d}`}}

// Refait la position juste après le coup `n`, à partir de la donne et des coups gardés.
function position(T,n){const m=T.mains.map(x=>new Set(x)),z={mains:m,encheres:[null,null,null,null],ecart:[],pli:[],plis:[],montre:[null,null,null,null],preneur:-1,contrat:0,vu:false,e:null};let pris=false;
 for(let i=0;i<=n;i++){const e=T.ev[i];z.e=e;
  if(e.f===0)z.encheres[e.s]=e.a-78;else if(e.f===1){m[e.s].delete(e.a);z.ecart.push(e.a)}else if(e.f===2){if(e.montre&&e.montre.length)z.montre[e.s]=e.montre}
  else{if(z.pli.length===4)z.pli=[];m[e.s].delete(e.a);z.pli.push({s:e.s,c:e.a,i});if(e.g>=0){z.gagnant=e.g;z.plis.push({c:z.pli,g:e.g})}else z.gagnant=-1}
  z.preneur=e.preneur;z.contrat=e.contrat;
  if(!pris&&e.phase>0&&e.phase<4&&e.preneur>=0){pris=true;if(e.contrat<3){z.vu=true;T.chien.forEach(c=>m[e.preneur].add(c))}}}
 return z}

const roles=(T,z,s)=>{const e=z.e,l=[];if(z.preneur===s&&e.phase>0)l.push('preneur, '+CONTRATS[z.contrat].toLowerCase());else if(e.phase===0||z.preneur<0)l.push(z.encheres[s]==null?(T.donneur===s?'donneur':''):CONTRATS[z.encheres[s]]);else l.push('défense');if(z.montre[s])l.push('poignée');if(e.fin)l.push(`<b>${f0(e.fin.scores[s])}</b>`);return l.filter(Boolean).join(' · ')};
const rangee=m=>[...m].sort((x,y)=>ordre(x)-ordre(y));
function verdict(T,z){const e=z.e,fini=e.fin;if(fini)return z.preneur<0?'Tout le monde passe':`${BOTS[T.bots[z.preneur]].nom} ${fini.points>=CIBLE[fini.bouts]?'réussit':'chute'} : ${fini.points} points pour ${CIBLE[fini.bouts]}`;
 if(e.f<3||e.phase<3)return e.phase===0?'Enchères':e.phase===1?'Écart':'Le jeu commence';
 return`Pli ${Math.max(1,z.plis.length+(z.pli.length<4?1:0))} · attaque ${(e.demi/2).toLocaleString('fr-FR')} points sur ${CIBLE[e.bouts]}`}

// Sur téléphone : une ligne par joueur, sa carte posée à gauche, sa main serrée à droite.
function tableTel(T,z){const e=z.e;$('b-tel').innerHTML=`<div class="t-tete"><button class="vide" data-saut="-1" aria-label="Table précédente">‹</button><p><b>Table ${suivie+1}</b><span>${verdict(T,z)}</span></p><button class="vide" data-saut="1" aria-label="Table suivante">›</button></div>`+
 [0,1,2,3].map(s=>{const b=T.bots[s],x=z.pli.find(p=>p.s===s),m=rangee(z.mains[s]);return`<div class="t-rang${e.s===s?' trait':''}" style="--c:var(--c${b})"><div class="t-pose">${x?mini(x.c,z.gagnant===s?'prend':''):'<span class="vide"></span>'}</div><div><header><b>${BOTS[b].nom}</b><span>${roles(T,z,s)}${x&&x===z.pli[0]?' · entame':''}</span></header><div class="t-main${m.length>18?' large':''}">${m.map(c=>`<span>${mini(c)}</span>`).join('')}</div></div></div>`}).join('')}

function table(){const T=tables[suivie];if(!T||!T.mains||!T.ev.length)return;const n=Math.max(0,Math.min(vueE,T.ev.length-1)),z=position(T,n),e=z.e;
 if(TEL.matches)tableTel(T,z);else tapis(T,z);
 const R=$('b-frise');R.max=T.ev.length-1;R.value=n;$('b-ou').textContent=`Table ${suivie+1}, coup ${n+1} sur ${T.ev.length}${T.fin?', partie finie':''}. ${direct&&!T.fin?'Tu regardes en direct.':direct?'':'Tu revois la partie.'}`;$('b-direct').disabled=direct||!!T.fin;
 const va=lecture||direct&&!T.fin;$('b-lire').textContent=va?'❚❚':'▶';$('b-lire').setAttribute('aria-label',va?'Arrêter ici':'Lire la suite');
 pensees(T,e,n);plis(T,z);restes(T,z)}

function tapis(T,z){const e=z.e;
 for(let s=0;s<4;s++){const b=T.bots[s];
  $('b'+s).className='place'+(e.s===s?' trait':'');$('b'+s).innerHTML=`<header><b>${puce(b)}${BOTS[b].nom}</b><span>${roles(T,z,s)}</span></header><div class="minis">${rangee(z.mains[s]).map(c=>mini(c)).join('')}</div>`}
 const fini=e.fin,but=CIBLE[e.bouts];let c=`<div class="croix">${[0,1,2,3].map(s=>{const x=z.pli.find(p=>p.s===s);return x?mini(x.c,`s${s}${z.gagnant===s?' prend':''}`):`<span class="vide s${s}"></span>`}).join('')}</div>`;
 if(fini)c+=z.preneur<0?'<p>Tout le monde passe.</p>':`<p><b>${BOTS[T.bots[z.preneur]].nom} ${fini.points>=CIBLE[fini.bouts]?'réussit':'chute'}</b><br>${fini.points} points pour ${CIBLE[fini.bouts]}${fini.petit?', Petit au bout':''}</p>`;
 else if(e.f===3)c+=`<p>Pli ${Math.max(1,z.plis.length+(z.pli.length<4?1:0))} · attaque ${e.plis[1]}, défense ${e.plis[0]}<br>Attaque : ${(e.demi/2).toLocaleString('fr-FR')} points sur ${but}</p>`;
 if(e.phase>0&&z.preneur>=0)c+=`<div><span class="doux">${z.vu?'Chien':'Chien, jamais montré'}</span><div class="minis">${T.chien.map(x=>mini(x)).join('')}</div></div>`+(z.ecart.length?`<div><span class="doux">Écart</span><div class="minis">${z.ecart.map(x=>mini(x)).join('')}</div></div>`:'');
 $('b-centre').innerHTML=c}

// Chien et écart, sous la réflexion sur téléphone (au centre du tapis sinon).
function restes(T,z){$('b-restes').innerHTML=TEL.matches&&z.preneur>=0&&z.e.phase>0?`<div><b>${z.vu?'Chien':'Chien, jamais montré'}</b><div class="minis">${T.chien.map(x=>mini(x)).join('')}</div></div>`+(z.ecart.length?`<div><b>Écart</b><div class="minis">${z.ecart.map(x=>mini(x)).join('')}</div></div>`:''):''}

const DIT={seul:()=>'Un seul coup possible : rien à décider.',
 instinct:(e,b)=>enPoints(e,b)?"Joue d'instinct : son réseau estime les points de chaque carte. Le chiffre est l'écart avec la meilleure.":e.f===3?`Joue d'instinct : son réseau donne une probabilité à chaque carte.${b===3?' Son alpha-bêta ne démarre qu\'aux 6 derniers plis.':''}`:b===5?"Décide avec le réseau du Prof : le Champion n'a appris qu'à jouer les cartes.":"Décide d'instinct : son réseau donne une probabilité à chaque choix.",
 champion:()=>`Imagine ${MONDES} répartitions des cartes cachées. Dans chacune, son réseau donne une probabilité à chaque carte ; le chiffre est la moyenne.`,
 annonce:(e,b)=>(b===5?"Annonces empruntées au Prof. ":'')+'Prévoit les points que rapporte chaque enchère par rapport à passer, et choisit la meilleure.',
 simulation:()=>`Simulation : ${MONDES} répartitions imaginées. Chaque carte est essayée dans chacune, puis la donne est finie sans que personne ne voie les autres mains.`,
 alphabeta:()=>'Alpha-bêta : 20 répartitions imaginées, chacune résolue exactement, comme si toutes les cartes étaient sur la table.',
 fr2:e=>e.f===2?'Annonce toujours sa poignée.':'Additionne deux notes : celle du grand réseau, et celle d\'un petit réseau spécialisé dans les cartes.',
 prevision:()=>'Prévoit les points et les chances de chaque contrat. Il prend le meilleur s\'il dépasse sa marge de sécurité, sinon il passe.',
 ecart:()=>'Compare jusqu\'à 31 écarts et garde ces six cartes.',
 regles:e=>e.f===2?'Annonce toujours sa poignée.':'Additionne les points de chaque principe et joue le plus haut total.',
 force:e=>`Compte la force de sa main. Il faut atteindre le seuil d'un contrat pour le demander.`};
// En une ligne, ce qui a fait choisir un bot.
// L'instinct de notre IA note chaque carte en points (unités de 5, avant le contrat et le triple du preneur) : on montre l'écart avec la meilleure,
// plus parlant que la probabilité qu'on en tire. Les autres réseaux donnent de vraies probabilités.
const enPoints=(e,b)=>b===0&&e.f===3,recul=(e,p)=>{const m=5*[0,1,2,4,6][e.contrat]*(e.s===e.preneur?3:1)*Math.log(p/Math.max(...e.avis.map(x=>x[2])));return m>-.05?'la meilleure':isFinite(m)?f1(m)+' pt'+(m<-1.95?'s':''):'écartée'};
const raison=(e,b)=>{const x=e.avis.find(x=>x[0]===e.a);if(!x)return'';if(e.par==='simulation'||e.par==='alphabeta')return f1(x[1])+' pts attendus';if(e.par==='annonce')return x[0]===78?'mieux que prendre':f1(x[1])+' pts de mieux que passer';
 if(e.par==='instinct')return enPoints(e,b)?'d\'instinct':pc(x[2])+' d\'instinct';if(e.par==='champion')return pc(x[2])+' en moyenne';if(e.par==='fr2')return x[3]>1e5?'imposée':'note '+f1(x[1]);if(e.par==='prevision')return pc(x[2])+' de réussite';if(e.par==='regles')return x[2].filter(r=>r[1]).sort((p,q)=>Math.abs(q[1])-Math.abs(p[1])).slice(0,1).map(r=>r[0]).join('');return''};
const choisie=a=>a<78?mini(a)+`<span>${nomAct(a)}</span>`:`<span>${nomAct(a)}</span>`;
function autresAvis(T,e,n){if(e.par==='seul'||e.f===1)return'';const A=T.autres[n],l=BOTS.map((_,b)=>b).filter(b=>b!==T.bots[e.s]);
 if(!A)return`<button class="vide" id="b-autres">Et les autres, ils joueraient quoi ?</button>`;
 return`<div class="autres"><p><b>Les autres, avec cette même main</b></p>${l.map(b=>{const x=A[b];return`<div><span>${puce(b)}${BOTS[b].nom}</span>${x?`<span class="coup">${choisie(x.a)}</span><small>${x.a===e.a?'même choix':'autre choix'}${raison(x,b)?', '+raison(x,b):''}</small>`:'<span class="doux">réfléchit…</span>'}</div>`}).join('')}</div>`}
function demander(){const T=tables[suivie];if(!T||!ouvriers)return;const n=Math.max(0,Math.min(vueE,T.ev.length-1)),e=T.ev[n];lire(false);if(direct){vueE=n;direct=false;suivre()}T.autres[n]={};
 ouvriers[suivie%ouvriers.length].faire('demander',{v:vague,t:T.t,n,h:T.h,b:T.b,donneur:T.donneur,actes:T.ev.slice(0,n).map(x=>x.a),bots:BOTS.map((_,b)=>b).filter(b=>b!==T.bots[e.s]),plis:+$('b-plis').value,mondes:MONDES});table()}
// Les raisons d'un coup ; `T.noms` remplace le nom des bots quand une place est tenue par quelqu'un.
function pensee(T,e){const nomDe=s=>T.noms?T.noms[s]:BOTS[T.bots[s]].nom,b=T.bots[e.s],nom=BOTS[b].nom,verbe=e.f===0?(e.a===78?'passe':'annonce'):e.f===1?'écarte':e.f===2?(e.a===84?'montre sa poignée':'tait sa poignée'):'joue';
 let h=`<h3>${puce(b)}${nom} ${verbe}${e.f===2||e.a===78?'':' : '+nomAct(e.a)}</h3><p class="doux">${DIT[e.par](e,b)}</p>`;const l=e.avis,L=l.slice(0,7);
 const rang=(a,v,part,d)=>`<div class="${a===e.a?'pris':''}" style="--c:var(--c${b})"><span class="coup">${choisie(a)}</span><span>${v}</span><div class="rail"><i style="width:${Math.max(0,Math.min(1,part))*100}%"></i></div>${d?`<small>${d}</small>`:''}</div>`;
 const v=l.map(x=>x[1]).filter(x=>x!=null&&Math.abs(x)<1e5),bas=Math.min(...v),haut=Math.max(...v),part=x=>haut>bas?.06+.94*(x-bas)/(haut-bas):1;
 if(e.par==='simulation'||e.par==='alphabeta'){const i=l.reduce((a,x)=>x[2]>a[2]?x:a,l[0]);if(i[0]!==e.a)h+=`<p>Le calcul a contredit son instinct, qui préférait : ${nomAct(i[0])}.</p>`;
  const m=l.reduce((a,x)=>x[1]>a[1]?x:a,l[0]);if(e.par==='simulation'&&m[0]!==e.a)h+=`<p>${nomAct(m[0])} a une meilleure moyenne, mais l'écart est trop petit face à l'incertitude : elle reste sur le choix le plus sûr.</p>`;
  h+=`<div class="choix">${L.map(x=>rang(x[0],f1(x[1])+' pts',part(x[1]),`instinct ${enPoints(e,b)?recul(e,x[2]):pc(x[2])}${x[3]?`, incertitude ± ${x[3].toLocaleString('fr-FR',{maximumFractionDigits:1})}`:''}`)).join('')}</div>`}
 else if(e.par==='annonce')h+=`<div class="choix">${L.map(x=>rang(x[0],x[0]===78?'0':f1(x[1])+' pts',part(x[1]))).join('')}</div>`;
 else if(e.par==='instinct'||e.par==='champion')h+=`<div class="choix">${L.map(x=>enPoints(e,b)?rang(x[0],recul(e,x[2]),1+Math.log(x[2]/l[0][2])/2):rang(x[0],pc(x[2]),x[2])).join('')}</div>`;
 else if(e.par==='fr2')h+=`<div class="choix">${L.map(x=>rang(x[0],x[3]>1e5?'imposée':f1(x[1]),x[3]>1e5?1:part(x[1]),x[3]>1e5?'garder l\'Excuse pour finir le chelem':`grand réseau ${f1(x[2])}, cartes ${f1(x[3])}`)).join('')}</div>`;
 else if(e.par==='prevision')h+=`<div class="choix">${l.map(x=>rang(x[0],pc(x[2]),x[2],`prévoit ${f0(x[3])} points, ${f0(x[1])} après sa marge`)).join('')}</div>`;
 else if(e.par==='force')h+=`<div class="choix">${l.map(x=>rang(x[0],`${x[1]} sur ${x[2]}`,x[1]/x[2])).join('')}</div>`;
 else if(e.par==='ecart')h+=`<div class="minis">${l.map(x=>mini(x[0])).join('')}</div>`;
 else if(e.par==='regles')h+=`<div class="choix">${L.map(x=>rang(x[0],f0(x[1]),x[1]>1e4?1:part(x[1]),x[2].filter(r=>r[1]).sort((p,q)=>Math.abs(q[1])-Math.abs(p[1])).slice(0,3).map(r=>`${r[0]} ${f0(r[1])}`).join(', '))).join('')}</div>`;
 if(l.length>L.length&&!['prevision','force','ecart'].includes(e.par))h+=`<p class="doux">Et ${l.length-L.length} autre${l.length-L.length>1?'s':''} carte${l.length-L.length>1?'s':''} moins bien notée${l.length-L.length>1?'s':''}.</p>`;
 if(e.croit&&e.croit.length){const S=[1,2,3].map(k=>(e.s+k)%4);h+=`<div><p><b>Où elle croit que sont les grosses cartes</b></p>${e.croit.some(x=>x[1]>=0)?`<p class="doux">Le cadre doré montre la vérité, qu'elle ne connaît pas.</p>`:''}<div class="defile"><table class="croit"><thead><tr><th></th>${S.map(s=>`<th>${nomDe(s)}</th>`).join('')}<th>${e.contrat<3?'Écart':'Chien'}</th></tr></thead><tbody>${e.croit.map(x=>`<tr><th>${court(x[0])}</th>${[...S,4].map(s=>`<td class="${x[1]===s?'vrai':''}" style="--p:${x[2+s]}">${pc(x[2+s])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`}
 return h}
function pensees(T,e,n){$('b-pense').innerHTML=pensee(T,e)+autresAvis(T,e,n);const q=$('b-autres');if(q)q.onclick=demander}

function plis(T,z){$('b-plis-joues').innerHTML=z.plis.length?`<thead><tr><th>Pli</th>${T.bots.map(b=>`<th>${BOTS[b].nom}</th>`).join('')}</tr></thead><tbody>${z.plis.map((p,i)=>`<tr data-e="${p.c[3].i}"><th>${i+1}</th>${[0,1,2,3].map(s=>{const x=p.c.findIndex(q=>q.s===s);return`<td class="${p.g===s?'prend ':''}${x===0?'entame':''}">${court(p.c[x].c)}</td>`}).join('')}</tr>`).join('')}</tbody>`:'<tbody><tr><td>Aucun pli joué pour le moment.</td></tr></tbody>'}

function tracer(i=-1){const s=$('b-courbe'),W=s.clientWidth,H=270,g=44,d=12,h=10,b=30,pas=Math.max(1,Math.ceil(courbe.length/300)),Q=courbe.map((v,k)=>[k+1,v]).filter(([k])=>k%pas===0||k===courbe.length).filter(([k])=>k>=Math.min(8,courbe.length));
 if(!W)return;if(Q.length<2){s.innerHTML=`<text x="${g}" y="${H/2}">La courbe apparaît après quelques parties finies.</text>`;$('b-bulle').hidden=true;return}
 const X=Q.map(q=>q[0]),V=Q.flatMap(q=>q[1].filter(x=>x!=null)),m=Math.max(10,...V.map(Math.abs))*1.08,x=k=>g+(k-X[0])/Math.max(1,X[X.length-1]-X[0])*(W-g-d),y=v=>h+(m-v)/(2*m)*(H-h-b),t=[1,2,5,10,20,25,50,100,200].find(t=>m/t<=3)||200;let o='';
 for(let v=-Math.floor(m/t)*t;v<=m;v+=t)o+=`<line x1="${g}" x2="${W-d}" y1="${y(v)}" y2="${y(v)}" stroke="${v?'#fbf4e21c':'#d9c6b8'}"/><text x="${g-8}" y="${y(v)+5}" text-anchor="end">${v>0?'+':''}${v}</text>`;
 o+=`<text x="${g}" y="${H-6}">${X[0]}</text><text x="${W-d}" y="${H-6}" text-anchor="end">${X[X.length-1]} parties finies</text>`;
 BOTS.forEach((_,k)=>{const p=Q.filter(q=>q[1][k]!=null);if(p.length>1)o+=`<polyline points="${p.map(q=>x(q[0]).toFixed(1)+','+y(q[1][k]).toFixed(1)).join(' ')}" fill="none" stroke="var(--c${k})"${k===5?' stroke-dasharray="7 5"':''} stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`});
 const B=$('b-bulle');if(i>=0){const q=Q[Math.min(i,Q.length-1)];o+=`<line x1="${x(q[0])}" x2="${x(q[0])}" y1="${h}" y2="${H-b}" stroke="#d9c6b8"/>`;q[1].forEach((v,k)=>{if(v!=null)o+=`<circle cx="${x(q[0])}" cy="${y(v)}" r="4" fill="var(--c${k})" stroke="var(--fond)" stroke-width="2"/>`});
  B.hidden=false;B.innerHTML=`Après ${q[0]} parties`+q[1].map((v,k)=>[v,k]).filter(z=>z[0]!=null).sort((a,b)=>b[0]-a[0]).map(([v,k])=>`<br><i style="display:inline-block;width:16px;height:3px;border-radius:2px;background:var(--c${k});vertical-align:4px;margin-right:7px"></i><b>${f1(v)}</b> ${BOTS[k].nom}`).join('');const c=x(q[0]);B.style.left=c>W/2?'auto':c+12+'px';B.style.right=c>W/2?W-c+12+'px':'auto'}else B.hidden=true;
 s.innerHTML=o;s.viser=X0=>{let r=0,e=1e9;Q.forEach((q,k)=>{const z=Math.abs(x(q[0])-X0);if(z<e)e=z,r=k});return r}}

let dernier=0,survol=-1;function boucler(t){requestAnimationFrame(boucler);if($('banc').hidden)return;
 if(enCours&&!pause&&t-dernier>400){const l=performance.now()-3000;coups=coups.filter(x=>x>l);const n=tables.filter(x=>x.fin).length;etat(`${n} partie${n>1?'s':''} finie${n>1?'s':''} sur ${N}, ${Math.round(coups.length/3)} coup${coups.length>=4.5?'s':''} par seconde${ouvriers[0].seul?'. Ton lecteur interdit le calcul en arrière-plan : la page peut saccader':` sur ${ouvriers.length} cœur${ouvriers.length>1?'s':''}`}`)}
 if(aRendre&&t-dernier>120){dernier=t;aRendre=false;classement();cases();table();tracer(survol);if(!enCours&&vague)etat(`Les 100 parties sont finies. Choisis une table pour la revoir coup par coup.`)}}

const suivre=()=>ouvriers&&ouvriers.forEach(w=>w.faire('suivre',direct?suivie:-1,+$('b-rythme').value));
function aller(n){const T=tables[suivie];if(!T||!T.ev.length)return;lire(false);vueE=Math.max(0,Math.min(n,T.ev.length-1));direct=false;suivre();table()}
// Lecture automatique d'une partie déjà jouée, au rythme choisi ; rejoint le direct si elle n'est pas finie.
function lire(oui){clearInterval(lecture);lecture=0;if(!oui)return;lecture=setInterval(()=>{const T=tables[suivie];if(!T||$('banc').hidden)return;if(vueE<T.ev.length-1){vueE++;table()}else{lire(false);if(!T.fin){direct=true;suivre()}table()}},Math.max(450,+$('b-rythme').value))}
function choisir(t){suivie=(t+N)%N;const T=tables[suivie];lire(false);direct=!T.fin;vueE=T.fin?0:T.ev.length-1;suivre();aRendre=true;cases();table()}
function volet(v){$('banc').dataset.volet=v;for(const b of document.querySelectorAll('.volets button'))b.setAttribute('aria-pressed',b.dataset.volet===v);aRendre=true;scrollTo(0,0)}
// Début du pli (ou de l'étape) précédent ou suivant.
function sauter(d){const T=tables[suivie];if(!T)return;let i=vueE+d;const debut=k=>k<=0||k>=T.ev.length-1||T.ev[k-1].g>=0||T.ev[k].f!==T.ev[k-1].f;while(!debut(i))i+=d;aller(i)}
$('b-lancer').onclick=lancer;
$('b-pause').onclick=()=>{pause=!pause;ouvriers.forEach(w=>w.faire('pauser',pause));boutons();if(pause)etat('En pause. Tu peux revoir les coups déjà joués.')};
$('b-rythme').onchange=()=>{suivre();if(lecture)lire(true)};$('b-zero').onclick=()=>{zero();aRendre=true};
$('b-grille').onclick=e=>{const c=e.target.closest('button');if(!c||!tables.length)return;choisir(+c.dataset.t);if(TEL.matches)volet('partie');else $('b-suivie').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
$('b-frise').oninput=e=>aller(+e.target.value);$('b-avant').onclick=()=>aller(vueE-1);$('b-apres').onclick=()=>aller(vueE+1);$('b-pli-avant').onclick=()=>sauter(-1);$('b-pli-apres').onclick=()=>sauter(1);
$('b-lire').onclick=()=>{const T=tables[suivie];if(!T||!T.ev.length)return;if(lecture)lire(false);else if(direct&&!T.fin){direct=false;suivre()}else{direct=false;if(vueE>=T.ev.length-1)vueE=T.fin?0:vueE;suivre();lire(true)}table()};
$('b-tel').onclick=e=>{const b=e.target.closest('[data-saut]');if(b)choisir(suivie+ +b.dataset.saut)};
for(const b of document.querySelectorAll('.volets button'))b.onclick=()=>volet(b.dataset.volet);
TEL.addEventListener('change',()=>{aRendre=true});
$('b-direct').onclick=()=>{lire(false);direct=true;vueE=tables[suivie]?tables[suivie].ev.length-1:-1;suivre();aRendre=true};
$('b-plis-joues').onclick=e=>{const r=e.target.closest('tr[data-e]');if(r)aller(+r.dataset.e)};
$('b-courbe').onpointermove=e=>{const s=$('b-courbe');if(s.viser){survol=s.viser(e.clientX-s.getBoundingClientRect().left);tracer(survol)}};$('b-courbe').onpointerleave=()=>{survol=-1;tracer()};
function legende(){$('b-legende').innerHTML=BOTS.map((b,k)=>!joueurs.includes(k)?'':`<span style="--c:var(--c${k})"><i${k===5?' class="tirets"':''}></i>${b.nom}</span>`).join('')}legende();
$('b-fiches').innerHTML=BOTS.map((b,k)=>`<div><b>${puce(k)}${b.nom}</b><p class="doux">${b.note}</p></div>`).join('');
// Qui est à table : quatre bots, ou plus, et alors chaque tablée de quatre passe à son tour.
function placer(){$('b-joueurs').innerHTML=BOTS.map((b,k)=>`<button data-j="${k}" aria-pressed="${choix.includes(k)}">${puce(k)}${b.nom}</button>`).join('');const n=choix.length;
 $('b-combien').textContent=n<4?`Encore ${4-n} bot${n<3?'s':''} à choisir.`:n===4?'':`${n} bots choisis : quatre par table, à tour de rôle.`;$('b-lancer').disabled=enCours||n<4;reference()}
$('b-joueurs').onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;const k=+b.dataset.j;choix=choix.includes(k)?choix.filter(x=>x!==k):[...choix,k].sort();placer();$('b-joueurs').querySelector(`[data-j="${k}"]`).focus()};
// La mesure de référence suit le choix des bots à table.
function reference(){const R=P.reference,L=R&&(choix.length===BOTS.length?R.lignes:R.tablees[choix.join('')]);$('b-ref').hidden=!L;if(!L)return;$('b-ref').innerHTML=`<div class="titre"><h2>Mesure de référence</h2><p class="doux">${R.texte}</p></div><table class="ref"><thead><tr><th>Bot</th><th>Points par donne</th><th>Prises réussies</th><th class="large">Donnes</th></tr></thead><tbody>${L.map(l=>`<tr><td>${puce(l.bot)}${BOTS[l.bot].nom}</td><td>${f1(l.points)} ± ${l.marge.toLocaleString('fr-FR',{maximumFractionDigits:1})}</td><td>${pc(l.reussite)} de ${l.prises.toLocaleString('fr-FR')}</td><td class="large">${l.donnes.toLocaleString('fr-FR')}</td></tr>`).join('')}</tbody></table>`}
addEventListener('resize',()=>{aRendre=true});
for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{const v=b.dataset.vue;$('banc').hidden=v!=='banc';$('atelier').hidden=v!=='atelier';document.body.classList.toggle('au-banc',v!=='jeu');for(const e of document.querySelectorAll('.jeu-seul'))e.hidden=v!=='jeu';for(const x of document.querySelectorAll('nav button'))x.setAttribute('aria-pressed',x===b);aRendre=true;scrollTo(0,0)};
grille();classement();cases();tracer();boutons();placer();requestAnimationFrame(boucler);
self.BANC={BOTS,CONTRATS,CIBLE,MONDES,mini,court,pensee,get tables(){return tables},get stats(){return stats},get enCours(){return enCours}};
}
