/* Convertit un dossier d'archives (sous-dossiers compris) en CSV « temps(s),open,high,low,close,volume,takerBuyVolume », un par symbole et timeframe.
   Fichiers reconnus :
   - archives data.binance.vision : SYMBOLE-TF-AAAA-MM.zip / .csv (mensuelles) et SYMBOLE-TF-AAAA-MM-JJ.zip / .csv (journalières) ;
   - exports du terminal : SYMBOLE_TF_spot.json (ou _fut / _perp).
   Les autres fichiers (funding, metrics, bookDepth…) sont ignorés.
   Usage : node study/importer_archives.js <dossier des archives> [dossier de sortie = donnees] */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const SRC = process.argv[2], OUT = process.argv[3] || 'donnees';
if (!SRC || !fs.existsSync(SRC)) { console.error('Dossier d’archives introuvable : ' + SRC); process.exit(1); }
const TFS = '1s|1m|3m|5m|15m|30m|1h|2h|4h|6h|8h|12h|1d', RX = new RegExp(`^([A-Z0-9]+)-(${TFS})-\\d{4}-\\d{2}(-\\d{2})?\\.(zip|csv)$`, 'i'), RJ = new RegExp(`^([A-Z0-9]+)_(${TFS})_(spot|fut|perp)\\.json$`, 'i');
/* zip à une seule entrée : tailles lues dans le répertoire central (fiable même si l'en-tête local ne les contient pas) */
function unzip(buf) {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) throw new Error('zip illisible');
  const cd = buf.readUInt32LE(e + 16), method = buf.readUInt16LE(cd + 10), csize = buf.readUInt32LE(cd + 20), off = buf.readUInt32LE(cd + 42);
  const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28), body = buf.subarray(start, start + csize);
  return (method === 0 ? body : zlib.inflateRawSync(body)).toString();
}
const files = []; (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(f => { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else files.push(p); }); })(SRC);
const series = new Map(); let used = 0, skipped = 0;
const put = (k, t, row) => { let m = series.get(k); if (!m) series.set(k, m = new Map()); m.set(t, row); };
for (const f of files) {
  const name = path.basename(f), m = name.match(RX), j = name.match(RJ);
  try {
    if (m) {
      const k = `${m[1].toUpperCase()}-${m[2]}`, txt = /\.zip$/i.test(name) ? unzip(fs.readFileSync(f)) : fs.readFileSync(f, 'utf8');
      txt.split('\n').forEach(l => { const r = l.trim().split(','); if (!/^\d/.test(r[0]) || r.length < 6) return; let t = +r[0]; t = t > 1e14 ? Math.floor(t / 1e6) : t > 1e11 ? Math.floor(t / 1e3) : t; put(k, t, [t, r[1], r[2], r[3], r[4], r[5], r[9] || 0].join(',')); });
      used++;
    } else if (j) {
      const k = `${j[1].toUpperCase()}-${j[2]}`, raw = JSON.parse(fs.readFileSync(f, 'utf8')), list = Array.isArray(raw) ? raw : (raw.data || raw.klines || raw.candles || []);
      list.forEach(x => { const a = Array.isArray(x); let t = a ? +x[0] : +(x.time ?? x.t ?? x.openTime); if (!Number.isFinite(t)) return; t = t > 1e14 ? Math.floor(t / 1e6) : t > 1e11 ? Math.floor(t / 1e3) : t;
        const g = (i, kk) => a ? x[i] : x[kk]; put(k, t, [t, g(1, 'open'), g(2, 'high'), g(3, 'low'), g(4, 'close'), g(5, 'volume') || 0, (a ? x[9] : x.tbv) || 0].join(',')); });
      used++;
    } else skipped++;
  } catch (e) { console.warn('illisible : ' + name + ' (' + e.message + ')'); skipped++; }
}
fs.mkdirSync(OUT, { recursive: true });
series.forEach((m, k) => {
  const rows = [...m.entries()].sort((a, b) => a[0] - b[0]).map(x => x[1]), d = (r) => new Date(+r.split(',')[0] * 1000).toISOString().slice(0, 10);
  fs.writeFileSync(path.join(OUT, k + '.csv'), rows.join('\n') + '\n'); console.log(`${k} : ${rows.length.toLocaleString('fr-FR')} bougies, du ${d(rows[0])} au ${d(rows[rows.length - 1])}`);
});
console.log(`${used} fichier(s) lus, ${skipped} ignoré(s). CSV écrits dans ${OUT}`);
if (!series.size) process.exit(2);
