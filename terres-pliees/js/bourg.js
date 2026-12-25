// Terres Pliées — ton bourg : une bannière, de vraies maisons, des habitants qui travaillent, des commandes, des nuits à tenir.
import { T } from './engine.js';
import { el, btn } from './ui.js';
const TP = globalThis.TP, { blocks, B, items, mobs, H } = TP;
const R = Math.random, rr = (a, b) => a + R() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pick = (l) => l[R() * l.length | 0];
const RAYON = 32, MAXP = 14;
export const RANGS = [['Campement', 0, 0], ['Hameau', 25, 2], ['Village', 80, 4], ['Bourg', 180, 6], ['Cité de papier', 340, 9]];
const CADEAU = [null, { bread: 4, stakes: 2 }, { gold_ingot: 3, lantern: 6 }, { jade: 4, gold_trim: 12 }, { jade: 8, foldstone: 6, stakes: 4 }];
// prénoms de papetier : [nom, féminin]
const NOMS = [['Onglet'], ['Colophon'], ['Percaline', 1], ['Rognure', 1], ['Buvard'], ['Feuillette', 1], ['Tampon'], ['Gaufrine', 1], ['Signet'], ['Ramette', 1], ['Folio'], ['Pelure', 1], ['Cartouche'], ['Tranchefile', 1], ['Massicot'], ['Brochure', 1], ['Papyrus'], ['Vignette', 1], ['Grammage'], ['Lettrine', 1], ['Rabotin'], ['Couverture', 1], ['Chiffon'], ['Encoche', 1], ['Parchemin'], ['Serpente', 1], ['Bouclier-de-Kraft'], ['Marquise', 1], ['Pinceau'], ['Ébarbe', 1]];
const TEINTES = ['#b5523b', '#5a7fa8', '#6f9a5a', '#c79a3d', '#8a6bb0', '#c7728a', '#4f8f8a', '#a8743f'];
// un métier par atelier trouvé dans la maison
const METIERS = {
  garde: { n: ['Garde', 'Garde'], bloc: 'rack', aide: 'un râtelier de garde', make: [], tint: '#7d8ea6' },
  forge: { n: ['Forgeron', 'Forgeronne'], bloc: 'furnace', aide: 'un four', make: [['iron_ingot', 1, 2], ['graphite', 1, 3]] },
  livres: { n: ['Libraire', 'Libraire'], bloc: 'shelf', aide: 'une étagère de livres', make: [['paper', 4, 7], ['string', 1, 2]] },
  bois: { n: ['Menuisier', 'Menuisière'], bloc: 'table', aide: 'une table de pliage', make: [['planks_oak', 6, 12], ['stick', 2, 5]] },
  marchand: { n: ['Marchand', 'Marchande'], bloc: 'chest', aide: 'un coffre', make: [['gold_ingot', 0, 1]] },
  champ: { n: ['Fermier', 'Fermière'], bloc: null, aide: 'six cases labourées par personne', make: [['wheat', 3, 6], ['bread', 1, 2], ['seeds', 0, 2]] },
  glane: { n: ['Glaneur', 'Glaneuse'], bloc: null, aide: 'rien du tout', make: [['berries', 2, 4], ['mushroom', 0, 2], ['reed', 1, 3], ['feather', 0, 1], ['flower_red', 0, 1]] },
};
const ORDRE = ['garde', 'forge', 'livres', 'bois', 'marchand'];
const TROC = [{ give: { gold_ingot: 1 }, get: { leather: 4 } }, { give: { gold_ingot: 1 }, get: { feather: 6 } }, { give: { berries: 12 }, get: { string: 4 } }, { give: { '#planks': 32 }, get: { iron_ingot: 2 } }, { give: { gold_ingot: 2 }, get: { stakes: 1 } }, { give: { iron_ingot: 6 }, get: { jade: 1 } }, { give: { bread: 6 }, get: { gold_ingot: 1 } }, { give: { jade: 1 }, get: { sky_lantern: 6 } }];
// commandes : [objet, min, max, valeur unitaire, rang minimal]
const DEMANDES = [['#log', 8, 16, 1, 0], ['#stone', 16, 30, .6, 0], ['bread', 2, 4, 3, 0], ['berries', 6, 10, 1.1, 0], ['torch', 6, 12, 1, 0], ['#flower', 4, 7, 1.6, 0], ['paper', 6, 10, 1.2, 0], ['wheat', 6, 12, 1.2, 0], ['lantern', 2, 4, 3.6, 1], ['iron_ingot', 2, 5, 4, 1], ['glass', 6, 12, 1.4, 1], ['leather', 3, 5, 3, 1], ['meat', 2, 4, 3.4, 1], ['fish', 3, 5, 3, 1], ['soup', 1, 2, 7, 2], ['shoji', 6, 10, 1.8, 2], ['lamp_red', 2, 4, 4, 2], ['shelf', 1, 3, 6, 2], ['crumple', 6, 10, 2.2, 2], ['mochi', 2, 4, 6, 3], ['gold_trim', 4, 6, 4, 3], ['stone_lantern', 2, 3, 6, 3], ['jade', 1, 3, 9, 3]].filter(d => TP.groups[d[0]] || items[d[0]]);
const MOTS = {
  garde: ['Rien à signaler. C’est suspect.', 'Je dors debout. C’est un métier.', 'Si ça gratte à la porte, laissez. Si ça frappe poliment, laissez aussi.'],
  forge: ['Le fer, c’est du papier qui a mauvais caractère.', 'Le four chante faux, mais il chauffe juste.', 'J’ai forgé un trombone. On m’a demandé pourquoi. J’attends encore la question suivante.'],
  livres: ['Silence, s’il vous plaît. Le livre du fond dort.', 'J’ai classé les livres par humeur. Ne prenez rien dans la rangée du bas.', 'On dit qu’il existe une bibliothèque plus grande que le ciel. J’y ai une amende.'],
  bois: ['Mesurer deux fois, couper une fois, s’excuser trois fois.', 'Une chaise, c’est une table qui a de l’ambition.', 'Votre porte grince en mi. C’est voulu.'],
  marchand: ['Tout est à vendre, sauf ma sœur. Et encore, elle négocie.', 'Prix d’ami ! C’est plus cher, mais c’est sincère.', 'Je rends toujours la monnaie. Rarement la bonne.'],
  champ: ['Le blé pousse mieux si on ne le regarde pas. Ne le regardez pas.', 'Il me faut de la pluie, du soleil, et que ce renard arrête.', 'J’ai planté une graine hier. On est très proches.'],
  glane: ['J’ai trouvé un champignon qui ressemble au maire. On n’a pas de maire.', 'Tout ce qui tombe est à moi. C’est la loi. Je l’ai trouvée par terre.', 'Ce matin : trois baies, une plume, et une idée. J’ai perdu l’idée.'],
  tous: ['On est bien, ici. Ça tient droit.', 'Avant, je dormais dans une enveloppe. Je vous laisse imaginer.', 'Merci pour le toit. Il a exactement la bonne quantité de trous : aucun.', 'Les gens passent, regardent la bannière, et ralentissent. C’est bon signe.'],
  nuit: ['Vous devriez rentrer. Moi, c’est ce que je fais.', 'Chut. Écoutez. Voilà : rien. J’adore ce bruit.'],
  belle: ['Ma maison est si jolie que je n’ose plus éternuer.', 'Des bibelots, des coussins, des lanternes… Ma grand-mère pleurerait d’envie.'],
  sans: ['Mon lit a disparu. Je ne veux accuser personne, mais je vous regarde.'],
};
const plein = (s) => { const b = blocks[s]; return b.solid && !['low', 'fence', 'lantern', 'slantern', 'model', 'banner'].includes(b.shape); };

