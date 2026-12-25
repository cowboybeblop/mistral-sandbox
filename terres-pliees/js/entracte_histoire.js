// Terres Pliées — « Entracte » : le Théâtre d'Ombres, ses gens, ses quêtes ; la pêche, les sceaux et la photo.
const L = (who, text) => ({ who, text }), N = (text) => ({ who: 'narrateur', text });

/* ==================================================================== */
export const npcs = {
  seraphin: {
    name: 'Séraphin', role: 'Montreur d’ombres', model: 'showman', color: '#ffffff', site: 'origa',
    idle: [
      'Approchez, approchez. Enfin, pas trop. Le deuxième rang, c’est le mieux.',
      'Ma main gauche fait un lapin. La droite fait un notaire. Ils ne s’entendent pas.',
      'Une ombre, ça grandit quand on s’éloigne de la lampe. Les gens, c’est pareil.',
      'J’ai joué devant une salle vide, un soir. Très bon public. Pas un bruit.',
      'Le rideau rouge ? Il pousse tout seul, si le billet est bon.',
    ],
    byAct: { 6: ['Il paraît que tu salues très bien, maintenant. À deux, en plus.', 'La troupe demande quand tu reviens. Elle dit que ta colère manque au troisième acte.'] },
  },
  souffleuse: {
    name: 'La Souffleuse', role: 'Mémoire du théâtre', model: 'prompter', color: '#ffffff', site: 'th_landing',
    idle: [
      'Plus fort. Non, moins fort. Voilà, comme ça.',
      'Je connais toutes les répliques. Les tiennes aussi. Elles sont un peu courtes.',
      'La lumière efface l’ombre, l’ombre efface la lueur. Le reste, c’est du carton.',
      'Vingt ans dans ce trou. On voit surtout des chaussures. On en apprend, des choses.',
      'Si tu oublies ton texte, regarde au loin et respire. Le public adore ça.',
    ],
    trades: [
      { give: { sequin: 6 }, get: { proj: 1 } }, { give: { sequin: 3 }, get: { curtain: 8 } }, { give: { sequin: 4 }, get: { calque_blue: 4, calque_red: 4 } }, { give: { sequin: 5 }, get: { star_hang: 6 } }, { give: { berries: 6 }, get: { wax: 2 } }, { give: { fish_luciole: 1 }, get: { sequin: 5 } }, { give: { fish_dragon: 1 }, get: { sequin: 30 } },
    ],
  },
};

