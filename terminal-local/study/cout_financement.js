/* Coût du financement des perpétuels sur les trades du bot (4h, 1h), en plus des frais d'ouverture et de clôture. Usage : DATA=<dossier> node study/cout_financement.js */
const fs=require('fs'),ST=require('../app/strat_engine.js'),U=require('./univers_top100.json');const S=process.env.DATA||'/tmp/claude-0/s/119558674647/scratchpad';
const rk=(s,t)=>{const L=U[new Date(t*1000).getUTCFullYear()];const r=L?L.indexOf(s):-1;return r<0?0:r+1},D=y=>Date.UTC(y,0,1)/1000,slip=q=>q<=10?0.0001:q<=30?0.0003:0.0005;
const FUND={};for(const f of fs.readdirSync(S+'/fund')){const r=fs.readFileSync(S+'/fund/'+f,'utf8').trim().split('\n').map(l=>l.split(',').map(Number));FUND[f.replace('-funding.csv','')]=r;}
const fundOf=sym=>FUND[sym]||FUND['1000'+sym]||null;
const BOTS=[['4h',14400,{period:65,mult:2.9,maxBars:40,stopATR:0.5,fresh:25,vol:0}],['1h',3600,{period:260,mult:2.9,maxBars:160,stopATR:2,fresh:100,vol:2}]];
for(const [tf,TF,B] of BOTS){const SETS=[['2020-2023',S+'/data/'+tf,D(2020),D(2024)],['2024-2025',S+'/data/'+tf,D(2024),D(2026)],['2026 (jan-nov)',S+'/d26/'+tf,D(2026),Date.UTC(2026,10,25)/1000]];
 for(const [nm,dir,a,b] of SETS){let n=0,nf=0,sumR=0,sumF=0,sumFee=0,dur=0,sd=0,L=[],Lf=[];
  for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('-'+tf+'.csv'))){const sym=f.split('-')[0];const FR=fundOf(sym);
   const r=fs.readFileSync(dir+'/'+f,'utf8').trim().split('\n').map(l=>l.split(',').map(Number)).filter(x=>x[4]>0&&x[0]>=a-400*86400&&x[0]<b+30*86400);if(r.length<600)continue;
   const k=r.map(x=>({time:x[0],open:x[1],high:x[2],low:x[3],close:x[4],volume:x[5]}));
   for(const t of ST.trades(k,{period:B.period,mult:B.mult,cost:0,from:Math.max(300,B.period+20),exit:'mid',maxBars:B.maxBars,stopATR:B.stopATR,pre:{minBeyond20:0.3,trend200:true,antiClimax:true,trueBreak:true,fresh:B.fresh,minVolR:B.vol}})){
    if(t.tIn<a||t.tIn>=b)continue;const q=rk(sym,t.tIn);if(!(q>=1&&q<=30))continue;const fee=2*(0.001+slip(q)),ret=t.ret-fee;n++;sumR+=ret/t.stopDist;sumFee+=fee/t.stopDist;dur+=(t.tOut-t.tIn)/86400;sd+=t.stopDist;
    const t0=t.tIn+TF,t1=t.tOut+TF;let fr=null;if(FR&&FR[0][0]<=t0){fr=0;for(const [ft,rate] of FR)if(ft>t0&&ft<=t1)fr+=rate;}
    const Rb=ret/t.stopDist;L.push({tIn:t.tIn,tOut:t.tOut+TF,R:Rb,ret,stopDist:t.stopDist,sym,rank:q});
    if(fr!==null){nf++;const c=t.side*fr*(t.exit/t.entry);sumF+=c/t.stopDist;Lf.push({tIn:t.tIn,tOut:t.tOut+TF,R:(ret-c)/t.stopDist,ret:ret-c,stopDist:t.stopDist,sym,rank:q});}else Lf.push({tIn:t.tIn,tOut:t.tOut+TF,R:Rb,ret,stopDist:t.stopDist,sym,rank:q});}}
  const P=x=>ST.portfolio([{sym:'',tf,market:'spot',trades:x}],{capital:10000,cost:0,risk:0.75,maxPos:5,lev:3,ws:0.1}).stats.ret*100;
  console.log(`${tf} ${nm}: ${n} trades, durée moy. ${(dur/n).toFixed(1)} j, stop moyen ${(100*sd/n).toFixed(1)} % | frais+glissement ${(sumFee/n).toFixed(3)} R/trade | financement (${nf} trades avec données) ${(sumF/Math.max(1,nf)).toFixed(3)} R/trade | R net ${(sumR/n).toFixed(3)} → avec financement ${(Lf.reduce((s,t)=>s+t.R,0)/n).toFixed(3)} | portefeuille ${P(L).toFixed(0)} % → ${P(Lf).toFixed(0)} %`);}}
