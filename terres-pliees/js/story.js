// Terres Pliées — histoire, personnages, quêtes, textes d'ambiance.
// Données pures : le moteur lit STORY, rien ici ne dépend de lui.
// `side: true` marque les quêtes secondaires de ville (elles ne font pas avancer l'acte).
// byAct[6] : répliques d'après l'épilogue.

import * as suite from './suite.js';
import * as entracte from './entracte_histoire.js';
import * as dessous from './dessous_histoire.js';
const L = (who, text) => ({ who, text });
const N = (text) => ({ who: 'narrateur', text });

/* ==================================================================== */
/* PERSONNAGES                                                           */
/* ==================================================================== */
const npcs = {

  /* ---------------------------- Origa ------------------------------- */
  cornelie: {
    name: 'Cornélie', role: 'Doyenne d’Origa', model: 'elder', color: '#b5523b', site: 'origa',
    idle: [
      'Comme disait ma grand-mère : mieux vaut un petit pli qu’un grand… Elle finissait jamais ses phrases.',
      'J’ai une corne à chaque oreille, comme les pages qu’on aime relire.',
      'Assieds-toi. Pas là, c’est le chat. Pas là non plus, c’est l’autre chat.',
      'Le vent tourne. Quand il aura fini de tourner, on verra de quel côté il s’assoit.',
      'Tu as l’air de quelqu’un qui sort tout juste de l’enveloppe.',
    ],
    byAct: {
      2: ['Depuis que tu es là, mes deux chats se parlent de nouveau. C’est bon signe.', 'Les réponses aiment l’eau. C’est pour ça qu’elles sont floues.'],
      3: ['Une ville entière derrière un pli ! Et moi qui cherche mes lunettes depuis mardi.'],
      4: ['Un monde au crayon ? Méfie-toi des gommes. Et des gens trop propres.'],
      5: ['Si tu croises celui qui serre la Feuille, demande-lui d’abord s’il a mangé.'],
      6: ['J’ai relu toutes mes boulettes. Plus aucune ne demande rien. C’est reposant.'],
    },
  },
  rabat: {
    name: 'Rabat', role: 'Garde du portail', model: 'guard', color: '#4b5f7a', site: 'origa',
    idle: [
      'Rapport du jour : quatre visiteurs, deux chèvres, un doute.',
      'Portail fermé au coucher. Ouvert au lever. Entre les deux, je compte.',
      'Onze Froissés cette nuit. Hier, douze. Le douzième me manque presque.',
      'Une torche tous les huit pas. Pas sept. Pas neuf.',
      'On me demande pourquoi je compte. Je réponds : une fois.',
    ],
    byAct: {
      2: ['Depuis que tu es là, je recompte deux fois. Par précaution.'],
      3: ['Une cité d’or à l’horizon. Tours visibles : neuf. Mâchoires tombées : toutes.'],
      5: ['Les Froissés s’agitent. Reviens. C’est un ordre. Enfin, c’est une demande.'],
      6: ['Froissés cette nuit : deux. Ils passaient par habitude.', 'Ce matin, au portail : une grande, qui marchait au pas. Je n’ai pas compté. J’ai ouvert.'],
    },
  },
  bristol: {
    name: 'Bristol', role: 'Marchand général', model: 'villager_a', color: '#d99a3c', site: 'origa',
    idle: [
      'Ah, ma clientèle préférée ! Je le dis à tout le monde, mais à toi je le dis plus fort.',
      'Tout est solide, garanti jusqu’à la prochaine pluie.',
      'Ça ? C’est rare. J’en ai quarante, mais ils sont tous rares.',
      'Je ne marchande jamais. Sauf si tu insistes. Vas-y, insiste.',
      'Une boulette froissée ? Je prends ! Ne me demande pas pourquoi, je n’ai pas encore trouvé.',
    ],
    byAct: {
      3: ['Kirigami ! Cent ans sans boutique ! Tu te rends compte de tout ce qui leur manque ?'],
      6: ['Les affaires vont si bien que j’ai failli faire une remise. Je me suis repris à temps.'],
    },
    trades: [
      { give: { crumple: 4 }, get: { iron_ingot: 1 } },
      { give: { log_oak: 8 }, get: { graphite: 6 } },
      { give: { leather: 3 }, get: { stakes: 3 } },
      { give: { feather: 4 }, get: { dart: 12 } },
      { give: { gold_ingot: 1 }, get: { paper: 12 } },
      { give: { gold_ingot: 1, iron_ingot: 3 }, get: { compass: 1 } },
    ],
  },
  mie: {
    name: 'Mie', role: 'Boulangère', model: 'villager_b', color: '#e3b77f', site: 'origa',
    idle: [
      'Tu as mangé ? Non, une baie en marchant, ça ne compte pas.',
      'Le secret d’un bon pain, c’est la patience. L’autre secret, c’est de fermer la porte aux chèvres.',
      'On ne sauve rien le ventre vide. On ne trouve même pas ses chaussures.',
      'Celui-là est un peu brûlé. On va dire qu’il a vécu.',
    ],
    byAct: {
      3: ['Des gens qui n’ont pas mangé depuis cent ans ! Il va me falloir un plus grand four.'],
      6: ['Une petite de Kirigami m’a donné sa recette de soupe. Trop salée. Je n’ai rien dit.'],
    },
    trades: [
      { give: { wheat: 3 }, get: { bread: 1 } },
      { give: { berries: 6 }, get: { mushroom: 3 } },
      { give: { seeds: 8 }, get: { berries: 3 } },
      { give: { meat_raw: 4 }, get: { meat: 2 } },
      { give: { feather: 2, berries: 2 }, get: { soup: 1 } },
      { give: { iron_ingot: 1 }, get: { mochi: 2 } },
    ],
  },
  equerre: {
    name: 'Équerre', role: 'Charpentière', model: 'villager_b', color: '#7f8f4e', site: 'origa',
    idle: [
      'Ce mur penche. Celui-là aussi. Toi, tiens-toi droit, s’il te plaît.',
      'Mesure deux fois, coupe une fois, râle trois fois.',
      'Qui a posé cette dalle ? Je ne veux pas de nom. Si, je veux un nom.',
      'L’horizon n’est pas droit non plus. J’ai écrit à la mairie.',
    ],
    byAct: {
      3: ['J’ai vu les toits de Kirigami. Des angles parfaits. J’ai dû m’asseoir. De biais, mais m’asseoir.'],
      6: ['La Feuille est presque plate, maintenant. Presque. Je vais m’en occuper.'],
    },
  },
  confetti: {
    name: 'Confetti', role: 'Enfant à questions', model: 'villager_a', color: '#e0708f', site: 'origa',
    idle: [
      'Dis, si on plie le monde en deux, il est quelle heure au milieu ?',
      'Dis, les Froissés, on pourrait pas les repasser ?',
      'Dis, tu viens d’où ? Et avant ? Et encore avant ?',
      'J’ai sept ans et demi. Le demi, c’est le plus difficile.',
      'Dis, pourquoi les grands regardent toujours par terre ? Les trucs bien sont en haut.',
    ],
    byAct: {
      2: ['Dis, la mer, elle est salée avant ou après les poissons ?'],
      3: ['Dis, à Kirigami, ils ont cent ans de plus ou cent ans de moins que moi ?'],
      5: ['Dis, tu vas revenir, hein ? J’ai pas fini mes questions.'],
      6: ['J’ai une copine à Kirigami ! Elle a cent sept ans et elle perd à cache-cache.'],
    },
  },

  /* -------------------------- Port-Vélin ---------------------------- */
  filigrane: {
    name: 'Filigrane', role: 'Gardienne du phare', model: 'elder', color: '#8fb8c9', site: 'velin',
    idle: [
      'Parle doucement… La lumière nous écoute.',
      'Lève une page vers le soleil. Ce qui compte est écrit entre les fibres.',
      'Je te voyais venir de loin. J’ai mis de l’eau à chauffer. C’était il y a trois jours.',
      'La mer relit toujours la même ligne… Elle cherche la faute.',
      'On me croit fragile. On voit à travers moi, ce n’est pas pareil.',
    ],
    byAct: {
      3: ['Le pli s’est ouvert cette nuit. Mon phare a cligné. Moi aussi.'],
      4: ['Les brouillons ne mentent pas. Ils n’ont pas encore appris.'],
      5: ['De l’autre côté, on ne voit pas les plis. Songes-y, quand tu croiseras celui qui cherche.'],
      6: ['J’éteins le phare une heure par nuit, maintenant. Pour regarder les étoiles.'],
    },
  },
  verge: {
    name: 'Capitaine Vergé', role: 'Capitaine à quai', model: 'elder', color: '#35557d', site: 'velin',
    idle: [
      'Mille marges ! Trente ans de métier, et pas une seule minute en mer.',
      'Un bon capitaine reste au port. Comme ça, on sait où le trouver.',
      'Je raccommode les filets. C’est la navigation, mais assis.',
      'Regarde pas l’eau trop longtemps. Elle bouge. C’est exprès.',
    ],
    byAct: {
      2: ['Une Aiguille de pli ! Fais voir. Non, pas si près de l’eau.'],
      3: ['Une ville neuve sur la carte ! Il va falloir redessiner tout le bas. Mille marges !'],
      6: ['J’ai mis un pied dans l’eau, hier. L’autre fera ça l’an prochain.'],
    },
  },
  timbre: {
    name: 'Timbre', role: 'Maître de poste', model: 'villager_a', color: '#a8453f', site: 'velin',
    idle: [
      'Bonjour. Guichet unique, file unique, patience multiple.',
      'Le courrier passe toujours. Parfois sur quelqu’un, mais il passe.',
      'Vous n’avez rien à déclarer ? Dommage, j’ai un très beau tampon.',
      'Je livre aussi des fleurs par la poste. Elles arrivent sèches, mais sincères.',
      'Une lettre perdue n’est jamais perdue. Elle prend son temps.',
    ],
    byAct: {
      3: ['Kirigami, code postal oublié. J’ai cent ans de courrier en souffrance. Il souffre bien.'],
      6: ['Une enfant m’a posté un dessin de famille. J’ai mis le plus beau tampon.'],
    },
    trades: [
      { give: { paper: 8 }, get: { ink_sac: 1 } },
      { give: { paper: 4 }, get: { flower_white: 3 } },
      { give: { feather: 3 }, get: { stakes: 2 } },
      { give: { paper: 12, feather: 4 }, get: { glider: 1 } },
      { give: { pearl: 2 }, get: { gold_ingot: 1 } },
    ],
  },
  saumure: {
    name: 'Saumure', role: 'Poissonnier', model: 'villager_a', color: '#5b7f77', site: 'velin',
    idle: [
      'Quoi.',
      'Il est frais, mon poisson. Plus frais que mon humeur.',
      'On dit que je suis désagréable. On a raison. Suivant.',
      'La mer donne, la mer reprend. Surtout mes seaux.',
      'Tu regardes ou tu achètes ? Regarder, c’est gratuit. Hélas.',
    ],
    byAct: {
      3: ['Des nouveaux clients avec cent ans d’appétit. Je vais presque sourire. Presque.'],
      6: ['Belle journée. Répète ça à personne.'],
    },
    trades: [
      { give: { fish: 4 }, get: { pearl: 1 } },
      { give: { fish_raw: 3 }, get: { string: 4 } },
      { give: { berries: 8 }, get: { fish: 2 } },
      { give: { pearl: 1 }, get: { boat: 1 } },
      { give: { coral_red: 3 }, get: { clay: 5 } },
    ],
  },
  bulle: {
    name: 'Bulle', role: 'Plongeuse', model: 'villager_b', color: '#3f9ea3', site: 'velin',
    idle: [
      'Pouf. Salut. Je reprends mon souffle. Voilà. Salut.',
      'Sous l’eau, on parle peu. On garde l’habitude.',
      'Record : deux minutes. Une minute de plongée. Une minute de panique.',
      'Regarde toujours où est le haut. Ça sert.',
    ],
    byAct: {
      3: ['Une ville qui retient son souffle cent ans. Respect.'],
      6: ['L’eau est plus claire. On voit le fond. Le fond nous voit aussi.'],
    },
  },
  grain: {
    name: 'Grain', role: 'Garde des quais', model: 'guard', color: '#8a8396', site: 'velin',
    idle: [
      'Halte… Qui… va… Non, rien. Passe.',
      'Je ne dors pas. Je surveille l’intérieur de mes paupières.',
      'Réveille-moi s’il arrive quelque chose. Quelque chose de gros. Avec des dents.',
      'La nuit, je veille. Le jour, je me remets de la nuit. Le soir, je me prépare.',
    ],
    byAct: {
      3: ['Il paraît qu’ils ont dormi cent ans, là-bas. Des professionnels.'],
      6: ['Je fais des nuits complètes. Du coup, je m’ennuie le jour. J’ai essayé de marcher.'],
    },
  },

  /* --------------------------- Kirigami ------------------------------ */
  pastelle: {
    name: 'Pastelle', role: 'Petite dessinatrice', model: 'villager_b', color: '#5f9a63', site: 'kirigami',
    idle: [
      'Papa est parti chercher du fil. Il revient avant la soupe.',
      'Je dessine tout le monde. Bouge pas. Tu as bougé.',
      'Les mains, c’est le plus dur. Alors je les fais très grandes, ou alors vides.',
      'J’ai un tout petit bout de crayon, mais ce qu’il dessine a l’air très vrai.',
    ],
    byAct: {
      4: ['Si tu vois papa, dis-lui que la soupe refroidit. Il a une écharpe verte, comme moi.'],
      5: ['Ça fait beaucoup de soirs, une nuit. Tu crois qu’il s’est trompé de chemin ?'],
      6: ['Papa me fait des ombres chinoises avec ses grandes mains. Le lapin est raté. On l’aime bien.', 'Je t’ai dessiné des poches. Regarde bien, elles sont dans le sac.'],
    },
  },
  dorure: {
    name: 'Dame Dorure', role: 'Intendante de Kirigami', model: 'elder', color: '#d4af37', site: 'kirigami',
    idle: [
      'Il n’est pas d’usage d’entrer dans une cité sans s’essuyer les pieds. Reprenez depuis la porte.',
      'Nous avons sept fourchettes par convive. Nul ne sait plus à quoi sert la sixième.',
      'Je ne suis pas en retard. C’est le siècle qui est en avance.',
      'On dit « bien le bonjour ». « Salut », c’est pour les bateaux.',
    ],
    byAct: {
      4: ['Le Brouillon ! Un lieu sans dorures, sans nappes. Vous êtes d’un courage…'],
      5: ['Maître Ourlet a plié notre cité pour la sauver. Ramenez-le, et nous mettrons huit fourchettes.'],
      6: ['J’ai enfin compris la sixième fourchette : elle est pour l’invité qu’on n’attendait plus.'],
    },
  },
  estompe: {
    name: 'Estompe', role: 'Capitaine de la garde d’or', model: 'guard', color: '#9a7b4f', site: 'kirigami',
    idle: [
      'Halte ! Le mot de passe est… Dites-le, vous. Moi, je l’ai perdu.',
      'Je monte la garde depuis hier. Mes genoux disent : depuis plus longtemps.',
      'J’avais une phrase très martiale pour ce moment. Elle commençait par… non.',
      'Vous cherchez quelqu’un ? Moi aussi, je crois. Ou alors un casque.',
    ],
    byAct: {
      4: ['Le Gardien ne bouge plus. C’est étrange, le silence, après une veille d’un siècle.'],
      5: ['Partez l’esprit tranquille. Je garde la… cette grande chose, là, avec des toits.'],
      6: ['J’ai retrouvé le mot de passe ! C’était « bienvenue ».'],
    },
  },
  paraphe: {
    name: 'Paraphe', role: 'Notaire et changeur', model: 'villager_a', color: '#6a5a8c', site: 'kirigami',
    idle: [
      'Signez ici. Et là. Et là. Ce n’est rien, j’aime voir les gens signer.',
      'Article premier : tout article en appelle un second.',
      'Votre existence n’est pas enregistrée. Elle m’a pourtant l’air recevable.',
      'J’ai classé l’affaire. Je ne sais plus où, donc elle est très bien classée.',
    ],
    byAct: {
      5: ['Pour un voyage dans l’Envers, il faut remplir le formulaire au dos. Forcément.'],
      6: ['J’ai rayé la mention « disparu » du dossier Ourlet. Ma plus belle rature.'],
    },
    trades: [
      { give: { ink_sac: 2, paper: 6 }, get: { gold_ingot: 1 } },
      { give: { gold_ingot: 2 }, get: { jade: 1 } },
      { give: { crumple: 6 }, get: { ink_sac: 3 } },
      { give: { iron_ingot: 2 }, get: { stakes: 6 } },
      { give: { pigment: 3 }, get: { gold_ingot: 1 } },
    ],
  },
  laque: {
    name: 'Laque', role: 'Marchande d’art', model: 'villager_b', color: '#7d1f2e', site: 'kirigami',
    idle: [
      'Vous portez cela exprès ? Quelle audace.',
      'Ce vase est vide parce qu’il est complet. Suivez un peu.',
      'Le bon goût ne s’explique pas. Il se facture.',
      'J’ai pleuré devant une cuillère, ce matin. Une très bonne cuillère.',
    ],
    byAct: {
      5: ['L’Envers… Tout y est noir et lumineux. Rapportez-moi au moins une impression.'],
      6: ['Ce petit portrait de famille, là, avec les mains énormes ? Il n’est pas à vendre. Même à moi.'],
    },
    trades: [
      { give: { jade: 1 }, get: { gold_ingot: 1 } },
      { give: { gold_ingot: 1 }, get: { lamp_red: 6 } },
      { give: { flower_white: 6 }, get: { shoji: 6 } },
      { give: { pearl: 2 }, get: { pigment: 2 } },
      { give: { gold_ingot: 2 }, get: { gold_trim: 24 } },
    ],
  },
  pochoir: {
    name: 'Pochoir', role: 'Faiseur de lampions', model: 'villager_a', color: '#c8553d', site: 'kirigami',
    idle: [
      'Un lampion rouge. Puis un lampion rouge. Demain, je tenterai un lampion rouge.',
      'Comme hier. Exactement comme hier. C’est mon métier.',
      'Mon maître disait : « Recommence. » Il n’a jamais dit quand m’arrêter.',
      'Celui-ci est raté : il est différent.',
    ],
    byAct: {
      4: ['Il fait jour, puis nuit, puis jour. Dehors, c’est aussi répétitif qu’ici. Je me sens chez moi.'],
      6: ['J’ai fait un lampion vert. Vert ! Les voisins sont venus voir.'],
    },
  },

  /* ------------------------ L'Atelier (Brouillon) -------------------- */
  copeau: {
    name: 'Copeau', role: 'Gardien des crayons', model: 'villager_a', color: '#c9a36a', site: 'draft_workshop',
    idle: [
      'Attention à la pointe ! Attention à la mine ! Attention à moi !',
      'Je m’effrite quand je m’inquiète. Regarde le sol. Voilà.',
      'Ici, tout est provisoire. Même le plafond. Surtout le plafond.',
      'Ne dis pas « gomme ». On dit « l’objet rose ».',
      'Un trait raté, c’est un trait qui a voulu voir ailleurs.',
    ],
    byAct: {
      5: ['Tu pars dans l’Envers ? J’en perds des copeaux. Emporte un pull.'],
      6: ['Le Crayon a rajeuni. On dirait qu’il a dessiné quelque chose d’heureux.'],
    },
  },
  grandes_mains: {
    name: 'Grandes-Mains', role: 'Bonhomme inachevé', model: 'elder', color: '#a9a59b', site: 'draft_workshop',
    idle: [
      'Bonjour ! Je te serrerais bien la main, mais je ferais tomber l’étagère.',
      'On m’a dessiné cinq doigts à gauche et sept à droite. Pour les moufles, c’est toute une histoire.',
      'J’ai un sourire un peu haut. Il me chatouille l’œil.',
      'Je suis le portrait de quelqu’un. De qui ? On n’a pas mis de légende.',
    ],
    byAct: {
      5: ['Dis à mon modèle que ses mains sont très bien. Un peu lourdes. Mais très bien.'],
      6: ['Il paraît que mon modèle est rentré. J’ai le sourire encore plus haut que d’habitude.'],
    },
  },

  /* ----------------------- Camp des Oubliés (Envers) ------------------ */
  verso: {
    name: 'Verso', role: 'Chef du Camp des Oubliés', model: 'elder', color: '#7a6bd1', site: 'rev_camp',
    idle: [
      'Au revoir ! Ici, c’est comme ça qu’on dit bonjour.',
      'Surtout, ne t’assieds pas près du feu. Allons, assieds-toi.',
      'Je suis tombé vers le haut. Ça fait moins mal, mais c’est plus long.',
      'On ne m’a pas oublié. On m’a rangé au dos.',
    ],
    byAct: {
      6: ['Bonjour ! Oui, je pars. J’ai retrouvé le recto. Il est très lumineux, il me faut un chapeau.'],
    },
  },
  rature: {
    name: 'Rature', role: 'Éclaireuse', model: 'guard', color: '#c04a5a', site: 'rev_camp',
    idle: [
      'J’ai peur de rien. De presque rien. Barre ça : j’ai peur, mais j’y vais.',
      'Il y a trois îles, là-bas. Quatre. Il y en avait trois.',
      'Je suis ravie. Gênée. Enfin, contente que tu sois là, quoi.',
      'On m’a rayée d’une histoire. Du coup, je fais la mienne. Au propre. Enfin, presque.',
    ],
    byAct: {
      6: ['C’est fini. Ça commence. Voilà, celle-là, je la garde.'],
    },
  },
  marge: {
    name: 'Marge', role: 'Scribe discrète', model: 'villager_b', color: '#5fa8a0', site: 'rev_camp',
    idle: [
      '(Bonjour. Ne te dérange pas pour moi.)',
      '(On m’a écrite tout au bord. J’ai pris l’habitude de parler petit.)',
      '(Verso ronfle à l’endroit. C’est notre secret.)',
      '(Les choses importantes sont souvent dans la marge. Je dis ça, je ne dis rien.)',
      '(Une grande est passée par ici, un jour. Elle marchait au pas. Elle cherchait la sortie pour rentrer chez son frère.)',
    ],
    byAct: {
      6: ['(Tu as vu ? Il y a de la lumière au bout de la page. J’ai failli parler fort.)'],
    },
  },
};

