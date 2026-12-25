// Terres Pliées — « Entracte » : la scène et ses projecteurs, la pêche, les sceaux, le mode photo et l'album.
import { T } from './engine.js';
import { el, btn } from './ui.js';
const TP = globalThis.TP, { blocks, B, items, mobs } = TP;
const R = Math.random, rr = (a, b) => a + R() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ====================================================================== */
/* LA SCÈNE : les projecteurs suivent le boss, et il n'est vulnérable qu'éclairé */
/* ====================================================================== */
export const PORTEE = 10.5;   // un projecteur allumé éclaire le boss jusqu'à cette distance
export class Scene {
  constructor(g) { this.g = g; this.L = []; this.t = 0; }
  /* les six projecteurs de la grande scène, là où l'architecte les a posés */
  spots() { const w = this.g.world, s = w.gen && w.gen.sites.th_stage, o = []; if (!s) return o; for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * 6.283, D = w.dpos(Math.round(s.x + Math.cos(a) * 11), Math.round(s.z + Math.sin(a) * 11)); if (D) o.push([Math.floor(D[0]), s.y + 1, Math.floor(D[1])]); } return o; }
  toggle(h) {
    const g = this.g, w = g.world, on = h.id === B.proj; w.set(h.x, h.y, h.z, on ? B.proj_off : B.proj); const o = { x: h.x + .5, y: h.y + .5, z: h.z + .5 }; g.sfx(on ? 'glow_off' : 'proj_on', o); if (!on) this.flash(o.x, o.y, o.z);
  }
  flash(x, y, z, n = 16) { for (let i = 0; i < n; i++) this.g.e.particle(x + rr(-.4, .4), y + rr(-.2, .6), z + rr(-.4, .4), rr(-2, 2), rr(1, 4), rr(-2, 2), [2, 1.7, .9], rr(.06, .13), rr(.4, .9), 2, 1, 1); }
  /* faisceaux : un cône de lumière par projecteur allumé */
  update(dt) {
    const g = this.g, w = g.world; this.t += dt; const s = g.dim === 'theatre' && w.gen.sites.th_stage, D = s && w.dpos(s.x, s.z), near = D && Math.hypot(D[0] - g.p.x, D[1] - g.p.z) < 60; if (!near) { for (const b of this.L) b.m.visible = false; return; }
    const P = this.spots(), e = g.boss && !g.boss.dead ? g.boss : null; while (this.L.length < P.length) { const ge = new T.CylinderGeometry(1.5, .16, 1, 14, 1, true).translate(0, .5, 0).rotateX(Math.PI / 2), m = new T.Mesh(ge, new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uK: { value: 0 }, uT: { value: 0 } }, vertexShader: 'out float vH; out vec3 vN,vV; void main(){ vH=position.z; vec4 q=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-q.xyz); gl_Position=projectionMatrix*q; }', fragmentShader: 'precision highp float; in float vH; in vec3 vN,vV; out vec4 o; uniform float uK,uT; void main(){ float a=pow(abs(dot(normalize(vN),normalize(vV))),1.6)*(1.-vH*.72); a*=(.9+.1*sin(vH*40.-uT*3.))*smoothstep(1.,.6,vH); o=vec4(vec3(1.,.86,.56)*a*uK,a*uK); }' })); m.frustumCulled = false; g.e.scFx.add(m); this.L.push({ m, k: 0, d: new T.Vector3(0, 1, 0) }); }
    this.L.forEach((b, i) => {
      const q = P[i]; if (!q) { b.m.visible = false; return; } const on = w.get(q[0], q[1], q[2]) === B.proj; b.k += ((on ? 1 : 0) - b.k) * Math.min(1, dt * 7); b.m.visible = b.k > .02; if (!b.m.visible) return;
      const x = q[0] + .5, y = q[1] + .75, z = q[2] + .5, hot = e && Math.hypot(e.x - x, e.z - z) < PORTEE, X = hot ? e.x : D[0] + .5, Y = hot ? e.y + e.h * .5 : s.y + 7, Z = hot ? e.z : D[1] + .5; const v = this._v || (this._v = new T.Vector3()); v.set(X - x, Y - y, Z - z); b.d.lerp(v, Math.min(1, dt * 6)); const l = b.d.length(); b.m.position.set(x, y, z); b.m.lookAt(x + b.d.x, y + b.d.y, z + b.d.z); b.m.scale.set(1, 1, l * 1.06); b.m.material.uniforms.uK.value = b.k * (hot ? .42 : .3); b.m.material.uniforms.uT.value = this.t;
    });
  }
  leave() { for (const b of this.L) b.m.visible = false; }
  litBy(e) { return this.spots().filter(q => this.g.world.get(q[0], q[1], q[2]) === B.proj && Math.hypot(q[0] + .5 - e.x, q[2] + .5 - e.z) < PORTEE); }
  /* Ton Ombre : renvoie vrai quand un geste propre à l'Ombre occupe le tour */
  duel(e, dt, ph) {
    const g = this.g, w = g.world, by = this.litBy(e), hl = w.halo; e.lit = by.length > 0 || w.lit(Math.floor(e.x), Math.floor(e.y + 1), Math.floor(e.z)) || hl.r > 0 && Math.hypot(e.x - hl.x, e.z - hl.z) < hl.r + .6; e.litT = e.lit ? (e.litT || 0) + dt : Math.max(0, (e.litT || 0) - dt * 2);
    if (e.lit) { e.vx *= 1 - .22 * Math.min(1, dt * 60); e.vz *= 1 - .22 * Math.min(1, dt * 60); if (R() < dt * 30) g.e.particle(e.x + rr(-.5, .5), e.y + R() * e.h, e.z + rr(-.5, .5), rr(-.4, .4), rr(1, 2.6), rr(-.4, .4), [.09, .06, .16], rr(.14, .3), rr(.5, 1.1), -1); }
    const w0 = e.lit && !by.length && !(hl.r > 0 && Math.hypot(e.x - hl.x, e.z - hl.z) < hl.r + .6);
    if (e.act === 'blow') {
      e.actT -= dt; e.vx *= .85; e.vz *= .85; if (e.actT > e.hitAt && R() < dt * 60) { const a = R() * 6.28; g.e.particle(e.x + Math.cos(a) * 3, e.y + 1.4, e.z + Math.sin(a) * 3, -Math.cos(a) * 3.4, .3, -Math.sin(a) * 3.4, [.10, .07, .20], .22, .7); }
      if (e.actT < e.hitAt && !e.done) { e.done = 1; g.sfx('blow_out', { x: e.x, y: e.y + 1, z: e.z }); g.shake(.5); const L = ph < .35 ? this.spots().filter(q => w.get(q[0], q[1], q[2]) === B.proj) : by; for (const q of L) { w.set(q[0], q[1], q[2], B.proj_off); for (let i = 0; i < 12; i++) g.e.particle(q[0] + .5, q[1] + 1, q[2] + .5, rr(-1.4, 1.4), rr(.6, 2.6), rr(-1.4, 1.4), [.3, .28, .34], rr(.2, .4), rr(.8, 1.6), -.6); } this.torches(e); if (!g.save.seen.blow) { g.save.seen.blow = 1; g.toast('Ton Ombre souffle les projecteurs. Rallume-les !', 'big'); } }
      if (e.actT <= 0) { e.act = null; e.cd = .9; e.litT = 0; } return true;
    }
    if ((by.length || w0) && e.litT > (ph < .35 ? 3.6 : 4.8) && !e.act && !(e.open > 0)) { e.act = 'blow'; e.actT = 1.5; e.hitAt = .75; e.done = 0; e.o.play('slam', { once: true }); return true; }
    if (!e.lit && !g.save.seen.dark && (this.hint = (this.hint || 0) + dt) > 7) { g.save.seen.dark = 1; g.toast('Dans le noir, elle n’a pas de corps. Allume les projecteurs et attire-la dans la lumière.', 'big'); }
    return false;
  }
  torches(e) { // le souffle emporte aussi les torches et les bougies posées autour
    const g = this.g, w = g.world, X = Math.floor(e.x), Y = Math.floor(e.y), Z = Math.floor(e.z); for (let y = Y - 1; y < Y + 5; y++) for (let z = Z - 8; z <= Z + 8; z++) for (let x = X - 8; x <= X + 8; x++) { const b = blocks[w.get(x, y, z)]; if (b.shape !== 'torch' && b.shape !== 'candle') continue; w.set(x, y, z, 0); if (g.mode !== 'creative') g.ents.drop(b.drop || b.key, 1, x + .5, y + .3, z + .5); }
  }
  bravo(e) { // fin d'une grande scène : la salle se lève
    const g = this.g, n = { boss: 9, guardian: 6, midnight: 7, binder: 12, shadow: 14 }[e.type] || 6, k = 'best:' + e.type, s = Math.max(1, Math.round(g.t - e.born)), S = g.save.scenes = g.save.scenes || {}, old = S[k]; S.n = (S.n || 0) + 1; const rec = !old || s < old; if (rec) S[k] = s; g.giveOrDrop('sequin', n); g.sfx('bravo'); this.petals(e.x, e.y, e.z); g.toast('Rideau ! ' + mobs[e.type].name + ', en ' + s + ' s' + (rec && old ? '. Nouveau record' : '') + '. + ' + n + ' paillettes', 'big'); g.event('scene', 1, { mob: e.type }); g.save_();
  }
  petals(x, y, z) { for (let i = 0; i < 70; i++) this.g.e.particle(x + rr(-9, 9), y + rr(7, 12), z + rr(-9, 9), rr(-.6, .6), rr(-1.6, -.4), rr(-.6, .6), R() < .5 ? [1, .28, .34] : R() < .5 ? [1.3, .95, .4] : [1, .92, .86], rr(.1, .2), rr(3, 6), .3); }
  /* le programme : rejouer un grand combat sur scène */
  programme() {
    const g = this.g, U = g.ui, S = g.save.scenes || {}, b = el('div', 'form prog'), W = { boss: 'Le souverain de la rature. Il frappe large, il charge fort.', guardian: 'Il garde une porte qui n’existe plus. Il n’a pas été prévenu.', midnight: 'Léger, rapide, et très mal luné.', binder: 'Il coud le sol. Regarde où tu mets les pieds.', shadow: 'Elle connaît tes gestes. N’oublie pas les projecteurs.' }; if (g.boss && !g.boss.dead) { g.toast('La scène est déjà prise.'); return; }
    b.append(el('p', '', 'La troupe rejoue tes grands combats. On frappe pour de vrai, on tombe pour de faux, et la salle paie en paillettes.'));
    let no = 0; for (const k in W) { if (!g.save.bossDead[k]) { no++; continue; } b.append(el('article', 'qa', el('h3', '', mobs[k].name, S['best:' + k] ? el('small', '', 'record ' + S['best:' + k] + ' s') : null), el('p', '', W[k]), btn('Jouer cette scène', () => { U.close(); this.play(k); }, 'gold'))); } if (no) b.append(el('p', 'hint', (no > 1 ? no + ' autres scènes attendent' : 'Une autre scène attend') + ' que tu les vives pour de bon.'.replace('les', no > 1 ? 'les' : 'la')));
    U.show('prog', U.sheet('Le programme', b, { cls: 'nar' }));
  }
  play(k) { const g = this.g, w = g.world, s = w.gen.sites.th_stage, D = s && w.dpos(s.x, s.z); if (!D) return; g.sfx('coups'); g.toast('Les trois coups…', 'boss'); setTimeout(() => { if (g.state !== 'play' || g.dim !== 'theatre' || g.boss) return; const e = g.ents.add(k, D[0] + .5, s.y + 1.05, D[1] - 7.5, { home: [D[0], D[1]], intro: 2, rep: 1, born: g.t + 2 }); g.sfx('boss_roar', { x: e.x, y: e.y, z: e.z }); g.toast(mobs[k].name, 'boss'); }, 1700); }
}

