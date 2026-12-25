// Terres Pliées — les compagnons : des bêtes de papier que l'on déplie au sol et que l'on range à plat dans sa poche.
import { el, btn } from './ui.js';
const TP = globalThis.TP, { blocks, B, items, mobs } = TP;
const R = Math.random, rr = (a, b) => a + R() * (b - a), damp = (k, dt) => 1 - Math.exp(-k * dt), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const angD = (a, b) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };
const NOMS = { pal_fox: ['Braise', 'Goupille', 'Rouquine', 'Papillote', 'Safran', 'Tison'], pal_turtle: ['Malle', 'Bagage', 'Lenteur', 'Coffrette', 'Madeleine', 'Baluchon'], pal_deer: ['Givre', 'Bristol', 'Alezan', 'Neigeuse', 'Bonheur', 'Vélin'], pal_crane: ['Altaïr', 'Grand-Voile', 'Zéphyr', 'Longue-Plume', 'Cirrus', 'Nuage'], pal_shadow: ['Doublure', 'Pénombre', 'Suie', 'Coulisse', 'Mine de rien', 'Pareille'] };
const CRI = { pal_fox: 'fox', pal_turtle: 'place_paper', pal_deer: 'deer', pal_crane: 'crane', pal_shadow: 'crumple_idle' };
export const MONTURE = { pal_deer: { seat: 1.32, w: .8, h: 2.4 }, pal_crane: { seat: 1.42, w: 1.1, h: 2.3 } };
const ROSE = ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'];

export class Pals {
  constructor(g) { this.g = g; this.out = new Map(); this.t = 0; }
  get S() { return this.g.save.pals || (this.g.save.pals = {}); }
  now() { return this.g.day + this.g.time; }
  rec(k) { return this.S[k] || (this.S[k] = { name: NOMS[k][R() * NOMS[k].length | 0], hp: mobs[k].hp, breath: 1, items: k === 'pal_turtle' ? new Array(27).fill(null) : undefined }); }
  clear() { this.out.clear(); this.drop(); }
  /* le joueur descend de selle, sans autre effet */
  drop() { const p = this.g.p; if (!p || !p.ride) return; const e = this.out.get(p.ride); if (e) e.ridden = false; p.ride = null; p.w = .6; p.h = 1.8; this.g.ui && this.g.ui.root.classList.remove('ride'); }