/* ==================================================================== */
/* QUÊTES                                                                */
/* ==================================================================== */
const quests = {

  /* ---------------------- ACTE 1 — Premier pli ---------------------- */
  a1_reveil: {
    act: 1, title: 'Les mains vides', giver: null, auto: true, after: [],
    summary: 'Tu n’as rien. C’est un début. Les arbres, eux, ont l’air d’en avoir trop.',
    intro: [
      N('Tu ouvres les yeux. L’herbe sent le papier neuf. Tes mains sont vides, tes poches aussi.'),
      N('Commençons simplement : un arbre, et un peu d’obstination.'),
    ],
    steps: [
      { type: 'collect', item: '#log', n: 4, text: 'Casse des troncs d’arbre : 4 bois' },
      { type: 'craft', item: 'table', n: 1, text: 'Change le bois en planches, puis fabrique une table' },
      { type: 'place', block: 'table', n: 1, text: 'Pose ta table de pliage et ouvre-la' },
      { type: 'craft', item: 'pick_wood', n: 1, text: 'À la table : une pioche (3 planches, 2 tiges)' },
    ],
    outro: [
      N('Une pioche ! Elle est un peu bancale, mais elle est à toi. C’est ta première possession au monde.'),
      N('Tout près, quelque chose brille au bord d’une entaille. On dirait un sanctuaire.'),
    ],
    rewards: { torch: 4, berries: 3 },
  },

  a1_aiguille: {
    act: 1, title: 'L’Aiguille au bord du vide', giver: null, auto: true, after: ['a1_reveil'],
    summary: 'Un vieux sanctuaire, un coffre, et une entaille trop large pour sauter.',
    intro: [
      N('Le Sanctuaire du Premier Pli est à deux pas. Suis le repère de ta boussole.'),
    ],
    steps: [
      { type: 'reach', site: 'start_shrine', text: 'Va au Sanctuaire du Premier Pli, tout près' },
      { type: 'collect', item: 'needle', n: 1, site: 'start_shrine', text: 'Ouvre le coffre et prends l’Aiguille de pli' },
      { type: 'fold', n: 1, site: 'start_shrine', text: 'Face à l’entaille, plie : elle doit disparaître' },
      { type: 'unfold', n: 1, site: 'start_shrine', text: 'Déplie : le terrain revient, tes piquets aussi' },
    ],
    outro: [
      N('Le vide s’est refermé comme un livre, puis il s’est rouvert, l’air de rien.'),
      N('Retiens bien ceci : loin et près, ici, c’est une question de pli.'),
    ],
    rewards: { stakes: 1, bread: 2, bed: 1 },
  },

  a1_abri: {
    act: 1, title: 'Quatre murs et un toit', giver: null, auto: true, after: ['a1_aiguille'],
    summary: 'La nuit fait sortir les Froissés. Il est temps d’avoir une porte à leur claquer au nez.',
    intro: [
      N('Le soleil descend. Quelque part, du papier se chiffonne tout seul. Ce n’est pas bon signe.'),
      N('Bâtis un abri fermé, même laid. Personne ne viendra le noter.'),
    ],
    steps: [
      { type: 'place', block: '#planks', n: 10, text: 'Construis un abri : pose 10 planches (3 troncs)' },
      { type: 'collect', item: '#stone', n: 5, text: 'Creuse et ramasse 5 galets avec ta pioche' },
      { type: 'craft', item: 'pick_stone', n: 1, text: 'À la table : une pioche en pierre' },
      { type: 'place', block: 'torch', n: 1, text: 'Pose une torche dans ton abri' },
      { type: 'place', block: 'bed', n: 1, text: 'Pose ton futon sous le toit' },
      { type: 'night', n: 1, text: 'Ferme tout. Au couchant, dors sur ton futon' },
    ],
    outro: [
      N('Le matin glisse sous ta porte comme une lettre. Les Froissés sont partis en grommelant.'),
      N('Ta maison penche un peu. Elle a tenu. On ne lui demandait rien d’autre.'),
    ],
    rewards: { berries: 5, paper: 4, stakes: 1 },
  },

  a1_origa: {
    act: 1, title: 'La fumée d’Origa', giver: null, auto: true, after: ['a1_abri'],
    summary: 'Une fumée monte derrière la plaine. Là où il y a de la fumée, il y a de la soupe.',
    intro: [
      N('Une fumée monte au loin. Des toits, un portail, une odeur de pain. Origa.'),
    ],
    steps: [
      { type: 'eat', n: 1, text: 'Prends ton petit-déjeuner : mange quelque chose' },
      { type: 'reach', site: 'origa', text: 'Rejoins Origa, à pied ou d’un bon pli' },
      { type: 'talk', npc: 'cornelie', site: 'origa', text: 'Parle à Cornélie, la doyenne', lines: [
        L('cornelie', 'Tiens. Quelqu’un qui arrive à pied, le matin, et en un seul morceau. C’est rare.'),
        L('cornelie', 'Et qu’est-ce que je vois là ? Une Aiguille de pli ! La dernière que j’ai vue, c’était sur une gravure.'),
        L('cornelie', 'D’où viens-tu ? … Tu ne sais pas. Bon. Moi non plus, certains matins.'),
      ] },
    ],
    outro: [
      L('cornelie', 'Prends ces lanternes. Quand on ne sait pas d’où on vient, il faut au moins voir où on met les pieds.'),
      L('cornelie', 'Ensuite, reviens me voir. J’ai une histoire de papier froissé qui m’empêche de dormir, moi.'),
    ],
    rewards: { lantern: 3, bread: 2 },
  },

  /* -------------------- ACTE 2 — L'encre et le sel ------------------- */
  a2_boulettes: {
    act: 2, title: 'Ce que la nuit a chiffonné', giver: 'cornelie', after: ['a1_origa'],
    summary: 'Cornélie veut savoir de quoi les Froissés sont faits. Du papier, oui. Mais quel papier ?',
    intro: [
      L('cornelie', 'Il y a cent ans, la Feuille s’est froissée d’un coup. Depuis, la nuit, le papier se lève et marche.'),
      L('cornelie', 'Personne n’a pensé à regarder dedans. Les gens crient, courent, ferment. C’est humain.'),
      L('cornelie', 'Rapporte-moi trois boulettes de Froissés. J’ai mes lunettes et tout mon temps.'),
    ],
    steps: [
      { type: 'craft', item: 'sword_stone', n: 1, text: 'À la table : une épée en pierre' },
      { type: 'kill', mob: 'crumpler', n: 2, text: 'De nuit, viens à bout de 2 Froissés' },
      { type: 'give', npc: 'cornelie', item: 'crumple', n: 3, site: 'origa', text: 'Rapporte 3 boulettes froissées à Cornélie', lines: [
        N('Cornélie lisse la première boulette du plat de la main, tout doucement.'),
        L('cornelie', 'Il y a quelque chose d’écrit. Trois mots. « Où es-tu ? »'),
        N('Elle ouvre la deuxième. Puis la troisième. « Où es-tu ? » « Où es-tu ? »'),
        L('cornelie', 'Ça alors. On se barricade depuis cent ans contre une question.'),
      ] },
    ],
    outro: [
      L('cornelie', 'Quelqu’un écrit. Quelqu’un appelle. Il faudrait voir d’où ça vient, et de haut.'),
      L('cornelie', 'Va trouver Rabat, au portail. Il a une tour déserte et le cœur gros. Commence par la tour.'),
    ],
    rewards: { stakes: 2, dart: 6 },
  },

  a2_tour: {
    act: 2, title: 'La Tour du Guetteur', giver: 'rabat', after: ['a2_boulettes'],
    summary: 'Faire briller la vieille tour, et regarder la Feuille de haut.',
    intro: [
      L('rabat', 'Rapport. Tour du Guetteur : déserte depuis douze ans. Volontaires pour y monter : zéro.'),
      L('rabat', 'Avec toi : un. Ses veilleuses fatiguent. D’ici, on ne la voit plus. Il lui faut une lanterne neuve, tout en haut.'),
      L('rabat', 'La marche est longue. Mais il paraît que toi, les longueurs, tu les plies.'),
    ],
    steps: [
      { type: 'craft', item: 'lantern', n: 1, text: 'À la table : une lanterne (papier, torche, tige)' },
      { type: 'fold', n: 1, site: 'watch_tower', text: 'Raccourcis la route de la Tour avec un pli' },
      { type: 'reach', site: 'watch_tower', text: 'Rejoins la Tour du Guetteur' },
      { type: 'place', block: 'lantern', n: 1, site: 'watch_tower', text: 'Pose ta lanterne sur la Tour' },
    ],
    outro: [
      N('De là-haut, on voit les rides de la Feuille. Elles ne partent pas dans tous les sens.'),
      N('Elles avancent en rangs, ligne après ligne. Comme un doigt qui cherche un mot dans une page.'),
      N('Au loin, sur la mer, une lumière s’allume, s’éteint, se rallume. Quelqu’un te répond.'),
    ],
    rewards: { iron_ingot: 2, stakes: 1, bread: 2 },
  },

  a2_velin: {
    act: 2, title: 'Le phare a cligné', giver: null, auto: true, after: ['a2_tour'],
    summary: 'Un phare te fait signe depuis Port-Vélin, la ville sur pilotis.',
    intro: [
      N('La lumière vient de Port-Vélin. Un phare ne cligne pas pour rien. C’est même contraire au règlement.'),
    ],
    steps: [
      { type: 'reach', site: 'velin', text: 'Voyage jusqu’à Port-Vélin' },
      { type: 'talk', npc: 'verge', site: 'velin', text: 'Présente-toi au capitaine Vergé', lines: [
        L('verge', 'Mille marges, du monde ! Capitaine Vergé, trente ans de quai, jamais une vague.'),
        L('verge', 'Le phare ? C’est Filigrane. Elle voit tout, elle dit peu. Moi, c’est l’inverse.'),
      ] },
      { type: 'talk', npc: 'filigrane', site: 'velin', text: 'Trouve Filigrane, la gardienne du phare', lines: [
        L('filigrane', 'La Tour brille de nouveau… J’attendais ça depuis douze ans. J’ai cligné sans réfléchir.'),
        L('filigrane', 'Tu as vu les rides, n’est-ce pas ? Elles avancent. Et elles passent toutes par ici.'),
      ] },
    ],
    outro: [
      L('filigrane', 'Le capitaine te prête son bateau. Il ne s’en est jamais servi, il est comme neuf.'),
      L('filigrane', 'Quand tu auras soufflé un peu, reviens. Il y a quelque chose sous l’eau que je n’arrive pas à lire.'),
    ],
    rewards: { boat: 1, fish: 3 },
  },

  a2_temple: {
    act: 2, title: 'Le Temple englouti', giver: 'filigrane', after: ['a2_velin'],
    summary: 'Sous la mer, un temple garde une carte que l’eau n’a pas réussi à effacer.',
    intro: [
      L('filigrane', 'Quand la Feuille s’est froissée, un temple a glissé sous la mer… avec ses archives.'),
      L('filigrane', 'Par grand calme, mon phare éclaire le toit. Il y a une boîte, près du seuil. Elle brille.'),
      L('filigrane', 'Demande à Bulle comment on descend. Et surtout, comment on remonte.'),
    ],
    steps: [
      { type: 'talk', npc: 'bulle', site: 'velin', text: 'Demande conseil à Bulle, la plongeuse', lines: [
        L('bulle', 'Le temple ? Facile. Descendre, regarder, remonter. Ne pas oublier remonter.'),
        L('bulle', 'Trop loin ? Plie la mer. Moins d’eau à traverser. Moins de crampes.'),
        L('bulle', 'Pouf. Voilà. J’ai trop parlé. Bonne chance.'),
      ] },
      { type: 'fold', n: 1, site: 'drowned', text: 'Plie la mer pour rapprocher le temple' },
      { type: 'reach', site: 'drowned', text: 'Plonge jusqu’au Temple englouti' },
      { type: 'talk', npc: 'filigrane', site: 'velin', text: 'Montre ta trouvaille à Filigrane', lines: [
        N('Dans la boîte : une carte marine délavée, et une longue aiguille d’argent, au chas brisé.'),
        L('filigrane', 'Cette aiguille… C’est celle du maître plieur de Kirigami. Personne ne la prête. On la perd, à la rigueur.'),
      ] },
    ],
    outro: [
      L('filigrane', 'Garde la carte. Je confie l’aiguille à Vergé : il ne sait pas naviguer, mais il sait recoudre.'),
      L('filigrane', 'Il reste des traits sous le sel. Avec un peu d’encre vive, je pourrais les réveiller.'),
    ],
    rewards: { map_velin: 1, pearl: 2 },
  },

  a2_carte: {
    act: 2, title: 'La bande qui manque', giver: 'filigrane', after: ['a2_temple'],
    summary: 'De l’encre fraîche pour une vieille carte. Elle a quelque chose sur le bout de la langue.',
    intro: [
      L('filigrane', 'Il me faut deux poches d’encre. Les Cracheurs en ont, la nuit. Ils la donnent sans qu’on demande.'),
      L('filigrane', 'Si tu tiens à ta chemise, Timbre en échange contre du papier.'),
    ],
    steps: [
      { type: 'give', npc: 'filigrane', item: 'ink_sac', n: 2, site: 'velin', text: 'Apporte 2 poches d’encre (Cracheurs, ou Timbre)', lines: [
        N('Filigrane passe l’encre du bout du doigt. Des côtes apparaissent. Puis des rues. Puis un nom.'),
        L('filigrane', '« Kirigami »… Une cité, en plein milieu des terres. Là où il n’y a que de l’herbe.'),
        L('filigrane', 'Regarde les bords : ils ne se raccordent pas. Il manque une bande, large comme une ville.'),
        L('filigrane', 'On ne l’a pas détruite. On l’a pliée. Et quelqu’un, depuis cent ans, froisse tout pour la retrouver.'),
      ] },
      { type: 'talk', npc: 'verge', site: 'velin', text: 'Annonce la nouvelle au capitaine Vergé', lines: [
        L('verge', 'Alors le Grand Froissement, c’est pas une tempête ? C’est quelqu’un qui fouille ?'),
        L('verge', 'Mille marges. Moi aussi, je retourne tout quand je perds mes clés. Mais quand même.'),
      ] },
    ],
    outro: [
      L('verge', 'Un pli pareil, ça s’ouvre pas avec les ongles. Il faut l’aiguille d’argent. L’Aiguille royale.'),
      L('verge', 'Et elle a le chas en miettes. Reviens me voir, je crois que j’ai une idée. C’est ma deuxième.'),
    ],
    rewards: { stakes: 2, graphite: 6 },
  },

  a2_aiguille: {
    act: 2, title: 'Le chas de l’aiguille', giver: 'verge', after: ['a2_carte'],
    summary: 'Du fer, du fil et un capitaine qui a le mal de mer : on a réparé des mondes avec moins.',
    intro: [
      L('verge', 'Un chas, c’est un trou avec du fer autour. Le trou, je l’ai. Il me manque le fer.'),
      L('verge', 'Trois lingots, fondus au four. Et du fil, pour tester. On n’enfile pas une aiguille avec des promesses.'),
    ],
    steps: [
      { type: 'craft', item: 'furnace', n: 1, text: 'À la table : un four (8 galets)' },
      { type: 'give', npc: 'verge', item: 'iron_ingot', n: 3, site: 'velin', text: 'Donne 3 lingots de fer (pioche en pierre, puis four)', lines: [
        L('verge', 'Du beau fer. Recule un peu. Encore un peu. Je vise mal quand on me regarde.'),
      ] },
      { type: 'give', npc: 'verge', item: 'string', n: 4, site: 'velin', text: 'Donne 4 fils (roseau, bambou ou blé)', lines: [
        N('Le fil passe du premier coup. Vergé a l’air plus surpris que toi.'),
        L('verge', 'Ça tient ! Mille marges, ça tient ! J’ai réparé quelque chose !'),
      ] },
    ],
    outro: [
      L('verge', 'L’Aiguille royale. Elle replie une vallée entière, et elle ouvre les plis anciens.'),
      L('verge', 'Celui qui l’a perdue doit la chercher partout. Tu la lui rendras, hein ? Ça se fait.'),
    ],
    rewards: { needle_royal: 1, stakes: 2 },
  },

  /* ------------- ACTE 3 — La cité qui n'existait pas ----------------- */
  a3_pli: {
    act: 3, title: 'Un pli de cent ans', giver: null, auto: true, after: ['a2_aiguille'],
    summary: 'La carte montre l’endroit exact. Il n’y a que de l’herbe. Pour l’instant.',
    intro: [
      N('Au repère, l’herbe est rase et le vent hésite. Une fine ligne traverse le sol, droite comme un secret.'),
    ],
    steps: [
      { type: 'unfold_ancient', site: 'kirigami', text: 'Au repère, ouvre le pli ancien (Aiguille royale)' },
      { type: 'reach', site: 'kirigami', text: 'Entre dans Kirigami' },
      { type: 'talk', npc: 'pastelle', site: 'kirigami', text: 'Parle à l’enfant qui dessine', lines: [
        L('pastelle', 'Bonjour ! Tu as vu mon papa ? Il a une écharpe verte et de très grandes mains.'),
        L('pastelle', 'Il est parti chercher du fil. Il a dit : « Je reviens avant la soupe. »'),
        N('Elle regarde le ciel. Pour elle, c’est encore le même soir.'),
        L('pastelle', 'C’est drôle, ta tête me dit quelque chose. Bouge pas… Non. Je sais plus.'),
      ] },
    ],
    outro: [
      N('La cité s’ébroue. Les volets claquent, les lampions s’allument. Personne ne sait quel siècle on est.'),
      N('Une dame couverte d’or te fixe avec sévérité. Tu n’as pas essuyé tes pieds.'),
    ],
    rewards: { mochi: 2, stakes: 1 },
  },

  a3_fleurs: {
    act: 3, title: 'Des fleurs d’aujourd’hui', giver: 'dorure', after: ['a3_pli'],
    summary: 'Dame Dorure refuse d’avoir cent ans de retard sans une preuve en bonne et due forme.',
    intro: [
      L('dorure', 'Un siècle ? Absurde. J’ai une nappe au blanchiment depuis hier.'),
      L('dorure', 'Prouvez-le. Apportez-moi trois fleurs du dehors. Les nôtres sont en bouton depuis… depuis hier.'),
      L('dorure', 'Et par la grande porte, je vous prie.'),
    ],
    steps: [
      { type: 'give', npc: 'dorure', item: '#flower', n: 3, site: 'kirigami', text: 'Apporte 3 fleurs du dehors à Dame Dorure', lines: [
        N('Dame Dorure approche son nez. Une abeille en sort, lui fait face, et s’en va.'),
        L('dorure', 'Une abeille. Cela fait… Nous n’en avions pas vu depuis…'),
        L('dorure', 'Cent ans. Juste ciel. La nappe.'),
      ] },
      { type: 'talk', npc: 'estompe', site: 'kirigami', text: 'Demande à Estompe qui a plié la cité', lines: [
        L('estompe', 'Le pli ? C’était maître Ourlet. Une déchirure venait droit sur nous. Un bruit, je ne vous dis pas…'),
        L('estompe', 'Il a dit : « Je vous mets à l’abri. Une nuit, pas plus. » Ensuite, il y a eu… un blanc.'),
        L('estompe', 'Maître Ourlet, oui. L’homme à l’écharpe verte. Il a une petite, je crois. Elle dessine.'),
      ] },
    ],
    outro: [
      L('estompe', 'La petite, voilà. Elle a mis le couvert pour deux. Je n’ai pas su quoi lui… Allez-y, vous.'),
    ],
    rewards: { gold_ingot: 2, stakes: 1 },
  },

  a3_soupe: {
    act: 3, title: 'Avant la soupe', giver: 'pastelle', after: ['a3_fleurs'],
    summary: 'Pastelle attend son père. Elle a tout prévu, sauf les ingrédients.',
    intro: [
      L('pastelle', 'Papa va rentrer, et j’ai même pas fait la soupe ! Il me faut des champignons et des baies.'),
      L('pastelle', 'Moi, j’ai pas le droit de sortir de la ville. Toi, tu as l’air d’avoir le droit de tout.'),
    ],
    steps: [
      { type: 'collect', item: 'mushroom', n: 2, text: '2 champignons : marais, érables, bambous, ou chez Mie' },
      { type: 'craft', item: 'soup', n: 1, text: 'À la table : une soupe (2 champignons, 1 baie)' },
      { type: 'give', npc: 'pastelle', item: 'soup', n: 1, site: 'kirigami', text: 'Apporte la soupe à Pastelle', lines: [
        N('Pastelle goûte, réfléchit, et ajoute beaucoup trop de sel.'),
        L('pastelle', 'Parfait. Il l’aime comme ça. Enfin, il dit qu’il l’aime.'),
        L('pastelle', 'Je vais la garder au chaud. Je sais très bien attendre. Je suis la plus forte de la rue.'),
      ] },
    ],
    outro: [
      N('Elle pose un couvercle sur la soupe, puis ses deux mains sur le couvercle.'),
      N('Il va falloir retrouver cet homme. Estompe, à la garde, sait peut-être par où il est parti.'),
    ],
    rewards: { mochi: 3, feather: 4 },
  },

  a3_gardien: {
    act: 3, title: 'Le Gardien de Kirigami', giver: 'estompe', after: ['a3_soupe'],
    summary: 'Ourlet avait laissé un Gardien. Consigne : personne n’entre. Il l’applique avec zèle.',
    intro: [
      L('estompe', 'Maître Ourlet passait par l’arche, au fond de la cité. Mais le sceau est… dans la poitrine du Gardien.'),
      L('estompe', 'C’est lui qui l’a plié. Avec un seul ordre : « Que personne ne touche à ma ville. »'),
      L('estompe', 'Il est très consciencieux. Il est aussi haut comme deux maisons. Prenez des avions, et de quoi manger.'),
    ],
    steps: [
      { type: 'craft', item: 'dart', n: 12, text: 'Plie 12 avions de papier : frappe-le de loin' },
      { type: 'kill', mob: 'guardian', n: 1, site: 'kirigami', text: 'Viens à bout du Gardien de Kirigami' },
      { type: 'give', npc: 'dorure', item: 'guard_core', n: 1, site: 'kirigami', text: 'Remets le Sceau du Gardien à Dame Dorure', lines: [
        L('dorure', 'Il a tenu cent ans sans une plainte. Je lui ferai broder un coussin.'),
        N('Elle casse le sceau d’un coup sec. À l’intérieur, un autre sceau, gribouillé au crayon.'),
      ] },
    ],
    outro: [
      L('dorure', 'Voici le Sceau du Brouillon. Il ouvre l’arche du monde d’avant : celui où l’on nous a esquissés.'),
      L('dorure', 'Maître Ourlet y allait parfois. Il disait que ses meilleures idées y traînaient encore.'),
    ],
    rewards: { seal_draft: 1, soup: 2, stakes: 1 },
  },

  /* ------------------------ ACTE 4 — Le Brouillon -------------------- */
  a4_arche: {
    act: 4, title: 'Le monde d’avant', giver: null, auto: true, after: ['a3_gardien'],
    summary: 'De l’autre côté de l’arche, tout est au crayon. Même toi, un peu.',
    intro: [
      N('Le sceau te gratte la paume. Dans l’Arche du Brouillon, l’air s’est mis à pâlir.'),
    ],
    steps: [
      { type: 'reach', site: 'arch_draft', text: 'Trouve l’Arche du Brouillon, dans Kirigami' },
      { type: 'dim', dim: 'draft', text: 'Franchis l’arche avec le Sceau du Brouillon' },
      { type: 'reach', site: 'draft_workshop', text: 'Rejoins l’Atelier. Ici, on saute haut et loin' },
      { type: 'talk', npc: 'copeau', site: 'draft_workshop', text: 'Parle au petit personnage qui s’effrite', lines: [
        L('copeau', 'Ne bouge plus ! Tu as… tu as des contours ! Des vrais ! Et des chevilles ! Des deux côtés !'),
        L('copeau', 'Pardon. On ne voit jamais de gens terminés, ici. Je m’appelle Copeau. Je m’inquiète.'),
      ] },
    ],
    outro: [
      L('copeau', 'Tu cherches le maître plieur ? Il venait emprunter le Premier Crayon. Il disait toujours merci.'),
      L('copeau', 'Mais les Gommeurs sont partout, et le Crayon n’a plus de couleur. Tu saurais aider ? Dis oui. Je m’effrite.'),
    ],
    rewards: { torch: 6, bread: 3 },
  },

  a4_crayon: {
    act: 4, title: 'Le Premier Crayon', giver: 'copeau', after: ['a4_arche'],
    summary: 'Le crayon qui a tracé la Feuille s’est vidé de ses couleurs. Les Gommeurs s’en régalent.',
    intro: [
      L('copeau', 'Le Premier Crayon a dessiné la Feuille. Les arbres, les gens, les nuages. Et moi, un jour où il restait du bois.'),
      L('copeau', 'Il lui faut du pigment vif. Il y en a dans la pierre hachurée. Et dans le ventre des Gommeurs.'),
      L('copeau', 'Ils ne sont pas méchants. Ils aiment la propreté. C’est bien pire.'),
    ],
    steps: [
      { type: 'kill', mob: 'eraser', n: 3, text: 'Repousse 3 Gommeurs' },
      { type: 'give', npc: 'copeau', item: 'pigment', n: 6, site: 'draft_workshop', text: 'Apporte 6 pigments à Copeau (veines ou Gommeurs)', lines: [
        N('Copeau verse le pigment. Le Crayon frissonne, bâille, et tousse un petit arc-en-ciel.'),
        L('copeau', 'Il revit ! Oh, et il lui manque toujours un éclat, là. Une enfant l’a emprunté, il y a longtemps.'),
        L('copeau', 'Un tout petit bout. Je n’ai rien dit : elle dessinait des mains énormes, elle avait besoin d’entraînement.'),
      ] },
    ],
    outro: [
      L('copeau', 'Prends-le. Il s’ennuie avec moi, je ne dessine que des choses rassurantes.'),
      L('copeau', 'Et va voir le bonhomme, au fond. Il sourit tout seul depuis cent ans. Ça m’inquiète.'),
    ],
    rewards: { first_pencil: 1, mochi: 2 },
  },

  a4_bonhomme: {
    act: 4, title: 'Un bonhomme à colorier', giver: 'grandes_mains', after: ['a4_crayon'],
    summary: 'Un dessin d’enfant te demande une faveur : savoir enfin à qui il ressemble.',
    intro: [
      L('grandes_mains', 'Oh, le Crayon ! Dis, tu me finirais ? On m’a laissé en gris. C’était l’heure de manger, je crois.'),
      L('grandes_mains', 'Quatre pigments, pas plus, je suis dessiné tout simple. Et trois fleurs, pour l’accueil. On ne sait jamais.'),
    ],
    steps: [
      { type: 'give', npc: 'grandes_mains', item: 'sk_flower', n: 3, site: 'draft_workshop', text: 'Cueille 3 fleurs griffonnées pour Grandes-Mains', lines: [
        L('grandes_mains', 'Des fleurs ! Le jour où mon modèle passera, ça fera moins vide. Aïe, j’en ai écrasé une. Deux.'),
      ] },
      { type: 'give', npc: 'grandes_mains', item: 'pigment', n: 4, site: 'draft_workshop', text: 'Donne 4 pigments à Grandes-Mains', lines: [
        N('Tu colories. Le nez devient rose. Les bottes, brunes. L’écharpe devient verte.'),
        N('En bas de la feuille, une écriture appliquée : « Mon papa. Par Pastelle. »'),
        L('grandes_mains', 'Ourlet ! Je suis le portrait d’Ourlet ! Je le savais, j’avais le nom sur le bout des sept doigts.'),
        L('grandes_mains', 'Il a plié sa ville. Puis la déchirure l’a emporté, lui, dans l’Envers. Son aiguille est tombée dans la mer.'),
        L('grandes_mains', 'Depuis, il serre la Feuille par en dessous, à deux mains, pour retrouver sa fille. Il ne sait plus s’arrêter.'),
      ] },
      { type: 'talk', npc: 'copeau', site: 'draft_workshop', text: 'Montre le portrait colorié à Copeau', lines: [
        L('copeau', 'Le Froisseur… c’est lui ? Oh non. Oh, le pauvre. Oh, je m’effrite pour de bon.'),
        L('copeau', 'Tiens, il y avait un autre dessin de la petite, à côté. Quelqu’un debout, les mains vides.'),
        L('copeau', 'Le cadre est là, mais il n’y a plus personne dedans. C’est fréquent, ici. On sort prendre l’air.'),
      ] },
    ],
    outro: [
      N('Le Premier Crayon tire ta main vers une page blanche. Il trace un cercle, puis ce qu’il y a derrière le cercle.'),
      N('C’est le Sceau de l’Envers. L’arche qu’il ouvre attend sur la Feuille, au sommet d’une montagne.'),
      L('grandes_mains', 'Va le chercher. Et si tu dois le secouer un peu… vise les épaules. Elles sont bien dessinées.'),
    ],
    rewards: { seal_reverse: 1, soup: 2, stakes: 1 },
  },

  /* -------------------------- ACTE 5 — L'Envers ---------------------- */
  a5_sommet: {
    act: 5, title: 'Le dos de la Feuille', giver: null, auto: true, after: ['a4_bonhomme'],
    summary: 'Au sommet d’une montagne, une arche donne sur l’autre côté de tout.',
    intro: [
      N('Celui qu’on appelle le Froisseur est un père en retard. Il faut aller le lui dire.'),
      N('Prends de quoi te battre et de quoi manger. Les gens en retard sont de mauvaise humeur.'),
    ],
    steps: [
      { type: 'dim', dim: 'over', text: 'Repasse l’arche et rentre sur la Feuille' },
      { type: 'fold', n: 1, site: 'arch_reverse', text: 'Avale un bout de chemin : plie vers la montagne' },
      { type: 'reach', site: 'arch_reverse', text: 'Grimpe jusqu’à l’Arche de l’Envers' },
      { type: 'dim', dim: 'reverse', text: 'Franchis l’arche avec le Sceau de l’Envers' },
      { type: 'reach', site: 'rev_camp', text: 'Trouve le Camp des Oubliés' },
      { type: 'talk', npc: 'verso', site: 'rev_camp', text: 'Parle à Verso, le chef du camp', lines: [
        L('verso', 'Au revoir, au revoir ! Bienvenue ! Ne pose surtout pas ton sac. Pose-le là.'),
        L('verso', 'Ici vivent ceux que le Froissement a fait tomber au dos. On nous croit perdus. On est très bien rangés.'),
      ] },
    ],
    outro: [
      L('verso', 'Tu cherches celui qui serre ? N’y va pas ce soir. Enfin, vas-y, mais pas sans lumière.'),
    ],
    rewards: { lantern: 2, mochi: 2 },
  },

  a5_camp: {
    act: 5, title: 'Une lumière pour les Oubliés', giver: 'verso', after: ['a5_sommet'],
    summary: 'Le camp s’éteint doucement. Des cristaux d’encre lui rendraient le moral.',
    intro: [
      L('verso', 'Notre feu est en pleine forme. C’est-à-dire : il est mort. Marge n’ose pas le dire, elle l’a écrit.'),
      L('verso', 'Il y a des cristaux d’encre, sur les îles. Ils brillent tout seuls. Des modèles pour nous.'),
    ],
    steps: [
      { type: 'give', npc: 'marge', item: 'env_crystal', n: 4, site: 'rev_camp', text: 'Apporte 4 cristaux d’encre à Marge (pioche)', lines: [
        L('marge', '(Oh. C’est beau. Je vais l’écrire en grand. Enfin, en moyen.)'),
        L('marge', '(Tu sais, il passe souvent. Celui qui serre. Il ne nous fait pas de mal. Il demande si on l’a vue.)'),
      ] },
      { type: 'talk', npc: 'rature', site: 'rev_camp', text: 'Demande à Rature où se trouve le Froisseur', lines: [
        L('rature', 'Il est au Cœur froissé. Il est méchant. Non. Barre ça. Il est triste avec beaucoup de force.'),
        L('rature', 'Il cherche un pli. Mais du dos de la Feuille, un pli, ça ne se voit pas ! Cent ans qu’il cherche du mauvais côté !'),
        L('rature', 'On le lui a crié. Il n’entend plus. Trop de papier autour des oreilles. Faut le défroisser d’abord.'),
      ] },
    ],
    outro: [
      L('rature', 'Prends mes avions. J’en ai plein. J’en ai huit. Huit, c’est plein.'),
      L('verso', 'Quand ce sera l’heure, viens me voir. Je te souhaiterai bonne malchance, comme il se doit.'),
    ],
    rewards: { dart_iron: 8, soup: 2 },
  },

  a5_coeur: {
    act: 5, title: 'Le Cœur froissé', giver: 'verso', after: ['a5_camp'],
    summary: 'Au centre de l’Envers, un père serre le monde de toutes ses forces.',
    intro: [
      L('verso', 'Mauvaise route, et surtout, ne reviens pas ! … Tu as compris. Reviens.'),
      L('verso', 'Ne le déchire pas. Secoue-le, lisse-le. Sous cent couches de colère, il y a quelqu’un qui a peur.'),
    ],
    steps: [
      { type: 'reach', site: 'rev_heart', text: 'Rejoins le Cœur froissé' },
      { type: 'kill', mob: 'boss', n: 1, site: 'rev_heart', text: 'Défroisse le Froisseur' },
      { type: 'collect', item: 'heart', n: 1, site: 'rev_heart', text: 'Ramasse le Cœur de la Feuille' },
    ],
    outro: [
      N('Couche après couche, le géant s’affaisse. Il ne reste qu’un homme de papier, chiffonné, à l’écharpe verte.'),
      N('« J’avais plié la ville pour une nuit, dit-il. Une seule nuit. Et puis je suis tombé de ce côté-ci. »'),
      N('« Je n’avais plus mon aiguille. Alors j’ai serré. Je me disais : si tout se touche, elle finira contre moi. »'),
      N('Tu lui dis que le pli est ouvert. Que quelqu’un, là-haut, garde une soupe au chaud.'),
      N('Il fait un bruit de page qu’on lisse. « Cent ans… Elle va me gronder. » Il n’a jamais eu l’air aussi heureux.'),
      N('Puis il se replie, tout petit, dans le creux de ta main. Le Cœur de la Feuille. Il bat.'),
    ],
    rewards: { mochi: 4, stakes: 2 },
  },

  a5_retour: {
    act: 5, title: 'La soupe est encore tiède', giver: null, auto: true, after: ['a5_coeur'],
    summary: 'Rapporter le Cœur là où tout s’est plié la première fois. Puis passer à table.',
    intro: [
      N('Il y a un autel, au Sanctuaire du Premier Pli. Là où tu as plié pour la première fois.'),
      N('Le Cœur tire doucement vers la maison. Il sait très bien l’heure qu’il est.'),
    ],
    steps: [
      { type: 'dim', dim: 'over', text: 'Rentre sur la Feuille avec le Cœur' },
      { type: 'altar', site: 'start_shrine', text: 'Pose le Cœur sur l’autel du Premier Pli' },
      { type: 'talk', npc: 'pastelle', site: 'kirigami', text: 'Retrouve Pastelle, à Kirigami', lines: [
        N('Sur l’autel, la page s’est lissée toute seule. Un homme s’est levé, a dit merci, et s’est mis à courir.'),
        N('Il a couru jusqu’à Kirigami. Et maintenant, devant la petite table, il n’ose plus avancer.'),
        L('pastelle', 'Tu es en retard.'),
        N('Il ouvre la bouche. Cent ans d’excuses se bousculent à la porte. Aucune ne passe.'),
        L('pastelle', 'Et tu as oublié le fil.'),
        N('Elle soulève le couvercle. Un peu de vapeur monte encore.'),
        L('pastelle', 'Assieds-toi, papa. Elle est tiède.'),
        N('Il goûte. C’est beaucoup trop salé. Il dit que c’est la meilleure soupe du monde, et c’est vrai.'),
      ] },
    ],
    outro: [
      L('pastelle', 'Attends, toi ! Les mains vides, la tête un peu de travers… C’est mon dessin ! Mon dessin de l’enveloppe !'),
      L('pastelle', 'Le soir du pli, je l’ai glissé sous la porte de la ville. « Quelqu’un pour aller chercher papa. » C’était toi !'),
      L('pastelle', 'Pardon pour les bagages. J’avais plus de place en bas de la page.'),
      N('Elle taille son petit bout de crayon et tire la langue. « Bouge pas. Je t’ajoute des poches. »'),
    ],
    rewards: { mochi: 6, jade: 6, foldstone: 2 },
  },

  /* ==================== QUÊTES LÉGENDAIRES ==================== */
  l_aube: {
    act: 0, legend: true, title: 'La Lame de l’Aube', giver: 'rabat', after: ['a2_velin'],
    summary: 'Rabat compte depuis douze ans. Il est temps que quelqu’un lui demande pourquoi.',
    intro: [
      L('rabat', 'Tu veux savoir pourquoi je compte. Bon. Ma sœur gardait la Tour. Elle s’appelait Aube.'),
      L('rabat', 'Une nuit, ils sont venus par centaines. Elle m’a dit : « Petit frère, compte jusqu’au matin. »'),
      L('rabat', 'J’ai compté jusqu’à 31 206. Au matin, plus un seul Froissé. Plus de sœur non plus.'),
      L('rabat', 'Grain était de garde avec elle. Il est à Port-Vélin. Moi, je n’ai jamais osé lui demander.'),
    ],
    steps: [
      { type: 'talk', npc: 'grain', site: 'velin', text: 'Interroge Grain, à Port-Vélin', lines: [
        L('grain', 'Aube… Oui. Moi, je m’étais endormi. Elle a tenu la porte toute seule, et elle ne m’a pas réveillé.'),
        L('grain', 'Au matin, il restait sa lame, fendue. Et des pas qui partaient vers la montagne, bien réguliers.'),
        L('grain', 'Je dors dessus depuis douze ans. Sous l’oreiller. Tiens. Dis à Rabat que… dis-lui que c’est lourd.'),
      ] },
      { type: 'give', npc: 'rabat', item: 'gold_ingot', n: 3, site: 'origa', text: 'Donne 3 lingots d’or à Rabat pour ressouder la lame', lines: [
        L('rabat', 'Des pas. Tu as bien dit des pas. Qui partaient. … Une seconde. J’ai une poussière. Deux poussières.'),
        L('rabat', 'La lame est ressoudée. Reste à la réveiller. Il lui faut un premier rayon, vu de la Tour.'),
      ] },
      { type: 'reach', site: 'watch_tower', text: 'Emporte la lame à la Tour du Guetteur' },
      { type: 'night', n: 1, site: 'watch_tower', text: 'Veille une nuit entière, comme Aube' },
      { type: 'talk', npc: 'rabat', site: 'origa', text: 'Rapporte la lame éveillée à Rabat', lines: [
        N('La lame a bu le premier rayon. Depuis, il ne veut plus en sortir.'),
        L('rabat', '31 207.'),
        N('Il a l’air de quelqu’un qui pose enfin un sac.'),
      ] },
    ],
    outro: [
      L('rabat', 'Garde-la. Une lame comme ça s’ennuie sur un mur. Et si tu croises une grande qui marche au pas…'),
      L('rabat', 'Dis-lui que j’ai fini de compter. Qu’elle peut rentrer.'),
    ],
    rewards: { sword_dawn: 1 },
  },

  l_geant: {
    act: 0, legend: true, title: 'La Pioche du Géant', giver: 'equerre', after: ['a2_aiguille'],
    summary: 'Un géant a creusé la plus belle mine de la Feuille. Les yeux fermés, dit-on.',
    intro: [
      L('equerre', 'Tu connais le géant Grammage ? Il a creusé une mine, toute seule, toute droite. Droite ! Un génie.'),
      L('equerre', 'Un matin, il a posé sa pioche et on ne l’a plus vu. Mon arrière-grand-tante n’a jamais su pourquoi.'),
      L('equerre', 'Va voir. Et rapporte-moi deux jades de là-bas, j’ai une poutre qui m’intrigue.'),
    ],
    steps: [
      { type: 'reach', site: 'giant_mine', text: 'Trouve la Mine du Géant' },
      { type: 'place', block: 'torch', n: 6, site: 'giant_mine', text: 'Le puits est noir : pose 6 torches en descendant' },
      { type: 'kill', mob: 'bat', n: 3, text: 'Chasse 3 Pliures noires (la nuit ou sous terre)' },
      { type: 'give', npc: 'equerre', item: 'jade', n: 2, site: 'origa', text: 'Rapporte 2 jades à Équerre (pioche en fer)', lines: [
        N('Tu racontes les huit lanternes encore allumées au fond. Et le mur, où un énorme doigt a gravé : « Il fait noir. »'),
        L('equerre', 'Il avait peur du noir ? Un géant de neuf mètres ? … Et il creusait quand même, le pauvre chou.'),
        L('equerre', 'Et toi, tu lui as éclairé le chemin. Bon. J’ai quelque chose dans l’œil. Ça doit être de la sciure.'),
      ] },
    ],
    outro: [
      N('Équerre cale les deux jades sous son plafond et décroche la grosse poutre. Ce n’est pas une poutre.'),
      L('equerre', 'Sa pioche ! Elle tenait mon toit depuis trois générations. La seule chose droite de la maison.'),
      L('equerre', 'Prends-la, et pars vite. Le toit penche déjà. Je ne veux pas de témoin.'),
    ],
    rewards: { pick_giant: 1 },
  },

  l_grue: {
    act: 0, legend: true, title: 'Dix grues à cache-cache', giver: 'confetti', after: ['a1_origa'],
    summary: 'La plus longue partie de cache-cache du monde. Personne n’a pensé à dire « c’est fini ».',
    intro: [
      L('confetti', 'Dis, tu sais garder un secret ? Avant, il y avait dix grues blanches qui jouaient avec les enfants d’ici.'),
      L('confetti', 'Un jour, elles se sont cachées. Et pile ce soir-là, tout s’est froissé. Personne n’est allé les chercher.'),
      L('confetti', 'Elles attendent encore ! Elles sont trop fortes ! Mais elles doivent avoir mal aux pattes.'),
    ],
    steps: [
      { type: 'cranes', n: 10, text: 'Trouve les 10 grues cachées à travers la Feuille' },
      { type: 'talk', npc: 'confetti', site: 'origa', text: 'Annonce à Confetti que la partie est finie', lines: [
        L('confetti', 'Les dix ? LES DIX ? Alors attends, il faut le dire comme il faut.'),
        N('Confetti grimpe sur une caisse, met ses mains en cornet, et crie à toute la plaine :'),
        L('confetti', '« C’EST FINI ! VOUS AVEZ GAGNÉ ! VOUS POUVEZ SORTIR ! »'),
        N('Un silence. Puis dix paires d’ailes, d’un seul coup, au-dessus d’Origa.'),
      ] },
    ],
    outro: [
      N('Chacune laisse tomber une plume. Le temps de les ramasser, elles se sont pliées en cape.'),
      L('confetti', 'C’est pour toi. Avec ça, tomber, c’est juste descendre. Dis, c’est à nous de nous cacher, maintenant ?'),
    ],
    rewards: { cape_crane: 1 },
  },

  l_carpe: {
    act: 0, legend: true, title: 'Le vœu de Saumure', giver: 'saumure', after: ['a2_temple'],
    summary: 'Il y a cinquante ans, une carpe dorée a offert un vœu à un petit garçon. Il réfléchit encore.',
    intro: [
      L('saumure', 'Quoi. … Bon. À huit ans, j’ai pêché la Carpe dorée. Je l’ai remise à l’eau. Elle m’a offert un vœu.'),
      L('saumure', 'J’ai dit : « Je réfléchis. » Ça fait cinquante ans. Tu crois que ça met de bonne humeur ?'),
      L('saumure', 'Porte-lui des lys. Trois. Elle aimait ça. Et dis-lui… Non, rien. Des lys, ça suffit.'),
    ],
    steps: [
      { type: 'collect', item: 'flower_white', n: 3, text: 'Cueille 3 lys de papier (Timbre en vend aussi)' },
      { type: 'reach', site: 'koi_pond', text: 'Trouve l’Étang de la Carpe dorée' },
      { type: 'fold', n: 1, site: 'koi_pond', text: 'Plie près de l’étang : une ride pour la réveiller' },
      { type: 'place', block: 'flower_white', n: 3, site: 'koi_pond', text: 'Plante 3 lys au bord de l’étang' },
      { type: 'talk', npc: 'saumure', site: 'velin', text: 'Retourne voir Saumure', lines: [
        N('Tu racontes : l’eau s’est ouverte, une nageoire d’or a emporté les lys, un par un.'),
        L('saumure', 'Un par un. Elle faisait déjà ça. … Elle a dit quelque chose ?'),
        N('Elle a dit : « Alors, ce vœu ? »'),
        L('saumure', 'Ha ! Tête de mule. Moi, je voulais juste savoir si elle se souvenait. Ben voilà. C’est fait.'),
      ] },
    ],
    outro: [
      N('Dans son seau, qu’il croyait vide, brille un masque d’écailles dorées.'),
      L('saumure', 'C’est pour toi, ça. Moi, l’eau, je préfère la vendre. Allez, file. Et… merci. Quoi ? J’ai rien dit.'),
    ],
    rewards: { mask_koi: 1 },
  },

  l_minuit: {
    act: 0, legend: true, title: 'Le Cerf de Minuit', giver: 'pochoir', after: ['a3_gardien', 'k_lampions'],
    summary: 'Pochoir veut fabriquer une lampe qui éclaire noir. Il lui manque juste un peu de minuit.',
    intro: [
      L('pochoir', 'J’ai fait un lampion rouge de trop. J’ai décidé d’inventer. Une lampe qui éclaire… la nuit. Avec de la nuit.'),
      L('pochoir', 'Le Cerf de Minuit porte l’heure entre ses bois. Depuis le Froissement, elle est coincée. Il a mal à la tête.'),
      L('pochoir', 'Il charge tout ce qui approche. Fatigue-le. Ses vieux bois tomberont, et il se sentira bien mieux.'),
    ],
    steps: [
      { type: 'reach', site: 'midnight_grove', text: 'Trouve la Clairière de Minuit' },
      { type: 'kill', mob: 'midnight', n: 1, site: 'midnight_grove', text: 'De nuit, affronte le Cerf de Minuit' },
      { type: 'give', npc: 'pochoir', item: 'night_antler', n: 1, site: 'kirigami', text: 'Rapporte le Bois de Minuit à Pochoir', lines: [
        N('Le Cerf s’est couché, a perdu ses bois et soupiré comme on enlève des chaussures trop petites.'),
        N('Puis il est parti au petit trot, avec deux bourgeons de lune sur le front.'),
        L('pochoir', 'Regarde ! Ma lampe éteint les ombres. C’est différent. C’est… différent ! Je tremble.'),
      ] },
    ],
    outro: [
      L('pochoir', 'Prends cette armure. Un chevalier l’a commandée. Il devait passer le lendemain. C’était il y a cent ans.'),
      L('pochoir', 'S’il revient, on dira que tu l’essayais.'),
    ],
    rewards: { armor_jade: 1, stone_lantern: 4 },
  },

  /* ===================== QUÊTES DE VILLE — ORIGA ===================== */
  o_pain: {
    act: 2, side: true, title: 'Quatre épis pour Mie', giver: 'mie', after: ['a1_origa'],
    summary: 'Le four est chaud, la farine manque, et les chèvres ont l’air très innocentes.',
    intro: [
      L('mie', 'Plus un grain de farine ! J’accuse les chèvres. Elles nient, mais elles ont de la mie au menton.'),
      L('mie', 'Une houe, des graines trouvées dans les hautes herbes, un peu de patience, et rapporte-moi quatre blés.'),
    ],
    steps: [
      { type: 'craft', item: 'hoe_stone', n: 1, text: 'À la table : une houe en pierre' },
      { type: 'collect', item: 'seeds', n: 3, text: 'Fouille les herbes hautes : 3 graines' },
      { type: 'give', npc: 'mie', item: 'wheat', n: 4, site: 'origa', text: 'Laboure, sème, récolte : donne 4 blés à Mie', lines: [
        L('mie', 'Du blé tout neuf ! Sens-moi ça. Non, pas si près, tu vas éternuer dans la farine.'),
      ] },
    ],
    outro: [
      L('mie', 'Trois pains pour toi, et la croûte pour les chèvres. Je sais. Je suis faible.'),
    ],
    rewards: { bread: 3, mochi: 1, seeds: 6 },
  },

  o_mur: {
    act: 2, side: true, title: 'Le mur qui penche', giver: 'equerre', after: ['a1_origa'],
    summary: 'Équerre refait le même mur pour la neuvième fois. Il penche toujours. C’est louche.',
    intro: [
      L('equerre', 'Neuf fois que je monte ce mur. Neuf fois qu’il penche. Je mesure, pourtant ! Je ne fais que ça !'),
      L('equerre', 'Apporte-moi douze galets. À la dixième, soit il est droit, soit je déménage.'),
    ],
    steps: [
      { type: 'give', npc: 'equerre', item: '#stone', n: 12, site: 'origa', text: 'Apporte 12 galets à Équerre', lines: [
        N('Équerre pose, mesure, recule. Le mur penche. Elle regarde le mur. Elle regarde sa règle.'),
        L('equerre', 'Ma règle est tordue.'),
        N('Un long silence. Toute la ville retient son souffle, légèrement de biais.'),
      ] },
    ],
    outro: [
      L('equerre', 'Vingt ans que je bâtis Origa avec ça. Tu n’as rien vu. Voici un coffre. Il est… charmant.'),
    ],
    rewards: { chest: 1, ladder: 8, door: 2 },
  },

  o_navets: {
    act: 2, side: true, title: 'Où vont les choses pliées', giver: 'confetti', after: ['a1_origa'],
    summary: 'Confetti a une question scientifique. Et une assiette de navets.',
    intro: [
      L('confetti', 'Dis, quand tu plies, ce qui est au milieu, ça va où ? C’est pour la science.'),
      L('confetti', 'Fais un grand pli dehors, pour voir. J’ai posé un truc dans l’herbe. Regarde pas ce que c’est.'),
    ],
    steps: [
      { type: 'fold', n: 1, text: 'Hors des murs, fais disparaître un bout de plaine' },
      { type: 'talk', npc: 'confetti', site: 'origa', text: 'Demande à Confetti ce qu’il y avait dedans', lines: [
        L('confetti', 'Parti ! Plus rien ! Dis, tu peux laisser comme ça ? Pour toujours ?'),
        L('confetti', '… C’était mes navets. Maman a dit que je sortais pas de table tant qu’ils étaient là. Ils sont plus là.'),
      ] },
      { type: 'unfold', n: 1, text: 'Déplie. Les navets, ça se mange' },
      { type: 'talk', npc: 'confetti', site: 'origa', text: 'Retourne voir Confetti', lines: [
        L('confetti', 'Ils sont revenus. Encore chauds. La science, c’est nul.'),
      ] },
    ],
    outro: [
      L('confetti', 'Bon. J’en ai mangé un. Tiens, je t’échange le dessert contre les autres. Non ? Prends-le quand même.'),
    ],
    rewards: { mochi: 2, stakes: 1 },
  },

  o_colis: {
    act: 2, side: true, title: 'Fragile, ne pas ouvrir', giver: 'bristol', after: ['a2_velin'],
    summary: 'Une caisse à livrer à Port-Vélin. Elle est étonnamment légère.',
    intro: [
      L('bristol', 'Une livraison de la plus haute importance ! Pour Timbre, à Port-Vélin. Il me faut une caisse solide.'),
      L('bristol', 'Ce qu’il y a dedans ? Du confidentiel. Par rouleaux entiers.'),
    ],
    steps: [
      { type: 'craft', item: 'crate', n: 1, text: 'À la table : une caisse de marché (6 planches)' },
      { type: 'give', npc: 'timbre', item: 'crate', n: 1, site: 'velin', text: 'Livre la caisse à Timbre, à Port-Vélin', lines: [
        N('Timbre ouvre la caisse. Elle est vide. Il la referme avec beaucoup de soin.'),
        L('timbre', 'Parfait état. Depuis vingt ans, nous nous envoyons du vide, monsieur Bristol et moi.'),
        L('timbre', 'Au début, c’était une erreur. Ensuite, aucun de nous n’a voulu être le premier à arrêter.'),
        L('timbre', 'Dites-lui que c’est bien arrivé. Et que… que je lui souhaite le bonjour.'),
      ] },
      { type: 'talk', npc: 'bristol', site: 'origa', text: 'Transmets le bonjour à Bristol', lines: [
        L('bristol', 'Le bonjour ? Il a dit « le bonjour » ? En vingt ans, c’est la première fois qu’il met un mot dedans !'),
      ] },
    ],
    outro: [
      L('bristol', 'Garde ça pour ta peine. Moi, il faut que je trouve quoi répondre. J’ai le vertige.'),
    ],
    rewards: { iron_ingot: 4, dart: 8 },
  },

  /* ==================== QUÊTES DE VILLE — PORT-VÉLIN ================= */
  v_capitaine: {
    act: 2, side: true, title: 'Le capitaine a le mal de mer', giver: 'verge', after: ['a2_velin'],
    summary: 'Vergé rêve de voir le large. Sans l’eau, si possible.',
    intro: [
      L('verge', 'Trente ans que je rêve du large. Le souci, c’est le trajet : il est mouillé.'),
      L('verge', 'Alors j’ai réfléchi. Si tu plies la mer, elle est plus là. Et moi, je suis plus malade. Hein ?'),
    ],
    steps: [
      { type: 'fold', n: 1, site: 'velin', text: 'Près du port, replie un morceau de mer' },
      { type: 'talk', npc: 'verge', site: 'velin', text: 'Demande au capitaine ce qu’il en pense', lines: [
        L('verge', 'J’y suis allé ! J’ai fait trois pas au large, à pied sec, la casquette droite ! Un triomphe !'),
        L('verge', 'Bon. Au quatrième, j’ai vu une flaque. J’ai dû m’allonger. Remets la mer, les mouettes s’inquiètent.'),
      ] },
      { type: 'unfold', n: 1, site: 'velin', text: 'Déplie la mer avant la prochaine marée' },
      { type: 'talk', npc: 'verge', site: 'velin', text: 'Rends compte au capitaine', lines: [
        L('verge', 'Trois pas au large. J’ai noté la date. Je vais la faire encadrer.'),
      ] },
    ],
    outro: [
      L('verge', 'Tiens, des piquets de marin. Ils ont jamais vu la mer non plus. Ils me ressemblent.'),
    ],
    rewards: { stakes: 4, fish: 4 },
  },

  v_sieste: {
    act: 2, side: true, title: 'La sieste réglementaire', giver: 'grain', after: ['a2_velin'],
    summary: 'Grain a besoin d’un futon de service. Il faut quelqu’un de sérieux pour le tester.',
    intro: [
      L('grain', 'Le règlement dit : « Le garde aura un poste de repos. » Moi, j’ai un tonneau. Debout.'),
      L('grain', 'Il me faut un futon. Mais essayé, hein. Pas un futon qui gratte. Dors dessus, dis-moi.'),
    ],
    steps: [
      { type: 'craft', item: 'bed', n: 1, text: 'À la table : un futon (3 planches, 3 papiers)' },
      { type: 'sleep', n: 1, text: 'Pose-le et dors une nuit, pour vérifier' },
      { type: 'give', npc: 'grain', item: 'bed', n: 1, site: 'velin', text: 'Reprends le futon et donne-le à Grain', lines: [
        L('grain', 'Alors ? Moelleux ? Tu as rêvé de quoi ? Non, ne dis rien, tu vas me gâcher la surp…'),
        N('Il dort. Debout d’abord. Puis, avec beaucoup de dignité, dans le bon sens.'),
      ] },
    ],
    outro: [
      N('Un mot est épinglé à sa manche : « Si je dors, servez-vous. Merci. » La tunique est à ta taille.'),
    ],
    rewards: { armor_kraft: 1, lantern: 2 },
  },

  v_corail: {
    act: 2, side: true, title: 'Un jardin sans arrosage', giver: 'bulle', after: ['a2_temple'],
    summary: 'Bulle plante un jardin au fond de l’eau. Au moins, il ne manquera de rien.',
    intro: [
      L('bulle', 'Je fais un jardin. Sous l’eau. On me dit : pourquoi ? Je dis : qui va l’arroser, sinon ?'),
      L('bulle', 'Il me faut du corail. Du rouge, deux. Du jaune, deux. Prends ton souffle.'),
    ],
    steps: [
      { type: 'give', npc: 'bulle', item: 'coral_red', n: 2, site: 'velin', text: 'Donne 2 coraux plissés à Bulle (fonds marins)', lines: [
        L('bulle', 'Rouge. Parfait. Pour l’allée. Il y a une allée. Les crabes y tiennent.'),
      ] },
      { type: 'give', npc: 'bulle', item: 'coral_yellow', n: 2, site: 'velin', text: 'Donne 2 coraux éventails à Bulle', lines: [
        L('bulle', 'Jaune. Pour le soleil. Il descend pas jusque-là, le pauvre. Il a pas le souffle.'),
      ] },
    ],
    outro: [
      L('bulle', 'Pouf. C’est beau. Un poisson s’est assis. Enfin, il a essayé. Tiens, des perles, il paye son entrée.'),
    ],
    rewards: { pearl: 3, fish: 3 },
  },

  v_lettre: {
    act: 3, side: true, title: 'Lettre sans adresse', giver: 'timbre', after: ['a3_pli', 'a2_velin'],
    summary: 'Une enveloppe de cent ans, tamponnée à Kirigami. Timbre n’en dort plus, avec méthode.',
    intro: [
      L('timbre', 'Un cas délicat. Cette enveloppe est au rebut depuis un siècle. Cachet : Kirigami.'),
      L('timbre', 'Au dos : « Pour celui qui trouvera. » Et l’expéditeur est un petit soleil avec des bras.'),
      L('timbre', 'Le plus gênant, c’est qu’elle est vide. Le courrier ne sort pas tout seul, voyons. Retrouvez l’expéditeur.'),
    ],
    steps: [
      { type: 'talk', npc: 'pastelle', site: 'kirigami', text: 'Montre l’enveloppe à Pastelle, à Kirigami', lines: [
        L('pastelle', 'Mon enveloppe ! Je l’ai glissée sous la porte de la ville. J’avais mis un dessin dedans.'),
        L('pastelle', 'Elle est vide ?'),
        N('Elle te regarde. L’enveloppe. Toi. L’enveloppe.'),
        L('pastelle', 'Ah. Alors ça a marché.'),
        N('Et elle retourne à ses crayons, très satisfaite, sans rien vouloir expliquer.'),
      ] },
      { type: 'talk', npc: 'timbre', site: 'velin', text: 'Rapporte la réponse à Timbre', lines: [
        L('timbre', '« Ça a marché » ? Le règlement n’a pas de case pour cela. Je vais en tracer une.'),
      ] },
    ],
    outro: [
      L('timbre', 'Dossier clos : colis parti par ses propres moyens. Voici pour vos frais. Vous me rappelez un très beau dessin.'),
    ],
    rewards: { gold_ingot: 2, paper: 8 },
  },

  /* ===================== QUÊTES DE VILLE — KIRIGAMI ================== */
  k_formulaire: {
    act: 3, side: true, title: 'Formulaire du formulaire', giver: 'paraphe', after: ['a3_pli'],
    summary: 'Votre existence doit être enregistrée. Pour cela, il faut du papier. Et un papier pour le papier.',
    intro: [
      L('paraphe', 'Vous n’existez pas. Administrativement, j’entends. Physiquement, vous êtes sur mon tapis.'),
      L('paraphe', 'Il me faut huit feuilles et une poche d’encre. J’ai tout utilisé pour la demande de feuilles et d’encre.'),
    ],
    steps: [
      { type: 'give', npc: 'paraphe', item: 'paper', n: 8, site: 'kirigami', text: 'Apporte 8 papiers à Paraphe', lines: [
        L('paraphe', 'Huit. Il m’en faut un pour attester que j’en ai reçu huit. Donc sept. Refaisons le compte.'),
      ] },
      { type: 'give', npc: 'paraphe', item: 'ink_sac', n: 1, site: 'kirigami', text: 'Apporte 1 poche d’encre à Paraphe', lines: [
        N('La plume court, tamponne, souligne deux fois. Il souffle sur l’encre avec tendresse.'),
        L('paraphe', 'Nom : illisible. Origine : un dessin, dirait-on. Profession : arrive toujours à temps.'),
      ] },
    ],
    outro: [
      L('paraphe', 'Félicitations, vous existez. Rétroactivement. La ville vous doit donc un siècle d’étrennes.'),
    ],
    rewards: { gold_ingot: 3 },
  },

  k_avantgarde: {
    act: 3, side: true, title: 'L’art de la boulette', giver: 'laque', after: ['a3_pli'],
    summary: 'Laque a découvert un nouveau courant artistique. Il court, d’ailleurs. Et il mord.',
    intro: [
      L('laque', 'Hier soir, une créature chiffonnée a surgi chez moi. J’ai hurlé. Puis j’ai compris. Quel volume !'),
      L('laque', 'Je prépare une exposition. Rapportez-moi cinq boulettes froissées. Ne les lissez pas, malheureux geste !'),
    ],
    steps: [
      { type: 'give', npc: 'laque', item: 'crumple', n: 5, site: 'kirigami', text: 'Apporte 5 boulettes froissées à Laque', lines: [
        L('laque', 'Celle-ci, c’est l’Angoisse. Celle-là, le Doute. Et celle-ci… vient de me mordre. Bouleversant.'),
      ] },
      { type: 'talk', npc: 'dorure', site: 'kirigami', text: 'Invite Dame Dorure au vernissage', lines: [
        L('dorure', 'On expose des ordures ? Sur des coussins ? … À quelle heure ? Je mettrai mes gants longs.'),
      ] },
      { type: 'talk', npc: 'laque', site: 'kirigami', text: 'Annonce sa venue à Laque', lines: [
        L('laque', 'Dorure vient ! Elle va détester. On en parlera pendant dix ans. C’est exactement ce qu’il me faut.'),
      ] },
    ],
    outro: [
      L('laque', 'Votre part, en jade. Et ne dites à personne où vous les trouvez. L’artiste doit rester mystérieux.'),
    ],
    rewards: { jade: 3 },
  },

  k_manoeuvre: {
    act: 3, side: true, title: 'La manœuvre oubliée', giver: 'estompe', after: ['a3_gardien'],
    summary: 'Estompe se souvient d’une manœuvre géniale. Du début, en tout cas.',
    intro: [
      L('estompe', 'Il existait une manœuvre infaillible contre les araignées-ciseaux. D’abord, on attire l’ennemi. Ensuite…'),
      L('estompe', '… Ensuite, on fait quelque chose avec le terrain. Essayez donc, ça me reviendra.'),
    ],
    steps: [
      { type: 'kill', mob: 'scissor', n: 2, text: 'De nuit, affronte 2 Araignées-ciseaux' },
      { type: 'fold', n: 1, text: 'Attire des ennemis, puis replie le sol sur eux' },
      { type: 'talk', npc: 'estompe', site: 'kirigami', text: 'Fais ton rapport à Estompe', lines: [
        L('estompe', 'Replier le sol sur l’ennemi ! Voilà ! C’était ça ! Ou alors c’était une recette de chausson aux pommes.'),
        N('Il réfléchit. Les deux se tiennent.'),
      ] },
    ],
    outro: [
      L('estompe', 'Je vous nomme… comment dit-on… quelqu’un de très bien. Prenez ces avions. Ils piquent.'),
    ],
    rewards: { dart_iron: 12, stakes: 2 },
  },

  k_lampions: {
    act: 3, side: true, title: 'Encore un lampion rouge', giver: 'pochoir', after: ['a3_pli'],
    summary: 'Pochoir fait le même lampion depuis cent ans. Il aimerait voir ce que ça donne chez quelqu’un d’autre.',
    intro: [
      L('pochoir', 'J’ai fait trente-six mille cinq cents lampions rouges. Tous pareils. C’est ma fierté et mon problème.'),
      L('pochoir', 'Fabriques-en quatre, toi. À ta manière. Accroche-les en ville. Je voudrais voir une erreur.'),
    ],
    steps: [
      { type: 'craft', item: 'lamp_red', n: 4, text: 'À la table : 4 lampions (carton rouge et torche)' },
      { type: 'place', block: 'lamp_red', n: 4, site: 'kirigami', text: 'Accroche 4 lampions rouges dans Kirigami' },
      { type: 'talk', npc: 'pochoir', site: 'kirigami', text: 'Demande son avis à Pochoir', lines: [
        L('pochoir', 'Le deuxième penche. Le troisième a une bosse. Le quatrième est… oh. Le quatrième est joli.'),
        N('Il le regarde longtemps, comme on regarde une fenêtre dans un mur qu’on croyait plein.'),
      ] },
    ],
    outro: [
      L('pochoir', 'On peut donc faire autrement. Personne ne me l’avait dit. Prends ces boiseries. Il me faut de la place.'),
    ],
    rewards: { gold_trim: 8, lantern: 4 },
  },
};

