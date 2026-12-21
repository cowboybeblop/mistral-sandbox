'use strict';
const ST=require('../app/strat_engine');
const I=require('../app/indicators');
const open=t=>t.why==='en cours';
const key=(name,t)=>JSON.stringify([name,t.src||'',t.sym,t.tf,t.tInC??t.tIn]);
const fields=t=>({id:t.id,tp:t.tp,limite:t.limite,objectif:t.objectif,stopDist:t.stopDist,derniere:t.derniere});

function mark(t,price,time,why){
  t.exit=t.prixNow=price;
  t.tOut=time;
  t.why=why;
  t.ret=t.side*(price/t.entry-1)-t.cost;
  t.R=t.ret/t.stopDist;
}
function advance(t,bars,frame){
  const mid=t.tp?null:ST.bands(frame.map(b=>b.close),t.periode,2.9).mid;
  const times=new Map(frame.map((b,i)=>[b.time+t.TF,i]));
  const blocks=new Map();
  if(t.trailing){
    for(const z of I.orderBlocks(frame.map(b=>({o:b.open,h:b.high,l:b.low,c:b.close})),1.5))
      blocks.set(frame[z.f].time+14400,z);
  }
  const atr=t.trailing?I.atr(bars.map(b=>b.high),bars.map(b=>b.low),bars.map(b=>b.close),14):[];
  for(const [i,b] of bars.entries()){
    if(b.time<t.cursor)continue;
    if(b.time!==t.cursor){console.warn('Historique incomplet',t.sym);break;}
    const end=t.cursor=b.time+900,s=t.side;
    if(t.pending && b.time>=t.pending.from){
      Object.assign(t,t.pending.levels);
      delete t.pending;
    }
    const hit=s>0?b.low<=t.sl:b.high>=t.sl;
    const goal=t.tp&&(s>0?b.high>=t.tp:b.low<=t.tp);
    const j=times.get(end);
    if(!t.tp&&mid&&j!==undefined)t.objectif=mid[j];
    const mean=!t.tp&&mid&&j!==undefined&&s*(b.close-mid[j])<0;
    const cut=t.v7&&end===t.start+4*t.TF&&s*(b.close/t.entry-1)<-.5*t.stopDist;
    const why=hit?'stop':goal?'objectif':mean?'retour à la moyenne':cut?'V7 · perte supérieure à 0,5 R après 4 h':end>=t.limite?'durée maximale':'en cours';
    const px=hit?(s>0?Math.min(b.open,t.sl):Math.max(b.open,t.sl)):goal?t.tp:cut&&bars[i+1]?.time===end?bars[i+1].open:b.close;
    mark(t,px,end,why);
    t.bougies=Math.floor((end-t.start)/t.TF);
    if(!open(t))break;
    const z=blocks.get(end);
    if(z?.dir===s&&atr[i]>0){
      const sl=(s>0?z.bot:z.top)-s*.25*atr[i];
      if(s*(sl-t.sl)>0&&s*(b.close-sl)>=atr[i])t.sl=sl;
    }
  }
}
function change(t,c,now,price){
  if(!open(t)||!(price>0)||!Number.isFinite(price))return false;
  const v=c.value;
  if(c.action==='close')mark(t,price,now,'sortie manuelle');
  else if(c.action==='extend'&&Number.isSafeInteger(v)&&v>0&&Number.isSafeInteger(t.limite+v*t.TF)&&t.limite+v*t.TF<8640000000000)t.limite+=v*t.TF;
  else if(['sl','tp'].includes(c.action)&&Number.isFinite(v)&&v>0){
    const sl=c.action==='sl'?v:t.pending?.levels.sl??t.sl;
    const tp=c.action==='tp'?v:t.pending?.levels.tp??t.tp;
    if(t.side*(price-sl)<=0||(tp&&t.side*(tp-price)<=0))return false;
    t.pending={from:Math.ceil(now/900)*900,levels:{...t.pending?.levels,[c.action]:v}};
    if(c.action==='sl')t.trailing=false;
  }else return false;
  t.derniere=c.uid;
  return true;
}
function manager({state,commands,now,candles,quote,fee,config}){
  const saved=state.gestion??={},done=state.reponses??={};
  return async function manage(name,list,base){
    const book=saved[name]??={};
    const all=new Map();
    // Le flux de signaux reste indépendant des décisions propres au portefeuille.
    for(const row of list){
      const t={...row};
      if(base)Object.assign(t,base);
      t.id=key(name,t);
      if(open(t)){
        const rule=config.strategies.find(s=>s.tf===t.tf&&s.periode===t.periode);
        t.start??=(t.tInC??t.tIn)+t.TF;
        t.limite??=t.start+(rule?.duree_max??40)*t.TF;
        t.cost??=t.v7?.cost??fee(t.rang);
        t.cursor??=Math.floor(now/900)*900;
      }
      all.set(t.id,t);
    }
    for(const t of Object.values(book)){
      if(open(t)){
        const raw=all.get(t.id);
        const bars=await candles(t.sym,'15m',Math.max(1000,Math.ceil((now-t.cursor)/900)+30)).catch(()=>[]);
        const frame=await candles(t.sym,t.trailing?'4h':t.tf).catch(()=>null);
        if(frame)advance(t,bars,frame);
        if(raw?.why?.includes('tout fermer')&&(open(t)||raw.tOut<t.tOut))Object.assign(t,raw);
      }
      all.set(t.id,t);
    }
    for(const c of commands){
      if(!c||typeof c.uid!=='string'||Object.hasOwn(done,c.uid)||!all.has(c.id))continue;
      const t=all.get(c.id);
      if(!open(t)){done[c.uid]='terminé';continue;}
      // Vérifier les stops déjà atteints depuis la dernière clôture de la stratégie.
      if(!book[t.id]&&t.TF>900){
        t.cursor=Math.max(t.start,Math.floor(now/t.TF)*t.TF);
        const bars=await candles(t.sym,'15m');
        advance(t,bars,await candles(t.sym,t.tf));
        if(!open(t)){book[t.id]=t;done[c.uid]='terminé';continue;}
      }
      const price=await quote(t.sym).catch(()=>null);
      if(!price){done[c.uid]='prix indisponible';continue;}
      if(change(t,c,now,price)){
        book[t.id]=t;
        done[c.uid]='accepté';
      }else done[c.uid]='refusé';
    }
    return [...all.values()].map(row=>{
      const t={...row,...row.pending?.levels};
      if(t.tp)t.objectif=null;
      if(open(t))t.tOut=now;
      else if(base&&book[t.id]&&!t.why.startsWith('sortie manuelle'))t.tOut-=t.TF;
      return t;
    });
  };
}
module.exports={mark,open,key,fields,advance,change,manager};
