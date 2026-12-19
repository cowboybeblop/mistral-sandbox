'use strict';
const I=require('../app/indicators');
const ST=require('../app/strat_engine');
const {events}=require('./structure');
const {advance,open,fields}=require('./gestion');

function setup(k,now){
  if(k.length<1000||now-k.at(-1).time>=1800)return;
  let signal;
  events(k,({tf,i,leg,h,f,t})=>{
    const {A,B,C,side:s}=leg, tp=A+2.618*(B-A);
    if(tf!=='4h'||i!==k.length-1||s!==h.trend||s!==f.trend||s*(tp-k[i].close)<=0)return;
    const a=I.atr(k.map(b=>b.high),k.map(b=>b.low),k.map(b=>b.close),14)[i];
    let sl=C;
    for(const z of I.orderBlocks(k.map(b=>({o:b.open,h:b.high,l:b.low,c:b.close})),1.5)){
      if(z.dir!==s||i-z.f>=96)continue;
      const edge=s>0?z.bot:z.top,level=edge-s*.25*a;
      if(s*(level-sl)>0&&s*(k[i].close-level)>=a&&!k.slice(z.f+1).some(b=>s*(b.close-edge)<=0))sl=level;
    }
    signal={sl,tp,side:s,start:t};
  });
  return signal;
}
const specs=[
  ['OB fixe','Cassure 15 min sur structure 4 h, tendances 1 h et 4 h alignées. Stop derrière le bloc 15 min ou le pivot C. Objectif Fibonacci 2,618, durée 72 h.',.25],
  ['OB suivi 4 h','Même entrée et même objectif. Le stop se resserre derrière chaque nouveau bloc 4 h confirmé dans le sens du trade.',.25],
  ['Rebond BTC 1 h','Achat sur une vente supplémentaire 1 h après cassure basse de BTC. Stop et objectif à 1 R, durée 24 h.',.75]
];
async function run({etat,now,candles,fee,config,manage,rangNow,signals,prixA}){
  const research=etat.recherche??={debut:now,books:{}};
  const candidates=[];
  for(const [sym,rang] of rangNow){
    const k=await candles(sym,'15m',4000).catch(()=>[]);
    const signal=setup(k,now);
    if(!signal||signal.start<research.debut)continue;
    const entry=await prixA(sym,signal.start);
    if(entry>0)candidates.push({...signal,sym,rang,entry});
  }
  const bounce=signals.filter(t=>t.src==='1h'&&t.side===-1&&t.motif==='BTC a cassé sa bande'&&t.tIn+3600<=now&&t.tIn+3600>=research.debut&&now-t.tIn-3600<1200)
    .map(t=>({sym:t.sym,rang:t.rang,entry:t.entry,start:t.tIn+3600,side:1,sl:2*t.entry-t.sl,tp:t.sl}));
  const output=[];
  for(const [i,[nom,desc,risk]] of specs.entries()){
    const tf=i===2?'1h':'15m',TF=i===2?3600:900;
    const book=research.books[nom]??=[];
    for(const t of book.filter(open)){
      if(etat.gestion[nom]?.[t.id])continue;
      const bars=await candles(t.sym,'15m',Math.max(1000,Math.ceil((now-t.cursor)/900)+30)).catch(()=>[]);
      const frame=t.trailing?await candles(t.sym,'4h').catch(()=>null):bars;
      if(frame)advance(t,bars,frame);
    }
    for(const x of i===2?bounce:candidates){
      if(book.some(t=>t.sym===x.sym&&(open(t)||t.start===x.start||t.tOut>x.start)))continue;
      const stopDist=x.side*(x.entry-x.sl)/x.entry,cost=fee(x.rang);
      if(!(stopDist>0&&x.sl>0&&x.side*(x.tp-x.entry)>0))continue;
      book.push({...x,tf,TF,stopDist,cost,rank:x.rang,cursor:x.start,tIn:x.start,tInC:x.start-TF,
        trailing:i===1,limite:x.start+(i===2?24:72)*3600,tOut:now,why:'en cours',bougies:0,
        ret:-cost,R:-cost/stopDist,prixNow:x.entry,exit:x.entry});
    }
    const trades=await manage(nom,book);
    const p=ST.portfolio([{trades}],{capital:config.capital,risk,lev:config.levier_max,maxPos:5,cost:0,ws:config.wallet_saver_pct/100});
    const closed=p.trades.filter(t=>!open(t)),st=p.stats;
    research.books[nom]=p.trades.map(t=>({...t,...etat.gestion[nom]?.[t.id]}));
    const display=t=>({...fields(t),sym:t.sym,tf,tIn:t.tInC,tOut:t.tOut,side:t.side,entry:t.entry,sl:t.sl,
      prix:t.prixNow,exit:t.exit,why:t.why,R:t.R,pnl:t.pnl,bougies:t.bougies});
    output.push({nom,desc:desc+' Risque nominal '+risk+' % par trade.',tf,radar:[],
      stats:{...st,total:st.capital,n:closed.length,win:closed.length?closed.filter(t=>t.pnl>0).length/closed.length:null,
        avgR:closed.length?closed.reduce((v,t)=>v+t.R,0)/closed.length:null},
      curve:p.curve.map(b=>({t:b.time||research.debut,v:b.value,ws:b.ws||0})),
      ouvertes:p.trades.filter(open).map(display),trades:closed.slice(-60).reverse().map(display)});
  }
  return output;
}
module.exports={setup,run};
