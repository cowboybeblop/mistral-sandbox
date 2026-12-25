// Terres Pliées — « Sous la Feuille » : Gaspard, le camp du fond, les régions du dessous et le Cœur de Cire.
const L = (who, text) => ({ who, text }), N = (text) => ({ who: 'narrateur', text });

/* ==================================================================== */
export const npcs = {
  gaspard: {
    name: 'Gaspard', role: 'Chef du fond', model: 'mole', color: '#ffffff', site: 'mine_camp',
    idle: [
      'En bas, il fait toujours la même heure. On déjeune souvent.',
      'Je n’y vois rien. J’ai pris des lunettes. Je n’y vois rien, mais net.',
      'Une galerie, ça s’écoute. Si elle craque, on sort. Si elle se tait, on court.',
      'La surface ? Trop de lumière, pas assez de murs. On ne sait pas où s’appuyer.',
      'J’ai creusé tout droit pendant six ans. Je suis arrivé chez moi. Belle surprise.',
      'Les escargots, on ne les touche pas. Ils éclairent, ils ne disent rien. De bons collègues.',
    ],
    byAct: { 6: ['Tu as plié le monde dans tous les sens, il paraît. Ici, on a juste senti un courant d’air.'] },
    trades: [
      { give: { amber: 1 }, get: { charge: 3 } }, { give: { iron_ingot: 2 }, get: { glowstick: 10 } }, { give: { gold_ingot: 1 }, get: { lamp_miner: 3 } }, { give: { bone: 6 }, get: { gold_ingot: 1 } }, { give: { prism: 3 }, get: { jade: 1 } }, { give: { bread: 2 }, get: { rail: 12 } }, { give: { cinnabar: 2 }, get: { wax: 6 } },
    ],
  },
};

