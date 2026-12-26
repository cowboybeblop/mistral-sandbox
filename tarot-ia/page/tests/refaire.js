// Recopie une vraie partie en cliquant, le bot ne connaissant que sa main : même score à la fin.
//     node refaire.js tel|pc PRENEUR CONTRAT [connu|poignee]   (preneur 0 = le bot ; contrat 1 à 4)
const {chromium,devices}=require('playwright');const [,,mode,preneur,contrat,connu]=process.argv,q=+preneur,k=+contrat;let p,err=[];(async()=>{
const b=await chromium.launch(),tel=mode==='tel',c=await b.newContext(tel?{...devices['iPhone 13'],defaultBrowserType:undefined}:{viewport:{width:1360,height:900}}),_=0;p=await c.newPage();p.setDefaultTimeout(15000);
p.on('pageerror',e=>err.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))err.push(m.text())});
const nom=`l_${mode}_${q}${k}`,ph=(n,f)=>p.screenshot({path:`${__dirname}/captures/${nom}_${n}.png`,fullPage:!!f}),ok=(x,m)=>{if(!x&&err.length<12)err.push('RATÉ '+m)};
const url=require('url').pathToFileURL(require('path').join(__dirname,'../tarot.html')).href;await p.goto(url);await p.waitForSelector('#charge',{state:'detached',timeout:25000});
await p.evaluate(()=>{self.CL=[];document.addEventListener('click',e=>{const b=e.target.closest('button');CL.push([b?JSON.stringify(b.dataset):e.target.tagName,b?b.innerText.slice(0,20):''].join(' '))},true)});ok(await p.isVisible('#atelier'),'ouvert sur Choisir les cartes');
// La vraie donne, connue du test seulement ; le bot en a la main 0.
const vrai=await p.evaluate(()=>{const l=[...Array(78).keys()].sort(()=>Math.random()-.5),v=Array(78);l.forEach((c,i)=>v[c]=Math.min(4,i/18|0));return v});if(connu==='poignee'){const g=[1,2],at=[...Array(22).keys()].map(i=>56+i).sort(()=>Math.random()-.5);let i=0;for(const [s,n] of [[1,11],[2,10]])for(let k=vrai.filter((p,c)=>p===s&&c>55).length;k<n;){const c=at[i++];if(vrai[c]===s)continue;if(s===2&&vrai[c]===1)continue;const d=vrai.findIndex((p,x)=>p===s&&x<56);vrai[d]=vrai[c];vrai[c]=s;k++}}
const cl=(x,o)=>p.click('#atelier '+x,o);
for(let c=0;c<78;c++)if(vrai[c]===0)await cl(`[data-c="${c}"]`);await ph('compo',true);
if(q===0)await p.selectOption('#atelier [data-r=annonce]',String(78+k));
const donneur=await p.evaluate(()=>+document.querySelector('#atelier [data-r=donneur]').value);
await cl('[data-f=lancer]');await p.waitForFunction(()=>ATELIER.etat);
const libre=()=>p.waitForFunction(()=>ATELIER.etat&&!ATELIER.occupe,null,{timeout:25000});
const V=()=>p.evaluate(()=>TAROT.appeler('bancEtat',7)),journal=[],VA=a=>{journal.push(a);return p.evaluate(a=>TAROT.appeler('bancAgir',7,a),a)},etat=()=>p.evaluate(()=>({...ATELIER.etat,n:ATELIER.actes.length,l:ATELIER.libre}));
await p.evaluate(([v,d])=>TAROT.appeler('bancPoser',7,v,1,2,d),[vrai,donneur]);
let vus=0,tours=0,montre=0,meme=0,ph3=0,annule=0,chiens=0,ecarts=0;
const suivre=async()=>{const l=await p.evaluate(n=>ATELIER.actes.slice(n).map(x=>({t:x.t,a:x.a,l:x.l,s:x.s,moi:x.moi})),vus);for(const x of l){vus++;if(!x.moi&&x.t==='agir'){ok(await VA(x.a)===1,`coup du bot ${x.a} illégal dans la vraie donne`)}}};
for(;;){await libre();await suivre();let s=await etat(),v=await V();if(s.phase===4)break;if(++tours>140){err.push('trop long');break}
 const coches=()=>p.$$eval('#atelier [data-e][aria-pressed=true]',x=>x.map(y=>+y.dataset.e)),cocher=async l=>{for(const c of await coches())if(!l.includes(c))await cl(`[data-e="${c}"]`);const d=await coches();for(const c of l)if(!d.includes(c))await cl(`[data-e="${c}"]`)};
 if(await p.$('#atelier [data-f=chien]')){chiens++;if(s.contrat>2&&connu!=='connu'){await ph('chien',true);await cl('[data-f=chieninconnu]')}else{await cocher([...vrai.keys()].filter(c=>vrai[c]===4));await ph('chien',true);await cl('[data-f=chien]')}vus++;continue}
 // Le bot prend : son écart est proposé, et on y change une carte.
 if(s.phase===1&&s.tour===0){const l=await coches();ok(l.length===6,'écart proposé');const autre=await p.$$eval('#atelier [data-e][aria-pressed=false]',x=>x.map(y=>+y.dataset.e).filter(c=>c<56));const n=autre.length?[...l.slice(1),autre[Math.random()*autre.length|0]]:l;await cocher(n);await ph('ecartbot',true);await cl('[data-f=ecarter]');await libre();for(const a of n.sort((x,y)=>x-y))ok(await VA(a)===1,'écart du bot');ecarts++;vus++;continue}
 ok(s.tour===v.tour&&(s.phase===v.phase||s.phase+v.phase===5),`même moment : ${s.tour}/${v.tour} phases ${s.phase}/${v.phase}`);
 if(s.phase===0){const a=s.tour===q&&s.legales.includes(78+k)?78+k:78;await VA(a);await cl(`[data-a="${a}"]`);vus++;continue}
 if(s.phase===1){const l=[];while((v=await V()).phase===1){const a=v.legales[Math.random()*v.legales.length|0];l.push(a);await VA(a)}
  if(connu||l.some(c=>c>55)){await cl('[data-v=ecart]');for(const x of l)await cl(`[data-e="${x}"]`);await ph('ecart',true);await cl('[data-f=ecarter]')}else await cl('[data-f=ecartinconnu]');vus++;continue}
 if(v.phase===2){await VA(84);v=await V();montre++;await cl('[data-v=montre]');for(const x of v.montre[v.tour])await cl(`[data-e="${x}"]`);await ph('poignee',true);await cl('[data-f=montrer]');vus++;await libre();s=await etat();ok(s.poignee[s.tour]>0,'poignée enregistrée')}
 ok(v.legales.every(x=>s.l.cartes.includes(x)),'toute vraie carte est proposée');ok(!s.l.cartes.some(x=>s.ordre.includes(x)||vrai[x]===0),'ni carte jouée ni carte du bot');
 for(let i=1;i<4;i++)ok(s.l.sures[i].every(x=>v.mains[i].includes(x)),'certitudes justes');
 if(s.no_pli===4&&!ph3){ph3=1;await ph('jeu',true);if(tel)await ph('jeu_ecran')}
 const a=v.legales[Math.random()*v.legales.length|0];
 // Aucun bot ne lit les mains prêtées : même coup avec deux arrangements différents.
 if(s.tour===3&&s.pli.length<3&&s.no_pli%5===1)meme+=await p.evaluate(async([a,su])=>{const T=TAROT.appeler,r=[];const m=[];for(const k of[8,9]){await T('bancCopier',0,k);await T('bancForcer',k,su,ATELIER.ecartSu,a);m.push(JSON.stringify((await T('bancEtat',k)).mains));r.push([]);for(let b=0;b<6;b++){await T('bancCopier',k,10);const e=await T('bancJouer',10,b,9,30);r[r.length-1].push(JSON.stringify([e.a,e.par,e.avis]))}}
  if(m[0]===m[1])return 0;if(String(r[0])!==String(r[1])){console.error('RATÉ un bot voit les mains cachées '+r[0].flatMap((x,i)=>x!==r[1][i]?[i]:[]));}return 1},[a,(await p.evaluate(()=>ATELIER.place)).map(x=>x<0?255:x)]);
 if(s.no_pli===6&&!annule){annule=1;const autre=s.l.cartes.find(x=>x!==a);if(autre!=null){await cl(`[data-p="${autre}"]`);await libre();await cl('[data-f=annuler]');await libre();const z=await etat();ok(z.n===s.n&&z.tour===s.tour&&JSON.stringify(z.l)===JSON.stringify(s.l),'annuler revient au même point')}
  // La page se ferme et se rouvre : la partie est toujours là.
  if(k===2){const n=s.n;await p.reload();await p.waitForSelector('#charge',{state:'detached',timeout:25000});await ph('reprise');await cl('[data-f=reprendre]');await libre();const z=await etat();ok(z.n===n&&JSON.stringify(z.l)===JSON.stringify(s.l),'reprise après fermeture');
   await p.evaluate(([v,d])=>TAROT.appeler('bancPoser',7,v,1,2,d),[vrai,donneur]);await p.evaluate(async l=>{for(const a of l)await TAROT.appeler('bancAgir',7,a)},journal)}}
 await VA(a);await cl(`[data-p="${a}"]`);vus++}
