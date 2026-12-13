/* Génère une page HTML autonome avec 20 situations « mèche rejetée » en 15 minutes, telles que codées dans les tests
   (study/etude_top100.js, même règle) : bougie dont la mèche sort de la bande de Bollinger 20 × 2 et qui clôture à l'intérieur (entre la bande
   et la moyenne) → trade vers la moyenne. Entrée à la clôture ; stop 0,1 ATR au-delà de la mèche ; TP1 75 % à la moyenne, TP2 25 % à mi-chemin
   de la bande opposée (niveaux fixés au signal) ; 40 bougies max ; si le stop est touché avant TP1 → retournement dans le sens de la cassure
   (stop 1 ATR, sortie à la clôture de l'autre côté de la moyenne). Frais OKX : taker 0,10 % (+ 0,01 % de glissement), maker 0,08 %.
   Usage : node study/situations_meche_html.js <dossier CSV 15m> <fichier html de sortie> */
'use strict';
const fs = require('fs'), path = require('path'), ST = require('../app/strat_engine.js');
const [DIR, OUT] = process.argv.slice(2), TAKER = 0.0011, MAKER = 0.0008, T0 = Date.UTC(2025, 0, 1) / 1000;
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const all = [];
for (const f of fs.readdirSync(DIR).filter(f => /-15m\.csv$/.test(f))) {
  const sym = f.split('-')[0], r = fs.readFileSync(path.join(DIR, f), 'utf8').trim().split('\n').map(l => l.split(',').map(Number));
  const t = r.map(x => x[0]), O = r.map(x => x[1]), H = r.map(x => x[2]), Lo = r.map(x => x[3]), C = r.map(x => x[4]), n = C.length, A = ST.atr(H, Lo, C, 14), B = ST.bands(C, 20, 2);
  for (let i = 300; i < n - 60; i++) {
    if (t[i] < T0 || !(A[i] > 0)) continue;
    const sh = H[i] > B.up[i] && C[i] < B.up[i] && C[i] > B.mid[i], lg = Lo[i] < B.lo[i] && C[i] > B.lo[i] && C[i] < B.mid[i]; if (sh === lg) continue;
    const s = lg ? 1 : -1, px = C[i], sl = s > 0 ? Lo[i] - 0.1 * A[i] : H[i] + 0.1 * A[i], tp1 = B.mid[i], tp2 = B.mid[i] + s * 0.5 * Math.abs((s > 0 ? B.up[i] : B.lo[i]) - B.mid[i]), R1 = Math.abs(px - sl) / px;
    let got1 = null, ev = null, j;
    for (j = i + 1; j <= i + 40; j++) {
      if (s > 0 ? Lo[j] <= sl : H[j] >= sl) { const x = s > 0 ? Math.min(sl, O[j]) : Math.max(sl, O[j]), leg = s * (x / px - 1) - 2 * TAKER; ev = got1 ? { kind: 'stop après TP1', ret: got1.part + 0.25 * leg, j1: got1.j, jx: j, x } : { kind: 'stop', ret: leg, jx: j, x }; break; }
      if (!got1 && (s > 0 ? H[j] >= tp1 : Lo[j] <= tp1)) got1 = { j, part: 0.75 * (s * (tp1 / px - 1) - TAKER - MAKER) };
      if (got1 && (s > 0 ? H[j] >= tp2 : Lo[j] <= tp2)) { ev = { kind: 'TP1 + TP2', ret: got1.part + 0.25 * (s * (tp2 / px - 1) - TAKER - MAKER), j1: got1.j, jx: j, x: tp2 }; break; }
    }
    if (!ev) { j = i + 40; const leg = s * (C[j] / px - 1) - 2 * TAKER; ev = got1 ? { kind: 'TP1 puis délai', ret: got1.part + 0.25 * leg, j1: got1.j, jx: j, x: C[j] } : { kind: 'délai', ret: leg, jx: j, x: C[j] }; }
    let flip = null;
    if (ev.kind === 'stop') { const f0 = ev.jx, fs_ = -s, fpx = ev.x, fsl = fpx - fs_ * A[f0], fR = Math.abs(fpx - fsl) / fpx; let fx = null, fj, why = '40 bougies';
      for (fj = f0 + 1; fj <= Math.min(n - 1, f0 + 40); fj++) { if (fs_ > 0 ? Lo[fj] <= fsl : H[fj] >= fsl) { fx = fs_ > 0 ? Math.min(fsl, O[fj]) : Math.max(fsl, O[fj]); why = 'stop'; break; } if (fs_ > 0 ? C[fj] < B.mid[fj] : C[fj] > B.mid[fj]) { fx = C[fj]; why = 'retour à la moyenne'; break; } }
      if (fx === null) { fj = Math.min(n - 1, f0 + 40); fx = C[fj]; } const ret = fs_ * (fx / fpx - 1) - 2 * TAKER; flip = { j0: f0, px: fpx, sl: fsl, jx: fj, x: fx, why, R: ret / fR, ret }; }
    all.push({ sym, i, s, px, sl, tp1, tp2, R1, ev, R: ev.ret / R1, flip, data: { t, O, H, Lo, C, B } });
    i = Math.max(ev.jx, flip ? flip.jx : 0);
  }
}
/* 20 situations : un mélange représentatif des issues réelles */
const pick = (f, k) => { const z = all.filter(f), out = []; while (out.length < k && z.length) out.push(z.splice(Math.floor(rnd() * z.length), 1)[0]); return out; };
const freq = {}; all.forEach(x => freq[x.ev.kind] = (freq[x.ev.kind] || 0) + 1);
const sel = [].concat(pick(x => x.ev.kind === 'TP1 + TP2', 6), pick(x => x.ev.kind === 'stop' && x.flip && x.flip.R > 0, 4), pick(x => x.ev.kind === 'stop' && x.flip && x.flip.R <= 0, 6), pick(x => x.ev.kind === 'stop après TP1', 3), pick(x => x.ev.kind === 'TP1 puis délai' || x.ev.kind === 'délai', 1))
  .sort(() => rnd() - 0.5);