/* ==================================================================== */
export const quests = {
  g_trou: {
    act: 1, side: true, title: 'Un trou avec un toit', giver: null, auto: true, after: ['a1_origa'],
    summary: 'Quelqu’un a construit une petite tour en bois au-dessus d’un trou, pas loin d’Origa. La nuit, le trou est allumé.',
    intro: [
      N('Les gens d’Origa en parlent à voix basse : dehors, il y a une tour en bois. Pas haute. Mais dessous, c’est profond.'),
      N('Une roue, une corde, une échelle. Et tout en bas, quelqu’un qui chante faux.'),
    ],
    steps: [
      { type: 'reach', site: 'mine_camp', text: 'Trouve le chevalement de bois, près d’Origa' },
      { type: 'talk', npc: 'gaspard', site: 'mine_camp', text: 'Descends par l’échelle et parle à Gaspard', lines: [
        L('gaspard', 'Tiens, des pieds. Ça faisait longtemps. D’habitude, il ne descend que de l’eau.'),
        L('gaspard', 'Gaspard, chef du fond. Le reste de l’équipe est parti chercher du pain. Il y a neuf ans.'),
        L('gaspard', 'Tu crois que la Feuille est mince ? Regarde. Il y a des forêts, là-dessous. Des lacs. Un désert, même. Quelqu’un a dû le ranger là.'),
      ] },
    ],
    outro: [
      L('gaspard', 'Prends ces bâtons. Tu les lances, ils se collent, ils éclairent. Si tu entends « plouf », recule.'),
    ],
    rewards: { glowstick: 12, torch: 8 },
  },
  g_jarres: {
    act: 1, side: true, title: 'La vaisselle d’avant', giver: 'gaspard', after: ['g_trou'],
    summary: 'Les anciens laissaient des jarres partout. Il y a des choses dedans. Parfois, c’est vivant.',
    intro: [
      L('gaspard', 'Les anciens rangeaient tout dans des jarres. Puis ils perdaient la jarre. Ils recommençaient. Résultat, il y en a partout.'),
      L('gaspard', 'Casse-les, personne ne viendra les réclamer. Si l’une d’elles te mord, c’est qu’elle était occupée.'),
    ],
    steps: [{ type: 'pot', n: 5, text: 'Casse 5 jarres dans les grottes' }],
    outro: [
      L('gaspard', 'Tu y as pris goût, je l’entends d’ici. Tiens, mon vieux diapason. Je n’ai plus l’oreille.'),
      L('gaspard', 'Tu le frappes, les minerais répondent. Le fer dit « mi ». L’or fait semblant de ne pas avoir entendu, puis il répond quand même.'),
    ],
    rewards: { diapason: 1 },
  },
  g_ambre: {
    act: 1, side: true, title: 'L’oreille contre la pierre', giver: 'gaspard', after: ['g_jarres'],
    summary: 'Avec le diapason, on voit le minerai à travers la roche. Gaspard voudrait de l’ambre.',
    intro: [
      L('gaspard', 'Il me faut de l’ambre. C’est de la colle très vieille. Elle tient chaud la nuit et elle ne se plaint jamais.'),
      L('gaspard', 'Il y en a un peu partout, et beaucoup sous le sable et au jardin. Sonne, regarde, creuse. Dans cet ordre.'),
    ],
    steps: [
      { type: 'ping', n: 1, text: 'Frappe le diapason dans une grotte' },
      { type: 'give', npc: 'gaspard', item: 'amber', n: 3, site: 'mine_camp', text: 'Rapporte 3 morceaux d’ambre à Gaspard', lines: [L('gaspard', 'Regarde, il y a un moustique dedans. Il a l’air reposé.')] },
    ],
    outro: [L('gaspard', 'Avec ça, on fait des charges pliées. Du papier, du graphite, un peu d’ambre. Et de la distance.')],
    rewards: { charge: 4, graphite: 8 },
  },
  g_boum: {
    act: 1, side: true, title: 'Éloigne-toi un peu', giver: 'gaspard', after: ['g_ambre'],
    summary: 'Une charge pliée ouvre la roche d’un coup. Il faut juste ne pas être à côté.',
    intro: [
      L('gaspard', 'La pioche, c’est bien. C’est honnête. Mais il y a des jours où on n’a pas envie d’être honnête.'),
      L('gaspard', 'Tu poses, ça siffle, tu cours. Accroupi, tu la poses sans l’allumer. Pas chez moi, s’il te plaît. J’ai des verres.'),
    ],
    steps: [
      { type: 'blast', n: 3, text: 'Fais sauter 3 charges pliées, loin du camp' },
      { type: 'talk', npc: 'gaspard', site: 'mine_camp', text: 'Reviens voir Gaspard', lines: [L('gaspard', 'Hein ? Parle plus fort. Non, c’est moi. Attends. Voilà. Tu disais ?')] },
    ],
    outro: [L('gaspard', 'Tous tes doigts ? Compte-les encore. Bien. Tu es embauché. C’est payé en charges.')],
    rewards: { charge: 6, lamp_miner: 4 },
  },
  g_tour: {
    act: 2, side: true, title: 'Le tour du propriétaire', giver: 'gaspard', after: ['g_jarres'],
    summary: 'Le dessous a ses pays. Gaspard n’en connaît que deux, et encore, de nom.',
    intro: [
      L('gaspard', 'J’ai une carte du dessous. Elle est toute noire. Je crois que c’est la bonne, mais ça ne m’avance pas.'),
      L('gaspard', 'Va voir. Les ombrelles, les géodes, le jardin, la glace, le sable. Ça change selon le pays du dessus. Ton carnet notera, page « Dessous ».'),
    ],
    steps: [
      { type: 'region', n: 5, text: 'Découvre 5 régions du dessous' },
      { type: 'talk', npc: 'gaspard', site: 'mine_camp', text: 'Raconte à Gaspard', lines: [L('gaspard', 'Des ombrelles plus hautes que des maisons ? Et moi qui mets un casque.')] },
    ],
    outro: [L('gaspard', 'Tiens, du velouté de lumignons. Ça sent le pied, mais on y voit dans le noir pendant une minute et demie.')],
    rewards: { velvet_soup: 4, prism: 4 },
  },
  g_golem: {
    act: 2, side: true, title: 'Des cailloux qui insistent', giver: 'gaspard', after: ['g_jarres'],
    summary: 'Les géodins dorment dans les géodes. Mal réveillés, ils marchent. Ils ne sont jamais bien réveillés.',
    intro: [
      L('gaspard', 'J’ai voulu m’asseoir sur un rocher. Il s’est levé. Il avait l’air encore plus gêné que moi.'),
      L('gaspard', 'Ils traînent près des géodes et dans la craie. Ils tapent fort et lentement. Fais l’inverse.'),
    ],
    steps: [{ type: 'kill', mob: 'geodin', n: 3, text: 'Rendors 3 géodins' }],
    outro: [L('gaspard', 'Tu as gardé les éclats ? Fais-en une lampe. Ça projette des couleurs au plafond. On se croirait riche.')],
    rewards: { prism: 5, iron_ingot: 6 },
  },
  g_rouge: {
    act: 2, side: true, title: 'Le rouge du fond', giver: 'gaspard', after: ['g_boum'],
    summary: 'Le cinabre, c’est le rouge des grands sceaux. Il pousse au bord de la cire en fusion, tout en bas.',
    intro: [
      L('gaspard', 'Toute la cire du monde vient d’en dessous de nous. Les sceaux, les bougies, le vernis des notaires. Ça coule, là-bas. Ça luit.'),
      L('gaspard', 'Au bord, il y a du cinabre. Il faut une bonne pioche, et des semelles auxquelles tu ne tiens pas.'),
      L('gaspard', 'La croûte noire brûle si tu traînes dessus. Marche accroupi. Et si le sol souffle, laisse-toi porter : c’est un ascenseur.'),
    ],
    steps: [
      { type: 'region', region: 'forge', n: 1, text: 'Descends jusqu’aux Forges de cire, tout au fond' },
      { type: 'give', npc: 'gaspard', item: 'cinnabar', n: 4, site: 'mine_camp', text: 'Rapporte 4 cinabres à Gaspard (pioche en jade)', lines: [L('gaspard', 'Ce rouge… Ma grand-mère fermait ses lettres avec. On ne les ouvrait jamais. Trop beau.')] },
    ],
    outro: [
      L('gaspard', 'Tu as entendu, en bas ? Boum. Boum. Je croyais que c’était mon cœur. J’ai vérifié. Le mien fait « tic ».'),
    ],
    rewards: { cinnabar: 4, amber: 3 },
  },
  g_coeur: {
    act: 2, side: true, legend: true, title: 'Le Cœur de Cire', giver: 'gaspard', after: ['g_rouge'],
    summary: 'Quelque chose bat au fond des forges. Toute la cire du monde coule de là.',
    intro: [
      L('gaspard', 'J’ai suivi le bruit. Il y a un puits de pierre noire, à la surface. Quatre lanternes, pas de panneau. Quand il n’y a pas de panneau, c’est mauvais signe.'),
      L('gaspard', 'Au fond, une île sur un lac de cire. Et au milieu, le premier sceau du monde. Celui qui a tout fermé.'),
      L('gaspard', 'Il n’est pas méchant. Il chauffe depuis si longtemps, sans rien à sceller, que ça lui est monté à la tête.'),
      L('gaspard', 'Prends de quoi manger. Une armure de cinabre, si tu peux. Et ne tombe pas de l’île.'),
    ],
    steps: [
      { type: 'reach', site: 'wax_heart', text: 'Trouve le puits de pierre noire' },
      { type: 'altar', site: 'wax_heart', text: 'Descends jusqu’à l’île et touche l’autel' },
      { type: 'kill', mob: 'waxheart', n: 1, site: 'wax_heart', text: 'Calme le Cœur de Cire' },
      { type: 'give', npc: 'gaspard', item: 'wax_heart', n: 1, site: 'mine_camp', text: 'Rapporte le Cœur à Gaspard', lines: [
        L('gaspard', 'Il bat encore. Tout doucement. Il est tiède, touche. Non, ne touche pas. Il est tiède pour moi.'),
        L('gaspard', 'Je vais le mettre sur l’étagère, près du poêle. Il me tiendra compagnie. Et le pain sera chaud, si l’équipe revient.'),
      ] },
    ],
    outro: [
      N('Le soir même, au fond du puits, on entend deux choses : une taupe qui chante faux, et quelque chose de lourd qui bat la mesure.'),
      L('gaspard', 'Ma pioche des grands jours. Elle fond le minerai en le cassant. Moi, elle me brûle les moustaches.'),
    ],
    rewards: { pick_ember: 1, prism_lamp: 4 },
  },
};