/* ====================================================================== */
/* LA PÊCHE                                                                 */
/* ====================================================================== */
export class Peche {
  constructor(g) { this.g = g; this.on = null; }
  dom() { if (this.d) return this.d; const d = this.d = el('div', 'peche', el('b'), el('div', 'pt', el('u'), el('i')), el('div', 'pd', el('i')), el('span')); d.t = d.children[1]; d.p = d.children[2].firstChild; this.c = el('div', 'carte'); this.g.ui.H.hud.append(d, this.c); return d; }
  cast(o, d) {
    const g = this.g, h = g.world.ray(o, d, 19, true); if (!h || blocks[h.id].shape !== 'liquid') { g.toast('Vise l’eau, et lance.'); g.sfx('swing', { vol: .5 }); g.swing = 1; return; }
    this.dom(); g.swing = 1; g.sfx('cast'); const G = new T.Group(), oct = (r, y, c) => { const m = new T.Mesh(new T.OctahedronGeometry(r), new T.MeshBasicMaterial({ color: c })); m.position.y = y; m.scale.y = 1.25; G.add(m); return m; }; this.m = [oct(.13, .1, 0xd8432e), oct(.105, .02, 0xfff6e4)];
    const n = 14, ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); const li = new T.Line(ge, new T.LineBasicMaterial({ color: 0xfff6e4, transparent: true, opacity: .85 })); li.frustumCulled = false; g.e.scFx.add(G, li);
    this.on = { st: 'fly', t: 0, x: h.px, y: h.y + 14 / 16, z: h.pz, G, li, n, ink: blocks[h.id].key !== 'water', slot: g.sel }; this.tipAt(this.a = new T.Vector3());
  }
  tipAt(v) { // le bout de la canne tenue en main, ramené dans le monde
    const e = this.g.e, o = this.g.handO && this.g.handO.o, c = e.cam, d = this._d || (this._d = new T.Vector3()); if (!o) return v.set(.6, .5, -1.15).applyMatrix4(c.matrixWorld); o.updateWorldMatrix(true, false); v.set(.262, .96, 0).applyMatrix4(o.matrixWorld).project(e.handCam); v.z = .5; v.unproject(c).sub(c.position).normalize(); c.getWorldDirection(d); return v.multiplyScalar(1.1 / Math.max(.2, v.dot(d))).add(c.position);
  }
  stop(msg) { const o = this.on; if (!o) return; const s = this.g.e.scFx; s.remove(o.G, o.li); o.li.geometry.dispose(); o.li.material.dispose(); for (const m of o.G.children) { m.geometry.dispose(); m.material.dispose(); } this.on = null; this.d.classList.remove('on'); this.g.ui.prompt(null); this.g.useCd = .4; this.g.inp.breaking = false; if (msg) this.g.toast(msg); }
  pick() { // qui mord ? selon l'eau, l'heure et la chance
    const g = this.g, w = g.world, F = TP.fish, b = w.biome(this.on.x, this.on.z), n = g.night > .5, luck = g.seal() === 'chance', L = []; let s = 0; const add = (k, v) => { L.push([k, v]); s += v; };
    for (const k in F) { const f = F[k]; if (this.on.ink ? !['silure', 'luciole', 'lune'].includes(k) : g.dim !== 'over' || f.where && !f.where.includes(b) && !(b === 'beach' && f.where.includes('ocean')) || f.night === 1 && !n || f.night === -1 && n) continue; let v = f.rare; if (luck) v = Math.pow(v, .55) * 1.6; if (g.rain > .4) v *= f.rare < 4 ? 1.7 : 1; add(k, v); }
    add('!relic_boot', luck ? .8 : 1.8); add('!string', 1); if (this.on.ink) add('!ink_sac', 3); if (g.save.thGate) add('!sequin', luck ? 3 : 1.6); let q = R() * s; for (const [k, v] of L) if ((q -= v) < 0) return k; return 'gardon';
  }
  /* un tour de pêche ; vrai si la canne occupe les mains */
  tick(dt, it) {
    const o = this.on, g = this.g, { inp, p } = g; if (!o) return false; const F = TP.fish; if (!it || it.kind !== 'rod' || g.sel !== o.slot  || Math.hypot(p.x - o.x, p.z - o.z) > 24 || !g.world.liquidAt(o.x, o.y - .3, o.z)) { this.stop(); return false; }
    const kf = inp.k.has('KeyF'), pose = inp.touching && !this.tc, click = inp.tap || kf && !this.fk || !inp.touch && (inp.useEdge !== g.seenUse || inp.hitEdge !== g.seenHit), edge = click || o.st === 'bite' && pose; this.fk = kf; this.tc = inp.touching; inp.tap = false; inp.aim = null; inp.wheel = 0; g.seenUse = inp.useEdge; g.seenHit = inp.hitEdge; g.aimE = g.hit = g.brk = null; const hold = inp.using || inp.breaking || inp.touching || this.fk; o.t += dt; const e = g.e, D = this.d;
    if (o.st === 'fly') { g.ui.prompt(null); if (o.t > .55) { o.st = 'wait'; o.t = 0; o.wait = rr(3, 9) * (g.rain > .4 ? .65 : 1); g.sfx('plop', { x: o.x, y: o.y, z: o.z }); this.ring(o, 10); } }
    else if (o.st === 'wait') { g.ui.prompt([g.inp.touch ? 'Attends que ça morde' : 'Attends que ça morde. Clic : ramener', 'rod']); if (R() < dt * .9) this.ring(o, 3); if (o.wait - o.t < 1.6 && !o.nib) { o.nib = 1; o.dip = .3; g.sfx('plop', { x: o.x, y: o.y, z: o.z, vol: .35, pitch: 1.4 }); } if (edge && o.t > .3) { g.swing = 1; g.sfx('swing', { vol: .4 }); this.stop(); return true; } if (o.t > o.wait) { o.st = 'bite'; o.t = 0; o.dip = 1; o.k = this.pick(); g.sfx('bite', { x: o.x, y: o.y, z: o.z }); this.ring(o, 14); } }
    else if (o.st === 'bite') {
      g.ui.prompt([g.inp.touch ? 'Ferre !' : 'Ferre ! Clique', 'rod']); if (R() < dt * 14) this.ring(o, 3); if (edge) { g.swing = 1; if (o.k[0] === '!') { this.junk(o); return true; } const f = F[o.k], q = Math.pow(R(), g.seal() === 'chance' ? 1.25 : 1.9); o.cm = Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * q); o.f = f.force * (.8 + q * .5); o.st = 'fight'; o.t = 0; o.ten = .35; o.d = 1; o.pu = 0; o.pt = rr(.5, 1); o.sl = 0; g.sfx('reel'); D.classList.add('on'); D.firstChild.textContent = 'Ça tire !'; D.lastChild.textContent = g.inp.touch ? 'Garde le doigt posé pour ramener, lâche quand il tire' : 'Maintiens le clic pour ramener, lâche quand il tire'; }
      else if (o.t > 1.15) { o.st = 'wait'; o.t = 0; o.nib = 0; o.wait = rr(3, 7); g.toast('Trop tard, il est reparti.'); }
    } else if (o.st === 'fight') {
      g.ui.prompt(null);
      if ((o.pt -= dt) < 0) { o.pu = o.pu ? 0 : 1; o.pt = o.pu ? rr(.5, .95) + o.f * .17 : rr(1.2, 2.2); if (o.pu) { g.sfx('splash', { x: o.x, y: o.y, z: o.z, vol: .5 }); this.ring(o, 12); o.a = R() * 6.28; } }
      const k = o.f; if (hold) { o.d -= dt * .29 / (.62 + k * .46) * (o.pu ? .2 : 1); o.ten += dt * (o.pu ? .5 + k * .36 : .17 + k * .05); if ((o.rs = (o.rs || 0) - dt) < 0) { o.rs = .16; g.sfx('reel', { vol: .35, pitch: .8 + o.ten * .7 }); } } else { o.ten -= dt * .75; o.d = Math.min(1.1, o.d + dt * (o.pu ? .03 * k : .008)); }
      o.ten = clamp(o.ten, 0, 1.05); o.sl = o.ten < .03 ? o.sl + dt : 0; o.dip = o.pu ? 1 : .35; const wob = .8 * Math.sin(o.t * 2.3); if (o.pu) { const X = o.x + Math.cos(o.a) * dt * 2.2, Z = o.z + Math.sin(o.a) * dt * 2.2; if (g.world.liquidAt(X, o.y - .3, Z) && Math.hypot(X - p.x, Z - p.z) < 22) { o.x = X; o.z = Z; } else o.a += 2; } else if (hold) { const l = Math.hypot(p.x - o.x, p.z - o.z) || 1, q = dt * 1.1, X = o.x + ((p.x - o.x) / l + wob * .3) * q, Z = o.z + ((p.z - o.z) / l - wob * .3) * q; if (l > 2.5 && g.world.liquidAt(X, o.y - .3, Z)) { o.x = X; o.z = Z; } }
      D.t.lastChild.style.width = Math.min(1, o.ten) * 100 + '%'; D.t.className = 'pt' + (o.ten > .82 ? ' hot' : o.pu ? ' pull' : ''); D.p.style.width = clamp(1 - o.d, 0, 1) * 100 + '%'; const s = o.pu ? 'Il tire, lâche !' : 'Ramène !'; if (D.s !== s) { D.s = D.firstChild.textContent = s; D.classList.toggle('pu', !!o.pu); }
      if (o.ten >= 1) { g.sfx('snap'); g.wear(3); this.stop('La ligne a cassé. Il était gros comme ça.'); return true; } if (o.sl > 2.4) { this.stop('Trop de mou : il s’est décroché.'); return true; } if (o.d <= 0) { this.land(o); return true; }
    }
    this.draw(dt); return true;
  }
  ring(o, n) { for (let i = 0; i < n; i++) { const a = R() * 6.28; this.g.e.particle(o.x + Math.cos(a) * .2, o.y + .02, o.z + Math.sin(a) * .2, Math.cos(a) * rr(.4, 1.4), rr(.6, 2.4) * (n > 5 ? 1 : .4), Math.sin(a) * rr(.4, 1.4), [.85, .97, 1], rr(.05, .1), rr(.3, .7), 7); } }
  draw(dt) {
    const o = this.on, g = this.g, a = this.tipAt(this._a || (this._a = new T.Vector3())), b = this._b || (this._b = new T.Vector3()); if (!o) return; o.dp = (o.dp || 0) + ((o.dip || 0) - (o.dp || 0)) * Math.min(1, dt * 12); if (o.st === 'wait') o.dip = 0; b.set(o.x, o.y + Math.sin(g.t * 2.2) * .025 - o.dp * .2, o.z); if (o.st === 'fly') { const k = Math.min(1, o.t / .55); b.lerpVectors(this.a, b, k); b.y += Math.sin(k * Math.PI) * 2.2; } o.G.position.copy(b); o.G.rotation.set(Math.sin(g.t * 1.7) * .16 + o.dp * .5, 0, Math.cos(g.t * 1.3) * .16); const L = g.world.light(o.x, o.y + .6, o.z), l = clamp(L[0] * (1 - g.night * .8) + L[1] * .8, .2, 1); this.m[0].material.color.setRGB(.85 * l, .22 * l, .14 * l); this.m[1].material.color.setRGB(l, .95 * l, .86 * l); o.li.material.color.setRGB(l, .96 * l, .9 * l);
    const P = o.li.geometry.attributes.position, sag = o.st === 'fight' ? .5 * (1 - o.ten) : o.st === 'bite' ? .15 : .9, len = a.distanceTo(b); for (let i = 0; i < o.n; i++) { const k = i / (o.n - 1); P.setXYZ(i, a.x + (b.x - a.x) * k, Math.max(o.st === 'fly' ? -99 : Math.min(a.y, o.y + .03), a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * sag * Math.min(1.6, len * .13)) + (i === o.n - 1 ? .2 : 0), a.z + (b.z - a.z) * k); } P.needsUpdate = true;
  }
  junk(o) { const g = this.g, k = o.k.slice(1), n = k === 'sequin' ? 2 + (R() * 3 | 0) : k === 'relic_boot' ? 1 : 2; this.fling(o); g.giveOrDrop(k, n); g.wear(1); g.sfx('splash', { vol: .6 }); this.card(k, k === 'relic_boot' ? 'Une botte. Encore.' : items[k].name + ' × ' + n, k === 'relic_boot' ? 'Pointure inconnue, humeur aussi.' : 'La rivière rend ce qu’on lui prête.'); g.event('collect', 1, { item: k }); this.stop(); }
  fling(o) { const g = this.g; this.ring(o, 22); g.swing = 1; }
  land(o) {
    const g = this.g, k = 'fish_' + o.k, f = TP.fish[o.k], F = g.save.fish = g.save.fish || {}, r = F[o.k], nw = !r, rec = r && o.cm > r.max; F[o.k] = { n: (r ? r.n : 0) + 1, max: Math.max(r ? r.max : 0, o.cm) }; this.fling(o); g.sfx('splash', { x: o.x, y: o.y, z: o.z }); g.sfx(nw || rec ? 'quest_done' : 'pickup', { vol: .7 }); g.giveOrDrop(k, 1); g.wear(1); g.hunger(.2); this.card(k, f.name, o.cm + ' cm' + (nw ? ' · nouvelle espèce' : rec ? ' · record battu' : ''), nw ? f.text : ''); g.event('fish', 1, { item: k }); g.event('especes', 1); g.event('collect', 1, { item: k }); this.stop();
  }
  card(k, a, b, c) { const d = this.c; d.replaceChildren(this.g.ui.icon(k, 'xl'), el('div', '', el('h3', '', a), el('p', '', b), c ? el('p', 'hint', c) : null)); d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); clearTimeout(this.ct); this.ct = setTimeout(() => d.classList.remove('on'), c ? 5200 : 3200); }
  /* page du carnet */
  page() {
    const g = this.g, S = g.save.fish || {}, F = TP.fish, ks = Object.keys(F), n = ks.filter(k => S[k]).length, W = { plains: 'plaines', cherry: 'cerisiers', bamboo: 'bambous', autumn: 'érables', peaks: 'pics', marsh: 'marais', ocean: 'mer', desert: 'dunes', cliffs: 'falaises' };
    return [el('p', 'hint', n ? n + ' espèce' + (n > 1 ? 's' : '') + ' sur ' + ks.length : 'Une canne à la table, un peu d’eau, beaucoup de patience.'), el('div', 'viv', ks.map(k => { const f = F[k], s = S[k]; return el('article', 'po' + (s ? '' : ' no'), g.ui.icon('fish_' + k, 'xl'), el('h3', '', s ? f.name : '…'), el('p', '', s ? 'Record ' + s.max + ' cm · ' + s.n + ' prise' + (s.n > 1 ? 's' : '') : (f.where ? f.where.map(q => W[q] || q).join(', ') : 'partout') + (f.night === 1 ? ', la nuit' : f.night === -1 ? ', le jour' : '')), s ? el('p', 'hint', f.text) : null); }))];
  }
}

