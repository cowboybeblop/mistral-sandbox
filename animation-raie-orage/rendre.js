// node rendre.js sortie ips debut fin | node rendre.js sortie liste t1,t2,...
const {chromium}=require('playwright'),fs=require('fs');const [,,out,a,b,c]=process.argv;
(async()=>{const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));await p.goto('file://'+__dirname+'/index.html');await p.waitForFunction('window.pret',{timeout:20000});
fs.mkdirSync(out,{recursive:true});if(process.env.CAM)await p.evaluate(f=>forcer(f),JSON.parse(process.env.CAM));const L=a=='liste'?b.split(',').map((t,i)=>[i,+t]):Array.from({length:c-b},(_,i)=>[i+ +b,(i+ +b)/a]);const t0=Date.now();
for(const [i,t] of L){const u=await p.evaluate(t=>image(t),t);fs.writeFileSync(`${out}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}
console.log(L.length,'images',Date.now()-t0,'ms');await br.close()})().catch(e=>{console.log(e.message);process.exit(1)});