const fmtP = (v) => v >= 1000 ? v.toFixed(1) : v >= 10 ? v.toFixed(2) : v >= 1 ? v.toFixed(4) : v.toPrecision(4), dt = (s) => new Date(s * 1000).toISOString().slice(0, 16).replace('T', ' ');
function svg(x) {
  const { t, O, H, Lo, C, B } = x.data, a = x.i - 45, b = Math.min(C.length - 1, Math.max(x.ev.jx, x.flip ? x.flip.jx : 0) + 8), W = 900, Hh = 340, padR = 70, n = b - a + 1, bw = (W - padR) / n;
  let lo = Infinity, hi = -Infinity; for (let q = a; q <= b; q++) { lo = Math.min(lo, Lo[q], B.lo[q]); hi = Math.max(hi, H[q], B.up[q]); } [x.sl, x.tp2].concat(x.flip ? [x.flip.sl] : []).forEach(v => { lo = Math.min(lo, v); hi = Math.max(hi, v); });
  const m = (hi - lo) * 0.05; lo -= m; hi += m; const Y = (v) => (hi - v) / (hi - lo) * (Hh - 20) + 10, X = (q) => (q - a + 0.5) * bw;
  const g = [], fut = [];   // fut : ce qui se passe après l'entrée, caché jusqu'au clic
  const pts = (arr, q0, q1) => Array.from({ length: q1 - q0 + 1 }, (_, k) => `${X(q0 + k).toFixed(1)},${Y(arr[q0 + k]).toFixed(1)}`).join(' ');
  const band = (arr, col, dash) => { const st = `fill="none" stroke="${col}" stroke-width="1.3" ${dash ? 'stroke-dasharray="4 3"' : ''}`; g.push(`<polyline ${st} points="${pts(arr, a, x.i)}"/>`); fut.push(`<polyline ${st} points="${pts(arr, x.i, b)}"/>`); };
  band(B.up, '#42a5f5'); band(B.lo, '#42a5f5'); band(B.mid, '#42a5f580', true);
  for (let q = a; q <= b; q++) { const up = C[q] >= O[q], col = q === x.i ? '#f7c948' : up ? '#26a69a' : '#ef5350';
    (q > x.i ? fut : g).push(`<line x1="${X(q)}" x2="${X(q)}" y1="${Y(H[q])}" y2="${Y(Lo[q])}" stroke="${col}" stroke-width="1"/>`, `<rect x="${X(q) - bw * 0.35}" y="${Math.min(Y(O[q]), Y(C[q]))}" width="${bw * 0.7}" height="${Math.max(1, Math.abs(Y(O[q]) - Y(C[q])))}" fill="${col}"/>`); }
  const hl = (v, col, txt, q0, q1, dash, tgt) => (tgt || g).push(`<line x1="${X(q0)}" x2="${X(q1)}" y1="${Y(v)}" y2="${Y(v)}" stroke="${col}" stroke-width="1.4" ${dash ? 'stroke-dasharray="5 3"' : ''}/><text x="${W - padR + 4}" y="${Y(v) + 4}" fill="${col}" font-size="11">${txt}</text>`);
  const e = b; hl(x.px, '#4fc3f7', 'entrée', x.i, e); hl(x.sl, '#ef5350', 'stop', x.i, e); hl(x.tp1, '#26a69a', 'TP1 75 %', x.i, e, true); hl(x.tp2, '#26a69a', 'TP2 25 %', x.i, e, true);
  if (x.flip) { hl(x.flip.sl, '#ff9800', 'stop retourn.', x.flip.j0, x.flip.jx, false, fut); }
  const dot = (q, v, col, txt, below) => g.push(`<circle cx="${X(q)}" cy="${Y(v)}" r="4.5" fill="${col}" stroke="#000" stroke-width="1"/><text x="${X(q) > W - padR - 170 ? X(q) - 6 : X(q) + 6}" text-anchor="${X(q) > W - padR - 170 ? 'end' : 'start'}" y="${Y(v) + (below ? 16 : -8)}" fill="${col}" font-size="11" font-weight="600">${txt}</text>`);
  g.push(`<text x="${X(x.i)}" y="${x.s > 0 ? Y(Lo[x.i]) + 26 : Y(H[x.i]) - 14}" fill="#f7c948" font-size="16" text-anchor="middle">${x.s > 0 ? '▲' : '▼'}</text>`);
  const res = [];
  if (x.ev.j1 !== undefined) res.push([x.ev.j1, x.tp1, '#26a69a', 'TP1']);
  res.push([x.ev.jx, x.ev.x, x.ev.kind.startsWith('stop') ? '#ef5350' : '#26a69a', x.ev.kind === 'TP1 + TP2' ? 'TP2' : x.ev.kind.startsWith('stop') ? 'stop' : 'délai']);
  if (x.flip) res.push([x.flip.jx, x.flip.x, x.flip.R > 0 ? '#ff9800' : '#ef5350', `fin retournement (${x.flip.why})`]);
  const reveal = res.map(([q, v, c, tx], k) => { const s0 = g.length; dot(q, v, c, tx, k % 2); return g.splice(s0).join(''); }).join('');
  return `<svg viewBox="0 0 ${W} ${Hh}" width="100%"><rect width="${W}" height="${Hh}" fill="#131722"/>${g.join('')}<g class="res">${fut.join('')}${reveal}</g></svg>`;
}
const cards = sel.map((x, k) => {
  const R = (v) => `<b class="${v >= 0 ? 'up' : 'dn'}">${v >= 0 ? '+' : ''}${v.toFixed(2)} R</b>`;
  const res = `<div class="out"><div>Issue : <b>${x.ev.kind}</b> → ${R(x.R)} <small>(stop à ${(x.R1 * 100).toFixed(2)} % du prix, frais compris)</small></div>` +
    (x.flip ? `<div>Retournement (${x.s > 0 ? 'vente' : 'achat'} à ${fmtP(x.flip.px)}, stop ${fmtP(x.flip.sl)}) : sortie « ${x.flip.why} » → ${R(x.flip.R)}</div>` : '') + '</div>';
  return `<section class="card" id="s${k + 1}"><h2>${k + 1}. ${x.sym.replace('USDT', '')}/USDT 15 min — ${dt(x.data.t[x.i])} UTC — ${x.s > 0 ? 'ACHAT (mèche sous la bande basse)' : 'VENTE (mèche au-dessus de la bande haute)'}</h2>
  <div class="lv">Entrée <b>${fmtP(x.px)}</b> · stop <b class="dn">${fmtP(x.sl)}</b> · TP1 75 % <b class="up">${fmtP(x.tp1)}</b> · TP2 25 % <b class="up">${fmtP(x.tp2)}</b></div>
  <div class="ch hide">${svg(x)}</div>
  <div class="bt"><button onclick="vote(this,1)">Je l’aurais pris</button><button onclick="vote(this,0)">Pas pris</button><button onclick="show(this)">Voir le résultat</button><span class="v"></span></div>
  <div class="outw" hidden>${res}</div></section>`;
}).join('\n');
const tot = all.length, pct = (k) => ((freq[k] || 0) / tot * 100).toFixed(0);
const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>20 situations « mèche rejetée » en 15 minutes</title>
<style>body{background:#0e1117;color:#d1d4dc;font:14px/1.45 system-ui,Segoe UI,Arial,sans-serif;margin:0;padding:16px;max-width:980px;margin:auto}h1{font-size:20px;margin:4px 0 8px}h2{font-size:15px;margin:0 0 6px}
.card{background:#161b26;border:1px solid #262c3a;border-radius:10px;padding:12px;margin:14px 0}.lv{font-size:13px;margin-bottom:6px;color:#aab}.up{color:#26a69a}.dn{color:#ef5350}
.bt{display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap}button{background:#232a3b;color:#d1d4dc;border:1px solid #33405a;border-radius:6px;padding:6px 10px;cursor:pointer}button.on{background:#2962ff;border-color:#2962ff}
.hide .res{display:none}.out{margin-top:6px;padding:8px;background:#10141d;border-radius:6px}.note{background:#161b26;border:1px solid #262c3a;border-radius:10px;padding:10px 14px;color:#aab}.sum{position:sticky;top:0;background:#0e1117ee;padding:6px 0;font-size:13px;z-index:2}</style></head><body>
<h1>20 situations « mèche rejetée » en 15 minutes</h1>
<div class="note">Règle telle que testée : une bougie <b style="color:#f7c948">(en jaune)</b> dont la <b>mèche sort</b> de la bande de Bollinger 20 × 2 et qui <b>clôture à l’intérieur</b>, entre la bande et la moyenne → trade vers la moyenne, entrée à la clôture.
Stop serré à 0,1 ATR au-delà de la mèche. TP1 (75 %) à la moyenne, TP2 (25 %) à mi-chemin entre la moyenne et la bande opposée. 40 bougies maximum.
Si le stop est touché avant TP1 → <b>retournement</b> dans le sens de la cassure (stop 1 ATR, sortie quand le prix reclôture de l’autre côté de la moyenne). Frais OKX compris.<br>
Le graphique s’arrête à l’entrée visuellement ; « Voir le résultat » affiche la suite. Données Binance 2025-2026 (BTC, ETH, SOL, BNB, XRP, DOGE). Sur les ${tot} signaux de cette période : stop ${pct('stop')} %, TP1 + TP2 ${pct('TP1 + TP2')} %, stop après TP1 ${pct('stop après TP1')} %, délai ${(+pct('délai') + +pct('TP1 puis délai'))} %. Les 20 cas ci-dessous sont tirés au hasard dans chaque type d’issue.</div>
<div class="sum" id="sum"></div>
${cards}
<script>
const V={};function upd(){const a=Object.values(V);document.getElementById('sum').textContent=a.length?('Tes choix : '+a.filter(x=>x).length+' pris / '+a.length+' jugés'):'';}
function vote(b,v){const c=b.closest('.card');c.querySelectorAll('.bt button').forEach(x=>{if(x.textContent!=='Voir le résultat')x.classList.remove('on')});b.classList.add('on');V[c.id]=v;upd();}
function show(b){const c=b.closest('.card');c.querySelector('.ch').classList.remove('hide');c.querySelector('.outw').hidden=false;b.disabled=true;}
</script></body></html>`;
fs.writeFileSync(OUT, html); console.log(`${OUT} : ${sel.length} situations sur ${tot} signaux`, freq);