export class Bourg {
  constructor(g) { this.g = g; this.ents = new Map(); this.t = 1; this.sT = 2; this.maisons = []; this.champs = 0; this.raid = null; }
  get b() { return this.g.save && this.g.save.bourg || null; }
  get on() { const b = this.b; return b && !b.down ? b : null; }
  get rang() { return RANGS[this.b.lvl][0]; }
  clear() { this.ents.clear(); this.raid = null; this.maisons = []; this.sT = .5; }
  D() { const b = this.on; return b && this.g.dim === 'over' ? this.g.world.dpos(b.x, b.z) : null; }
  near(r = RAYON + 10) { const D = this.D(), p = this.g.p; return !!D && Math.hypot(D[0] + .5 - p.x, D[1] + .5 - p.z) < r; }
  safe(x, z) { const D = this.D(); return !!D && this.b.folk.length > 0 && Math.hypot(D[0] - x, D[1] - z) < RAYON - 2; }
  flag() { const D = this.D(); return D ? { x: D[0] + .5, y: this.b.y, z: D[1] + .5, vx: 0, vz: 0, w: .8, h: 2, flag: 1 } : null; }

  /* ---------- fonder, déplacer ---------- */
  can(x, z) { const g = this.g; if (g.dim !== 'over') return 'Une bannière ne prend racine que sur la Feuille.'; if (this.on) return this.b.name + ' a déjà sa bannière. Retire-la pour la planter ailleurs.'; if (g.cityZone(x, z)) return 'Ce coin appartient déjà à quelqu’un. Éloigne-toi des villes et des ruines.'; return null; }
  found(x, y, z) {
    const g = this.g, w = g.world, X = Math.floor(w.wx(x)), Z = Math.floor(w.wz(z)); let b = this.b; for (let i = 0; i < 60; i++) g.e.particle(x + .5, y + 1 + R() * 2, z + .5, rr(-5, 5), rr(1, 6), rr(-5, 5), R() < .5 ? [1.9, 1.3, .45] : [.95, .3, .22], .13, 1.5, 4, 1, 1); g.sfx('quest_done');
    if (b) { Object.assign(b, { x: X, y, z: Z, down: false }); for (const f of b.folk) f.sans = g.day; this.sT = .2; g.toast(b.name + ' s’installe ici.', 'big'); g.event('bourg', 1); g.save_(); return; }
    b = g.save.bourg = { name: 'Pliebourg', x: X, y, z: Z, lvl: 0, xp: 0, folk: [], store: new Array(27).fill(null), orders: [], n: 1, raids: 0, raidDay: g.day + 2 }; this.sT = .2; this.baptise(true); g.event('bourg', 1); g.save_();
  }
  baptise(first) {
    const g = this.g, U = g.ui, b = this.b, i = el('input'); i.maxLength = 22; i.value = first ? '' : b.name; i.placeholder = 'Pliebourg'; i.autocomplete = 'off'; const f = el('form', 'form', el('p', '', first ? 'La bannière claque. Il ne manque qu’un nom.' : 'Change le nom sur la bannière.'), U.field('b-name', 'Nom du bourg', i)), ok = el('button', 'b gold big', first ? 'Fonder' : 'Renommer'); ok.type = 'submit'; f.append(ok);
    let done = false; const fin = () => { if (done) return; done = true; b.name = i.value.trim() || b.name; if (first) { g.ui.place(b.name, 'Une bannière, de l’herbe, et tout à construire.'); g.toast('Bâtis une maison : murs, toit, porte, futon, lumière. Quelqu’un viendra.', 'big'); } g.save_(); }; f.addEventListener('submit', (e) => { e.preventDefault(); fin(); U.close(); }); U.show('bourg', U.sheet(first ? 'Une nouvelle place sur la Feuille' : b.name, f, { cls: 'nar' }), { onClose: fin });
  }
  uproot() { const b = this.b, g = this.g; if (!b || b.down) return; b.down = true; this.raid = null; for (const e of [...this.ents.values()]) this.off(e); g.toast('La bannière de ' + b.name + ' est repliée. Plante-la où tu veux : tout le monde suivra.', 'big'); g.save_(); }