/* ==================================================================== */
/* FEUILLETS — à lire dans n'importe quel ordre                          */
/* ==================================================================== */
const pages = [
  { id: 'page_1', title: 'Avis à la population', text: 'Une déchirure est signalée au nord. Elle avance de trois maisons par jour. Restez calmes. Évitez d’éternuer près des bords. Le maître plieur s’en occupe. — L’intendance de Kirigami' },
  { id: 'page_2', title: 'Carnet d’Ourlet, avant-dernière page', text: 'Je ne peux pas recoudre une déchirure pareille. Mais je peux ôter la ville de son chemin. Un grand pli, une seule nuit. Demain, je rouvre. J’ai promis de rapporter du fil. Et de ne pas rater la soupe.' },
  { id: 'page_3', title: 'Carnet d’Ourlet, dernière page', text: 'C’est fait. La plaine s’est refermée sur Kirigami sans un bruit. La déchirure est passée à côté. Elle passe aussi sous mes pieds. Le sol se' },
  { id: 'page_4', title: 'Journal d’un pêcheur', text: 'Cette nuit, un trait d’argent est tombé du ciel dans la baie, à l’aplomb du vieux temple. Une étoile, j’ai pensé. Ma femme dit : une aiguille. On s’est disputés. Le lendemain, le temple avait coulé.' },
  { id: 'page_5', title: 'La nuit du Froissement', text: 'La terre s’est plissée comme un front. Des collines sont nées, des lacs se sont renversés. Et on entendait, dessous, quelque chose de grand qui respirait fort. Grand-père a dit : ce n’est pas de la colère, ça. C’est quelqu’un qui a perdu quelque chose.' },
  { id: 'page_6', title: 'Consigne au Gardien', text: 'Ne laisse entrer personne. Ne laisse sortir personne. S’il te plaît, marche doucement devant le numéro 7 : elle a le sommeil léger. Je reviens demain. Merci. — O.' },
  { id: 'page_7', title: 'Dictée d’écolier', text: '« Le mètre plieur se servait d’une éguille royale, capable d’ouvrir les plis les plus vieux. » Remarque de la maîtresse : deux fautes. Et où est-elle passée, cette aiguille ? Bonne question. Cinq points de plus.' },
  { id: 'page_8', title: 'Écrit au dos d’une autre page', text: 'Je suis tombé. Je vois la Feuille par en dessous. Elle est lisse. Pas un pli, pas une ligne. Où ai-je rangé la ville ? Pastelle, si tu entends gratter, c’est moi. Je cherche. Où es-tu ?' },
  { id: 'page_9', title: 'Observations d’un savant', text: 'J’ai défroissé un spécimen. Il s’est calmé aussitôt. À l’intérieur, trois mots, toujours les mêmes, toujours de la même main. J’ai voulu répondre « ici ». Il a eu l’air très déçu que ce ne soit que moi.' },
  { id: 'page_10', title: 'Recette tachée', text: 'Soupe de Pastelle. Deux champignons buvard. Une baie. Du sel. Encore du sel. Attendre papa. Si papa n’est pas là, remettre le couvercle et attendre encore.' },
  { id: 'page_11', title: 'Gravé dans l’Envers', text: 'Le grand est repassé ce soir. Il s’est assis au bord de l’île. Il a plié un petit lapin avec ses mains énormes, il l’a regardé, puis il l’a serré si fort qu’il n’en est rien resté. Il s’est excusé auprès du lapin.' },
  { id: 'page_12', title: 'Dessin sans personne', text: 'Une feuille d’enfant. Un sol, un soleil avec des bras, une flèche qui montre le milieu. « Quelqu’un pour aller chercher papa. » Mais au milieu, il n’y a que du blanc, et deux petites traces de pas qui sortent du cadre.' },
];

