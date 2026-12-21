// kit.js — bibliothèque d'armurerie (skill armures-roblox) : produit des pièces Roblox (Part / WedgePart / boule / cylindre) dans le repère
// local d'un os R15 (centre de l'os = origine, Y haut, -Z avant du personnage, +X côté DROIT du personnage).
// Toutes les rotations suivent CFrame.Angles(rx, ry, rz) de Roblox (degrés ici) : R = Rx * Ry * Rz.

// ---------- os R15 (gabarit des skins SIX : position du centre par rapport au HumanoidRootPart) ----------
const OS = {
  Head: { taille: [1.159, 1.182, 1.161], pos: [0, 1.586, 0] },
  UpperTorso: { taille: [1.943, 1.698, 1.004], pos: [0, 0.2, 0] },
  LowerTorso: { taille: [1.991, 0.401, 1.004], pos: [0, -0.8, 0] },
  RightUpperArm: { taille: [1.001, 1.242, 1.002], pos: [1.5, 0.369, 0] },
  RightLowerArm: { taille: [1.001, 1.118, 1.002], pos: [1.5, -0.224, 0] },
  RightHand: { taille: [0.984, 0.316, 1.028], pos: [1.5, -0.85, 0] },
  LeftUpperArm: { taille: [1.001, 1.242, 1.002], pos: [-1.5, 0.369, 0] },
  LeftLowerArm: { taille: [1.001, 1.118, 1.002], pos: [-1.5, -0.224, 0] },
  LeftHand: { taille: [0.984, 0.316, 1.028], pos: [-1.5, -0.85, 0] },
  RightUpperLeg: { taille: [0.993, 1.363, 0.973], pos: [0.5, -1.421, 0] },
  RightLowerLeg: { taille: [0.993, 1.301, 0.973], pos: [0.5, -2.201, 0] },
  RightFoot: { taille: [1.009, 0.312, 1.001], pos: [0.5, -2.85, 0] },
  LeftUpperLeg: { taille: [0.993, 1.363, 0.973], pos: [-0.5, -1.421, 0] },
  LeftLowerLeg: { taille: [0.993, 1.301, 0.973], pos: [-0.5, -2.201, 0] },
  LeftFoot: { taille: [1.009, 0.312, 1.001], pos: [-0.5, -2.85, 0] },
};
const HRP_SOL = 3.006; // hauteur du HumanoidRootPart au-dessus du sol (bas des pieds)