  /* ---------- déplier, ranger ---------- */
  spot(x, y, z, k, r0 = 1.4, r1 = 3.4) { // place libre et plate la plus proche
    const w = this.g.world, d = mobs[k]; for (let t = 0; t < 26; t++) { const a = R() * 6.28, r = t ? rr(r0, r1 + t * .12) : 0, X = x + Math.cos(a) * r * (t ? 1 : 0), Z = z + Math.sin(a) * r * (t ? 1 : 0); if (!w.loaded(Math.floor(X), Math.floor(Z))) continue; for (let q = 3; q > -6; q--) { const Y = Math.floor(y) + q; if (w.hits(X, Y + .02, Z, d.w, d.h)) continue; const b = blocks[w.get(Math.floor(X), Y - 1, Math.floor(Z))]; if (b.solid || w.liquidAt(X, Y - .5, Z) === 1) return [X, Y + .02, Z]; } } return null;
  }
  spawn(k, at, pop) {
    const g = this.g, r = this.rec(k); if (!at) return null; const e = g.ents.add(k, at[0], at[1], at[2], { npc: 'pal:' + k, pal: k, name: r.name, hp: clamp(r.hp, 1, mobs[k].hp), sniff: rr(18, 40), nip: 0 }); e.max = mobs[k].hp; if (pop) { e.pop = .001; e.o.g.scale.set(mobs[k].scale || 1, .02, mobs[k].scale || 1); } this.out.set(k, e); return e;
  }
  unfold(k, hit) {
    const g = this.g, r = this.rec(k), p = g.p; if (this.out.has(k)) { g.toast(r.name + ' est déjà dehors.'); return false; } if (r.rest && r.rest > this.now()) { g.toast(r.name + ' se défroisse encore. Reviens dans ' + Math.max(1, Math.ceil((r.rest - this.now()) * 13)) + ' min.'); return false; }
    const at = this.spot(hit ? hit.x + .5 + hit.n[0] : p.x, hit ? hit.y + hit.n[1] : p.y, hit ? hit.z + .5 + hit.n[2] : p.z, k, .6, 2.6); if (!at) { g.toast('Il faut un peu plus de place.'); g.sfx('error'); return false; }
    r.rest = 0; r.made = r.out = 1; r.stay = null; r.hp = Math.max(r.hp, mobs[k].hp * .4); const e = this.spawn(k, at, true); e.yaw = p.yaw + 3.14; this.confetti(e, 34); g.sfx('unfold', { x: at[0], y: at[1], z: at[2] }); setTimeout(() => g.state === 'play' && g.sfx(CRI[k], { x: e.x, y: e.y, z: e.z }), 420); g.event('pal', 1, { item: k }); if (!g.save.seen[k]) { g.save.seen[k] = 1; const t = g.inp.touch; g.toast({ pal_fox: r.name + ' te suit et te défend. ' + (t ? 'Touche-le' : 'F') + ' pour lui parler.', pal_turtle: r.name + ' porte 27 cases. ' + (t ? 'Touche-la' : 'F') + ' pour ouvrir son coffre.', pal_deer: (t ? 'Touche' : 'F') + ' pour monter. ' + (t ? 'La flèche du bas' : 'Maj') + ' pour descendre.', pal_crane: (t ? 'Touche' : 'F') + ' pour monter, saute pour battre des ailes, ' + (t ? 'flèche du bas' : 'Maj') + ' pour te poser.', pal_shadow: r.name + ' te suit et rend les coups. ' + (t ? 'Touche-la' : 'F') + ' pour lui parler.' }[k], 'big'); } g.save_(); return true;
  }
  fold(k, quiet) { // retour à plat dans la poche
    const g = this.g, e = this.out.get(k), r = this.rec(k); if (g.p.ride === k) this.dismount(true); if (e) { r.hp = Math.max(1, Math.round(e.hp)); this.confetti(e, 22); g.ents.remove(e); g.ents.list = g.ents.list.filter(q => q !== e); } this.out.delete(k); r.out = 0; r.stay = null; g.giveOrDrop(k, 1); if (!quiet) { g.sfx('fold_end', { vol: .5, pitch: 1.6 }); g.toast(r.name + ' est rangé' + (/turtle|crane|shadow/.test(k) ? 'e' : '') + ' à plat dans ta poche.'); } g.save_();
  }
  confetti(e, n) { for (let i = 0; i < n; i++) this.g.e.particle(e.x + rr(-.5, .5) * e.w, e.y + R() * e.h, e.z + rr(-.5, .5) * e.w, rr(-3, 3), rr(1, 5), rr(-3, 3), R() < .4 ? [1.7, 1.2, .45] : [.96, .93, .86], rr(.08, .16), rr(.6, 1.3), 4, 1, 1); }
  /* arrivée dans un monde : ceux qui étaient dehors reviennent près de toi */
  restore() { const g = this.g; this.out.clear(); for (const k in this.S) { const r = this.S[k]; if (!mobs[k]) { delete this.S[k]; continue; } if (!r.out) continue; if (r.stay && r.stay.dim !== g.dim) continue; this.near(k); } }
  near(k) { const g = this.g, r = this.S[k], w = g.world, p = g.p; let at; if (r.stay) { const D = w.dpos(r.stay.x, r.stay.z); if (!D || Math.hypot(D[0] - p.x, D[1] - p.z) > 70 || !w.loaded(Math.floor(D[0]), Math.floor(D[1]))) return; at = this.spot(D[0], r.stay.y, D[1], k) || [D[0], r.stay.y, D[1]]; } else at = this.spot(p.x, p.y, p.z, k, 1.8, 4); if (at) this.spawn(k, at, !r.stay); }
  /* objets de poche : l'un des deux doit exister, jamais les deux, jamais aucun */
  repair(own) { for (const k in this.S) { const r = this.S[k]; if (r.items) { r.items = r.items.map(q => q && items[q.k] && q.n > 0 ? q : null); while (r.items.length < 27) r.items.push(null); } if (!r.out && !own.has(k) && r.made) this.g.giveOrDrop(k, 1); if (r.out && own.has(k)) r.out = 0; } }

