// stdin : CSV « metrics » Binance (plusieurs jours concaténés, avec en-têtes) -> stdout : t,oi,oiv,topLSc,topLSp,lsc,takerLS
// t = début du quart d'heure (s) ; valeur = dernière observation du quart d'heure (connue au plus tard à t + 900)
let buf = ''; process.stdin.on('data', d => buf += d); process.stdin.on('end', () => {
  const M = new Map(); for (const line of buf.split('\n')) { const x = line.split(','); if (x.length < 8 || !/^\d{4}-/.test(x[0])) continue;
    const ts = Date.parse(x[0].replace(' ', 'T') + 'Z') / 1000; if (!(ts > 0)) continue; const b = ts - ts % 900;
    const v = [x[2], x[3], x[4], x[5], x[6], x[7]].map(s => s === '' ? '' : (+s).toPrecision(8).replace(/\.?0+$/, '')); const o = M.get(b); if (!o || o.ts <= ts) M.set(b, { ts, v }); }
  process.stdout.write([...M.entries()].sort((a, b) => a[0] - b[0]).map(([b, o]) => b + ',' + o.v.join(',')).join('\n') + '\n'); });
