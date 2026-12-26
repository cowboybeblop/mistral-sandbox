// Le banc d'essai sur ordinateur.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1360,height:900}}),err=[];
p.on('pageerror',e=>err.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))err.push(m.text())});
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../tarot.html')).href);await p.click('nav button[data-vue=banc]');
await p.selectOption('#b-plis','12');await p.selectOption('#b-rythme','0');await p.click('#b-lancer');
await p.waitForFunction(()=>BANC.tables.some(t=>t.ev.length>40),null,{timeout:90000});await p.click(`#b-grille [data-t="${await p.evaluate(()=>BANC.tables.findIndex(t=>t.ev.length>40))}"]`);await p.click('#b-pause');await p.click('#b-avant');
for(let k=0;k<12&&!(await p.$('#b-autres'));k++)await p.click('#b-avant');
await p.click('#b-autres');await p.waitForFunction(()=>document.querySelectorAll('.autres .coup').length>=4,null,{timeout:60000});
await p.evaluate(()=>document.getElementById('b-suivie').scrollIntoView());await p.screenshot({path:__dirname+'/captures/pc_1.png'});
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:__dirname+'/captures/pc_0.png'});
console.log('large',await p.evaluate(()=>document.documentElement.scrollWidth+'/'+innerWidth),'erreurs',err);await b.close();process.exitCode=+(err.length>0)})()