/* ==================================================================== */
/* CONSEILS                                                              */
/* ==================================================================== */
const tips = [
  'Un tronc donne 4 planches. Deux planches donnent 4 tiges. Le reste est une question d’ambition.',
  'Les lignes de pli reviennent tous les 16 blocs. Choisis ta ligne, puis règle la largeur.',
  'Un pli coûte une paire de piquets. Déplie, et tu la récupères.',
  'L’Aiguille de pli avale 64 mètres, l’Aiguille d’or 160, l’Aiguille royale 320.',
  'Plus de piquets ? Deux tiges et un fil suffisent, même sans table.',
  'Avant de creuser un tunnel ou de bâtir un pont, demande-toi si un pli ne ferait pas l’affaire.',
  'Un pli peut engloutir des ennemis. C’est radical, et très peu fatigant.',
  'Pas de graphite pour les torches ? Une boulette froissée et deux tiges en donnent deux.',
  'Deux troncs au four donnent du graphite. Pratique quand on n’a pas encore creusé.',
  'Le fer réclame une pioche en pierre. L’or et le jade, une pioche en fer.',
  'La pierre de pli ne cède qu’à une pioche en fer ou en jade.',
  'Casse les herbes hautes : il en tombe parfois des graines. Une houe, et te voilà aux champs.',
  'Attends que le blé soit bien mûr : trop tôt, il ne rend que ses graines.',
  'Un repas cuit nourrit bien mieux qu’un repas cru. Ton four te remerciera de l’occuper.',
  'La soupe de buvard et le mochi soignent en plus de nourrir. Gardes-en pour les gros ennuis.',
  'Papier et fil se tirent du roseau (au bord des plages), du bambou ou du blé.',
  'Le planeur s’ouvre en l’air : saute, puis saute encore.',
  'Deux feuilles de papier font six avions. À lancer sur ce qu’on ne veut pas voir de près.',
  'Les avions à pointe de fer font deux fois plus de dégâts que ceux en papier.',
  'Le Sanglier kraft ne cherche pas la bagarre. Mais il sait où elle habite.',
  'Une Tortue cartonnée cache parfois un jade. Elle est surtout très gentille. À toi de voir.',
  'Un Nid froissé se casse à la pioche et rend six boulettes. Ou il se replie, avec tout ce qui en sort.',
  'Teins ton carton blanc : coquelicot pour le rouge, iris pour le bleu, blé pour le jaune, graphite pour le noir.',
  'Le futon ne demande que 3 planches et 3 papiers. C’est peu, pour ne plus voir la nuit passer.',
  'Dans le Brouillon, on pèse trois fois rien. Saute loin, mais regarde où tu atterris.',
];

