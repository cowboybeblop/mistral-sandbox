/* Test à l'aveugle (série 2) — révélation d'un lot de 5 paris, après qu'ils sont écrits. Protocole : docs/TEST_AVEUGLE_15M_PROTOCOLE.md.
   Refuse de révéler un cas sans pari valide. Compte le scénario (±2,5 ATR en 4 h, en 1 minute), simule le trade en 1 minute (frais OKX),
   et ses deux témoins (même trade à l'envers ; achat au contact ±1,5 ATR). Dessine l'image révélée (suite + trade).
   Paris : docs/test_aveugle_15m/paris.json = [{ n, scenario: 'hausse'|'baisse'|'median', sens: 'achat'|'vente',
            entree: décalage en ATR depuis P0 (0 = au marché au contact ; sinon ordre limite, 2 h max), stop, objectif (décalages en ATR depuis P0), hypotheses }]
   Usage : node study/test_aveugle_reveal.js <lot (1-20)> <fichier scellé> <dossier CSV 15m> */
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const Lb = require('./touche_lib.js'), { nn, IND, fmtP, dt } = Lb;
const [LOT, SEAL, DIR] = process.argv.slice(2), lot = +LOT, BIN = process.env.MODE === 'binaire', D = path.join(__dirname, '..', 'docs', BIN ? 'test_aveugle_15m_binaire' : 'test_aveugle_15m');   // MODE=binaire : test n° 2, hausse / baisse sur 24 h
const PARIS = JSON.parse(fs.readFileSync(path.join(D, 'paris.json'), 'utf8')), RES_F = path.join(D, 'resultats.json');
const RES = fs.existsSync(RES_F) ? JSON.parse(fs.readFileSync(RES_F, 'utf8')) : {};
const CAS = JSON.parse(fs.readFileSync(SEAL, 'utf8')), K = 2.5, TAKER = 0.001, MAKER = 0.0008, slip = (rk) => rk <= 10 ? 0.0001 : 0.0003;
const ns = [1, 2, 3, 4, 5].map(k => 5 * (lot - 1) + k);
function check(b, e) { if (!b) return 'pari absent'; if (!(BIN ? ['hausse', 'baisse'] : ['hausse', 'baisse', 'median']).includes(b.scenario)) return 'scénario invalide'; if (BIN && (b.scenario === 'hausse') !== (b.sens === 'achat')) return 'trade dans le mauvais sens'; if (!['achat', 'vente'].includes(b.sens)) return 'sens invalide';
  const s = b.sens === 'achat' ? 1 : -1; if (s * b.entree > 0) return 'ordre limite du mauvais côté'; if (!(s * (b.entree - b.stop) > 0 && s * (b.objectif - b.entree) > 0)) return 'stop / objectif incohérents'; if (!(b.hypotheses || '').trim()) return 'hypothèses absentes'; return null; }
for (const n of ns) { const err = check(PARIS.find(p => p.n === n), CAS[n - 1]); if (err) { console.error(`Cas ${n} : ${err}. Rien n'est révélé.`); process.exit(1); } }
/* simulation d'un trade en bougies 1 minute (path : minutes après le contact) */
function sim(e, s, offIn, offStop, offObj) {
  const P = e.path1m, en = e.P0 + offIn * e.atr, st = e.P0 + offStop * e.atr, ob = e.P0 + offObj * e.atr, limit = offIn !== 0; let j0 = -1;
  if (!limit) j0 = 0; else for (let j = 0; j < 120; j++) if (s > 0 ? P[j][3] < en : P[j][2] > en) { j0 = j + 1; break; }
  if (j0 < 0) return { fill: false, R: 0, why: 'ordre limite non exécuté' };
  const fin = limit ? MAKER : TAKER + slip(e.rk); let x = null, why = '8 h', fout = TAKER + slip(e.rk), jx = P.length - 1;
  for (let j = j0; j < P.length; j++) { const [, o, h, l] = P[j];
    if (s > 0 ? l <= st : h >= st) { x = s > 0 ? Math.min(st, o) : Math.max(st, o); why = 'stop'; jx = j; break; }
    if (s > 0 ? h >= ob : l <= ob) { x = ob; why = 'objectif'; fout = MAKER; jx = j; break; } }
  if (x === null) x = P[P.length - 1][4];
  const R = (s * (x / en - 1) - fin - fout) / (Math.abs(en - st) / en);
  return { fill: true, R, why, en, st, ob, x, tIn: limit ? P[j0 - 1][0] : e.tTouch, tOut: P[jx][0] };
}
function scen(e) { if (BIN) { const up = e.P0 + K * e.atr, dn = e.P0 - K * e.atr; for (const [t, , h, l] of e.path1m) { const a = h >= up, b = l <= dn; if (a && b) return { v: 'ambigu', t }; if (a) return { v: 'hausse', t }; if (b) return { v: 'baisse', t }; } return { v: e.path1m[e.path1m.length - 1][4] >= e.P0 ? 'hausse' : 'baisse', t: null }; }
  const up = e.P0 + K * e.atr, dn = e.P0 - K * e.atr; for (let j = 0; j < 240; j++) { const [t, , h, l] = e.path1m[j]; const a = h >= up, b = l <= dn; if (a && b) return { v: 'ambigu', t }; if (a) return { v: 'hausse', t }; if (b) return { v: 'baisse', t }; } return { v: 'median', t: null }; }