// ---------- matrices 3x3 (ligne par ligne) ----------
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function mul3(a, b) {
  const r = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return r;
}
function app3(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
const rad = d => d * Math.PI / 180;
function Rx(d) { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [1, 0, 0, 0, c, -s, 0, s, c]; }
function Ry(d) { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
function Rz(d) { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
function ang(rx = 0, ry = 0, rz = 0) { return mul3(mul3(Rx(rx), Ry(ry)), Rz(rz)); }

// repère = { p:[x,y,z], r:mat3 } ; compose(a, b) = a * b
// générateur pseudo-aléatoire déterministe (mêmes armures à chaque génération)
function alea(graine = 1) { let x = graine >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
function F(p = [0, 0, 0], r = I3) { return { p, r: Array.isArray(r) && r.length === 3 ? ang(...r) : r }; }
function compose(a, b) { const q = app3(a.r, b.p); return { p: [a.p[0] + q[0], a.p[1] + q[1], a.p[2] + q[2]], r: mul3(a.r, b.r) }; }

// ---------- couleurs / matériaux Roblox ----------
const M = { Plastic: 256, Smooth: 272, Neon: 288, Wood: 512, Marble: 784, Slate: 800, Granite: 832, Corrode: 1040, Diamond: 1056, Foil: 1072, Metal: 1088, Fabric: 1312, Glass: 1568, ForceField: 1584 };

// ---------- armure : collection de pièces ----------
class Armure {
  constructor(nom) { this.nom = nom; this.pieces = []; this.fx = ''; this.pivots = {}; this.os = null; this.cadre = F(); this.def = { col: [128, 128, 128], mat: M.Smooth }; }
  // choisir l'os courant et un repère local de départ
  sur(os, cadre = F()) { this.os = os; this.cadre = cadre; return this; }
  // ajoute une pièce ; f = repère local (relatif au cadre courant), forme = block | wedge | ball | cyl
  piece(nom, forme, taille, f, style = {}) {
    const g = compose(this.cadre, f);
    // niveau (facultatif) : 1 par défaut = pièce toujours posée ; rôle : étiquette libre d'une lettre (p plaque, l liseré,
    // n lumière, o ornement...), utile seulement si l'on recolore par niveau
    const role = style.role || 'o';
    const niv = style.niv ?? this.nivForce ?? 1;
    const fx = (style.fx ?? '') + this.fx;
    this.pieces.push({
      niv, role, fx,
      os: this.os, nom, forme, taille: taille.map(x => Math.max(+x.toFixed(4), 0.05)),
      p: g.p.map(x => +x.toFixed(4)), r: g.r.map(x => +x.toFixed(6)),
      col: style.col || this.def.col, mat: style.mat ?? this.def.mat, tr: style.tr || 0, refl: style.refl || 0,
    });
    return this;
  }
  bloc(nom, taille, pos, rot = [0, 0, 0], style) { return this.piece(nom, 'block', taille, F(pos, rot), style); }
  coin(nom, taille, pos, rot = [0, 0, 0], style) { return this.piece(nom, 'wedge', taille, F(pos, rot), style); }
  boule(nom, d, pos, style) { return this.piece(nom, 'ball', [d, d, d], F(pos), style); }
  // cylindre Roblox : axe X local ; rot oriente cet axe
  cyl(nom, long, d, pos, rot = [0, 0, 0], style) { return this.piece(nom, 'cyl', [long, d, d], F(pos, rot), style); }

  // Anneau octogonal autour de l'axe Y du repère f (largeur w en X, profondeur d en Z, hauteur h, épaisseur t, chanfrein c)
  anneau(nom, f, w, d, h, t, c, style, opts = {}) {
    const sauf = opts.sauf || {}; // { avant, arriere, gauche, droite } pour ouvrir l'anneau
    const B = (n, tl, p, r) => this.piece(n, 'block', tl, compose(f, F(p, r)), style);
    if (!sauf.avant) B(nom, [w - 2 * c + 0.02, h, t], [0, 0, -(d / 2 - t / 2)]);
    if (!sauf.arriere) B(nom, [w - 2 * c + 0.02, h, t], [0, 0, d / 2 - t / 2]);
    if (!sauf.droite) B(nom, [t, h, d - 2 * c + 0.02], [w / 2 - t / 2, 0, 0]);
    if (!sauf.gauche) B(nom, [t, h, d - 2 * c + 0.02], [-(w / 2 - t / 2), 0, 0]);
    const L = c * Math.SQRT2 + t * 0.5;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      if ((sz < 0 && sauf.avant) || (sz > 0 && sauf.arriere)) continue;
      const cx = sx * (w / 2 - c / 2 - t * 0.35), cz = sz * (d / 2 - c / 2 - t * 0.35);
      B(nom + 'Chanfrein', [L, h, t], [cx, 0, cz], [0, -sx * sz * 45, 0]);
    }
    return this;
  }

  // Arc de segments autour de l'axe Z du repère f : rayon extérieur R, angles a0..a1 (0 = +X, 90 = +Y), n segments,
  // épaisseur t (radiale), longueur L (le long de Z). Chaque segment est un bloc tangent.
  arc(nom, f, R, a0, a1, n, t, L, style, opts = {}) {
    const da = (a1 - a0) / n;
    const corde = 2 * R * Math.tan(rad(Math.abs(da)) / 2) * (opts.recouvre ?? 1.06);
    for (let i = 0; i < n; i++) {
      const a = a0 + da * (i + 0.5);
      const r = R - t / 2;
      const Li = typeof L === 'function' ? L(i / (n - 1 || 1), a) : L;
      this.piece(nom, 'block', [t, corde, Li], compose(f, F([r * Math.cos(rad(a)), r * Math.sin(rad(a)), opts.dz ? opts.dz(i / (n - 1 || 1)) : 0], [0, 0, a])), style);
    }
    return this;
  }

  // Coque : surface paramétrée S(u,v) -> [x,y,z] (dans le repère f), pavée de plaques. us / vs = bords des cellules.
  // X local de chaque plaque suit u, Y suit v ; t = épaisseur ; styleFn(i, j, ni, nj) -> style (ou null pour sauter).
  coque(nom, f, S, us, vs, t, styleFn, opts = {}) {
    const rec = opts.recouvre ?? 1.06;
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const nrm = a => sc(a, 1 / (Math.hypot(...a) || 1));
    const ni = us.length - 1, nj = vs.length - 1;
    // finesse (« plus de pièces ») : une cellule courbée est redécoupée en k x k plaques plus petites, qui gardent le
    // style de la cellule. k dépend de l'angle entre les normales des coins de la cellule ; les cellules plates
    // et les coins (wedge) ne sont pas redécoupés.
    const finesse = opts.finesse ?? Armure.FINESSE;
    const normale = (u, v) => {
      const e = 1e-3, a = S(u, v), b = S(u + e * (us[ni] - us[0] || 1), v), c = S(u, v + e * (vs[nj] - vs[0] || 1));
      return nrm(crs(sub(b, a), sub(c, a)));
    };
    const kCellule = (i, j, st) => {
      if (finesse <= 1 || (st && st.forme && st.forme !== 'block') || opts.finesse === 1) return [1, 1];
      if (/~[pl]/.test(((st && st.fx) || '') + this.fx)) return [1, 1]; // un seul émetteur / une seule lumière par cellule
      const nA = normale(us[i], vs[j]), nU = normale(us[i + 1], vs[j]), nV = normale(us[i], vs[j + 1]);
      const angU = Math.acos(Math.min(1, Math.abs(dot(nA, nU)))) * 180 / Math.PI;
      const angV = Math.acos(Math.min(1, Math.abs(dot(nA, nV)))) * 180 / Math.PI;
      const lu = Math.hypot(...sub(S(us[i + 1], vs[j]), S(us[i], vs[j]))), lv = Math.hypot(...sub(S(us[i], vs[j + 1]), S(us[i], vs[j])));
      const k = (ang, l) => Math.max(1, Math.min(finesse, Math.floor(ang / 9) + 1, Math.floor(l / 0.12)));
      return [k(angU, lu), k(angV, lv)];
    };
    for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) {
      const st = typeof styleFn === 'function' ? styleFn(i, j, ni, nj) : styleFn;
      if (st === null) continue;
      const [ku, kv] = kCellule(i, j, st);
      for (let a = 0; a < ku; a++) for (let b = 0; b < kv; b++) {
      const u0 = us[i] + (us[i + 1] - us[i]) * a / ku, u1 = us[i] + (us[i + 1] - us[i]) * (a + 1) / ku;
      const v0 = vs[j] + (vs[j + 1] - vs[j]) * b / kv, v1 = vs[j] + (vs[j + 1] - vs[j]) * (b + 1) / kv;
      const p00 = S(u0, v0), p10 = S(u1, v0), p01 = S(u0, v1), p11 = S(u1, v1);
      const c = sc(add(add(p00, p10), add(p01, p11)), 0.25);
      const du = sub(add(p10, p11), add(p00, p01)), dv = sub(add(p01, p11), add(p00, p10));
      const X = nrm(du);
      let Y = sub(dv, sc(X, dot(dv, X))); Y = nrm(Y);
      const Z = crs(X, Y);
      const w = Math.hypot(...du) / 2, h = Math.hypot(...dv) / 2;
      const tt = (st && st.t) || t;
      const cc = opts.dehors ? add(c, sc(Z, opts.dehors * tt / 2)) : c;
      const r = [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]];
      this.piece((st && st.nom) || nom, (st && st.forme) || 'block', [w * rec * ((st && st.kw) || 1), h * rec * ((st && st.kh) || 1), tt], compose(f, { p: cc, r }), st || {});
      }
    }
    return this;
  }
  // Tube super-elliptique autour de l'axe Y : rayons rx(v), rz(v), exposant e (2 = ellipse, 4+ = carré arrondi),
  // angles en degrés (0 = +X, 90 = +Z/arrière, 270 = -Z/avant), v = hauteur.
  tube(nom, f, rx, rz, y0, y1, nu, nv, t, styleFn, opts = {}) {
    const e = opts.e ?? 3, a0 = opts.a0 ?? 0, a1 = opts.a1 ?? 360;
    const R = v => typeof rx === 'function' ? rx(v) : rx, Q = v => typeof rz === 'function' ? rz(v) : rz;
    const pw = (c) => Math.sign(c) * Math.pow(Math.abs(c), 2 / e);
    const S = (u, v) => [R(v) * pw(Math.cos(rad(u))), v, Q(v) * pw(Math.sin(rad(u)))];
    const us = Array.from({ length: nu + 1 }, (_, i) => a0 + (a1 - a0) * i / nu);
    const vs = Array.from({ length: nv + 1 }, (_, j) => y0 + (y1 - y0) * j / nv);
    return this.coque(nom, f, S, us, vs, t, styleFn, opts);
  }

  // Segment orienté entre deux points (repère de l'os courant) : X le long du segment, Z vers `hint` (normale)
  segment(nom, a, b, w, th, style, hint = [0, 0, -1], forme = 'block') {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1e-3;
    const X = d.map(x => x / L);
    let Z = hint.slice(); const k = Z[0] * X[0] + Z[1] * X[1] + Z[2] * X[2];
    Z = [Z[0] - k * X[0], Z[1] - k * X[1], Z[2] - k * X[2]];
    let n = Math.hypot(...Z);
    if (n < 1e-4) { Z = Math.abs(X[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const k2 = Z[0] * X[0] + Z[1] * X[1] + Z[2] * X[2]; Z = [Z[0] - k2 * X[0], Z[1] - k2 * X[1], Z[2] - k2 * X[2]]; n = Math.hypot(...Z); }
    Z = Z.map(x => x / n);
    const Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]];
    const r = [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]];
    return this.piece(nom, forme, [L + w * 0.3, w, th], { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r }, style);
  }
  // Polyligne : points successifs ; hintFn(i, p) -> normale
  polyligne(nom, pts, w, th, style, hintFn) {
    for (let i = 0; i < pts.length - 1; i++) this.segment(nom, pts[i], pts[i + 1], w, th, style, hintFn ? hintFn(i, pts[i]) : [0, 0, -1]);
    return this;
  }
  // Courbe paramétrée C(t) -> point, n segments
  courbe(nom, C, t0, t1, n, w, th, style, hintFn) {
    const pts = Array.from({ length: n + 1 }, (_, i) => C(t0 + (t1 - t0) * i / n));
    return this.polyligne(nom, pts, w, th, style, hintFn ? (i, p) => hintFn(t0 + (t1 - t0) * (i + 0.5) / n, p) : undefined);
  }
  // Chaîne : maillons alternés entre a et b (chaque maillon = deux barres + deux bouts, simplifié en anneau plat)
  chaine(nom, a, b, n, taille, style) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const p = [a[0] + d[0] * t0, a[1] + d[1] * t0, a[2] + d[2] * t0], q = [a[0] + d[0] * t1, a[1] + d[1] * t1, a[2] + d[2] * t1];
      // un maillon sur deux tourné de 90° autour de l'axe de la chaîne
      const hint = i % 2 ? [0, 0, -1] : (Math.abs(d[1]) > Math.abs(d[0]) ? [1, 0, 0] : [0, 1, 0]);
      this.segment(nom, p, q, taille, taille * 0.35, style, hint);
    }
    return this;
  }
  // rivets le long d'un arc (boules posées sur la surface)
  rivetsArc(f, R, a0, a1, n, d, z, style) {
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * (n === 1 ? 0.5 : i / (n - 1));
      this.piece('Rivet', 'ball', [d, d, d], compose(f, F([R * Math.cos(rad(a)), R * Math.sin(rad(a)), z])), style);
    }
    return this;
  }
  // rangée de rivets entre deux points
  rivets(a, b, n, d, style) {
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      this.boule('Rivet', d, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], style);
    }
    return this;
  }

  // symétrie : recopie les pièces ajoutées depuis l'index `debut` (miroir X). Os droits -> os gauches ;
  // os centraux (torse, tête) -> même os, côté opposé. Les pièces des os gauches sont ignorées.
  miroir(debut = 0, cotesSeulement = false) {
    const S = [-1, 0, 0, 0, 1, 0, 0, 0, 1];
    const nouv = [];
    for (const p of this.pieces.slice(debut)) {
      let os = p.os;
      if (os.startsWith('Right')) os = 'Left' + os.slice(5);
      else if (os.startsWith('Left')) continue;
      else if (cotesSeulement) continue;
      nouv.push({ ...p, os, p: [-p.p[0], p.p[1], p.p[2]], r: mul3(mul3(S, p.r), S).map(x => +x.toFixed(6)) });
    }
    this.pieces.push(...nouv);
    // les pivots des os droits sont recopiés en miroir sur les os gauches (mouvements symétriques)
    for (const [os, gs] of Object.entries(this.pivots)) {
      if (!os.startsWith('Right')) continue;
      const g2 = 'Left' + os.slice(5);
      this.pivots[g2] = this.pivots[g2] || {};
      for (const [g, P] of Object.entries(gs)) {
        if (!this.pivots[g2][g]) this.pivots[g2][g] = { p: [-P.p[0], P.p[1], P.p[2]], r: mul3(mul3(S, P.r), S) };
      }
    }
    return this;
  }
  get n() { return this.pieces.length; }
  // Effets (niveau 6) : ajoutés au nom de chaque pièce posée tant qu'ils sont actifs.
  //   ~r<groupe>:<vitesse>  rotation autour de l'axe Z du pivot du groupe (rad/s)
  //   ~f<amplitude>         flottement vertical
  //   ~p<préréglage>        particules (préréglages dans le module Luau)
  //   ~l<préréglage>        lumière ponctuelle
  effets(fx = '') { this.fx = fx; return this; }
  // pivot d'un groupe animé, sur l'os courant (repère f relatif au cadre courant ; l'axe Z est l'axe de rotation)
  pivot(g, f) { const c = compose(this.cadre, f); (this.pivots[this.os] = this.pivots[this.os] || {})[g] = { p: c.p, r: c.r }; return this; }
  // articulation (niveau 100) : pivot g, parent par ('-' = l'os), balancement amp (rad) à la fréquence f (rad/s), phase ph.
  // Renvoie le jeton d'effet à poser sur les pièces du segment : ~j<g>:<par>:<amp>:<f>:<ph>
  articulation(g, par, f, amp, freq, ph = 0) {
    this.pivot(g, f);
    (this.joints = this.joints || {})[this.os] = this.joints[this.os] || {};
    this.joints[this.os][g] = { par, a: amp, f: freq, ph };
    return `~j${g}:${par}:${+amp.toFixed(3)}:${+freq.toFixed(3)}:${+ph.toFixed(3)}`;
  }
}