/* ==================================================================== */
/* MORTS, LIEUX, BIOMES                                                  */
/* ==================================================================== */
const deaths = {
  default: [
    'Un coin corné. Ça arrive aux meilleures pages.',
    'Fin du paragraphe. Pas du chapitre.',
    'La Feuille te replie doucement, et te repose plus loin.',
    'Un petit accroc. On recommence au propre.',
    'C’était une belle tentative. Elle avait du relief.',
  ],
  crumpler: [
    'Le Froissé a serré trop fort. Il cherchait quelqu’un d’autre.',
    'Te voilà en boule. Sois sans crainte, ça se repasse.',
    'Le Froissé a gagné la manche. Et une partie du col.',
    'Il t’a demandé quelque chose. Tu n’as pas eu le temps de répondre.',
  ],
  fall: [
    'Le papier plane. Toi, beaucoup moins.',
    'La descente était parfaite. L’arrivée manquait de nuance.',
    'Tu as trouvé le bas. Il était bien là.',
    'Prochaine fois : un planeur, un pli, ou un escalier.',
  ],
  drown: [
    'Le papier et l’eau, une vieille histoire. Elle finit toujours en bouillie.',
    'Bulle avait pourtant dit : ne pas oublier remonter.',
    'Tu as pris l’eau. L’eau a pris le reste.',
    'On te met à sécher sur un fil. À demain.',
  ],
  hunger: [
    'Mie serait très déçue.',
    'Le ventre vide, on devient transparent. Au sens propre.',
    'Une baie. Il suffisait d’une baie.',
    'Dernière pensée : du pain. Avant-dernière : du pain aussi.',
  ],
  ink: [
    'Une grosse tache. Tu es quelque part dessous.',
    'L’encre vive ne se lave pas à l’eau froide. Ni autrement.',
    'Tu voulais laisser une trace. C’est réussi.',
    'Te voilà en noir sur noir. Tirage unique.',
  ],
  night: [
    'La nuit a tourné la page sans t’attendre.',
    'Un mur de plus et c’était gagné. Un toit aussi, peut-être.',
    'Rabat a compté : un de moins. Il recompte, au cas où.',
    'Demain, on bâtira avant le coucher du soleil. Promis.',
  ],
};