/* ==================================================================== */
export const quests = {
  /* -------------------- l'histoire du Théâtre -------------------- */
  e_ombre: {
    act: 2, side: true, title: 'Il te manque quelque chose', giver: null, auto: true, after: ['a2_velin'],
    summary: 'Ton ombre est partie. Un montreur d’ombres s’est installé à Origa. Ce n’est sans doute pas un hasard.',
    intro: [
      N('Il fait grand soleil. Tu regardes par terre. Il y a tes pieds, et rien au bout.'),
      N('Une ombre ne se perd pas. Elle s’en va.'),
      N('À Origa, un montreur d’ombres vient d’installer sa lampe. Il saura quoi dire. C’est son métier.'),
    ],
    steps: [
      { type: 'talk', npc: 'seraphin', site: 'origa', text: 'Parle à Séraphin, le montreur d’ombres, à Origa', lines: [
        L('seraphin', 'Ne bouge pas. Tourne. Encore. Voilà… c’est bien ce que je pensais : tout y est, sauf elle.'),
        L('seraphin', 'La tienne est passée hier soir. Elle a demandé la loge, une carafe d’eau, et de ne pas être dérangée.'),
        L('seraphin', 'Elle marche derrière toi depuis toujours. Pas un regard, pas un merci. Elle a trouvé un théâtre où on applaudit.'),
        L('seraphin', 'Tiens, un billet. Déchire-le par terre, dans un coin dégagé. Le rideau fera le reste.'),
      ] },
    ],
    outro: [N('Le billet dit : « Place debout. Tenue sombre conseillée. »')],
    rewards: { theatre_ticket: 1 },
  },
  e_billet: {
    act: 2, side: true, title: 'Le rideau rouge', giver: null, auto: true, after: ['e_ombre'],
    summary: 'Ouvre le rideau rouge et entre au Théâtre d’Ombres.',
    steps: [
      { type: 'gate', dim: 'theatre', text: 'Billet en main, vise le sol dans un endroit dégagé, loin des villes' },
      { type: 'dim', dim: 'theatre', text: 'Passe derrière le rideau' },
      { type: 'talk', npc: 'souffleuse', site: 'th_landing', text: 'Parle à la Souffleuse', lines: [
        L('souffleuse', 'Chut ! On est en pleine représentation. Depuis trente ans. Baisse la tête.'),
        L('souffleuse', 'Tu cherches ton ombre. Elle répète, là-bas, sur la grande scène. Elle a le premier rôle. Le tien, en fait.'),
        L('souffleuse', 'Ici, la règle est simple. Un mur d’ombre disparaît quand on l’éclaire. Un pont de lueur disparaît quand on ne l’éclaire plus.'),
        L('souffleuse', 'Prends la lanterne. Tenue en main, elle ouvre les murs et tend les ponts. Rangée, elle fait l’inverse. Les deux servent.'),
      ] },
    ],
    outro: [
      L('souffleuse', 'Elle ne te recevra pas les mains vides. Il lui manque trois répliques. Elle les a oubliées exprès.'),
      L('souffleuse', 'Une dans l’Arbre creux, une dans la Machine de la lune, une au bout de la Mer de soie. Rapporte-les, et je lève le rideau.'),
    ],
    rewards: { lantern_show: 1 },
  },
  e_foret: {
    act: 2, side: true, title: 'Première réplique : l’Arbre creux', giver: null, auto: true, after: ['e_billet'],
    summary: 'Un escalier monte dans l’arbre. Ses marches ne sont jamais d’accord entre elles.',
    steps: [{ type: 'altar', site: 'th_forest', text: 'Monte en haut de l’Arbre creux et touche l’autel' }],
    outro: [N('Sur le papier, une écriture qui ressemble à la tienne, en plus penchée : « Je passais devant toi le matin. Tu regardais déjà ailleurs. »')],
    rewards: { replique: 1, sequin: 4 },
  },
  e_lune: {
    act: 2, side: true, title: 'Deuxième réplique : la Machine de la lune', giver: null, auto: true, after: ['e_billet'],
    summary: 'Des roues, des trappes à ressort et des ponts de lueur. Tout en haut, la lune, qui attend qu’on la remonte.',
    steps: [{ type: 'altar', site: 'th_moon', text: 'Grimpe jusqu’à la lune et touche l’autel' }],
    outro: [N('« La nuit, je pouvais être aussi grande que je voulais. Personne n’était là pour le voir. »')],
    rewards: { replique: 1, sequin: 4 },
  },
  e_mer: {
    act: 2, side: true, title: 'Troisième réplique : la Mer de soie', giver: null, auto: true, after: ['e_billet'],
    summary: 'Des vagues de tissu, un bateau peint, et un chemin qui change d’avis selon la lumière.',
    steps: [{ type: 'altar', site: 'th_sea', text: 'Traverse la Mer de soie jusqu’au bateau et touche l’autel' }],
    outro: [N('« Le jour où tu as glissé dans la rivière, moi aussi. Tu as raconté à tout le monde que ça t’était arrivé, à toi. »')],
    rewards: { replique: 1, sequin: 4 },
  },
  e_premiere: {
    act: 2, side: true, title: 'La première', giver: null, auto: true, after: ['e_foret', 'e_lune', 'e_mer'],
    summary: 'Les trois répliques sont là. Il ne manque plus que les deux acteurs.',
    steps: [
      { type: 'give', npc: 'souffleuse', item: 'replique', n: 3, site: 'th_landing', text: 'Rends les 3 répliques à la Souffleuse', lines: [
        L('souffleuse', 'Voyons… « ailleurs »… « personne »… « moi aussi ». Oh. C’est donc ça, la pièce.'),
        L('souffleuse', 'Elle ne te cédera pas la scène sans se battre. Et dans le noir, on ne touche pas une ombre. On la traverse.'),
        L('souffleuse', 'Il y a six projecteurs autour du plateau. Allume-les, attire-la dans la lumière, et là, seulement là, frappe.'),
        L('souffleuse', 'Elle soufflera dessus. Tu rallumeras. C’est ça, le théâtre : recommencer.'),
      ] },
      { type: 'reach', site: 'th_stage', text: 'Rejoins la grande scène' },
      { type: 'altar', site: 'th_stage', text: 'Frappe les trois coups sur l’autel, face à la scène' },
      { type: 'kill', mob: 'shadow', n: 1, site: 'th_stage', text: 'Fais face à ton Ombre. Éclaire-la, puis frappe' },
    ],
    outro: [
      N('Elle est tombée à genoux dans le rond de lumière. Toi aussi, d’ailleurs. En même temps.'),
      N('« Tu m’as regardée », dit-elle. C’était la réplique qui manquait.'),
      N('Alors vous saluez. Une fois chacun, puis ensemble. Quelque part, dans son trou, la Souffleuse se mouche.'),
      N('Ton ombre se plie en quatre et se glisse dans ta poche. Elle précise que c’est provisoire. Elle y est très bien.'),
    ],
    rewards: { pal_shadow: 1, sequin: 12, wax: 4 },
  },
  e_rappel: {
    act: 2, side: true, title: 'Rappel', giver: 'seraphin', after: ['e_premiere'],
    summary: 'La troupe veut rejouer tes grands combats. La salle paie en paillettes.',
    intro: [
      L('seraphin', 'Alors, vous avez parlé ? Bien. Maintenant, les affaires.'),
      L('seraphin', 'La troupe connaît toutes tes batailles par cœur. Elle a même les costumes. Va toucher l’autel de la grande scène, et choisis.'),
      L('seraphin', 'On tombe pour de faux, on paie pour de vrai. Et on note le temps. Les critiques adorent noter le temps.'),
    ],
    steps: [
      { type: 'scene', n: 1, site: 'th_stage', text: 'Rejoue un grand combat sur la scène du Théâtre' },
      { type: 'talk', npc: 'seraphin', site: 'origa', text: 'Raconte la soirée à Séraphin', lines: [L('seraphin', 'Et la salle ? Debout ? Même les cartons du fond ? Ils ne se lèvent jamais, les cartons du fond.')] },
    ],
    outro: [L('seraphin', 'Reviens quand tu veux. Ton nom est sur l’affiche. Il est même bien orthographié.')],
    rewards: { sequin: 10, proj: 2, curtain: 16 },
  },
  e_greve: {
    act: 2, side: true, title: 'La grève des figurants', giver: 'souffleuse', after: ['e_billet'],
    summary: 'Les figurants ne veulent plus figurer. Ils bousculent le public.',
    intro: [
      L('souffleuse', 'Les figurants réclament un texte. Je leur en ai donné un. Il y avait un mot. Ils ont trouvé ça vexant.'),
      L('souffleuse', 'Ils ne supportent pas d’être bien éclairés : ça montre les coups de ciseaux. Sers-toi de ça.'),
    ],
    steps: [{ type: 'kill', mob: 'cutout', n: 6, text: 'Ramène 6 figurants à la raison. La lumière les affaiblit' }],
    outro: [L('souffleuse', 'Voilà, ils ont repris leur place. Ils ont négocié une pause. C’est maintenant.')],
    rewards: { sequin: 12, star_hang: 6 },
  },
  e_sceau: {
    act: 2, side: true, title: 'Cire et paillettes', giver: 'souffleuse', after: ['e_billet'],
    summary: 'Avec de la cire et des paillettes, une presse à sceaux donne du caractère à un outil.',
    intro: [
      L('souffleuse', 'Tu as vu nos accessoires ? Une épée en carton qui coupe. Une cape qui vole. Ce n’est pas de la magie, c’est un sceau.'),
      L('souffleuse', 'De la cire, des paillettes, un bon coup de presse. Un seul sceau par objet. Un objet qui veut tout faire ne fait plus rien.'),
    ],
    steps: [
      { type: 'craft', item: 'press', n: 1, text: 'À la table : une Presse à sceaux' },
      { type: 'seal', n: 1, text: 'Pose la presse et marque un outil, une épée, une canne ou une armure' },
    ],
    outro: [L('souffleuse', 'Il est plus fier, tu ne trouves pas ? Regarde comme il se tient.')],
    rewards: { wax: 4, sequin: 6 },
  },

  /* -------------------- la pêche -------------------- */
  p_canne: {
    act: 2, side: true, title: 'Patience, fil et bouchon', giver: 'saumure', after: ['a2_velin'],
    summary: 'Saumure vend du poisson. Il aimerait, un jour, en voir un vivant.',
    intro: [
      L('saumure', 'Je vends du poisson depuis quinze ans. On me le livre plié. Je n’ai jamais vu comment ça s’ouvre.'),
      L('saumure', 'Fais-toi une canne : trois baguettes, trois fils. Lance dans l’eau, attends que le bouchon plonge, ferre.'),
      L('saumure', 'Après, tire quand il se calme, lâche quand il tire. C’est ce que ma mère disait du mariage.'),
    ],
    steps: [
      { type: 'craft', item: 'rod', n: 1, text: 'À la table : une Canne à pêche' },
      { type: 'fish', n: 3, text: 'Pêche 3 poissons' },
      { type: 'talk', npc: 'saumure', site: 'velin', text: 'Raconte ta pêche à Saumure', lines: [L('saumure', 'Il a fait « plouf » ? Vraiment « plouf » ? Je croyais que c’était une façon de parler.')] },
    ],
    outro: [L('saumure', 'J’achète, maintenant. Au prix fort. Regarde mon étal, j’ai fait une ardoise.')],
    rewards: { string: 6, fish_stew: 2 },
  },
  p_carnet: {
    act: 2, side: true, title: 'Le carnet mouillé', giver: 'saumure', after: ['p_canne'],
    summary: 'Chaque eau a ses poissons, chaque heure aussi. Saumure voudrait la liste.',
    intro: [
      L('saumure', 'Il y en a qui ne sortent que la nuit. D’autres seulement au marais. J’en connais un qui ne sort jamais, c’est moi.'),
      L('saumure', 'Trouve-moi huit espèces. Ton carnet les note tout seul, page « Pêche ».'),
    ],
    steps: [{ type: 'especes', n: 8, text: 'Pêche 8 espèces différentes' }],
    outro: [L('saumure', 'Huit ! Je les recopie ce soir. Je vais apprendre à dire leurs noms sans rire.')],
    rewards: { sequin: 8, gold_ingot: 3, fish_stew: 3 },
  },
  p_dragon: {
    act: 2, side: true, legend: true, title: 'Celle qui remonte', giver: 'bulle', after: ['p_carnet'],
    summary: 'Bulle a croisé, au fond, une carpe plus vieille que le port.',
    intro: [
      L('bulle', 'Vue une fois. En bas. Elle montait. Moi, je descendais. On s’est saluées.'),
      L('bulle', 'Carpe-dragon. Rare. Très forte. Toutes les eaux douces ou salées, de jour, de nuit. Elle choisit.'),
      L('bulle', 'Un sceau de chance sur la canne, ça aide. Et de la patience. Surtout de la patience.'),
    ],
    steps: [{ type: 'fish', item: 'fish_dragon', n: 1, text: 'Pêche la Carpe-dragon' }],
    outro: [L('bulle', 'Elle t’a laissé la tenir. Elle ne fait pas ça avec tout le monde. Avec moi, non. Je ne suis pas vexée. Un peu.')],
    rewards: { sequin: 25, jade: 6, pearl: 1 },
  },

  /* -------------------- la photo -------------------- */
  f_preuve: {
    act: 1, side: true, title: 'La preuve par l’image', giver: 'confetti', after: ['a1_origa'],
    summary: 'Confetti raconte beaucoup de choses. On lui demande des preuves.',
    intro: [
      L('confetti', 'Personne me croit quand je dis que le monde est joli de loin. Ils disent : « tu y es jamais allé, de loin. »'),
      L('confetti', 'Toi t’as une boîte à images ! Touche O, ou dans le menu Pause. Tu cadres, tu bouges plus, clac.'),
    ],
    steps: [
      { type: 'photo', n: 1, text: 'Prends une photo (mode photo : touche O, ou menu Pause)' },
      { type: 'photo', n: 1, site: 'origa', text: 'Prends une photo d’Origa' },
      { type: 'photo', n: 1, night: 1, text: 'Prends une photo de nuit' },
      { type: 'talk', npc: 'confetti', site: 'origa', text: 'Montre l’album à Confetti', lines: [L('confetti', 'Ça c’est chez nous ? C’est TOUT PETIT. Et ça brille. Je le savais.')] },
    ],
    outro: [L('confetti', 'J’en garde une. Je dirai que c’est moi qui l’ai prise, mais que tu tenais la boîte.')],
    rewards: { sky_lantern: 3, mochi: 1, paper: 8 },
  },
};