/* ====================================================================== */
/* LA PRESSE À SCEAUX                                                       */
/* ====================================================================== */
export class Presse {
  constructor(g) { this.g = g; }
  kind(it) { return it.kind === 'armor' ? 'armor' : it.kind === 'rod' ? 'rod' : it.kind === 'tool' ? it.tool : ''; }
  can(s) { if (!s) return []; const k = this.kind(items[s.k]); return TP.seals.filter(q => q && q.on.includes(k)); }
  open(i) {
    const g = this.g, U = g.ui, L = [], own = (s, w) => { if (this.can(s).length) L.push([s, w]); }; own(g.armor, 'armor'); g.inv.forEach((s, j) => own(s, j)); const cur = L.find(q => q[1] === i) || L.find(q => q[1] === g.sel) || L[0], b = el('div', 'press');
    if (!cur) { b.append(el('p', '', 'La presse attend un outil, une épée, une canne ou une armure. Reviens avec quelque chose à marquer.')); U.show('press', U.sheet('Presse à sceaux', b, { cls: 'nar' })); return; }
    const left = el('div', 'pl'), right = el('div', 'pr'), [s, w] = cur, now = TP.sealOf(s.d); for (const [q, j] of L) { const c = U.slot(); U.paint(c, q); if (j === w) c.classList.add('sel'); c.addEventListener('click', () => this.open(j)); left.append(c); }
    right.append(el('h3', '', items[s.k].name), el('p', 'hint', now ? now.name + '. ' + now.text + ' Un nouveau sceau le remplacera.' : 'Un seul sceau par objet. Choisis bien, ou change d’avis plus tard.'));
    for (const q of this.can(s)) { const ok = g.mode === 'creative' || Object.keys(q.cost).every(k => g.count(k) >= q.cost[k]), c = el('div', 'co', Object.keys(q.cost).map(k => { const e = el('span', g.count(k) >= q.cost[k] || g.mode === 'creative' ? '' : 'no', U.icon(k, 'sm'), Math.min(g.count(k), 99) + ' / ' + q.cost[k]); e.title = items[k].name; return e; })), m = el('i', 'cire'); m.style.background = q.col; const is = now && now.id === q.id; right.append(el('article', 'qa', el('h3', '', m, q.name), el('p', '', q.text), c, is ? el('p', 'hint', 'Déjà apposé') : btn('Apposer', () => this.stamp(s, q, w), ok ? 'gold' : 'line off'))); }
    b.append(left, right); U.show('press', U.sheet('Presse à sceaux', b, { cls: 'mid' })); void L;
  }
  stamp(s, q, w) {
    const g = this.g; if (g.mode !== 'creative' && !Object.keys(q.cost).every(k => g.count(k) >= q.cost[k])) { g.sfx('error'); const k = Object.keys(q.cost).find(z => g.count(z) < q.cost[z]); g.toast('Il manque : ' + items[k].name + '.'); return; } if (g.mode !== 'creative') for (const k in q.cost) g.take(k, q.cost[k]);
    const it = items[s.k], left = it.dur ? Math.max(1, TP.wearOf(s.d) ?? it.dur) : 0; s.d = left + q.id / 100; g.sfx('seal'); g.shake(.25); const p = g.p, d = p.look(); for (let i = 0; i < 22; i++) g.e.particle(p.x + d.x * 1.6, p.eyeY - .5, p.z + d.z * 1.6, rr(-2, 2), rr(.5, 3), rr(-2, 2), [1.3, .3, .22], rr(.05, .12), rr(.4, .9), 6, 1, 1); g.save.stats.seals = (g.save.stats.seals || 0) + 1; g.toast(q.name + ' : ' + it.name + ' est marqué' + (/^(Une|La|Hache|Pelle|Pioche|Épée|Lame|Houe|Canne|Tunique|Armure|Cape)/.test(it.name) ? 'e' : '') + '.', 'big'); g.event('seal', 1, { item: s.k }); g.ui.refresh(); this.open(w);
  }
}

