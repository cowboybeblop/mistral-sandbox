// Terres Pliées — constructions générées : villes, sanctuaires, ruines, arches.
(function (g) {
  'use strict';
  const TP = g.TP, B = TP.B, H = TP.H, SEA = TP.SEA;
  const DIR = TP.DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];   // 0:+x 1:+z 2:-x 3:-z
  const ckey = TP.ckey = (cx, cz) => (cx + 32768) * 65536 + (cz + 32768);

  // Enregistreur : chaque construction est bâtie une fois, rangée par tronçon.
  class Stamp {
    constructor() { this.map = new Map(); this.spots = []; this.stalls = []; this.marks = {}; }
    set(x, y, z, id) {
      if (y < 1 || y >= H - 1) return;
      x |= 0; z |= 0; y |= 0;
      const k = ckey(x >> 4, z >> 4);
      let a = this.map.get(k); if (!a) this.map.set(k, a = []);
      a.push((y << 8) | ((z & 15) << 4) | (x & 15), id);
    }
    fill(x0, y0, z0, x1, y1, z1, id) {
      for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, y, z, id);
    }
    walls(x0, y0, z0, x1, y1, z1, id) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) { this.set(x, y, z0, id); this.set(x, y, z1, id); }
        for (let z = z0; z <= z1; z++) { this.set(x0, y, z, id); this.set(x1, y, z, id); }
      }
    }
    disc(cx, y, cz, r, id, y1 = y) {
      const R = Math.ceil(r);
      for (let z = -R; z <= R; z++) for (let x = -R; x <= R; x++) if (x * x + z * z <= r * r) for (let yy = y; yy <= y1; yy++) this.set(cx + x, yy, cz + z, id);
    }
  }
  TP.Stamp = Stamp;

  const PAL = {
    origa: { post: B.log_oak, wall: B.whitewall, wall2: B.planks_oak, floor: B.planks_oak, stair: B.stair_tile_red, roof: B.tile_red, slab: B.slab_tile_red, win: B.shoji, trim: B.planks_maple, found: B.stonebricks },
    velin: { post: B.log_pine, wall: B.planks_pine, wall2: B.whitewall, floor: B.planks_oak, stair: B.stair_tile_blue, roof: B.tile_blue, slab: B.slab_tile_blue, win: B.glass, trim: B.whitewall, found: B.log_pine },
    kiri: { post: B.gold_trim, wall: B.whitewall, wall2: B.paper_white, floor: B.planks_cherry, stair: B.stair_tile_red, roof: B.tile_red, slab: B.slab_tile_red, win: B.shoji, trim: B.gold_trim, found: B.stonebricks },
    rev: { post: B.env_log, wall: B.env_bricks, wall2: B.paper_black, floor: B.env_bricks, stair: B.stair_stone, roof: B.env_bricks, slab: B.slab_stone, win: B.env_crystal, trim: B.env_crystal, found: B.env_stone },
  };

  // Toit retroussé à la manière d'une pagode
  function roof(st, x0, z0, x1, z1, y, p, over = 1, maxSteps = 99) {
    let X0 = x0 - over, X1 = x1 + over, Z0 = z0 - over, Z1 = z1 + over, i = 0;
    for (const [x, z] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) st.set(x, y + 1, z, p.slab);
    for (; i < maxSteps && X0 <= X1 && Z0 <= Z1; i++, X0++, X1--, Z0++, Z1--) {
      const yy = y + i;
      if (X1 - X0 < 2 || Z1 - Z0 < 2) { st.fill(X0, yy, Z0, X1, yy, Z1, i ? p.slab : p.roof); i++; break; }
      for (let x = X0; x <= X1; x++) { st.set(x, yy, Z0, p.stair + 1); st.set(x, yy, Z1, p.stair + 3); }
      for (let z = Z0 + 1; z < Z1; z++) { st.set(X0, yy, z, p.stair); st.set(X1, yy, z, p.stair + 2); }
      for (const [x, z] of [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]]) st.set(x, yy, z, p.roof);
    }
    return y + i;
  }

  function legs(st, gen, x0, z0, x1, z1, y, id, every) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const edge = every ? ((x - x0) % every === 0 || x === x1) && ((z - z0) % every === 0 || z === z1) : true;
      if (!edge) continue;
      const h = gen.heightAt(x, z);
      for (let yy = Math.min(y, h + 1); yy <= y; yy++) st.set(x, yy, z, id);
    }
  }

  // Maison : o = {x,z (centre), y (sol), w,d (demi-tailles), face, floors, p, rnd, kind}
  function house(st, gen, o) {
    const { x, z, y, w, d, face, floors, p, rnd } = o;
    const x0 = x - w, x1 = x + w, z0 = z - d, z1 = z + d;
    if (o.stilts) { legs(st, gen, x0, z0, x1, z1, y - 1, p.post, 3); st.fill(x0 - 1, y - 1, z0 - 1, x1 + 1, y - 1, z1 + 1, p.floor); } else legs(st, gen, x0, z0, x1, z1, y - 1, p.found);
    st.fill(x0, y, z0, x1, y + floors * 4 + 3, z1, 0);
    st.fill(x0, y - 1, z0, x1, y - 1, z1, p.floor);
    let yy = y;
    for (let f = 0; f < floors; f++) {
      const inset = f && o.taper ? f : 0, a0 = x0 + inset, a1 = x1 - inset, b0 = z0 + inset, b1 = z1 - inset;
      if (a1 - a0 < 3 || b1 - b0 < 3) break;
      st.walls(a0, yy, b0, a1, yy + 3, b1, (f + (o.alt ? 1 : 0)) % 2 ? p.wall2 : p.wall);
      st.walls(a0, yy + 3, b0, a1, yy + 3, b1, p.trim);
      for (const [cx, cz] of [[a0, b0], [a1, b0], [a0, b1], [a1, b1]]) st.fill(cx, yy, cz, cx, yy + 3, cz, p.post);
      // fenêtres
      for (let xx = a0 + 2; xx <= a1 - 2; xx++) if ((xx - a0) % 3 !== 1) { st.fill(xx, yy + 1, b0, xx, yy + 2, b0, p.win); st.fill(xx, yy + 1, b1, xx, yy + 2, b1, p.win); }
      for (let zz = b0 + 2; zz <= b1 - 2; zz++) if ((zz - b0) % 3 !== 1) { st.fill(a0, yy + 1, zz, a0, yy + 2, zz, p.win); st.fill(a1, yy + 1, zz, a1, yy + 2, zz, p.win); }
      if (f) {   // plancher et échelle
        st.fill(a0 + 1, yy - 1, b0 + 1, a1 - 1, yy - 1, b1 - 1, p.floor);
        for (let k = yy - 4; k < yy; k++) st.set(a1 - 1, k, b1 - 1, B.ladder);
      }
      const last = f === floors - 1;
      if (o.taper && !last) { roof(st, a0, b0, a1, b1, yy + 4, p, 1, 2); yy += 5; st.fill(a0 + 1, yy - 1, b0 + 1, a1 - 1, yy - 1, b1 - 1, p.floor); } else yy += 4;
      st.set((a0 + a1) >> 1, yy - 2, (b0 + b1) >> 1, B.lantern);
      if (last) {
        const top = roof(st, a0, b0, a1, b1, yy, p, 1);
        st.fill(a0, yy - 1, b0, a1, yy - 1, b1, p.floor); st.set((a0 + a1) >> 1, yy - 2, (b0 + b1) >> 1, B.lantern);
        if (o.spire) { const mx = (a0 + a1) >> 1, mz = (b0 + b1) >> 1; for (let k = 0; k < o.spire; k++) st.set(mx, top + k, mz, k % 2 ? B.gold_trim : B.gold_block); st.set(mx, top + o.spire, mz, B.lantern); }
      }
    }
    // porte
    const [fx, fz] = DIR[face];
    const dx = fx ? (fx > 0 ? x1 : x0) : x, dz = fz ? (fz > 0 ? z1 : z0) : z;
    if (o.open) st.fill(dx - Math.abs(fz), y, dz - Math.abs(fx), dx + Math.abs(fz), y + 2, dz + Math.abs(fx), 0);
    else { st.set(dx, y, dz, B.door + (face + 2) % 4); st.set(dx, y + 1, dz, B.door + 8 + (face + 2) % 4); }
    st.set(dx + fx, y - 1, dz + fz, p.floor); st.set(dx + fx, y, dz + fz, 0); st.set(dx + fx, y + 1, dz + fz, 0);
    st.set(dx + fx + fz * 1, y + 2, dz + fz + fx * 1, B.lamp_red); st.set(dx + fx - fz * 1, y + 2, dz + fz - fx * 1, B.lamp_red);
    st.spots.push({ x: dx + fx * 2 + .5, y, z: dz + fz * 2 + .5 });
    // mobilier
    const ix = x - fx * (w - 1), iz = z - fz * (d - 1);
    st.set(ix + fz * (w - 1), y, iz + fx * (d - 1), B.bed); st.set(ix - fz * (w - 1), y, iz - fx * (d - 1), rnd() < .6 ? B.chest : B.crate);
    st.set(ix, y, iz, rnd() < .4 ? B.table : rnd() < .5 ? B.furnace : B.paper_orange);
    return yy;
  }

  function stall(st, x, z, y, color, face) {
    const [fx, fz] = DIR[face];
    for (const [a, b] of [[-2, -1], [2, -1], [-2, 1], [2, 1]]) { const px = x + (fx ? b : a), pz = z + (fx ? a : b); st.fill(px, y, pz, px, y + 2, pz, B.fence); }
    for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) st.set(x + (fx ? b : a), y + 3, z + (fx ? a : b), a % 2 ? B.paper_white : color);
    for (let a = -1; a <= 1; a++) st.set(x + fx + (fx ? 0 : a), y, z + fz + (fx ? a : 0), a ? B.crate : B.slab_oak);
    st.set(x, y + 2, z, B.lantern);
    st.stalls.push({ x: x + .5, y, z: z + .5 });
  }

  function altar(st, x, y, z, base = B.ancient) {
    st.fill(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, base); st.set(x, y, z, B.altar); st.marks.altar = { x, y, z };
  }

  // Arche de passage : cadre 5x6, voile 3x4. alongX : l'arche s'étend selon x
  function arch(st, x, y, z, alongX, lit) {
    const P = (a, b, id) => st.set(x + (alongX ? a : 0), y + b, z + (alongX ? 0 : a), id);
    for (let a = -3; a <= 3; a++) for (let c = -2; c <= 2; c++) st.set(x + (alongX ? a : c), y - 1, z + (alongX ? c : a), Math.abs(a) === 3 || Math.abs(c) === 2 ? B.stonebricks : B.foldstone);
    for (let a = -3; a <= 3; a++) for (let c = -2; c <= 2; c++) for (let b = 0; b < 7; b++) st.set(x + (alongX ? a : c), y + b, z + (alongX ? c : a), 0);
    for (let b = 0; b < 6; b++) { P(-2, b, B.foldstone); P(2, b, B.foldstone); }
    for (let a = -3; a <= 3; a++) P(a, 5, Math.abs(a) === 3 ? B.gold_trim : B.foldstone);
    P(-4, 6, B.gold_trim); P(4, 6, B.gold_trim); for (let a = -3; a <= 3; a++) P(a, 6, B.gold_trim); P(0, 7, B.gold_block);
    const cells = [];
    for (let a = -1; a <= 1; a++) for (let b = 0; b < 5; b++) { cells.push([x + (alongX ? a : 0), y + b, z + (alongX ? 0 : a)]); if (lit) P(a, b, B.portal); }
    st.marks.arch = { x, y, z, alongX, cells };
  }

  function city(st, gen, s, style) {
    const p = PAL[style], rnd = TP.rng(s.seed), y = s.y + 1, cx = s.x, cz = s.z, R = s.r;
    const water = (x, z) => gen.heightAt(x, z) < SEA;
    const road = style === 'kiri' ? B.stonebricks : B.path;
    // rues
    const paint = (x, z, id) => { if (water(x, z)) { st.set(x, y - 1, z, B.planks_oak); if ((x + z) % 5 === 0) legs(st, gen, x, z, x, z, y - 2, B.log_pine); } else st.set(x, y - 1, z, id); for (let k = 0; k < 5; k++) st.set(x, y + k, z, 0); };
    const L = R - 3;
    for (let a = -L; a <= L; a++) for (let b = -2; b <= 2; b++) { paint(cx + a, cz + b, road); paint(cx + b, cz + a, road); }
    for (let a = -23; a <= 23; a++) for (let b = 20; b <= 22; b++) for (const q of [-1, 1]) { paint(cx + a, cz + q * b, road); paint(cx + q * b, cz + a, road); }
    // place centrale
    for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (a * a + b * b < 92) paint(cx + a, cz + b, (a * a + b * b) > 74 ? B.stonebricks : (Math.abs(a) + Math.abs(b)) % 6 === 0 ? B.bricks : style === 'kiri' ? B.paper_white : B.stonebricks);
    // remparts
    if (style !== 'velin') {
      const wallId = style === 'kiri' ? B.whitewall : B.stonebricks, W = R - 2;
      for (let a = -W; a <= W; a++) for (const q of [-1, 1]) for (const [x, z] of [[cx + a, cz + q * W], [cx + q * W, cz + a]]) {
        const gate = Math.abs(a) <= 2;
        const top = y + 4;
        if (!gate) { const h = gen.heightAt(x, z); for (let yy = Math.min(h, y - 1); yy <= top; yy++) st.set(x, yy, z, yy === top ? p.trim : wallId); if (a % 2 === 0) st.set(x, top + 1, z, p.slab); } else st.set(x, y + 5, z, p.roof);
      }
      for (const q of [-1, 1]) for (const side of [-1, 1]) for (const ax of [0, 1]) {
        const x = ax ? cx + q * W : cx + side * 4, z = ax ? cz + side * 4 : cz + q * W;
        st.fill(x - 1, y - 1, z - 1, x + 1, y + 6, z + 1, wallId); st.fill(x, y, z, x, y + 5, z, 0); roof(st, x - 1, z - 1, x + 1, z + 1, y + 7, p, 1); st.set(x + (ax ? q * 2 : 0), y + 3, z + (ax ? 0 : q * 2), B.lamp_red);
      }
      for (const qx of [-1, 1]) for (const qz of [-1, 1]) { const x = cx + qx * W, z = cz + qz * W; st.fill(x - 2, y - 3, z - 2, x + 2, y + 7, z + 2, wallId); st.fill(x - 1, y, z - 1, x + 1, y + 6, z + 1, 0); roof(st, x - 2, z - 2, x + 2, z + 2, y + 8, p, 1); }
    }
    // bâtiments
    const plots = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) { plots.push([i * 14, j * 14, 0]); plots.push([i * 31, j * 13, 1], [i * 13, j * 31, 1]); if (R > 46 || style === 'origa') plots.push([i * 30, j * 30, 2]); }
    plots.forEach(([px, pz, ring], n) => {
      const x = cx + px, z = cz + pz;
      const face = ring === 1 ? (Math.abs(px) > Math.abs(pz) ? (pz > 0 ? 3 : 1) : (px > 0 ? 2 : 0)) : (px > 0 ? 2 : 0);
      const wet = water(x, z) || water(x + 5, z) || water(x, z + 5) || water(x - 5, z) || water(x, z - 5);
      const big = ring === 2, k = rnd();
      if (style === 'velin' && wet && gen.heightAt(x, z) < SEA - 12 && ring === 2) return;
      if (style === 'origa' && n % 5 === 3) return garden(st, gen, x, z, y, rnd);
      house(st, gen, { x, z, y, w: big ? 5 : 3 + (rnd() * 2 | 0), d: big ? 5 : 3 + (rnd() * 2 | 0), face, floors: style === 'kiri' ? (big ? 4 : 2 + (k * 2 | 0)) : big ? 2 : 1 + (k * 2 | 0), p, rnd, alt: rnd() < .5, taper: big || style === 'kiri', stilts: wet, spire: style === 'kiri' ? (big ? 4 : 1) : 0 });
    });
    // marché
    const cols = [B.paper_red, B.paper_blue, B.paper_yellow, B.paper_green];
    stall(st, cx - 6, cz - 5, y, cols[0], 1); stall(st, cx + 6, cz - 5, y, cols[1], 1); stall(st, cx + 6, cz + 5, y, cols[2], 3);
    // relais des grues
    const rx = cx - 6, rz = cz + 6;
    st.fill(rx - 1, y - 1, rz - 1, rx + 1, y - 1, rz + 1, p.trim); st.set(rx, y, rz, B.relay); st.marks.relay = { x: rx, y, z: rz };
    // arbre ou autel au centre
    altar(st, cx, y, cz, style === 'kiri' ? B.gold_block : B.stonebricks);
    for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) st.set(cx + a, y, cz + b, B.stone_lantern);
    for (let a = -L + 6; a < L; a += 9) for (const q of [-3, 3]) { if (Math.abs(a) < 11) continue; st.set(cx + a, y, cz + q, B.stone_lantern); st.set(cx + q, y, cz + a, B.stone_lantern); }
    if (style === 'velin') harbour(st, gen, s, y, p);
    if (style === 'kiri') {
      // grande pagode au nord, arche du Brouillon au sud
      house(st, gen, { x: cx, z: cz - 38, y, w: 8, d: 7, face: 1, floors: 5, p, rnd, taper: true, spire: 7, open: true });
      st.fill(cx - 8, y - 1, cz + 28, cx + 8, y - 1, cz + 40, B.paper_white); st.fill(cx - 8, y, cz + 28, cx + 8, y + 10, cz + 40, 0);
      arch(st, cx, y, cz + 35, true, false);
    }
    if (style === 'origa') { // moulin
      const mx = cx + 30, mz = cz - 30; const t = y + 9;
      for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (let k = 1; k < 7; k++) { st.set(mx + a * k, t + b * k, mz + 7, B.fence); st.set(mx + a * k + (b ? 1 : 0), t + b * k + (a ? 1 : 0), mz + 7, B.paper_white); }
      st.set(mx, t, mz + 7, B.log_oak); st.set(mx, t, mz + 6, B.log_oak);
    }
  }
  function garden(st, gen, x, z, y, rnd) {
    st.fill(x - 5, y - 1, z - 5, x + 5, y - 1, z + 5, B.grass); st.fill(x - 5, y, z - 5, x + 5, y + 5, z + 5, 0);
    for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) {
      if (Math.abs(a) === 5 || Math.abs(b) === 5) { if (a && b) st.set(x + a, y, z + b, B.fence); } else if (b === 0) st.set(x + a, y - 1, z + b, B.water); else { st.set(x + a, y - 1, z + b, B.farmland); st.set(x + a, y, z + b, B.wheat0 + (rnd() * 3 | 0)); }
    }
    st.set(x, y, z - 5, B.lantern);
  }
  function harbour(st, gen, s, y, p) {
    const [dx, dz] = s.dir, cx = s.x, cz = s.z;
    const P = (a, b, yy, id) => st.set(cx + dx * a - dz * b, yy, cz + dz * a + dx * b, id);
    for (const off of [-18, 0, 18]) for (let a = 20; a < (off ? 58 : 74); a++) for (let b = -1; b <= 1; b++) {
      P(a, off + b, y - 1, B.planks_oak); for (let k = 0; k < 4; k++) P(a, off + b, y + k, 0);
      if (a % 6 === 0 && b) { P(a, off + b, y, B.fence); if (a % 12 === 0) P(a, off + b, y + 1, B.lantern); for (let yy = y - 2; yy > SEA - 14; yy--) P(a, off + b, yy, B.log_pine); }
    }
    // phare
    const lx = cx + dx * 74, lz = cz + dz * 74, base = Math.min(gen.heightAt(lx, lz), SEA - 2);
    for (let yy = base; yy < y + 26; yy++) {
      const r = yy < y ? 6.4 : 4.6 - (yy - y) * .06;
      const id = yy < y ? B.stonebricks : ((yy - y) >> 2) % 2 ? B.paper_red : B.whitewall;
      for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const q = Math.hypot(a, b); if (q <= r) st.set(lx + a, yy, lz + b, yy < y || q > r - 1.3 ? id : 0); }
    }
    for (let yy = y; yy < y + 27; yy++) { st.set(lx, yy, lz, B.log_pine); st.set(lx + 1, yy, lz, B.ladder + 2); }
    st.disc(lx, y + 26, lz, 5.2, B.planks_oak); st.set(lx + 1, y + 26, lz, B.ladder + 2);
    for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const q = Math.hypot(a, b); if (q > 4.3 && q <= 5.3) st.set(lx + a, y + 27, lz + b, B.fence); }
    for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) st.fill(lx + a, y + 27, lz + b, lx + a, y + 30, lz + b, B.log_pine);
    st.fill(lx - 1, y + 28, lz - 1, lx + 1, y + 29, lz + 1, B.lamp_red); st.fill(lx, y + 28, lz, lx, y + 29, lz, B.lamp_red);
    st.set(lx + 1, y + 28, lz, 0); st.set(lx + 1, y + 27, lz, 0); st.set(lx + 1, y + 29, lz, 0);
    roof(st, lx - 3, lz - 3, lx + 3, lz + 3, y + 31, p, 1);
    // entrée côté ponton
    for (let k = 0; k < 3; k++) for (let b = -1; b <= 1; b++) for (let a = 68; a < 73; a++) if (a >= 69) P(a, b, y + k, 0);
    st.marks.tower = { x: lx, y: y + 27, z: lz };
  }

  /* ---------- lieux particuliers ---------- */
  const S = TP.buildSite = {};
  S.start_shrine = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1;
    for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) { const q = Math.hypot(a, b); if (q <= 6.3) { legs(st, gen, x + a, z + b, x + a, z + b, y - 1, q > 5.2 ? B.ancient : B.stonebricks); for (let k = 0; k < 8; k++) st.set(x + a, y + k, z + b, 0); if (q > 5.4 && (a + b) % 3 === 0) st.set(x + a, y, z + b, B.slab_stone); } }
    for (const [a, b, h] of [[-4, -4, 5], [4, -4, 5], [-4, 4, 3], [4, 4, 5]]) { st.fill(x + a, y, z + b, x + a, y + h - 1, z + b, B.ancient); st.set(x + a, y + h, z + b, h > 3 ? B.ancient_rune : B.slab_stone); }
    st.fill(x - 4, y + 5, z - 4, x + 4, y + 5, z - 4, B.ancient); st.fill(x + 4, y + 5, z - 4, x + 4, y + 5, z + 4, B.ancient);
    altar(st, x, y, z, B.ancient);
    const [fx, fz] = s.dir; st.set(x - fz * 2, y, z - fx * 2, B.chest); st.marks.chest = { x: x - fz * 2, y, z: z - fx * 2 };
    st.set(x + fz * 2, y, z + fx * 2, B.stone_lantern); st.set(x - fx * 5, y, z - fz * 5, B.stone_lantern);
  };
  S.watch_tower = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1, h = 30;
    legs(st, gen, x - 4, z - 4, x + 4, z + 4, y - 1, B.stonebricks);
    for (let k = 0; k < h; k++) { const r = 4 - (k > 18 ? 1 : 0); st.fill(x - 4, y + k, z - 4, x + 4, y + k, z + 4, 0); st.walls(x - r, y + k, z - r, x + r, y + k, z + r, (k * 7 + 3) % 11 < 3 ? B.ancient : k % 6 === 5 ? B.redband : B.stonebricks); if (k % 6 === 3) for (const [a, b] of DIR) st.set(x + a * r, y + k, z + b * r, B.glass); }
    for (let k = 0; k < h; k++) st.set(x + 2, y + k, z, B.ladder); st.fill(x + 3, y, z, x + 3, y + h - 1, z, B.stonebricks);
    for (let k = 6; k < h; k += 6) { st.fill(x - 2, y + k - 1, z - 2, x + 2, y + k - 1, z + 2, B.planks_maple); st.set(x + 2, y + k - 1, z, B.ladder); st.set(x - 2, y + k, z - 2, B.lantern); }
    st.fill(x - 4, y, z, x - 4, y + 2, z, 0);
    st.fill(x - 5, y + h, z - 5, x + 5, y + h, z + 5, B.planks_maple); st.set(x + 2, y + h, z, B.ladder);
    st.walls(x - 5, y + h + 1, z - 5, x + 5, y + h + 1, z + 5, B.fence);
    for (const [a, b] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) st.fill(x + a, y + h + 1, z + b, x + a, y + h + 4, z + b, B.log_maple);
    roof(st, x - 4, z - 4, x + 4, z + 4, y + h + 5, PAL.origa, 1);
    st.set(x, y + h + 1, z, B.altar); st.marks.altar = { x, y: y + h + 1, z }; st.set(x - 3, y + h + 1, z - 3, B.chest); st.set(x, y + h + 4, z, B.lantern); st.set(x, y + h + 5, z, B.planks_maple);
  };
  S.drowned = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1;
    for (let a = -11; a <= 11; a++) for (let b = -11; b <= 11; b++) { legs(st, gen, x + a, z + b, x + a, z + b, y - 1, B.ancient); }
    for (let i = 0; i < 4; i++) st.walls(x - 11 + i, y + i - 1, z - 11 + i, x + 11 - i, y + i - 1, z + 11 - i, (i % 2) ? B.ancient : B.stonebricks);
    for (const a of [-8, -3, 3, 8]) for (const b of [-8, 8]) for (const [px, pz] of [[x + a, z + b], [x + b, z + a]]) { st.fill(px, y, pz, px, y + 6, pz, B.ancient); st.set(px, y + 4, pz, B.ancient_rune); }
    for (let i = 0; i < 5; i++) st.walls(x - 9 + i, y + 7 + i, z - 9 + i, x + 9 - i, y + 7 + i, z + 9 - i, i % 2 ? B.gold_trim : B.ancient);
    altar(st, x, y, z, B.gold_block); for (const [a, b] of [[-5, 0], [5, 0], [0, 5]]) st.set(x + a, y, z + b, B.chest);
    for (const [a, b] of [[-4, -4], [4, 4], [-4, 4], [4, -4]]) st.set(x + a, y, z + b, B.env_crystal);
  };
  S.arch_reverse = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1;
    for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (Math.hypot(a, b) <= 8.5) { legs(st, gen, x + a, z + b, x + a, z + b, y - 1, B.stonebricks); for (let k = 0; k < 10; k++) st.set(x + a, y + k, z + b, 0); }
    arch(st, x, y, z, true, false); altar(st, x + 5, y, z + 4, B.foldstone);
    for (const [a, b] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) st.set(x + a, y, z + b, B.stone_lantern);
  };
  S.midnight_grove = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1;
    st.disc(x, y - 1, z, 14, B.moss); st.disc(x, y, z, 15, 0, y + 12);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, px = Math.round(x + Math.cos(a) * 14), pz = Math.round(z + Math.sin(a) * 14), h = 3 + (i * 5) % 4; st.fill(px, y - 2, pz, px, y + h, pz, i % 3 ? B.ancient : B.ancient_rune); }
    altar(st, x, y, z, B.ancient_rune);
  };
  S.koi_pond = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1;
    st.disc(x, y - 1, z, 13, B.grass); st.disc(x, y, z, 14, 0, y + 10); st.disc(x, y - 6, z, 10.5, B.clay); st.disc(x, y - 5, z, 10, B.water, y - 1);
    for (let a = -11; a <= 11; a++) { const yy = y + (Math.abs(a) < 5 ? 1 : Math.abs(a) < 8 ? 0 : -1); for (const b of [-1, 0, 1]) st.set(x + a, yy, z + b, B.planks_cherry); if (a % 2) { st.set(x + a, yy + 1, z - 1, B.fence); st.set(x + a, yy + 1, z + 1, B.fence); } }
    st.set(x, y + 2, z, B.altar); st.marks.altar = { x, y: y + 2, z };
    for (const [a, b] of [[-9, -8], [9, -8], [-9, 8], [9, 8]]) { st.set(x + a, y - 1, z + b, B.stonebricks); st.set(x + a, y, z + b, B.stone_lantern); }
  };
  S.giant_mine = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1, f = 18;
    for (let yy = f; yy <= y + 3; yy++) for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const q = Math.hypot(a, b); if (q <= 4.2) st.set(x + a, yy, z + b, 0); if (q > 3.2 && q <= 4.6 && yy < y && yy % 6 === 0) st.set(x + a, yy, z + b, B.planks_oak); }
    st.fill(x + 4, f, z, x + 4, y - 1, z, B.log_oak); st.fill(x + 3, f, z, x + 3, y, z, B.ladder);
    st.disc(x, f - 1, z, 15, B.stonebricks); st.disc(x, f, z, 14, 0, f + 9);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, px = Math.round(x + Math.cos(a) * 11), pz = Math.round(z + Math.sin(a) * 11); st.fill(px, f, pz, px, f + 9, pz, B.log_oak); st.set(px, f + 3, pz, B.lantern); }
    st.fill(x + 4, f, z, x + 4, f + 9, z, B.log_oak);
    for (const [a, b, id] of [[-9, 4, B.ore_gold], [-10, 3, B.ore_gold], [9, 5, B.ore_jade], [10, 5, B.ore_jade], [6, -10, B.ore_iron], [7, -9, B.ore_iron], [-6, -9, B.ore_jade]]) st.fill(x + a, f, z + b, x + a, f + 2, z + b, id);
    altar(st, x - 6, f, z, B.gold_block); st.set(x - 8, f, z + 2, B.chest); st.set(x - 8, f, z - 2, B.chest);
    for (const [a, b] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { st.fill(x + a, y - 1, z + b, x + a, y + 4, z + b, B.log_oak); } roof(st, x - 5, z - 5, x + 5, z + 5, y + 5, PAL.origa, 1); st.set(x + 3, y, z, B.ladder); st.fill(x + 4, y, z, x + 4, y, z, B.log_oak);
  };
  S.draft_landing = (st, gen, s) => { const { x, z } = s, y = s.y + 1; st.disc(x, y - 1, z, 9, B.sk_bricks); st.disc(x, y, z, 9, 0, y + 10); arch(st, x, y, z, true, true); for (const [a, b] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) st.set(x + a, y, z + b, B.stone_lantern); };
  S.draft_workshop = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1;
    st.disc(x, y - 1, z, 24, B.sk_bricks); st.disc(x, y, z, 24, 0, y + 20);
    // crayons géants
    const cols = [B.paper_yellow, B.paper_red, B.paper_blue, B.paper_green, B.paper_pink, B.paper_orange];
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, px = Math.round(x + Math.cos(a) * 19), pz = Math.round(z + Math.sin(a) * 19), h = 22 + (i * 7) % 12; st.disc(px, y, pz, 2.3, cols[i], y + h); st.disc(px, y, pz, 2.3, B.paper_pink, y + 1); st.disc(px, y + 2, pz, 2.4, B.iron_block, y + 2); st.disc(px, y + h + 1, pz, 2, B.sk_log, y + h + 2); st.disc(px, y + h + 3, pz, 1, B.sk_log, y + h + 4); st.fill(px, y + h + 5, pz, px, y + h + 6, pz, cols[i]); }
    // atelier : grande table et maison de carnets
    house(st, gen, { x, z: z - 6, y, w: 6, d: 4, face: 1, floors: 2, p: { post: B.sk_log, wall: B.sk_bricks, wall2: B.paper_white, floor: B.planks_oak, stair: B.stair_oak, roof: B.planks_oak, slab: B.slab_oak, win: B.shoji, trim: B.sk_log, found: B.sk_bricks }, rnd: TP.rng(5), open: true });
    altar(st, x, y, z + 6, B.gold_block); st.set(x + 4, y, z + 6, B.table); st.set(x - 4, y, z + 6, B.furnace); st.spots.push({ x: x + 6.5, y, z: z + 4.5 }, { x: x - 6.5, y, z: z + 4.5 });
  };
  S.rev_landing = (st, gen, s) => { const { x, z } = s, y = s.y + 1; st.disc(x, y - 1, z, 9, B.env_bricks); st.disc(x, y, z, 9, 0, y + 10); arch(st, x, y, z, true, true); for (const [a, b] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) st.set(x + a, y, z + b, B.env_crystal); };
  S.rev_camp = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1;
    st.disc(x, y - 1, z, 15, B.env_bricks); st.disc(x, y, z, 15, 0, y + 12);
    for (const [a, b, c, f] of [[-9, -5, B.paper_red, 0], [9, -5, B.paper_blue, 2], [-8, 7, B.paper_orange, 0], [8, 7, B.paper_pink, 2]]) {
      for (let k = 0; k < 4; k++) for (let q = -3; q <= 3; q++) { st.set(x + a - 3 + k, y + k, z + b + q, c); st.set(x + a + 3 - k, y + k, z + b + q, k % 2 ? c : B.paper_white); }
      st.set(x + a, y + 2, z + b, B.lantern); st.set(x + a, y, z + b - 2, B.bed); st.set(x + a + 1, y, z + b - 2, B.chest);
      st.spots.push({ x: x + a + .5, y, z: z + b + 4.5 });
    }
    altar(st, x, y, z, B.env_crystal); st.set(x + 3, y, z, B.relay); st.marks.relay = { x: x + 3, y, z }; for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) st.set(x + a, y, z + b, B.stone_lantern);
  };
  S.rev_heart = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1;
    st.disc(x, y - 2, z, 28, B.env_bricks, y - 1); st.disc(x, y, z, 28, 0, y + 26);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; for (let k = 0; k < 18; k++) { const r = 26 - k * k * .035, px = Math.round(x + Math.cos(a + k * .02) * r), pz = Math.round(z + Math.sin(a + k * .02) * r); st.set(px, y + k, pz, k % 5 === 4 ? B.env_crystal : B.paper_black); if (k < 9) st.set(px + 1, y + k, pz, B.env_stone); } }
    for (let a = 0; a < 6.28; a += .04) { st.set(Math.round(x + Math.cos(a) * 18), y - 1, Math.round(z + Math.sin(a) * 18), B.ancient_rune); st.set(Math.round(x + Math.cos(a) * 9), y - 1, Math.round(z + Math.sin(a) * 9), B.gold_trim); }
    altar(st, x, y, z, B.gold_block);
  };
  /* ---------- la Grande Bibliothèque ---------- */
  const LIV = [B.book_red, B.book_blue, B.book_green, B.book_gold];
  // rayonnage : planche tous les cinq rangs
  const rayon = (st, x, y, z, h, seed = 0) => { for (let k = 0; k < h; k++) st.set(x, y + k, z, k % 5 === 4 || k === h - 1 ? B.shelf_wood : (TP.hash(Math.floor((x + z) / 4), Math.floor(k / 5), seed) & 7) < 6 ? B.shelf : LIV[TP.hash(x + z >> 2, k / 5 | 0, 5) & 3]); };
  const cierge = (st, x, y, z, h, r = 0) => { if (r) st.disc(x, y, z, r + .3, B.wax, y + h - 1); st.fill(x, y, z, x, y + h, z, B.wax); st.set(x, y + h + 1, z, B.flame); };
  // livre ouvert géant posé à plat : couverture, deux blocs de pages bombés, marque-page ; rend la hauteur des pages
  const livre = (st, x, y, z, W, D, cov) => { st.fill(x - W - 1, y, z - D - 1, x + W + 1, y, z + D + 1, cov); const top = (a) => y + 1 + Math.round(2.4 * Math.sin(Math.min(1, Math.abs(a) / W * 1.15) * 2.4)); for (let a = -W; a <= W; a++) if (a) st.fill(x + a, y + 1, z - D, x + a, top(a), z + D, B.pages); st.fill(x, y + 1, z - D, x, y + 1, z + D, B.pages); return top; };
  const lignes = (st, x0, x1, z0, z1, x, top, r) => { for (let b = z0; b <= z1; b += 2) for (let a = x0; a <= x1; a++) if (r() < .82) st.set(x + a, top(a), b, B.paper_black); };
  // paysage miniature qui sort des pages
  const paysage = (st, x, z, a0, a1, b0, b1, top, r, big) => {
    const ca = (a0 + a1) / 2, cb = (b0 + b1) / 2, H0 = big ? 13 : 5, pa = a0 + (a1 - a0) * .32, pb = b0 + (b1 - b0) * .34, rl = (a1 - a0) * .34; for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) {
      const y = top(a), d = Math.hypot(a - pa, b - pb) / rl, h = Math.max(0, Math.round(H0 * (1 - d) + (TP.hash(a, b, 4) % 3 - 1) * .5)), mer = (a - ca) / (a1 - a0) * 2 + (b - cb) / (b1 - b0) * 2 > .62; if (h > 0) { st.fill(x + a, y, z + b, x + a, y + h, z + b, B.stone); if (h > H0 * .6) st.fill(x + a, y + Math.ceil(H0 * .6), z + b, x + a, y + h, z + b, B.snow); else if (h < 3) st.set(x + a, y + h, z + b, B.grass); } else if (mer && a < a1 && b < b1 && a > a0 && b > b0) { st.set(x + a, y, z + b, B.water); st.set(x + a, y - 1, z + b, B.sand); } else { st.set(x + a, y, z + b, mer ? B.sand : B.grass); const q = r(); if (!mer && q < (big ? .07 : .1)) { const t = q < .04 ? [B.log_cherry, B.leaves_cherry] : [B.log_pine, B.leaves_pine]; st.set(x + a, y + 1, z + b, t[0]); st.fill(x + a, y + 2, z + b, x + a, y + (big ? 4 : 3), z + b, t[1]); if (big) for (const [u, v] of DIR) if (a + u > a0 && a + u < a1 && b + v > b0 && b + v < b1) st.set(x + a + u, y + 3, z + b + v, t[1]); } else if (!mer && q > .97) { st.set(x + a, y + 1, z + b, B.whitewall); st.set(x + a, y + 2, z + b, B.tile_red); } else if (!mer && q > .8) st.set(x + a, y + 1, z + b, q > .9 ? B.flower_red : B.tallgrass); }
    }
  };
  S.lib_landing = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1; st.disc(x, y - 1, z, 11, B.parquet); st.disc(x, y, z, 11, 0, y + 16); for (let a = 0; a < 6.28; a += .06) { st.set(Math.round(x + Math.cos(a) * 9), y - 1, Math.round(z + Math.sin(a) * 9), B.letter_tile); st.set(Math.round(x + Math.cos(a) * 10.4), y - 1, Math.round(z + Math.sin(a) * 10.4), B.gold_trim); }
    st.fill(x - 1, y - 1, z + 2, x + 1, y - 1, z + 11, B.carpet); arch(st, x, y, z, true, true); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.283; if (Math.abs(Math.sin(a) - 1) < .1) continue; cierge(st, Math.round(x + Math.cos(a) * 9.6), y, Math.round(z + Math.sin(a) * 9.6), 2 + (i * 3) % 4); }
    for (const q of [-1, 1]) for (let k = 0; k < 6; k++) for (let b = -5; b <= -3; b++) rayon(st, x + q * (4 + k), y, z + b - 2, 9 - k, 2);
  };
  S.lib_hall = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1, r = TP.rng(s.seed); st.disc(x, y - 1, z, 26, B.parquet); st.disc(x, y, z, 26, 0, y + 34); st.disc(x, y - 1, z, 9, B.carpet); for (const q of [0, 1, 2, 3]) { const d = DIR[q]; for (let k = 9; k <= 26; k++) for (let u = -1; u <= 1; u++) st.set(x + d[0] * k + d[1] * u, y - 1, z + d[1] * k + d[0] * u, B.carpet); }
    for (let a = 0; a < 6.283; a += .035) for (const [R, id] of [[9.6, B.gold_trim], [17, B.letter_tile]]) st.set(Math.round(x + Math.cos(a) * R), y - 1, Math.round(z + Math.sin(a) * R), id);
    // couronne de rayonnages, ouverte aux quatre vents
    for (let a = -26; a <= 26; a++) for (let b = -26; b <= 26; b++) { const d = Math.hypot(a, b); if (d < 22.4 || d > 25.6 || Math.min(Math.abs(a), Math.abs(b)) < 4) continue; rayon(st, x + a, y, z + b, 15 + (TP.hash(Math.floor((a + 40) / 6), Math.floor((b + 40) / 6), 3) % 3) * 5, 1); }
    // piliers et arceaux de la coupole
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.283, cx = Math.cos(a), cz = Math.sin(a), px = Math.round(x + cx * 19), pz = Math.round(z + cz * 19); st.fill(px, y, pz, px, y + 13, pz, B.shelf_wood); st.set(px, y, pz, B.gold_trim); st.set(px, y + 13, pz, B.gold_trim); for (let k = 0; k <= 30; k++) { const t = k / 30 * 1.5708, R = 19 * Math.cos(t), Y = y + 13 + Math.round(15 * Math.sin(t)); st.set(Math.round(x + cx * R), Y, Math.round(z + cz * R), k % 6 === 5 ? B.gold_trim : B.shelf_wood); } for (const [u, w] of DIR) if (TP.hash(i, u, w) & 1) st.set(px + u, y + 4, pz + w, B.lantern); }
    st.disc(x, y + 28, z, 2.4, B.gold_trim); st.fill(x, y + 17, z, x, y + 27, z, B.fence); st.disc(x, y + 16, z, 3.2, B.shelf_wood); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; st.set(Math.round(x + Math.cos(a) * 3), y + 17, Math.round(z + Math.sin(a) * 3), B.candle); }
    // tables de lecture et piles
    for (const [a, b] of [[-13, -7], [13, -7], [-13, 7], [13, 7]]) { for (let u = -3; u <= 3; u++) for (let v = 0; v < 2; v++) st.set(x + a + u, y, z + b + v, B.slab_oak); st.set(x + a, y + 1, z + b, B.candle); st.set(x + a - 2, y, z + b, B.book_blue); st.set(x + a + 3, y, z + b + 1, B.book_red); st.spots.push({ x: x + a + .5, y, z: z + b + 3.5 }); }
    altar(st, x, y, z, B.gold_block); st.set(x + 5, y, z + 5, B.relay); st.marks.relay = { x: x + 5, y, z: z + 5 }; st.set(x - 5, y, z + 5, B.table); for (const [a, b] of [[-6, -3], [6, -3]]) { st.fill(x + a, y, z + b, x + a, y + 1, z + b, B.shelf); st.set(x + a, y + 2, z + b, B.lantern); } void r;
  };
  S.lib_atlas = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1, r = TP.rng(s.seed); st.disc(x, y - 1, z, 23, B.parquet); st.disc(x, y, z, 23, 0, y + 24); const top = livre(st, x, y, z, 15, 11, B.book_blue); paysage(st, x, z, -14, -2, -10, 10, top, r, true); lignes(st, 3, 13, z - 9, z - 1, x, top, r); paysage(st, x, z, 2, 14, 1, 10, top, r, false);
    st.fill(x, y + 2, z - 11, x, y + 2, z + 11, B.paper_red); st.set(x, y + 1, z + 12, B.paper_red); st.set(x, y, z + 13, B.paper_red); st.set(x + 1, y + 2, z, B.altar); st.marks.altar = { x: x + 1, y: y + 2, z }; for (const [a, b] of [[-19, 0], [19, 0], [0, -18], [0, 18]]) cierge(st, x + a, y, z + b, 7, 1); for (const q of [-1, 1]) for (let k = 0; k < 4; k++) st.fill(x + q * (17 - 0), y, z - 2 + k, x + q * 17, y + k, z - 2 + k, B.parquet); st.set(x + 12, top(12) + 1, z - 10, B.chest);
  };
  S.lib_bindery = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1; st.disc(x, y - 2, z, 30, B.shelf_wood); st.disc(x, y - 1, z, 30, B.parquet); st.disc(x, y, z, 30, 0, y + 30); for (let a = 0; a < 6.283; a += .025) for (const [R, id] of [[10, B.gold_trim], [18, B.letter_tile], [24, B.carpet], [24.8, B.carpet]]) st.set(Math.round(x + Math.cos(a) * R), y - 1, Math.round(z + Math.sin(a) * R), id);
    for (let a = -30; a <= 30; a++) for (let b = -30; b <= 30; b++) { const d = Math.hypot(a, b); if (d < 27 || d > 30 || Math.abs(a) < 4 && b > 0) continue; rayon(st, x + a, y, z + b, 14 + (TP.hash(Math.floor((a + 60) / 8), Math.floor((b + 60) / 8), 3) % 3) * 5, 1); }
    // presse à relier : deux mâchoires au nord, fils tendus d'un mur à l'autre
    for (const q of [-1, 1]) { st.fill(x + q * 7 - 1, y, z - 25, x + q * 7 + 1, y + 15, z - 23, B.shelf_wood); st.fill(x + q * 7, y, z - 22, x + q * 7, y + 15, z - 22, B.iron_block); } st.fill(x - 9, y + 16, z - 25, x + 9, y + 18, z - 23, B.shelf_wood); st.fill(x - 5, y + 9, z - 25, x + 5, y + 11, z - 23, B.iron_block); st.fill(x, y + 12, z - 24, x, y + 15, z - 24, B.gold_block); for (let i = 0; i < 4; i++) st.fill(x - 4, y + i, z - 25, x + 4, y + i, z - 23, i === 3 || i === 0 ? B.book_red : B.pages);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .2, b = a + 2.2 + (i % 3) * .3; for (let k = 0; k <= 60; k++) { const t = k / 60, X = lerpN(Math.cos(a), Math.cos(b), t) * 27, Z = lerpN(Math.sin(a), Math.sin(b), t) * 27; st.set(Math.round(x + X), y + 17 + (i % 4) * 2 - Math.round(Math.sin(t * 3.14) * 3), Math.round(z + Z), i % 2 ? B.gold_trim : B.paper_red); } }
    for (const [a, b] of [[-20, -8], [20, -8], [-20, 10], [20, 10]]) cierge(st, x + a, y, z + b, 6, 1); altar(st, x, y, z, B.gold_block);
  };
  function lerpN(a, b, t) { return a + (b - a) * t; }
  S.origa = (st, gen, s) => city(st, gen, s, 'origa');
  S.velin = (st, gen, s) => city(st, gen, s, 'velin');
  S.kirigami = (st, gen, s) => city(st, gen, s, 'kiri');
  S.arch_draft = null; // dans Kirigami

  /* ---------- ruines semées dans le monde ---------- */
  const RU = TP.buildRuin = {};
  RU.over = [
    (st, gen, x, y, z, r) => { // tour effondrée
      const h = 6 + (r() * 6 | 0); legs(st, gen, x - 3, z - 3, x + 3, z + 3, y - 1, B.stonebricks);
      for (let k = 0; k < h; k++) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const e = Math.abs(a) === 3 || Math.abs(b) === 3; st.set(x + a, y + k, z + b, e && r() > k / h * .8 ? (r() < .3 ? B.moss : r() < .5 ? B.cobble : B.stonebricks) : 0); }
      st.set(x, y, z - 3, 0); st.set(x, y + 1, z - 3, 0); st.set(x + 2, y, z + 2, B.chest); st.set(x - 2, y, z + 2, B.torch);
    },
    (st, gen, x, y, z, r) => { // petit autel aux lanternes
      for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) legs(st, gen, x + a, z + b, x + a, z + b, y - 1, (a + b) & 1 ? B.stonebricks : B.ancient);
      st.fill(x - 3, y, z - 3, x + 3, y + 5, z + 3, 0);
      for (const a of [-3, 3]) { st.fill(x + a, y, z, x + a, y + 4, z, B.paper_red); } st.fill(x - 4, y + 5, z, x + 4, y + 5, z, B.paper_red); st.fill(x - 3, y + 3, z, x + 3, y + 3, z, B.paper_red);
      st.set(x, y, z + 2, B.chest); st.set(x - 2, y, z + 2, B.stone_lantern); st.set(x + 2, y, z + 2, B.stone_lantern);
    },
    (st, gen, x, y, z, r) => { // campement
      for (let k = 0; k < 3; k++) for (let q = -2; q <= 2; q++) { st.set(x - 2 + k, y + k, z + q, B.paper_orange); st.set(x + 2 - k, y + k, z + q, B.paper_white); }
      st.set(x, y, z, 0); st.set(x, y, z + 1, B.bed); st.set(x + 4, y, z, B.crate); st.set(x + 4, y, z + 1, B.chest); st.set(x - 4, y, z, B.torch); st.set(x, y, z - 4, B.stone_lantern);
    },
    (st, gen, x, y, z, r) => { // nid froissé
      st.disc(x, y - 1, z, 6, B.mud); for (let i = 0; i < 26; i++) { const a = r() * 6.283, q = 2 + r() * 4, px = Math.round(x + Math.cos(a) * q), pz = Math.round(z + Math.sin(a) * q), hh = gen.heightAt(px, pz); st.fill(px, hh, pz, px, hh + 1 + (r() * 4 | 0), pz, r() < .6 ? B.paper_black : B.paper_white); }
      st.fill(x - 1, y, z - 1, x + 1, y + 2, z + 1, 0); st.set(x, y, z, B.nest); st.set(x + 1, y, z + 1, B.chest); st.nest = true;
    },
    (st, gen, x, y, z, r) => { // grande arche brisée
      const h = 9; for (const q of [-5, 5]) { legs(st, gen, x + q - 1, z - 1, x + q + 1, z + 1, y - 1, B.ancient); for (let k = 0; k < h; k++) st.fill(x + q - 1, y + k, z - 1, x + q + 1, y + k, z + 1, k % 4 === 3 ? B.ancient_rune : B.ancient); }
      for (let a = -6; a <= 6; a++) if (a < -1 || a > 2) st.fill(x + a, y + h, z - 1, x + a, y + h + 1, z + 1, B.ancient); st.set(x, y, z, B.chest);
    },
  ];
  RU.draft = [(st, gen, x, y, z, r) => { st.disc(x, y - 1, z, 4, B.sk_bricks); for (const [a, b] of [[-3, 0], [3, 0]]) st.fill(x + a, y, z + b, x + a, y + 6, z + b, B.paper_yellow); st.set(x, y, z, B.chest); st.set(x + 1, y, z + 1, B.lantern); },
    (st, gen, x, y, z, r) => { st.disc(x, y - 1, z, 4, B.sk_stone); st.set(x, y, z, B.nest); for (let i = 0; i < 8; i++) st.fill(x + (i % 3) * 3 - 3, y, z + (i / 3 | 0) * 3 - 3, x + (i % 3) * 3 - 3, y + (r() * 3 | 0), z + (i / 3 | 0) * 3 - 3, B.paper_pink); st.set(x, y, z, B.nest); }];
  RU.library = [
    (st, gen, x, y, z, r) => { const W = 7, D = 5; legs(st, gen, x - W - 1, z - D - 1, x + W + 1, z + D + 1, y - 1, B.shelf_wood, 4); st.fill(x - W - 1, y, z - D - 1, x + W + 1, y + 9, z + D + 1, 0); const top = livre(st, x, y - 1, z, W, D, LIV[r() * 4 | 0]); paysage(st, x, z, -W, -1, -D, D, top, r, false); lignes(st, 1, W - 1, z - D + 1, z + D - 1, x, top, r); st.set(x + W - 1, top(W - 1) + 1, z + D - 1, B.chest); },
    (st, gen, x, y, z, r) => { const h = 9; for (const [a, b] of [[-5, -3], [5, -3], [-5, 3], [5, 3]]) { legs(st, gen, x + a, z + b, x + a, z + b, y - 1, B.shelf_wood); st.fill(x + a, y, z + b, x + a, y + h, z + b, B.shelf_wood); } st.fill(x - 7, y + h + 1, z - 5, x + 7, y + h + 1, z + 5, B.parquet); for (let k = 0; k <= h + 1; k++) st.set(x + 5, y + k, z + 4, B.ladder); st.set(x + 5, y + h + 1, z + 4, B.ladder); cierge(st, x - 5, y + h + 2, z, 4, 1); st.fill(x, y + h + 2, z - 3, x + 3, y + h + 2, z - 1, B.book_green); st.fill(x + 1, y + h + 3, z - 3, x + 4, y + h + 3, z - 1, B.book_gold); st.set(x - 1, y + h + 2, z + 3, B.nest); st.set(x + 1, y + h + 2, z + 3, B.chest); },
    (st, gen, x, y, z, r) => { legs(st, gen, x - 3, z - 3, x + 3, z + 3, y - 1, B.shelf_wood); const h = 10 + (r() * 3 | 0) * 5; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const e = Math.max(Math.abs(a), Math.abs(b)) === 3; if (e) rayon(st, x + a, y, z + b, h, 4); else { st.fill(x + a, y, z + b, x + a, y + h, z + b, 0); st.set(x + a, y + h - 1, z + b, B.parquet); } } st.fill(x, y, z + 3, x, y + 2, z + 3, 0); st.fill(x + 2, y, z, x + 2, y + h - 1, z, B.ladder); st.set(x, y, z - 1, B.nest); st.set(x - 2, y, z - 2, B.chest); st.set(x, y + h, z, B.chest); st.set(x + 1, y + h, z + 1, B.lantern); },
  ];
  /* ---------- le Théâtre d'Ombres ---------- */
  // arbre plat des décors
  const decoupe = (st, x, y, z, h, R) => { for (let u = -R; u <= R; u++) for (let v = -R; v <= R; v++) if (u * u + v * v <= R * R + 1) st.set(x + u, y + h + R + v - 1, z, B.leaves_shadow); st.fill(x, y, z, x, y + h, z, B.log_shadow); };
  // rideau relevé d'un côté : large en haut, serré à mi-hauteur
  const pan = (st, x0, dir, y, z, W, Hh) => { for (let v = 0; v < Hh; v++) { const t = v / (Hh - 1), w = Math.max(1, Math.round(W * (t > .45 ? .38 + .62 * Math.pow((t - .45) / .55, .7) : .38 + .22 * (1 - t / .45)))); for (let u = 0; u < w; u++) st.set(x0 + dir * u, y + v, z, Math.round(t * 20) === 9 ? B.gold_trim : B.curtain); } };
  const feston = (st, x0, x1, y, z, h) => { for (let x = x0; x <= x1; x++) { const l = h + Math.round(2 * Math.abs(Math.sin((x - x0) / (x1 - x0) * 3.1416 * Math.max(2, Math.round((x1 - x0) / 8))))); for (let v = 0; v < l; v++) st.set(x, y - v, z, v === l - 1 ? B.gold_trim : B.curtain); } };
  const roue = (st, x, y, z, R, id) => { for (let a = -R - 1; a <= R + 1; a++) for (let b = -R - 1; b <= R + 1; b++) { const d = Math.hypot(a, b), t = Math.atan2(b, a) / 6.2832 * 12, dent = Math.abs(t - Math.round(t)) < .24; if (d <= R - .4 && (d > R - 2.4 || d < 1.6 || Math.min(Math.abs(a), Math.abs(b)) < 1) || dent && d <= R + 1.1 && d > R - 1) st.set(x + a, y + b, z, id); } st.set(x, y, z, B.gold_trim); };
  S.th_landing = (st, gen, s) => {
    const { x, z } = s, y = s.y + 1; st.disc(x, y - 1, z, 14, B.stage); st.disc(x, y, z, 14, 0, y + 24); for (let a = 0; a < 6.283; a += .04) st.set(Math.round(x + Math.cos(a) * 12.6), y - 1, Math.round(z + Math.sin(a) * 12.6), B.gold_trim);
    // cadre de scène autour du passage
    arch(st, x, y, z, true, true); for (const q of [-1, 1]) { st.fill(x + q * 11, y, z - 1, x + q * 11, y + 15, z, B.card_black); st.set(x + q * 11, y + 16, z, B.gold_trim); pan(st, x + q * 10, -q, y, z - 1, 7, 15); } st.fill(x - 11, y + 15, z - 1, x + 11, y + 15, z, B.card_black); feston(st, x - 10, x + 10, y + 14, z, 2);
    for (let a = -3; a <= 3; a++) st.set(x + a * 3, y - 1, z + 11 - Math.abs(a), B.screen); // rampe
    st.set(x - 7, y, z + 6, B.relay); st.marks.relay = { x: x - 7, y, z: z + 6 };
    // trou du souffleur
    st.fill(x + 5, y, z + 9, x + 8, y, z + 9, B.card_grey); st.set(x + 5, y, z + 8, B.card_grey); st.set(x + 8, y, z + 8, B.card_grey); st.fill(x + 5, y + 1, z + 9, x + 8, y + 1, z + 9, B.card_black); st.spots.push({ x: x + 7, y, z: z + 6.5 });
    // la loge : une porte d'ombre, un coffre derrière
    st.walls(x - 13, y, z - 7, x - 7, y + 4, z - 2, B.card_grey); st.fill(x - 13, y + 5, z - 7, x - 7, y + 5, z - 2, B.stage); st.fill(x - 12, y, z - 6, x - 8, y + 4, z - 3, 0); st.fill(x - 11, y, z - 2, x - 9, y + 2, z - 2, B.shade); st.set(x - 10, y, z - 6, B.chest); st.set(x - 12, y + 3, z - 6, B.cutflower); st.set(x - 12, y + 2, z - 6, B.card_grey); st.set(x - 8, y, z - 6, B.table);
    // l'échelle de lueur mène sur le toit, à une corde des cintres
    for (let k = 0; k < 6; k++) st.fill(x - 6 + (k > 2 ? 0 : 0), y + k, z - 3 - k, x - 5, y + k, z - 3 - k, B.glow); st.set(x - 9, y + 6, z - 5, B.star_hang);
  };
  S.th_forest = (st, gen, s) => { // l'arbre creux : on monte par un escalier dont les marches changent d'avis
    const { x, z } = s, y = s.y + 1; st.disc(x, y - 1, z, 20, B.card_black); st.disc(x, y, z, 20, 0, y + 50); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + .2; if (Math.abs(a - 1.57) < .3) continue; decoupe(st, Math.round(x + Math.cos(a) * 17), y, Math.round(z + Math.sin(a) * 17), 4 + (i * 5) % 6, 2 + i % 3); }
    const R = 8, top = 33; for (let a = -R - 3; a <= R + 3; a++) for (let b = -R - 3; b <= R + 3; b++) { const d = Math.hypot(a, b); for (let v = -1; v <= top; v++) { const r = R + (v < 3 ? (3 - v) * .8 : 0); if (d > r) continue; st.set(x + a, y + v, z + b, v < 0 ? B.stage : d > R - 1.15 ? B.log_shadow : 0); } }
    st.fill(x - 1, y, z + R - 2, x + 1, y + 3, z + R + 3, 0); st.fill(x - 1, y, z + R - 1, x + 1, y + 3, z + R, B.shade); st.fill(x - 2, y + 4, z + R, x + 2, y + 4, z + R + 1, B.gold_trim);
    for (let i = 0; i < 26; i++) { const a = i * 1.37, v = 3 + i * 1.12 | 0; st.set(Math.round(x + Math.cos(a) * 7.4), y + v, Math.round(z + Math.sin(a) * 7.4), B.screen); }
    const pas = .33; for (let i = 0; i <= top; i++) { const a0 = 2.2 + i * pas, pal = i === 9 || i === 10 || i === 20 || i === 21, id = pal || i < 4 || i > 30 ? B.stage : i < 10 ? B.glow : i < 20 ? B.shade : i % 4 < 2 ? B.glow : B.shade; for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const d = Math.hypot(a, b); if (d < 3.2 || d > 6.9) continue; let q = Math.atan2(b, a) - a0; q -= Math.round(q / 6.2832) * 6.2832; if (Math.abs(q) <= (pal ? .3 : .24)) st.set(x + a, y + i, z + b, id); } }
    st.fill(x, y, z, x, y + top - 1, z, B.rope); // pour redescendre d'un trait
    for (let a = -11; a <= 11; a++) for (let b = -11; b <= 11; b++) { const d = Math.hypot(a, b); if (d > 11.3) continue; const q = Math.atan2(b, a) - (2.2 + top * pas); const w = q - Math.round(q / 6.2832) * 6.2832; if (d < 7 && d > 3 && w > -1.5 && w < .3 || d < 1) continue; st.set(x + a, y + top, z + b, d > 9.6 ? B.log_shadow : B.stage); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = 10; for (let u = -4; u <= 4; u++) for (let v = -3; v <= 4; v++) if (u * u + v * v < 17) st.set(Math.round(x + Math.cos(a) * r - Math.sin(a) * u), y + top + 6 + v + (i % 3), Math.round(z + Math.sin(a) * r + Math.cos(a) * u), B.leaves_shadow); st.fill(Math.round(x + Math.cos(a) * 9), y + top + 1, Math.round(z + Math.sin(a) * 9), Math.round(x + Math.cos(a) * 9), y + top + 5, Math.round(z + Math.sin(a) * 9), B.log_shadow); }
    altar(st, x - 1, y + top + 1, z - 4, B.gold_block); st.set(x - 4, y + top + 1, z + 1, B.chest); st.set(x + 1, y + top + 5, z - 4, B.star_hang); st.set(x + 1, y + top + 6, z - 4, B.rope); st.marks.altar = { x: x - 1, y: y + top + 2, z: z - 4 };
  };
  S.th_moon = (st, gen, s) => { // la machine de la lune : roues, ressorts et ponts de lueur
    const { x, z } = s, y = s.y + 1; st.disc(x, y - 1, z, 24, B.stage); st.disc(x, y, z, 24, 0, y + 50); for (let a = 0; a < 6.283; a += .03) for (const R of [22.5, 9]) st.set(Math.round(x + Math.cos(a) * R), y - 1, Math.round(z + Math.sin(a) * R), B.gold_trim);
    // portique et roues
    for (const q of [-1, 1]) { st.fill(x + q * 19, y, z - 12, x + q * 19, y + 38, z - 11, B.log_shadow); st.fill(x + q * 19, y, z + 1, x + q * 19, y + 22, z + 2, B.log_shadow); roue(st, x + q * 14, y + 7, z - 13, 6, B.planks_maple); roue(st, x + q * 17, y + 19, z - 13, 4, B.iron_block); } st.fill(x - 19, y + 38, z - 12, x + 19, y + 39, z - 11, B.log_shadow); for (const u of [-6, 6]) st.fill(x + u, y + 33, z - 11, x + u, y + 37, z - 11, B.rope);
    // la lune : un croissant couché, creux tourné vers le ciel
    const my = y + 27; for (let a = -13; a <= 13; a++) for (let b = -13; b <= 13; b++) if (Math.hypot(a, b) <= 12.5 && Math.hypot(a - 1, b - 5.5) > 10.6) st.fill(x + a, my + b, z - 12, x + a, my + b, z - 10, B.moon_block);
    // trajet : ressort, palier, pont, ressort, palier, pont de lueur, lune
    const pal = (a, h, b, r = 2) => { st.fill(x + a - r, y + h, z + b - r, x + a + r, y + h, z + b + r, B.stage); for (const [u, w] of [[-r, -r], [r, -r], [-r, r], [r, r]]) st.fill(x + a + u, y, z + b + w, x + a + u, y + h - 1, z + b + w, B.fence); };
    st.fill(x - 14, y - 1, z + 11, x - 13, y - 1, z + 12, B.trap); pal(-14, 10, 7); st.fill(x - 11, y + 10, z + 6, x + 5, y + 10, z + 8, B.shade); pal(8, 10, 7); st.fill(x + 11, y + 10, z + 6, x + 13, y + 10, z + 8, B.glow); pal(16, 10, 7); st.fill(x + 16, y + 10, z + 7, x + 17, y + 10, z + 8, B.trap); pal(16, 19, 1); st.fill(x + 5, y + 19, z, x + 13, y + 19, z + 2, B.glow); pal(2, 19, 1); st.fill(x + 1, y + 19, z - 9, x + 3, y + 19, z - 2, B.glow);
    for (const [a, h, b] of [[-14, 10, 9], [8, 10, 9], [2, 19, 3]]) st.set(x + a, y + h + 1, z + b, B.fence); st.set(x + 18, y + 20, z - 1, B.proj_off); st.set(x + 4, y + 20, z - 1, B.proj_off);
    { let b = y + 20; st.fill(x - 1, b, z - 12, x + 5, b + 8, z - 10, 0); st.fill(x - 1, b - 1, z - 12, x + 5, b - 1, z - 10, B.moon_block); altar(st, x + 2, b, z - 11, B.gold_block); st.marks.altar = { x: x + 2, y: b + 1, z: z - 11 }; st.set(x + 5, b, z - 11, B.chest); }
    st.set(x, y, z, B.proj_off); for (const [a, b] of [[-10, 14], [11, 16], [3, 18]]) decoupe(st, x + a, y, z + b, 4, 2); 
  };
  S.th_sea = (st, gen, s) => { // la mer de soie : un chemin moitié ombre, moitié lueur
    const { x, z } = s, y = s.y + 1; st.disc(x, y - 6, z, 32, B.card_grey, y - 5); st.disc(x, y - 4, z, 32, B.ink, y - 3); st.disc(x, y - 2, z, 32, 0, y + 34); for (let a = -32; a <= 32; a++) for (let b = -32; b <= 32; b++) { const d = Math.hypot(a, b); if (d <= 32 && d > 28.6) st.fill(x + a, y - 4, z + b, x + a, y - 1, z + b, B.stage); }
    for (let b = -26; b <= 26; b += 4) for (let a = -28; a <= 28; a++) { if (Math.abs(a) < 5 && b > -14 || Math.hypot(a, b) > 28.5 || b < -13 && Math.abs(a) < 9) continue; const h = Math.round(1.2 + 2.6 * (1 - Math.abs(Math.sin((a + b * 2.3) * .33)))); for (let v = -4; v < h; v++) st.set(x + a, y + v, z + b, v === h - 1 ? B.paper_white : b % 8 ? B.paper_blue : B.calque_blue); }
    const G = B.glow, O = B.shade, row = (b, id, dy = -1) => st.fill(x - 1, y + dy, z + b, x + 1, y + dy, z + b, id), dal = (b0, b1) => { for (let b = b0; b >= b1; b--) st.fill(x - 2, y - 1, z + b, x + 2, y - 1, z + b, B.stage); for (const q of [-2, 2]) st.set(x + q, y, z + b0, B.fence); };
    for (let b = 28; b >= 22; b--) row(b, G); dal(21, 19); for (let b = 18; b >= 13; b--) row(b, O); dal(12, 10);
    for (let b = 9; b >= 4; b--) row(b, G); for (let v = 0; v < 4; v++) st.fill(x - 3, y + v, z + 6, x + 3, y + v, z + 6, O); dal(3, 1); // sol de lueur, mur d'ombre : garder la lanterne
    for (let b = 0; b >= -5; b--) row(b, O); for (let v = 0; v < 4; v++) st.fill(x - 3, y + v, z - 3, x + 3, y + v, z - 3, G); dal(-6, -8); // l'inverse
    for (let b = -9; b >= -14; b--) row(b, (b + 20) % 4 < 2 ? G : O);
    // le bateau-autel
    for (let b = -26; b <= -15; b++) { const t = (b + 15) / -11, w = Math.round(4.6 * Math.sin(Math.min(1, t * 1.05 + .16) * 3.0)); for (let a = -w; a <= w; a++) { st.set(x + a, y - 1, z + b, B.planks_maple); st.set(x + a, y - 2, z + b, B.paper_white); if (Math.abs(a) === w && b < -16) st.set(x + a, y, z + b, B.paper_white); } } st.fill(x, y, z - 23, x, y + 13, z - 23, B.log_shadow); for (let v = 0; v < 9; v++) st.fill(x - Math.round((9 - v) * .75), y + 3 + v, z - 22, x + Math.round((9 - v) * .75), y + 3 + v, z - 22, v % 3 === 2 ? B.paper_red : B.paper_white); altar(st, x, y, z - 19, B.gold_block); st.set(x + 2, y, z - 20, B.chest); st.marks.altar = { x, y: y + 1, z: z - 19 };
    for (const [a, b, h] of [[-12, 4, 15], [13, -4, 17], [-9, -16, 19], [9, 14, 16]]) { st.fill(x + a, y + h + 1, z + b, x + a, y + 33, z + b, B.rope); st.set(x + a, y + h, z + b, B.star_hang); }
  };
  S.th_stage = (st, gen, s) => { // la grande scène
    const { x, z } = s, y = s.y + 1; st.disc(x, y - 2, z, 34, B.card_grey); st.disc(x, y - 1, z, 34, B.stage); st.disc(x, y, z, 34, 0, y + 50); for (let a = 0; a < 6.283; a += .02) for (const R of [20.5, 4]) st.set(Math.round(x + Math.cos(a) * R), y - 1, Math.round(z + Math.sin(a) * R), B.gold_trim);
    // la toile, le cadre, les rideaux
    st.fill(x - 21, y, z - 25, x + 21, y + 21, z - 25, B.screen); for (let a = -21; a <= 21; a++) { const h = Math.round(4 + 3 * Math.sin(a * .21) + 2 * Math.sin(a * .5 + 1)); st.fill(x + a, y, z - 24, x + a, y + h, z - 24, B.card_black); } for (const [a, h] of [[-13, 13], [-6, 10], [9, 14], [15, 11]]) for (let v = 0; v < h - 4; v++) { const w = Math.round((v % 4) * .6 + v * .18); st.fill(x + a - w, y + h - v, z - 24, x + a + w, y + h - v, z - 24, B.card_black); }
    for (const q of [-1, 1]) { st.fill(x + q * 22, y, z - 25, x + q * 25, y + 27, z - 22, B.card_black); st.fill(x + q * 22, y, z - 21, x + q * 22, y + 27, z - 21, B.gold_trim); st.fill(x + q * 25, y, z - 21, x + q * 25, y + 27, z - 21, B.gold_trim); pan(st, x + q * 21, -q, y, z - 22, 9, 22); pan(st, x + q * 21, -q, y, z - 21, 6, 22); } st.fill(x - 25, y + 24, z - 25, x + 25, y + 28, z - 22, B.card_black); st.fill(x - 25, y + 28, z - 21, x + 25, y + 28, z - 21, B.gold_trim); st.fill(x - 21, y + 22, z - 25, x + 21, y + 24, z - 22, B.curtain); feston(st, x - 21, x + 21, y + 24, z - 21, 5);
    for (const q of [-1, 1]) { st.fill(x + q * 3, y + 29, z - 24, x + q * 4, y + 31, z - 24, B.gold_trim); } st.disc(x, y + 29, z - 24, 2.4, B.gold_trim, y + 30); st.set(x, y + 31, z - 24, B.gold_block);
    // projecteurs éteints : c'est toi l'éclairagiste
    for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * 6.283; st.set(Math.round(x + Math.cos(a) * 11), y, Math.round(z + Math.sin(a) * 11), B.proj_off); }
    // la salle : trois rangs de spectateurs découpés
    for (let k = 0; k < 3; k++) for (let a = -20; a <= 20; a++) { const R = 24 + k * 3; if (Math.abs(a) < 3) continue; const b = Math.round(Math.sqrt(Math.max(0, R * R - a * a))); if (Math.hypot(a, b) > 33) continue; st.fill(x + a, y, z + b, x + a, y + k, z + b, B.carpet); st.fill(x + a, y, z + b + 1, x + a, y + k + 1, z + b + 1, B.curtain); if ((a + 40 + k) % 3 === 0 && TP.hash(a, k, s.seed) & 3) { st.fill(x + a, y + k + 1, z + b, x + a, y + k + 2, z + b, B.card_black); if (TP.hash(a, k, 7) & 1) st.set(x + a, y + k + 3, z + b, B.card_black); } }
    st.fill(x - 1, y - 1, z + 20, x + 1, y - 1, z + 34, B.carpet); altar(st, x, y, z + 18, B.gold_block); st.marks.altar = { x, y: y + 1, z: z + 18 }; st.spots.push({ x: x + 4.5, y, z: z + 17.5 }, { x: x - 4.5, y, z: z + 17.5 });
    st.set(x - 6, y, z + 19, B.relay); st.marks.relay = { x: x - 6, y, z: z + 19 };
  };
  RU.theatre = [
    // le castelet
    (st, gen, x, y, z, r) => { st.fill(x - 4, y - 1, z - 3, x + 4, y - 1, z + 3, B.stage); st.fill(x - 4, y, z - 3, x + 4, y + 11, z + 3, 0); const c = [B.paper_red, B.paper_blue, B.paper_green][r() * 3 | 0]; for (let v = 0; v < 8; v++) for (let a = -3; a <= 3; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) === 3 || Math.abs(b) === 2) st.set(x + a, y + v, z + b, (a + b) & 1 ? c : B.paper_white); st.fill(x - 2, y + 4, z + 2, x + 2, y + 6, z + 2, 0); st.fill(x - 2, y + 3, z + 2, x + 2, y + 3, z + 3, B.gold_trim); feston(st, x - 3, x + 3, y + 8, z + 3, 1); for (let k = 0; k < 4; k++) st.fill(x - 3 + k, y + 8 + k, z - 2, x + 3 - k, y + 8 + k, z + 2, k & 1 ? B.paper_white : c); st.fill(x - 1, y, z - 2, x + 1, y + 2, z - 2, B.shade); st.set(x, y, z, B.chest); st.set(x - 1, y + 5, z, B.card_black); st.set(x + 1, y + 5, z, B.card_black); st.set(x + 2, y + 2, z, B.cutflower); st.set(x + 2, y + 1, z, B.stage); },
    // la malle aux costumes, sous scellés d'ombre
    (st, gen, x, y, z, r) => { st.disc(x, y - 1, z, 5, B.stage); st.disc(x, y, z, 5, 0, y + 7); st.fill(x - 2, y, z - 2, x + 2, y + 3, z + 2, B.shade); st.set(x, y, z, B.chest); if (r() < .5) st.set(x + 1, y, z, B.chest); st.set(x - 4, y, z, B.nest); for (const [a, b] of [[-4, -3], [4, 3], [4, -3]]) decoupe(st, x + a, y, z + b, 3, 2); },
    // le plongeoir : un ressort, un palier, un coffre
    (st, gen, x, y, z, r) => { st.disc(x, y - 1, z, 6, B.stage); st.disc(x, y, z, 6, 0, y + 20); st.fill(x - 1, y - 1, z + 2, x, y - 1, z + 3, B.trap); st.fill(x - 3, y + 10, z - 3, x + 3, y + 10, z, B.stage); for (const [a, b] of [[-3, -3], [3, -3]]) st.fill(x + a, y, z + b, x + a, y + 9, z + b, B.log_shadow); st.fill(x + 3, y + 10, z + 1, x + 3, y + 10, z + 6, B.glow); st.fill(x + 2, y + 10, z + 6, x + 4, y + 10, z + 8, B.stage); st.set(x + 3, y + 11, z + 8, B.chest); st.set(x - 2, y + 11, z - 2, B.chest); st.fill(x + 3, y, z + 8, x + 3, y + 9, z + 8, B.log_shadow); st.set(x + 2, y, z - 2, B.nest); },
  ];
  RU.reverse = [(st, gen, x, y, z, r) => { st.disc(x, y - 1, z, 4, B.env_bricks); for (const [a, b] of [[-3, -3], [3, 3], [-3, 3], [3, -3]]) { st.fill(x + a, y, z + b, x + a, y + 4, z + b, B.env_bricks); st.set(x + a, y + 5, z + b, B.env_crystal); } st.set(x, y, z, B.chest); },
    (st, gen, x, y, z, r) => { st.disc(x, y - 1, z, 5, B.mud); for (let i = 0; i < 14; i++) { const a = r() * 6.283, q = 2 + r() * 3; st.fill(Math.round(x + Math.cos(a) * q), y, Math.round(z + Math.sin(a) * q), Math.round(x + Math.cos(a) * q), y + (r() * 5 | 0), Math.round(z + Math.sin(a) * q), B.paper_black); } st.set(x, y, z, B.nest); st.set(x + 1, y, z, B.chest); }];

  TP.buildCrane = (st, gen, x, y, z) => { legs(st, gen, x - 1, z - 1, x + 1, z + 1, y - 1, B.ancient); st.fill(x - 1, y, z - 1, x + 1, y + 3, z + 1, 0); st.set(x, y, z, B.crane_statue); };
})(typeof self !== 'undefined' ? self : globalThis);
