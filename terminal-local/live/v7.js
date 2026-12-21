'use strict';
// V7 normale = socle défensif. Le régime BTC est une variable du score,
// sans commutation du risque, des directions ni de la durée maximale.
const ST=require('../app/strat_engine');
const I=require('../app/indicators');
const {cols,models,seed}=require('./modele_v7.json');
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
const hour=3600;
const version='V7 normale';
function score(x,time){
  const year=Object.keys(models).map(Number).filter(y=>y<=new Date(time*1000).getUTCFullYear()).at(-1);
  if(!year)return null;
  const m=models[year];
  const pred=cols.reduce((sum,c,i)=>{
    const value=Number.isFinite(x[c])?x[c]:m.median[i];
    return sum+m.coef[i]*Math.max(-4,Math.min(4,(value-m.mean[i])/m.scale[i]));
  },m.offset);
  const i=m.sorted.findIndex(v=>v>=pred);
  return i<0?100:100*i/m.sorted.length;
}
function features(k,t,btc,cost,bull){
  const {i,side:s,entry:px,stopDist}=t;
  const c=k.map(b=>b.close),a=ST.atr(k.map(b=>b.high),k.map(b=>b.low),c,14);
  const mid=ST.bands(c,65,2.9).mid,risk=px*stopDist;
  const x={cost:cost/stopDist,atr:a[i]/avg(a.slice(i-100,i)),atrPct:a[i]/px,dir:s,btc:1,
    trend:+(s*(mid[i]-mid[i-10])>0),bull:+bull,volume:k[i].volume/avg(k.slice(i-24,i).map(b=>b.volume)),
    body:s*(px-k[i].open)/a[i],relative:s*(px/c[i-24]-btc.at(-1)/btc.at(-25)),space:4};
  const bars=k.slice(i-149,i+1).map(b=>({o:b.open,h:b.high,l:b.low,c:b.close}));
  for(const [name,zones] of [['fvg',I.fvgZones(bars,.5)],['ob',I.orderBlocks(bars,1.5)]]){
    x[name]=4;
    for(const z of zones){
      if(z.dir===s||z.f<bars.length-96)continue;
      const near=s>0?z.bot:z.top,far=s>0?z.top:z.bot;
      if(s*(far-px)<=0||bars.slice(z.f+1).some(b=>s*(b.c-far)>=0))continue;
      x[name]=Math.min(x[name],Math.max(0,s*(near-px)/risk));
    }
  }
  const extreme=j=>s>0?k[j].high:k[j].low;
  for(let j=i-96;j<=i-3;j++){
    const v=extreme(j);
    if(s*(v-px)>0&&[-2,-1,1,2].every(q=>s*(v-extreme(j+q))>=0))
      x.space=Math.min(x.space,s*(v-px)/risk);
  }
  return x;
}
function espace(k,t){
  const end=Math.floor((t.tIn+hour)/86400)*86400;
  const days=k.filter(b=>b.time>=end-20*86400&&b.time<end);
  if(days.length!==480||days.some((b,i)=>b.time!==end-(480-i)*hour))return null;
  const hi=Math.max(...days.map(b=>b.high)),lo=Math.min(...days.map(b=>b.low));
  const target=(t.side>0?lo:hi)+t.side*1.618*(hi-lo);
  return target>0&&t.side*(target/t.entry-1)>=3*t.stopDist;
}
function health(sym,time,history){
  const past=new Map(seed[sym]?.map(v=>[v[0],v]));
  for(const v of history)past.set(v[0],v);
  const recent=[...past.values()].filter(([a,b])=>b<time&&a>=time-365*86400)
    .sort((a,b)=>a[0]-b[0]).slice(-5);
  return recent.length===5&&recent.reduce((s,v)=>s+v[2],0)<0;
}
function size({k,t,btc,cost,bull,sym,history}){
  const closes=btc.filter(b=>b.time<=t.tIn).slice(-130).map(b=>b.close);
  const percentile=score(features(k,t,closes,cost,bull),t.tIn);
  const bad=health(sym,t.tIn,history);
  const slow=closes.length===130&&t.side*(closes.at(-1)-avg(closes))<=0;
  const adverse=t.side*(closes.at(-1)-closes.at(-25))<0;
  const blocked=espace(k,t)===false;
  const base=percentile===null?1:[.25,.5,1,1.25,1.5][Math.min(4,Math.floor(percentile/20))];
  const mult=base*.5**[bad,slow,adverse,blocked].filter(Boolean).length;
  return {mult,v7:{score:percentile===null?null:+percentile.toFixed(1),bad,slow,adverse,blocked,cost}};
}
async function cut(rec,k,i,enCours,price){
  const bar=k[i+4];
  if(!bar||(!enCours&&rec.tOut<=bar.time)||rec.side*(bar.close/rec.entry-1)>=-.5*rec.stopDist)return false;
  const time=bar.time+hour;
  const px=k[i+5]?.open??await price(rec.sym,time);
  rec.tOut=time;
  rec.exit=px>0?px:bar.close;
  rec.why='V7 · perte supérieure à 0,5 R après 4 h';
  rec.ret=rec.side*(rec.exit/rec.entry-1)-rec.v7.cost;
  rec.R=rec.ret/rec.stopDist;
  return true;
}
function fields(t,risk){
  return t.v7?{version,score:t.v7.score,risque:+(risk*t.mult).toFixed(6)}:{};
}
module.exports={size,score,espace,health,cut,version,fields};
