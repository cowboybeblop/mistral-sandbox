// Terres Pliées — tables de données partagées (page principale + worker).
// Script classique : tout est rangé dans l'objet global TP.
(function (g) {
  'use strict';
  const TP = g.TP = g.TP || {};
  TP.H = 128;            // hauteur du monde
  TP.CS = 16;            // côté d'un tronçon
  TP.SEA = 48;           // niveau de la mer
  TP.VERSION = 1;

  /* ------------------------------------------------------------------ */
  /* BLOCS                                                               */
  /* ------------------------------------------------------------------ */
  // B(id, clé, nom, textures, options)
  // textures : 'nom' ou [dessus, côté, dessous]
  // options  : shape, hard (secondes à la main), tool, lvl (palier exigé), drop, light, snd, tint, opaque
  const blocks = [];
  const byKey = {};
  function B(id, key, name, tex, o = {}) {
    const t = Array.isArray(tex) ? tex : [tex, tex, tex];
    const shape = o.shape || 'cube';
    const cube = shape === 'cube';
    const b = {
      id, key, name, tex: t, shape,
      hard: o.hard ?? 1, tool: o.tool || null, lvl: o.lvl || 0,
      drop: o.drop === undefined ? key : o.drop, dropN: o.dropN || 1,
      light: o.light || 0, snd: o.snd || 'stone', tint: o.tint || 0,
      opaque: o.opaque ?? cube, solid: o.solid ?? !['cross', 'torch', 'liquid', 'none', 'ladder', 'portal'].includes(shape),
      cutout: !!o.cutout, dir: o.dir ?? 0, base: o.base || key, replace: !!o.replace,
      hidden: !!o.hidden, extra: o.extra || null, wave: o.wave || 0, aqua: o.aqua || 0, blend: !!o.blend, half: o.half || 0, open: !!o.open,
      use: o.use || null, burn: o.burn || 0,
      phase: o.phase || 0, climb: !!o.climb, pend: !!o.pend || !!o.climb || key === 'star_hang',   // phase : 1 n'existe que dans le noir, 2 n'existe qu'à la lumière
    };
    blocks[id] = b; byKey[key] = b;
    return b;
  }
  B(0, 'air', 'Air', 'stone', { shape: 'none', opaque: false, solid: false, drop: null, replace: true, hidden: true });
  B(1, 'grass', 'Herbe de washi', ['grass_top', 'grass_side', 'dirt_top'], { hard: .7, tool: 'shovel', drop: 'dirt', snd: 'grass', tint: 1 });
  B(2, 'dirt', 'Terre de pulpe', ['dirt_top', 'dirt', 'dirt_top'], { hard: .6, tool: 'shovel', snd: 'grass' });
  B(3, 'stone', 'Pierre pressée', 'stone', { hard: 2.8, tool: 'pick', lvl: 1, drop: 'cobble' });
  B(4, 'cobble', 'Galets pressés', 'cobble', { hard: 2.8, tool: 'pick', lvl: 1 });
  B(5, 'sand', 'Sable kraft', 'sand', { hard: .6, tool: 'shovel', snd: 'sand' });
  B(6, 'sandstone', 'Grès kraft', ['sandstone_top', 'sandstone', 'sandstone_top'], { hard: 2.5, tool: 'pick', lvl: 1 });
  B(7, 'clay', 'Argile bleue', 'clay', { hard: .8, tool: 'shovel', snd: 'sand' });
  B(8, 'snow', 'Neige de vélin', 'snow', { hard: .4, tool: 'shovel', snd: 'snow' });
  B(9, 'ice', 'Papier glacé', 'ice', { hard: .8, tool: 'pick', snd: 'glass', opaque: false, blend: true, drop: null });
  B(10, 'water', 'Eau', 'water', { shape: 'liquid', opaque: false, drop: null, replace: true, hidden: true });
  B(11, 'bedrock', 'Dos de la Feuille', 'bedrock', { hard: -1, drop: null, hidden: true });
  B(12, 'ink', 'Encre vive', 'ink', { shape: 'liquid', opaque: false, drop: null, replace: true, hidden: true, light: 8 });
  B(13, 'mud', "Vase d'encre", 'mud', { hard: .8, tool: 'shovel', snd: 'sand' });
  B(14, 'redrock', 'Roche vermillon', 'redrock', { hard: 3, tool: 'pick', lvl: 1 });
  B(15, 'redband', 'Strate vermillon', 'redband', { hard: 3, tool: 'pick', lvl: 1 });
  const wood = [['oak', 'chêne plié'], ['cherry', 'cerisier'], ['pine', 'pin bleu'], ['maple', 'érable']];
  wood.forEach(([k, n], i) => {
    B(16 + i * 3, 'log_' + k, 'Tronc de ' + n, ['log_' + k + '_top', 'log_' + k, 'log_' + k + '_top'], { hard: 2.2, tool: 'axe', snd: 'wood', burn: 12 });
    B(17 + i * 3, 'leaves_' + k, 'Feuillage de ' + n, 'leaves_' + k, { hard: .3, snd: 'grass', opaque: false, cutout: true, tint: 0, drop: null, extra: 'leaves', wave: 1 });
    B(18 + i * 3, 'planks_' + k, 'Planches de ' + n, 'planks_' + k, { hard: 1.8, tool: 'axe', snd: 'wood', burn: 12 });
  });
  B(28, 'bamboo', 'Bambou', 'bamboo', { shape: 'cross', hard: .5, tool: 'axe', snd: 'wood', cutout: true, burn: 4 });
  B(29, 'bamboo_block', 'Treillis de bambou', 'bamboo_block', { hard: 1.6, tool: 'axe', snd: 'wood', burn: 10 });
  B(30, 'ore_graphite', 'Veine de graphite', 'ore_graphite', { hard: 4.5, tool: 'pick', lvl: 1, drop: 'graphite' });
  B(31, 'ore_iron', 'Veine de fer', 'ore_iron', { hard: 5, tool: 'pick', lvl: 2, drop: 'iron_raw' });
  B(32, 'ore_gold', "Veine d'or", 'ore_gold', { hard: 5.5, tool: 'pick', lvl: 3, drop: 'gold_raw' });
  B(33, 'ore_jade', 'Veine de jade', 'ore_jade', { hard: 6.5, tool: 'pick', lvl: 3, drop: 'jade' });
  const plant = (id, key, name, tex, o = {}) => B(id, key, name, tex, Object.assign({ shape: 'cross', hard: .05, snd: 'plant', cutout: true, wave: 1 }, o));
  plant(34, 'tallgrass', 'Herbes hautes', 'tallgrass', { tint: 1, replace: true, drop: null, extra: 'seeds' });
  plant(35, 'flower_red', 'Coquelicot plié', 'flower_red');
  plant(36, 'flower_blue', 'Iris plié', 'flower_blue');
  plant(37, 'flower_white', 'Lys de papier', 'flower_white');
  plant(38, 'mushroom', 'Champignon buvard', 'mushroom', { wave: 0 });
  B(39, 'cactus', 'Cactus cartonné', ['cactus_top', 'cactus', 'cactus_top'], { hard: .8, snd: 'plant', opaque: false });
  plant(40, 'reed', 'Roseau', 'reed');
  plant(41, 'berrybush', 'Buisson à baies', 'berrybush', { drop: 'berries', dropN: 2, hard: .3, use: 'berries' });
  plant(42, 'berrybush0', 'Buisson', 'berrybush0', { drop: null, hard: .3, hidden: true });
  plant(43, 'wheat0', 'Jeune blé', 'wheat0', { drop: 'seeds', hidden: true });
  plant(44, 'wheat1', 'Blé en herbe', 'wheat1', { drop: 'seeds', hidden: true });
  plant(45, 'wheat2', 'Blé mûr', 'wheat2', { drop: 'wheat', dropN: 2, hidden: true, extra: 'seeds2' });
  B(46, 'farmland', 'Terre labourée', ['farmland', 'dirt', 'dirt_top'], { hard: .6, tool: 'shovel', drop: 'dirt', snd: 'grass', hidden: true });
  B(47, 'torch', 'Torche de cire', 'torch', { shape: 'torch', hard: .05, light: 14, snd: 'wood', cutout: true });
  B(48, 'lantern', 'Lanterne de papier', 'lantern', { shape: 'lantern', hard: .4, light: 15, snd: 'paper', opaque: false });
  B(49, 'table', 'Table de pliage', ['table_top', 'table_side', 'planks_oak'], { hard: 2, tool: 'axe', snd: 'wood', use: 'table', burn: 12 });
  B(50, 'furnace', 'Four de pierre', ['cobble', 'furnace', 'cobble'], { hard: 4, tool: 'pick', use: 'furnace', light: 6 });
  B(51, 'chest', 'Coffre', ['chest_top', 'chest', 'chest_top'], { hard: 2, tool: 'axe', snd: 'wood', use: 'chest' });
  B(52, 'bed', 'Futon', ['bed_top', 'bed_side', 'planks_oak'], { shape: 'low', hard: .6, snd: 'paper', opaque: false, use: 'bed' });
  for (let d = 0; d < 4; d++) B(53 + d, 'ladder' + (d || ''), 'Échelle', 'ladder', { shape: 'ladder', dir: d, hard: .6, tool: 'axe', snd: 'wood', cutout: true, base: 'ladder', drop: 'ladder', hidden: d > 0, opaque: false });
  B(57, 'glass', 'Verre de cellophane', 'glass', { hard: .5, snd: 'glass', opaque: false, cutout: true });
  const col = [['white', 'blanc'], ['red', 'rouge'], ['blue', 'bleu'], ['yellow', 'jaune'], ['green', 'vert'], ['pink', 'rose'], ['black', 'noir'], ['orange', 'orange']];
  col.forEach(([k, n], i) => B(58 + i, 'paper_' + k, 'Carton ' + n, 'paper_' + k, { hard: .8, snd: 'paper' }));
  B(66, 'bricks', 'Briques', 'bricks', { hard: 4, tool: 'pick', lvl: 1 });
  B(67, 'stonebricks', 'Pierre taillée', 'stonebricks', { hard: 4, tool: 'pick', lvl: 1 });
  B(68, 'tile_red', 'Tuiles rouges', 'tile_red', { hard: 2.5, tool: 'pick' });
  B(69, 'tile_blue', 'Tuiles bleues', 'tile_blue', { hard: 2.5, tool: 'pick' });
  B(70, 'shoji', 'Cloison shoji', 'shoji', { hard: .5, snd: 'paper', opaque: false, light: 0, blend: false, cutout: true });
  B(71, 'lamp_red', 'Lampion rouge', ['lamp_top', 'lamp_red', 'lamp_top'], { hard: .5, snd: 'paper', light: 15 });
  B(72, 'foldstone', 'Pierre de pli', 'foldstone', { hard: 9, tool: 'pick', lvl: 3 });
  B(73, 'portal', 'Voile de passage', 'portal', { shape: 'portal', hard: -1, drop: null, hidden: true, light: 11, opaque: false, use: 'portal' });
  B(74, 'relay', 'Relais des grues', ['relay_top', 'relay', 'relay_top'], { hard: -1, drop: null, hidden: true, light: 12, use: 'relay' });
  B(75, 'ancient', 'Pierre ancienne', 'ancient', { hard: 5, tool: 'pick', lvl: 1 });
  B(76, 'ancient_rune', 'Rune ancienne', 'ancient_rune', { hard: 5, tool: 'pick', lvl: 1, light: 9 });
  B(77, 'env_grass', "Herbe de l'Envers", ['env_grass_top', 'env_grass_side', 'env_dirt'], { hard: .7, tool: 'shovel', snd: 'grass', drop: 'env_dirt' });
  B(78, 'env_dirt', "Terre de l'Envers", 'env_dirt', { hard: .7, tool: 'shovel', snd: 'grass' });
  B(79, 'env_stone', "Pierre de l'Envers", 'env_stone', { hard: 4, tool: 'pick', lvl: 1 });
  B(80, 'env_log', "Tronc d'encre", ['env_log_top', 'env_log', 'env_log_top'], { hard: 2.2, tool: 'axe', snd: 'wood', burn: 12 });
  B(81, 'env_leaves', 'Feuillage luisant', 'env_leaves', { hard: .3, snd: 'grass', opaque: false, cutout: true, light: 6, wave: 1 });
  plant(82, 'env_plant', "Fleur de l'Envers", 'env_plant', { light: 8 });
  B(83, 'env_crystal', "Cristal d'encre", 'env_crystal', { hard: 3, tool: 'pick', lvl: 2, light: 13, snd: 'glass', opaque: false, blend: false });
  B(84, 'sk_grass', 'Sol esquissé', ['sk_top', 'sk_side', 'sk_dirt'], { hard: .6, tool: 'shovel', snd: 'paper', drop: 'sk_dirt' });
  B(85, 'sk_dirt', 'Papier brouillon', 'sk_dirt', { hard: .6, tool: 'shovel', snd: 'paper' });
  B(86, 'sk_stone', 'Pierre hachurée', 'sk_stone', { hard: 3.5, tool: 'pick', lvl: 1 });
  B(87, 'sk_log', 'Bois de crayon', ['sk_log_top', 'sk_log', 'sk_log_top'], { hard: 2, tool: 'axe', snd: 'wood', burn: 14 });
  B(88, 'sk_leaves', 'Gribouillis', 'sk_leaves', { hard: .3, snd: 'grass', opaque: false, cutout: true, wave: 1 });
  plant(89, 'sk_flower', 'Fleur griffonnée', 'sk_flower');
  B(90, 'ore_pigment', 'Veine de pigment', 'ore_pigment', { hard: 4, tool: 'pick', lvl: 2, drop: 'pigment', dropN: 2, light: 5 });
  plant(91, 'coral_red', 'Corail plissé', 'coral_red', { light: 3, aqua: 1 });
  plant(92, 'coral_yellow', 'Corail éventail', 'coral_yellow', { light: 3, aqua: 1 });
  plant(93, 'seagrass', 'Algues', 'seagrass', { drop: null, aqua: 1 });
  B(94, 'nest', 'Nid froissé', 'nest', { hard: 6, tool: 'pick', drop: 'crumple', dropN: 6, snd: 'paper', light: 4 });
  B(95, 'iron_block', 'Bloc de fer', 'iron_block', { hard: 6, tool: 'pick', lvl: 2, snd: 'metal' });
  B(96, 'gold_block', "Bloc d'or", 'gold_block', { hard: 5, tool: 'pick', lvl: 2, snd: 'metal' });
  B(97, 'jade_block', 'Bloc de jade', 'jade_block', { hard: 7, tool: 'pick', lvl: 3, snd: 'metal' });
  B(98, 'path', 'Chemin de carton', ['path', 'dirt', 'dirt_top'], { hard: .7, tool: 'shovel', drop: 'dirt', snd: 'sand' });
  B(99, 'hay', 'Botte de paille', ['hay_top', 'hay', 'hay_top'], { hard: .6, snd: 'grass' });
  B(100, 'crate', 'Caisse de marché', ['crate_top', 'crate', 'crate'], { hard: 1.5, tool: 'axe', snd: 'wood' });
  B(101, 'fence', 'Barrière', 'planks_oak', { shape: 'fence', hard: 1.5, tool: 'axe', snd: 'wood', opaque: false, burn: 6 });
  B(102, 'crane_statue', 'Grue cachée', 'paper_white', { shape: 'model', hard: -1, drop: null, light: 9, opaque: false, use: 'crane', hidden: true, solid: true });
  B(103, 'stone_lantern', 'Lanterne de pierre', 'stonebricks', { shape: 'slantern', hard: 2, tool: 'pick', light: 14, opaque: false });
  B(104, 'gold_trim', 'Boiserie dorée', 'gold_trim', { hard: 2, tool: 'axe', snd: 'wood' });
  B(105, 'env_bricks', "Briques d'encre", 'env_bricks', { hard: 5, tool: 'pick', lvl: 1 });
  B(106, 'sk_bricks', 'Briques esquissées', 'sk_bricks', { hard: 4, tool: 'pick', lvl: 1 });
  B(107, 'altar', 'Autel du Pli', ['altar_top', 'altar', 'ancient'], { hard: -1, drop: null, light: 12, hidden: true, use: 'altar' });
  B(108, 'moss', 'Mousse de papier', 'moss', { hard: .5, tool: 'shovel', snd: 'grass' });
  B(109, 'whitewall', 'Mur chaulé', 'whitewall', { hard: 2, tool: 'pick' });

  const slabs = [['oak', 'de chêne', 'planks_oak', 'wood', 'axe'], ['stone', 'de pierre', 'stonebricks', 'stone', 'pick'], ['tile_red', 'de tuiles rouges', 'tile_red', 'stone', 'pick'],
    ['tile_blue', 'de tuiles bleues', 'tile_blue', 'stone', 'pick'], ['sandstone', 'de grès', 'sandstone', 'stone', 'pick'], ['cherry', 'de cerisier', 'planks_cherry', 'wood', 'axe']];
  slabs.forEach(([k, n, t, s, tool], i) => {
    B(110 + i, 'slab_' + k, 'Dalle ' + n, t, { shape: 'slab', hard: 1.8, tool, snd: s, opaque: false });
    for (let d = 0; d < 4; d++) B(120 + i * 4 + d, 'stair_' + k + (d || ''), 'Escalier ' + n, t, { shape: 'stair', dir: d, hard: 2, tool, snd: s, opaque: false, base: 'stair_' + k, drop: 'stair_' + k, hidden: d > 0 });
  });
  for (let h = 0; h < 2; h++) for (let o = 0; o < 2; o++) for (let d = 0; d < 4; d++) {
    const id = 150 + h * 8 + o * 4 + d;
    B(id, 'door' + (id === 150 ? '' : id), 'Porte coulissante', h ? 'door_top' : 'door_bottom', { shape: 'door', dir: d, half: h, open: !!o, hard: 1.2, tool: 'axe', snd: 'wood', opaque: false, cutout: true, base: 'door', drop: h ? null : 'door', hidden: id !== 150, use: 'door' });
  }
  /* --- mise à jour « Les Bâtisseurs » : le bourg et la Grande Bibliothèque (identifiants à la suite) --- */
  B(166, 'banner', 'Bannière de bourg', ['shelf_wood', 'banner', 'shelf_wood'], { shape: 'banner', hard: 1.2, tool: 'axe', snd: 'wood', opaque: false, use: 'banner', light: 6 });
  B(167, 'rack', 'Râtelier de garde', ['planks_oak', 'rack', 'planks_oak'], { hard: 2, tool: 'axe', snd: 'wood' });
  B(168, 'shelf', 'Étagère de livres', ['shelf_wood', 'bookshelf', 'shelf_wood'], { hard: 1.8, tool: 'axe', snd: 'wood', burn: 14 });
  [['red', 'grenat'], ['blue', 'bleue'], ['green', 'verte'], ['gold', 'ocre']].forEach(([k, n], i) => B(169 + i, 'book_' + k, 'Reliure ' + n, ['pages', 'spine_' + k, 'pages'], { hard: 1.4, tool: 'axe', snd: 'paper', burn: 10 }));
  B(173, 'pages', 'Tranche de pages', 'pages', { hard: 1, tool: 'axe', snd: 'paper', burn: 8 });
  B(174, 'parquet', 'Parquet ciré', 'parquet', { hard: 2, tool: 'axe', snd: 'wood', burn: 12 });
  B(175, 'carpet', 'Tapis de lecture', ['carpet', 'carpet_side', 'carpet_side'], { hard: .6, snd: 'grass' });
  B(176, 'shelf_wood', 'Bois de rayonnage', 'shelf_wood', { hard: 2.4, tool: 'axe', snd: 'wood', burn: 14 });
  B(177, 'wax', 'Cire', 'wax', { hard: .8, tool: 'shovel', snd: 'snow' });
  plant(178, 'flame', 'Flamme de bougie', 'flame', { light: 15, drop: null, hidden: true, wave: 1 });
  B(179, 'letter_tile', 'Carreau à lettres', ['letter_tile', 'stonebricks', 'stonebricks'], { hard: 3, tool: 'pick', lvl: 1 });
  plant(180, 'wordgrass', 'Herbe de mots', 'wordgrass', { replace: true, drop: null, extra: 'words' });
  plant(181, 'quill', 'Plume plantée', 'quill', { drop: 'feather', light: 4 });
  B(182, 'ore_leaf', 'Dorure prise dans les pages', 'ore_leaf', { hard: 2.4, tool: 'axe', drop: 'gold_leaf', dropN: 2, snd: 'paper', light: 5 });
  B(183, 'candle', 'Bougie', 'wax', { shape: 'candle', hard: .1, light: 14, snd: 'snow', opaque: false, solid: false });
  /* --- mise à jour « Entracte » : le Théâtre d'Ombres (identifiants à la suite) --- */
  B(184, 'shade', "Bloc d'ombre", 'shade', { hard: .5, snd: 'paper', opaque: false, phase: 1 });
  B(185, 'glow', 'Bloc de lueur', 'glow', { hard: .5, snd: 'paper', opaque: false, phase: 2 });
  B(186, 'proj', 'Projecteur', ['proj_top', 'proj_on', 'proj_top'], { hard: 1.2, tool: 'axe', snd: 'wood', light: 15, use: 'proj' });
  B(187, 'proj_off', 'Projecteur éteint', ['proj_top', 'proj_off', 'proj_top'], { hard: 1.2, tool: 'axe', snd: 'wood', drop: 'proj', hidden: true, use: 'proj' });
  B(188, 'curtain', 'Rideau de scène', ['curtain_top', 'curtain', 'curtain_top'], { hard: .6, snd: 'grass', burn: 8 });
  B(189, 'stage', 'Planches de scène', 'stage', { hard: 1.8, tool: 'axe', snd: 'wood', burn: 12 });
  B(190, 'card_black', 'Carton noir', ['card_top', 'card_black', 'card_black'], { hard: .8, tool: 'shovel', snd: 'paper' });
  B(191, 'card_grey', 'Carton-pâte', 'card_grey', { hard: 2.2, tool: 'pick', snd: 'paper' });
  B(192, 'screen', 'Écran de toile', 'screen', { hard: .7, snd: 'paper', light: 7 });
  [['red', 'rouge'], ['blue', 'bleu'], ['green', 'vert'], ['gold', 'ambre']].forEach(([k, n], i) => B(193 + i, 'calque_' + k, 'Calque ' + n, 'calque_' + k, { hard: .3, snd: 'glass', opaque: false, blend: true }));
  B(197, 'log_shadow', 'Tronc découpé', ['log_shadow_top', 'log_shadow', 'log_shadow_top'], { hard: 1.6, tool: 'axe', snd: 'wood', burn: 12 });
  B(198, 'leaves_shadow', 'Feuillage découpé', 'leaves_shadow', { hard: .2, snd: 'grass', opaque: false, cutout: true, drop: null, extra: 'leaves', wave: 1 });
  plant(199, 'cutgrass', 'Herbe découpée', 'cutgrass', { replace: true, drop: null });
  plant(200, 'cutflower', "Fleur d'entracte", 'cutflower', { light: 6 });
  B(201, 'star_hang', 'Étoile pendue', 'star_hang', { shape: 'cross', hard: .1, snd: 'paper', cutout: true, light: 13 });
  B(202, 'trap', 'Trappe à ressort', ['trap', 'stage', 'stage'], { hard: 1.6, tool: 'axe', snd: 'wood' });
  B(203, 'press', 'Presse à sceaux', ['press_top', 'press', 'shelf_wood'], { hard: 2.4, tool: 'pick', snd: 'wood', use: 'press' });
  B(204, 'ore_sequin', 'Paillettes prises dans le carton', 'ore_sequin', { hard: 2.6, tool: 'pick', drop: 'sequin', dropN: 2, snd: 'paper', light: 4 });
  B(205, 'moon_block', 'Lune de carton', 'moon_block', { hard: 1, tool: 'axe', snd: 'paper', light: 11 });
  B(206, 'rope', 'Corde de coulisse', 'rope', { shape: 'cross', hard: .3, snd: 'grass', cutout: true, climb: true });
  /* --- mise à jour « Sous la Feuille » : tout ce qui est sous le sol (identifiants à la suite) --- */
  B(207, 'chalk', 'Craie feuilletée', 'chalk', { hard: 2, tool: 'pick', lvl: 1 });
  B(208, 'carbon', 'Papier carbone', 'carbon', { hard: 3.6, tool: 'pick', lvl: 2 });
  B(209, 'mycel', 'Feutre à spores', ['mycel_top', 'mycel', 'mycel'], { hard: .7, tool: 'shovel', snd: 'grass' });
  B(210, 'cap_teal', 'Ombrelle lagon', ['cap_teal', 'cap_teal', 'cap_under'], { hard: .5, tool: 'axe', snd: 'grass', light: 9 });
  B(211, 'cap_rose', 'Ombrelle corail', ['cap_rose', 'cap_rose', 'cap_under'], { hard: .5, tool: 'axe', snd: 'grass', light: 9 });
  B(212, 'cap_stem', "Pied d'ombrelle", ['cap_under', 'cap_stem', 'cap_under'], { hard: 1.2, tool: 'axe', snd: 'wood', burn: 6 });
  B(213, 'cap_spring', 'Ombrelle à ressort', ['cap_spring', 'cap_spring', 'cap_under'], { hard: .5, tool: 'axe', snd: 'grass', light: 7 });
  B(214, 'crystal', 'Cristal violet', 'crystal', { hard: 2.2, tool: 'pick', lvl: 1, snd: 'glass', light: 7, drop: 'prism' });
  B(215, 'crystal_b', 'Cristal azur', 'crystal_b', { hard: 2.2, tool: 'pick', lvl: 1, snd: 'glass', light: 7, drop: 'prism' });
  plant(216, 'shard', 'Aiguilles violettes', 'crystal', { light: 11, drop: 'prism', snd: 'glass' });
  plant(217, 'shard_b', 'Aiguilles azur', 'crystal_b', { light: 11, drop: 'prism', snd: 'glass' });
  B(218, 'melt', 'Cire en fusion', 'melt', { shape: 'liquid', opaque: false, drop: null, replace: true, hidden: true, light: 14 });
  B(219, 'crust', 'Croûte de cire', 'crust', { hard: 1.5, tool: 'pick', lvl: 1, light: 6, drop: 'wax', dropN: 2 });
  B(220, 'rime', 'Givre tassé', ['rime_top', 'rime', 'rime'], { hard: 1.2, tool: 'pick', snd: 'glass' });
  plant(221, 'icicle', 'Glaçon pendant', 'rime', { drop: null, snd: 'glass', pend: true });
  plant(222, 'stalac', 'Stalactite', 'chalk', { drop: 'chalk', snd: 'stone', pend: true });
  plant(223, 'stalag', 'Stalagmite', 'chalk', { drop: 'chalk', snd: 'stone' });
  B(224, 'vine', 'Liane', 'vine', { shape: 'cross', hard: .2, snd: 'grass', cutout: true, climb: true });
  B(225, 'fruit_lamp', 'Fruit-lampion', 'fruit_lamp', { shape: 'cross', hard: .1, snd: 'grass', cutout: true, light: 13, pend: true });
  plant(226, 'glowcap', 'Lumignons', 'glowcap', { light: 9 });
  plant(227, 'root', 'Racine pendante', 'root', { drop: 'stick', pend: true, snd: 'wood' });
  plant(228, 'shadefern', "Fougère d'ombre", 'shadefern', { drop: null, wave: 1, replace: true });
  B(229, 'ore_amber', 'Ambre fossile', 'ore_amber', { hard: 2.8, tool: 'pick', lvl: 2, drop: 'amber', light: 3 });
  B(230, 'ore_cinnabar', 'Filon de cinabre', 'ore_cinnabar', { hard: 4.2, tool: 'pick', lvl: 3, drop: 'cinnabar', light: 4 });
  B(231, 'geode', 'Écorce de géode', 'geode', { hard: 2.6, tool: 'pick', lvl: 1 });
  B(232, 'bone', 'Os de papier mâché', ['bone_top', 'bone', 'bone_top'], { hard: 1.6, tool: 'pick', snd: 'wood' });
  B(233, 'amber_block', "Bloc d'ambre", 'amber_block', { hard: 1.4, tool: 'pick', snd: 'glass', light: 9 });
  B(234, 'pot', 'Jarre scellée', ['pot', 'pot', 'cap_under'], { shape: 'pot', hard: .15, snd: 'glass', opaque: false, solid: true });
  B(235, 'charge', 'Charge pliée', ['charge', 'charge', 'charge'], { shape: 'charge', hard: .2, snd: 'paper', opaque: false, solid: true, use: 'charge' });
  B(236, 'glowstick', 'Bâton de lueur', 'washi', { shape: 'glowstick', hard: .05, snd: 'paper', opaque: false, solid: false, light: 13 });
  B(237, 'vent', 'Évent', ['vent', 'carbon', 'carbon'], { hard: 3, tool: 'pick', lvl: 1, light: 7 });
  B(238, 'rail', 'Rail de papier fort', 'rail', { shape: 'rail', hard: .3, tool: 'pick', snd: 'wood', opaque: false, solid: false });
  B(239, 'lamp_miner', 'Lampe de mineur', 'lantern', { shape: 'miner', hard: .3, snd: 'glass', opaque: false, light: 15 });
  B(240, 'cinnabar_block', 'Bloc de cinabre', 'cinnabar_block', { hard: 4, tool: 'pick', lvl: 2, light: 5 });
  B(241, 'prism_lamp', 'Lampe de prisme', 'prism_lamp', { hard: 1, tool: 'pick', snd: 'glass', light: 14 });
  B(242, 'chalk_bricks', 'Briques de craie', 'chalk_bricks', { hard: 2.4, tool: 'pick', lvl: 1 });
  B(243, 'carbon_bricks', 'Briques de carbone', 'carbon_bricks', { hard: 3.4, tool: 'pick', lvl: 1 });
  B(244, 'glowmoss', 'Mousse luisante', ['glowmoss', 'moss', 'dirt'], { hard: .6, tool: 'shovel', snd: 'grass', light: 4 });
  TP.blocks = blocks; TP.B = {};
  for (const k in byKey) TP.B[k] = byKey[k].id;
  TP.blockByKey = byKey;

  /* ------------------------------------------------------------------ */
  /* OBJETS                                                              */
  /* ------------------------------------------------------------------ */
  const items = TP.items = {};
  for (const b of blocks) if (b && !b.hidden && b.id) items[b.key] = { key: b.key, name: b.name, kind: 'block', block: b.id, stack: 64, burn: b.burn };
  const I = (key, name, kind, o = {}) => { items[key] = Object.assign({ key, name, kind, stack: 64, desc: '' }, o); };
  I('stick', 'Tige', 'mat', { burn: 4 });
  I('graphite', 'Graphite', 'mat', { burn: 60, desc: 'Combustible. Sert aussi à fabriquer des torches.' });
  I('iron_raw', 'Fer brut', 'mat'); I('iron_ingot', 'Lingot de fer', 'mat');
  I('gold_raw', 'Or brut', 'mat'); I('gold_ingot', "Lingot d'or", 'mat');
  I('jade', 'Jade', 'mat'); I('pigment', 'Pigment vif', 'mat', { desc: 'La couleur manquante du Brouillon.' });
  I('paper', 'Papier', 'mat'); I('string', 'Fil', 'mat'); I('feather', 'Plume pliée', 'mat');
  I('leather', 'Cuir de kraft', 'mat'); I('ink_sac', "Poche d'encre", 'mat'); I('crumple', 'Boulette froissée', 'mat', { desc: 'Reste d’un Froissé. Encore un peu agitée.' });
  I('wheat', 'Blé', 'mat'); I('seeds', 'Graines', 'seed', { desc: 'À semer sur de la terre labourée (houe).' });
  I('berries', 'Baies', 'food', { food: 3 }); I('bread', 'Pain', 'food', { food: 7 });
  I('meat_raw', 'Viande crue', 'food', { food: 2 }); I('meat', 'Viande grillée', 'food', { food: 9 });
  I('fish_raw', 'Poisson cru', 'food', { food: 2 }); I('fish', 'Poisson grillé', 'food', { food: 7 });
  I('soup', 'Soupe de buvard', 'food', { food: 8, heal: 4, stack: 16 });
  I('mochi', 'Mochi de la fête', 'food', { food: 6, heal: 8, stack: 16 });

  // outils : palier 1 bois, 2 pierre, 3 fer, 4 jade
  const tiers = [['wood', 'en bois', 2, 60, 1], ['stone', 'en pierre', 4, 140, 2], ['iron', 'en fer', 7, 360, 3], ['jade', 'en jade', 11, 1200, 4]];
  TP.tiers = tiers;
  const kinds = [['pick', 'Pioche'], ['axe', 'Hache'], ['shovel', 'Pelle'], ['sword', 'Épée'], ['hoe', 'Houe']];
  for (const [t, tn, sp, dur, lv] of tiers) for (const [k, kn] of kinds) {
    if (k === 'hoe' && t !== 'stone' && t !== 'iron') continue;
    I(k + '_' + t, kn + ' ' + tn, 'tool', { tool: k, tier: lv, speed: sp, dur, stack: 1, dmg: k === 'sword' ? 3 + lv * 2 : k === 'axe' ? 2 + lv * 1.5 : 1 + lv });
  }
  I('needle', 'Aiguille de pli', 'fold', { stack: 1, range: 4, desc: 'Replie jusqu’à 64 mètres de terrain. Molette ou + / − pour régler la largeur.' });
  I('needle_gold', "Aiguille d'or", 'fold', { stack: 1, range: 10, desc: 'Replie jusqu’à 160 mètres de terrain.' });
  I('needle_royal', 'Aiguille royale', 'fold', { stack: 1, range: 20, royal: true, desc: 'Replie jusqu’à 320 mètres et ouvre les plis anciens.' });
  I('stakes', 'Paire de piquets', 'mat', { stack: 16, desc: 'Un pli en consomme une paire. Elle est rendue quand tu déplies.' });
  I('dart', 'Avion de papier', 'throw', { dmg: 5, desc: 'À lancer. Léger, précis, vexant.' });
  I('dart_iron', 'Avion à pointe de fer', 'throw', { dmg: 10 });
  I('glider', 'Planeur de papier', 'glider', { stack: 1, desc: 'En l’air, saute de nouveau pour planer.' });
  I('boat', 'Bateau de papier', 'boat', { stack: 1, desc: 'À poser sur l’eau.' });
  I('armor_kraft', 'Tunique de kraft', 'armor', { stack: 1, armor: .2, dur: 160 });
  I('armor_iron', 'Armure de fer', 'armor', { stack: 1, armor: .42, dur: 420 });
  I('armor_jade', 'Armure de jade', 'armor', { stack: 1, armor: .6, dur: 1300 });
  I('compass', 'Boussole à pliure', 'mat', { stack: 1 });
  // objets de légende et de quête
  I('sword_dawn', "Lame de l'Aube", 'tool', { tool: 'sword', tier: 4, speed: 8, dur: 0, stack: 1, dmg: 17, glow: 1, legend: true, desc: 'Légendaire. Éclaire et déchire les Froissés.' });
  I('pick_giant', 'Pioche du Géant', 'tool', { tool: 'pick', tier: 4, speed: 16, dur: 0, stack: 1, dmg: 7, area: 1, legend: true, desc: 'Légendaire. Creuse trois blocs sur trois.' });
  I('cape_crane', 'Cape de la Grue blanche', 'armor', { stack: 1, armor: .5, dur: 0, legend: true, nofall: true, desc: 'Légendaire. Plus aucun dégât de chute.' });
  I('mask_koi', 'Masque de la Carpe dorée', 'mat', { stack: 1, legend: true, desc: 'Légendaire. Respire sous l’eau et nage deux fois plus vite.' });
  I('seal_draft', 'Sceau du Brouillon', 'quest', { stack: 1, desc: 'Ouvre une arche vers le Brouillon.' });
  I('seal_reverse', "Sceau de l'Envers", 'quest', { stack: 1, desc: "Ouvre une arche vers l'Envers." });
  I('map_velin', 'Carte marine de Vélin', 'quest', { stack: 1 });
  I('first_pencil', 'Premier Crayon', 'quest', { stack: 1 });
  I('heart', 'Cœur de la Feuille', 'quest', { stack: 1 });
  I('guard_core', 'Sceau du Gardien', 'quest', { stack: 1 });
  I('pearl', 'Perle de marée', 'quest', { stack: 16 });
  I('night_antler', 'Bois de Minuit', 'quest', { stack: 1 });

  // « Les Bâtisseurs » : compagnons à plier, trouvailles de la Bibliothèque
  const pal = (k, n, d) => I('pal_' + k, n, 'pal', { stack: 1, pal: k, desc: d });
  pal('fox', 'Renard de poche', 'À déplier au sol. Il te suit, mord les Froissés et flaire ce qui est caché.');
  pal('turtle', 'Tortue-coffre de poche', 'À déplier au sol. Elle porte 27 cases sur son dos et te suit partout, même sur l’eau.');
  pal('deer', 'Cerf de selle de poche', 'À déplier au sol. Il galope deux fois plus vite que toi et saute par-dessus les murs.');
  pal('crane', 'Grande grue de poche', 'À déplier au grand air. Monte dessus et envole-toi, tant qu’il lui reste du souffle.');
  I('sky_lantern', 'Lanterne céleste', 'sky', { stack: 16, desc: 'Lâche-la le soir. Pendant la Fête des lanternes, elle exauce les vœux.' });
  I('gold_leaf', "Feuille d'or", 'mat', { desc: 'Prise entre les pages de la Grande Bibliothèque.' });
  I('letter', 'Lettre de plomb', 'mat', { desc: 'Elle essaie encore de former un mot.' });
  I('seal_library', 'Marque-page d’or', 'quest', { stack: 1, door: 1, desc: 'Pose-le au sol : une porte-livre s’ouvre vers la Grande Bibliothèque.' });
  I('binder_thread', 'Fil du Relieur', 'quest', { stack: 1 });
  I('fan_storm', 'Éventail des tempêtes', 'fan', { stack: 1, legend: true, desc: 'Légendaire. Une bourrasque repousse les Froissés ; en plein vol, elle te relance.' });

  // « Entracte » : le théâtre, la pêche, les sceaux
  I('theatre_ticket', 'Billet de théâtre', 'quest', { stack: 1, gate: 'theatre', desc: 'Déchire-le au sol : un rideau rouge s’ouvre vers le Théâtre d’Ombres.' });
  I('lantern_show', 'Lanterne du montreur', 'tool', { tool: 'lamp', tier: 1, speed: 1, dur: 0, stack: 1, dmg: 2, glow: 1, halo: 1, desc: 'Tenue en main, elle efface les blocs d’ombre et fait tenir les blocs de lueur, à quatre pas autour de toi.' });
  I('sequin', 'Paillette', 'mat', { desc: 'Monnaie du théâtre et encre des sceaux.' });
  I('replique', 'Réplique oubliée', 'quest', { stack: 16, desc: 'Un bout de texte. Quelqu’un devait le dire, un soir.' });
  I('pal_shadow', 'Ombre de poche', 'pal', { stack: 1, pal: 'shadow', desc: 'À déplier au sol. Elle se bat à tes côtés, et la lanterne ne lui fait plus peur.' });
  I('rod', 'Canne à pêche', 'rod', { stack: 1, dur: 140, desc: 'Vise l’eau et lance. Quand ça mord, ferre ; puis tire sans casser le fil.' });
  // poissons : A dos, B ventre, C nageoires ; cm : taille ; force : combat ; where : biomes, night : 1 nuit, -1 jour ; rare : poids
  const F = TP.fish = {
    gardon: { name: 'Gardon quadrillé', cm: [12, 30], force: .7, rare: 10, food: 3, text: 'Petit, vif, imprimé à carreaux. Les écoliers le reconnaissent.' },
    carpe: { name: 'Carpe de vélin', cm: [35, 85], force: 1.1, rare: 6, food: 5, text: 'Elle a l’air de penser. Elle ne pense pas.' },
    truite: { name: 'Truite buvard', cm: [25, 60], force: 1.2, rare: 5, food: 5, where: ['peaks', 'autumn', 'plains'], text: 'Boit l’encre des rivières et la garde en petits points.' },
    perche: { name: 'Perche rayée', cm: [18, 45], force: 1, rare: 6, food: 4, where: ['plains', 'cherry', 'bamboo'], text: 'Toujours en pyjama.' },
    petale: { name: 'Poisson-pétale', cm: [8, 18], force: .6, rare: 5, food: 3, where: ['cherry'], text: 'Tombé d’un cerisier, paraît-il, et tombé à l’eau.' },
    silure: { name: 'Silure d’encre', cm: [70, 190], force: 1.9, rare: 3, food: 7, where: ['marsh'], text: 'Vit au fond, écrit des lettres, ne les envoie jamais.' },
    feuille: { name: 'Poisson-feuille', cm: [10, 24], force: .8, rare: 5, food: 3, where: ['autumn', 'bamboo'], text: 'Se cache parmi les feuilles. Ou l’inverse.' },
    sardine: { name: 'Sardine en éventail', cm: [10, 22], force: .7, rare: 9, food: 3, where: ['ocean', 'desert', 'cliffs'], text: 'Se plie en douze pour tenir dans la boîte.' },
    dorade: { name: 'Dorade dorée', cm: [25, 60], force: 1.3, rare: 5, food: 6, where: ['ocean', 'desert', 'cliffs'], text: 'Une vraie dorure, posée à la main.' },
    thon: { name: 'Thon de kraft', cm: [90, 220], force: 2.1, rare: 3, food: 9, where: ['ocean'], text: 'Tire comme un colis en retard.' },
    lune: { name: 'Poisson-lune', cm: [40, 120], force: 1.5, rare: 3, food: 6, night: 1, where: ['ocean', 'peaks', 'marsh'], text: 'Ne remonte que la nuit, pour comparer.' },
    luciole: { name: 'Poisson-lanterne', cm: [15, 40], force: 1.1, rare: 3, food: 5, night: 1, text: 'Il a une petite lampe. Personne ne sait qui la lui change.' },
    aiguille: { name: 'Orphie-aiguille', cm: [40, 95], force: 1.6, rare: 3, food: 5, where: ['ocean', 'cliffs'], night: -1, text: 'Coud les vagues entre elles.' },
    dragon: { name: 'Carpe-dragon', cm: [110, 260], force: 2.6, rare: .7, food: 12, text: 'Elle remonte les cascades depuis toujours. Tu viens de l’interrompre.' },
  };
  for (const k in F) I('fish_' + k, F[k].name, 'food', { food: F[k].food, fish: k, desc: F[k].text });
  I('fish_stew', 'Bouillabaisse de papier', 'food', { food: 12, heal: 10, stack: 16, desc: 'Trois poissons différents n’auraient jamais dû se rencontrer.' });
  I('relic_boot', 'Botte de carton', 'mat', { desc: 'Pointure inconnue. Déjà mouillée.' });

  // « Sous la Feuille » : ce que donne la roche, et de quoi l'ouvrir
  I('amber', 'Ambre', 'mat', { desc: 'De la colle très ancienne. Chaude dans la main, claire dans le noir.' });
  I('prism', 'Éclat de prisme', 'mat', { desc: 'Il plie la lumière en sept.' });
  I('cinnabar', 'Cinabre', 'mat', { desc: 'Le rouge des grands sceaux. On ne le trouve qu’au bord de la cire en fusion.' });
  I('wax_heart', 'Cœur de Cire', 'quest', { stack: 1, desc: 'Il bat encore, très lentement. Il sent la bougie d’anniversaire.' });
  I('pick_ember', 'Pioche de braise', 'tool', { tool: 'pick', tier: 5, speed: 14, dur: 1700, stack: 1, dmg: 7, smelt: 1, glow: 1, desc: 'Le minerai sort déjà fondu. Elle éclaire un peu devant toi.' });
  I('sword_ember', 'Lame de braise', 'tool', { tool: 'sword', tier: 5, speed: 9, dur: 1500, stack: 1, dmg: 14, glow: 1, burnt: 1, desc: 'Ce qu’elle touche continue de brûler.' });
  I('armor_cinnabar', 'Armure de cinabre', 'armor', { stack: 1, armor: .68, dur: 1700, fire: 1, desc: 'La cire en fusion ne la traverse presque plus.' });
  I('diapason', 'Diapason', 'fork', { stack: 1, dur: 160, desc: 'Frappe-le : les minerais proches répondent, et tu les vois à travers la roche.' });
  I('velvet_soup', 'Velouté de lumignons', 'food', { food: 9, heal: 6, stack: 16, dark: 1, desc: 'Une minute et demie à voir dans le noir.' });

  // Sceaux : un par objet, rangé dans la décimale de l'usure (d = usure + numéro / 100) : tout ce qui copie une pile le garde.
  TP.seals = [null,
    { id: 1, key: 'vif', name: 'Sceau vif', on: ['pick', 'axe', 'shovel'], text: 'Creuse et coupe 40 % plus vite.', cost: { wax: 1, sequin: 3, feather: 2 }, col: '#e2553d' },
    { id: 2, key: 'coriace', name: 'Sceau coriace', on: ['pick', 'axe', 'shovel', 'sword', 'hoe', 'rod', 'armor'], text: 'S’use trois fois moins vite.', cost: { wax: 1, sequin: 3, iron_ingot: 2 }, col: '#8d96a8' },
    { id: 3, key: 'ample', name: 'Sceau ample', on: ['pick', 'shovel'], text: 'Creuse trois blocs sur trois. Accroupi : un seul.', cost: { wax: 2, sequin: 8, jade: 2 }, col: '#4fae8c' },
    { id: 4, key: 'chance', name: 'Sceau de chance', on: ['pick', 'axe', 'rod'], text: 'Une fois sur trois, la récolte double. Sur une canne : prises plus rares.', cost: { wax: 1, sequin: 6, gold_ingot: 2 }, col: '#f0b83c' },
    { id: 5, key: 'aimant', name: 'Sceau aimanté', on: ['pick', 'axe', 'shovel', 'sword'], text: 'Tant que tu le tiens, les objets à terre viennent à toi.', cost: { wax: 1, sequin: 4, iron_ingot: 4 }, col: '#5b7fd0' },
    { id: 6, key: 'tranchant', name: 'Sceau tranchant', on: ['sword', 'axe'], text: 'Quatre points de dégâts en plus.', cost: { wax: 1, sequin: 5, iron_ingot: 3 }, col: '#c43f4e' },
    { id: 7, key: 'soif', name: 'Sceau buvard', on: ['sword', 'axe'], text: 'Chaque Froissé vaincu te rend un cœur.', cost: { wax: 2, sequin: 6, ink_sac: 4 }, col: '#6a49a8' },
    { id: 8, key: 'souffle', name: 'Sceau du souffle', on: ['sword'], text: 'Un coup en plein saut envoie une lame d’air.', cost: { wax: 2, sequin: 8, feather: 6 }, col: '#79c4de' },
    { id: 9, key: 'plume', name: 'Sceau plume', on: ['armor'], text: 'Tu tombes sans te faire mal, jusqu’à douze mètres.', cost: { wax: 1, sequin: 5, feather: 8 }, col: '#eef2f7' },
    { id: 10, key: 'ressort', name: 'Sceau ressort', on: ['armor'], text: 'Tu sautes deux blocs de haut.', cost: { wax: 2, sequin: 6, string: 8 }, col: '#ee8a3a' },
    { id: 11, key: 'braise', name: 'Sceau de braise', on: ['armor'], text: 'Tu éclaires autour de toi. La nuit ne te froisse plus.', cost: { wax: 2, sequin: 6, graphite: 8 }, col: '#ff9a3c' },
    { id: 12, key: 'epines', name: 'Sceau d’épines', on: ['armor'], text: 'Qui te touche se coupe.', cost: { wax: 1, sequin: 5, cactus: 6 }, col: '#7fa64a' },
    { id: 13, key: 'pas', name: 'Sceau du pas', on: ['armor'], text: 'Tu marches et cours 15 % plus vite.', cost: { wax: 1, sequin: 6, leather: 4 }, col: '#c78b52' },
  ];
  TP.sealOf = (d) => typeof d === 'number' ? TP.seals[Math.round((d - Math.floor(d + 1e-6)) * 100)] || null : null;
  TP.wearOf = (d) => typeof d === 'number' ? Math.floor(d + 1e-6) : undefined;

  /* ------------------------------------------------------------------ */
  /* RECETTES                                                            */
  /* ------------------------------------------------------------------ */
  TP.groups = {
    '#planks': { name: 'Planches', keys: ['planks_oak', 'planks_cherry', 'planks_pine', 'planks_maple', 'bamboo_block'] },
    '#log': { name: 'Tronc', keys: ['log_oak', 'log_cherry', 'log_pine', 'log_maple', 'env_log', 'sk_log'] },
    '#stone': { name: 'Galets', keys: ['cobble', 'redrock', 'env_stone', 'sk_stone', 'ancient', 'chalk', 'carbon'] },
    '#flower': { name: 'Fleur', keys: ['flower_red', 'flower_blue', 'flower_white', 'sk_flower', 'env_plant'] },
    '#fibre': { name: 'Fibre', keys: ['reed', 'bamboo', 'wheat'] },
    '#prise': { name: 'Poisson pêché', keys: Object.keys(TP.fish).map(k => 'fish_' + k).concat('fish_raw') },
  };
  const R = TP.recipes = [];
  const r = (out, n, inp, at = 'hand', cat = 'base') => R.push({ id: R.length, out, n, in: inp, at, cat });
  // à la main
  for (const [k] of wood) r('planks_' + k, 4, { ['log_' + k]: 1 });
  r('bamboo_block', 1, { bamboo: 3 });
  r('stick', 4, { '#planks': 2 }); r('table', 1, { '#planks': 4 });
  r('torch', 4, { stick: 1, graphite: 1 }); r('torch', 2, { stick: 2, crumple: 1 });
  r('paper', 3, { '#fibre': 2 }); r('string', 2, { '#fibre': 1 });
  r('dart', 6, { paper: 2 }, 'hand', 'equip'); r('stakes', 1, { stick: 2, string: 1 }, 'hand', 'pli');
  // outils
  for (const [t, , , , lv] of tiers) {
    const m = ['#planks', '#stone', 'iron_ingot', 'jade'][lv - 1], at = 'table';
    r('pick_' + t, 1, { [m]: 3, stick: 2 }, at, 'equip'); r('axe_' + t, 1, { [m]: 3, stick: 2 }, at, 'equip');
    r('shovel_' + t, 1, { [m]: 1, stick: 2 }, at, 'equip'); r('sword_' + t, 1, { [m]: 2, stick: 1 }, at, 'equip');
    if (t === 'stone' || t === 'iron') r('hoe_' + t, 1, { [m]: 2, stick: 2 }, at, 'equip');
  }
  r('armor_kraft', 1, { leather: 5, string: 2 }, 'table', 'equip'); r('armor_iron', 1, { iron_ingot: 8, leather: 2 }, 'table', 'equip');
  r('armor_jade', 1, { jade: 8, gold_ingot: 2 }, 'table', 'equip');
  r('dart_iron', 4, { paper: 2, iron_ingot: 1 }, 'table', 'equip');
  r('glider', 1, { paper: 8, stick: 4, string: 3 }, 'table', 'voyage'); r('boat', 1, { '#planks': 5, paper: 2 }, 'table', 'voyage');
  r('compass', 1, { iron_ingot: 2, gold_ingot: 1 }, 'table', 'voyage');
  r('needle', 1, { iron_ingot: 2, string: 2 }, 'table', 'pli'); r('needle_gold', 1, { needle: 1, gold_ingot: 4, jade: 1 }, 'table', 'pli');
  // atelier : construire
  r('chest', 1, { '#planks': 8 }, 'table'); r('furnace', 1, { '#stone': 8 }, 'table');
  r('bed', 1, { '#planks': 3, paper: 3 }, 'table'); r('door', 2, { '#planks': 4, paper: 2 }, 'table', 'bloc'); r('ladder', 4, { stick: 5 }, 'table', 'bloc');
  r('fence', 4, { '#planks': 2, stick: 2 }, 'table', 'bloc'); r('lantern', 2, { paper: 2, torch: 1, stick: 1 }, 'table', 'bloc');
  r('lamp_red', 2, { paper_red: 2, torch: 1 }, 'table', 'bloc'); r('stone_lantern', 1, { '#stone': 3, torch: 1 }, 'table', 'bloc');
  r('shoji', 4, { paper: 3, stick: 3 }, 'table', 'bloc');
  r('stonebricks', 4, { stone: 4 }, 'table', 'bloc'); r('whitewall', 4, { stone: 2, paper: 1 }, 'table', 'bloc'); r('sandstone', 2, { sand: 4 }, 'table', 'bloc');
  r('tile_red', 4, { bricks: 2, clay: 1 }, 'table', 'bloc'); r('tile_blue', 4, { bricks: 2, flower_blue: 1 }, 'table', 'bloc');
  r('gold_trim', 4, { '#planks': 4, gold_ingot: 1 }, 'table', 'bloc');
  r('env_bricks', 4, { env_stone: 4 }, 'table', 'bloc'); r('sk_bricks', 4, { sk_stone: 4 }, 'table', 'bloc');
  r('hay', 1, { wheat: 4 }, 'table', 'bloc'); r('crate', 1, { '#planks': 6 }, 'table', 'bloc'); r('path', 2, { dirt: 2, stick: 1 }, 'hand', 'bloc');
  const slabSrc = { oak: '#planks', stone: 'stonebricks', tile_red: 'tile_red', tile_blue: 'tile_blue', sandstone: 'sandstone', cherry: 'planks_cherry' };
  for (const k in slabSrc) { r('slab_' + k, 6, { [slabSrc[k]]: 3 }, 'table', 'bloc'); r('stair_' + k, 4, { [slabSrc[k]]: 3 }, 'table', 'bloc'); }
  r('paper_white', 4, { paper: 4 }, 'hand', 'bloc');
  for (const [k, d] of [['red', 'flower_red'], ['blue', 'flower_blue'], ['yellow', 'wheat'], ['green', 'cactus'], ['pink', 'berries'], ['black', 'graphite'], ['orange', 'clay']]) r('paper_' + k, 4, { paper_white: 4, [d]: 1 }, 'hand', 'bloc');
  r('iron_block', 1, { iron_ingot: 9 }, 'table', 'bloc'); r('gold_block', 1, { gold_ingot: 9 }, 'table', 'bloc'); r('jade_block', 1, { jade: 9 }, 'table', 'bloc');
  r('foldstone', 2, { stonebricks: 4, jade: 1, ink_sac: 2 }, 'table', 'pli');
  // cuisine
  r('bread', 1, { wheat: 3 }, 'table', 'cuisine'); r('soup', 1, { mushroom: 2, berries: 1 }, 'table', 'cuisine');
  r('mochi', 2, { wheat: 2, berries: 2, flower_white: 1 }, 'table', 'cuisine');
  // four : 1 combustible requis (géré par le jeu)
  r('iron_ingot', 1, { iron_raw: 1 }, 'furnace', 'four'); r('gold_ingot', 1, { gold_raw: 1 }, 'furnace', 'four');
  r('meat', 1, { meat_raw: 1 }, 'furnace', 'four'); r('fish', 1, { fish_raw: 1 }, 'furnace', 'four');
  r('glass', 1, { sand: 1 }, 'furnace', 'four'); r('bricks', 1, { clay: 1 }, 'furnace', 'four'); r('stone', 1, { cobble: 1 }, 'furnace', 'four');
  r('graphite', 1, { '#log': 2 }, 'furnace', 'four');

  // « Les Bâtisseurs » : toujours à la suite, les fours enregistrent le numéro des recettes
  r('pal_fox', 1, { paper_orange: 4, leather: 2, string: 3, paper: 6 }, 'table', 'pal'); r('pal_turtle', 1, { paper_green: 4, chest: 1, leather: 3, string: 3 }, 'table', 'pal');
  r('pal_deer', 1, { paper_white: 6, leather: 4, stick: 6, string: 4, iron_ingot: 2 }, 'table', 'pal'); r('pal_crane', 1, { paper_white: 12, feather: 8, string: 8, gold_ingot: 3, jade: 2 }, 'table', 'pal');
  r('banner', 1, { paper_red: 3, stick: 3, string: 2 }, 'table', 'bourg'); r('rack', 1, { '#planks': 4, iron_ingot: 1, stick: 2 }, 'table', 'bourg'); r('shelf', 1, { '#planks': 4, paper: 6 }, 'table', 'bourg');
  r('sky_lantern', 2, { paper: 3, torch: 1, string: 1 }, 'hand', 'bourg'); r('candle', 2, { wax: 1, string: 1 }, 'hand', 'bloc');
  r('parquet', 4, { planks_maple: 4 }, 'table', 'bloc'); r('carpet', 4, { paper_red: 2, string: 4 }, 'table', 'bloc'); r('letter_tile', 4, { stonebricks: 4, letter: 1 }, 'table', 'bloc'); r('shelf_wood', 4, { '#planks': 4, clay: 1 }, 'table', 'bloc');
  for (const [k, d] of [['red', 'flower_red'], ['blue', 'flower_blue'], ['green', 'cactus'], ['gold', 'wheat']]) r('book_' + k, 2, { paper: 4, leather: 1, [d]: 1 }, 'table', 'bloc');
  r('pages', 2, { paper: 6 }, 'table', 'bloc'); r('gold_trim', 4, { '#planks': 4, gold_leaf: 2 }, 'table', 'bloc'); r('gold_ingot', 1, { gold_leaf: 3 }, 'furnace', 'four');

  // « Entracte » (toujours à la suite)
  r('theatre_ticket', 1, { paper_red: 1, paper_black: 1, gold_ingot: 1 }, 'table', 'voyage');
  r('lantern_show', 1, { lantern: 1, iron_ingot: 2, paper_black: 2, sequin: 2 }, 'table', 'equip'); r('rod', 1, { stick: 3, string: 3 }, 'table', 'equip');
  r('press', 1, { '#planks': 4, iron_ingot: 3, wax: 1 }, 'table', 'equip');
  r('wax', 1, { berries: 3, '#flower': 1, graphite: 1 }, 'table');
  r('shade', 4, { paper_black: 2, ink_sac: 1 }, 'table', 'bloc'); r('glow', 4, { paper_white: 2, torch: 2 }, 'table', 'bloc');
  r('proj', 1, { iron_ingot: 1, glass: 1, torch: 2 }, 'table', 'bloc'); r('curtain', 4, { paper_red: 3, string: 3 }, 'table', 'bloc'); r('stage', 4, { '#planks': 4 }, 'table', 'bloc');
  r('screen', 2, { paper_white: 2, torch: 1, stick: 2 }, 'table', 'bloc'); r('trap', 1, { stage: 1, iron_ingot: 1, string: 2 }, 'table', 'bloc'); r('rope', 6, { string: 3 }, 'hand', 'bloc');
  r('star_hang', 2, { paper_yellow: 1, string: 1, torch: 1 }, 'hand', 'bloc'); r('moon_block', 2, { paper_yellow: 2, torch: 1 }, 'table', 'bloc');
  for (const [k, d] of [['red', 'paper_red'], ['blue', 'paper_blue'], ['green', 'paper_green'], ['gold', 'paper_yellow']]) r('calque_' + k, 4, { glass: 2, [d]: 1 }, 'table', 'bloc');
  r('card_black', 4, { paper: 2, graphite: 1 }, 'table', 'bloc'); r('sequin', 3, { gold_leaf: 1 }, 'hand'); r('sequin', 4, { gold_ingot: 1 }, 'table');
  r('fish', 1, { '#prise': 1 }, 'furnace', 'four'); r('fish_stew', 1, { '#prise': 3, berries: 1, mushroom: 1 }, 'table', 'cuisine');

  // « Sous la Feuille » (toujours à la suite)
  r('charge', 2, { paper: 3, graphite: 3, string: 1 }, 'table', 'equip'); r('charge', 3, { paper: 3, cinnabar: 1, string: 1 }, 'table', 'equip');
  r('glowstick', 4, { stick: 1, glowcap: 2 }, 'hand', 'equip'); r('glowstick', 6, { stick: 1, amber: 1 }, 'hand', 'equip');
  r('diapason', 1, { iron_ingot: 3, prism: 2 }, 'table', 'equip'); r('lamp_miner', 1, { iron_ingot: 1, amber: 1, glass: 1 }, 'table', 'bloc');
  r('pick_ember', 1, { pick_jade: 1, cinnabar: 5, amber: 2 }, 'table', 'equip'); r('sword_ember', 1, { sword_jade: 1, cinnabar: 4, amber: 2 }, 'table', 'equip'); r('armor_cinnabar', 1, { armor_jade: 1, cinnabar: 8 }, 'table', 'equip');
  r('rail', 8, { iron_ingot: 1, stick: 2 }, 'table', 'bloc'); r('pot', 2, { clay: 2 }, 'furnace', 'four'); r('velvet_soup', 1, { glowcap: 2, mushroom: 1 }, 'table', 'cuisine');
  r('chalk_bricks', 4, { chalk: 4 }, 'table', 'bloc'); r('carbon_bricks', 4, { carbon: 4 }, 'table', 'bloc'); r('amber_block', 1, { amber: 4 }, 'table', 'bloc'); r('cinnabar_block', 1, { cinnabar: 9 }, 'table', 'bloc');
  r('prism_lamp', 1, { prism: 3, amber: 1 }, 'table', 'bloc'); r('crystal', 1, { prism: 4 }, 'table', 'bloc'); r('paper', 2, { bone: 1 }, 'hand'); r('glass', 2, { chalk: 1, sand: 1 }, 'furnace', 'four');

  /* ------------------------------------------------------------------ */
  /* CRÉATURES — model = nom du fichier dans models/                      */
  /* ------------------------------------------------------------------ */
  TP.mobs = {
    hare: { name: 'Lièvre plié', hp: 6, w: .5, h: .6, speed: 3.6, ai: 'skittish', drops: [['meat_raw', 1, 1], ['leather', 0, 1]], biomes: ['plains', 'cherry', 'autumn', 'peaks'] },
    deer: { name: 'Cerf de papier', hp: 14, w: .9, h: 1.6, speed: 4.2, ai: 'herd', drops: [['meat_raw', 1, 3], ['leather', 1, 2]], biomes: ['plains', 'autumn', 'cherry', 'peaks'] },
    boar: { name: 'Sanglier kraft', hp: 16, w: .9, h: .9, speed: 3.4, ai: 'neutral', dmg: 3, drops: [['meat_raw', 2, 3], ['leather', 1, 2]], biomes: ['bamboo', 'autumn', 'marsh', 'desert', 'cliffs'] },
    crane: { name: 'Grue', hp: 8, w: .7, h: 1.5, speed: 2.2, ai: 'bird', drops: [['feather', 1, 3]], biomes: ['marsh', 'plains', 'bamboo', 'cherry'] },
    koi: { name: 'Carpe koï', hp: 4, w: .6, h: .4, speed: 2.4, ai: 'fish', drops: [['fish_raw', 1, 1]], biomes: ['water'] },
    turtle: { name: 'Tortue cartonnée', hp: 22, w: 1, h: .6, speed: .9, ai: 'slow', drops: [['jade', 0, 1]], biomes: ['beach', 'desert'] },
    fox: { name: 'Renard origami', hp: 10, w: .6, h: .7, speed: 4.6, ai: 'curious', drops: [['leather', 0, 1]], biomes: ['autumn', 'peaks', 'cherry'] },
    crumpler: { name: 'Froissé', hp: 18, w: .7, h: 1.7, speed: 3.5, ai: 'melee', dmg: 3, hostile: true, drops: [['crumple', 1, 2], ['paper', 0, 2]] },
    spitter: { name: "Cracheur d'encre", hp: 14, w: .9, h: .9, speed: 2, ai: 'ranged', dmg: 3, hostile: true, drops: [['ink_sac', 1, 2]] },
    scissor: { name: 'Araignée-ciseaux', hp: 16, w: 1.1, h: .8, speed: 3.8, ai: 'leaper', dmg: 4, hostile: true, drops: [['string', 1, 3], ['iron_raw', 0, 1]] },
    bat: { name: 'Pliure noire', hp: 8, w: .6, h: .5, speed: 4.4, ai: 'flyer', dmg: 2, hostile: true, drops: [['feather', 0, 1], ['crumple', 0, 1]] },
    guardian: { name: 'Gardien de Kirigami', hp: 260, w: 2.2, h: 4, speed: 2.2, ai: 'boss', dmg: 7, hostile: true, boss: true, drops: [['guard_core', 1, 1], ['jade', 4, 6]] },
    eraser: { name: 'Gommeur', hp: 24, w: 1, h: 1.2, speed: 2.4, ai: 'melee', dmg: 4, hostile: true, drops: [['pigment', 1, 2]] },
    boss: { name: 'Le Froisseur', hp: 620, w: 3, h: 5.2, speed: 2.6, ai: 'boss', dmg: 9, hostile: true, boss: true, drops: [['heart', 1, 1]] },
    midnight: { name: 'Cerf de Minuit', hp: 140, w: 1.3, h: 2.3, speed: 6.5, ai: 'boss', dmg: 6, hostile: true, boss: true, drops: [['night_antler', 1, 1]] },
    villager_a: { name: 'Habitant', hp: 40, w: .7, h: 1.8, speed: 1.4, ai: 'npc' },
    villager_b: { name: 'Habitante', hp: 40, w: .7, h: 1.8, speed: 1.4, ai: 'npc' },
    elder: { name: 'Doyen', hp: 40, w: .7, h: 1.8, speed: 1, ai: 'npc' },
    guard: { name: 'Garde', hp: 60, w: .7, h: 1.9, speed: 1.4, ai: 'npc' },
    // compagnons (model : fichier utilisé, scale : taille à l'écran)
    pal_fox: { name: 'Renard', hp: 34, w: .6, h: .7, speed: 6.6, ai: 'pal', dmg: 5 },
    pal_turtle: { name: 'Tortue-coffre', hp: 70, w: 1, h: 1, speed: 4.6, ai: 'pal' },
    pal_deer: { name: 'Cerf de selle', hp: 60, w: .9, h: 1.7, speed: 8, ai: 'pal' },
    pal_crane: { name: 'Grande grue', hp: 70, w: 1.5, h: 2, speed: 3, ai: 'pal', model: 'giant_crane', scale: .6 },
    // la Grande Bibliothèque
    bookworm: { name: 'Ver relieur', hp: 26, w: .9, h: .9, speed: 3.6, ai: 'melee', dmg: 4, hostile: true, drops: [['paper', 1, 4], ['string', 1, 2]] },
    glyph: { name: 'Lettre volante', hp: 12, w: .7, h: .7, speed: 4.8, ai: 'flyer', dmg: 3, hostile: true, drops: [['letter', 1, 2]] },
    inkpot: { name: 'Encrier à pattes', hp: 22, w: .9, h: 1, speed: 2.4, ai: 'ranged', dmg: 4, hostile: true, drops: [['ink_sac', 1, 3]] },
    binder: { name: 'Le Relieur', hp: 760, w: 2.2, h: 5, speed: 2.7, ai: 'boss', dmg: 9, hostile: true, boss: true, drops: [['binder_thread', 1, 1]] },
    owl: { name: 'Chouette libraire', hp: 40, w: .8, h: 1.7, speed: 1.1, ai: 'npc' },
    // le Théâtre d'Ombres — shy : la lumière lui fait mal
    cutout: { name: 'Figurant', hp: 24, w: .7, h: 1.8, speed: 3.3, ai: 'melee', dmg: 4, hostile: true, shy: 1, drops: [['sequin', 1, 2], ['paper', 0, 2]] },
    moth: { name: 'Phalène', hp: 14, w: .7, h: .6, speed: 4.6, ai: 'flyer', dmg: 3, hostile: true, drops: [['sequin', 0, 1], ['feather', 0, 1]] },
    // « Sous la Feuille »
    snail: { name: 'Escargot-lampion', hp: 10, w: .8, h: .8, speed: .8, ai: 'slow', drops: [['wax', 1, 1], ['glowstick', 0, 2]] },
    geodin: { name: 'Géodin', hp: 36, w: 1.1, h: 1.6, speed: 2.4, ai: 'melee', dmg: 5, hostile: true, drops: [['prism', 0, 2], ['cobble', 1, 3], ['amber', 0, 1]] },
    wick: { name: 'Mèche folle', hp: 18, w: .7, h: 1.3, speed: 2.6, ai: 'ranged', dmg: 4, shot: 'feu', fire: 1, hostile: true, drops: [['wax', 1, 2], ['cinnabar', 0, 1]] },
    jarling: { name: 'Jarre mal lunée', hp: 16, w: .7, h: .9, speed: 4, ai: 'leaper', dmg: 3, hostile: true, drops: [['gold_raw', 0, 2], ['clay', 1, 1], ['glowstick', 0, 2]] },
    waxheart: { name: 'Le Cœur de Cire', hp: 460, w: 2.4, h: 4, speed: 2.3, ai: 'boss', dmg: 8, fire: 1, hostile: true, boss: true, drops: [['cinnabar', 9, 14], ['amber', 4, 7], ['wax_heart', 1, 1]] },
    mole: { name: 'Taupe', hp: 40, w: .8, h: 1.4, speed: 1.2, ai: 'npc' },
    marionette: { name: 'Pantin', hp: 30, w: .7, h: 1.6, speed: 3.6, ai: 'leaper', dmg: 5, hostile: true, drops: [['string', 1, 3], ['sequin', 0, 2]] },
    shadow: { name: 'Ton Ombre', hp: 560, w: 1.1, h: 2.9, speed: 3.6, ai: 'boss', dmg: 8, hostile: true, boss: true, scale: 1.6, drops: [['sequin', 14, 20]] },
    prompter: { name: 'La Souffleuse', hp: 40, w: .8, h: 1.6, speed: 1, ai: 'npc' },
    showman: { name: 'Séraphin', hp: 40, w: .7, h: 1.9, speed: 1.2, ai: 'npc' },
    pal_shadow: { name: 'Ombre', hp: 60, w: .6, h: 1.8, speed: 6.8, ai: 'pal', dmg: 8, model: 'shadow' },
  };

  /* ------------------------------------------------------------------ */
  /* BIOMES                                                              */
  /* ------------------------------------------------------------------ */
  TP.biomes = {
    plains: { name: 'Plaines de Washi', grass: [142, 190, 92], fog: [198, 222, 226] },
    cherry: { name: 'Bois des Cerisiers', grass: [156, 200, 122], fog: [243, 214, 222] },
    desert: { name: 'Dunes de Kraft', grass: [205, 184, 110], fog: [240, 218, 178] },
    cliffs: { name: 'Falaises Vermillon', grass: [186, 160, 84], fog: [240, 200, 172] },
    bamboo: { name: 'Bambouseraie', grass: [92, 170, 86], fog: [190, 222, 198] },
    marsh: { name: "Marais d'Encre", grass: [102, 128, 106], fog: [146, 164, 172] },
    autumn: { name: "Forêt d'Érables", grass: [190, 164, 74], fog: [240, 212, 178] },
    peaks: { name: 'Pics de Vélin', grass: [150, 182, 158], fog: [220, 230, 240] },
    ocean: { name: 'Mer Plissée', grass: [140, 186, 110], fog: [186, 216, 228] },
    reverse: { name: "L'Envers", grass: [80, 60, 120], fog: [34, 22, 58] },
    draft: { name: 'Le Brouillon', grass: [255, 255, 255], fog: [246, 243, 234] },
    library: { name: 'La Grande Bibliothèque', grass: [196, 178, 120], fog: [92, 60, 38] },
    theatre: { name: 'Théâtre d’Ombres, acte du Couchant', grass: [70, 58, 74], fog: [250, 176, 92] },
    theatre_night: { name: 'Théâtre d’Ombres, acte de la Nuit', grass: [58, 60, 86], fog: [112, 150, 214] },
    theatre_dawn: { name: 'Théâtre d’Ombres, acte de l’Aube', grass: [78, 58, 78], fog: [246, 164, 178] },
  };
  TP.biomeKeys = Object.keys(TP.biomes);
  TP.dims = { over: { name: 'La Feuille' }, draft: { name: 'Le Brouillon' }, reverse: { name: "L'Envers" }, library: { name: 'La Grande Bibliothèque' }, theatre: { name: 'Le Théâtre d’Ombres' } };
  TP.dimSeed = { over: 0, draft: 7, reverse: 13, library: 29, theatre: 43 };   // décalage de graine de chaque monde
})(typeof self !== 'undefined' ? self : globalThis);
