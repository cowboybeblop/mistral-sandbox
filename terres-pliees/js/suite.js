// Terres Pliées — la suite : compagnons, bourg, nuits, et l'acte 6 (la Grande Bibliothèque).
const L = (who, text) => ({ who, text }), N = (text) => ({ who: 'narrateur', text });

/* ==================================================================== */
export const npcs = {
  hulotte: {
    name: 'Hulotte', role: 'Bibliothécaire de nuit', model: 'owl', color: '#ffffff', site: 'lib_hall',
    idle: [
      'Chut. Non, pas toi. Le rayon du fond.',
      'J’ai lu tous ces livres. Enfin, tous les dos. Les dos disent l’essentiel.',
      'On ne court pas dans la Bibliothèque. On vole, à la rigueur, si on est en retard.',
      'Je dors les yeux ouverts. Ça tient les romans tranquilles.',
      'Le classement est très simple : par couleur, puis par humeur, puis par vengeance.',
    ],
    byAct: { 6: ['Un livre rendu en retard vaut mieux qu’un livre jamais ouvert.', 'Reviens quand tu veux. Ta fiche est à jour. Elle est même jolie.'] },
  },
  errata: {
    name: 'Errata', role: 'Correctrice', model: 'villager_b', color: '#b04a4a', site: 'lib_hall',
    idle: [
      'Tu as une virgule sur la joue. Non, l’autre joue.',
      'Je corrige les livres pendant qu’ils dorment. Ils se réveillent plus polis.',
      'Un jour, j’ai enlevé un « s ». Trois châteaux sont devenus un seul. On m’en parle encore.',
      'Les vers relieurs ne mangent que les mauvaises phrases. Ils sont très gros.',
    ],
    trades: [
      { give: { letter: 2 }, get: { gold_leaf: 3 } }, { give: { gold_leaf: 4 }, get: { jade: 1 } }, { give: { letter: 6 }, get: { foldstone: 1 } }, { give: { ink_sac: 4 }, get: { letter: 1 } }, { give: { leather: 3 }, get: { book_red: 6 } }, { give: { gold_ingot: 2 }, get: { carpet: 16 } },
    ],
  },
  signet_perdu: {
    name: 'Alinéa', role: 'Lecteur égaré', model: 'villager_a', color: '#5a7fa8', site: 'lib_hall',
    idle: [
      'Je suis entré pour emprunter un livre de cuisine. C’était un mardi. Quel siècle, je ne sais plus.',
      'La sortie ? Page 312, je crois. Ou alors c’était le titre.',
      'Je commence toujours un livre par le milieu. Comme ça, il ne me voit pas venir.',
    ],
  },
};