/* ====================================================================== */
/* L'ALBUM : photos rangées sur cet appareil                                */
/* ====================================================================== */
const mem = []; let dbp = null;
const db = () => dbp || (dbp = new Promise((ok) => { const t = setTimeout(() => ok(null), 3000); try { const r = indexedDB.open('terres-pliees-album', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }); r.onsuccess = () => { clearTimeout(t); const d = r.result; d.onclose = d.onversionchange = () => { dbp = null; }; ok(d); }; r.onerror = () => { clearTimeout(t); ok(null); }; } catch (e) { clearTimeout(t); ok(null); } }));
const tx = async (mode, f) => { const d = await db(); if (!d) throw new Error('album indisponible'); return new Promise((ok, ko) => { const t = d.transaction('photos', mode), r = f(t.objectStore('photos')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ko(t.error || new Error('annulé')); }); };
export const Album = {
  max: 60,
  async list() { let a = []; try { a = await tx('readonly', s => s.getAll()); } catch (e) { /* stockage refusé */ } return a.concat(mem.filter(m => !a.some(q => q.id === m.id))).sort((p, q) => q.id - p.id); },
  async add(o) { const L = await this.list(); if (L.length >= this.max) return -1; try { await tx('readwrite', s => s.put(o)); } catch (e) { mem.push(o); } return L.length + 1; },
  async del(id) { const i = mem.findIndex(m => m.id === id); if (i >= 0) mem.splice(i, 1); try { await tx('readwrite', s => s.delete(id)); } catch (e) { /* rien */ } },
};
let saver; const downloads = () => saver || (saver = (async () => { try { return globalThis.claude && claude.use ? await claude.use('downloads') : null; } catch (e) { return null; } })());

/* ====================================================================== */
/* LE MODE PHOTO                                                            */
/* ====================================================================== */
const I3 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], FILTRES = {
  aucun: ['Naturel', I3], sepia: ['Vieux carnet', [.42, .62, .16, .02, .34, .56, .14, .0, .24, .42, .12, -.02]], encre: ['Encre de Chine', [.45, .95, .18, -.16, .45, .95, .18, -.16, .45, .95, .18, -.13]], bleu: ['Cyanotype', [.20, .44, .08, -.02, .26, .58, .14, .04, .22, .50, .34, .20]], aube: ['Aube', [1.10, .10, 0, .02, .04, .98, .02, 0, 0, .06, .84, .02]], theatre: ['Projecteur', [1.28, .06, 0, -.06, .10, 1.06, 0, -.07, .08, .02, .80, -.04]],
};
export class Photo {
  constructor(g) { this.g = g; this.on = false; this.f = 'aucun'; this.cadre = true; this.flou = false; this.moi = true; }
  enter() {
    const g = this.g, p = g.p; if (this.on || g.state !== 'play' || !p.alive || g.flight || g.world.fold || g.talking) return; if (g.peche.on) g.peche.stop(); this.on = true; g.hit = g.aimE = g.brk = g.foldSel = null; const c = this.c = { x: p.x, y: p.eyeY, z: p.z, yaw: p.yaw, pitch: p.pitch, roll: 0, fov: 60 }; this.o0 = [p.x, p.eyeY, p.z]; this.v = [0, 0, 0]; this.keys = new Set();
    // on recule d'abord un peu, pour se voir dans le décor
    const d = p.look(), w = g.world, h = w.ray({ x: p.x, y: p.eyeY, z: p.z }, { x: -d.x, y: .2, z: -d.z }, 3.6), back = h ? Math.max(0, h.t - .5) : 3.2; c.x -= d.x * back; c.z -= d.z * back; c.y += back * .2; this.figure(); this.node(); g.sfx('photo_on');
  }
  figure() { // ta silhouette de voyageur, posée là où tu te tiens
    const g = this.g, o = g.models.spawn('villager_a'), p = g.p, E = g.e.EU; o.g.position.set(p.x, p.y, p.z); o.g.rotation.y = p.yaw + Math.PI; o.play('idle'); for (const q of o.mesh) q.onBeforeRender = () => { const L = g.world.light(p.x, p.eyeY, p.z); E.uL.value.set(L[0], L[1]); E.uTint.value.set(.28, .42, .62); E.uFlash.value.set(0, 0, 0, 1); g.e.mEnt.uniformsNeedUpdate = true; }; g.e.scEnt.add(o.g); this.o = o;
  }
  node() {
    const g = this.g, U = g.ui, t = g.inp.touch, v = el('div', 'phv'), n = el('div', 'phn'); const range = (nm, a, b, s, val, f) => { const i = el('input'); i.type = 'range'; i.min = a; i.max = b; i.step = s; i.value = val; i.setAttribute('aria-label', nm); i.addEventListener('input', () => f(+i.value)); return el('label', '', el('span', '', nm), i); }; const tog = (nm, k, f) => { const b = btn(nm, () => { this[k] = !this[k]; b.classList.toggle('gold', this[k]); b.setAttribute('aria-pressed', this[k]); if (f) f(); }, this[k] ? 'gold' : ''); b.setAttribute('aria-pressed', this[k]); return b; };
    this.zoom = range('Zoom', 18, 100, 1, this.c.fov, (x) => { this.c.fov = 118 - x; }); this.zoom.lastChild.value = 118 - this.c.fov; const fl = el('div', 'phf', Object.keys(FILTRES).map(k => { const b = btn(FILTRES[k][0], () => { this.f = k; for (const q of fl.children) q.classList.toggle('gold', q === b); this.look(); }, k === this.f ? 'gold' : ''); return b; }));
    const info = this.info = el('span', 'hint', t ? 'Glisse pour tourner, pince pour zoomer.' : 'Glisse pour tourner, ZQSD pour voler, espace et Maj pour monter et descendre, Entrée pour photographier.');
    const mv = el('div', 'phm'); for (const [ic, k, nm] of [['↑', 'KeyW', 'Avancer'], ['↓', 'KeyS', 'Reculer'], ['←', 'KeyA', 'À gauche'], ['→', 'KeyD', 'À droite'], ['⤒', 'Space', 'Monter'], ['⤓', 'ShiftLeft', 'Descendre']]) { const b = el('button', 'b', ic); b.type = 'button'; b.setAttribute('aria-label', nm); b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.keys.add(k); }); for (const x of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(x, () => this.keys.delete(k)); mv.append(b); }
    const shot = this.shot = btn('Photographier', () => this.take(), 'gold big'); n.append(v, mv, el('div', 'php', fl, el('div', 'phr', this.zoom, range('Penché', -30, 30, 1, 0, (x) => { this.c.roll = x * Math.PI / 180; })), el('div', 'row', tog('Cadre', 'cadre'), g.e.postOn ? tog('Maquette', 'flou') : null, tog('Moi', 'moi'), shot, btn('Quitter', () => this.exit(), '')), info));
    const P = new Map(); v.addEventListener('pointerdown', (e) => { P.set(e.pointerId, [e.clientX, e.clientY]); try { v.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } }); const up = (e) => P.delete(e.pointerId); v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up); v.addEventListener('wheel', (e) => { this.setFov(this.c.fov + Math.sign(e.deltaY) * 3); }, { passive: true });
    v.addEventListener('pointermove', (e) => { const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; if (P.size > 1) { const o = [...P].find(([i]) => i !== e.pointerId)[1], a = Math.hypot(q[0] - o[0], q[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]); if (a > 10) this.setFov(this.c.fov * a / b); } else { const s = .0042 * this.c.fov / 60; this.c.yaw += dx * s; this.c.pitch = clamp(this.c.pitch + dy * s, -1.55, 1.55); } q[0] = e.clientX; q[1] = e.clientY; });
    U.show('photo', n, { pause: true, cls: 'photo', closable: false, onClose: () => this.leave() }); U.root.classList.add('shoot'); this.look();
  }
  setFov(v) { this.c.fov = clamp(v, 18, 100); this.zoom.lastChild.value = 118 - this.c.fov; }
  look() { // aperçu du filtre directement sur l'image
    const cv = this.g.cv; if (!this.svg) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', 0); s.setAttribute('height', 0); s.style.position = 'absolute'; for (const k in FILTRES) { const M = FILTRES[k][1], f = document.createElementNS(s.namespaceURI, 'filter'), m = document.createElementNS(s.namespaceURI, 'feColorMatrix'); f.id = 'ph-' + k; f.setAttribute('color-interpolation-filters', 'sRGB'); m.setAttribute('type', 'matrix'); m.setAttribute('values', [0, 1, 2].map(i => [M[i * 4], M[i * 4 + 1], M[i * 4 + 2], 0, M[i * 4 + 3]].join(' ')).join(' ') + ' 0 0 0 1 0'); f.append(m); s.append(f); } document.body.append(s); this.svg = s; } cv.style.filter = this.on && this.f !== 'aucun' ? 'url(#ph-' + this.f + ')' : '';
  }
  key(c) { if (!this.on) return false; if (c === 'Escape' || c === 'KeyO') this.exit(); else if (c === 'Enter') this.take(); return true; }
  exit() { if (this.on) this.g.ui.close(); }
  leave() { if (!this.on) return; const g = this.g; this.on = false; this.look(); g.ui.root.classList.remove('shoot'); if (this.o) { g.e.scEnt.remove(this.o.g); for (const m of this.o.mesh) if (m.skeleton) m.skeleton.dispose(); this.o = null; } g.e.cam.rotation.z = 0; }
  /* caméra libre, retenue à portée de marche */
  cam(cam, dt) {
    const c = this.c, g = this.g, K = this.keys, has = (...k) => k.some(q => K.has(q) || g.inp.k.has(q)); const f = (has('KeyW', 'ArrowUp') ? 1 : 0) - (has('KeyS', 'ArrowDown') ? 1 : 0), r = (has('KeyD', 'ArrowRight') ? 1 : 0) - (has('KeyA', 'ArrowLeft') ? 1 : 0), u = (has('Space', 'KeyE') ? 1 : 0) - (has('ShiftLeft', 'ShiftRight', 'KeyQ') ? 1 : 0), cp = Math.cos(c.pitch), D = [-Math.sin(c.yaw) * cp, Math.sin(c.pitch), -Math.cos(c.yaw) * cp], S = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)], sp = 5.5, k = 1 - Math.exp(-dt * 9);
    for (let i = 0; i < 3; i++) this.v[i] += ((D[i] * f + S[i] * r + (i === 1 ? u : 0)) * sp - this.v[i]) * k; const q = [c.x, c.y, c.z], w = g.world, free = (x, y, z) => !TP.OP[w.get(Math.floor(x), Math.floor(y), Math.floor(z))]; const inside = !free(...q); for (let i = 0; i < 3; i++) { const o = q[i]; q[i] += this.v[i] * dt; const m = .22 * Math.sign(this.v[i]), t = [...q]; t[i] += m; if (!inside && !free(...t) || Math.hypot(q[0] - this.o0[0], q[1] - this.o0[1], q[2] - this.o0[2]) > 26) { q[i] = o; this.v[i] = 0; } } [c.x, c.y, c.z] = q;
    cam.position.set(c.x, c.y, c.z); cam.rotation.set(c.pitch, c.yaw, c.roll, 'YXZ'); if (Math.abs(cam.fov - c.fov) > .02) { cam.fov = c.fov; cam.updateProjectionMatrix(); } if (this.o) { this.o.g.visible = this.moi && Math.hypot(c.x - this.o0[0], c.y - this.o0[1], c.z - this.o0[2]) > 1.1; this.o.tick(dt); } if (this.flou && g.e.postOn) g.e.post.dof = 1;
  }
  async take() {
    if (this.busy) return; this.busy = true; const g = this.g, e = g.e, cv = g.cv, q0 = e.quality.scale; this.shot.disabled = true; try {
      // un tirage net, même si le jeu avait baissé la résolution
      e.quality.scale = 1; e.resize(); e.cam.fov = this.c.fov; e.cam.updateProjectionMatrix(); this.cam(e.cam, 0); e.render({ hand: false }); const W = Math.min(1920, cv.width), H = Math.round(W * cv.height / cv.width), a = document.createElement('canvas'); a.width = W; a.height = H; const x = a.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, W, H); e.quality.scale = q0; e.resize(); e.cam.fov = this.c.fov; e.cam.updateProjectionMatrix();
      if (this.f !== 'aucun') { const M = FILTRES[this.f][1], d = x.getImageData(0, 0, W, H), P = d.data; for (let i = 0; i < P.length; i += 4) { const r = P[i], v = P[i + 1], b = P[i + 2]; P[i] = r * M[0] + v * M[1] + b * M[2] + 255 * M[3]; P[i + 1] = r * M[4] + v * M[5] + b * M[6] + 255 * M[7]; P[i + 2] = r * M[8] + v * M[9] + b * M[10] + 255 * M[11]; } x.putImageData(d, 0, 0); }
      const lieu = this.lieu(), out = this.cadre ? this.border(a, lieu) : a, blob = await new Promise(ok => out.toBlob(ok, 'image/jpeg', .9)); if (!blob) throw new Error('image vide'); g.sfx('photo'); const fl = el('div', 'phl'); g.ui.root.append(fl); setTimeout(() => fl.remove(), 600); const n = await Album.add({ id: Date.now(), world: g.meta.name, wid: g.meta.id, day: g.day, lieu, w: out.width, h: out.height, blob }); this.info.textContent = n < 0 ? 'L’album est plein : ' + Album.max + ' photos. Fais un peu de place dans le carnet.' : 'Rangée dans l’album du carnet (' + n + ' / ' + Album.max + ').'; if (n > 0) { g.save.stats.photos = (g.save.stats.photos || 0) + 1; g.event('photo', 1, { site: g.siteNear(14) }); }
    } catch (err) { console.warn('photo', err); e.quality.scale = q0; e.resize(); this.info.textContent = 'La photo n’a pas pris. Essaie encore.'; } this.busy = false; this.shot.disabled = false;
  }
  lieu() { const g = this.g, s = g.siteNear(4), P = s && g.story.places[s], b = TP.biomes[g.world.biome(this.c.x, this.c.z)]; return (P && P.name) || (b && b.name) || g.meta.name; }
  border(a, lieu) { // marge de papier, pli léger et légende
    const m = Math.round(Math.min(a.width, a.height) * .045), b = Math.round(m * 2.5), c = document.createElement('canvas'); c.width = a.width + m * 2; c.height = a.height + m + b; const x = c.getContext('2d'), W = c.width, H = c.height; x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ffffff'); g.addColorStop(.499, '#f4f1e8'); g.addColorStop(.501, '#fdfcf7'); g.addColorStop(1, '#efeadd'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.shadowColor = '#1d2a5240'; x.shadowBlur = m * .3; x.shadowOffsetY = m * .08; x.drawImage(a, m, m); x.shadowColor = 'transparent';
    const f = m * 1.05; x.fillStyle = '#e4dfd0'; x.beginPath(); x.moveTo(W - f, 0); x.lineTo(W, f); x.lineTo(W - f, f); x.fill(); x.clearRect(0, 0, 0, 0); x.fillStyle = '#d8432e'; x.fillRect(m, H - b * .62, m * .5, m * .5); x.fillStyle = '#1d2a52'; x.font = '600 ' + Math.round(b * .34) + 'px "Klee One", serif'; x.textBaseline = 'middle'; x.fillText(lieu, m * 1.85, H - b * .5, W * .6); x.fillStyle = '#56618a'; x.font = '400 ' + Math.round(b * .25) + 'px "Klee One", serif'; x.textAlign = 'right'; x.fillText(this.g.meta.name + ' · jour ' + this.g.day, W - m, H - b * .49, W * .34); return c;
  }
  /* onglet Album du carnet */
  page() {
    const g = this.g, box = el('div', 'alb'), hint = el('p', 'hint', 'On ouvre l’album…'), urls = []; const fill = async () => { const L = await Album.list(); if (!box.isConnected) return; box.replaceChildren(); hint.textContent = L.length ? L.length + ' photo' + (L.length > 1 ? 's' : '') + ' sur ' + Album.max + ', gardées sur cet appareil.' : 'Encore aucune photo. ' + (g.inp.touch ? 'Pause, puis « Mode photo ».' : 'Touche O pour ouvrir le mode photo.'); for (const p of L) { const u = URL.createObjectURL(p.blob); urls.push(u); const im = el('img'); im.src = u; im.alt = p.lieu + ', jour ' + p.day; im.loading = 'lazy'; const b = el('button', 'ph', im, el('span', '', p.lieu)); b.type = 'button'; b.addEventListener('click', () => this.view(p, u)); box.append(b); } }; setTimeout(fill, 0); setTimeout(() => { const t = setInterval(() => { if (!box.isConnected && g.ui.open !== 'photo1') { clearInterval(t); urls.forEach(u => URL.revokeObjectURL(u)); } }, 1500); }, 1500);
    return [el('div', 'row', btn('Mode photo', () => { g.ui.close(); this.enter(); }, 'gold'), hint), box];
  }
  async view(p, u) {
    const g = this.g, U = g.ui, im = el('img', 'big'); im.src = u; im.alt = p.lieu; const row = el('div', 'row', btn('Retour à l’album', () => U.journal('f'), 'gold')), b = el('div', 'phb', im, el('p', '', p.lieu + ' · ' + p.world + ', jour ' + p.day), row); const del = btn('Jeter', async () => { if (!del.ok) { del.ok = 1; del.textContent = 'Jeter pour de bon ?'; return; } await Album.del(p.id); U.journal('f'); }, 'line'); row.append(del); U.show('photo1', U.sheet(p.lieu, b, { cls: 'wide' }), { pause: true, onClose: () => { } });
    const D = await downloads(); if (D && row.isConnected) { const s = btn('Enregistrer l’image', async () => { try { await D.save({ filename: 'terres-pliees-jour-' + p.day + '-' + p.id + '.jpg', data: p.blob }); s.textContent = 'Enregistrée'; } catch (e) { s.textContent = 'Enregistrement annulé'; } }, ''); row.insertBefore(s, del); }
  }
}
