// stdin : klines Binance (ms ou µs) -> stdout : t,o,h,l,c,v,takerBuy (t en s), triées, sans doublon
let buf = ''; process.stdin.on('data', d => buf += d); process.stdin.on('end', () => { const M = new Map();
  for (const line of buf.split('\n')) { const x = line.split(','); if (!/^\d+$/.test(x[0])) continue; let t = +x[0]; t = t > 1e14 ? Math.floor(t / 1e6) : Math.floor(t / 1000); M.set(t, [t, x[1], x[2], x[3], x[4], x[5], x[9] || ''].join(',')); }
  process.stdout.write([...M.keys()].sort((a, b) => a - b).map(k => M.get(k)).join('\n') + '\n'); });