const places = {
  start_shrine: { name: 'Sanctuaire du Premier Pli', line: 'Ici, quelqu’un a plié le monde pour la première fois. Juste pour voir.' },
  origa: { name: 'Origa', line: 'Un portail, du pain chaud, et pas un mur parfaitement droit.' },
  watch_tower: { name: 'Tour du Guetteur', line: 'Le vent y monte la garde depuis que les gens sont partis.' },
  velin: { name: 'Port-Vélin', line: 'La ville tient sur pilotis. La mer fait semblant de ne pas le savoir.' },
  drowned: { name: 'Temple englouti', line: 'Les poissons y vont en silence. On ne court pas dans un temple.' },
  kirigami: { name: 'Kirigami', line: 'La cité qui n’existait pas vous prie de vous essuyer les pieds.' },
  arch_draft: { name: 'Arche du Brouillon', line: 'De l’autre côté, le monde hésite encore.' },
  arch_reverse: { name: 'Arche de l’Envers', line: 'Le sommet de la Feuille. Et la porte de son dos.' },
  midnight_grove: { name: 'Clairière de Minuit', line: 'Il y est toujours un peu plus tard qu’ailleurs.' },
  giant_mine: { name: 'Mine du Géant', line: 'Un puits très profond, des lanternes au fond. Quelqu’un n’aimait pas le noir.' },
  koi_pond: { name: 'Étang de la Carpe dorée', line: 'L’eau est si calme qu’on dirait qu’elle attend une réponse.' },
  crane_0: { name: 'Première cachette', line: 'Une grue. Elle fait très bien le caillou.' },
  crane_1: { name: 'Cachette au vent', line: 'Une grue compte tout bas. Elle en est à cent ans.' },
  crane_2: { name: 'Cachette mal gardée', line: 'On voyait dépasser le bec. Ne le lui dis pas.' },
  crane_3: { name: 'Cachette de travers', line: 'Celle-ci dort debout, une patte en l’air, par principe.' },
  crane_4: { name: 'Cachette des grandes herbes', line: 'Une grue. Elle a l’air vexée, et très soulagée.' },
  crane_5: { name: 'Cachette lointaine', line: 'Elle avait pris de l’avance. Beaucoup d’avance.' },
  crane_6: { name: 'Cachette de l’orgueilleuse', line: 'Elle prétend qu’elle s’est laissé trouver.' },
  crane_7: { name: 'Cachette du silence', line: 'Pas un bruit. Juste une plume qui tremble de rire.' },
  crane_8: { name: 'Cachette patiente', line: 'La mousse lui arrive aux genoux. Elle tient bon.' },
  crane_9: { name: 'Cachette de la championne', line: 'La plus forte des dix. Elle te salue bien bas.' },
  draft_landing: { name: 'La Page blanche', line: 'Rien n’est encore décidé. Marche doucement, c’est du premier jet.' },
  draft_workshop: { name: 'L’Atelier', line: 'Des milliers de dessins aux murs. L’un des cadres est vide.' },
  rev_landing: { name: 'Le Dos de la Feuille', line: 'Tout ce qui est tombé un jour a fini par atterrir ici.' },
  rev_camp: { name: 'Camp des Oubliés', line: 'On y dit au revoir en arrivant. On y est pourtant très bien reçu.' },
  rev_heart: { name: 'Le Cœur froissé', line: 'Le sol se soulève et retombe. Quelqu’un respire, à bout de forces.' },
};

