/* Quand le prix arrive à X % de sa bande de Bollinger, la casse-t-il presque toujours ? (question du 15/12/2026)
   Événement : clôture dans la bande, à moins de X % de la bande haute (ou basse), alors que la clôture précédente en était plus loin.
   Mesures : part des cas où une clôture passe au-delà de la bande dans les N bougies suivantes (et avant un retour sous la moyenne),
   comparée à n'importe quelle bougie dans la bande ; puis un trade « d'anticipation » : entrée à l'événement, sortie à la 1re clôture
   au-delà de la bande (gagné), à la 1re clôture de l'autre côté de la moyenne (perdu) ou après 30 bougies, frais OKX 0,22 % aller-retour.
   Usage : DATA=<dossier des données> node study/approche_bande.js */
'use strict';
const fs = require('fs'), ST = require('../app/strat_engine.js'), U = require('./univers_top100.json');
const S = process.env.DATA || '/tmp/claude-0/s/119558674647/scratchpad';
const rk = (s, t) => { const L = U[new Date(t * 1000).getUTCFullYear()]; const r = L ? L.indexOf(s) : -1; return r < 0 ? 0 : r + 1; };
const D = y => Date.UTC(y, 0, 1) / 1000;
const load = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(l => l.split(',').map(Number)).filter(x => x[4] > 0) : [];
const merge = (...L) => { const m = new Map(); for (const a of L) for (const x of a) m.set(x[0], x); return [...m.values()].sort((a, b) => a[0] - b[0]); };
const XS = [5, 4, 3, 2, 1, 0.5], FEE = 0.0022;
const CFG = [['4h', 65, 2.9, [6, 12, 30]], ['1h', 260, 2.9, [24, 48, 120]], ['1h', 65, 2.9, [6, 24, 48]]];
const PER = [['2020-2023', D(2020), D(2024)], ['2024-2025', D(2024), D(2026)], ['2026', D(2026), D(2027)]];
function analyse(r, P, M, NS, a, b, acc) {
  const t = r.map(x => x[0]), h = r.map(x => x[2]), l = r.map(x => x[3]), c = r.map(x => x[4]), n = c.length, B = ST.bands(c, P, M);
  for (let i = P + 1; i < n - 1; i++) { if (t[i] < a || t[i] >= b || !(B.up[i] > 0)) continue;
    for (const s of [1, -1]) { const band = q => s > 0 ? B.up[q] : B.lo[q], inside = q => s * (c[q] - band(q)) <= 0, dist = q => s * (band(q) - c[q]) / c[q] * 100;
      if (!inside(i) || s * (c[i] - B.mid[i]) <= 0) continue;   // dans la bande, du bon côté de la moyenne
      // horizon : 1re clôture au-delà de la bande, 1re clôture de l'autre côté de la moyenne
      let jb = -1, jm = -1; for (let j = i + 1; j < Math.min(n, i + 1 + Math.max(...NS, 30)); j++) { if (jb < 0 && !inside(j)) jb = j; if (jm < 0 && s * (c[j] - B.mid[j]) < 0) jm = j; if (jb >= 0 && jm >= 0) break; }
      const rec = o => { NS.forEach((N, k) => { o.b[k] += jb > 0 && jb - i <= N ? 1 : 0; }); o.bm += jb > 0 && (jm < 0 || jb < jm) ? 1 : 0; o.n++;
        // trade d'anticipation
        const end = [jb, jm, i + 30].filter(x => x > 0).reduce((x, y) => Math.min(x, y)); const ex = c[Math.min(end, n - 1)], ret = s * (ex / c[i] - 1) - FEE; o.ret += ret; o.win += ret > 0 ? 1 : 0; };
      const d = dist(i), d0 = dist(i - 1), key = s > 0 ? 'haut' : 'bas';
      rec(acc.base[key]);
      XS.forEach((x, xi) => { if (d <= x && (d0 > x || !inside(i - 1) === false && d0 > x)) rec(acc.ev[key][xi]); });
    } }
}
const mk = NS => ({ n: 0, b: NS.map(() => 0), bm: 0, ret: 0, win: 0 });
const OUT = [], say = x => { OUT.push(x); console.log(x); };
for (const [tf, P, M, NS] of CFG) {
  const hor = NS.map(N => `${N} b.`).join(' / ');
  say(`\n## ${tf}, bandes ${P} × ${M}\n\nChaque case : nombre de cas · part qui clôturent au-delà de la bande dans ${hor} · part qui cassent avant de repasser la moyenne · trade d'anticipation net (moyenne, gagnants).`);
  for (const [who, files] of [['BTC', [[`${S}/data/${tf}/BTCUSDT-${tf}.csv`, `${S}/d26/${tf}/BTCUSDT-${tf}.csv`]]], ['top 30 (hors BTC)', null]]) {
    say(`\n### ${who}\n\n| Distance à la bande | ` + PER.map(p => p[0]).join(' | ') + ' |\n|---|' + PER.map(() => '---|').join(''));
    const res = {};
    for (const [nm, a, b] of PER) {
      const acc = { base: { haut: mk(NS), bas: mk(NS) }, ev: { haut: XS.map(() => mk(NS)), bas: XS.map(() => mk(NS)) } };
      const list = files || [...new Set([...fs.readdirSync(`${S}/data/${tf}`), ...fs.readdirSync(`${S}/d26/${tf}`)])].filter(f => f.endsWith(`-${tf}.csv`) && !f.startsWith('BTCUSDT')).map(f => [`${S}/data/${tf}/${f}`, `${S}/d26/${tf}/${f}`]);
      for (const fl of list) { const sym = fl[0].split('/').pop().split('-')[0];
        let r = merge(...fl.map(load)).filter(x => x[0] >= a - 120 * 86400 && x[0] < b + 40 * 86400); if (!files) r = r.filter(x => true);
        if (r.length < P + 100) continue;
        if (!files) { // top 30 seulement : on garde les bougies où la crypto est dans le top 30 de l'année
          const keep = r.some(x => x[0] >= a && x[0] < b && rk(sym, x[0]) >= 1 && rk(sym, x[0]) <= 30); if (!keep) continue; }
        analyse(r, P, M, NS, a, b, acc); }
      res[nm] = acc;
    }
    const fmt = o => o.n ? `${o.n} · ${o.b.map(v => Math.round(100 * v / o.n) + ' %').join(' / ')} · ${Math.round(100 * o.bm / o.n)} % · ${(100 * o.ret / o.n >= 0 ? '+' : '') + (100 * o.ret / o.n).toFixed(2)} % (${Math.round(100 * o.win / o.n)} %)` : '—';
    for (const side of ['haut', 'bas']) {
      say(`| **bande ${side}**, n'importe quelle bougie dans la bande | ` + PER.map(p => fmt(res[p[0]].base[side])).join(' | ') + ' |');
      XS.forEach((x, xi) => say(`| bande ${side}, arrivée à moins de ${String(x).replace('.', ',')} % | ` + PER.map(p => fmt(res[p[0]].ev[side][xi])).join(' | ') + ' |'));
    }
  }
}
fs.writeFileSync(S + '/approche_bande.md', OUT.join('\n') + '\n');