  /* ---------- les maisons ---------- */
  survey() {
    const g = this.g, w = g.world, b = this.on, D = this.D(); if (!D) return; const cx0 = Math.floor((D[0] - RAYON) / 16), cx1 = Math.floor((D[0] + RAYON) / 16), cz0 = Math.floor((D[1] - RAYON) / 16), cz1 = Math.floor((D[1] + RAYON) / 16), y0 = Math.max(1, b.y - 14), y1 = Math.min(H - 2, b.y + 30), beds = []; let champs = 0;
    for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) { const c = w.at(cx, cz); if (!c || !c.data) return; for (let i = y0 << 8, n = y1 + 1 << 8; i < n; i++) { const id = c.data[i]; if (id === B.bed) beds.push([cx * 16 + (i & 15), i >> 8, cz * 16 + (i >> 4 & 15)]); else if (id === B.farmland) champs++; } }
    const L = [], vu = new Set(); for (const q of beds) { if (Math.hypot(q[0] - D[0], q[2] - D[1]) > RAYON || vu.has(q.join())) continue; const h = this.room(q); for (const k of h.beds) vu.add(k.join()); L.push(h); } this.maisons = L; this.champs = champs; this.lodge();
  }
  /* remplit la pièce depuis le lit : tout ce qui ferme est un mur */
  room(q) {
    const w = this.g.world, seen = new Set(), st = [q], K = (x, y, z) => x + ',' + y + ',' + z, h = { beds: [], doors: [], works: new Set(), deco: new Set(), size: 0, light: 0, at: q }; seen.add(K(...q)); let open = false;
    while (st.length) {
      const [x, y, z] = st.pop(), id = w.get(x, y, z), b = blocks[id]; h.size++; if (id === B.bed) h.beds.push([x, y, z]); else if (id) this.note(h, b); const l = w.light(x + .5, y, z + .5)[1]; if (l > h.light) h.light = l; if (h.size > 900 || Math.abs(x - q[0]) > 15 || Math.abs(z - q[2]) > 15 || y - q[1] > 14 || q[1] - y > 8) { open = true; break; }
      for (const [a, c, d] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + a, Y = y + c, Z = z + d, k = K(X, Y, Z); if (seen.has(k)) continue; seen.add(k); const n = w.get(X, Y, Z), bb = blocks[n]; if (bb.shape === 'door') { if (!bb.half) h.doors.push([X, Y, Z, a, d]); continue; } if (plein(n)) { this.note(h, bb); continue; } st.push([X, Y, Z]); }
    }
    h.why = open ? 'Il y a un trou : ferme les murs et le toit' : !h.doors.length ? 'Il manque une porte' : h.size < 10 ? 'Trop petit : agrandis un peu' : h.light < .5 ? 'Trop sombre : ajoute une lumière' : null; h.ok = !h.why; h.star = clamp(Math.floor(h.deco.size / 2), 0, 5); if (open && !h.beds.length) h.beds = [q]; const W = (p) => [Math.floor(w.wx(p[0] + .5)), p[1], Math.floor(w.wz(p[2] + .5))]; h.ids = h.beds.map(p => W(p).join()).sort(); return h;
  }
  note(h, b) { for (const k of ORDRE) if (METIERS[k].bloc === b.key) h.works.add(k); if (/^(lantern|lamp_red|stone_lantern|candle|shelf|book_|carpet|parquet|shoji|glass|paper_|gold_|flower_|chest|table|furnace|hay|crate|letter_tile|banner|jade_block|tile_|moss|sk_flower|quill|rack)/.test(b.key)) h.deco.add(b.base || b.key); }
  /* attribue lits et métiers */
  lodge() {
    const b = this.on, g = this.g, lits = new Map(); for (const h of this.maisons) if (h.ok) { const J = ORDRE.filter(k => h.works.has(k)); h.ids.slice(0, 3).forEach((id, i) => lits.set(id, { h, job: J[i] || null })); } this.lits = lits; const pris = new Set();
    for (const f of b.folk) if (f.bed && lits.has(f.bed) && !pris.has(f.bed)) pris.add(f.bed); else f.bed = null; for (const f of b.folk) if (!f.bed) for (const id of lits.keys()) if (!pris.has(id)) { f.bed = id; pris.add(id); break; }
    let ch = Math.floor(this.champs / 6); for (const f of b.folk) { const l = f.bed && lits.get(f.bed); f.star = l ? l.h.star : 0; if (!l) { if (!f.sans) f.sans = g.day; continue; } f.sans = 0; const j = l.job || (ch-- > 0 ? 'champ' : 'glane'); if (f.job !== j) { const old = f.job; f.job = j; if (old) { g.toast(f.name + ' change de métier : ' + this.metier(f).toLowerCase() + '.'); const e = this.ents.get(f.id); if (e && (old === 'garde' || j === 'garde')) this.off(e); } } } this.libres = lits.size - pris.size;
  }
  metier(f) { return (METIERS[f.job] || METIERS.glane).n[f.f ? 1 : 0]; }

  /* ---------- habitants ---------- */
  arrive() {
    const b = this.on, g = this.g; if (!b || b.folk.length >= MAXP || !(this.libres > 0)) return null; const dispo = NOMS.filter(n => !b.folk.some(f => f.name === n[0])), n = pick(dispo.length ? dispo : NOMS), f = { id: b.n++, name: n[0], f: n[1] || 0, col: pick(TEINTES), job: null, bed: null, day: g.day, hp: 24 }; b.folk.push(f); this.lodge(); f.neuf = 1; b.xp += 8; const D = this.D(), a = R() * 6.28; this.spawn(f, [D[0] + Math.cos(a) * 14, D[1] + Math.sin(a) * 14]); g.sfx('quest'); g.toast(f.name + ' s’installe à ' + b.name + ' : ' + this.metier(f).toLowerCase() + '.', 'big'); this.commande(f); this.level(); g.event('folk', 1); g.save_(); return f;
  }
  spawn(f, at) {
    const g = this.g, w = g.world, D = this.D(); if (!D || this.ents.has(f.id)) return; let q = null; const nuit = g.night > .55, l = f.bed && this.lits && this.lits.get(f.bed); if (l && nuit && !at) { q = this.lit(f); } if (!q) { const c = at || (l ? [l.h.doors[0][0] + .5 - l.h.doors[0][3] * -2, l.h.doors[0][2] + .5 - l.h.doors[0][4] * -2] : D); for (let t = 0; t < 14 && !q; t++) { const x = Math.floor(c[0] + (t ? rr(-3, 3) * (1 + t * .2) : 0)), z = Math.floor(c[1] + (t ? rr(-3, 3) * (1 + t * .2) : 0)); if (!w.loaded(x, z)) continue; for (let y = this.b.y + 7; y > this.b.y - 9; y--) if (blocks[w.get(x, y - 1, z)].solid && !w.hits(x + .5, y + .02, z + .5, .6, 1.8)) { if (w.light(x, y, z)[0] < .5) continue; q = [x + .5, y + .02, z + .5]; break; } } } if (!q) return;
    const type = f.job === 'garde' ? 'guard' : f.f ? 'villager_b' : 'villager_a', e = g.ents.add(type, q[0], q[1], q[2], { npc: 'bourg:' + f.id, name: f.name, folk: f, home: [q[0], q[2]], safe: !!q[3], hp: f.hp || 24, goT: 0, nip: 0 }), c = new T.Color(f.job === 'garde' ? METIERS.garde.tint : f.col); e.tint.set(c.r, c.g, c.b); this.ents.set(f.id, e); g.ents.npcs.set('bourg:' + f.id, e); return e;
  }
  lit(f) { const w = this.g.world, l = f.bed && this.lits && this.lits.get(f.bed); if (!l) return null; const [X, Y, Z] = f.bed.split(',').map(Number), D = w.dpos(X, Z); if (!D) return null; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const y of [Y, Y - 1, Y + 1]) if (!w.hits(D[0] + a + .5, y + .02, D[1] + c + .5, .6, 1.8) && blocks[w.get(D[0] + a, y - 1, D[1] + c)].solid) return [D[0] + a + .5, y + .02, D[1] + c + .5, 1]; return [D[0] + .5, Y + .5, D[1] + .5, 1]; }
  off(e) { this.ents.delete(e.folk.id); this.g.ents.npcs.delete(e.npc); this.g.ents.remove(e); this.g.ents.list = this.g.ents.list.filter(q => q !== e); }
  dehors(l, p) { const w = this.g.world, d = l.h.doors[0]; for (const k of [1.6, 2.4]) { const x = d[0] + .5 + d[3] * k, z = d[2] + .5 + d[4] * k; for (const y of [d[1], d[1] - 1, d[1] + 1]) if (!w.hits(x, y + .02, z, .6, 1.8) && blocks[w.get(Math.floor(x), y - 1, Math.floor(z))].solid) return p ? [x, y + .02, z] : [x, z]; } return p ? null : [d[0] + .5 + d[3] * 1.6, d[2] + .5 + d[4] * 1.6]; }
  think(e, dt, dx, dy, dz, dist, far) {
    const g = this.g, f = e.folk, d = e.d, D = this.D(); if (!D) return; const l = f.bed && this.lits && this.lits.get(f.bed), garde = f.job === 'garde', nuit = g.night > .55 && !g.fete, rentre = l && !garde && (nuit || this.raid); void far;
    if (e.kb > 0) { e.kb -= dt; return; } const stop = (n = 'idle') => { e.vx *= .8; e.vz *= .8; e.o.play(n); }, vers = (x, z, sp) => { const a = x - e.x, b = z - e.z, L = Math.hypot(a, b); if (L < .7) return true; g.ents.steer(e, a, b, sp, dt); e.o.play('walk', { speed: Math.max(1, sp / 1.4) }); if (e.hitX || e.hitZ) e.bute = (e.bute || 0) + dt; else e.bute = Math.max(0, (e.bute || 0) - dt * .5); return false; };
    if (garde) { const foe = this.foe(e); if (foe) { const a = foe.x - e.x, b = foe.z - e.z, L = Math.hypot(a, b), rc = foe.w * .5 + 1.5; if (L > rc) vers(foe.x, foe.z, 4.6); else { stop(); e.yaw = Math.atan2(a, b); if (e.nip < g.t) { e.nip = g.t + 1; e.o.play('attack', { once: true, or: 'talk' }); g.sfx('swing', { x: e.x, y: e.y, z: e.z, vol: .4 }); g.ents.hit(foe, 7 + this.b.lvl, a / (L || 1) * .8, b / (L || 1) * .8); if (!foe.d.boss && R() < .6) foe.tg = e; } } return; } }
    if (g.talking === e.npc || dist < 2.6 && Math.abs(dy) < 2 && !this.raid && !rentre) { e.yaw += Math.atan2(Math.sin(Math.atan2(dx, dz) - e.yaw), Math.cos(Math.atan2(dx, dz) - e.yaw)) * Math.min(1, dt * 6); stop(g.talking === e.npc && e.o.has('talk') ? 'talk' : 'idle'); return; }
    if (rentre && !e.safe) { const q = this.dehors(l); if (vers(q[0], q[1], this.raid ? 4.2 : 1.8) || e.bute > 2.5 || (e.rT = (e.rT || 0) + dt) > 26) { const p = this.lit(f); if (p) { [e.x, e.y, e.z] = p; e.safe = true; e.rT = e.bute = 0; e.go = null; g.sfx('door', { x: e.x, y: e.y, z: e.z, vol: .4 }); } } return; }
    if (e.safe) { if (rentre) { stop(); return; } const p = l && this.dehors(l, true); if (p) { [e.x, e.y, e.z] = p; g.sfx('door', { x: e.x, y: e.y, z: e.z, vol: .3 }); } e.safe = false; e.rT = 0; }
    if ((e.goT -= dt) < 0 || e.bute > 1.6) { e.goT = rr(7, 18); e.bute = 0; const q = R(); if (garde) { const a = R() * 6.28, r = rr(8, 18); e.go = [D[0] + Math.cos(a) * r, D[1] + Math.sin(a) * r]; } else if (q < .25) e.go = null; else if (g.fete || q < .6 || !l) { const a = R() * 6.28, r = rr(2, 7); e.go = [D[0] + .5 + Math.cos(a) * r, D[1] + .5 + Math.sin(a) * r]; } else { const o = this.dehors(l); e.go = [o[0] + rr(-3, 3), o[1] + rr(-3, 3)]; } }
    if (e.go && !vers(e.go[0], e.go[1], garde ? 2 : d.speed * 1.1)) return; e.go = null; stop();
  }
  foe(e) { let b = null, bd = 15; for (const q of this.g.ents.list) { if (!q.d.hostile || q.dead || q.d.ai === 'flyer' && !q.raid) continue; const l = Math.hypot(q.x - e.x, q.z - e.z); if (l < bd && Math.abs(q.y - e.y) < 5) { b = q; bd = l; } } return b; }
  harm(t, n) {
    const g = this.g; if (t.flag) { const r = this.raid; if (!r) return; r.flag -= n; g.sfx('hit', { x: t.x, y: t.y, z: t.z, vol: .8 }); for (let i = 0; i < 6; i++) g.e.particle(t.x, t.y + 1.6, t.z, rr(-3, 3), rr(0, 3), rr(-3, 3), [.8, .25, .2], .12, .7); if (r.flag <= 0) this.perdu(); return; }
    if (t.inv > g.t) return; t.inv = g.t + .6; t.hp -= n * (t.folk.job === 'garde' ? .5 : 1); t.flash = .16; g.sfx('hit', { x: t.x, y: t.y, z: t.z, vol: .6 }); t.folk.hp = t.hp; if (t.hp > 0) return; t.folk.hp = 24; t.folk.alite = g.day + 1; this.off(t); g.toast(t.folk.name + ' est tout froissé' + (t.folk.f ? 'e' : '') + ' et garde le lit jusqu’à demain.');
  }

  /* ---------- commandes et réserve ---------- */
  commande(f) {
    const b = this.b, L = DEMANDES.filter(d => d[4] <= b.lvl && !b.orders.some(o => o.item === d[0])); if (!L.length || b.orders.length >= 3 + b.lvl || b.orders.some(o => o.f === f.id)) return; const d = pick(L), n = d[1] + (R() * (d[2] - d[1] + 1) | 0), v = n * d[3]; const M = [['iron_ingot', 4], ['gold_ingot', 8], ['stakes', 7], ['leather', 3], ['string', 2], ['feather', 2.5], ['dart', 1.2], ['bread', 3]].concat(b.lvl > 1 ? [['jade', 10], ['mochi', 6], ['dart_iron', 2]] : []), r = pick(M.filter(q => q[0] !== d[0])); b.orders.push({ f: f.id, item: d[0], n, rw: { [r[0]]: clamp(Math.round(v * 1.15 / r[1]), 1, 16) }, xp: Math.round(6 + v * .5) });
  }
  pret(o) { return this.g.count(o.item) >= o.n; }
  livre(o) { const g = this.g, b = this.b; if (!this.pret(o) || !g.take(o.item, o.n)) return false; b.orders = b.orders.filter(q => q !== o); for (const k in o.rw) { g.giveOrDrop(k, o.rw[k]); g.ui.pick(k, o.rw[k]); } b.xp += o.xp; b.livres = (b.livres || 0) + 1; g.sfx('quest_done', { vol: .7 }); g.event('order', 1); this.level(); g.save_(); return true; }
  put(k, n) { const S = this.b.store, st = items[k].stack; for (const s of S) if (n && s && s.k === k && s.n < st) { const m = Math.min(n, st - s.n); s.n += m; n -= m; } for (let i = 0; i < S.length && n > 0; i++) if (!S[i]) { const m = Math.min(n, st); S[i] = { k, n: m }; n -= m; } }
  level() {
    const b = this.b, g = this.g, q = RANGS[b.lvl + 1]; if (!q || b.xp < q[1] || b.folk.length < q[2]) return; b.lvl++; for (const k in CADEAU[b.lvl] || {}) g.giveOrDrop(k, CADEAU[b.lvl][k]); g.sfx('levelup'); g.ui.place(b.name, 'Désormais : ' + RANGS[b.lvl][0].toLowerCase() + '.'); g.toast({ 1: 'Les Froissés n’osent plus entrer sans se rassembler.', 2: 'Les grues géantes se posent maintenant à ' + b.name + '.', 3: 'Des commandes plus riches arrivent.', 4: b.name + ' figure sur toutes les cartes.' }[b.lvl], 'big'); const D = this.D(); if (D) for (let i = 0; i < 70; i++) g.e.particle(D[0] + .5, b.y + 3, D[1] + .5, rr(-6, 6), rr(3, 10), rr(-6, 6), pick([[2, 1.5, .4], [1, .35, .3], [.4, .6, 1.2]]), .15, 2.4, 4, 1, 1); g.event('lvl', 1); this.level();
  }
  newDay() {
    const b = this.on, g = this.g; if (!b) return; if (this.raid) this.gagne(true); let prod = 0; for (const f of [...b.folk]) { if (f.sans && g.day - f.sans >= 2) { b.folk = b.folk.filter(q => q !== f); b.orders = b.orders.filter(o => o.f !== f.id); const e = this.ents.get(f.id); if (e) this.off(e); g.toast(f.name + ' n’avait plus de lit et a repris la route.'); continue; } if (f.sans || f.alite >= g.day) continue; f.hp = 24; const k = 1 + (f.star || 0) * .12 + b.lvl * .1; for (const [i, a, c] of METIERS[f.job || 'glane'].make) { const n = Math.floor((a + R() * (c - a + 1)) * k); if (n > 0) { this.put(i, n); prod += n; } } b.xp += 1; if (R() < .75) this.commande(f); }
    if (prod) g.toast('La réserve de ' + b.name + ' s’est remplie cette nuit.'); this.level();
  }

  /* ---------- la nuit ---------- */
  nightfall() { const b = this.on, g = this.g; if (!b || g.peace || g.mode === 'creative' || b.folk.length < 2 || g.day < (b.raidDay || 0) || g.fete || !this.near(70)) return; this.alT = rr(14, 26); }
  alerte() {
    const b = this.on, g = this.g, D = this.D(); if (!D) return; const n = Math.min(16, 3 + b.lvl * 2 + Math.floor(b.folk.length / 2)); this.raid = { left: n, all: n, flag: 60, a: R() * 6.28, t: 0, E: [] }; b.raidDay = g.day + 3 + (R() * 3 | 0); g.sfx('boss_roar', { vol: .6, pitch: 1.3 }); g.toast('Alerte ! Des Froissés marchent sur ' + b.name + '. Protège la bannière !', 'boss');
  }
  tickRaid(dt) {
    const r = this.raid, g = this.g, w = g.world, D = this.D(); if (!D) { this.raid = null; return; } r.t -= dt; const viv = r.E.filter(e => !e.gone && !e.dead); if (r.t < 0 && r.left > 0 && viv.length < 5 + this.b.lvl) {
      r.t = 1.4; for (let t = 0; t < 12; t++) { const a = r.a + rr(-.5, .5), d = rr(24, 33), x = Math.floor(D[0] + Math.cos(a) * d), z = Math.floor(D[1] + Math.sin(a) * d); if (!w.loaded(x, z)) continue; const y = w.surface(x, z) + 1; if (Math.abs(y - this.b.y) > 16 || w.liquidAt(x + .5, y, z + .5)) continue; const q = R(), k = q < .7 ? 'crumpler' : q < .86 ? 'scissor' : this.b.lvl > 1 ? 'spitter' : 'crumpler', e = g.ents.add(k, x + .5, y, z + .5, { raid: 1, mad: 60 }); g.dust(x + .5, y, z + .5, B.dirt, 10); r.E.push(e); r.left--; if (r.left % 4 === 0) r.a += rr(1, 2.4); break; }
      if (r.left > 0 && !viv.length && (r.vide = (r.vide || 0) + 1) > 12) r.left = 0;
    } if (r.left <= 0 && !viv.length) this.gagne(); else if (g.night < .2 && r.t < -4) this.gagne(true);
  }
  bar() { const r = this.raid; if (!r) return null; const n = r.left + r.E.filter(e => !e.gone && !e.dead).length; return { d: { name: 'Bannière de ' + this.b.name + ' · ' + n + ' Froissé' + (n > 1 ? 's' : '') }, hp: r.flag, max: 60 }; }
  gagne(aube) { const b = this.b, g = this.g; this.raid = null; b.raids++; b.xp += 22 + b.lvl * 6; const c = { gold_ingot: 1 + b.lvl, stakes: 1 }; for (const k in c) { g.giveOrDrop(k, c[k]); g.ui.pick(k, c[k]); } g.sfx('quest_done'); g.toast(aube ? 'Le jour se lève : ' + b.name + ' a tenu !' : b.name + ' est sauvé. On rallume les lanternes.', 'big'); g.event('raid', 1); this.level(); g.save_(); }
  perdu() { const b = this.b, g = this.g; for (const e of this.raid.E) if (!e.gone && !e.dead) { e.raid = 0; e.fear = 9; } this.raid = null; b.store = b.store.map((s) => s && R() < .4 ? null : s); g.sfx('break_wood'); g.toast('La bannière est tombée. Les Froissés ont fouillé la réserve et sont repartis.', 'boss'); g.save_(); }

  /* ---------- boucle ---------- */
  update(dt) {
    const g = this.g, b = this.on; if (!b || g.dim !== 'over') return; if (this.alT > 0 && (this.alT -= dt) <= 0 && this.near(90) && g.night > .4) this.alerte(); if (this.raid) this.tickRaid(dt); if ((this.t -= dt) > 0) return; this.t = 1; const pres = this.near(96); for (const [id, e] of [...this.ents]) if (e.gone || !b.folk.some(f => f.id === id)) { this.ents.delete(id); g.ents.npcs.delete('bourg:' + id); if (!e.gone) g.ents.remove(e); }
    if (!pres) { for (const e of [...this.ents.values()]) this.off(e); return; } if ((this.sT -= 1) < 0) { this.sT = 5; this.survey(); } if (!this.lits) return; for (const f of b.folk) if (!this.ents.has(f.id) && !(f.alite >= g.day)) this.spawn(f);
    if (this.libres > 0 && g.night < .35 && !this.raid && this.near(60) && b.folk.length < MAXP) { this.aT = (this.aT ?? 7) - 1; if (this.aT <= 0) { this.arrive(); this.aT = rr(35, 70) + b.folk.length * 8; } }
  }

  /* ---------- parler ---------- */
  folk(id) { return this.b && this.b.folk.find(f => 'bourg:' + f.id === id); }
  npc(id) { const f = /^bourg:/.test(id || '') && this.folk(id); return f ? { name: f.name, role: this.metier(f) + ' de ' + this.b.name, color: f.job === 'garde' ? METIERS.garde.tint : f.col } : null; }
  mark(id) { const f = this.folk(id), o = f && this.b.orders.find(q => q.f === f.id); return o ? this.pret(o) ? 'done' : 'talk' : null; }
  mot(f) { const g = this.g, L = [...MOTS[f.job || 'glane'], ...MOTS.tous]; if (f.sans) return pick(MOTS.sans); if (g.night > .5 && R() < .6) return pick(MOTS.nuit); if (f.star > 2 && R() < .4) return pick(MOTS.belle); return pick(L); }
  nom(k) { return (TP.groups[k] || items[k]).name.toLowerCase(); }
  talk(id) {
    const g = this.g, U = g.ui, f = this.folk(id); if (!f) return; g.talking = id; const fin = () => { U.closeAll(); g.talking = null; }, o = this.b.orders.find(q => q.f === f.id), ops = []; const neuf = f.neuf; f.neuf = 0;
    if (o) { const ok = this.pret(o), k = Object.keys(o.rw)[0]; const x = btn((ok ? 'Donner ' : 'Il me faudrait ') + o.n + ' × ' + this.nom(o.item) + (ok ? '' : ' (' + g.count(o.item) + ')') + ' → ' + o.rw[k] + ' × ' + this.nom(k), () => { if (this.livre(o)) U.dlg(id, pick(['Parfait. Pile ce qu’il fallait, et même le pli est droit.', 'Merci ! Tenez, c’est de bon cœur. Et de bon poids.', 'Vous me sauvez la journée. Demain, on verra.']), [btn('Au revoir', fin)], null); }, ok ? 'gold' : 'off'); x.disabled = !ok; ops.push(x); }
    if (f.job === 'marchand') ops.push(btn('Échanger', () => U.trade(id, { name: f.name, trades: TROC.slice(0, 5 + this.b.lvl) }, () => { g.talking = null; }))); ops.push(btn('Au revoir', fin));
    U.dlg(id, neuf ? pick(['Bonjour ! J’ai vu la bannière de loin. Le lit est vraiment libre ?', 'On m’a dit qu’ici, les maisons ont quatre murs. Tous en même temps !', 'Je m’appelle ' + f.name + '. Je sais travailler, et je mange peu. Enfin, je sais travailler.']) : this.mot(f), ops, null); U.adv = () => { if (U.win.querySelector('.fin')) fin(); else U.win.querySelector('.dlg').click(); };
  }

  /* ---------- panneau de la bannière ---------- */
  cards(tab, loin) {
    const g = this.g, U = g.ui, b = this.b, o = [], nx = RANGS[b.lvl + 1]; if (tab === 'c') {
      if (!b.orders.length) o.push(el('p', 'hint', 'Aucune commande. Les habitants en passent le matin.')); for (const q of b.orders) { const f = b.folk.find(z => z.id === q.f), ok = this.pret(q), k = Object.keys(q.rw)[0], c = (i, h, n) => el('span', 'ing' + (h && g.count(i) < n ? ' no' : ''), U.icon(TP.groups[i] ? TP.groups[i].keys[0] : i), el('b', '', h ? g.count(i) + ' / ' + n : '× ' + n), el('small', '', (TP.groups[i] || items[i]).name)); const x = btn(loin ? 'Au bourg' : 'Livrer', () => { if (this.livre(q)) this.panel('c'); }, ok && !loin ? 'gold' : 'off'); x.disabled = !ok || loin; o.push(el('article', '', el('div', '', el('h3', '', f ? f.name : 'Quelqu’un'), el('p', '', '+' + q.xp + ' de renom')), el('div', 'ings', c(q.item, true, q.n)), el('span', 'arr', '→'), el('div', 'ings', c(k, false, q.rw[k])), x)); }
    } else if (tab === 'm') {
      o.push(el('p', 'hint', 'Une vraie maison : des murs et un toit sans trou, une porte, un futon, une lumière. L’atelier posé dedans décide du métier.')); if (!this.maisons.length) o.push(el('p', '', loin ? 'Reviens au bourg pour faire le tour des maisons.' : 'Aucun futon à moins de ' + RAYON + ' pas de la bannière.')); this.maisons.forEach((h, i) => { const who = h.ids.map(id => (b.folk.find(f => f.bed === id) || {}).name || 'lit libre').join(', '); o.push(el('article', h.ok ? '' : 'non', el('div', '', el('h3', '', 'Maison ' + (i + 1) + (h.star ? '  ' + '★'.repeat(h.star) : '')), el('p', '', h.ok ? who : h.why + '.')))); }); o.push(el('h4', '', 'Métiers'), el('ul', 'tip', Object.values(METIERS).map(m => el('li', '', m.n[0] + ' : ' + m.aide))));
    } else {
      if (!b.folk.length) o.push(el('p', '', 'Personne encore. Bâtis une première maison à moins de ' + RAYON + ' pas.')); for (const f of b.folk) o.push(el('article', '', el('div', '', el('h3', '', f.name), el('p', '', f.sans ? 'Sans lit : partira bientôt' : f.alite >= g.day ? 'Au lit jusqu’à demain' : this.metier(f) + (f.star ? ' · maison ' + '★'.repeat(f.star) : ''))), el('p', 'hint', 'depuis le jour ' + f.day)));
    } void nx; return o;
  }
  tete() { const b = this.b, nx = RANGS[b.lvl + 1], p = el('div', 'pb', el('i')); p.firstChild.style.width = (nx ? clamp((b.xp - RANGS[b.lvl][1]) / (nx[1] - RANGS[b.lvl][1]), 0, 1) * 100 : 100) + '%'; const m = nx ? nx[2] - b.folk.length : 0; return el('div', 'btete', el('div', 'dh', this.g.ui.icon('banner', 'xl'), el('div', '', el('h3', '', this.rang + ' · ' + b.folk.length + ' habitant' + (b.folk.length > 1 ? 's' : '')), p, el('p', 'hint', nx ? 'Prochain rang : ' + nx[0].toLowerCase() + (b.xp < nx[1] ? ', encore ' + (nx[1] - b.xp) + ' de renom' : '') + (m > 0 ? (b.xp < nx[1] ? ' et ' : ', encore ') + m + ' habitant' + (m > 1 ? 's' : '') : '') : 'Le plus haut rang de la Feuille.')))); }
  panel(tab = 'h') {
    const g = this.g, U = g.ui, b = this.b; if (!b) return; if (!this.maisons.length) this.survey(); const tabs = el('div', 'tabs'), body = el('div', 'worlds'); for (const [k, t] of [['h', 'Habitants'], ['c', 'Commandes (' + b.orders.length + ')'], ['m', 'Maisons']]) tabs.append(btn(t, () => this.panel(k), k === tab ? 'on' : '')); body.append(...this.cards(tab, false));
    const row = el('div', 'row', btn('Réserve', () => { g.sfx('chest'); U.chest({ items: b.store }, 'Réserve de ' + b.name); }, 'gold'), b.lvl > 1 ? btn('Appeler une grue', () => U.relay()) : null, btn('Renommer', () => this.baptise(), 'line')); U.show('bourg', U.sheet(b.name, el('div', 'jr', this.tete(), row, tabs, body)));
  }
  /* page du carnet, lisible de partout */
  page() { const b = this.b; if (!b) return [el('p', 'hint', 'Plante une bannière sur un terrain libre pour fonder ton bourg. Il faut trois cartons rouges, trois baguettes et deux ficelles.')]; const s = (t, L) => [el('h4', '', t), el('div', 'worlds', L)]; return [el('h3', '', b.name), this.tete(), ...s('Commandes', this.cards('c', true)), ...s('Habitants', this.cards('h', true))]; }
  repair() { const b = this.b; if (!b) return; const ok = q => q && items[q.k] && q.n > 0 ? q : null; b.store = (b.store || []).map(ok); while (b.store.length < 27) b.store.push(null); b.folk = (b.folk || []).filter(f => f && f.id); b.orders = (b.orders || []).filter(o => (TP.groups[o.item] || items[o.item]) && Object.keys(o.rw).every(k => items[k]) && b.folk.some(f => f.id === o.f)); b.lvl = clamp(b.lvl | 0, 0, RANGS.length - 1); if (![b.x, b.y, b.z].every(Number.isFinite)) this.g.save.bourg = null; }
}
void mobs;