/* ==================================================================== */
export const pages = [
  { id: 'page_g1', title: 'Consigne du fond', text: 'On ne siffle pas dans les galeries. On ne tape pas sur les géodes. On ne nourrit pas les jarres. En cas de doute, on remonte. En cas de certitude aussi. — La direction du fond' },
  { id: 'page_g2', title: 'Lettre jamais remontée', text: 'Chère maman, ici tout va bien. J’ai trouvé une forêt sous la forêt. Je voulais t’en rapporter une branche mais elle éclairait trop, on n’aurait pas dormi. Je t’embrasse d’en bas.' },
  { id: 'page_g3', title: 'Note sur la cire', text: 'La première fois qu’on a fermé quelque chose, il a fallu de la cire. On a creusé. On en a trouvé beaucoup trop. Depuis, on ferme tout, pour écouler le stock.' },
];
export const tips = [
  'Sous terre, lance un bâton de lueur : il éclaire là où il se colle.',
  'Le diapason montre les minerais à travers la roche. Chaque couleur est un minerai.',
  'Accroupi, une charge pliée se pose sans s’allumer. Un clic dessus allume la mèche.',
  'Une charge ramasse tout le minerai autour d’elle. La roche, un peu moins.',
  'Les pics du plafond se décrochent quand on court dessous. Les créatures n’aiment pas ça non plus.',
  'Un évent souffle vers le haut : saute dedans pour remonter. Accroupi, tu redescends.',
  'La croûte des forges brûle les pieds, sauf si tu marches accroupi ou en armure de cinabre.',
  'Les chapeaux dorés des ombrelles rebondissent.',
  'Les régions du dessous dépendent du pays du dessus : le givre est sous les pics, le kraft sous le désert.',
  'Les jarres cassées donnent des provisions. Une sur dix, environ, n’est pas d’accord.',
];
export const places = {
  mine_camp: { name: 'Le camp du fond', line: 'Deux tentes, un poêle, une taupe. On a connu des palais moins bien tenus.' },
  wax_heart: { name: 'Le puits noir', line: 'Quatre lanternes et pas de panneau. Tout en bas, quelque chose bat.' },
};
export const deaths = {
  melt: ['La cire en fusion garde très bien les empreintes.', 'Tu fais une très jolie bougie.', 'Fondu. Ça arrive aux meilleurs.'],
  blast: ['Tu étais un peu trop près. Un peu beaucoup.', 'La mèche était courte. La réflexion aussi.'],
  stalac: ['Un pic s’est décroché. Il attendait depuis neuf mille ans.', 'Le plafond a eu le dernier mot.'],
  geodin: ['Un caillou mal réveillé t’est passé dessus.', 'Le géodin s’excuse. En géodin.'],
  wick: ['Une mèche folle t’a allumé.', 'Soufflé par une bougie. D’habitude, c’est l’inverse.'],
  jarling: ['Mangé par de la vaisselle.', 'La jarre était occupée. Il fallait frapper.'],
  waxheart: ['Scellé.', 'Le Cœur de Cire a mis un point final.', 'Tampon, date, signature. C’est fermé.'],
};
export const passants = ['Sous ma cave, il y a une autre cave. Elle a des champignons plus grands que moi.', 'Mon cousin est descendu chercher du pain pour des mineurs. Il cherche encore.', 'La nuit, si tu colles l’oreille par terre, ça chante faux.'];
