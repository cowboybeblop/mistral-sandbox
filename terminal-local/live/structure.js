'use strict';
const I=require('../app/indicators');
function aggregate(ticks, n) {
  if (n === 1) return ticks;
  const bars = [];
  for (let i=0; i+n<=ticks.length; i++) {
    const b = {...ticks[i]};
    if (b.time % (n*900) || ticks[i+n-1].time !== b.time+(n-1)*900) continue;
    for (let j=1; j<n; j++) {
      const x = ticks[i+j];
      b.high = Math.max(b.high,x.high);
      b.low = Math.min(b.low,x.low);
      b.close = x.close;
      b.volume += x.volume;
    }
    bars.push(b);
    i += n-1;
  }
  return bars;
}



// Les pivots du ZigZag ne deviennent exploitables qu'à la FIN de la barre conf.
function timeline(k,n){
  const bars=aggregate(k,n), c=bars.map(x=>x.close);
  const h=bars.map(x=>x.high),l=bars.map(x=>x.low);
  const a=I.atr(h,l,c,14), e=I.ema(c,50);
  const piv=I.zigzag(h,l,a.map(v=>v==null?null:3*v)).filter(p=>!p.pending);
  let p=0,leg=null;
  return bars.map((b,j)=>{
    if(p<piv.length && piv[p].conf===j){
      p++;
      if(p>=3){
        const [A,B,C]=piv.slice(p-3,p).map(x=>x.price);
        const side=Math.sign(B-A);
        leg={A,B,C,side,r:I.fibPosition(A,B,C),known:b.time+n*900};
      }
    }
    const trend=j>=55?Math.sign(c[j]-e[j])===Math.sign(e[j]-e[j-5])?Math.sign(c[j]-e[j]):0:0;
    return {leg,trend,atr:a[j],time:b.time+n*900};
  });
}
function events(k,callback){
  const hours=timeline(k,4),four=timeline(k,16);
  let j=-1,q=-1;
  const seen=new Set();
  for(let i=1;i<k.length;i++){
    const t=k[i].time+900;
    while(hours[j+1]?.time<=t)j++;
    while(four[q+1]?.time<=t)q++;
    if(j<100||q<55)continue;
    const h=hours[j],f=four[q];
    if(t-h.time>=3600||t-f.time>=14400)continue;
    for(const [tf,z] of [['1h',h],['4h',f]]){
      const leg=z.leg;
      if(!leg || seen.has(leg))continue;
      const {side:s,B,C,r}=leg;
      if(r<.15||r>.9)continue;
      if(s*(k[i].close-C)<0){seen.add(leg);continue;}
      if(s*(k[i-1].close-B)<=0 && s*(k[i].close-B)>0){
        seen.add(leg);
        callback({i,t,tf,leg,h,f});
      }
    }
  }
}
module.exports={events,timeline};