/* ==================================================================== */
export const quests = {
  /* -------------------- compagnons -------------------- */
  c_renard: {
    act: 1, side: true, title: 'Un renard dans la poche', giver: 'confetti', after: ['a1_origa'],
    summary: 'Confetti sait plier un renard. Il lui manque un renard. Et du cuir. Et du papier.',
    intro: [
      L('confetti', 'Tu savais que si on plie très bien une bête, elle se déplie toute seule ?'),
      L('confetti', 'Moi j’ai essayé avec un renard. Il est sorti plat. Il est parti vexé.'),
      L('confetti', 'Toi, t’as des mains de grande personne. Essaie ! À la table, dans « Compagnons ».'),
    ],
    steps: [
      { type: 'pal', item: 'pal_fox', made: 1, text: 'À la table : plie le Renard' },
      { type: 'pal', item: 'pal_fox', text: 'Déplie le Renard au sol' },
      { type: 'dig', n: 1, text: 'Laisse-le flairer : il finit toujours par déterrer quelque chose' },
    ],
    outro: [
      L('confetti', 'IL A DÉTERRÉ UN TRUC ! Est-ce qu’il est à nous ? À toi ? À lui ? On dit qu’il est à lui.'),
      N('Le renard s’assoit sur tes pieds. La question est réglée.'),
    ],
    rewards: { meat: 3, crumple: 4 },
  },
  c_tortue: {
    act: 2, side: true, title: 'La lente livraison', giver: 'mie', after: ['o_pain'],
    summary: 'Mie voudrait livrer son pain à domicile. Sans courir. Elle a une idée à carapace.',
    intro: [
      L('mie', 'Mon rêve : un meuble qui me suit. Avec des tiroirs, et un bon caractère.'),
      L('mie', 'Une tortue, un coffre sur le dos, une lanterne pour le soir. Plie-la, je veux voir si ça marche.'),
      L('mie', 'Enfin, si ça trottine. Marcher, je n’en demande pas tant.'),
    ],
    steps: [
      { type: 'pal', item: 'pal_turtle', made: 1, text: 'À la table : plie la Tortue-coffre' },
      { type: 'pal', item: 'pal_turtle', text: 'Déplie la Tortue-coffre' },
      { type: 'talk', npc: 'mie', site: 'origa', text: 'Montre la tortue à Mie', lines: [
        L('mie', 'Vingt-sept cases ! Je vais pouvoir y ranger tout mon pain, et le chat qui dort dessus.'),
        N('La tortue cligne des yeux, l’un après l’autre. Elle n’est pas pressée d’avoir un avis.'),
      ] },
    ],
    outro: [L('mie', 'Garde-la, va. Moi, mes clients viennent à l’odeur. Tiens, pour la route. La très longue route.')],
    rewards: { bread: 5, lantern: 2, mochi: 1 },
  },
  c_cerf: {
    act: 2, side: true, title: 'Au galop, au papier', giver: 'verge', after: ['a2_velin'],
    summary: 'Le capitaine Vergé cherche un moyen de voyager qui ne tangue pas.',
    intro: [
      L('verge', 'La mer me donne le mal de mer. La terre aussi, un peu. Mais à cheval, jamais.'),
      L('verge', 'On n’a pas de chevaux. On a du beau papier blanc, et une idée de cerf.'),
      L('verge', 'Plie-le, selle-le, et raconte-moi. Doucement, si ça bouge.'),
    ],
    steps: [
      { type: 'pal', item: 'pal_deer', made: 1, text: 'À la table : plie le Cerf de selle' },
      { type: 'ride', item: 'pal_deer', text: 'Déplie-le et monte en selle' },
      { type: 'reach', site: 'origa', text: 'Galope jusqu’à Origa' },
      { type: 'talk', npc: 'verge', site: 'velin', text: 'Raconte la course au capitaine Vergé', lines: [
        L('verge', 'Et ça sautait ? Deux mètres ? Je… je vais m’asseoir. Continue. Non. Arrête. Continue.'),
      ] },
    ],
    outro: [L('verge', 'Voilà pour toi. Moi, je vais faire un tour de quai. À pied. En me tenant au mur.')],
    rewards: { leather: 4, gold_ingot: 3, dart: 16 },
  },
  c_grue: {
    act: 3, side: true, title: 'Plus haut que les toits', giver: 'pochoir', after: ['a3_gardien'],
    summary: 'Pochoir a promis aux enfants de Kirigami qu’on pouvait voler. Il a parlé trop vite.',
    intro: [
      L('pochoir', 'J’ai dit : « Bien sûr que ça vole, une grue en papier. » Devant dix-sept enfants. Avec des carnets.'),
      L('pochoir', 'Il en faudrait une grande. Assez grande pour une personne, et assez bonne pour ne pas la lâcher.'),
      L('pochoir', 'Attention : elle s’essouffle. Quand elle n’a plus d’air, elle plane. Prévois la suite.'),
    ],
    steps: [
      { type: 'pal', item: 'pal_crane', made: 1, text: 'À la table : plie la Grande Grue' },
      { type: 'ride', item: 'pal_crane', text: 'Déplie-la et monte sur son dos' },
      { type: 'haut', n: 1, text: 'Vole au-dessus des nuages bas (altitude 100)' },
    ],
    outro: [
      N('En bas, dix-sept enfants minuscules lèvent dix-sept carnets.'),
      L('pochoir', 'Ils ont noté « ça vole ». Souligné deux fois. Je te dois ma réputation, et ma prochaine sieste.'),
    ],
    rewards: { feather: 8, sky_lantern: 6, jade: 3 },
  },

  /* -------------------- le bourg -------------------- */
  b_banniere: {
    act: 1, side: true, title: 'Un nom sur la Feuille', giver: 'equerre', after: ['a1_origa'],
    summary: 'Équerre pense que tu devrais fonder un bourg. Elle a déjà des avis sur le toit.',
    intro: [
      L('equerre', 'J’ai vu ton abri. Il tient. C’est déjà plus que la moitié d’Origa.'),
      L('equerre', 'Tu sais ce qu’il y a, sur les routes ? Des gens sans toit, et des toits sans gens. Quelqu’un devrait présenter les deux.'),
      L('equerre', 'Plante une bannière, donne-lui un nom. Bâtis une vraie maison : des murs, un toit, une porte, un futon, une lumière. Et attends.'),
    ],
    steps: [
      { type: 'craft', item: 'banner', n: 1, text: 'À la table : une bannière de bourg' },
      { type: 'bourg', text: 'Plante-la loin des villes et donne un nom au bourg' },
      { type: 'folk', n: 1, text: 'Bâtis une maison fermée, éclairée, avec porte et futon : 1 habitant' },
      { type: 'talk', npc: 'equerre', site: 'origa', text: 'Annonce la nouvelle à Équerre', lines: [
        L('equerre', 'Quelqu’un a emménagé ? Et la porte ferme ? Toute seule ? Assieds-toi, raconte-moi la porte.'),
      ] },
    ],
    outro: [L('equerre', 'Un conseil : l’atelier que tu poses dans la maison décide du métier. Un four, une forge. Un râtelier, un garde. Un lit seul, un paresseux.')],
    rewards: { planks_oak: 32, door: 2, lantern: 4 },
  },
  b_hameau: {
    act: 2, side: true, title: 'Trois lumières le soir', giver: 'equerre', after: ['b_banniere'],
    summary: 'Une maison, c’est un abri. Trois, c’est une adresse.',
    intro: [
      L('equerre', 'Une maison, ça se visite. Trois maisons, ça se raconte. Fais-moi un endroit qui se raconte.'),
      L('equerre', 'Et rends service : les habitants accrochent leurs commandes à la bannière. C’est comme ça qu’un nom circule.'),
    ],
    steps: [
      { type: 'folk', n: 3, text: 'Loge 3 habitants dans ton bourg' },
      { type: 'order', n: 2, text: 'Livre 2 commandes d’habitants' },
      { type: 'lvl', n: 1, text: 'Fais de ton bourg un hameau' },
    ],
    outro: [L('equerre', 'On m’a parlé de toi au marché. En bien ! J’ai demandé qu’on répète.')],
    rewards: { iron_ingot: 6, glass: 16, parquet: 24 },
  },
  b_siege: {
    act: 2, side: true, title: 'Ce qui gratte à la bannière', giver: 'rabat', after: ['b_banniere', 'a2_tour'],
    summary: 'Les Froissés ont repéré ton bourg. Rabat aussi. Il préfère arriver le premier.',
    intro: [
      L('rabat', 'Une bannière, ça se voit de loin. Eux aussi, ils voient de loin.'),
      L('rabat', 'Une nuit, ils viendront à plusieurs. Ils voudront la bannière : c’est elle qui dit que vous existez.'),
      L('rabat', 'Installe un garde. Un râtelier dans une maison, il comprendra. Et reste dehors avec lui.'),
    ],
    steps: [
      { type: 'metier', job: 'garde', n: 1, text: 'Pose un râtelier dans une maison : loge un garde' },
      { type: 'raid', n: 1, text: 'Défends la bannière une nuit d’attaque' },
      { type: 'talk', npc: 'rabat', site: 'origa', text: 'Fais ton rapport à Rabat', lines: [
        L('rabat', 'Combien ? … Et la bannière ? … Et tout le monde ? Bien. Bien. Je note « tout le monde ».'),
      ] },
    ],
    outro: [L('rabat', 'C’est le plus joli chiffre de mon registre. Tiens, ça coupe encore.')],
    rewards: { dart_iron: 12, iron_ingot: 5, gold_ingot: 4 },
  },
  b_village: {
    act: 3, side: true, title: 'Un relais pour les grues', giver: 'timbre', after: ['b_hameau', 'a3_pli'],
    summary: 'Timbre veut inscrire ton bourg sur le trajet des grues. Il y a des critères. Il les invente.',
    intro: [
      L('timbre', 'J’ai une lettre pour ton bourg. Problème : la grue refuse de se poser devant trois cabanes.'),
      L('timbre', 'Il lui faut un village. Du monde, du renom, des commandes livrées. Et un tapis, si possible. Le tapis, c’est moi.'),
    ],
    steps: [
      { type: 'lvl', n: 2, text: 'Fais de ton bourg un village' },
      { type: 'talk', npc: 'timbre', site: 'velin', text: 'Fais tamponner le trajet par Timbre', lines: [
        N('Il choisit le plus gros tampon. Il souffle dessus. Il ferme les yeux. BAM.'),
        L('timbre', 'Officiel ! Les grues s’y posent. Voilà ta lettre. Elle dit « Bonjour ». C’est moi qui l’ai écrite.'),
      ] },
    ],
    outro: [L('timbre', 'Appelle une grue depuis la bannière quand tu voudras. Ne lui parle pas du tapis.')],
    rewards: { feather: 6, gold_ingot: 5, carpet: 24 },
  },

  /* -------------------- les nuits -------------------- */
  n_lanternes: {
    act: 1, side: true, title: 'Un vœu au bout d’un fil', giver: 'cornelie', after: ['a1_origa'],
    summary: 'Tous les sept jours, les gens de la Feuille confient un vœu au ciel. Le ciel fait de son mieux.',
    intro: [
      L('cornelie', 'Tous les sept jours, on lâche des lanternes. Cette nuit-là, les Froissés regardent en l’air, comme tout le monde.'),
      L('cornelie', 'Plie-toi une lanterne volante, attends la Fête, et souhaite quelque chose de raisonnable.'),
      L('cornelie', 'J’ai demandé un troisième chat, une fois. J’en ai eu deux. Le ciel arrondit.'),
    ],
    steps: [
      { type: 'craft', item: 'sky_lantern', n: 2, text: 'Plie 2 lanternes volantes' },
      { type: 'wish', n: 1, text: 'Lâche une lanterne la nuit de la Fête (jours 7, 14, 21…)' },
    ],
    outro: [N('La lanterne rapetisse, rejoint les autres, et tu ne sais plus laquelle est la tienne. C’est sûrement fait exprès.')],
    rewards: { sky_lantern: 4, mochi: 2, lamp_red: 4 },
  },
  l_tempete: {
    act: 0, legend: true, title: 'L’Éventail des Tempêtes', giver: 'filigrane', after: ['a3_pli'],
    summary: 'Certaines nuits, il pleut de l’encre. Filigrane connaît quelqu’un qui savait la renvoyer.',
    intro: [
      L('filigrane', 'Certaines nuits, le ciel verse son encrier. Ma mère montait sur le phare avec un éventail, et le vent changeait d’avis.'),
      L('filigrane', 'L’éventail s’est déchiré. J’ai gardé les branches. Il manque le papier, et quelqu’un d’assez têtu.'),
      L('filigrane', 'Il faut de l’encre de tempête : elle ne tombe que ces nuits-là. Les Froissés en sont trempés.'),
    ],
    steps: [
      { type: 'tempete', n: 1, text: 'Tiens bon dehors pendant une tempête d’encre' },
      { type: 'tuer', n: 8, text: 'Repousse 8 Froissés trempés pendant la tempête' },
      { type: 'give', npc: 'filigrane', item: 'ink_sac', n: 6, site: 'velin', text: 'Apporte 6 poches d’encre à Filigrane', lines: [
        N('Elle trempe les branches une à une. Le papier se tend tout seul, comme une voile qui se souvient.'),
      ] },
      { type: 'give', npc: 'filigrane', item: 'feather', n: 8, site: 'velin', text: 'Apporte 8 plumes pliées', lines: [
        L('filigrane', 'Huit plumes, huit vents. Le neuvième, tu l’as déjà : c’est l’entêtement.'),
      ] },
    ],
    outro: [L('filigrane', 'Un seul geste, et la nuit recule de neuf pas. En l’air, il te relance. Ma mère faisait ça très bien. Elle atterrissait très mal.')],
    rewards: { fan_storm: 1 },
  },

  /* -------------------- ACTE 6 : la Grande Bibliothèque -------------------- */
  a6_avis: {
    act: 6, title: 'Avis de retard', giver: 'timbre', after: ['a5_retour'],
    summary: 'Une lettre est arrivée pour la Feuille. Toute la Feuille. Il y a une amende.',
    intro: [
      L('timbre', 'Te voilà ! J’ai un pli. Un vrai, avec un cachet. Adresse : « La Feuille ». Je le remets à qui, moi, une FEUILLE ?'),
      N('Le papier sent la cire et la poussière chaude. L’écriture est si droite qu’elle a l’air assise.'),
      N('« Avis de retard. Page empruntée, non rendue. Cent ans et trois jours. Merci de la rapporter pour reliure. Le Relieur. »'),
      L('timbre', 'Page. Empruntée. Attends. La page… c’est nous ?'),
      L('timbre', 'Il y avait ça, dans l’enveloppe. Un marque-page. On dit que ça garde la place. La place de quoi, on ne dit pas.'),
    ],
    steps: [
      { type: 'give', npc: 'timbre', item: 'gold_ingot', n: 2, site: 'velin', text: 'Donne 2 lingots d’or à Timbre pour redorer le marque-page', lines: [
        L('timbre', 'Voilà, il brille. Pose-le par terre, dans un coin tranquille. S’il ne se passe rien, on dira qu’on n’a rien reçu.'),
      ] },
    ],
    outro: [N('Le marque-page est tiède. Il tire vers le sol, comme s’il cherchait sa ligne.')],
    rewards: { seal_library: 1 },
  },
  a6_porte: {
    act: 6, title: 'Entre deux chapitres', giver: null, auto: true, after: ['a6_avis'],
    summary: 'Ouvrir la porte-livre, entrer dans la Grande Bibliothèque, et parler tout bas.',
    intro: [N('Trouve un endroit dégagé sur la Feuille, prends le Marque-page d’or en main, et pose-le au sol.')],
    steps: [
      { type: 'gate', text: 'Pose le Marque-page d’or au sol, loin des villes' },
      { type: 'dim', dim: 'library', text: 'Traverse la porte-livre' },
      { type: 'reach', site: 'lib_hall', text: 'Trouve la salle de lecture' },
      { type: 'talk', npc: 'hulotte', site: 'lib_hall', text: 'Parle à la bibliothécaire', lines: [
        L('hulotte', 'Chut. Nom, motif, et essuie tes pieds. Tu laisses des virgules.'),
        L('hulotte', 'La Feuille ? LA Feuille ? Oh. Assieds-toi. Non, reste debout. Non, assieds-toi.'),
        L('hulotte', 'Il y a cent ans, une page s’est arrachée d’un livre. Toute seule. Ça ne se fait pas. Un livre sans cette page, ça ne se ferme plus.'),
        L('hulotte', 'Depuis, le Relieur attend. Il a l’aiguille, il a la colle. Il veut recoudre. Bien serré. Bien à plat.'),
      ] },
    ],
    outro: [
      L('hulotte', 'À plat, oui. Plus de collines. Plus de vagues. Plus de soupe non plus, je suppose.'),
      L('hulotte', 'Avant de t’affoler, lis. C’est toujours ce que je conseille. Même en cas d’incendie.'),
    ],
    rewards: { candle: 8, gold_leaf: 6 },
  },
  a6_lettres: {
    act: 6, title: 'Les lettres ont filé', giver: 'errata', after: ['a6_porte'],
    summary: 'Le registre des pages est illisible : ses lettres se sont envolées. Elles mordent un peu.',
    intro: [
      L('errata', 'Le registre dit pourquoi ta page est partie. Disait. Ce matin, les lettres se sont envolées.'),
      L('errata', 'Elles tournent autour des rayonnages en se croyant des oiseaux. Rapporte-m’en six. N’importe lesquelles, j’accorderai.'),
    ],
    steps: [
      { type: 'kill', mob: 'glyph', n: 4, text: 'Fais retomber 4 lettres volantes' },
      { type: 'give', npc: 'errata', item: 'letter', n: 6, site: 'lib_hall', text: 'Rapporte 6 lettres à Errata', lines: [
        L('errata', 'E, U, un beau Q… Il manque un accent. Il manque toujours un accent.'),
        N('Elle les repose une à une. Le registre frissonne, et la phrase revient : « Voir l’Atlas, page de garde. »'),
      ] },
    ],
    outro: [L('errata', 'L’Atlas, c’est le grand livre ouvert, dehors. Celui avec les montagnes dedans. Ne marche pas sur la mer, elle est fraîche.')],
    rewards: { book_blue: 8, letter: 3, jade: 3 },
  },
  a6_atlas: {
    act: 6, title: 'La page de garde', giver: 'hulotte', after: ['a6_lettres'],
    summary: 'Quelque part dans l’Atlas ouvert, une ligne explique tout. Elle est écrite très petit.',
    intro: [
      L('hulotte', 'L’Atlas ne ment jamais. Il exagère les montagnes, mais il ne ment pas.'),
      L('hulotte', 'Grimpe sur la reliure, au milieu, et pose la main sur la page. Il lit à voix haute, si on demande gentiment.'),
    ],
    steps: [
      { type: 'altar', site: 'lib_atlas', text: 'Grimpe sur l’Atlas ouvert et touche la page de garde' },
      { type: 'talk', npc: 'hulotte', site: 'lib_hall', text: 'Répète à Hulotte ce que tu as lu', lines: [
        N('« La page n’a pas été arrachée. Elle a demandé à partir. Elle voulait savoir ce qui se passe quand on n’est pas écrit d’avance. »'),
        N('« Le Relieur a coupé le fil lui-même. Il a pleuré sur la couture. Il a dit : reviens me raconter. »'),
        L('hulotte', 'Il a coupé le fil… et il l’a oublié. Cent ans à attendre, on ne garde que l’attente. Le reste s’efface.'),
        L('hulotte', 'Il est dans l’Atelier de reliure. Il ne t’écoutera pas tout de suite. Emporte de quoi insister.'),
      ] },
    ],
    outro: [L('hulotte', 'Et reviens. Je n’ai pas dit ça. J’ai toussé.')],
    rewards: { mochi: 4, gold_leaf: 8 },
  },
  a6_relieur: {
    act: 6, title: 'Le Relieur', giver: 'hulotte', after: ['a6_atlas'],
    summary: 'Il ne veut pas de mal à la Feuille. Il veut juste qu’elle ne bouge plus jamais.',
    intro: [
      L('hulotte', 'Il coud vite, il frappe large, et quand il s’essouffle, sa couverture s’entrouvre. C’est là qu’il faut frapper.'),
      L('hulotte', 'Et s’il te plaît : pas de sang sur les parquets. Pas d’encre non plus. Surtout l’encre.'),
    ],
    steps: [
      { type: 'reach', site: 'lib_bindery', text: 'Trouve l’Atelier de reliure' },
      { type: 'kill', mob: 'binder', n: 1, site: 'lib_bindery', text: 'Tiens tête au Relieur' },
      { type: 'altar', site: 'lib_bindery', text: 'Pose la main sur la presse, au centre' },
    ],
    outro: [
      N('La grande couverture s’affaisse. Dedans, il n’y a qu’un petit vieux en tablier, avec de la colle plein les doigts.'),
      N('« Cent ans, dit-il. Tu avais promis de revenir me raconter. »'),
      N('Alors tu racontes. Origa et ses murs de travers. La mer rangée sous un pli. Une soupe trop salée. Il rit au bon endroit.'),
      N('« Je ne vais pas te recoudre, dit-il enfin. Une page qui a tout ça à dire, ce n’est plus une page. C’est un livre. »'),
      N('Il te tend une bobine. « Il te faudra du fil. Et une première ligne. Celle-là, c’est à toi de l’écrire. »'),
    ],
    rewards: { binder_thread: 1, gold_leaf: 12, jade: 6 },
  },
  a6_page: {
    act: 6, title: 'Première ligne', giver: null, auto: true, after: ['a6_relieur'],
    summary: 'Un livre commence par un lieu, et par des gens dedans. Le tien, par exemple.',
    intro: [
      N('Un livre commence toujours par un endroit, et par quelqu’un qui y habite.'),
      N('Plante ta bannière si ce n’est pas fait. Loge du monde. Puis va voir Cornélie : elle ne finit jamais ses phrases, mais elle sait les commencer.'),
    ],
    steps: [
      { type: 'dim', dim: 'over', text: 'Rentre sur la Feuille avec le Fil du Relieur' },
      { type: 'bourg', text: 'Aie un bourg à ton nom (plante une bannière)' },
      { type: 'folk', n: 4, text: 'Loge 4 habitants dans ton bourg' },
      { type: 'talk', npc: 'cornelie', site: 'origa', text: 'Demande à Cornélie comment on commence', lines: [
        L('cornelie', 'Un livre ? Sur nous ? Avec les chats ?'),
        N('Elle pose le fil sur ses genoux, passe l’aiguille du premier coup, et réfléchit longtemps.'),
        L('cornelie', '« Ce matin, il y a du nouveau. Quelqu’un ouvre les yeux au milieu de l’herbe. » Voilà. Après, c’est facile : il suffit de…'),
        N('Et, comme toujours, elle ne finit pas sa phrase. Cette fois, c’est exprès.'),
      ] },
    ],
    outro: [N('Quelque part, très haut, une couverture bleue se referme sans un bruit. Et reste entrouverte, juste d’un doigt.')],
    rewards: { gold_block: 2, jade: 10, sky_lantern: 10, foldstone: 4 },
  },
  s_alinea: {
    act: 6, side: true, title: 'La fin, s’il vous plaît', giver: 'signet_perdu', after: ['a6_porte'],
    summary: 'Alinéa lit le même livre depuis un siècle. Un ver relieur lui a mangé le dernier chapitre.',
    intro: [
      L('signet_perdu', 'Il restait trois pages. TROIS. Et un ver est passé. Un gros. Il avait l’air ému, en plus.'),
      L('signet_perdu', 'Si tu en croises, secoue-les. Avec du papier et une plume, je pourrai écrire la fin moi-même.'),
    ],
    steps: [
      { type: 'kill', mob: 'bookworm', n: 3, text: 'Secoue 3 vers relieurs' },
      { type: 'give', npc: 'signet_perdu', item: 'paper', n: 6, site: 'lib_hall', text: 'Rapporte 6 papiers à Alinéa', lines: [L('signet_perdu', 'Du blanc ! Je n’en avais pas vu depuis la préface.')] },
      { type: 'give', npc: 'signet_perdu', item: 'feather', n: 1, site: 'lib_hall', text: 'Et une plume pour écrire', lines: [
        N('Il écrit trois lignes, les relit, en barre une, et referme le livre avec un soupir énorme.'),
        L('signet_perdu', 'Ils rentrent chez eux et ils mangent de la soupe. C’est bien, non ? C’est très bien.'),
      ] },
    ],
    outro: [L('signet_perdu', 'Je peux partir, maintenant. Enfin… il y a un tome deux.')],
    rewards: { gold_leaf: 10, mochi: 2, book_green: 8 },
  },
};