const biomes = {
  plains: 'De l’herbe à perte de vue, fraîche comme une feuille neuve.',
  cherry: 'Les pétales tombent sans se presser. Ils ont tout leur printemps.',
  desert: 'Du sable couleur d’emballage. On se demande ce qu’il contenait.',
  cliffs: 'La roche s’empile en couches rouges, comme des lettres jamais ouvertes.',
  bamboo: 'Les tiges se serrent pour laisser passer la lumière une par une.',
  marsh: 'Quelqu’un a renversé son encrier et n’a pas osé le dire.',
  autumn: 'Ici, chaque feuille prend son temps pour devenir rouge.',
  peaks: 'L’air est si pur qu’il craque un peu quand on respire.',
  ocean: 'La mer plisse, déplisse, et ne trouve jamais la bonne largeur.',
  reverse: 'Le dos du monde. L’encre a traversé, et elle brille.',
  draft: 'Tout est blanc, léger, provisoire. On entend presque le crayon réfléchir.',
};

/* ==================================================================== */
/* PROLOGUE ET ÉPILOGUE                                                  */
/* ==================================================================== */
const prologue = [
  'Le monde est une feuille de papier.',
  'Quelqu’un l’a pliée avec soin : ici une montagne, là une vague, plus loin un cerf.',
  'Un soir, il y a cent ans, la Feuille s’est froissée. Depuis, quand vient la nuit, le papier se lève et marche.',
  'Ce matin, il y a du nouveau. Quelqu’un ouvre les yeux au milieu de l’herbe. C’est toi.',
  'Pas de bagages. Pas de souvenirs. Deux mains, vides, et un très beau temps.',
];

