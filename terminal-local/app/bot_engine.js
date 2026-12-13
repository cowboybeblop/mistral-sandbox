/* Moteur du bot fictif (v3) : calculs purs, sans DOM. Utilisé :
   - dans un Web Worker créé à partir du texte de BotEngineFactory (aucun fichier à charger, marche aussi en file://) ;
   - dans la page pour les règles de gestion de position (mêmes fonctions que la simulation) ;
   - dans Node pour les tests (module.exports).

   Principe
   1. Caractéristiques causales de chaque bougie clôturée (rendements en ATR, RSI, Bollinger, mèches, volume, flux acheteur, régime de volatilité, heure…).
   2. Experts : plusieurs sous-ensembles de caractéristiques × deux tailles de voisinage. Chaque expert cherche les situations passées les plus proches
      (k plus proches voisins, pondération tricube) et en déduit le mouvement moyen à 1, 2, 3, 4 et 5 bougies (en ATR) et la part de hausses.
   3. Pondération en ligne : quand le résultat d'une prévision est connu, l'expert reçoit le gain qu'aurait donné le fait de suivre son sens.
      Le poids d'un expert = son ratio d'information récent (moyenne / écart-type de ces gains), mis à zéro s'il est négatif.
   4. Walk-forward : toutes les prévisions passées sont refaites avec les seules données de l'époque (voisins dont l'issue était déjà connue).
   5. Politique de trading (seuil, horizon, TP, SL, stop suiveur, seuil de rentabilité, sortie sur retournement, prolongation) choisie sur une
      période de calibration, puis jugée sur une période plus récente jamais utilisée pour le choix (hors échantillon), contre des milliers de
      traders qui entrent aux mêmes instants dans un sens tiré à pile ou face. */
