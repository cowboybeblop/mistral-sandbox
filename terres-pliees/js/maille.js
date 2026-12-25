// Terres Pliées — maillage : le monde est plié, pas empilé.
// Les matières naturelles forment une seule feuille : leurs sommets glissent vers la surface moyenne (terrasses rabattues,
// rochers à facettes, cimes en polyèdre). Les matières de construction gardent des arêtes nettes de cartonnage.
// Un quad est toujours deux triangles : sa diagonale est un pli.
(function (g) {
  'use strict';
  const TP = g.TP, { H, blocks, B, OP, LQ, hash, tex, texIdx, fenceLink, STAIR, DOOR, VOL } = TP;
  const T_LTOP = tex('lamp_top'), T_GOLD = tex('gold_trim'), T_LAN = tex('lantern'), T_BRICK = tex('stonebricks'), T_W = tex('washi');
  const LIT = TP.LIT, P = 18, PA = P * P, PB = new Uint8Array(PA * (H + 2)), PL = new Uint8Array(PA * (H + 2));
  const U = 8;                                    // 1/16 de bloc -> 1/128
  TP.UNIT = 16 * U;

  /* ---------------- souplesse des matières ---------------- */
  // KL : 0 vide, 1 dur (coins fixes), 2 souple, 3 liquide · KS : part du lissage · KJ : froissement
  const KL = new Uint8Array(256), KS = new Float32Array(256), KJ = new Float32Array(256), VO = new Uint8Array(256), ST = new Uint8Array(256), MIR = new Uint8Array(256), TILE = new Uint8Array(256), HERBE = new Uint8Array(256);
  const soft = (re, k, j, st = 1) => { for (const b of blocks) if (b && re.test(b.key)) { KL[b.id] = 2; KS[b.id] = k; KJ[b.id] = j; ST[b.id] = st; } };
  for (const b of blocks) if (b) {
    KL[b.id] = b.shape === 'liquid' ? 3 : ['none', 'cross', 'torch', 'candle', 'portal'].includes(b.shape) ? 0 : 1; VO[b.id] = b.opaque ? 1 : 0;
    MIR[b.id] = /leaves/.test(b.key) ? 2 : /^(grass|dirt|stone|snow|moss|redrock|clay|env_grass|env_dirt|env_stone|bedrock|ore_.*|env_crystal|sk_dirt)$/.test(b.key) ? 1 : 0;
    if (/^(stair_)?tile_(red|blue)\d?$/.test(b.key)) TILE[b.id] = /blue/.test(b.key) ? 2 : 1;
  }
  soft(/^(grass|dirt|moss|env_grass|env_dirt|sk_grass|sk_dirt|clay|mud)$/, .74, .085); soft(/^(sand|snow)$/, .92, .06); soft(/^(stone|redrock|redband|env_stone|sk_stone|bedrock|ore_.*)$/, .62, .13); soft(/^(path|farmland)$/, .4, .03);
  soft(/^card_(black|grey)$/, .5, .07); soft(/^ore_sequin$/, .5, .07);
  soft(/leaves/, 1, .17, 2); soft(/^(log_|env_log|sk_log)/, .34, .05, 0);
  for (const b of blocks) if (b && ST[b.id] === 2) VO[b.id] = 1;
  for (const k of ['grass', 'env_grass', 'sk_grass']) HERBE[B[k]] = 1;
  TP.KL = KL; TP.VO = VO;

  /* ---------------- tampons ---------------- */
  const CAP = 60000;
  class Buf {
    constructor() { this.n = 0; this.cap = CAP; this.pos = new Int16Array(CAP * 4); this.dat = new Uint8Array(CAP * 4); this.lit = new Uint8Array(CAP * 4); this.col = new Uint8Array(CAP * 4); }
    room() { if (this.n + 256 > this.cap) { this.cap *= 2; for (const [k, T] of [['pos', Int16Array], ['dat', Uint8Array], ['lit', Uint8Array], ['col', Uint8Array]]) { const a = new T(this.cap * 4); a.set(this[k]); this[k] = a; } } }
    // x, y, z en 1/16 de bloc ; la : couche + 256 × hasard (0..127) ; n : face + 8 × arêtes + 128 × sens du pli ; w : vent + 4 × style
    v(x, y, z, la, u, v, n, w, sky, blk, ao, em, r, g, b, a) { const i = this.n++ * 4, p = this.pos, d = this.dat, l = this.lit, c = this.col; p[i] = Math.round(x * U); p[i + 1] = Math.round(y * U); p[i + 2] = Math.round(z * U); p[i + 3] = la; d[i] = u; d[i + 1] = v; d[i + 2] = n; d[i + 3] = w; l[i] = sky; l[i + 1] = blk; l[i + 2] = ao; l[i + 3] = em; c[i] = r; c[i + 1] = g; c[i + 2] = b; c[i + 3] = a; }
    out() { const n = this.n * 4; return n ? { n: this.n, pos: this.pos.slice(0, n), dat: this.dat.slice(0, n), lit: this.lit.slice(0, n), col: this.col.slice(0, n) } : null; }
  }
  const solid = new Buf(), dark = new Buf(), cut = new Buf(), wat = new Buf();

  /* ---------------- faces ---------------- */
  // normale, 4 coins (sens antihoraire vu de l'extérieur) : bas gauche, bas droite, haut droite, haut gauche
  const F = [
    { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
    { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
    { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
    { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
    { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
  ];
  const UV = [[0, 16], [16, 16], [16, 0], [0, 0]], AX = [1, PA, P];
  for (const f of F) {
    f.d = f.n[0] + f.n[2] * P + f.n[1] * PA;
    f.s = f.c.map(c => { const e = []; for (let a = 0; a < 3; a++) if (!f.n[a]) e.push((c[a] ? 1 : -1) * AX[a]); return [f.d + e[0], f.d + e[1], f.d + e[0] + e[1]]; });
    // arêtes : 1 bas, 2 droite, 4 haut, 8 gauche ; voisin dans le plan de la face
    f.e = [0, 1, 2, 3].map(k => { const p = f.c[k], q = f.c[(k + 1) & 3]; for (let a = 0; a < 3; a++) if (!f.n[a] && p[a] === q[a]) return (p[a] ? 1 : -1) * AX[a]; return 0; });
  }
  const AO = [118, 168, 214, 255];
  const V = [0, 0, 0, 0].map(() => ({ s: 0, b: 0, a: 0 }));

  /* ---------------- déplacement des sommets ---------------- */
  // pour chaque occupation des 8 cellules autour d'un sommet : moyenne des passages plein/vide (0 pour un sol plat)
  const SN = new Float32Array(256 * 3);
  for (let o = 1; o < 255; o++) { let n = 0, X = 0, Y = 0, Z = 0; for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) { if (c & b) continue; if ((o >> c & 1) === (o >> (c | b) & 1)) continue; n++; if (b !== 1) X += (c & 1) - .5; if (b !== 2) Z += (c >> 1 & 1) - .5; if (b !== 4) Y += (c >> 2 & 1) - .5; } SN[o * 3] = X / n; SN[o * 3 + 1] = Y / n; SN[o * 3 + 2] = Z / n; }
  const NV = 17 * 17 * (H + 1), VD = new Float32Array(NV * 3), VS = new Int32Array(NV); let stamp = 0, X0 = 0, Z0 = 0;
  const CO = [0, 1, 2, 3, 4, 5, 6, 7].map(c => (c & 1) + (c >> 1 & 1) * P + (c >> 2 & 1) * PA);
  function disp(vx, vy, vz) { // en 1/16 de bloc ; renvoie la place dans VD
    const i = (vy * 17 + vz) * 17 + vx, o = i * 3; if (VS[i] === stamp) return o; VS[i] = stamp; VD[o] = VD[o + 1] = VD[o + 2] = 0;
    const p0 = vy * PA + vz * P + vx; let occ = 0, k = 9, j = 0; for (let c = 0; c < 8; c++) { const id = PB[p0 + CO[c]], kl = KL[id]; if (kl === 1) return o; if (kl === 2) { occ |= 1 << c; if (KS[id] < k) k = KS[id]; if (KJ[id] > j) j = KJ[id]; } }
    if (!occ || occ === 255) return o;
    // au bord d'un tronçon, le hasard ne dépend que de la place locale : un pli du monde peut coller deux tronçons étrangers
    const bx = vx & 15, bz = vz & 15, h = bx && bz ? hash(vy * 7 + 3, X0 + vx, Z0 + vz) : hash(vy * 7 + 5, bx * 31, bz * 17), m = 32 * j;
    VD[o] = SN[occ * 3] * k * 16 + ((h & 255) / 255 - .5) * m; VD[o + 1] = SN[occ * 3 + 1] * k * 16 + ((h >> 8 & 255) / 255 - .5) * m * .8; VD[o + 2] = SN[occ * 3 + 2] * k * 16 + ((h >> 16 & 255) / 255 - .5) * m; return o;
  }
  const lift = (x, y, z) => (VD[disp(x, y, z) + 1] + VD[disp(x + 1, y, z) + 1] + VD[disp(x, y, z + 1) + 1] + VD[disp(x + 1, y, z + 1) + 1]) / 4;

  const QX = new Float32Array(12);
  TP.mesh = function (c, bushy) {
    // copie des voisins dans un volume bordé
    PB.fill(0); PL.fill(0); PL.fill(240, PA * (H + 1));
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      let n = c; if (dx) n = n.nb[dx > 0 ? 0 : 2]; if (dz && n) n = n.nb[dz > 0 ? 1 : 3]; if (!n) continue;
      const x0 = dx < 0 ? 15 : 0, x1 = dx > 0 ? 1 : 16, z0 = dz < 0 ? 15 : 0, z1 = dz > 0 ? 1 : 16, ox = dx * 16 + 1, oz = dz * 16 + 1;
      for (let y = 0; y < H; y++) for (let z = z0; z < z1; z++) { const s = y << 8 | z << 4, t = (y + 1) * PA + (z + oz) * P + ox; if (x1 - x0 === 16) { PB.set(n.data.subarray(s, s + 16), t); PL.set(n.light.subarray(s, s + 16), t); } else { PB[t + x0] = n.data[s + x0]; PL[t + x0] = n.light[s + x0]; } }
    }
    PB.fill(B.bedrock, 0, PA); stamp++;
    solid.n = dark.n = cut.n = wat.n = 0; const { data, tint } = c; X0 = c.cx * 16; Z0 = c.cz * 16;
    for (let i = 0; i < VOL; i++) {
      const id = data[i]; if (!id) continue; const x = i & 15, z = (i >> 4) & 15, y = i >> 8, p = (y + 1) * PA + (z + 1) * P + x + 1, b = blocks[id];
      if (b.shape !== 'cube') { shape(c, b, x, y, z, p, tint); continue; }
      const cl = !b.opaque && !VO[id], ph = b.phase; let vis = 0, inn = 0; for (let f = 0; f < 6; f++) { const nid = PB[p + F[f].d]; if (VO[nid]) continue; if (cl && nid === id) { if (!ph) continue; if ((PL[p + F[f].d] & 15) >= LIT === (PL[p] & 15) >= LIT) inn |= 1 << f; } vis |= 1 << f; }
      if (!vis) continue; if (TILE[id] && vis & 4 && hip(b, x, y, z, p)) continue;
      const h = hash(3, X0 + x, (Z0 + z) * 131 + y), sf = KL[id] === 2, st = ST[id], sh = sf ? 246 + (h & 7) : 243 + (h & 11), rn = (h >> 9 & 127) << 8, wv = (st === 2 ? 0 : b.wave) + st * 4, em = b.light ? b.light * 12 : ph === 2 ? 70 : 0, mr = MIR[id], pa = ph ? 240 + (ph - 1) + ((PL[p] & 15) >= LIT ? 2 : 0) : 255;
      for (let f = 0; f < 6; f++) {
        if (!(vis >> f & 1)) continue; const fc = F[f], np = p + fc.d; let maxS = 0;
        for (let k = 0; k < 4; k++) { const s = fc.s[k], i1 = PB[p + s[0]], i2 = PB[p + s[1]], i3 = PB[p + s[2]], v1 = VO[i1], v2 = VO[i2], o1 = OP[i1], o2 = OP[i2], o3 = OP[i3] || (o1 && o2); let S = PL[np] >> 4, L = PL[np] & 15, n = 1; if (!o1) { S += PL[p + s[0]] >> 4; L += PL[p + s[0]] & 15; n++; } if (!o2) { S += PL[p + s[1]] >> 4; L += PL[p + s[1]] & 15; n++; } if (!o3) { S += PL[p + s[2]] >> 4; L += PL[p + s[2]] & 15; n++; } const v = V[k]; v.s = S * 17 / n; v.b = L * 17 / n; v.a = v1 && v2 ? 0 : 3 - v1 - v2 - (VO[i3] ? 1 : 0); if (S > maxS) maxS = S; }
        // arêtes vives : là où la feuille est coupée ou rabattue
        let ed = 0; for (let k = 0; k < 4; k++) { const q = PB[p + fc.e[k]], up = PB[np + fc.e[k]]; if (!VO[up] && (!VO[q] || !sf && q !== id && KL[q] !== 2)) ed |= 1 << k; }
        // une marche d'un bloc : la feuille d'herbe descend sans se couper
        const side = f !== 2 && f !== 3, fallen = side && HERBE[id] && VO[PB[np - PA]] && KL[PB[np - PA]] === 2;
        const layer = b.ti[f === 2 || fallen ? 0 : f === 3 ? 2 : 1]; let r = sh, gg = sh, bl = sh; if (b.tint && (f === 2 || fallen)) { const t = (z << 4 | x) * 3, q = fallen ? sh / 268 : sh / 255; r = tint[t] * q; gg = tint[t + 1] * q; bl = tint[t + 2] * q; }
        const mu = mr && (h >> 5 + f & 1), mv = (mr === 2 || mr && f === 2) && (h >> 12 + f & 1), buf = b.cutout && st !== 2 || cl ? (b.blend ? wat : cut) : maxS ? solid : dark; buf.room();
        const d0 = V[0].a + V[2].a, d1 = V[1].a + V[3].a, rot = d0 === d1 ? (h >> 18 + f) & 1 : d0 < d1 ? 1 : 0; let e2 = ed; if (mu) e2 = e2 & 5 | (e2 & 2) << 2 | (e2 & 8) >> 2; if (mv) e2 = e2 & 10 | (e2 & 1) << 2 | (e2 & 4) >> 2; const dn = f | e2 << 3 | ((rot ^ (mu ? 1 : 0) ^ (mv ? 1 : 0)) << 7);
        for (let k = 0; k < 4; k++) { const cc = fc.c[k]; let ax = (x + cc[0]) * 16, ay = (y + cc[1]) * 16, az = (z + cc[2]) * 16; if (sf) { const o = disp(x + cc[0], y + cc[1], z + cc[2]); ax += VD[o]; ay += VD[o + 1]; az += VD[o + 2]; } QX[k * 3] = ax; QX[k * 3 + 1] = ay; QX[k * 3 + 2] = az; }
        for (let q = 0; q < 4; q++) { const k = (q + rot) & 3, v = V[k]; buf.v(QX[k * 3], QX[k * 3 + 1], QX[k * 3 + 2], layer | rn, mu ? 16 - UV[k][0] : UV[k][0], mv ? 16 - UV[k][1] : UV[k][1], dn, wv, v.s, v.b, AO[v.a], em, r, gg, bl, inn >> f & 1 ? pa + 4 : pa); }
        // au bord des falaises, la feuille d'herbe se rabat en languettes
        if (side && HERBE[id] && !fallen && !VO[PB[p + PA]]) languettes(buf, b, x, z, f, h, tint, sh, em);
      }
      if (st === 2 && bushy) feuillage(b, x, y, z, p, h);
    }
    const nS = solid.n; while (solid.cap < nS + dark.n) solid.room(solid.n = solid.cap); for (const k of ['pos', 'dat', 'lit', 'col']) solid[k].set(dark[k].subarray(0, dark.n * 4), nS * 4);
    solid.n = nS + dark.n; return { solid: solid.out(), lit: nS, cut: cut.out(), wat: wat.out() };
  };

  function languettes(buf, b, x, z, f, h, tint, sh, em) {
    const n = 3 + (h >> 20 & 1), N = F[f].n, t = (z << 4 | x) * 3, tr = b.tint ? tint[t] * sh / 255 : sh, tg = b.tint ? tint[t + 1] * sh / 255 : sh, tb = b.tint ? tint[t + 2] * sh / 255 : sh, a = V[3], c = V[2], L = b.ti[0]; buf.room();
    const P0 = [QX[9], QX[10], QX[11]], P1 = [QX[6], QX[7], QX[8]], D = [(QX[0] + QX[3]) / 2 - (P0[0] + P1[0]) / 2, (QX[1] + QX[4]) / 2 - (P0[1] + P1[1]) / 2, (QX[2] + QX[5]) / 2 - (P0[2] + P1[2]) / 2];
    for (let i = 0; i < n; i++) {
      const s0 = i / n, s1 = (i + 1) / n, sm = (s0 + s1) / 2 + ((h >> i * 3 & 7) - 3.5) * .012, dl = .30 + (h >> i * 4 & 7) * .035, m = (q, e, d) => [P0[0] + (P1[0] - P0[0]) * q + D[0] * d + N[0] * e, P0[1] + (P1[1] - P0[1]) * q + D[1] * d, P0[2] + (P1[2] - P0[2]) * q + D[2] * d + N[2] * e], rn = (h >> i * 2 & 127) << 8;
      const Q = [m(sm, 1.1, dl), m(s1, .35, -.005), m(sm, .9, -.005), m(s0, .35, -.005)], S = [[8, 15], [16, 0], [8, 0], [0, 0]], k = 1 - (i & 1) * .05; for (let q = 0; q < 4; q++) { const s = q === 1 ? s1 : q === 3 ? s0 : sm; buf.v(Q[q][0], Q[q][1], Q[q][2], L | rn, S[q][0], S[q][1], f, 12, a.s + (c.s - a.s) * s, a.b + (c.b - a.b) * s, 250, em, tr * k, tg * k, tb * k, 255); }
    }
  }

  /* ---------------- petits pliages ---------------- */
  function lightAt(p) { let s = PL[p] >> 4, b = PL[p] & 15; for (let f = 0; f < 6; f++) { const l = PL[p + F[f].d]; if ((l >> 4) - 1 > s) s = (l >> 4) - 1; if ((l & 15) - 1 > b) b = (l & 15) - 1; } return [s * 17, b * 17]; }
  const KU = [[8, 0], [0, 8], [8, 16], [16, 8]];
  // cerf-volant : pointe, bord gauche, pied, bord droit ; plié sur l'axe pointe–pied. w : vent de chaque sommet
  function kite(buf, T, L, Q, R, la, col, l, w, em = 0, ao = 255, st = 3) { buf.room(); const S = [T, L, Q, R]; for (let q = 0; q < 4; q++) { const a = S[q]; buf.v(a[0], a[1], a[2], la, KU[q][0], KU[q][1], 2, (w ? w[q] : 0) + st * 4, l[0], l[1], q === 2 ? ao * .72 : ao, em, col[0], col[1], col[2], 254); } }
  // brin : pied (x, y, z), angle, longueur, hauteur, largeur
  function brin(buf, x, y, z, a, len, hgt, w, la, col, l, em = 0, bend = .45) { const c = Math.cos(a), s = Math.sin(a), mx = x + c * len * bend, mz = z + s * len * bend, my = y + hgt * .5; kite(buf, [x + c * len, y + hgt, z + s * len], [mx - s * w, my, mz + c * w], [x, y, z], [mx + s * w, my, mz - c * w], la, col, l, [2, 1, 0, 1], em); }
  // fuseau à n pans (deux pointes) : bourgeons, baies, flammes
  function fuseau(buf, x, y, z, r, up, dn, n, a0, la, col, l, wv, em = 0, col2 = col) { for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832, b = a0 + (i + 1) / n * 6.2832, A = [x + Math.cos(a) * r, y, z + Math.sin(a) * r], C = [x + Math.cos(b) * r, y, z + Math.sin(b) * r]; kite(buf, A, [x, y - dn, z], C, [x, y + up, z], la, i & 1 ? col2 : col, l, [wv, wv, wv, wv], em, 255); } }
  function tube(buf, x, z, y0, y1, r0, r1, n, a0, la, col, l, wv, em = 0) { for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832, b = a0 + (i + 1) / n * 6.2832, k = 1 - (i & 1) * .08; buf.room(); const q = [[a, y0, r0], [b, y0, r0], [b, y1, r1], [a, y1, r1]]; for (let j = 3; j >= 0; j--) { const v = q[j]; buf.v(x + Math.cos(v[0]) * v[2], v[1], z + Math.sin(v[0]) * v[2], la, UV[j][0], UV[j][1], 2, 12 + wv, l[0], l[1], 245, em, col[0] * k, col[1] * k, col[2] * k, 254); } } }
  const LE = { leaves_oak: [[126, 172, 92], 3], leaves_cherry: [[250, 214, 224], 4], leaves_pine: [[86, 146, 132], 3], leaves_maple: [[232, 134, 66], 4], env_leaves: [[150, 126, 240], 3], sk_leaves: [[214, 212, 206], 2], leaves_shadow: [[92, 76, 116], 3] };
  // feuilles qui dépassent de la cime
  function feuillage(b, x, y, z, p, h) {
    const E = LE[b.key]; if (!E) return; const l = lightAt(p), em = b.light * 12; let k = 0;
    for (let f = 0; f < 6 && k < E[1]; f++) { if (PB[p + F[f].d] || f === 3 && h & 1) continue; const q = hash(f, X0 + x + y * 57, Z0 + z); if ((q & 3) === 0) continue; k++; const N = F[f].n, u = (q >> 2 & 15) / 15 * 8 - 4, v = (q >> 6 & 15) / 15 * 8 - 4, a = (q >> 10 & 63) / 63 * 6.28; const cx = x * 16 + 8 + N[0] * 4 + (N[0] ? 0 : u), cy = y * 16 + 8 + N[1] * 4.5 + (N[1] ? 0 : v), cz = z * 16 + 8 + N[2] * 4 + (N[2] ? 0 : N[0] ? u : v); const T = 7.5 + (q >> 16 & 3), w = b.key === 'leaves_pine' ? 1.6 : 3.1, c = Math.cos(a), s = Math.sin(a), s1 = 1 + ((q >> 18 & 7) - 3) * .035, col = E[0].map(e => Math.min(255, e * s1));
      const dx = N[0] * .9 + (N[0] ? 0 : c * .75), dy = N[1] * .8 + (N[1] ? 0 : .25 + s * .4), dz = N[2] * .9 + (N[2] ? 0 : N[0] ? c * .75 : s * .75), dl = Math.hypot(dx, dy, dz) || 1, D = [dx / dl, dy / dl, dz / dl], S = Math.abs(D[1]) > .8 ? [s, 0, -c] : [-D[2] / Math.hypot(D[0], D[2]), 0, D[0] / Math.hypot(D[0], D[2])], up = [0, 1.1, 0];
      kite(cut, [cx + D[0] * T, cy + D[1] * T, cz + D[2] * T], [cx + D[0] * T * .5 + S[0] * w, cy + D[1] * T * .5 + up[1], cz + D[2] * T * .5 + S[2] * w], [cx, cy, cz], [cx + D[0] * T * .5 - S[0] * w, cy + D[1] * T * .5 + up[1], cz + D[2] * T * .5 - S[2] * w], T_W, col, l, [1, 1, 0, 1], em, 250, 2); }
  }
  const G1 = [104, 158, 74], G2 = [84, 134, 66];
  // corolle de n pétales pliés
  function corolle(x, y, z, n, r, rise, w, a0, col, col2, l, em = 0, droop = 0) { for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832, c = Math.cos(a), s = Math.sin(a); kite(cut, [x + c * r, y + rise - droop, z + s * r], [x + c * r * .56 - s * w, y + rise * .72 + .7, z + s * r * .56 + c * w], [x + c * .5, y, z + s * .5], [x + c * r * .56 + s * w, y + rise * .72 + .7, z + s * r * .56 - c * w], T_W, i & 1 ? col2 : col, l, [2, 2, 1, 2], em); } }
  const TIGE = (x, y, z, hgt, l, h) => { brin(cut, x, y, z, 0, .1, hgt * 2, .55, T_W, G2, l, 0); brin(cut, x, y, z, 1.57, .1, hgt * 2, .55, T_W, G2, l, 0); const a = (h & 63) / 10; brin(cut, x, y, z, a, 5.2, 4.6, 1.5, T_W, G1, l); brin(cut, x, y, z, a + 2.7, 4.6, 3.6, 1.4, T_W, G2, l); };
  const PLANTE = {
    tallgrass(x, y, z, l, h, t) { const n = 6; for (let i = 0; i < n; i++) { const q = hash(i, h, 7), a = i / n * 6.28 + (q & 7) * .1, r = 1 + (q >> 3 & 7) * .55, k = .80 + (q >> 6 & 7) * .045; brin(cut, x + Math.cos(a * 2.3) * r * .9, y, z + Math.sin(a * 2.3) * r * .9, a, 2.5 + (q >> 9 & 7) * .55, 7 + (q >> 12 & 7) * .85, .95, T_W, [t[0] * k, t[1] * k, t[2] * k], l); } },
    flower_red(x, y, z, l, h) { TIGE(x, y, z, 8.2, l, h); corolle(x, y + 8.4, z, 5, 5, 2.6, 2.4, h & 7, [226, 74, 52], [205, 56, 42], l); corolle(x, y + 8.9, z, 5, 2.9, 2.9, 1.5, (h & 7) + .6, [240, 102, 72], [222, 82, 60], l); fuseau(cut, x, y + 9.8, z, .85, 1, .8, 4, 0, T_W, [52, 40, 50], l, 1); },
    flower_blue(x, y, z, l, h) { TIGE(x, y, z, 8.6, l, h); corolle(x, y + 8.8, z, 3, 5.2, .6, 2.1, h & 7, [84, 112, 214], [72, 98, 198], l, 0, 2.4); corolle(x, y + 8.8, z, 3, 2.4, 5, 1.7, (h & 7) + 1.05, [124, 150, 236], [112, 136, 226], l); fuseau(cut, x, y + 9.4, z, .6, 1.4, .6, 4, 0, T_W, [246, 196, 74], l, 1); },
    flower_white(x, y, z, l, h) { TIGE(x, y, z, 8.8, l, h); corolle(x, y + 8.6, z, 6, 5, 3.6, 1.6, h & 7, [252, 250, 244], [236, 236, 236], l); fuseau(cut, x, y + 10, z, .8, 1.6, .8, 4, 0, T_W, [246, 190, 66], l, 1); },
    mushroom(x, y, z, l, h) { for (const [ox, oz, s] of [[0, 0, 1], [4.2, 2.6, .55]]) { const X = x + ox, Z = z + oz; tube(cut, X, Z, y, y + 5.4 * s, 1.5 * s, 1.1 * s, 5, h & 3, T_W, [244, 232, 212], l, 0); const n = 6, r = 4.7 * s, Y = y + 5 * s; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = a + 6.2832 / n, m = (a + b) / 2; kite(cut, [X, Y + 4.4 * s, Z], [X + Math.cos(a) * r, Y, Z + Math.sin(a) * r], [X + Math.cos(m) * r * 1.02, Y - .5 * s, Z + Math.sin(m) * r * 1.02], [X + Math.cos(b) * r, Y, Z + Math.sin(b) * r], T_W, i & 1 ? [214, 72, 54] : [232, 92, 68], l); kite(cut, [X, Y + .6 * s, Z], [X + Math.cos(b) * r, Y, Z + Math.sin(b) * r], [X + Math.cos(m) * r, Y - .5 * s, Z + Math.sin(m) * r], [X + Math.cos(a) * r, Y, Z + Math.sin(a) * r], T_W, [238, 214, 190], l); if (!(i & 1)) fuseau(cut, X + Math.cos(m) * r * .58, Y + 1.9 * s, Z + Math.sin(m) * r * .58, .7 * s, .55 * s, .5, 4, m, T_W, [252, 246, 236], l, 0); } } },
    reed(x, y, z, l, h) { for (let i = 0; i < 6; i++) { const q = hash(i, h, 3), a = i * 1.05 + (q & 7) * .1; brin(cut, x + Math.cos(a * 2) * 2.4, y - 1, z + Math.sin(a * 2) * 2.4, a, 1.6 + (q >> 3 & 7) * .4, 13 + (q >> 6 & 7), .8, T_W, i & 1 ? [150, 170, 88] : [126, 152, 76], l); } for (let i = 0; i < 2; i++) { const X = x + (i ? 2.2 : -1.6), Z = z + (i ? -1.4 : 1.8), Y = y + (i ? 12 : 14); brin(cut, X, y - 1, Z, 0, .1, Y - y + 5, .4, T_W, [140, 150, 84], l); fuseau(cut, X, Y, Z, 1.05, 2.8, 2.8, 5, i, T_W, [138, 82, 50], l, 1, 0, [120, 70, 44]); } },
    berrybush(x, y, z, l, h) { PLANTE.berrybush0(x, y, z, l, h); for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4, q = hash(i, h, 11); fuseau(cut, x + Math.cos(a) * 4.6, y + 4.5 + (q & 7) * .7, z + Math.sin(a) * 4.6, 1.15, 1.2, 1.2, 4, a, T_W, [216, 48, 78], l, 0, 0, [190, 36, 66]); } },
    berrybush0(x, y, z, l, h) { for (let i = 0; i < 13; i++) { const q = hash(i, h, 5), a = i * 2.4, e = .25 + i / 13 * 1.1, r = Math.cos(e), len = 6.6 + (q & 3) * .5; kite(cut, [x + Math.cos(a) * r * len, y + 2 + Math.sin(e) * len * 1.25, z + Math.sin(a) * r * len], [x + Math.cos(a + .42) * r * len * .62, y + 2.6 + Math.sin(e) * len * .7, z + Math.sin(a + .42) * r * len * .62], [x, y + 1, z], [x + Math.cos(a - .42) * r * len * .62, y + 2.6 + Math.sin(e) * len * .7, z + Math.sin(a - .42) * r * len * .62], T_W, i % 3 ? [98, 146, 74] : [122, 168, 88], l, [1, 0, 0, 0], 0, 245); } },
    coral_red(x, y, z, l, h) { for (let i = 0; i < 9; i++) { const q = hash(i, h, 13), a = i * .7; brin(cut, x, y - .5, z, a, 3 + (q & 7) * .55, 8 + (q >> 3 & 7) * .8, 1.1, T_W, i & 1 ? [255, 128, 116] : [240, 98, 96], l, 60, .62); } },
    coral_yellow(x, y, z, l, h) { const a0 = (h & 31) / 10, c = Math.cos(a0), s = Math.sin(a0); for (let i = 0; i < 7; i++) { const a = -1.15 + i / 6 * 2.3, b = a + .36, r = 12; kite(cut, [x + c * Math.sin((a + b) / 2) * r, y + Math.cos((a + b) / 2) * r, z + s * Math.sin((a + b) / 2) * r], [x + c * Math.sin(a) * r * .8 - s * .8, y + Math.cos(a) * r * .8, z + s * Math.sin(a) * r * .8 + c * .8], [x, y, z], [x + c * Math.sin(b) * r * .8 + s * .8, y + Math.cos(b) * r * .8, z + s * Math.sin(b) * r * .8 - c * .8], T_W, i & 1 ? [252, 196, 80] : [240, 172, 58], l, [1, 0, 0, 0], 60); } },
    seagrass(x, y, z, l, h) { for (let i = 0; i < 6; i++) { const q = hash(i, h, 17), a = i * 1.05; brin(cut, x + Math.cos(a) * 2.5, y - .5, z + Math.sin(a) * 2.5, a + (q & 3), 2 + (q >> 2 & 7) * .3, 9 + (q >> 5 & 7), .9, T_W, i & 1 ? [70, 166, 130] : [56, 142, 116], l); } },
    env_plant(x, y, z, l, h) { for (let i = 0; i < 5; i++) brin(cut, x, y, z, i * 1.26, 5, 5, 1.3, T_W, [96, 74, 190], l, 40); brin(cut, x, y, z, 0, .1, 17, .5, T_W, [96, 74, 190], l, 40); corolle(x, y + 8.6, z, 6, 4.8, 2.4, 1.7, h & 7, [90, 226, 206], [66, 196, 190], l, 190); fuseau(cut, x, y + 9.4, z, .9, 1.4, .8, 4, 0, T_W, [255, 246, 190], l, 1, 230); },
    flame(x, y, z, l) { fuseau(cut, x, y + 5, z, 3.2, 9, 5, 5, 0, T_W, [255, 150, 50], l, 1, 235, [255, 122, 40]); fuseau(cut, x, y + 4.4, z, 2, 5.4, 3, 4, .4, T_W, [255, 232, 130], l, 1, 255); },
    bamboo(x, y, z, l, h) { const r = 1.75; tube(cut, x, z, y, y + 16, r, r * .92, 5, 0, T_W, [146, 187, 93], l, 0); tube(cut, x, z, y + 7.4, y + 8.4, r * 1.22, r * 1.22, 5, .2, T_W, [208, 218, 140], l, 0); const n = (h & 1) + (h >> 1 & 1); for (let i = 0; i < n; i++) { const q = hash(i, h, 23), a = (q & 63) / 10, Y = y + 8 + (q >> 6 & 1) * 6, c = Math.cos(a), s = Math.sin(a), len = 8.5; for (const d of [-.45, .1, .6]) { const C = Math.cos(a + d), S = Math.sin(a + d); kite(cut, [x + C * len, Y + 1 - Math.abs(d) * 3, z + S * len], [x + C * len * .45 - S * 1.15, Y + 1.8, z + S * len * .45 + C * 1.15], [x + c * r, Y, z + s * r], [x + C * len * .45 + S * 1.15, Y + 1.8, z + S * len * .45 - C * 1.15], T_W, i & 1 ? [128, 178, 82] : [150, 198, 98], l, [2, 1, 0, 1]); } } },
  };
  // étoile pliée à cinq branches, bombée des deux côtés, tournée d'un angle a
  function astre(x, y, z, r, a, c1, c2, l, em) { const ca = Math.cos(a), sa = Math.sin(a), pt = (i) => { const t = i * .62832 + 1.5708, R = i & 1 ? r * .44 : r; return [x + Math.cos(t) * R * ca, y + Math.sin(t) * R, z + Math.cos(t) * R * sa]; }; for (const e of [-1, 1]) { const O = [x - sa * e * r * .3, y, z + ca * e * r * .3]; for (let i = 0; i < 10; i += 2) { kite(cut, pt(i), pt(i + 9), O, pt(i + 1), T_W, i % 4 ? c1 : c2, l, [0, 0, 0, 0], em, 255); } } }
  let RP = 0; PLANTE.cutgrass = (x, y, z, l, h) => { const t = [84, 70, 106]; for (let i = 0; i < 6; i++) { const q = hash(i, h, 7), a = i * 1.05 + (q & 7) * .1, r = 1 + (q >> 3 & 7) * .55, k = 1.25 + (q >> 6 & 7) * .10; brin(cut, x + Math.cos(a * 2.3) * r * .9, y, z + Math.sin(a * 2.3) * r * .9, a, 2.2 + (q >> 9 & 7) * .5, 6.5 + (q >> 12 & 7), .85, T_W, [t[0] * k, t[1] * k, t[2] * k], l); } };
  PLANTE.cutflower = (x, y, z, l, h) => { const V1 = [92, 74, 116], V2 = [72, 58, 94]; brin(cut, x, y, z, 0, .1, 17, .55, T_W, V2, l); brin(cut, x, y, z, 1.57, .1, 17, .55, T_W, V2, l); const a = (h & 63) / 10; brin(cut, x, y, z, a, 5, 5, 1.5, T_W, V1, l); brin(cut, x, y, z, a + 2.6, 4.4, 4, 1.3, T_W, V2, l); corolle(x, y + 8.4, z, 6, 4.8, 2.4, 1.9, h & 7, [255, 200, 92], [246, 170, 62], l, 165); fuseau(cut, x, y + 9.6, z, 1.1, 1.5, .8, 5, 0, T_W, [255, 246, 204], l, 1, 235); };
  PLANTE.star_hang = (x, y, z, l, h) => { const a = (h & 63) / 10; brin(cut, x, y + 12, z, 0, .05, 8, .22, T_W, [226, 206, 160], l, 0); brin(cut, x, y + 12, z, 1.57, .05, 8, .22, T_W, [226, 206, 160], l, 0); astre(x, y + 7, z, 6.6, a, [255, 206, 84], [255, 226, 130], l, 215); };
  PLANTE.rope = (x, y, z, l, h) => { tube(cut, x, z, y, y + 16, .95, .95, 5, 0, T_W, [214, 184, 128], l, 0); for (const e of [2, 7.3, 12.6]) tube(cut, x, z, y + e, y + e + 1.5, 1.2, 1.2, 5, .5, T_W, [170, 134, 80], l, 0); if (!PB[RP - PA]) { tube(cut, x, z, y - .4, y + 2.6, 1.7, 1.5, 6, 0, T_W, [196, 70, 58], l, 0); } };
  const ble = (n, hg, col, col2, ear) => (x, y, z, l, h) => { for (let i = 0; i < n; i++) { const q = hash(i, h, 29), a = i / n * 6.28, X = x + ((i % 3) - 1) * 4.6 + (q & 3) * .5 - .7, Z = z + ((i / 3 | 0) - 1) * 4.6 + (q >> 2 & 3) * .5 - .7; brin(cut, X, y - .8, Z, a + (q >> 4 & 7), 1.2, hg + (q >> 7 & 3), .62, T_W, i & 1 ? col : col2, l); if (ear) fuseau(cut, X, y + hg - 1.4, Z, 1, 3.4, 2, 4, a, T_W, [244, 206, 100], l, 1, 0, [226, 180, 74]); } };
  PLANTE.wheat0 = ble(9, 4, [150, 196, 92], [132, 178, 80]); PLANTE.wheat1 = ble(9, 9, [176, 200, 92], [156, 184, 80]); PLANTE.wheat2 = ble(9, 11, [226, 190, 92], [208, 170, 76], true);

  function cross(buf, x, y, z, layer, l, r, g, b, wave, jit, dy) { // silhouettes plates : esquisses et mots
    buf.room(); const j = jit ? hash(9, x, z) : 0, ox = jit ? (j & 7) - 3 : 0, oz = jit ? (j >> 3 & 7) - 3 : 0;
    for (const [xa, za, xb, zb] of [[2, 2, 14, 14], [14, 2, 2, 14]]) for (const back of [0, 1]) for (let q = 0; q < 4; q++) { const k = back ? 3 - q : q, right = k === 1 || k === 2, up = k > 1; buf.v(x * 16 + (right ? xb : xa) + ox, y * 16 + (up ? 16 : 0) + dy, z * 16 + (right ? zb : za) + oz, layer, right ? 16 : 0, up ? 0 : 16, 2, wave && up ? 2 : 0, l[0], l[1], 255, 0, r, g, b, 254); }
  }
  // boîte quelconque ; les faces collées à un bloc opaque sont masquées
  function box(buf, x, y, z, p, q, t, l, em, r = 255, g = 255, b = 255, ed = 15) {
    buf.room();
    for (let f = 0; f < 6; f++) {
      const ax = f >> 1, on = f === 0 ? q[3] === 16 : f === 1 ? q[0] === 0 : f === 2 ? q[4] === 16 : f === 3 ? q[1] === 0 : f === 4 ? q[5] === 16 : q[2] === 0; if (on && VO[PB[p + F[f].d]]) continue;
      const L = on ? PL[p + F[f].d] : 0, s = Math.max(l[0], (L >> 4) * 17), bl = Math.max(l[1], (L & 15) * 17), layer = Array.isArray(t) ? t[f === 2 ? 0 : f === 3 ? 2 : 1] : t;
      for (let k = 0; k < 4; k++) { const c = F[f].c[k], X = c[0] ? q[3] : q[0], Y = c[1] ? q[4] : q[1], Z = c[2] ? q[5] : q[2]; let u, v; if (ax === 0) { u = f === 0 ? 16 - Z : Z; v = 16 - Y; } else if (ax === 1) { u = X; v = Z; } else { u = f === 4 ? X : 16 - X; v = 16 - Y; } buf.v(x * 16 + X, y * 16 + Y, z * 16 + Z, layer, Math.max(0, u), Math.max(0, v), f, 0, s, bl, f === 3 ? 170 : 240, em, r, g, b, 255); }
    }
  }
  // face libre : quatre points (bas gauche, bas droite, haut droite, haut gauche), arêtes claires
  function pan(buf, Q, f, la, l, ed, uv = UV, ao = 240, em = 0, dg = 0, sh = 255) { buf.room(); for (let k = 0; k < 4; k++) buf.v(Q[k][0], Q[k][1], Q[k][2], la, uv[k][0], uv[k][1], f | ed << 3 | dg << 7, 0, l[0], l[1], Array.isArray(ao) ? ao[k] : ao, em, sh, sh, sh, 255); }

  /* ---------------- toits : de vraies pentes ---------------- */
  const LIP = 3; // épaisseur du rang de tuiles
  // un escalier de tuiles devient un pan incliné ; dir : côté haut (0 +x, 1 +z, 2 -x, 3 -z)
  function pente(b, x, y, z, p, l) {
    const d = b.dir, X = x * 16, Y = y * 16, Z = z * 16, t = b.ti[0], rn = (hash(5, X0 + x, Z0 + z) & 127) << 8;
    // repère : u le long du toit, v vers le haut de la pente
    const pt = d === 0 ? (u, h, v) => [X + v, Y + h, Z + u] : d === 1 ? (u, h, v) => [X + 16 - u, Y + h, Z + v] : d === 2 ? (u, h, v) => [X + 16 - v, Y + h, Z + 16 - u] : (u, h, v) => [X + u, Y + h, Z + 16 - v];
    const out = [1, 5, 0, 4][d], back = [0, 4, 1, 5][d], sL = [5, 0, 4, 1][d], sR = [4, 1, 5, 0][d];
    pan(solid, [pt(0, LIP, -1.4), pt(16, LIP, -1.4), pt(16, 16 + LIP, 16), pt(0, 16 + LIP, 16)], 2, t | rn, l, 1);
    pan(solid, [pt(0, LIP - 3.4, -1.2), pt(16, LIP - 3.4, -1.2), pt(16, LIP, -1.4), pt(0, LIP, -1.4)], out, t | rn, l, 5, [[0, 16], [16, 16], [16, 12], [0, 12]], 205);
    pan(solid, [pt(16, LIP - 3.4, -1.2), pt(0, LIP - 3.4, -1.2), pt(0, 0, 0), pt(16, 0, 0)], 3, t | rn, l, 0, UV, 150);
    const same = (q) => { const n = blocks[q]; return VO[q] || TILE[q] && n.shape === 'stair' && n.dir === d; }; const D = [1, P, -1, -P], sd = (f) => PB[p + F[f].d];
    if (!same(sd(sL))) pan(solid, [pt(0, 0, 0), pt(0, 0, 16), pt(0, 16 + LIP, 16), pt(0, LIP, -1.4)].reverse(), sL, t | rn, l, 5); if (!same(sd(sR))) pan(solid, [pt(16, 0, 0), pt(16, LIP, -1.4), pt(16, 16 + LIP, 16), pt(16, 0, 16)].reverse(), sR, t | rn, l, 5);
    if (!VO[PB[p + D[d]]]) pan(solid, [pt(16, 0, 16), pt(0, 0, 16), pt(0, 16, 16), pt(16, 16, 16)], back, t | rn, l, 0); if (!VO[PB[p - PA]]) pan(solid, [pt(0, 0, 0), pt(0, 0, 16), pt(16, 0, 16), pt(16, 0, 0)], 3, t | rn, l, 0, UV, 170);
  }
  // cube de tuiles à l'angle d'un toit : la feuille se plie sur l'arêtier
  function hip(b, x, y, z, p) {
    const st = (q, d) => TILE[q] && blocks[q].shape === 'stair' && blocks[q].dir === d;
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      if (!st(PB[p + sx], sz > 0 ? 1 : 3) || !st(PB[p + sz * P], sx > 0 ? 0 : 2) || VO[PB[p - sx]] || VO[PB[p - sz * P]]) continue;
      const l = lightAt(p), X = x * 16, Y = y * 16, Z = z * 16, t = b.ti[0], ox = sx > 0 ? X : X + 16, oz = sz > 0 ? Z : Z + 16, ix = X + 16 - (ox - X), iz = Z + 16 - (oz - Z), ex = ox - sx * 1.4, ez = oz - sz * 1.4;
      // deux pans : arêtier du coin bas (ex, ez) au coin haut (ix, iz)
      const A = [ex, Y + LIP, ez], C = [ix, Y + 16 + LIP, iz], Bx = [ix, Y + LIP, ez], Bz = [ex, Y + LIP, iz], cw = sx * sz > 0; const tri = (a, q, c, uv) => pan(solid, [a, q, c, c], 2, t, l, 1, uv);
      // pan tourné vers z (gouttière A–Bx) et pan tourné vers x (gouttière A–Bz)
      if (cw) { tri(A, C, Bx, [[0, 16], [16, 0], [16, 16], [16, 16]]); tri(A, Bz, C, [[0, 16], [16, 16], [16, 0], [16, 0]]); } else { tri(A, Bx, C, [[0, 16], [16, 16], [16, 0], [16, 0]]); tri(A, C, Bz, [[0, 16], [16, 0], [16, 16], [16, 16]]); }
      const lip = (a, q, f) => { const lo = (v) => [v[0], v[1] - 3.4, v[2]]; pan(solid, [lo(a), lo(q), q, a], f, t, l, 5, [[0, 16], [16, 16], [16, 12], [0, 12]], 205); }; cw ? (lip(Bx, A, 5), lip(A, Bz, 1)) : 0; if (!cw) { if (sz > 0) lip(A, Bx, 5); else lip(A, Bx, 4); if (sx > 0) lip(Bz, A, 1); else lip(Bz, A, 0); } if (cw && sx < 0) { solid.n -= 8; lip(Bx, A, 4); lip(A, Bz, 0); }
      if (!VO[PB[p - PA]]) pan(solid, [[X, Y, Z], [X + 16, Y, Z], [X + 16, Y, Z + 16], [X, Y, Z + 16]], 3, t, l, 0, UV, 170); return true;
    } return false;
  }

  // dalle posée sur un angle de toit : la corne relevée des toits d'origami
  function corne(b, x, y, z, p) {
    const q = p - PA, st = (i, d) => TILE[i] && blocks[i].shape === 'stair' && blocks[i].dir === d; if (!TILE[PB[q]] || blocks[PB[q]].shape !== 'cube') return false;
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      if (!st(PB[q + sx], sz > 0 ? 1 : 3) || !st(PB[q + sz * P], sx > 0 ? 0 : 2) || VO[PB[q - sx]] || VO[PB[q - sz * P]]) continue;
      const l = lightAt(p), t = b.ti[0], Y = y * 16 - 16 + LIP, ox = x * 16 + (sx > 0 ? 0 : 16), oz = z * 16 + (sz > 0 ? 0 : 16), at = (a, h, c) => [ox + sx * a, Y + h, oz + sz * c];
      const S1 = at(13, .3, -1.6), S2 = at(-1.6, .3, 13), R = at(11, 12.6, 11), T = at(-7, 13, -7), K = at(-1, 4.5, -1);
      const tri = (a, i, c, up, uv) => { const n = (i[2] - a[2]) * (c[0] - a[0]) - (i[0] - a[0]) * (c[2] - a[2]); const w = n * up > 0; pan(solid, w ? [a, i, c, c] : [a, c, i, i], up > 0 ? 2 : 3, t, l, 1, w ? [uv[0], uv[1], uv[2], uv[2]] : [uv[0], uv[2], uv[1], uv[1]], up > 0 ? 245 : 175); };
      const U1 = [[0, 14], [16, 2], [8, 8]]; tri(S1, R, K, 1, U1); tri(S2, R, K, 1, U1); tri(S1, T, K, 1, U1); tri(S2, T, K, 1, U1); tri(S1, T, K, -1, U1); tri(S2, T, K, -1, U1); return true;
    } return false;
  }

  function shape(c, b, x, y, z, p, tint) {
    const nb = (dx, dy, dz) => PB[p + dx + dz * P + dy * PA], t = b.ti, l = b.shape === 'cross' || b.shape === 'liquid' ? [(PL[p] >> 4) * 17, (PL[p] & 15) * 17] : lightAt(p), em = b.light * 12;
    switch (b.shape) {
      case 'cross': {
        const T = (z << 4 | x) * 3, on = b.tint, h = hash(9, X0 + x, Z0 + z), pend = b.climb || b.id === B.star_hang, dy = pend ? 0 : lift(x, y, z), f = PLANTE[b.key];
        if (f) { const jit = b.key !== 'bamboo' && !pend && !b.key.startsWith('wheat'); RP = p; f(x * 16 + 8 + (jit ? (h & 7) - 3.5 : 0) * .8, y * 16 + dy - (pend ? 0 : .4), z * 16 + 8 + (jit ? (h >> 3 & 7) - 3.5 : 0) * .8, l, h >> 6, on ? [tint[T], tint[T + 1], tint[T + 2]] : null); }
        else { cross(cut, x, y, z, t[0], l, on ? tint[T] : 255, on ? tint[T + 1] : 255, on ? tint[T + 2] : 255, b.wave, true, dy); if (b.light) for (let i = cut.n - 16; i < cut.n; i++) cut.lit[i * 4 + 3] = 150; } break;
      }
      case 'liquid': {
        const up = nb(0, 1, 0), full = LQ[up], top = full ? 16 : 14, sea = b.id === B.water;
        for (let f = 0; f < 6; f++) {
          const id = PB[p + F[f].d]; if (LQ[id] || VO[id] && f !== 2) continue; if (f === 2 && full) continue;
          wat.room(); const L = PL[p + F[f].d], w0 = wat.n; let sum = 0; for (let k = 0; k < 4; k++) { const q = F[f].c[k]; let dp = em, sr = 255; if (sea) { dp = 128; if (f === 2) { let n = 0, e = 0; for (let j = 0; j < 4; j++) { let i = p + q[0] - (j & 1) + (q[2] - (j >> 1)) * P; if (!LQ[PB[i]]) { if (OP[PB[i]]) e++; continue; } let d = 0; while (d < 8 && i >= 0 && LQ[PB[i]]) { d++; i -= PA; } n += d; } dp = Math.min(255, n * 8); sr = e ? 0 : 255; } }
            sum += sr; const o = disp(x + q[0], y + (q[1] || full ? 1 : 0), z + q[2]); wat.v((x + q[0]) * 16 + VD[o], y * 16 + (q[1] ? top : 0), (z + q[2]) * 16 + VD[o + 2], t[0], UV[k][0], UV[k][1], f, q[1] && !full ? 3 : 0, Math.max(l[0], (L >> 4) * 17), Math.max(l[1], (L & 15) * 17), 255, dp, sr, 255, 255, b.id === B.ink ? 100 : 255); } if (sea && !sum) for (let i = w0; i < wat.n; i++) wat.col[i * 4] = 150; /* rigole : pas d'écume partout */
        } break;
      }
      case 'slab': if (b.key.startsWith('slab_tile') && corne(b, x, y, z, p)) break; box(solid, x, y, z, p, [0, 0, 0, 16, 8, 16], t, l, 0); break;
      case 'low': box(solid, x, y, z, p, [0, 0, 0, 16, 7, 16], t, l, 0); box(solid, x, y, z, p, [3, 7, 1, 13, 9, 6], texIdx.paper_white, l, 0); break;
      case 'stair': if (TILE[b.id]) { pente(b, x, y, z, p, l); break; } box(solid, x, y, z, p, [0, 0, 0, 16, 8, 16], t, l, 0); box(solid, x, y, z, p, STAIR[b.dir], t, l, 0); break;
      case 'door': box(cut, x, y, z, p, DOOR[b.open ? (b.dir + 1) % 4 : b.dir], t, l, 0); break;
      case 'fence': { box(solid, x, y, z, p, [6, 0, 6, 10, 16, 10], t, l, 0); const R = [[1, 0, [10, 0, 7, 16, 0, 9]], [-1, 0, [0, 0, 7, 6, 0, 9]], [0, 1, [7, 0, 10, 9, 0, 16]], [0, -1, [7, 0, 0, 9, 0, 6]]]; for (const [a, d, q] of R) if (fenceLink(nb(a, 0, d))) for (const h of [5, 11]) box(solid, x, y, z, p, [q[0], h, q[2], q[3], h + 3, q[5]], t, l, 0); break; }
      case 'ladder': { const Q = [[15, 0, 0, 15, 0, 16], [0, 0, 15, 16, 0, 15], [1, 0, 16, 1, 0, 0], [16, 0, 1, 0, 0, 1]][b.dir]; cut.room(); for (const back of [0, 1]) for (let q = 0; q < 4; q++) { const k = back ? 3 - q : q, R = k === 1 || k === 2, Up = k > 1; cut.v(x * 16 + (R ? Q[3] : Q[0]), y * 16 + (Up ? 16 : 0), z * 16 + (R ? Q[5] : Q[2]), t[0], R ? 16 : 0, Up ? 0 : 16, 2, 0, l[0], l[1], 230, 0, 255, 255, 255, 255); } break; }
      case 'torch': { // un bâton roulé et sa flamme pliée
        let ox = 0, oz = 0, oy = 0; if (!blocks[nb(0, -1, 0)].solid) { if (OP[nb(1, 0, 0)]) ox = 6; else if (OP[nb(-1, 0, 0)]) ox = -6; else if (OP[nb(0, 0, 1)]) oz = 6; else if (OP[nb(0, 0, -1)]) oz = -6; if (ox || oz) oy = 3; } else oy = lift(x, y, z) - .3;
        const X = x * 16 + 8 + ox, Z = z * 16 + 8 + oz, Y = y * 16 + oy; tube(cut, X, Z, Y, Y + 9, .9, 1.25, 5, 0, T_W, [186, 138, 86], l, 0); tube(cut, X, Z, Y + 7.6, Y + 9.2, 1.5, 1.7, 5, .3, T_W, [214, 76, 58], l, 0); fuseau(cut, X, Y + 10.6, Z, 1.7, 4.2, 1.8, 5, 0, T_W, [255, 176, 66], l, 1, 245, [255, 146, 48]); fuseau(cut, X, Y + 10.2, Z, 1.9, 1.7, .4, 4, .5, T_W, [255, 236, 150], l, 1, 255); break; }
      case 'lantern': lampion(x * 16 + 8, y * 16 + 1, z * 16 + 8, l, nb(0, 1, 0)); break;
      case 'slantern': { box(solid, x, y, z, p, [3, 0, 3, 13, 2, 13], T_BRICK, l, 0); box(solid, x, y, z, p, [6, 2, 6, 10, 7, 10], T_BRICK, l, 0); box(solid, x, y, z, p, [4, 7, 4, 12, 11, 12], T_LAN, l, 215); const X = x * 16, Y = y * 16, Z = z * 16, a = [8 + X, Y + 16, 8 + Z], q = [[1, 1], [15, 1], [15, 15], [1, 15]].map(v => [X + v[0], Y + 11, Z + v[1]]); [[1, 0, 5], [2, 1, 0], [3, 2, 4], [0, 3, 1]].forEach(([i, j, f]) => pan(solid, [q[i], q[j], a, a], f, T_BRICK, l, 1, [[0, 16], [16, 16], [8, 6], [8, 6]])); pan(solid, q, 3, T_BRICK, l, 0, UV, 170); break; }
      case 'portal': { const vp = (a, c) => blocks[nb(a, 0, c)].shape === 'portal', ax = vp(1, 0) || vp(-1, 0) || !vp(0, 1) && !vp(0, -1) && nb(1, 0, 0) === B.foldstone; wat.room(); for (const back of [0, 1]) for (let q = 0; q < 4; q++) { const k = back ? 3 - q : q, R = k === 1 || k === 2, Up = k > 1; wat.v(x * 16 + (ax ? (R ? 16 : 0) : 8), y * 16 + (Up ? 16 : 0), z * 16 + (ax ? 8 : (R ? 16 : 0)), t[0], R ? 16 : 0, Up ? 0 : 16, ax ? 4 : 0, 0, 255, 255, 255, 255, 255, 255, 255, 50); } break; }
      case 'candle': { const X = x * 16 + 8, Z = z * 16 + 8, Y = y * 16; tube(cut, X, Z, Y, Y + 8, 2.2, 1.9, 6, 0, T_W, [250, 238, 212], l, 0, 60); fuseau(cut, X, Y + 9.4, Z, 1.1, 3, 1.4, 4, 0, T_W, [255, 190, 80], l, 1, 250); break; }
      case 'banner': { box(solid, x, y, z, p, [5, 0, 5, 11, 2, 11], t[0], l, 0); box(solid, x, y, z, p, [7, 2, 7, 9, 46, 9], t[0], l, 0); box(solid, x, y, z, p, [1, 42, 6, 15, 44, 8], t[0], l, 0); box(solid, x, y, z, p, [6, 46, 6, 10, 49, 10], T_GOLD, l, 60);
        cut.room(); for (const back of [0, 1]) for (let q = 0; q < 4; q++) { const k = back ? 3 - q : q, R = k === 1 || k === 2, Up = k > 1; cut.v(x * 16 + (R ? 14 : 2), y * 16 + (Up ? 43 : 11), z * 16 + (back ? 6 : 10), t[1], R !== !!back ? 16 : 0, Up ? 0 : 16, 2, Up ? 0 : 1, l[0], l[1], 255, 40, 255, 255, 255, 255); } break; }
      case 'model': break;
    }
  }
  // lampion en accordéon : trois rangs de pans pliés
  function lampion(x, y, z, l, hang) {
    const R = [2.6, 5.2, 5.6, 5.2, 2.6], Y = [1, 3.4, 6, 8.6, 11], n = 8; for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = a + 6.2832 / n; pan(solid, [[x + Math.cos(b) * R[k], y + Y[k], z + Math.sin(b) * R[k]], [x + Math.cos(a) * R[k], y + Y[k], z + Math.sin(a) * R[k]], [x + Math.cos(a) * R[k + 1], y + Y[k + 1], z + Math.sin(a) * R[k + 1]], [x + Math.cos(b) * R[k + 1], y + Y[k + 1], z + Math.sin(b) * R[k + 1]]], 2, T_W, l, 5, UV, 255, 215); for (let j = solid.n - 4; j < solid.n; j++) { solid.col[j * 4] = i & 1 ? 255 : 250; solid.col[j * 4 + 1] = i & 1 ? 214 : 200; solid.col[j * 4 + 2] = i & 1 ? 150 : 132; } }
    tube(cut, x, z, y + 10.8, y + 12, 2.9, 2.9, 8, 0, T_W, [74, 54, 52], l, 0); tube(cut, x, z, y, y + 1.2, 2.9, 2.9, 8, 0, T_W, [74, 54, 52], l, 0); if (hang) tube(cut, x, z, y + 12, y + 15, .5, .5, 4, 0, T_W, [74, 54, 52], l, 0); else fuseau(cut, x, y + 12, z, 2.9, .4, .1, 6, 0, T_W, [74, 54, 52], l, 0); brin(cut, x, y + .4, z, 0, .1, -3.4, .5, T_W, [214, 76, 58], l, 40);
  }
})(typeof self !== 'undefined' ? self : globalThis);