const epilogue = [
  'Cette nuit-là, la Feuille ne s’est pas froissée.',
  'À Kirigami, on a sorti les tables dans la rue. Dame Dorure a prêté ses fourchettes. Même la sixième.',
  'Les Oubliés sont remontés par la montagne. Verso a dit au revoir à tout le monde, et personne ne l’a cru.',
  'Ourlet a repris son travail. Il plie petit, désormais. Des lapins, surtout. Ils sont tous ratés.',
  'Quelques Froissés traînent encore le soir, par habitude. Ils ne demandent plus rien. Ils se promènent.',
  'Au mur de l’Atelier, un cadre est resté vide. Dessous, on a ajouté deux mots au crayon : « En voyage. »',
  'Le monde est une feuille de papier. Il reste beaucoup de place.',
  'Et tes mains, maintenant, savent quoi en faire.',
];

/* passants : une phrase en l'air, jamais utile, toujours polie */
const passants = [
  'Belle journée pour rester à plat.',
  'Je cherche mon chat. Il est très mince, de profil on le perd.',
  'On m’a dit de tourner à gauche au troisième pli. Il n’y en a que deux.',
  'Ma maison a encore pris un faux pli cette nuit.',
  'Vous avez une tête à avoir une Aiguille, vous.',
  'Si le vent se lève, tenez votre chapeau. Et tenez-vous, aussi.',
  'La soupe est à midi. Ou hier, selon le pli.',
  'Avant, la mer était à trois rues d’ici. Quelqu’un l’a dépliée.',
  'Mon grand-père était en carton. Un homme solide.',
  'Ne marchez pas sur les bords, c’est là que ça coupe.',
  'J’ai vu une grue sur le toit. Elle m’a vu aussi.',
  'Le soir, je ferme les volets. Les Froissés, ça gratte.',
  'On s’est déjà croisés ? Ou alors c’était de l’autre côté de la page.',
  'Je reviens du marché. J’y retourne. C’est tout près, maintenant.',
];

// la suite (mise à jour « Les Bâtisseurs ») vient s'ajouter au récit
for (const k of ['npcs', 'quests', 'deaths', 'places', 'biomes']) Object.assign({ npcs, quests, deaths, places, biomes }[k], suite[k]);
pages.push(...suite.pages); tips.push(...suite.tips); passants.push(...suite.passants);
const epilogue2 = suite.epilogue2;
// puis « Entracte » : le Théâtre d'Ombres, la pêche, les sceaux, la photo
for (const k of ['npcs', 'quests', 'deaths', 'places', 'biomes']) Object.assign({ npcs, quests, deaths, places, biomes }[k], entracte[k]);
pages.push(...entracte.pages); tips.push(...entracte.tips); passants.push(...entracte.passants);
// et « Sous la Feuille » : Gaspard, les régions du dessous, le Cœur de Cire
for (const k of ['npcs', 'quests', 'deaths', 'places']) Object.assign({ npcs, quests, deaths, places }[k], dessous[k]);
pages.push(...dessous.pages); tips.push(...dessous.tips); passants.push(...dessous.passants);
for (const k in entracte.trades) npcs[k].trades = (npcs[k].trades || []).concat(entracte.trades[k]);

export const STORY = { npcs, quests, pages, tips, deaths, places, biomes, prologue, epilogue, epilogue2, passants };
export default STORY;