/* ==================================================================== */
export const pages = [
  { id: 'page_b1', title: 'Règlement de la Bibliothèque', text: 'Article 1 : silence. Article 2 : silence, j’ai dit. Article 3 : on ne nourrit pas les vers relieurs, ils se resservent. Article 4 : toute page qui s’en va doit revenir raconter. Article 5 : l’article 4 n’est pas négociable. — Le Relieur' },
  { id: 'page_b2', title: 'Fiche d’emprunt', text: 'Titre : (sans). Page : une. Emprunteur : elle-même. Date de retour : « quand j’aurai fini de regarder ». Observation du Relieur, à l’encre un peu diluée : prends ton temps.' },
];
export const tips = [
  'Un compagnon se range à plat dans la poche. Il n’y mange rien, et il n’en pense pas moins.',
  'Un compagnon abîmé se répare avec du papier, comme tout le monde.',
  'La Grande Grue s’essouffle en montant. Garde un peu d’air pour la fin du voyage.',
  'Une vraie maison : des murs et un toit sans trou, une porte, un futon, une lumière. L’atelier posé dedans choisit le métier.',
  'Une maison décorée rend ses habitants plus efficaces. Un tapis, une étagère, une lampe rouge…',
  'La réserve du bourg se remplit chaque matin. Ouvre-la depuis la bannière.',
  'Tous les sept jours, c’est la Fête des lanternes : aucun Froissé n’ose l’interrompre.',
  'Une tempête d’encre se devine dès l’après-midi. Les Froissés y sont plus nombreux, et mieux garnis.',
];
export const places = {
  lib_landing: { name: 'Le Seuil', line: 'Ça sent la cire, le cuir et les histoires qu’on n’a pas finies.' },
  lib_hall: { name: 'La salle de lecture', line: 'Le silence y est si épais qu’on pourrait en faire des coussins.' },
  lib_atlas: { name: 'L’Atlas ouvert', line: 'Une montagne, une mer, une forêt. Le tout tient entre deux doigts.' },
  lib_bindery: { name: 'L’Atelier de reliure', line: 'Des fils tendus d’un mur à l’autre. Aucun n’a l’air décoratif.' },
};
export const biomes = { library: 'Des rayonnages jusqu’au ciel. À la place du ciel, encore des rayonnages.' };
export const deaths = {
  bookworm: ['Dévoré par un lecteur passionné.', 'Le ver a adoré ton histoire. Surtout la fin.', 'On t’a trouvé difficile à digérer. C’est un compliment.'],
  glyph: ['Une lettre de trop.', 'Tu as pris un mot en pleine figure. Un gros.', 'Fin de phrase. Point.'],
  inkpot: ['Une tache. Ça part au premier lavage. Enfin, au deuxième.', 'L’encrier avait le dernier mot.'],
  binder: ['Cousu main. Joli travail, d’ailleurs.', 'Te voilà relié. Ça ne te va pas du tout.', 'Le Relieur range ton chapitre. Rouvre-le vite.'],
};
export const passants = ['Il paraît qu’un bourg s’est installé, là-bas. Avec des vrais toits.', 'Pour la Fête, j’ai demandé une lanterne qui ne s’éteint pas. Le ciel réfléchit.', 'Quand il pleut de l’encre, rentrez le linge. Et les enfants. Dans cet ordre, c’est plus long.'];
export const epilogue2 = [
  'On a cousu le livre un dimanche, sur la place du bourg. Tout le monde a tenu un bout du fil.',
  'Rabat a compté les points. Il y en a 31 207. Il a souri au dernier.',
  'Hulotte est venue en personne. Elle a dit « chut » à toute la fête, et personne ne lui en a voulu.',
  'Le Relieur a apporté de la colle, une chaise, et cent ans de questions. Mie lui a donné du pain. Il est resté.',
  'Sur la couverture, il n’y a pas de titre. Juste une bannière, et une trace de doigt un peu sucrée.',
  'Le monde n’est plus une feuille de papier.',
  'C’est un livre. Et il reste énormément de pages blanches.',
];