  /* ---------- monter ---------- */
  mount(k) {
    const g = this.g, p = g.p, e = this.out.get(k), M = MONTURE[k]; if (!e || !M || p.ride) return; let ok = false; for (const [cx, cy, cz] of [[e.x, e.y, e.z], [p.x, p.y, p.z]]) { for (const dy of [0, .55, 1.05]) for (const [ax, az] of [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4], [.9, .9], [-.9, .9], [.9, -.9], [-.9, -.9]]) if (!ok && !g.world.hits(cx + ax, cy + dy + .02, cz + az, M.w, M.h)) { ok = true; e.x = cx + ax; e.y = cy + dy; e.z = cz + az; } if (ok) break; } if (!ok) { g.toast('Il n’y a pas la place de se mettre en selle ici.'); return; } g.dock(); p.glide = p.fly = false; p.ride = k; p.x = e.x; p.y = e.y + .02; p.z = e.z; p.vx = p.vy = p.vz = 0; p.w = M.w; p.h = M.h; p.topY = p.y; p.yaw = e.yaw - Math.PI; p.eyeOff = -1; e.ridden = true; this.rec(k).stay = null; g.inp.sneakT = false; g.ui.root.classList.add('ride'); g.sfx(CRI[k], { vol: .8 }); g.event('ride', 1, { item: k });
  }
  dismount(quiet) {
    const g = this.g, p = g.p, k = p.ride; if (!k) return; const e = this.out.get(k); this.drop(); g.inp.sneakT = false; p.vy = 2.5; p.topY = p.y; if (e) { e.ridden = false; e.x = p.x; e.y = p.y; e.z = p.z; e.vx = e.vy = e.vz = 0; const w = g.world; for (const a of [1.57, -1.57, 3.14, 0]) { const x = p.x + Math.cos(-p.yaw + a - 1.57) * 1.25, z = p.z + Math.sin(-p.yaw + a - 1.57) * 1.25; if (!w.hits(x, p.y + .1, z, .6, 1.8)) { p.x = x; p.y += .1; p.z = z; break; } } } if (!quiet) g.sfx('land', { vol: .5 });
  }

  /* ---------- parler, soigner, ordres ---------- */
  prompt(k) { const r = this.rec(k); return k === 'pal_fox' || k === 'pal_shadow' ? 'Parler à ' + r.name : k === 'pal_turtle' ? 'Ouvrir le coffre de ' + r.name : this.g.p.sneaking ? 'Parler à ' + r.name : 'Monter sur ' + r.name; }
  use(k) { const g = this.g; const s = g.held(); if (s && s.k === 'paper' && this.heal(k)) return; if (k === 'pal_turtle' && !g.p.sneaking) { this.chest(); return; } if (MONTURE[k] && !g.p.sneaking) { this.mount(k); return; } this.panel(k); }
  heal(k) { const g = this.g, e = this.out.get(k); if (!e || e.hp >= e.max) return false; if (!g.take('paper', 1)) return false; e.hp = Math.min(e.max, e.hp + 10); this.confetti(e, 8); g.sfx('place_paper'); g.toast(this.rec(k).name + ' est recollé' + (/turtle|crane|shadow/.test(k) ? 'e' : '') + '.'); return true; }
  chest() { const g = this.g, r = this.rec('pal_turtle'), e = this.out.get('pal_turtle'); if (e) e.o.play('ouvre', { once: true }); g.sfx('chest', { x: e ? e.x : 0, y: e ? e.y : 0, z: e ? e.z : 0 }); g.ui.chest({ items: r.items }, r.name, btn('Ordres', () => { g.ui.close(); this.panel('pal_turtle'); }, 'line')); }
  panel(k) {
    const g = this.g, U = g.ui, r = this.rec(k), e = this.out.get(k), M = mobs[k], b = el('div', 'form'), hp = e ? e.hp : r.hp, f = /turtle|crane|shadow/.test(k); const act = (t, fn, c) => btn(t, () => { U.close(); fn(); }, c);
    const nm = el('input'); nm.maxLength = 18; nm.value = r.name; nm.autocomplete = 'off'; nm.addEventListener('change', () => { const v = nm.value.trim(); if (v) { r.name = v; if (e) e.name = v; } });
    const bar = el('div', 'pb', el('i')); bar.firstChild.style.width = clamp(hp / M.hp, 0, 1) * 100 + '%'; b.append(el('div', 'dh', U.icon(k, 'xl'), el('div', '', el('h3', '', M.name), bar, el('p', 'hint', hp < M.hp ? 'Un peu froissé' + (f ? 'e' : '') + '. Touche-' + (f ? 'la' : 'le') + ' avec une feuille de papier pour ' + (f ? 'la' : 'le') + ' recoller.' : 'En pleine forme.'))), U.field('p-name', 'Son nom', nm));
    if (k === 'pal_turtle') b.append(act('Ouvrir le coffre', () => this.chest(), 'gold big')); if (MONTURE[k]) b.append(act('Monter', () => this.mount(k), 'gold big')); if (k === 'pal_fox') b.append(act('Caresser', () => { const q = this.out.get(k); if (!q) return; g.sfx('fox', { x: q.x, y: q.y, z: q.z }); q.happy = 2.2; q.sniff = Math.min(q.sniff, 4); }, 'gold big'), el('p', 'hint', 'Un renard caressé se met vite à flairer.')); if (k === 'pal_shadow') b.append(act('Saluer', () => { const q = this.out.get(k); if (!q) return; q.kb = 1.5; q.vx = q.vz = 0; q.o.play('bow', { once: true, or: 'idle' }); g.sfx('bravo', { vol: .35 }); g.scene.petals(q.x, q.y - 4, q.z); }, 'gold big'), el('p', 'hint', 'Elle salue à la seconde près. Elle répète depuis longtemps.'));
    b.append(act(r.stay ? 'Suis-moi' : 'Attends ici', () => this.stay(k), 'big'), act('Ranger dans ma poche', () => this.fold(k), 'big')); U.show('pal', U.sheet(r.name, b, { cls: 'nar' }));
  }
  stay(k) { const g = this.g, r = this.rec(k), e = this.out.get(k); if (!e) return; if (r.stay) { r.stay = null; g.toast(r.name + ' te suit.'); } else { r.stay = { x: g.world.wx(e.x), y: e.y, z: g.world.wz(e.z), dim: g.dim }; g.toast(r.name + ' t’attendra ici.'); } g.save_(); }
  /* touche C : ranger le compagnon visé ou le plus proche */
  quick() { const g = this.g, p = g.p; if (p.ride) { if (p.ride === 'pal_crane' && !p.ground) return; this.fold(p.ride); return; } const a = g.aimE && g.aimE.e.pal; let k = a, d = 9; if (!k) for (const [q, e] of this.out) { const l = Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z); if (l < d) { d = l; k = q; } } if (k) this.fold(k); else g.toast(this.out.size ? 'Aucun compagnon assez près.' : 'Aucun compagnon dehors.'); }

  /* la lanterne de la tortue éclaire autour d'elle */
  lamp() { const e = this.out.get('pal_turtle'), p = this.g.p; return e && !e.gone ? .8 * clamp(1.35 - Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z) / 9, 0, 1) : 0; }

  /* ---------- dégâts ---------- */
  harm(e, n) {
    const g = this.g, k = e.pal, r = this.rec(k); if (e.ridden || g.mode === 'creative' || e.hp <= 0 || e.inv > g.t) return; e.inv = g.t + .5; e.hp -= n; e.flash = .16; g.sfx('hit', { x: e.x, y: e.y, z: e.z, vol: .6 }); if (e.hp > 0) return; r.hp = Math.round(mobs[k].hp * .5); r.rest = this.now() + .12; e.hp = 1; this.fold(k, true); g.sfx('break_paper'); g.toast(r.name + ' est tout froissé' + (/turtle|crane|shadow/.test(k) ? 'e' : '') + ' et rentre dans ta poche.', 'big');
  }

  /* ---------- boucle ---------- */
  update(dt) {
    const g = this.g, p = g.p; if ((this.t -= dt) < 0) { this.t = 1; for (const k in this.S) { const r = this.S[k]; if (r.out && !this.out.has(k) && (!r.stay || r.stay.dim === g.dim)) this.near(k); } for (const [k, e] of this.out) { const r = this.S[k]; r.hp = e.hp; if (e.gone) { this.out.delete(k); continue; } const l = Math.hypot(p.x - e.x, p.z - e.z), dy = Math.abs(p.y - e.y); // trop loin : il se replie et se redéplie près de toi
      if (!r.stay && !e.ridden && (l > 30 || dy > 14 || l > 14 && dy > 7) && (p.ground || p.inWater)) { const at = this.spot(p.x, p.y, p.z, k, 2.5, 5); if (at) { this.confetti(e, 8); [e.x, e.y, e.z] = at; e.vx = e.vy = e.vz = 0; e.scent = null; e.pop = .3; this.confetti(e, 8); } } } }
    const e = p.ride && this.out.get(p.ride); if (p.ride && !e) this.drop(); if (!e) return; const r1 = this.rec(p.ride), sp = Math.hypot(p.vx, p.vz), fw = p.ride === 'pal_deer' ? .34 : .1; e.yaw += angD(e.yaw, p.yaw + Math.PI) * damp(11, dt); e.x = p.x + Math.sin(e.yaw) * fw; e.z = p.z + Math.cos(e.yaw) * fw; e.y = p.y + p.eyeOff * .8; e.vx = e.vy = e.vz = 0;
    if (p.ride === 'pal_deer') { if (!p.ground && !p.inWater && Math.abs(p.vy) > 2) e.o.play('jump', { once: true, hold: true }); else e.o.play(sp > 10 ? 'run' : sp > .6 ? 'walk' : 'idle', { speed: sp > 10 ? sp / 13 : Math.max(.8, sp / 6) }); if (p.ground && sp > 9 && R() < dt * 16) g.dust(p.x, p.y, p.z, g.world.get(Math.floor(p.x), Math.floor(p.y - .2), Math.floor(p.z)), 2); e.pitch = 0; }
    else { const air = !p.ground; if (!air) { p.told = 0; r1.breath = Math.min(1, r1.breath + dt * .16); } if (air) { e.o.play('fly', { speed: p.flap ? 1.7 : p.vy < -4 ? .3 : .75 }); e.pitch += (clamp(-p.vy * .035, -.3, .45) - (e.pitch || 0)) * damp(4, dt) || 0; if ((this.wT = (this.wT || 0) - dt) < 0) { this.wT = p.flap ? .62 : 1.5; g.sfx('flap', { vol: p.flap ? .7 : .3, pitch: .6 }); } } else { e.pitch = 0; e.o.g.rotation.x = 0; e.o.play(sp > .6 ? 'walk' : 'idle', { speed: Math.max(.8, sp / 2.6) }); } }
  }
  /* appelé par la boucle des créatures */
  think(e, dt, dx, dy, dz, dist, far) {
    const g = this.g, w = g.world, p = g.p, k = e.pal, r = this.rec(k), d = e.d, slow = g.dim === 'draft' ? .5 : 1, liq = w.liquidAt(e.x, e.y + .3, e.z), sc = d.scale || 1;
    if (e.pop) { e.pop = Math.min(1, e.pop + dt * 2.2); const q = e.pop, s = q < 1 ? 1 - Math.pow(1 - q, 3) * Math.cos(q * 9) : 1; e.o.g.scale.set(sc, Math.max(.02, sc * s), sc); if (q >= 1) e.pop = 0; }
    if (e.ridden) return; if (e.hp < e.max && (e.heal = (e.heal || 0) + dt) > 5) { e.heal = 0; e.hp++; } if (e.happy > 0) { e.happy -= dt; if (R() < dt * 9) g.e.particle(e.x + rr(-.3, .3), e.y + e.h + .1, e.z + rr(-.3, .3), 0, 1, 0, [2, .7, .6], .12, .9, -1, 1, 1); }
    let sp = 0, tx = dx, tz = dz; const foe = (k === 'pal_fox' || k === 'pal_shadow') && !r.stay ? this.foe(e) : null;
    if (e.kb > 0) { e.kb -= dt; if (e.kb > .3) { e.vx *= .8; e.vz *= .8; g.ents.phys(e, dt, slow, liq); return; } } else if (foe) { tx = foe.x - e.x; tz = foe.z - e.z; const l = Math.hypot(tx, tz), rch = foe.w * .5 + 1; if (l > rch) sp = d.speed * 1.15; else e.yaw += angD(e.yaw, Math.atan2(tx, tz)) * damp(12, dt); if (l < rch + .5 && Math.abs(foe.y - e.y) < 2.4 && e.nip < g.t) { e.nip = g.t + .8; e.vy = 4.6; e.vx = tx / (l || 1) * 3; e.vz = tz / (l || 1) * 3; e.kb = .25; g.ents.hit(foe, d.dmg, tx / (l || 1) * .7, tz / (l || 1) * .7); if (!foe.d.boss) foe.tg = R() < .5 ? e : null; if (k === 'pal_shadow') e.o.play('attack', { once: true, or: 'idle' }); g.sfx(k === 'pal_fox' ? 'fox' : 'swing', { x: e.x, y: e.y, z: e.z, vol: .5, pitch: 1.2 }); } }
    else if (e.scent) sp = this.dig(e, dt, d); else if (!r.stay) { const lo = k === 'pal_crane' ? 5.5 : 3.2; if (dist > (e.go ? lo : lo + 2)) { e.go = 1; sp = d.speed * clamp((dist - lo + 1) / 5, .4, 1.1); } else e.go = 0; if (dist < d.w * .5 + .5) { tx = -dx || .1; tz = -dz; sp = 1.6; } }
    if (e.scent) { tx = e.scent.x - e.x; tz = e.scent.z - e.z; }
    if (k === 'pal_fox' && !foe && !r.stay && !e.scent && (e.sniff -= dt) < 0) this.sniff(e);
    if (!(e.kb > 0)) { if (sp) g.ents.steer(e, tx, tz, sp, dt); else { e.vx *= .8; e.vz *= .8; if (far < 6 && !e.scent && !foe && !r.stay) e.yaw += angD(e.yaw, Math.atan2(dx, dz)) * damp(2, dt); } }
    if (!(e.o.acts && e.o.acts.ouvre && e.o.acts.ouvre.isRunning())) e.o.play(sp ? liq && e.o.has('swim') ? 'swim' : e.o.has('run') && sp > 6 ? 'run' : 'walk' : 'idle', { speed: sp ? Math.max(.7, sp / (k === 'pal_turtle' ? 1.8 : k === 'pal_deer' ? 5.5 : k === 'pal_crane' ? 2.4 : 3.6)) : 1 });
    g.ents.phys(e, dt, slow, liq);
  }
  foe(e) { const g = this.g, p = g.p; if (g.mode === 'creative') return null; let b = null, bd = 12; for (const q of g.ents.list) { if (!q.d.hostile || q.dead || q.intro > 0 || q.d.ai === 'flyer') continue; const l = Math.hypot(q.x - e.x, q.z - e.z); if (l < bd && Math.abs(q.y - e.y) < 4 && Math.hypot(q.x - p.x, q.z - p.z) < 16) { b = q; bd = l; } } return b; }
  /* le flair du renard : une grue cachée au loin, sinon une trouvaille à déterrer */
  sniff(e) {
    const g = this.g, w = g.world, p = g.p, r = this.rec('pal_fox'); e.sniff = rr(45, 80); if (g.p.ride || Math.hypot(p.x - e.x, p.z - e.z) > 14) return; if (g.dim === 'over' && g.t - (this.lastC || -999) > 150) { let best = null, bd = 190; for (const k in w.gen.sites) { const s = w.gen.sites[k]; if (!s.crane || g.save.cranes[k]) continue; const D = w.dpos(s.x, s.z); if (!D) continue; const l = Math.hypot(D[0] - p.x, D[1] - p.z); if (l < bd) { bd = l; best = D; } } if (best) { this.lastC = g.t; const a = Math.atan2(best[0] - p.x, -(best[1] - p.z)); g.toast(r.name + ' flaire une grue cachée, ' + ROSE[Math.round((a + 6.2832) / .7854) % 8] + ', à ' + Math.round(bd / 10) * 10 + ' pas.', 'big'); g.sfx('fox', { x: e.x, y: e.y, z: e.z }); e.yaw = Math.atan2(best[0] - e.x, best[1] - e.z); e.happy = 1.5; return; } }
    for (let t = 0; t < 12; t++) { const a = R() * 6.28, l = rr(4, 9), x = Math.floor(e.x + Math.cos(a) * l), z = Math.floor(e.z + Math.sin(a) * l), y = w.surface(x, z); if (Math.abs(y - e.y) > 3 || !['grass', 'dirt', 'sand', 'snow', 'sk_grass', 'env_grass', 'parquet', 'carpet'].includes(blocks[w.get(x, y, z)].key) || blocks[w.get(x, y + 1, z)].solid) continue; e.scent = { x: x + .5, y: y + 1, z: z + .5, t: 0, w: 0 }; g.sfx('fox', { x: e.x, y: e.y, z: e.z, vol: .7 }); return; }
  }
  dig(e, dt, d) {
    const g = this.g, s = e.scent; s.w += dt; const l = Math.hypot(s.x - e.x, s.z - e.z); if (s.w > 14) { e.scent = null; return 0; } if (l > .7) return d.speed * .7; s.t += dt; if (R() < dt * 22) g.dust(s.x, s.y, s.z, g.world.get(Math.floor(s.x), Math.floor(s.y - .5), Math.floor(s.z)), 2); if ((s.d = (s.d || 0) - dt) < 0) { s.d = .28; g.sfx('dig_grass', { x: s.x, y: s.y, z: s.z, vol: .5 }); } if (s.t < 1.6) return 0;
    const deep = g.dim !== 'over', T = [['seeds', 3, 2], ['string', 3, 2], ['graphite', 3, 3], ['feather', 2, 2], ['iron_ingot', deep ? 3 : 2, 1], ['pearl', .5, 1], ['gold_ingot', deep ? 1.4 : .5, 1], ['jade', deep ? .8 : .25, 1], ['mochi', 1, 1], ['page', .6, 1]]; let q = R() * T.reduce((a, b) => a + b[1], 0), f = T[0]; for (const t of T) { q -= t[1]; if (q < 0) { f = t; break; } } e.scent = null; e.happy = 1.4; this.g.save.stats.trouve = (this.g.save.stats.trouve || 0) + 1; if (f[0] === 'page' && g.save.pages.length < 12) g.findPage(); else { const k = f[0] === 'page' ? 'paper' : f[0]; g.ents.drop(k, 1 + (R() * f[2] | 0), s.x, s.y + .2, s.z); } g.sfx('pickup', { x: s.x, y: s.y, z: s.z }); g.event('dig', 1); return 0;
  }
}