// ---------- scène de rendu ----------
function versScene(armures, opts = {}) {
  const parts = [];
  const ecart = opts.ecart ?? 4.2;
  armures.forEach((a, k) => {
    const ox = (k - (armures.length - 1) / 2) * ecart;
    for (const p of a.pieces) {
      const o = OS[p.os].pos;
      parts.push({ shape: p.forme, size: p.taille, cf: [[p.p[0] + o[0] + ox, p.p[1] + o[1] + HRP_SOL, p.p[2] + o[2]], p.r], col: p.col, mat: p.mat, tr: p.tr, refl: p.refl });
    }
    for (const sp of a.skin || []) {
      parts.push({ ...sp, cf: [[sp.cf[0][0] + ox, sp.cf[0][1], sp.cf[0][2]], sp.cf[1]] });
    }
  });
  return parts;
}

// mannequin R15 gris (aperçus) : un bloc par os, la tête en boule, au format scène
function mannequin(couleur = [150, 150, 158]) {
  const out = [];
  for (const [nom, o] of Object.entries(OS)) {
    out.push({ shape: nom === 'Head' ? 'ball' : 'block', size: nom === 'Head' ? [1.2, 1.2, 1.2] : o.taille, cf: [[o.pos[0], o.pos[1] + HRP_SOL, o.pos[2]], I3], col: nom === 'Head' ? [230, 214, 190] : couleur, mat: 272, tr: 0 });
  }
  return out;
}

Armure.FINESSE = +(process.env.ARM_FINESSE ?? 3); // surfaces courbes redécoupées jusqu'à 3 x 3 selon la courbure (1 = désactivé)
module.exports = { alea, mannequin, OS, HRP_SOL, F, compose, ang, mul3, app3, M, Armure, versScene, I3 };
