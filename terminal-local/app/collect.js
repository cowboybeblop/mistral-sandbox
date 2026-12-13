/* node collect.js  → enregistre liquidations et carnet BTCUSDT dans ./collecte (à laisser tourner). Choisis ensuite ces fichiers dans « Archives ». Node 22 ou plus. */
const fs = require('fs'), path = require('path'), SYM = 'BTCUSDT', dir = path.join(__dirname, 'collecte'); fs.mkdirSync(dir, { recursive: true });
const write = (type, lines) => fs.appendFileSync(path.join(dir, `${SYM}-${type}-${new Date().toISOString().slice(0, 10)}.csv`), lines);
function liquidations() {
  const ws = new WebSocket('wss://fstream.binance.com/market/stream?streams=!forceOrder@arr');
  ws.onopen = () => console.log('liquidations : connecté');
  ws.onmessage = (m) => { const o = (JSON.parse(m.data).data || {}).o; if (o && o.s === SYM) write('liq', `${o.T},${((o.S === 'BUY' ? 1 : -1) * (+o.ap || +o.p) * +o.q).toFixed(0)}\n`); };
  ws.onclose = () => setTimeout(liquidations, 5000); ws.onerror = () => { };
}
async function book() {
  try {
    const d = await (await fetch(`https://fapi.binance.com/fapi/v1/depth?symbol=${SYM}&limit=1000`)).json(), mid = (+d.bids[0][0] + +d.asks[0][0]) / 2;
    const sum = (a) => a.filter(r => Math.abs(r[0] / mid - 1) <= 0.01).reduce((s, r) => s + r[0] * r[1], 0), t = Date.now();
    write('bookDepth', `${t},-1,0,${sum(d.bids).toFixed(0)}\n${t},1,0,${sum(d.asks).toFixed(0)}\n`);
  } catch (e) { console.log('carnet :', e.message); }
}
liquidations(); book(); setInterval(book, 60000);