await ph('fin',true);const s=await etat(),v=await V();ok(s.marque===v.marque&&String(s.scores)===String(v.scores)&&String(s.ecart)===String(v.ecart),`marque ${s.marque} contre ${v.marque}`);
ok(JSON.stringify(await p.evaluate(()=>ATELIER.finale))===JSON.stringify(vrai),'les quatre mains retrouvées');
// Revenir au milieu, changer une carte du bot, puis lui rendre la main.
const n=await p.evaluate(()=>{const l=[...document.querySelectorAll('#atelier .a-histoire tr:nth-child(9) td')];return+l[0].querySelector('button').dataset.n});await cl(`.a-histoire [data-n="${n}"]`);await libre();let z=await etat();ok(z.tour===0&&z.n===n,'retour au coup du bot');await ph('changer');await cl('[data-f=rendre]');await libre();ok((await etat()).n>n,'le bot a rejoué');
z=await etat();await cl('[data-f=retour]');ok(await p.evaluate(()=>ATELIER.place.filter(x=>x===0).length===18&&ATELIER.place.every(x=>x<1)),'on retrouve ses choix');await cl('[data-f=reprendre]');await p.waitForFunction(()=>ATELIER.etat);await libre();ok((await etat()).n===z.n&&JSON.stringify((await etat()).l)===JSON.stringify(z.l),'reprise après Changer les cartes');
// Rejouer jusqu'au bout n'importe comment, garder les quatre mains, puis les confier à quatre bots.
for(let i=0;i<90;i++){await libre();z=await etat();if(z.phase===4)break;const l=await p.$$eval('#atelier .a-plateau [data-p]',x=>x.map(y=>y.dataset.p));await cl(`.a-plateau [data-p="${l[Math.random()*l.length|0]}"]`)}
ok(z.phase===4&&z.scores.reduce((x,y)=>x+y,0)===0,'deuxième fin');const fin=await p.evaluate(()=>ATELIER.finale);await cl('[data-f=garder]');ok(JSON.stringify(await p.evaluate(()=>ATELIER.place))===JSON.stringify(fin)&&[0,1,2,3].every(x=>fin.filter(y=>y===x).length===18),'quatre mains gardées');
await ph('garder',true);for(const [i,b] of [[1,1],[2,2],[3,4]])await p.selectOption(`#atelier [data-q="${i}"]`,String(b));await p.selectOption('#atelier [data-r=plisIA]','0');await cl('[data-f=lancer]');for(let i=0;i<2;i++){await p.waitForFunction(()=>ATELIER.etat&&!ATELIER.occupe,null,{timeout:70000});const x=await p.$('#atelier [data-f=chien],#atelier [data-f=ecarter]');if(x)await x.click()}await p.waitForFunction(()=>ATELIER.etat&&ATELIER.etat.phase===4,null,{timeout:70000});await ph('bots',true);ok(!(await p.$('#atelier .a-plateau [data-p]')),'bots seuls');
console.log(nom,'bot forcé',q===0,'chiens',chiens,'écarts du bot',ecarts,'poignées',montre,'essais de triche',meme,'points',s.points,'scores',String(s.scores),'large',await p.evaluate(()=>document.documentElement.scrollWidth+'/'+innerWidth),'erreurs',err);await b.close();process.exitCode=+(err.length>0)})().catch(async e=>{console.log(process.argv.slice(2).join(' '),'PLANTÉ',e.message.slice(0,200),err,p&&await p.evaluate(()=>JSON.stringify([ATELIER.etat,ATELIER.occupe,ATELIER.actes.slice(-3).map(x=>({...x,avant:0,e:0})),CL.slice(-6),scrollY])).catch(()=>''));process.exit(1)})
