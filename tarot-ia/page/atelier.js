// Choisir les mains : on compose la main du bot, puis on joue soi-même les places qu'on veut.
{const {carte,nomAct,dessin,ordre,appeler:A}=self.TAROT,{BOTS,CONTRATS,CIBLE,MONDES,mini,puce,pensee}=self.BANC,R=document.getElementById('atelier');
const ZONES=[0,1,2,3,4],TAILLE=[18,18,18,18,6],RANG=['en premier','en deuxième','en troisième','en dernier'],attendre=ms=>new Promise(r=>setTimeout(r,ms));
let place=Array(78).fill(-1),voulu=null,zone=0,qui=[0,-1,-1,-1],parle=0,annonce=0,plisIA=12,mot='';
let S=null,actes=[],graine=[1,1],tourne=0,occupe=false,choix=new Set,avis=null;
const nomDe=s=>qui[s]<0?'Joueur '+(s+1)+' (toi)':BOTS[qui[s]].nom+(qui.filter(b=>b===qui[s]).length>1?' '+(s+1):'');
const nomZone=z=>z===4?'Chien':nomDe(z),compte=z=>place.filter(p=>p===z).length,donneur=()=>(3-parle)%4;
const options=(l,v)=>l.map(([k,n])=>`<option value="${k}"${+k===+v?' selected':''}>${n}</option>`).join('');

// --- Composer la donne ---
function composer(){const reste=compte(-1),b=qui[0];
 const familles=[[0,14],[14,28],[28,42],[42,56],[56,78]].map(([d,f])=>`<div class="a-famille">${Array.from({length:f-d},(_,i)=>d+i).sort((x,y)=>ordre(x)-ordre(y)).map(c=>{const p=place[c],k=carte(c);
  return`<button class="mini ${k.k}${p===zone?' prise':p>=0?' ailleurs':''}" data-c="${c}" aria-pressed="${p===zone}" aria-label="${k.n}${p>=0&&p!==zone?', '+nomZone(p):''}">${k.h}${k.b?`<small>${k.b}</small>`:''}${p>=0&&p!==zone?`<em>${p===4?'ch.':p+1}</em>`:''}</button>`}).join('')}</div>`).join('');
 const m=place.flatMap((p,c)=>p===zone?[c]:[]).sort((x,y)=>ordre(x)-ordre(y));
 R.innerHTML=`<section><div class="titre"><h2>Choisis les cartes</h2><p class="doux">Touche les 18 cartes du bot. Les autres mains sont facultatives : ce qui manque sera tiré au hasard.</p></div>
 <div class="a-haut"><div class="a-zones" role="group" aria-label="Main à remplir">${ZONES.map(z=>`<button data-z="${z}" aria-pressed="${z===zone}" style="--c:${z===4?'var(--gris)':qui[z]<0?'var(--ivoire)':`var(--c${qui[z]})`}"><b>${z===0?'Le bot':z===4?'Chien':'Joueur '+(z+1)}</b><span>${compte(z)}/${TAILLE[z]}</span></button>`).join('')}</div><p class="a-mot" role="status"${mot?'':' hidden'}>${mot}</p></div>
 <div class="a-choisies"><p><b>${z0(zone)}</b> <span class="doux">${m.length?'':'aucune carte pour le moment'}</span></p><div class="minis">${m.map(c=>mini(c)).join('')}</div></div>
 <div class="a-grille">${familles}</div>
 <div class="a-actions"><button class="vide" data-f="hasard">Finir cette main au hasard</button><button class="vide" data-f="vider">Vider cette main</button><button class="vide" data-f="toutvider"${reste===78?' disabled':''}>Tout vider</button></div></section>
 <section><div class="titre"><h2>Qui joue ?</h2></div><div class="a-regles">
 ${[0,1,2,3].map(s=>`<label>${s?'Joueur '+(s+1):'Le bot'} <select data-q="${s}">${options([...(s?[[-1,'Moi']]:[]),...BOTS.map((x,i)=>[i,x.nom])],qui[s])}</select></label>`).join('')}
 <label>Le bot parle <select data-r="parle">${options(RANG.map((x,i)=>[i,x]),parle)}</select></label>
 <label>Enchères <select data-r="annonce">${options([[0,'chacun parle à son tour'],[79,'le bot prend une petite'],[80,'le bot prend une garde'],[81,'le bot prend une garde sans'],[82,'le bot prend une garde contre']],annonce)}</select></label>
 ${qui.includes(0)?`<label>Notre IA réfléchit <select data-r="plisIA">${options([[0,'d\'instinct (rapide)'],[9,'sur les 9 derniers plis'],[12,'sur les 12 derniers plis'],[18,'sur toute la donne (lent)']],plisIA)}</select></label>`:''}</div></section>
 <p class="a-lancer"><button class="fort" data-f="lancer">Jouer cette donne</button></p>`}
const z0=z=>z===0?'La main du bot':z===4?'Le chien':'La main du joueur '+(z+1);
function completer(z){const l=place.flatMap((p,c)=>p<0?[c]:[]);while(compte(z)<TAILLE[z]&&l.length)place[l.splice(Math.random()*l.length|0,1)[0]]=z}

// --- Jouer ---
const pli=()=>{const c=actes.filter(x=>x.f===3),k=c.length%4;return k?{c:c.slice(-k)}:c.length?{c:c.slice(-4),g:S.entameur}:{c:[]}};
async function poser(){await A('bancPoser',0,place,...graine,donneur());for(const x of actes)await A('bancAgir',0,x.a);S=await A('bancEtat',0)}
async function noter(a,x){actes.push({a,s:S.tour,f:S.phase,...x});S=await A('bancEtat',0)}
// Les places tenues par un bot jouent jusqu'à la prochaine décision de l'utilisateur.
async function avancer(){const p=++tourne;for(;;){const s=S.tour,b=qui[s],force=S.phase===0&&annonce?(s===0?annonce:78):0;
  occupe=S.phase<4&&(b>=0||!!force);dessiner();if(!occupe)return;const t=Date.now();
  if(force){await A('bancAgir',0,force);if(p!==tourne)return;await noter(force,{});continue}
  const e=await A('bancJouer',0,b,plisIA,MONDES);if(p!==tourne)return;const f=S.phase;if(f===3||f===0)await attendre(Math.max(0,500-(Date.now()-t)));if(p!==tourne)return;await noter(e.a,{e});if(p!==tourne)return}}
async function jouer(l){if(occupe)return;occupe=true;avis=null;const g=actes.length,p=tourne;for(const a of l){const bon=await A('bancAgir',0,a);if(p!==tourne)return;if(!bon)break;await noter(a,{moi:g});if(p!==tourne)return}choix.clear();avancer()}
async function reculer(){tourne++;occupe=true;while(actes.length&&actes[actes.length-1].moi==null)actes.pop();if(!actes.length)return recommencer();const g=actes[actes.length-1].moi;while(actes.length&&actes[actes.length-1].moi===g)actes.pop();avis=null;choix.clear();await poser();avancer()}
async function recommencer(){tourne++;occupe=true;actes=[];avis=null;choix.clear();graine=[...crypto.getRandomValues(new Uint32Array(2))];await poser();avancer()}
async function lancer(){voulu=[...place];for(const z of ZONES)completer(z);mot='';R.innerHTML='<p>Distribution…</p>';await recommencer();scrollTo(0,0)}
async function demander(b){const p=tourne;avis={b};dessiner();await A('bancCopier',0,1);const e=await A('bancJouer',1,b,plisIA,MONDES);if(p!==tourne)return;avis={b,e};dessiner()}

const role=s=>{const l=[];if(S.phase===0||S.preneur<0)l.push(S.encheres[s]<0?(S.donneur===s?'donneur':''):CONTRATS[S.encheres[s]]);else l.push(S.preneur===s?'preneur, '+CONTRATS[S.contrat].toLowerCase():'défense');if(S.poignee[s])l.push('poignée');if(S.phase===4&&S.preneur>=0)l.push(`<b>${S.scores[s]>0?'+':''}${S.scores[s]}</b>`);return l.filter(Boolean).join(' · ')};
const points=x=>x.toLocaleString('fr-FR');
function titre(){if(S.phase===4)return S.preneur<0?'Tout le monde passe':`${nomDe(S.preneur)} ${S.points>=CIBLE[S.bouts]?'réussit':'chute'} : ${S.points} points pour ${CIBLE[S.bouts]}`;
 return S.phase===0?'Enchères':S.phase===1?'Écart':S.phase===2?'Poignée':`Pli ${S.no_pli+1} · attaque ${points(S.demi/2)} points sur ${CIBLE[S.bouts_att]}`}
// L'écart : jamais un roi ni un bout ; des atouts seulement si les couleurs ne suffisent pas.
function ecartables(){const m=S.mains[S.tour],l=m.filter(c=>c<56&&c%14!==13);return l.length>=6?l:l.concat(m.filter(c=>c>56&&c<76))}
function plateau(){if(S.phase===4)return'<p><b>Donne terminée.</b></p>';const n=nomDe(S.tour);
 if(occupe)return`<p>${qui[S.tour]>=0&&!(S.phase===0&&annonce)?n+(S.phase===1?' fait son écart…':' réfléchit…'):'…'}</p>`;
 if(S.phase===0)return`<p><b>${n}</b>, que dis-tu ?</p><div class="a-actions">${S.legales.map(a=>`<button data-a="${a}"${a>78?' class="fort"':''}>${CONTRATS[a-78]}</button>`).join('')}</div>`;
 if(S.phase===2)return`<p><b>${n}</b> a une poignée.</p><div class="a-actions"><button class="fort" data-a="84">La montrer</button><button data-a="83">La taire</button></div>`;
 const l=(S.phase===1?ecartables():S.legales).sort((x,y)=>ordre(x)-ordre(y));
 return`<p><b>${n}</b>, ${S.phase===1?'écarte six cartes.':l.length>1?'choisis une carte.':'une seule carte possible.'}</p><div class="a-main">${l.map(c=>dessin(c,choix.has(c)?'choisie':'','button',`data-${S.phase===1?'e':'a'}="${c}" aria-pressed="${choix.has(c)}"`)).join('')}</div>${S.phase===1?`<div class="a-actions"><button class="fort" data-f="ecarter"${choix.size===6?'':' disabled'}>Valider l'écart (${choix.size}/6)</button></div>`:''}`}
function dessiner(){const P=pli(),T={noms:[0,1,2,3].map(nomDe),bots:qui},d=[...actes].reverse().find(x=>x.e),fini=S.phase===4;
 const rangs=[0,1,2,3].map(s=>{const x=P.c.find(q=>q.s===s),m=[...S.mains[s]].sort((x,y)=>ordre(x)-ordre(y));
  return`<div class="t-rang${S.tour===s&&!fini?' trait':''}" style="--c:${qui[s]<0?'var(--ivoire)':`var(--c${qui[s]})`}"><div class="t-pose">${x?mini(x.a,P.g===s?'prend':''):'<span class="vide"></span>'}</div><div><header><b>${nomDe(s)}</b><span>${role(s)}${x&&x===P.c[0]&&!fini?' · entame':''}</span></header><div class="t-main${m.length>18?' large':''}">${m.map(c=>`<span>${mini(c)}</span>`).join('')}</div></div></div>`}).join('');
 let pense='';if(avis)pense=avis.e?pensee({...T,bots:qui.map((b,s)=>s===avis.e.s?avis.b:b),noms:T.noms.map((n,s)=>s===avis.e.s?BOTS[avis.b].nom:n)},avis.e):`<p>${BOTS[avis.b].nom} réfléchit…</p>`;
 else if(d)pense=pensee(T,d.e);else pense='<h3>Ce que pense le bot</h3><p class="doux">Ses raisons s\'affichent ici dès qu\'il joue.</p>';
 if(!fini&&!occupe&&!avis&&S.phase!==1&&S.legales.length>1)pense+=`<label class="a-demande">À la place de ${nomDe(S.tour).replace(' (toi)','')}, que jouerait <select data-r="conseil"><option value="">…</option>${BOTS.map((b,i)=>`<option value="${i}">${b.nom}</option>`).join('')}</select></label>`;
 const garni=(t,l)=>l.length?`<div><b>${t}</b><div class="minis">${[...l].sort((x,y)=>ordre(x)-ordre(y)).map(c=>mini(c)).join('')}</div></div>`:'';
 R.innerHTML=`<div class="a-jeu"><section class="a-table"><h2 class="a-titre">${titre()}</h2><div class="a-rangs">${rangs}</div><div class="a-plateau${fini?' fini':''}" aria-live="polite">${plateau()}</div>
 <div class="a-actions"><button class="vide" data-f="reculer"${actes.some(x=>x.moi!=null)?'':' disabled'}>Annuler mon coup</button><button class="${fini?'fort':'vide'}" data-f="recommencer">Rejouer cette donne</button><button class="vide" data-f="retour">Changer les cartes</button></div></section>
 <div class="a-cote"><div class="pense">${pense}</div>${S.phase>0&&S.preneur>=0?`<div class="a-restes">${garni(S.contrat>2?'Chien, jamais montré aux joueurs':'Chien',S.chien)}${S.contrat>2?'':garni('Écart',S.ecart)}</div>`:''}</div></div>`}

R.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset;
 if(D.z!=null){zone=+D.z;mot='';composer()}
 else if(D.a!=null)jouer([+D.a]);
 else if(D.e!=null){const c=+D.e;choix.has(c)?choix.delete(c):choix.size<6&&choix.add(c);dessiner()}
 else if(D.f==='ecarter')jouer([...choix].sort((x,y)=>x-y));
 else if(D.f==='lancer')lancer();else if(D.f==='reculer')reculer();else if(D.f==='recommencer')recommencer();
 else if(D.f==='retour'){tourne++;S=null;if(voulu)place=voulu;voulu=null;composer();scrollTo(0,0)}
 else if(D.f==='hasard'){completer(zone);mot='';composer()}
 else if(D.f==='vider'||D.f==='toutvider'){place=place.map(p=>D.f==='toutvider'||p===zone?-1:p);mot='';composer()}
 else if(D.c!=null){const c=+D.c;mot='';if(place[c]===zone)place[c]=-1;else if(compte(zone)>=TAILLE[zone])mot=`${z0(zone)} est complète : retire une carte pour en changer.`;else place[c]=zone;composer();R.querySelector(`[data-c="${c}"]`).focus({preventScroll:true})}};
R.onchange=e=>{const D=e.target.dataset,v=+e.target.value;if(D.q!=null){qui[D.q]=v;composer()}else if(D.r==='conseil'){if(e.target.value!=='')demander(v)}
 else if(D.r==='parle')parle=v;else if(D.r==='annonce')annonce=v;else if(D.r==='plisIA')plisIA=v};
composer();
self.ATELIER={get etat(){return S},get actes(){return actes},get occupe(){return occupe},get place(){return place}}}
