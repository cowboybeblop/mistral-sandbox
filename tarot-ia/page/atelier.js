// Choisir les cartes : la main du bot d'un côté ; de l'autre, toi, qui poses la carte que tu veux
// pour chaque joueur. Les mains qu'on ne remplit pas restent libres jusqu'à la fin de la donne.
{const {carte,dessin,ordre,appeler:A}=self.TAROT,{BOTS,CONTRATS,CIBLE,MONDES,mini,court,pensee}=self.BANC,R=document.getElementById('atelier');
const ZONES=[0,1,2,3,4],TAILLE=[18,18,18,18,6],SIEGES=['Le bot','Droite','En face','Gauche','Chien'],LONG=['Le bot','Le joueur de droite',"Le joueur d'en face",'Le joueur de gauche'],MAINS=['La main du bot','La main du joueur de droite',"La main du joueur d'en face",'La main du joueur de gauche','Le chien'],SIGNES=['♠','♥','♣','♦'],INITIALES=['bot','D','F','G','ch.'];
const attendre=ms=>new Promise(r=>setTimeout(r,ms)),hasard=l=>l[Math.random()*l.length|0],trier=l=>[...l].sort((x,y)=>ordre(x)-ordre(y)),tas=c=>c>=56?4:c/14|0;
// `place` : ce qu'on sait de la donne, carte par carte (0 à 3 les joueurs, 4 le chien, -1 inconnu).
let place=Array(78).fill(-1),voulu=null,depart=null,finale=null,zone=0,qui=[0,-1,-1,-1],donneur=3,annonce=0,plisIA=12,mot='';
// `S` : la partie du moteur, qui prête des mains aux joueurs inconnus. `L` : ce qui est sûr et ce qu'on peut poser.
let S=null,L=null,actes=[],graine=[1,1],tourne=0,occupe=false,choix=new Set,avis=null,amoi=false,saisie='',garde=null;
// L'écart que le bot propose, et le dernier chien choisi, pour ne pas le ressaisir en rejouant.
let propose=null,dernier=[];
const compte=z=>place.filter(p=>p===z).length,options=(l,v)=>l.map(([k,n])=>`<option value="${k}"${+k===+v?' selected':''}>${n}</option>`).join('');
const nomDe=s=>qui[s]<0?SIEGES[s]:BOTS[qui[s]].nom+(qui.filter(b=>b===qui[s]).length>1?' '+(s+1):''),sujet=s=>qui[s]<0?LONG[s]:nomDe(s);
const teinte=s=>s===4?'var(--gris)':qui[s]<0?'var(--ivoire)':`var(--c${qui[s]})`;

// --- Garder la partie, au cas où le téléphone ferme la page ---
const coder=l=>l&&l.map(p=>p+1).join(''),decoder=s=>s&&[...s].map(x=>x-1);
const photo=()=>({place:coder(place),voulu:coder(voulu),depart:coder(depart),qui:[...qui],donneur,annonce,plisIA,graine,actes:actes.map(x=>({...x,avant:coder(x.avant)}))});
function sauver(){try{localStorage.tarotAtelier=JSON.stringify({table:{place:coder(place),qui,donneur,annonce,plisIA},partie:S?photo():garde})}catch{}}
try{const g=JSON.parse(localStorage.tarotAtelier||'null');if(g){({qui,donneur,annonce,plisIA}=g.table);garde=g.partie;place=decoder(garde&&garde.place===g.table.place?garde.voulu:g.table.place)}}catch{}
async function reprendre(){const g=garde;garde=null;finale=null;avis=null;propose=null;amoi=false;saisie='';choix.clear();[place,voulu,depart]=[g.place,g.voulu,g.depart].map(decoder);({qui,donneur,annonce,plisIA,graine}=g);actes=g.actes.map(x=>({...x,avant:decoder(x.avant)}));tourne++;R.innerHTML='<p>Reprise…</p>';await poser();await lire();avancer()}

// --- Composer la donne ---
const familles=(l,f)=>[0,1,2,3,4].map(t=>{const m=trier(l.filter(c=>tas(c)===t));return m.length?`<div class="a-famille">${m.map(f).join('')}</div>`:''}).join('');
const bouton=(c,k,x,plus='')=>{const d=carte(c);return`<button class="mini ${d.k}${k}" ${x} aria-label="${d.n}${plus}">${d.h}${d.b?`<small>${d.b}</small>`:''}`};
function composer(){const m=trier(place.flatMap((p,c)=>p===zone?[c]:[])),manque=ZONES.slice(0,4).filter(z=>qui[z]>=0&&compte(z)<18);
 R.innerHTML=`${garde?'<p class="a-reprise"><button class="fort" data-f="reprendre">Reprendre la partie commencée</button></p>':''}<section><div class="titre"><h2>Choisis les cartes</h2><p class="doux">Donne ses 18 cartes au bot. Laisse les autres mains vides : pendant la partie, tu poseras la carte que tu veux pour chaque joueur.</p></div>
 <div class="a-haut"><div class="a-zones" role="group" aria-label="Main à remplir">${ZONES.map(z=>{const n=compte(z);return`<button data-z="${z}" aria-pressed="${z===zone}" style="--c:${teinte(z)}"><b>${SIEGES[z]}</b><span>${n||(z<4&&qui[z]>=0)?`${n}/${TAILLE[z]}`:'libre'}</span></button>`}).join('')}</div><p class="a-mot" role="status"${mot?'':' hidden'}>${mot}</p></div>
 <div class="a-choisies"><p><b>${MAINS[zone]}</b> <span class="doux">${m.length?'':zone===4?"Libre : on te le demandera après les enchères.":qui[zone]>=0?'Touche ses cartes ci-dessous.':'Libre : tu choisiras ses cartes en jouant.'}</span></p>${m.length?`<div class="minis">${m.map(c=>mini(c)).join('')}</div>`:''}</div>
 <div class="a-grille">${familles([...place.keys()],c=>{const p=place[c],la=p>=0&&p!==zone;return bouton(c,p===zone?' prise':la?' ailleurs':'',`data-c="${c}" aria-pressed="${p===zone}"`,la?', '+SIEGES[p]:'')+(la?`<em>${INITIALES[p]}</em>`:'')+'</button>'})}</div>
 <div class="a-actions"><button class="vide" data-f="hasard">Finir cette main au hasard</button><button class="vide" data-f="vider"${m.length?'':' disabled'}>Vider cette main</button><button class="vide" data-f="tout">Tout distribuer au hasard</button><button class="vide" data-f="toutvider"${place.some(p=>p>=0)?'':' disabled'}>Tout vider</button></div></section>
 <section><div class="titre"><h2>Autour de la table</h2></div><div class="a-regles">
 ${[0,1,2,3].map(s=>`<label>${SIEGES[s]} <select data-q="${s}">${options([...(s?[[-1,'Moi']]:[]),...BOTS.map((x,i)=>[i,x.nom])],qui[s])}</select></label>`).join('')}
 <label>Qui a distribué <select data-r="donneur">${options([0,1,2,3].map(s=>[s,SIEGES[s]+(s===3?' (le bot commence)':'')]),donneur)}</select></label>
 <label>Enchères <select data-r="annonce">${options([[0,'chacun parle à son tour'],[79,'le bot prend une petite'],[80,'le bot prend une garde'],[81,'le bot prend une garde sans'],[82,'le bot prend une garde contre']],annonce)}</select></label>
 ${qui.includes(0)?`<label>Notre IA réfléchit <select data-r="plisIA">${options([[0,"d'instinct (rapide)"],[9,'sur les 9 derniers plis'],[12,'sur les 12 derniers plis'],[18,'sur toute la donne (lent)']],plisIA)}</select></label>`:''}</div></section>
 <div class="a-lancer">${manque.length?`<p class="doux">${manque.map(z=>`${nomDe(z)} : ${18-compte(z)} carte${compte(z)<17?'s':''} à choisir`).join(', ')}. Ce qui manque à un bot sera tiré au hasard.</p>`:''}<button class="fort" data-f="lancer">Jouer cette donne</button></div>`;sauver()}
// Complète au hasard les mains `zones` d'une copie de `l`.
function remplir(l,zones){const n=[...l],r=n.flatMap((p,c)=>p<0?[c]:[]);for(const z of zones)for(let k=TAILLE[z]-n.filter(p=>p===z).length;k>0&&r.length;k--)n[r.splice(Math.random()*r.length|0,1)[0]]=z;return n}

// --- La partie : `actes` garde tout ce qui s'est passé, pour revenir en arrière ---
const su=()=>place.map(p=>p<0?255:p),ecartSu=()=>+!actes.some(x=>x.t==='ecart'&&!x.l);
async function lire(){S=await A('bancEtat',0);L=S.phase===2||S.phase===3?await A('bancLibre',0,su(),ecartSu()):null}
async function appliquer(x){
 if(x.t==='chien')return 1;
 if(x.t==='libre')return A('bancForcer',0,su(),ecartSu(),x.a);
 if(x.t==='montre'){const l=su();for(const c of x.l)l[c]=(l[c]===255?x.s:l[c])|16;return A('bancMontrer',0,l,ecartSu())}
 if(x.t==='ecart'&&!x.l){for(let i=0;i<6;i++){const l=(await A('bancEtat',0)).legales.filter(c=>c<56);if(!l.length)return 0;await A('bancAgir',0,hasard(l))}return 1}
 for(const a of x.l||[x.a])if(!await A('bancAgir',0,a))return 0;return 1}
async function poser(l=remplir(place,ZONES)){await A('bancPoser',0,l,...graine,donneur);for(const x of actes)if(!await appliquer(x))return 0;return 1}
// Les places tenues par un bot jouent jusqu'à la prochaine décision de l'utilisateur.
async function avancer(){const p=++tourne;for(;;){if(S.phase===4&&S.preneur>=0&&!finale){occupe=true;await finir();if(p!==tourne)return}
  const s=S.tour,b=qui[s],force=S.phase===0&&annonce?(s===0?annonce:78):0;
  if(chienAttendu()){const l=place.flatMap((p,c)=>p===4?[c]:[]);choix=new Set(dernier.length?dernier.filter(c=>auChien().includes(c)):l)}
  else if(S.phase===1&&b>=0){occupe=true;dessiner();const l=[];let e;await A('bancCopier',0,1);do{e=await A('bancJouer',1,b,plisIA,MONDES);l.push(e.a)}while(e.phase===1);if(p!==tourne)return;propose=l;choix=new Set(l)}
  occupe=S.phase!==1&&S.phase<4&&!chienAttendu()&&!!(force||b>=0&&!amoi);sauver();dessiner();if(!occupe)return;const t=Date.now(),x={t:'agir',a:force,s,f:S.phase,avant:place};
  if(force)await A('bancAgir',0,force);
  else{const l=L;x.e=await A('bancJouer',0,b,plisIA,MONDES);x.a=x.e.a;if(p!==tourne)return;
   // La vérité que montre l'encadré ne vaut que pour les cartes dont on connaît la place.
   for(const c of x.e.croit||[])c[1]=l.sures.findIndex(m=>m.includes(c[0]));
   if(x.f===3||x.f===0)await attendre(Math.max(0,500-(Date.now()-t)))}
  if(p!==tourne)return;actes.push(x);await lire();if(p!==tourne)return}}
// Une décision de l'utilisateur ; `n` : ce qu'elle apprend sur la donne.
async function agir(x,n=null){if(occupe)return;occupe=true;avis=null;mot='';const p=tourne,avant=place;if(n)place=n;
 actes.push({...x,s:S.tour,f:S.phase,avant,moi:true});const bon=x.t==='chien'||x.t==='ecart'?await poser():await appliquer(actes[actes.length-1]);if(p!==tourne)return;
 if(!bon){actes.pop();place=avant;mot='Ce choix est impossible ici.';await poser()}else{amoi=false;saisie=''}
 if(p!==tourne)return;choix.clear();propose=null;await lire();if(p===tourne)avancer()}
async function revenir(n,main){const x=actes[n];tourne++;occupe=true;const p=tourne;finale=null;avis=null;propose=null;mot='';saisie='';choix.clear();amoi=main;place=x.avant;actes=actes.slice(0,n);await poser();await lire();if(p===tourne)avancer()}
function annuler(){let n=actes.length-1;while(n>=0&&!actes[n].moi)n--;if(n>=0)revenir(n,actes[n].t!=='chien'&&qui[actes[n].s]>=0)}
async function recommencer(){const p=++tourne;occupe=true;place=depart;actes=[];finale=null;avis=null;propose=null;amoi=false;mot='';saisie='';choix.clear();graine=[...crypto.getRandomValues(new Uint32Array(2))];await poser();await lire();if(p===tourne)avancer()}
async function lancer(){garde=null;dernier=[];voulu=place;depart=remplir(place,ZONES.filter(z=>z<4&&qui[z]>=0));R.innerHTML='<p>Distribution…</p>';await recommencer();scrollTo(0,0)}
const posees=()=>actes.flatMap((x,n)=>x.f>1&&x.f<4&&x.a<78?[{...x,n}]:[]);
// Tout est joué, donc tout est connu : on refait la donne avec les vraies mains pour la compter juste.
async function finir(){const l=Array(78).fill(-1);for(const x of posees())l[x.a]=x.s;for(const c of S.chien)l[c]=4;for(const c of S.ecart)if(l[c]<0)l[c]=S.preneur;
 const [p,a]=[place,actes];place=l;actes=a.map(x=>x.t==='ecart'&&!x.l?{...x,l:[...S.ecart]}:x);const bon=await poser(l);if(bon)S=await A('bancEtat',0);place=p;actes=a;finale=l}
async function demander(b){const p=tourne;avis={b};dessiner();await A('bancCopier',0,1);const e=await A('bancJouer',1,b,plisIA,MONDES);if(p!==tourne)return;for(const c of e.croit||[])c[1]=L.sures.findIndex(m=>m.includes(c[0]));avis={b,e};dessiner()}

// --- Ce qu'on sait à l'instant ---
// Le chien se choisit une fois le contrat connu, avant l'écart et la première carte.
const chienAttendu=()=>S.phase>0&&S.phase<4&&!actes.some(x=>x.t==='chien'||x.f>0);
// Toutes les cartes peuvent y être, sauf la main donnée au bot et celle du bot qui prend.
const auChien=()=>place.flatMap((p,c)=>p===0||p===S.preneur&&qui[p]>=0?[]:[c]);
// Une carte prise à une main complète y est remplacée par une carte sortie du chien.
function avecChien(l){const n=[...place],pleines=[0,1,2,3].filter(s=>compte(s)===18),sorties=place.flatMap((p,c)=>p===4&&!l.includes(c)?[c]:[]);for(const c of sorties)n[c]=-1;
 for(const c of l){const p=n[c];n[c]=4;if(pleines.includes(p)&&sorties.length)n[sorties.pop()]=p}return remplir(n,[0,1,2,3].filter(s=>qui[s]>=0))}
function connues(s){if(S.phase===4)return[];if(L)return L.sures[s];return place.flatMap((p,c)=>(p===s||p===4&&S.phase===1&&s===S.preneur&&!chienAttendu())&&!S.ecart.includes(c)?[c]:[])}
const complet=s=>connues(s).length===S.mains[s].length;
const demi=c=>c<56?[9,7,5,3][13-c%14]||1:c===56||c>75?9:1,points=x=>x.toLocaleString('fr-FR');
const role=s=>{const l=[];if(S.phase===0||S.preneur<0)l.push(S.encheres[s]<0?(S.donneur===s?'a distribué':''):CONTRATS[S.encheres[s]].toLowerCase());else l.push(S.preneur===s?'prend, '+CONTRATS[S.contrat].toLowerCase():'défense');if(S.poignee[s])l.push('poignée');if(S.phase===4&&S.preneur>=0)l.push(`<b>${S.scores[s]>0?'+':''}${S.scores[s]}</b>`);
 if(S.phase<4){const n=S.mains[s].length-connues(s).length;if(n&&!chienAttendu())l.push(n+(n>1?' libres':' libre'))}return l.filter(Boolean).join(' · ')};
function titre(){if(S.phase===4)return S.preneur<0?'Tout le monde passe':`${sujet(S.preneur)} ${S.points>=CIBLE[S.bouts]?'réussit':'chute'} : ${points(S.points)} points pour ${CIBLE[S.bouts]}`;
 if(S.phase===0)return'Enchères';if(chienAttendu())return'Le chien';if(S.phase===1)return'Écart';
 // L'écart du preneur ne se compte que si on le connaît.
 const cache=S.contrat<4&&!(S.contrat<3?ecartSu():compte(4)===6)?S.ecart:[],d=S.demi-cache.reduce((t,c)=>t+demi(c),0),b=S.bouts_att-cache.filter(c=>c===56||c>75).length;
 return`Pli ${S.no_pli+1} · attaque ${points(d/2)} points sur ${CIBLE[b]}${cache.length?(S.contrat<3?', sans son écart':', sans le chien'):''}`}
// L'écart : jamais un roi ni un bout ; des atouts seulement si les couleurs ne suffisent pas.
function ecartables(){const m=connues(S.tour),l=m.filter(c=>c<56&&c%14!==13);return l.length>=6?l:l.concat(m.filter(c=>c>56&&c<76))}
const cocher=(l,chez=()=>-1)=>`<div class="a-grille">${familles(l,c=>bouton(c,choix.has(c)?' prise':'',`data-e="${c}" aria-pressed="${choix.has(c)}"`)+(chez(c)>0&&chez(c)<4?`<em>${INITIALES[chez(c)]}</em>`:'')+'</button>')}</div>`;
// Les cartes qu'un joueur inconnu peut poser, rangées selon ce que ça dit de sa main.
function groupes(l){const t=S.pli.find(c=>c!==77),d=t==null?5:tas(t),haut=Math.max(0,...S.pli.filter(c=>c>=56&&c<77)),at=c=>c>=56&&c<77,r=[];
 if(d===5)r.push(['',l.filter(c=>c<77)]);
 else{if(d<4)r.push([`Il fournit ${SIGNES[d]}`,l.filter(c=>tas(c)===d)]);const plus=d<4?`Il n'a plus de ${SIGNES[d]}`:'';
  r.push([d<4?`${plus} : il coupe`:'Il monte',l.filter(c=>at(c)&&c>haut)],[(d<4?plus+' : il coupe en dessous':'Il joue en dessous')+`, donc rien au-dessus du ${haut-55}`,l.filter(c=>at(c)&&c<haut)],[(d<4?plus+" ni d'atout":"Il n'a plus d'atout")+' : il se défausse',l.filter(c=>c<56&&tas(c)!==d)])}
 r.push(['Excuse',l.filter(c=>c===77)]);
 return r.filter(g=>g[1].length).map(([n,m])=>`<div class="a-groupe">${n?`<h3>${n}</h3>`:''}${familles(m,c=>bouton(c,'',`data-p="${c}"`)+'</button>')}</div>`).join('')}
function plateau(){const s=S.tour,n=sujet(s);
 if(S.phase===4)return'<p><b>Donne terminée.</b></p>';
 if(chienAttendu()){const vu=S.contrat<3,l=auChien(),pris=l.some(c=>place[c]>0&&place[c]<4);return`<p><b>${sujet(S.preneur)}</b> prend : ${CONTRATS[S.contrat].toLowerCase()}. Quelles cartes dans le chien&nbsp;?${vu?'':' Personne ne le verra avant la fin.'}</p>${pris?'<p class="doux">Une lettre indique le joueur qui a déjà la carte : si tu la prends, elle sera remplacée dans sa main.</p>':''}${cocher(l,c=>place[c])}<div class="a-actions colle"><button class="fort" data-f="chien"${choix.size===6?'':' disabled'}>Valider le chien (${choix.size}/6)</button><button class="vide" data-f="chienhasard">Au hasard</button>${vu?'':'<button class="vide" data-f="chieninconnu">Chien inconnu, continuer</button>'}</div>`}
 if(occupe)return`<p>${qui[s]>=0&&!(S.phase===0&&annonce)?n+(S.phase===1?' fait son écart…':' réfléchit…'):'…'}</p>`;
 const rendre=amoi&&qui[s]>=0?`<button class="vide" data-f="rendre">Laisser ${n} choisir</button>`:'';
 if(S.phase===0)return`<p><b>${n}</b>, que dit-il&nbsp;?</p><div class="a-actions">${S.legales.map(a=>`<button data-a="${a}"${a>78?' class="fort"':''}>${CONTRATS[a-78]}</button>`).join('')}${rendre}</div>`;
 if(S.phase===1){const sait=complet(s),inconnu=qui[s]<0?`<button class="${sait||saisie?'vide':'fort'}" data-f="ecartinconnu">Écart inconnu, continuer</button>`:'';
  if(!sait&&saisie!=='ecart')return`<p><b>${n}</b> fait son écart.</p><div class="a-actions">${inconnu}<button class="vide" data-f="saisir" data-v="ecart">Je connais son écart</button></div>`;
  const l=sait?ecartables():place.flatMap((p,c)=>(p<0||p===4||p===s)&&c<56&&c%14!==13?[c]:[]);
  return`<p>${propose?`<b>${n}</b> propose l'écart coché. Change-le si tu veux.`:`<b>${n}</b>, quelles cartes à l'écart&nbsp;?`}</p>${cocher(l)}<div class="a-actions colle"><button class="fort" data-f="ecarter"${choix.size===6?'':' disabled'}>Valider l'écart (${choix.size}/6)</button>${inconnu}${propose&&String([...choix].sort())!==String([...propose].sort())?`<button class="vide" data-f="proposition">Revenir à sa proposition</button>`:''}</div>`}
 if(S.phase===2&&complet(s))return`<p><b>${n}</b> a une poignée.</p><div class="a-actions"><button class="fort" data-a="84">La montrer</button><button data-a="83">La taire</button>${rendre}</div>`;
 const at=L.avoir.filter(c=>c>=56);
 if(saisie==='montre')return`<p><b>${n}</b> montre une poignée : 10, 13 ou 15 atouts, Excuse comprise.</p>${cocher(at)}<div class="a-actions colle"><button class="fort" data-f="montrer"${[10,13,15].includes(choix.size)?'':' disabled'}>Valider la poignée (${choix.size})</button><button class="vide" data-f="saisir" data-v="">Annuler</button></div>`;
 const l=trier(L.cartes);
 return`<p><b>${n}</b> ${l.length>1?'joue quelle carte&nbsp;?':'ne peut plus jouer que cette carte.'}</p>${complet(s)?`<div class="a-main">${l.map(c=>dessin(c,'','button',`data-p="${c}"`)).join('')}</div>`:groupes(l)}
 ${rendre||S.no_pli===0&&!S.poignee[s]&&!complet(s)&&at.length>9?`<div class="a-actions">${rendre||'<button class="vide" data-f="saisir" data-v="montre">Il montre une poignée</button>'}</div>`:''}`}
function plis(){const l=posees();if(!l.length)return'';const t=[];for(let i=0;i<l.length;i+=4)t.push(l.slice(i,i+4));
 return`<div class="a-histoire"><h3>Les plis</h3><p class="doux">Touche une carte pour revenir à ce moment et la changer.</p><table class="plis"><thead><tr><th></th>${[0,1,2,3].map(s=>`<th>${nomDe(s)}</th>`).join('')}</tr></thead><tbody>${t.map((p,i)=>{const g=t[i+1]?t[i+1][0].s:p.length===4?S.entameur:-1;return`<tr><th>${i+1}</th>${[0,1,2,3].map(s=>{const x=p.find(q=>q.s===s);return`<td class="${g===s?'prend ':''}${x&&x===p[0]?'entame':''}">${x?`<button data-n="${x.n}" aria-label="Pli ${i+1}, ${nomDe(s)}, ${carte(x.a).n} : revenir ici">${court(x.a)}</button>`:''}</td>`}).join('')}</tr>`}).join('')}</tbody></table></div>`}
function dessiner(){const fini=S.phase===4,l=posees(),k=l.length%4,P=k?l.slice(-k):l.slice(-4),gagne=k?-1:S.entameur,T={noms:[0,1,2,3].map(nomDe),bots:qui},d=[...actes].reverse().find(x=>x.e);
 const rangs=[0,1,2,3].map(s=>{const x=P.find(q=>q.s===s),m=trier(connues(s));
  return`<div class="t-rang${S.tour===s&&!fini?' trait':''}" style="--c:${teinte(s)}"><div class="t-pose">${x?mini(x.a,gagne===s?'prend':''):'<span class="vide"></span>'}</div><div><header><b>${nomDe(s)}</b><span>${role(s)}${x&&x===P[0]&&!fini?' · entame':''}</span></header>${m.length?`<div class="t-main${m.length>18?' large':''}">${m.map(c=>`<span>${mini(c)}</span>`).join('')}</div>`:''}</div></div>`}).join('');
 let pense='';if(avis)pense=avis.e?pensee({...T,bots:qui.map((b,s)=>s===avis.e.s?avis.b:b),noms:T.noms.map((n,s)=>s===avis.e.s?BOTS[avis.b].nom:n)},avis.e):`<p>${BOTS[avis.b].nom} réfléchit…</p>`;
 else if(d&&qui[d.s]>=0)pense=pensee(T,d.e);else pense='<h3>Ce que pense le bot</h3><p class="doux">Ses raisons s\'affichent ici dès qu\'il joue.</p>';
 if(!fini&&!occupe&&!avis&&S.phase!==1&&!chienAttendu()&&complet(S.tour)&&(S.phase===3?L.cartes:S.legales).length>1)pense+=`<label class="a-demande">À la place de ${nomDe(S.tour)}, que jouerait <select data-r="conseil"><option value="">…</option>${BOTS.map((b,i)=>`<option value="${i}">${b.nom}</option>`).join('')}</select></label>`;
 const garni=(t,l)=>l.length?`<div><b>${t}</b><div class="minis">${trier(l).map(c=>mini(c)).join('')}</div></div>`:'',pris=S.preneur>=0&&S.phase>0&&!chienAttendu();
 R.innerHTML=`<div class="a-jeu"><section class="a-table"><h2 class="a-titre">${titre()}</h2><div class="a-rangs">${rangs}</div><div class="a-plateau${fini?' fini':''}" aria-live="polite">${mot?`<p class="a-mot">${mot}</p>`:''}${plateau()}</div>
 <div class="a-actions"><button class="vide" data-f="annuler"${actes.some(x=>x.moi)?'':' disabled'}>Annuler mon coup</button><button class="${fini?'fort':'vide'}" data-f="recommencer">Rejouer cette donne</button>${fini&&finale?'<button class="vide" data-f="garder">Garder les quatre mains</button>':''}<button class="vide" data-f="retour">Changer les cartes</button></div>${plis()}</section>
 <div class="a-cote"><div class="pense">${pense}</div>${pris?`<div class="a-restes">${S.contrat<3?garni('Chien',S.chien)+(ecartSu()||fini?garni('Écart',S.ecart):''):compte(4)===6||fini?garni('Chien, jamais montré aux joueurs',S.chien):''}</div>`:''}</div></div>`}

R.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const D=b.dataset,s=S&&S.tour;
 const prendre=(l,p)=>place.map((x,c)=>x<0&&l.includes(c)?p:x);
 if(D.z!=null){zone=+D.z;mot='';composer()}
 else if(!S&&D.c!=null){const c=+D.c;mot='';if(place[c]===zone)place=place.map((p,i)=>i===c?-1:p);else if(compte(zone)>=TAILLE[zone])mot=`${MAINS[zone]} ${zone===4?'est complet':'est complète'} : retire une carte pour en changer.`;else place=place.map((p,i)=>i===c?zone:p);composer();R.querySelector(`[data-c="${c}"]`).focus({preventScroll:true})}
 else if(D.p!=null)agir({t:'libre',a:+D.p});
 else if(D.a!=null)agir({t:'agir',a:+D.a});
 else if(D.n!=null)revenir(+D.n,true);
 else if(D.e!=null){const c=+D.e,max=saisie==='montre'?15:6;choix.has(c)?choix.delete(c):choix.size<max&&choix.add(c);dessiner();const x=R.querySelector(`[data-e="${c}"]`);if(x)x.focus({preventScroll:true})}
 else({lancer,annuler,recommencer,reprendre,
  chien(){dernier=[...choix];agir({t:'chien',l:dernier},avecChien(dernier))},
  chieninconnu(){agir({t:'chien',l:null},place.map(p=>p===4?-1:p))},
  chienhasard(){const l=auChien();choix.clear();while(choix.size<6)choix.add(hasard(l));dessiner()},
  proposition(){choix=new Set(propose);dessiner()},
  ecartinconnu:()=>agir({t:'ecart',l:null}),
  ecarter(){const l=[...choix].sort((x,y)=>x-y);agir({t:'ecart',l},prendre(l,s))},
  montrer(){const l=[...choix];agir({t:'montre',l},prendre(l,s))},
  saisir(){saisie=D.v;choix.clear();mot='';dessiner()},
  rendre(){amoi=false;saisie='';choix.clear();avancer()},
  retour(){tourne++;garde=photo();S=null;place=voulu;mot='';composer();scrollTo(0,0)},
  garder(){tourne++;garde=photo();S=null;place=finale;mot='';composer();scrollTo(0,0)},
  hasard(){place=remplir(place,[zone]);mot='';composer()},
  tout(){place=remplir(place,ZONES);mot='';composer()},
  vider(){place=place.map(p=>p===zone?-1:p);mot='';composer()},
  toutvider(){place=place.map(()=>-1);mot='';composer()}})[D.f]?.()};
R.onchange=e=>{const D=e.target.dataset,v=+e.target.value;if(D.q!=null){qui[D.q]=v;composer()}else if(D.r==='conseil'){if(e.target.value!=='')demander(v)}
 else{if(D.r==='donneur')donneur=v;else if(D.r==='annonce')annonce=v;else if(D.r==='plisIA')plisIA=v;sauver()}};
composer();document.querySelector('nav button[data-vue=atelier]').click();
self.ATELIER={get etat(){return S},get libre(){return L},get actes(){return actes},get occupe(){return occupe},get place(){return place},get finale(){return finale},get ecartSu(){return ecartSu()}}}
