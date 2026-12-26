// Le banc d'essai sur téléphone.
//     node banc_tel.js [0|9|12|18]   (plis sur lesquels notre IA réfléchit)
const {chromium,devices}=require('playwright');(async()=>{
const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined}),p=await c.newPage(),err=[];
p.on('pageerror',e=>err.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))err.push(m.text())});
const ph=async(n,full)=>p.screenshot({path:`${__dirname}/captures/t_${n}.png`,fullPage:!!full});
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../tarot.html')).href);await p.click('nav button[data-vue=banc]');await ph('0');
await p.selectOption('#b-plis',process.argv[2]||'0');await p.selectOption('#b-rythme','0');await p.click('#b-lancer');
await p.waitForFunction(()=>BANC.tables.some(t=>t.ev.length>40),null,{timeout:60000});const t0=await p.evaluate(()=>BANC.tables.findIndex(t=>t.ev.length>40));await p.click('.volets button[data-volet=tables]');await p.click(`#b-grille [data-t="${t0}"]`);
await p.evaluate(()=>document.getElementById('b-pause').click());await p.waitForTimeout(400);await ph('1');
const info=()=>p.evaluate(()=>({volet:document.getElementById('banc').dataset.volet,ou:document.getElementById('b-ou').textContent,lire:document.getElementById('b-lire').textContent,direct:document.getElementById('b-direct').disabled,large:document.documentElement.scrollWidth+'/'+innerWidth,haut:document.querySelector('.jeu-ouvert').offsetHeight,barre:document.querySelector('.frise').offsetHeight,vue:innerHeight}));
console.log(await info());
await p.click('#b-avant');console.log('avant',await info());
for(let k=0;k<12&&!(await p.$('#b-autres'));k++)await p.click('#b-avant');await ph('1b');
const bt=await p.$('#b-autres');if(bt){await bt.scrollIntoViewIfNeeded();await bt.click();await p.waitForFunction(()=>document.querySelectorAll('.autres .coup').length>=5,null,{timeout:60000});console.log('autres',await p.evaluate(()=>[...document.querySelectorAll('.autres>div')].map(x=>x.innerText.replace(/\n/g,' '))));await ph('2')}
await ph('2b',true);
await p.click('#b-lire');await p.waitForTimeout(1300);console.log('lecture',await info());await p.click('#b-lire');
await p.click('.volets button[data-volet=tables]');await p.waitForTimeout(300);await ph('3');
await p.click('.volets button[data-volet=rang]');await p.waitForTimeout(300);await ph('4');
await p.click('.volets button[data-volet=partie]');await p.click('[data-saut="1"]');await p.waitForTimeout(200);console.log('suivante',await info());
await p.click('[data-saut="-1"]');for(let k=0;k<60;k++){await p.click('#b-avant');if(await p.$('.t-main.large'))break}await ph('5');console.log('erreurs',err);await b.close();process.exitCode=+(err.length>0)})()