/* ---------- image révélée ---------- */
function chart(e, b, r, sc) {
  const m = Lb.load(DIR, e.sym), i = e.i, a = i - 80, z = Math.min(m.n - 1, i + (BIN ? 96 : 33)), sub = { sym: e.sym }; for (const k of ['t', 'o', 'h', 'l', 'c', 'v', 'tb']) sub[k] = m[k].slice(Math.max(0, i - 400), z + 1);
  sub.n = sub.c.length; const off = Math.max(0, i - 400), M = { t: sub.t, o: sub.o, h: sub.h, l: sub.l, c: sub.c, v: sub.v }; M.bb = IND.bbands(sub.c, 20, 2); M.e50 = IND.ema(sub.c, 50); M.e200 = IND.ema(sub.c, 200);
  const I = (q) => q - off, A0 = a, B0 = z, W = 1180, padR = 70, N = B0 - A0 + 1, bw = (W - padR) / N, X = (q) => (q - A0 + 0.5) * bw, PY = [24, 620], VY = [632, 720], HT = 730;
  let lo = Infinity, hi = -Infinity; for (let q = A0; q <= B0; q++) { lo = Math.min(lo, sub.l[I(q)]); hi = Math.max(hi, sub.h[I(q)]); } for (const v of [e.P0 + K * e.atr, e.P0 - K * e.atr].concat(r.fill ? [r.st, r.ob] : [])) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const pad = (hi - lo) * 0.04; lo -= pad; hi += pad; const Y = (v) => PY[0] + (hi - v) / (hi - lo) * (PY[1] - PY[0]), g = [];
  const xt = (t) => X(i + (t - m.t[i]) / 900 - 0.5);
  const line = (arr, col, w, dash) => { let d = '', pen = false; for (let q = A0; q <= B0; q++) { const v = arr[I(q)]; if (!nn(v)) { pen = false; continue; } d += (pen ? 'L' : 'M') + X(q).toFixed(1) + ',' + Y(v).toFixed(1); pen = true; } g.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`); };
  g.push(`<rect x="${xt(e.tTouch)}" y="0" width="${W - padR - xt(e.tTouch)}" height="${HT}" fill="#ffffff07"/><text x="${xt(e.tTouch) + 6}" y="16" fill="#8a93a6" font-size="11">SUITE RÉVÉLÉE</text>`);
  line(M.bb.up, '#2962ff', 1.2); line(M.bb.lo, '#2962ff', 1.5); line(M.bb.mid, '#ff6d00aa', 1, '4 3'); line(M.e50, '#00bcd4', 1); line(M.e200, '#ffa726', 1.3);
  for (let q = A0; q <= B0; q++) { const k = I(q), up = sub.c[k] >= sub.o[k], col = up ? '#26a69a' : '#ef5350', x = X(q); g.push(`<line x1="${x}" x2="${x}" y1="${Y(sub.h[k])}" y2="${Y(sub.l[k])}" stroke="${col}"/><rect x="${x - bw * 0.36}" y="${Y(Math.max(sub.o[k], sub.c[k]))}" width="${bw * 0.72}" height="${Math.max(1, Math.abs(Y(sub.o[k]) - Y(sub.c[k])))}" fill="${col}"/>`); }
  const x4 = xt(e.tTouch + (BIN ? 8 : 4) * 3600);
  g.push(`<line x1="${xt(e.tTouch)}" x2="${xt(e.tTouch)}" y1="0" y2="${HT}" stroke="#ffd600" stroke-dasharray="3 3"/>`);
  for (const [k, col, lab] of [[K, '#66bb6a', '+2,5 ATR (hausse)'], [0, '#ffd600', 'P0'], [-K, '#ef5350', '−2,5 ATR (baisse)']]) g.push(`<line x1="${xt(e.tTouch)}" x2="${x4}" y1="${Y(e.P0 + k * e.atr)}" y2="${Y(e.P0 + k * e.atr)}" stroke="${col}" stroke-dasharray="2 3"/><text x="${x4 + 3}" y="${Y(e.P0 + k * e.atr) + 4}" fill="${col}" font-size="10">${lab}</text>`);
  g.push(`<line x1="${x4}" x2="${x4}" y1="${PY[0]}" y2="${PY[1]}" stroke="#8a93a6" stroke-dasharray="1 4"/><text x="${x4 + 3}" y="${PY[0] + 12}" fill="#8a93a6" font-size="10">${BIN ? '8 h (suite sur 24 h)' : '4 h'}</text>`);
  if (r.fill) { const x0 = xt(r.tIn), x1 = xt(r.tOut); for (const [v, col, lab] of [[r.en, '#4fc3f7', 'entrée'], [r.st, '#ef5350', 'stop'], [r.ob, '#66bb6a', 'objectif']]) g.push(`<line x1="${x0}" x2="${Math.max(x1, x0 + 8)}" y1="${Y(v)}" y2="${Y(v)}" stroke="${col}" stroke-width="2"/><text x="${x0 - 4}" y="${Y(v) + 4}" fill="${col}" font-size="11" text-anchor="end">${lab}</text>`);
    g.push(`<circle cx="${x1}" cy="${Y(r.x)}" r="5" fill="${r.R > 0 ? '#66bb6a' : '#ef5350'}" stroke="#000"/>`); }
  else if (b.entree !== 0) g.push(`<line x1="${xt(e.tTouch)}" x2="${xt(e.tTouch + 7200)}" y1="${Y(e.P0 + b.entree * e.atr)}" y2="${Y(e.P0 + b.entree * e.atr)}" stroke="#4fc3f7" stroke-dasharray="4 3"/><text x="${xt(e.tTouch + 7200) + 3}" y="${Y(e.P0 + b.entree * e.atr) + 4}" fill="#4fc3f7" font-size="11">limite non exécutée</text>`);
  { let vm = 0; for (let q = A0; q <= B0; q++) vm = Math.max(vm, sub.v[I(q)]); for (let q = A0; q <= B0; q++) { const k = I(q), hh = (sub.v[k] / vm) * (VY[1] - VY[0]); g.push(`<rect x="${X(q) - bw * 0.36}" y="${VY[1] - hh}" width="${bw * 0.72}" height="${hh}" fill="${sub.c[k] >= sub.o[k] ? '#26a69a' : '#ef5350'}" opacity="0.6"/>`); } }
  for (let k = 0; k <= 5; k++) { const v = lo + (hi - lo) * k / 5; g.push(`<text x="${W - padR + 3}" y="${Y(v) + 4}" fill="#5d6575" font-size="10">${fmtP(v)}</text>`); }
  const ok = b.scenario === sc.v, col = (x) => x ? '#66bb6a' : '#ef5350';
  const box = `<div class="pn"><p><b>Pari</b> : scénario <b>${b.scenario}</b> · ${b.sens} ${b.entree === 0 ? 'au marché au contact' : 'limite à ' + (b.entree > 0 ? '+' : '') + b.entree + ' ATR'} · stop ${b.stop} ATR · objectif ${b.objectif} ATR</p><p style="color:#aab">${b.hypotheses}</p>
<p><b>Issue</b> : <b style="color:${col(ok)}">${sc.v}</b> (${ok ? 'scénario juste' : 'scénario faux'})</p><p><b>Trade</b> : ${r.fill ? `sortie ${r.why}, <b style="color:${col(r.R > 0)}">${r.R >= 0 ? '+' : ''}${r.R.toFixed(2)} R</b> après frais` : r.why}</p></div>`;
  return `<div class="card" id="c${e.n}"><div class="hd"><b>#${e.n}</b> · ${e.sym.replace('USDT', '')} · contact ${dt(e.tTouch)} UTC · P0 ${fmtP(e.P0)} · ATR ${fmtP(e.atr)}</div><div class="bd"><svg viewBox="0 0 ${W} ${HT}" width="${W}" height="${HT}"><rect width="${W}" height="${HT}" fill="#131722"/>${g.join('')}</svg>${box}</div></div>`;
}
const cards = [];
for (const n of ns) { const e = CAS[n - 1], b = PARIS.find(p => p.n === n), s = b.sens === 'achat' ? 1 : -1, sc = scen(e);
  const r = sim(e, s, b.entree, b.stop, b.objectif), mir = sim(e, -s, -b.entree, -b.stop, -b.objectif), ach = BIN ? sim(e, 1, 0, -2.5, 2.5) : sim(e, 1, 0, -1.5, 1.5);
  RES[n] = { n, sym: e.sym, tTouch: e.tTouch, issue: sc.v, pari: b.scenario, juste: b.scenario === sc.v, sens: b.sens, rempli: r.fill, sortie: r.why, R: r.R, R_envers: mir.R, R_achat: ach.R };
  cards.push(chart(e, b, r, sc)); }
fs.writeFileSync(RES_F, JSON.stringify(RES, null, 1));
const css = `body{background:#0b0e14;color:#d1d4dc;font:12px system-ui,sans-serif;margin:0}.card{width:1580px;padding:6px;box-sizing:border-box}.hd{font-size:14px;padding:4px 2px 6px}.bd{display:flex;gap:8px}.pn{width:380px;font-size:13px}`;
const html = path.join(path.dirname(SEAL), `revele_${lot}.html`); fs.writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${css}</style>${cards.join('')}`);
execSync(`node ${path.join(path.dirname(SEAL), '..', 'shot2.js')} ${html} ${D} revele`);
/* ---------- comptes ---------- */
const all = Object.values(RES), N = all.length, pct = (x) => (100 * x).toFixed(0) + ' %', mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);
const ci = (k, n) => { const p = k / n, z = 1.96, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return `${pct(c - h)}-${pct(c + h)}`; };
for (const n of ns) { const x = RES[n]; console.log(`#${n} ${x.sym} : pari ${x.pari} / issue ${x.issue} ${x.juste ? 'JUSTE' : 'faux'} · trade ${x.sens} ${x.rempli ? x.sortie + ' ' + x.R.toFixed(2) + ' R' : 'non exécuté'} · à l'envers ${x.R_envers.toFixed(2)} R · achat témoin ${x.R_achat.toFixed(2)} R`); }
const kj = all.filter(x => x.juste).length, kt = all.filter(x => x.R > 0).length, kb = all.filter(x => x.juste && x.R > 0).length, iss = {}; all.forEach(x => iss[x.issue] = (iss[x.issue] || 0) + 1);
console.log(`\nCumul ${N} paris : scénario juste ${kj}/${N} = ${pct(kj / N)} (IC 95 % ${ci(kj, N)}) · trade gagnant ${kt}/${N} = ${pct(kt / N)} · les deux ${kb}/${N} = ${pct(kb / N)}`);
console.log(`R moyen ${mean(all.map(x => x.R)).toFixed(2)} (total ${all.reduce((s, x) => s + x.R, 0).toFixed(1)} R) · même trade à l'envers ${mean(all.map(x => x.R_envers)).toFixed(2)} · achat témoin ${mean(all.map(x => x.R_achat)).toFixed(2)} · issues : ${JSON.stringify(iss)}`);
