/* Télécharge les archives mensuelles Binance spot (data.binance.vision) et les fusionne en un CSV « temps(s),open,high,low,close,volume,takerBuyVolume ».
   Usage : node study/telecharger.js <SYMBOLE> <TF> <année de début> [dossier]      ex. node study/telecharger.js BTCUSDT 1h 2019 donnees
   Puis : node study/zones_research.js donnees · node study/scenarios_research.js donnees · node study/bot_reel.js donnees */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), https = require('https');
const [sym, tf, y0, dir = 'donnees'] = process.argv.slice(2);
if (!sym || !tf || !y0) { console.error('Usage : node study/telecharger.js BTCUSDT 1h 2019 [dossier]'); process.exit(1); }
const get = (url) => new Promise((ok) => https.get(url, r => { if (r.statusCode !== 200) { r.resume(); return ok(null); } const b = []; r.on('data', d => b.push(d)); r.on('end', () => ok(Buffer.concat(b))); }).on('error', () => ok(null)));
const unzip = (buf) => { const n = buf.readUInt16LE(26), m = buf.readUInt16LE(28), size = buf.readUInt32LE(18), start = 30 + n + m, body = buf.subarray(start, start + size); return (buf.readUInt16LE(8) === 0 ? body : zlib.inflateRawSync(body)).toString(); };
(async () => {
  fs.mkdirSync(dir, { recursive: true }); const out = [];
  const now = new Date();
  for (let y = +y0; y <= now.getUTCFullYear(); y++) for (let m = 1; m <= 12; m++) {
    if (y === now.getUTCFullYear() && m > now.getUTCMonth()) break;
    const f = `${sym}-${tf}-${y}-${String(m).padStart(2, '0')}.zip`, buf = await get(`https://data.binance.vision/data/spot/monthly/klines/${sym}/${tf}/${f}`);
    if (!buf) { process.stdout.write('·'); continue; }
    unzip(buf).trim().split('\n').forEach(l => { const r = l.split(','); if (!/^\d/.test(r[0])) return; let t = +r[0]; if (t > 1e14) t = Math.floor(t / 1000); out.push([Math.floor(t / 1000), r[1], r[2], r[3], r[4], r[5], r[9]].join(',')); });
    process.stdout.write('#');
  }
  const file = path.join(dir, `${sym}-${tf}.csv`); fs.writeFileSync(file, out.join('\n') + '\n'); console.log(`\n${out.length} bougies → ${file}`);
})();