/* ==================================================================== */
export const trades = {
  saumure: [
    { give: { fish_gardon: 3 }, get: { iron_ingot: 1 } }, { give: { fish_carpe: 1 }, get: { iron_ingot: 2 } }, { give: { fish_dorade: 1 }, get: { gold_ingot: 1 } }, { give: { fish_thon: 1 }, get: { gold_ingot: 3 } }, { give: { fish_silure: 1 }, get: { sequin: 4 } }, { give: { fish_lune: 1 }, get: { jade: 1 } },
  ],
};
export const pages = [
  { id: 'page_e1', title: 'Affiche décollée', text: 'CE SOIR — Une ombre raconte la vie de quelqu’un d’autre. Trois actes, un entracte. Les retardataires seront dans le noir. Les autres aussi. — Théâtre d’Ombres, direction : personne' },
  { id: 'page_e2', title: 'Règlement du plateau', text: 'On n’allume pas un projecteur pour voir l’heure. On ne souffle pas sur la scène, sauf la Souffleuse. On salue même si personne n’applaudit : quelqu’un, quelque part, a peut-être les mains prises.' },
];
export const tips = [
  'Au Théâtre d’Ombres, un mur d’ombre s’efface quand il est éclairé. Un bloc de lueur n’existe que dans la lumière.',
  'Range la lanterne pour marcher sur l’ombre, sors-la pour marcher sur la lueur.',
  'Les figurants craignent la lumière : une torche bien posée travaille pour toi.',
  'À la pêche, tire quand le poisson se calme et lâche quand la barre devient orange.',
  'La pluie fait mordre plus vite, et fait sortir les poissons rares.',
  'Un seul sceau par objet. En apposer un nouveau remplace l’ancien.',
  'Une corde se pose sous un plafond, et descend d’un cran à chaque fois.',
  'Mode photo : touche O, ou menu Pause. Les images vont dans l’album du carnet.',
];
export const places = {
  th_landing: { name: 'Les Coulisses', line: 'Ça sent la colle, la poussière chaude et le trac.' },
  th_forest: { name: 'L’Arbre creux', line: 'Une forêt découpée aux ciseaux. On voit encore les pointillés.' },
  th_moon: { name: 'La Machine de la lune', line: 'La lune se lève ici tous les soirs. Il faut juste tourner la roue.' },
  th_sea: { name: 'La Mer de soie', line: 'Quatre machinistes agitaient les vagues. Trois sont partis. La mer est plus calme.' },
  th_stage: { name: 'La grande scène', line: 'Les spectateurs sont en carton. Ils ne respirent pas. Ils attendent.' },
};
export const biomes = {
  theatre: 'Des collines peintes, un soleil en papier. Derrière, on devine des cordes.',
  theatre_night: 'La nuit descend d’un cintre. Quelqu’un a oublié de peindre une étoile.',
  theatre_dawn: 'L’aube est prête depuis longtemps. Elle attend qu’on lui fasse signe.',
};
export const deaths = {
  cutout: ['Bousculé par un second rôle.', 'Un figurant t’a volé la scène. Il n’en fera rien.', 'Découpé suivant les pointillés.'],
  moth: ['Une phalène t’a pris pour une lampe. C’est presque flatteur.', 'Éteint par un papillon.'],
  marionette: ['Le pantin tire aussi les ficelles.', 'Un bois de tilleul, un très mauvais caractère.'],
  shadow: ['Ton ombre a pris le premier rôle.', 'Elle connaît tous tes gestes. Surtout le dernier.', 'Rideau. Mais elle garde ta place au chaud.'],
};
export const passants = ['J’ai perdu mon ombre, une fois. Elle était sous mon chapeau.', 'On m’a vendu une place « visibilité réduite ». Je n’ai rien vu. Superbe.', 'Confetti photographie des nuages. C’est pour les reconnaître, la prochaine fois.'];
