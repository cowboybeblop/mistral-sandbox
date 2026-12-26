// Le Champion à la table du banc d'essai, et l'avis des autres bots.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1360,height:900}}),err=[];
p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))err.push(m.text())});
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../tarot.html')).href);await p.click('nav button[data-vue=banc]');
const jeu=()=>p.evaluate(()=>({choisis:[...document.querySelectorAll('#b-joueurs [aria-pressed=true]')].map(x=>x.textContent).join(),msg:document.getElementById('b-combien').textContent,lancer:document.getElementById('b-lancer').disabled}));
console.log(await jeu());await p.click('[data-j="2"]');console.log('sans V4',await jeu());await p.click('[data-j="2"]');
const serie=async()=>{await p.selectOption('#b-plis','0');await p.selectOption('#b-rythme','0');await p.click('#b-lancer');await p.waitForTimeout(500);await p.waitForFunction(()=>BANC.tables.length&&BANC.tables.every(t=>t.fin),null,{timeout:100000});
 console.log(await p.evaluate(()=>{const r={bots:{},par:{},sommes:0,ms:[0,0]};for(const t of BANC.tables){r.sommes+=Math.abs(t.fin.scores.reduce((a,x)=>a+x,0));for(const x of t.bots)r.bots[x]=(r.bots[x]||0)+1;for(const e of t.ev)if(t.bots[e.s]===5){r.par[e.f+' '+e.par]=(r.par[e.f+' '+e.par]||0)+1;if(e.par==='champion'){r.ms[0]+=e.ms;r.ms[1]++}}}r.ms=r.ms[0]/r.ms[1];return r}));
 console.log((await p.innerText('#b-rang')).replace(/\s+/g,' '))};
await serie();await p.click('[data-j="3"]');await p.click('[data-j="4"]');console.log(await jeu());await serie();
await p.evaluate(()=>{const t=BANC.tables.findIndex(t=>t.ev.some(e=>e.par==='champion'));document.querySelector(`#b-grille [data-t="${t}"]`).click();const n=BANC.tables[t].ev.findIndex(e=>e.par==='champion'),f=document.getElementById('b-frise');f.value=n;f.dispatchEvent(new Event('input',{bubbles:true}))});
await p.waitForTimeout(300);console.log((await p.innerText('#b-pense')).slice(0,400));await p.screenshot({path:__dirname+'/captures/ch_pc.png',fullPage:true});console.log('erreurs',err);await b.close();process.exitCode=+(err.length>0)})()