function BotEngineFactory() {
  'use strict';
  const HM = 5, WARM = 130, fin = Number.isFinite;
  /* tactiques : 5 horizons (en bougies) chacune */
  const TACTICS = { scalp: { name: 'Scalp (1 à 5 bougies)', hs: [1, 2, 3, 4, 5] }, swing: { name: 'Swing (4 à 30 bougies)', hs: [4, 8, 12, 20, 30] } };
  const tacticFor = (tf) => tf <= 300 ? 'scalp' : 'swing';

  /* ---------- indicateurs de base (tableaux) ---------- */
  function ema(x, p) { const n = x.length, out = new Float64Array(n), k = 2 / (p + 1); let e = x[0]; for (let i = 0; i < n; i++) { e = i ? e + k * (x[i] - e) : x[0]; out[i] = e; } return out; }
  function sma(x, p) { const n = x.length, out = new Float64Array(n).fill(NaN); let s = 0; for (let i = 0; i < n; i++) { s += x[i]; if (i >= p) s -= x[i - p]; if (i >= p - 1) out[i] = s / p; } return out; }
  function rollSd(x, p) { const n = x.length, out = new Float64Array(n).fill(NaN); let s = 0, q = 0; for (let i = 0; i < n; i++) { s += x[i]; q += x[i] * x[i]; if (i >= p) { s -= x[i - p]; q -= x[i - p] * x[i - p]; } if (i >= p - 1) { const m = s / p; out[i] = Math.sqrt(Math.max(0, q / p - m * m)); } } return out; }
  function rollMax(x, p) { const n = x.length, out = new Float64Array(n); for (let i = 0; i < n; i++) { let m = -Infinity; for (let j = Math.max(0, i - p + 1); j <= i; j++) if (x[j] > m) m = x[j]; out[i] = m; } return out; }
  function rollMin(x, p) { const n = x.length, out = new Float64Array(n); for (let i = 0; i < n; i++) { let m = Infinity; for (let j = Math.max(0, i - p + 1); j <= i; j++) if (x[j] < m) m = x[j]; out[i] = m; } return out; }
  function atrW(h, l, c, p) {
    const n = c.length, out = new Float64Array(n).fill(NaN); let s = 0, a = NaN;
    for (let i = 0; i < n; i++) { const tr = i ? Math.max(h[i] - l[i], Math.abs(h[i] - c[i - 1]), Math.abs(l[i] - c[i - 1])) : h[i] - l[i];
      if (i < p) { s += tr; if (i === p - 1) { a = s / p; out[i] = a; } } else { a = (a * (p - 1) + tr) / p; out[i] = a; } }
    return out;
  }
  function rsiW(c, p) {
    const n = c.length, out = new Float64Array(n).fill(NaN); let g = 0, l = 0;
    for (let i = 1; i < n; i++) { const d = c[i] - c[i - 1], up = d > 0 ? d : 0, dn = d < 0 ? -d : 0;
      if (i <= p) { g += up / p; l += dn / p; } else { g = (g * (p - 1) + up) / p; l = (l * (p - 1) + dn) / p; }
      if (i >= p) out[i] = l === 0 ? (g === 0 ? 50 : 100) : 100 - 100 / (1 + g / l); }
    return out;
  }

  /* ---------- caractéristiques causales ---------- */
  const NAMES = ['Rendement 1 bougie', 'Rendement 2 bougies', 'Rendement 3 bougies', 'Rendement 5 bougies', 'Rendement 10 bougies', 'Rendement 20 bougies',
    'Écart EMA 20', 'Écart EMA 50', 'RSI 14', 'RSI 3', 'Position Bollinger', 'Stochastique 14', 'Corps', 'Mèche haute', 'Mèche basse', 'Amplitude',
    'Volume relatif', 'Flux acheteur', 'Régime de volatilité', 'Distance au plus haut 20', 'Distance au plus bas 20', 'Série de bougies', 'Heure (sin)', 'Heure (cos)'];
  const SUBSETS = [
    { name: 'Momentum court', f: [0, 1, 2, 3, 12, 21] },
    { name: 'Retour à la moyenne', f: [8, 9, 10, 11, 6, 19, 20] },
    { name: 'Bougie et flux', f: [12, 13, 14, 15, 16, 17] },
    { name: 'Tendance et régime', f: [3, 4, 5, 6, 7, 18] },
    { name: 'Synthèse', f: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] },
    { name: 'Horaire', f: [22, 23, 0, 2, 16, 18], intraday: true }
  ];
  const clip = (v, a) => v > a ? a : v < -a ? -a : v;
  /* B : {o,h,l,c,v,tbv,t} (tableaux), tf en secondes. Retour : { cols (une Float64Array par caractéristique), atr } ; NaN avant WARM. */
  function coreFeatures(B, tf) {
    const { o, h, l, c, v, tbv, t } = B, n = c.length, cols = NAMES.map(() => new Float64Array(n).fill(NaN));
    const atr0 = atrW(h, l, c, 14), A = new Float64Array(n), atrF = new Float64Array(n);
    for (let i = 0; i < n; i++) { A[i] = fin(atr0[i]) ? Math.max(atr0[i], c[i] * 1e-5) : NaN; atrF[i] = fin(A[i]) ? A[i] : (h[i] - l[i]) || c[i] * 1e-5; }
    const e20 = ema(c, 20), e50 = ema(c, 50), r14 = rsiW(c, 14), r3 = rsiW(c, 3), m20 = sma(c, 20), s20 = rollSd(c, 20), hh14 = rollMax(h, 14), ll14 = rollMin(l, 14), hh20 = rollMax(h, 20), ll20 = rollMin(l, 20);
    const lv = Array.from(v, x => Math.log(1 + Math.max(0, x))), lv20 = sma(lv, 20), a100 = sma(atrF, 100);
    const imb = Array.from(v, (x, i) => x > 0 && fin(tbv[i]) ? clip(tbv[i] / x - 0.5, 0.5) : 0);
    let run = 0;
    for (let i = 0; i < n; i++) {
      const s = c[i] > o[i] ? 1 : c[i] < o[i] ? -1 : 0; run = s === 0 ? 0 : (Math.sign(run) === s ? run + s : s);
      if (i < WARM) continue;
      const a = A[i], ci = c[i], R = (k) => clip((ci - c[i - k]) / a, 12);
      cols[0][i] = R(1); cols[1][i] = R(2); cols[2][i] = R(3); cols[3][i] = R(5); cols[4][i] = R(10); cols[5][i] = R(20);
      cols[6][i] = clip((ci - e20[i]) / a, 12); cols[7][i] = clip((ci - e50[i]) / a, 15);
      cols[8][i] = (r14[i] - 50) / 20; cols[9][i] = (r3[i] - 50) / 30;
      cols[10][i] = s20[i] > 0 ? clip((ci - m20[i]) / (2 * s20[i]), 3) : 0;
      cols[11][i] = hh14[i] > ll14[i] ? ((ci - ll14[i]) / (hh14[i] - ll14[i]) - 0.5) * 2 : 0;
      cols[12][i] = clip((ci - o[i]) / a, 6); cols[13][i] = clip((h[i] - Math.max(o[i], ci)) / a, 6); cols[14][i] = clip((Math.min(o[i], ci) - l[i]) / a, 6); cols[15][i] = clip((h[i] - l[i]) / a, 8);
      cols[16][i] = clip(lv[i] - lv20[i], 4); cols[17][i] = (imb[i] + imb[i - 1] + imb[i - 2]) / 3 * 4;
      cols[18][i] = a100[i] > 0 ? clip(Math.log(atrF[i] / a100[i]), 3) : 0;
      cols[19][i] = clip((hh20[i] - ci) / a, 12); cols[20][i] = clip((ci - ll20[i]) / a, 12); cols[21][i] = clip(run, 6) / 3;
      const ph = ((t[i] + tf) % 86400) / 86400 * 2 * Math.PI; cols[22][i] = Math.sin(ph); cols[23][i] = Math.cos(ph);
    }
    return { cols, atr: A };
  }

  /* ---------- matrices standardisées par sous-ensemble ---------- */
  function Mat(d, cap) { this.d = d; this.n = 0; this.buf = new Float32Array(Math.max(16, cap) * d); }
  Mat.prototype.push = function (row) { if ((this.n + 1) * this.d > this.buf.length) { const b = new Float32Array(this.buf.length * 2); b.set(this.buf); this.buf = b; } this.buf.set(row, this.n * this.d); this.n++; };

  /* k plus proches voisins sur les lignes [lo, hi] ; outIdx / outD triés par distance croissante (distances au carré) */
  function knn(M, q, lo, hi, K, outIdx, outD) {
    const d = M.d, buf = M.buf; let cnt = 0, worst = Infinity;
    for (let j = lo; j <= hi; j++) {
      let s = 0; const off = j * d;
      for (let k = 0; k < d; k++) { const u = buf[off + k] - q[k]; s += u * u; if (s >= worst) break; }
      if (s >= worst) continue;
      let p = cnt < K ? cnt++ : K - 1;
      while (p > 0 && outD[p - 1] > s) { outD[p] = outD[p - 1]; outIdx[p] = outIdx[p - 1]; p--; }
      outD[p] = s; outIdx[p] = j; if (cnt === K) worst = outD[K - 1];
    }
    return cnt;
  }

  /* ---------- état du moteur ---------- */
  function newState(cfg) {
    return { cfg, o: [], h: [], l: [], c: [], v: [], tbv: [], t: [], A: [], nExt: 0, mu: null, sd: null, mats: [], experts: [], ws: 0, pred: [], prob: [], skill: [], ens: { mu: [], p: [], sd: [] }, ensSkill: [], counters: { preds: 0, sims: 0, rands: 0 } };
  }
  function rowOf(cols, i, nExt, ext, extRow) { const r = new Float64Array(NAMES.length + nExt); for (let k = 0; k < NAMES.length; k++) r[k] = cols[k][i]; for (let k = 0; k < nExt; k++) r[NAMES.length + k] = extRow ? extRow[k] : ext[k][i]; return r; }
  function zRow(st, raw) { const z = new Float32Array(raw.length); for (let k = 0; k < raw.length; k++) { const v = (raw[k] - st.mu[k]) / st.sd[k]; z[k] = fin(v) ? clip(v, 4) : 0; } return z; }
  function subRows(st, z) { return st.subsets.map(s => { const q = new Float32Array(s.f.length); s.f.forEach((k, m) => { q[m] = z[k]; }); return q; }); }
  function pushRow(st, raw) { const z = zRow(st, raw); st.subsets.forEach((s, si) => { const q = new Float32Array(s.f.length); s.f.forEach((k, m) => { q[m] = z[k]; }); st.mats[si].push(q); }); }

  /* prévisions de tous les experts pour une requête d'indice iq (les voisins j vérifient j + 5 ≤ iq − 1, issue connue) */
  const KB = { idx: new Int32Array(512), d: new Float64Array(512) };
  /* hi : dernier voisin admissible (son issue à 5 bougies doit être une bougie clôturée connue au moment de la requête) */
  function predictAll(st, qs, hi, keepNb) {
    const lo = Math.max(WARM, hi - st.cfg.pool + 1), out = [];
    if (hi - lo < 60) return null;
    const c = st.c, A = st.A;
    st.subsets.forEach((s, si) => {
      const Kmax = Math.max(...st.Ks); if (Kmax > KB.idx.length) { KB.idx = new Int32Array(Kmax); KB.d = new Float64Array(Kmax); }
      const cnt = knn(st.mats[si], qs[si], lo, hi, Kmax, KB.idx, KB.d);
      st.Ks.forEach(K => {
        const k = Math.min(K, cnt), dK = Math.sqrt(KB.d[k - 1]) * 1.0001 + 1e-9, mu = new Float64Array(HM), pu = new Float64Array(HM), sd = new Float64Array(HM);
        let W = 0;
        const w = new Float64Array(k); for (let m = 0; m < k; m++) { const u = Math.sqrt(KB.d[m]) / dK, x = 1 - u * u * u; w[m] = x * x * x + 1e-6; W += w[m]; }
        for (let hh = 1; hh <= HM; hh++) {
          let s1 = 0, s2 = 0, up = 0;
          const hz = st.hs[hh - 1]; for (let m = 0; m < k; m++) { const j = KB.idx[m], y = (c[j + hz] - c[j]) / A[j]; s1 += w[m] * y; s2 += w[m] * y * y; if (y > 0) up += w[m]; }
          const mm = s1 / W; mu[hh - 1] = mm; pu[hh - 1] = up / W; sd[hh - 1] = Math.sqrt(Math.max(0, s2 / W - mm * mm));
        }
        out.push(keepNb ? { mu, p: pu, sd, nb: Array.from(KB.idx.subarray(0, k)) } : { mu, p: pu, sd });
      });
    });
    st.counters.preds += out.length;
    return out;
  }
  function weightsOf(st, hh) {
    return st.experts.map((_, e) => { const s = st.skill[e][hh - 1]; if (s.n < 40) return 1; const ir = s.m / Math.sqrt(s.v + 1e-12); return ir > 0 ? ir : 0; });
  }
  function ensemble(st, P) {
    const mu = new Float64Array(HM), p = new Float64Array(HM).fill(0.5), sd = new Float64Array(HM), wts = [];
    for (let hh = 1; hh <= HM; hh++) {
      const w = weightsOf(st, hh), W = w.reduce((a, b) => a + b, 0); wts.push(w);
      if (W <= 0) continue;
      let m = 0, q = 0, s = 0; P.forEach((x, e) => { if (!w[e]) return; m += w[e] * x.mu[hh - 1]; q += w[e] * x.p[hh - 1]; s += w[e] * x.sd[hh - 1]; });
      mu[hh - 1] = m / W; p[hh - 1] = q / W; sd[hh - 1] = s / W;
    }
    return { mu, p, sd, wts };
  }
  const upd = (s, x) => { s.n++; const a = Math.max(1 / s.n, 1 / 300); s.m += a * (x - s.m); s.v += a * (x * x - s.v); };
  /* les prévisions faites à i − h deviennent vérifiables à la clôture de i */
  function resolve(st, i) {
    const c = st.c, A = st.A;
    for (let hh = 1; hh <= HM; hh++) {
      const k = i - st.hs[hh - 1], q = k - st.ws; if (q < 0) continue;
      const act = (c[i] - c[k]) / A[k];
      st.experts.forEach((_, e) => { const mu = st.pred[e][hh - 1][q]; if (fin(mu) && mu !== 0) upd(st.skill[e][hh - 1], Math.sign(mu) * act); });
      const em = st.ens.mu[hh - 1][q]; if (fin(em) && em !== 0) upd(st.ensSkill[hh - 1], Math.sign(em) * act);
    }
  }
  function stepClosed(st, i, qs) {
    resolve(st, i);
    const P = predictAll(st, qs, i - st.hs[HM - 1]) || st.experts.map(() => ({ mu: new Float64Array(HM).fill(NaN), p: new Float64Array(HM).fill(0.5), sd: new Float64Array(HM) }));
    const E = ensemble(st, P.map(x => ({ mu: x.mu.map(v => fin(v) ? v : 0), p: x.p, sd: x.sd })));
    st.experts.forEach((_, e) => { for (let hh = 0; hh < HM; hh++) { st.pred[e][hh].push(P[e].mu[hh]); } });
    for (let hh = 0; hh < HM; hh++) { st.ens.mu[hh].push(E.mu[hh]); st.ens.p[hh].push(E.p[hh]); st.ens.sd[hh].push(E.sd[hh]); }
    return { P, E };
  }
  const ensAt = (st, i) => { const q = i - st.ws; if (q < 0 || q >= st.ens.mu[0].length) return null; return { mu: st.ens.mu.map(a => a[q]), p: st.ens.p.map(a => a[q]), sd: st.ens.sd.map(a => a[q]) }; };

  /* ---------- politique : décision d'entrée et gestion de position (communes à la simulation et au direct) ---------- */
  /* mu : mouvement attendu (ATR) aux horizons 1..5 ; costATR : coût aller-retour en ATR. Retour : { side, h, edge, mu } ou null */
  /* hz : horizons en bougies de la tactique ; best.h = rang de l'horizon (1..5), best.bars = durée en bougies */
  function decide(mu, costATR, pol, hz) {
    hz = hz || [1, 2, 3, 4, 5]; let best = null; const hs = pol.h ? [pol.h] : [1, 2, 3, 4, 5];
    for (const hh of hs) { const m = mu[hh - 1]; if (!fin(m) || m === 0) continue; const edge = Math.abs(m) - costATR, score = edge / Math.sqrt(hz[hh - 1]); if (!best || score > best.score) best = { side: Math.sign(m), h: hh, bars: hz[hh - 1], edge, score, mu: m }; }
    if (!best || best.edge < pol.thr) return null;
    if (pol.agree) for (let hh = 1; hh <= best.h; hh++) if (Math.sign(mu[hh - 1]) !== best.side) return null;
    return best;
  }
  /* ouverture : entrée au prix px, ATR a, horizon H */
  /* cost : frais + glissement par côté (fraction). Ratio minimum 1:1 : l'objectif est au moins aussi loin que le stop.
     pos.fee = prix à partir duquel les frais aller-retour sont remboursés (+ 0,02 % de marge). */
  function openPos(side, px, a, pol, H, cost) {
    let sl = px - side * pol.sl * a; if (pol.trail > 0) { const tr = px - side * pol.trail * a; if (side * (tr - sl) > 0) sl = tr; }   // stop suiveur actif dès l'entrée
    const tp = pol.tp > 0 ? px + side * Math.max(pol.tp * a, Math.abs(px - sl)) : 0, c = cost || 0;
    return { side, entry: px, a, sl, sl0: sl, tp, tp0: tp, H, H0: H, age: 0, best: px, ext: 0, moves: 0, fee: px * (1 + side * (2 * c + 0.0002)), paid: false, extFee: 0 };
  }
  /* un morceau de prix (bougie complète ou bougie en cours) postérieur à l'entrée : touche du stop ou de l'objectif EN VIGUEUR.
     Le stop est testé avant l'objectif (hypothèse prudente quand les deux sont touchés dans la même bougie). Retour : { exit, why } ou {} */
  function onPrice(pos, b, pol, cost) {
    const s = pos.side;
    if (s > 0 ? b.l <= pos.sl : b.h >= pos.sl) {
      const px = s > 0 ? Math.min(pos.sl, b.o) : Math.max(pos.sl, b.o);
      return { exit: px, why: s * (pos.sl - pos.sl0) > 1e-12 ? (s * (pos.sl - pos.entry) >= 0 ? 'stop protégé' : 'stop relevé') : 'stop' };
    }
    if (pos.tp && (s > 0 ? b.h >= pos.tp : b.l <= pos.tp)) return { exit: s > 0 ? Math.max(pos.tp, b.o) : Math.min(pos.tp, b.o), why: 'objectif' };
    return { moves: [] };
  }
  /* fin de bougie : le stop suiveur et le point mort ne bougent QU'À LA CLÔTURE (à partir de l'extrême de la bougie) et valent pour les bougies suivantes.
     Règle exécutable à l'identique en direct, sans hypothèse sur l'ordre des prix dans la bougie. Si la clôture est déjà au-delà du nouveau stop,
     on sort au prix de clôture (ordre au marché), pas au niveau du stop. */
  function onBarEnd(pos, b, pol, cost) {
    const s = pos.side, moves = [];
    pos.best = s > 0 ? Math.max(pos.best, b.h) : Math.min(pos.best, b.l);
    const move = (v, why) => { if (s * (v - pos.sl) > 1e-12) { moves.push({ what: 'SL', from: pos.sl, to: v, why }); pos.sl = v; pos.moves++; } };
    if (pol.be > 0 && s * (pos.best - pos.entry) >= pol.be * pos.a) move(pos.entry * (1 + s * 2 * cost), 'gain ≥ ' + pol.be + ' ATR : point mort');
    if (pol.trail > 0) move(pos.best - s * pol.trail * pos.a, 'stop suiveur ' + pol.trail + ' ATR');
    /* stratégie « rembourser les frais puis laisser courir » : dès que le prix a dépassé le seuil de remboursement des frais,
       le stop passe au moins à ce seuil, l'objectif est retiré, et le stop suit le meilleur prix à « give » % près */
    if (pol.fees && pos.fee) {
      if (!pos.paid && s * (pos.best - pos.fee) >= 0) {
        pos.paid = true; move(pos.fee, 'frais remboursés : stop au seuil de remboursement');
        if (pos.tp) { moves.push({ what: 'TP', from: pos.tp, to: 0, why: 'frais remboursés : on laisse courir' }); pos.tp = 0; }
      }
      if (pos.paid) move(Math.max(s * pos.fee, s * pos.best * (1 - s * (pol.give || 0.25) / 100)) * s, 'gain protégé : au plus ' + (pol.give || 0.25) + ' % rendus depuis le plus haut');
    }
    if (moves.length && (s > 0 ? b.c <= pos.sl : b.c >= pos.sl)) return { exit: b.c, why: pos.paid ? 'gain encaissé' : 'stop protégé', moves };
    return { moves };
  }
  /* clôture d'une bougie avec position ouverte : sig = décision du moteur à cette clôture (ou null). Retour : { exit, why } ou { moves } */
  function onClose(pos, c, sig, pol) {
    pos.age++;
    if (pol.flip && sig && sig.side === -pos.side) return { exit: c, why: 'prévision retournée' };
    if (pos.age >= pos.H) {
      /* frais pas encore remboursés mais trade en gain : on le garde plus longtemps (une fois, durée doublée) */
      if (pol.fees && !pos.paid && pos.extFee < 1 && pos.side * (c - pos.entry) > 0) { pos.extFee++; const add = pos.H0 || pos.H; pos.H += add; return { moves: [{ what: 'durée', from: pos.H - add, to: pos.H, why: 'en gain mais frais pas encore remboursés : trade prolongé' }] }; }
      if (pol.ext && pos.ext < 2 && sig && sig.side === pos.side) { const add = sig.bars || sig.h; pos.H += add; pos.ext++; return { moves: [{ what: 'durée', from: pos.H - add, to: pos.H, why: 'prévision toujours favorable : prolongée de ' + add + ' bougie(s)' }] }; }
      return { exit: c, why: 'durée écoulée' };
    }
    return { moves: [] };
  }

  /* ---------- simulation sur l'historique ----------
     [a, b) : bougies clôturées ; entrée à la clôture de i ; opt.rng : pile ou face aux instants opt.entries (Int8Array : horizon ou 0). */
  function simulate(st, a, b, pol, cost, opt) {
    opt = opt || {}; const O = st.o, H = st.h, L = st.l, C = st.c, A = st.A, rnd = !!opt.rng, risk = opt.risk || 0.01, lev = opt.lev || 10;
    const curve = opt.curve ? new Float64Array(b - a) : null, entries = opt.record ? new Int8Array(b - a) : null, sides = opt.record ? [] : null; let sp = 0;
    let pos = null, eq = 1, peak = 1, dd = 0, n = 0, win = 0, sR = 0, sr = 0, sr2 = 0, gp = 0, gl = 0; const trades = opt.trades ? [] : null;
    const pol2 = rnd ? Object.assign({}, pol, { flip: 0, ext: 0 }) : pol;
    const sigAt = (i) => { if (rnd) return null; const q = i - st.ws, mu = pol.signal === 'scenario' && st.scen ? st.scen.mu : st.ens.mu; return decide([mu[0][q], mu[1][q], mu[2][q], mu[3][q], mu[4][q]], 2 * cost * C[i] / A[i], pol, st.hs); };
    const close = (i, px, why) => {
      const ret = pos.side * (px / pos.entry - 1) - 2 * cost, r0 = Math.abs(pos.entry - pos.sl0) / pos.entry, f = Math.min(lev, risk / (r0 + 2 * cost));
      eq *= Math.max(0, 1 + f * ret); peak = Math.max(peak, eq); dd = Math.max(dd, 1 - eq / peak);
      n++; if (ret > 0) { win++; gp += ret; } else gl -= ret; sR += ret / r0; sr += ret; sr2 += ret * ret;
      if (trades) trades.push({ i: pos.i, out: i, side: pos.side, entry: pos.entry, exit: px, why, ret, R: ret / r0, h: pos.H0 });
      pos = null;
    };
    for (let i = a; i < b; i++) {
      let sig;
      if (pos) {
        const bar = { o: O[i], h: H[i], l: L[i], c: C[i] };
        let r = onPrice(pos, bar, pol2, cost);
        if (r.exit === undefined) r = onBarEnd(pos, bar, pol2, cost);
        if (r.exit === undefined) { sig = sigAt(i); r = onClose(pos, C[i], sig, pol2); }
        if (r.exit !== undefined) close(i, r.exit, r.why);
      }
      if (!pos && i < b - 1) {
        if (rnd) { let hh = opt.entries[i - a]; if (hh) { let sd; if (opt.sides) { const pr = opt.sides[sp++ % opt.sides.length]; sd = pr[0]; hh = pr[1]; } else sd = opt.rng() < 0.5 ? 1 : -1; pos = openPos(sd, C[i], A[i], pol2, hh, cost); pos.i = i; pos.H0 = hh; } }
        else { if (sig === undefined) sig = sigAt(i); if (sig) { pos = openPos(sig.side, C[i], A[i], pol2, sig.bars, cost); pos.i = i; pos.H0 = sig.bars; if (entries) { entries[i - a] = sig.bars; sides.push([sig.side, sig.bars]); } } }
      }
      if (curve) curve[i - a] = eq;
    }
    if (pos) close(b - 1, C[b - 1], 'fin de période');
    st.counters[rnd ? 'rands' : 'sims']++;
    const mean = n ? sr / n : 0, sdv = n > 1 ? Math.sqrt(Math.max(0, sr2 / n - mean * mean)) : 0;
    return { n, win, winRate: n ? win / n : 0, avgR: n ? sR / n : 0, avgRet: mean, total: eq - 1, maxDD: dd, pf: gl > 0 ? gp / gl : (gp > 0 ? Infinity : 0), t: sdv > 0 ? mean / sdv * Math.sqrt(n) : 0, curve, entries, sides, trades };
  }
  const objective = (r) => r.n < 15 ? -Infinity : r.t * Math.min(1, r.n / 40);

  /* grille de politiques */
  function grid(tactic) {
    const out = [];
    if (tactic === 'swing') {   // trades longs : stop large, objectif modeste, ratio R:R pas forcément favorable
      for (const thr of [0, 0.1, 0.25, 0.5]) for (const h of [0, 2, 3, 4, 5]) for (const tp of [0, 1, 1.5, 2.5]) for (const sl of [1.5, 2.5, 4]) for (const trail of [0, 1.5]) for (const be of [0, 1]) for (const flip of [0, 1]) for (const ext of [0, 1])
        for (const fees of [0, 1]) out.push({ thr, h, tp, sl, trail, be, flip, ext, agree: 0, fees, give: 0.25 });
      return out;
    }
    for (const thr of [0, 0.05, 0.1, 0.2, 0.35]) for (const h of [0, 1, 2, 3, 5]) for (const tp of [0, 1, 1.5, 2.5]) for (const sl of [0.75, 1.25, 2]) for (const trail of [0, 1]) for (const be of [0, 1]) for (const flip of [0, 1]) for (const ext of [0, 1])
      for (const fees of [0, 1]) out.push({ thr, h, tp, sl, trail, be, flip, ext, agree: 0, fees, give: 0.25 });
    return out;
  }
  function mutate(p, rng) {
    const q = Object.assign({}, p), j = (v, s, lo, hi) => Math.round(Math.min(hi, Math.max(lo, v + (rng() - 0.5) * 2 * s)) * 100) / 100;
    switch (Math.floor(rng() * 9)) {
      case 0: q.thr = j(q.thr, 0.08, 0, 1); break; case 1: q.h = Math.floor(rng() * 6); break; case 2: q.tp = rng() < 0.15 ? 0 : j(q.tp || 1.5, 0.6, 0.3, 5); break;
      case 3: q.sl = j(q.sl, 0.4, 0.3, 6); break; case 4: q.trail = rng() < 0.3 ? 0 : j(q.trail || 1, 0.4, 1, 4); break; case 5: q.be = rng() < 0.3 ? 0 : j(q.be || 1, 0.3, 0.5, 3); break;
      case 6: q.flip = 1 - q.flip; break; case 7: q.fees = 1 - (q.fees || 0); q.give = q.give || 0.25; break; default: q.agree = 1 - (q.agree || 0);
    }
    return q;
  }
  function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- statistiques de justesse par horizon (sur [a, b)) ---------- */
  function accuracy(st, a, b) {
    const out = [];
    for (let hh = 1; hh <= HM; hh++) {
      const hz = st.hs[hh - 1], P = []; for (let i = a; i + hz < b && i + hz < st.c.length; i++) { const m = st.ens.mu[hh - 1][i - st.ws]; if (!fin(m) || m === 0) continue; P.push([m, (st.c[i + hz] - st.c[i]) / st.A[i]]); }
      const n = P.length; if (!n) { out.push({ h: hz, n: 0 }); continue; }
      const hit = P.filter(([m, y]) => Math.sign(m) === Math.sign(y)).length / n, mx = P.reduce((s, x) => s + x[0], 0) / n, my = P.reduce((s, x) => s + x[1], 0) / n;
      let sxy = 0, sxx = 0, syy = 0, e = 0, e0 = 0; P.forEach(([m, y]) => { sxy += (m - mx) * (y - my); sxx += (m - mx) ** 2; syy += (y - my) ** 2; e += Math.abs(m - y); e0 += Math.abs(y); });
      const top = P.slice().sort((x, y) => Math.abs(y[0]) - Math.abs(x[0])).slice(0, Math.max(1, Math.floor(n / 5))), hitTop = top.filter(([m, y]) => Math.sign(m) === Math.sign(y)).length / top.length;
      const gain = P.reduce((s, [m, y]) => s + Math.sign(m) * y, 0) / n;
      out.push({ h: hz, n, hit, ci: 1.96 * Math.sqrt(hit * (1 - hit) / n), corr: sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0, mae: e / n, mae0: e0 / n, hitTop, nTop: top.length, gain });
    }
    return out;
  }

  /* ---------- étude hors navigateur (Node) : walk-forward complet, synchrone ----------
     Renvoie l'état st utilisable par simulate() et accuracy(). En plus de la prévision combinée des experts (st.ens),
     calcule à chaque bougie le scénario le plus probable (k-means en 3 groupes sur les trajectoires des voisins de l'expert le plus écouté) :
     st.scen.mu = trajectoire de ce scénario aux 5 horizons (signal « scenario » de la politique). */
  function prepareStudy(candles, cfg) {
    const st = newState(cfg), tf = cfg.tf;
    candles.forEach(x => { st.o.push(x.open); st.h.push(x.high); st.l.push(x.low); st.c.push(x.close); st.v.push(x.volume || 0); st.tbv.push(x.tbv || 0); st.t.push(x.time); });
    st.ext = []; st.nExt = 0; st.tactic = TACTICS[cfg.tactic] ? cfg.tactic : tacticFor(tf); st.hs = TACTICS[st.tactic].hs.slice();
    st.subsets = SUBSETS.filter(x => (!x.intraday || tf < 3600) && (!cfg.subsets || cfg.subsets.includes(x.name))).map(x => ({ name: x.name, f: x.f.slice() }));
    st.Ks = [cfg.K, cfg.K * 2]; st.subsets.forEach((x, si) => st.Ks.forEach(K => st.experts.push({ name: x.name, K, si })));
    const n = st.c.length, F = coreFeatures({ o: st.o, h: st.h, l: st.l, c: st.c, v: st.v, tbv: st.tbv, t: st.t }, tf); st.A = Array.from(F.atr);
    st.ws = cfg.from; const D = NAMES.length; st.mu = new Float64Array(D); st.sd = new Float64Array(D);
    for (let k = 0; k < D; k++) { let a = 0, q = 0, c = 0; for (let i = WARM; i < st.ws; i++) { const v = F.cols[k][i]; if (fin(v)) { a += v; q += v * v; c++; } } const mm = c ? a / c : 0; st.mu[k] = mm; st.sd[k] = c ? Math.sqrt(Math.max(1e-12, q / c - mm * mm)) : 1; }
    st.mats = st.subsets.map(x => new Mat(x.f.length, n + 16)); for (let i = 0; i < n; i++) pushRow(st, rowOf(F.cols, i, 0, []));
    st.experts.forEach((_, e) => { st.pred[e] = Array.from({ length: HM }, () => []); st.skill[e] = Array.from({ length: HM }, () => ({ n: 0, m: 0, v: 0 })); });
    st.ens = { mu: Array.from({ length: HM }, () => []), p: Array.from({ length: HM }, () => []), sd: Array.from({ length: HM }, () => []) }; st.ensSkill = Array.from({ length: HM }, () => ({ n: 0, m: 0, v: 0 }));
    st.scen = { mu: Array.from({ length: HM }, () => []), hb: [] };
    const d2 = (a, b) => { let x = 0; for (let t = 0; t < HM; t++) x += (a[t] - b[t]) ** 2; return x; };
    for (let i = st.ws; i < n; i++) {
      resolve(st, i);
      const qs = subRows(st, zRow(st, rowOf(F.cols, i, 0, []))), P = predictAll(st, qs, i - st.hs[HM - 1], true);
      const PP = P || st.experts.map(() => ({ mu: new Float64Array(HM).fill(NaN), p: new Float64Array(HM).fill(0.5), sd: new Float64Array(HM) }));
      const E = ensemble(st, PP.map(x => ({ mu: x.mu.map(v => fin(v) ? v : 0), p: x.p, sd: x.sd })));
      st.experts.forEach((_, e) => { for (let hh = 0; hh < HM; hh++) st.pred[e][hh].push(PP[e].mu[hh]); });
      for (let hh = 0; hh < HM; hh++) { st.ens.mu[hh].push(E.mu[hh]); st.ens.p[hh].push(E.p[hh]); st.ens.sd[hh].push(E.sd[hh]); }
      let sm = new Array(HM).fill(0), hb = [NaN, NaN, NaN, NaN];
      if (P) {
        const w = E.wts[2], e = w.indexOf(Math.max(...w)), paths = P[e].nb.map(j => st.hs.map(h => (st.c[j + h] - st.c[j]) / st.A[j]));
        const ord = paths.map((_, k) => k).sort((a, b) => paths[a][HM - 1] - paths[b][HM - 1]), cent = [0.17, 0.5, 0.83].map(q => paths[ord[Math.floor(q * paths.length)]].slice()), lab = new Array(paths.length).fill(0);
        for (let it = 0; it < 15; it++) { let ch = false; paths.forEach((p, k) => { let b = 0, bd = Infinity; cent.forEach((c, q) => { const dd = d2(p, c); if (dd < bd) { bd = dd; b = q; } }); if (lab[k] !== b) { lab[k] = b; ch = true; } });
          cent.forEach((c, q) => { const mem = paths.filter((_, k) => lab[k] === q); if (mem.length) for (let t = 0; t < HM; t++) c[t] = mem.reduce((a, p) => a + p[t], 0) / mem.length; }); if (!ch) break; }
        const cnt = [0, 1, 2].map(q => lab.filter(x => x === q).length), best = cnt.indexOf(Math.max(...cnt)); sm = cent[best];
        /* scénarios haut et bas : groupes au mouvement final le plus haut / le plus bas, et leur part des voisins */
        const ordc = [0, 1, 2].sort((x, y) => cent[y][HM - 1] - cent[x][HM - 1]); hb = [cnt[ordc[0]] / paths.length, cnt[ordc[2]] / paths.length, cent[ordc[0]][HM - 1], cent[ordc[2]][HM - 1]];
      }
      for (let hh = 0; hh < HM; hh++) st.scen.mu[hh].push(sm[hh]);
      st.scen.hb.push(hb);
    }
    return st;
  }

  /* ---------- cœur de calcul piloté par messages (Worker ou page) ---------- */
  function create(post) {
    let st = null, job = 0, bg = null;
    const S = { search: null };
    const pause = () => new Promise(r => setTimeout(r, 0));
    const prog = (f, label) => post({ type: 'progress', f, label });

    function load(m) {
      st = newState(m.cfg); const k = m.candles;
      k.forEach(x => { st.o.push(x.open); st.h.push(x.high); st.l.push(x.low); st.c.push(x.close); st.v.push(x.volume || 0); st.tbv.push(x.tbv || 0); st.t.push(x.time); });
      st.ext = m.ext ? m.ext.cols.map(col => Array.from(col)) : []; st.nExt = st.ext.length; st.extNames = m.ext ? m.ext.names : [];
      const tf = m.cfg.tf, intraday = tf < 3600;
      st.subsets = SUBSETS.filter(s => !s.intraday || intraday).map(s => ({ name: s.name, f: s.f.slice() }));
      if (st.nExt) st.subsets.push({ name: 'Indicateurs du graphique', f: Array.from({ length: st.nExt }, (_, q) => NAMES.length + q) });
      st.Ks = [m.cfg.K, m.cfg.K * 2]; st.tactic = TACTICS[m.cfg.tactic] ? m.cfg.tactic : tacticFor(tf); st.hs = TACTICS[st.tactic].hs.slice();
      st.subsets.forEach((s, si) => st.Ks.forEach(K => st.experts.push({ name: s.name, K, si })));
    }
    function features() {
      const B = { o: st.o, h: st.h, l: st.l, c: st.c, v: st.v, tbv: st.tbv, t: st.t }, F = coreFeatures(B, st.cfg.tf);
      return F;
    }
    async function init(m, my) {
      load(m); const n = st.c.length;
      if (n < 1500) throw new Error(`historique trop court (${n} bougies, il en faut au moins 1 500)`);
      prog(0.02, 'Caractéristiques');
      const F = features(); st.A = Array.from(F.atr);
      const walk = Math.min(st.cfg.walk, n - 900); st.ws = n - walk;
      /* standardisation : statistiques des seules bougies antérieures au walk-forward */
      const D = NAMES.length + st.nExt, cols = F.cols.concat(st.ext.map(a => Float64Array.from(a))); st.mu = new Float64Array(D); st.sd = new Float64Array(D);
      for (let k = 0; k < D; k++) { let s = 0, q = 0, c = 0; for (let i = WARM; i < st.ws; i++) { const v = cols[k][i]; if (fin(v)) { s += v; q += v * v; c++; } } const mm = c ? s / c : 0; st.mu[k] = mm; st.sd[k] = c ? Math.sqrt(Math.max(1e-12, q / c - mm * mm)) : 1; }
      st.mats = st.subsets.map(s => new Mat(s.f.length, n + 4096));
      const extCols = cols.slice(NAMES.length);
      for (let i = 0; i < n; i++) pushRow(st, rowOf(cols, i, st.nExt, extCols));
      st.experts.forEach((_, e) => { st.pred[e] = Array.from({ length: HM }, () => []); st.skill[e] = Array.from({ length: HM }, () => ({ n: 0, m: 0, v: 0 })); });
      st.ens = { mu: Array.from({ length: HM }, () => []), p: Array.from({ length: HM }, () => []), sd: Array.from({ length: HM }, () => []) }; st.ensSkill = Array.from({ length: HM }, () => ({ n: 0, m: 0, v: 0 }));
      /* walk-forward : chaque bougie i ≥ ws est prévue avec les seules informations de l'époque */
      let t0 = Date.now();
      for (let i = st.ws; i < n; i++) {
        if (my !== job) return;
        const raw = rowOf(cols, i, st.nExt, extCols), qs = subRows(st, zRow(st, raw));
        stepClosed(st, i, qs);
        if (Date.now() - t0 > 40) { prog(0.05 + 0.7 * (i - st.ws) / walk, `Walk-forward : ${i - st.ws + 1} / ${walk} bougies reprévues`); await pause(); t0 = Date.now(); }
      }
      await searchPolicies(my, true);
      if (my !== job) return;
      post({ type: 'ready', summary: summary() });
      startBg();
    }

    /* ---- calibration / hors échantillon ---- */
    function splits() { const n = st.c.length, a = st.ws + Math.min(300, Math.floor((n - st.ws) * 0.15)), sp = a + Math.floor((n - a) * 0.6); return { a, sp, b: n }; }
    async function searchPolicies(my, withProgress) {
      const { a, sp } = splits(), cost = st.cfg.cost, G = grid(st.tactic).concat(S.search ? S.search.top.concat(S.search.cand ? [S.search.cand] : []) : []).map(p => st.cfg.forceFees ? Object.assign({}, p, { fees: 1, give: st.cfg.give || 0.25 }) : p); let best = null, bs = -Infinity, t0 = Date.now(); const top = [];
      for (let g = 0; g < G.length; g++) {
        if (my !== job) return;
        const r = simulate(st, a, sp, G[g], cost, { risk: st.cfg.risk, lev: st.cfg.lev }), o = objective(r);
        top.push([o, G[g]]); if (o > bs) { bs = o; best = G[g]; }
        if (Date.now() - t0 > 40) { if (withProgress) prog(0.75 + 0.2 * g / G.length, `Recherche de la politique : ${g + 1} / ${G.length} essais`); await pause(); t0 = Date.now(); }
      }
      top.sort((x, y) => y[0] - x[0]);
      S.search = { best: best || G[0], score: bs, top: top.slice(0, 12).map(x => x[1]), tried: G.length, improved: 0, rngSeed: 7 };
      S.rand = null; st.nJudge = (st.nJudge || 0) + 1; evalHoldout();
    }
    const force = (p) => st.cfg.forceFees ? Object.assign({}, p, { fees: 1, give: st.cfg.give || 0.25 }) : p;
    function policy() { return force(st.cfg.mode === 'manual' ? st.cfg.manual : S.search.best); }
    function evalHoldout() {
      const { a, sp, b } = splits(), pol = policy(), cost = st.cfg.cost, o = { risk: st.cfg.risk, lev: st.cfg.lev };
      const cal = simulate(st, a, sp, pol, cost, o), hold = simulate(st, sp, b, pol, cost, Object.assign({ curve: true, record: true, trades: true }, o));
      S.val = { cal, hold, pol, a, sp, b };
      S.rand = { finals: [], curves: [], seed: 1 };
      moreRandoms(300);
    }
    function moreRandoms(k) {
      const V = S.val, R = S.rand; if (!V || !V.hold.n) return;
      for (let q = 0; q < k; q++) {
        const rng = mulberry(R.seed++ * 2654435761), keep = R.curves.length < 200, sd = V.hold.sides.slice();
        for (let k = sd.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); const x = sd[k]; sd[k] = sd[j]; sd[j] = x; }   // mêmes trades (sens + durée) que le bot, attribués aux instants d'entrée dans un ordre tiré au sort
        const r = simulate(st, V.sp, V.b, V.pol, st.cfg.cost, { rng, sides: sd, entries: V.hold.entries, curve: keep, risk: st.cfg.risk, lev: st.cfg.lev });
        if (r.n) R.finals.push(r.avgRet); if (keep) R.curves.push(r.curve);   // comparaison par trade : le nombre de trades du témoin ne biaise rien
      }
    }
    function summary() {
      const V = S.val, R = S.rand, { a, sp, b } = splits(), t = st.t, tf = st.cfg.tf;
      const finals = R ? R.finals : [], pct = finals.length ? finals.filter(x => x < V.hold.avgRet).length / finals.length : null, pval = finals.length ? (finals.filter(x => x >= V.hold.avgRet).length + 1) / (finals.length + 1) : null;
      let band = null;
      if (R && R.curves.length >= 20) {
        band = []; const L = V.hold.curve.length, step = Math.max(1, Math.floor(L / 400));
        for (let i = 0; i < L; i += step) { const v = R.curves.map(cv => cv[i]).sort((x, y) => x - y), q = (f) => v[Math.min(v.length - 1, Math.floor(f * v.length))]; band.push([t[sp + i] + tf, V.hold.curve[i], q(0.05), q(0.5), q(0.95)]); }
      }
      const hist = finals.length ? finals.slice().sort((x, y) => x - y) : [];
      const hh = (V.pol.h || 1);
      const experts = st.experts.map((x, e) => ({ name: x.name, K: x.K, w: [1, 2, 3, 4, 5].map(h => weightsOf(st, h)[e]), ir: st.skill[e].map(s => s.n ? s.m / Math.sqrt(s.v + 1e-12) : 0), n: st.skill[e][0].n }));
      const validated = isValid(V, pct);
      return {
        n: st.c.length, ws: st.ws, hs: st.hs, tactic: st.tactic, tacticName: TACTICS[st.tactic].name, tWs: t[st.ws], tA: t[a], tSp: t[sp], tEnd: t[b - 1], policy: V.pol, mode: st.cfg.mode, cal: strip(V.cal), hold: strip(V.hold), holdTrades: (V.hold.trades || []).slice(-200).map(x => Object.assign({}, x, { tIn: t[x.i] + tf, tOut: t[x.out] + tf })),
        band, pct, pval, nRand: finals.length, randHist: hist.length > 600 ? Array.from({ length: 600 }, (_, q) => hist[Math.floor(q * hist.length / 600)]) : hist, validated,
        nJudge: st.nJudge || 1, pNeed: pNeed(), cand: S.search.cand || null,
        acc: accuracy(st, sp, b), accCal: accuracy(st, a, sp), experts, extNames: st.extNames, counters: Object.assign({}, st.counters, { policies: S.search.tried }), hFocus: hh,
        ensSkill: st.ensSkill.map(s => s.n ? s.m / Math.sqrt(s.v + 1e-12) : 0)
      };
    }
    const strip = (r) => ({ n: r.n, winRate: r.winRate, avgR: r.avgR, avgRet: r.avgRet, total: r.total, maxDD: r.maxDD, pf: r.pf, t: r.t });

    /* ---- calcul de fond : exploration de politiques autour des meilleures, puis encore plus de traders au hasard ---- */
    const randMore = () => S.rand && S.val && S.val.hold.n > 0 && S.rand.finals.length < 5000;
    function stopBg() { job++; if (bg) clearTimeout(bg); bg = null; }
    function startBg() {
      const my = job, rng = mulberry(12345); let lastPost = Date.now();
      const loop = () => {
        if (my !== job || !st) return;
        const t0 = Date.now(), { a, sp } = splits(), cost = st.cfg.cost, o = { risk: st.cfg.risk, lev: st.cfg.lev };
        let changed = false, idle = false;
        while (Date.now() - t0 < 35) {
          if (S.search.tried < 40000) {
            const base = S.search.top[Math.floor(rng() * S.search.top.length)], p = mutate(base, rng), r = simulate(st, a, sp, p, cost, o), sc = objective(r); S.search.tried++;
            if (sc > S.search.score + 1e-9) { S.search.score = sc; S.search.cand = p; S.search.top.unshift(p); S.search.top.length = Math.min(12, S.search.top.length); S.search.improved++; }   // candidate : appliquée seulement à la prochaine réévaluation
          } else if (randMore()) moreRandoms(20); else { idle = true; break; }
          if (randMore() && rng() < 0.3) moreRandoms(5);
        }
        if (changed || Date.now() - lastPost > 1500) { post({ type: changed ? 'ready' : 'bg', summary: summary() }); lastPost = Date.now(); }
        bg = setTimeout(loop, idle ? 1000 : 30);
      };
      bg = setTimeout(loop, 30);
    }

    /* ---- direct ---- */
    function tailRaw(extra, extRow) {
      /* caractéristiques de la dernière ligne recalculées sur une queue de 600 bougies (même résultat que le calcul complet, à 1e-9 près) */
      const n = st.c.length, s = Math.max(0, n - 600), sl = (a) => a.slice(s), B = { o: sl(st.o), h: sl(st.h), l: sl(st.l), c: sl(st.c), v: sl(st.v), tbv: sl(st.tbv), t: sl(st.t) };
      if (extra) ['o', 'h', 'l', 'c', 'v', 'tbv', 't'].forEach(k => B[k].push(extra[k]));
      const F = coreFeatures(B, st.cfg.tf), m = B.c.length - 1, raw = new Float64Array(NAMES.length + st.nExt);
      for (let k = 0; k < NAMES.length; k++) raw[k] = F.cols[k][m];
      for (let k = 0; k < st.nExt; k++) raw[NAMES.length + k] = extRow ? extRow[k] : NaN;
      return { raw, atr: F.atr[m] };
    }
    function liveInfo(P, E, price, atr) {
      const pol = policy(), costATR = 2 * st.cfg.cost * price / atr, sig = decide(E.mu, costATR, pol, st.hs), V = S.val;
      const top = st.experts.map((x, e) => ({ name: x.name, K: x.K, mu: Array.from(P[e].mu), w: E.wts.map(w => w[e]) }));
      return { mu: Array.from(E.mu), p: Array.from(E.p), sd: Array.from(E.sd), price, atr, costATR, sig, policy: pol, validated: summaryValidated(), experts: top, holdN: V ? V.hold.n : 0, hs: st.hs, tactic: st.tactic, scen: scenariosOf(P, E) };
    }
    /* garde-fou : au moins 30 trades hors échantillon, résultat positif après frais, mieux que 95 % des traders au hasard et t ≥ 1,5 */
    /* chaque nouveau jugement sur la période hors échantillon (recherche initiale, réévaluation, changement de réglages) durcit le seuil (Bonferroni) */
    const pNeed = () => 0.05 / Math.max(1, st.nJudge || 1);
    function isValid(V, pct) { return !!V && V.hold.n >= 30 && V.hold.total > 0 && V.hold.t >= 2 && pct !== null && 1 - pct <= pNeed(); }
    /* 3 scénarios (haut, médian, bas) comme le mode projection : k-means sur les trajectoires des voisins de l'expert
       « indicateurs du graphique » (sinon de l'expert le plus écouté), aux 5 horizons de la tactique */
    function scenariosOf(P, E) {
      if (!P || !P[0] || !P[0].nb) return null;
      let e = st.experts.findIndex((x, k) => x.name === 'Indicateurs du graphique' && x.K === Math.max(...st.Ks));
      if (e < 0) { const w = E.wts[2]; e = w.indexOf(Math.max(...w)); }
      const nb = P[e].nb, paths = nb.map(j => st.hs.map(h => (st.c[j + h] - st.c[j]) / st.A[j])); if (paths.length < 9) return null;
      const order = paths.map((_, k) => k).sort((a, b) => paths[a][HM - 1] - paths[b][HM - 1]), cent = [0.17, 0.5, 0.83].map(q => paths[order[Math.floor(q * paths.length)]].slice()), lab = new Array(paths.length).fill(0);
      const d2 = (a, b) => a.reduce((s, v, t) => s + (v - b[t]) ** 2, 0);
      for (let it = 0; it < 20; it++) { let ch = false; paths.forEach((p, k) => { let b = 0, bd = Infinity; cent.forEach((c, q) => { const d = d2(p, c); if (d < bd) { bd = d; b = q; } }); if (lab[k] !== b) { lab[k] = b; ch = true; } });
        cent.forEach((c, q) => { const mem = paths.filter((_, k) => lab[k] === q); if (mem.length) for (let t = 0; t < HM; t++) c[t] = mem.reduce((s, p) => s + p[t], 0) / mem.length; }); if (!ch) break; }
      const sc = cent.map((c, q) => ({ path: c.slice(), prob: lab.filter(x => x === q).length / paths.length })).filter(x => x.prob > 0).sort((a, b) => b.path[HM - 1] - a.path[HM - 1]);
      const names = sc.length === 3 ? ['haut', 'médian', 'bas'] : sc.map((_, k) => 'groupe ' + (k + 1)); sc.forEach((x, k) => { x.name = names[k]; });
      let bet = 0, bd = Infinity; sc.forEach((x, k) => { const d = d2(x.path, Array.from(E.mu)); if (d < bd) { bd = d; bet = k; } });
      return { expert: st.experts[e].name + ' (' + st.experts[e].K + ' v.)', list: sc, bet };
    }
    function summaryValidated() { const V = S.val, R = S.rand; if (!V || !R || !R.finals.length) return false; return isValid(V, R.finals.filter(x => x < V.hold.avgRet).length / R.finals.length); }
    function append(m) {
      const out = [];
      m.candles.forEach((k, q) => {
        if (k.time <= st.t[st.t.length - 1]) return;
        st.o.push(k.open); st.h.push(k.high); st.l.push(k.low); st.c.push(k.close); st.v.push(k.volume || 0); st.tbv.push(k.tbv || 0); st.t.push(k.time);
        const extRow = m.extRows ? m.extRows[q] : null; st.ext.forEach((col, e) => col.push(extRow ? extRow[e] : NaN));
        const { raw, atr } = tailRaw(null, extRow); st.A.push(atr); pushRow(st, raw);
        const i = st.c.length - 1, qs = subRows(st, zRow(st, raw)), { P, E } = stepClosed(st, i, qs);
        out.push(Object.assign({ time: k.time, i }, liveInfo(P, E, k.close, atr)));
      });
      st.sinceSplit = (st.sinceSplit || 0) + out.length;
      if (st.sinceSplit >= 240) { st.sinceSplit = 0; stopBg(); const my = ++job; searchPolicies(my, false).then(() => { if (my === job) { post({ type: 'ready', summary: summary(), note: 'Politique réévaluée avec les nouvelles bougies.' }); startBg(); } }); }
      post({ type: 'closed', list: out });
    }
    function query(m) {
      const k = m.forming, { raw, atr } = tailRaw({ o: k.open, h: k.high, l: k.low, c: k.close, v: k.volume || 0, tbv: k.tbv || 0, t: k.time }, m.extRow);
      if (!(atr > 0)) return post({ type: 'live', id: m.id, error: 'ATR indisponible' });
      const qs = subRows(st, zRow(st, raw)), P = predictAll(st, qs, st.c.length - 1 - st.hs[HM - 1], true);
      if (!P) return post({ type: 'live', id: m.id, error: 'pas assez de passé' });
      const E = ensemble(st, P);
      post(Object.assign({ type: 'live', id: m.id, time: k.time }, liveInfo(P, E, k.close, atr)));
    }
    return function onMessage(m) {
      try {
        if (m.type === 'init') { stopBg(); const my = ++job; init(m, my).catch(e => post({ type: 'error', message: e.message })); }
        else if (!st || !S.search) post({ type: 'error', message: 'moteur non initialisé', soft: true });
        else if (m.type === 'append') append(m);
        else if (m.type === 'query') query(m);
        else if (m.type === 'config') {
          const research = ['cost', 'risk', 'lev', 'forceFees', 'give'].some(k => k in m.cfg && m.cfg[k] !== st.cfg[k]); Object.assign(st.cfg, m.cfg);
          if (research) { stopBg(); const my = ++job; searchPolicies(my, false).then(() => { if (my === job) { post({ type: 'ready', summary: summary(), note: 'Politique recherchée à nouveau avec les nouveaux frais.' }); startBg(); } }); }
          else { st.nJudge = (st.nJudge || 0) + 1; evalHoldout(); post({ type: 'ready', summary: summary() }); }
        }
        else if (m.type === 'stop') stopBg();
      } catch (e) { post({ type: 'error', message: e.message }); }
    };
  }

  return { prepareStudy, HM, WARM, NAMES, SUBSETS, TACTICS, tacticFor, coreFeatures, knn, decide, openPos, onPrice, onBarEnd, onClose, simulate, accuracy, grid, create, mulberry, _internal: { newState, ensemble, stepClosed } };
}
if (typeof module !== 'undefined' && module.exports) module.exports = BotEngineFactory();
else if (typeof window !== 'undefined') window.BotEngineFactory = BotEngineFactory;
