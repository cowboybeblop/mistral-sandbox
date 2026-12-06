# Étape 4 : le Cogneur, coups de poing de base

Livrable : `dist/etape4_cogneur.rbxlx`. Ouvre-le dans Studio, puis lance **Play**.
- Sources : `etape4/src/*.luau`.
- Aperçus : `etape4/apercus/`. Ce sont des rendus approximatifs, faits hors de Roblox par mon moteur de test, avec
  une caméra de profil. Il n'y a ni bloom ni ombres.

## 1. Ce que j'ai retenu des 35 captures de Sett
- **Alternance gauche-droite** des attaques de base, avec un vrai transfert de poids : le bassin tourne, le talon
  arrière se lève et l'épaule avance avec le poing.
- **Knuckle Down** (Q) : fente très basse, presque à genoux. Le poing part en crochet et laisse un **croissant d'or
  fin**, avec une **étoile d'impact** courte sur la cible.
- **Dans la jungle** : trois **lignes de vitesse** parallèles dans l'axe du coup, et un éclat doré bref au contact.
- **Facebreaker** (E) : les bras s'ouvrent en grand, attirent ce qui est à gauche et à droite, puis tout se rejoint
  au centre.
- **Haymaker** (W) : un coup armé loin derrière, qui part en cône vers l'avant.
- **Silhouette** :
  - crinière magenta avec une longue queue ;
  - buste nu ;
  - manteau bordeaux ouvert, liseré or ;
  - pantalon crème bouffant ;
  - **poings d'or**, seul élément brillant du personnage.

J'ai repris ces principes, pas le personnage. Le Cogneur n'a ni oreilles de vastaya ni l'ultime.
Le kit est limité à ce qu'on a au **niveau 1 d'un MMO** : 4 coups de base, 1 coup chargé, 1 coup de zone et une
esquive.

## 2. Contenu
| Touche | Coup | Durée | Ce qui le rend lisible |
|---|---|---|---|
| Clic 1 | Jab gauche | 0,40 s | court et sec ; l'épaule avant avance, le menton reste caché ; la tête du mannequin part en arrière |
| Clic 2 | Direct droit | 0,50 s | la hanche tourne et le talon se lève ; poing en ligne droite ; 4 lignes de vitesse |
| Clic 3 | Crochet plongeant | 0,62 s | fente basse (inspiré de Knuckle Down) ; arc horizontal ; le mannequin se tord dans le sens du poing |
| Clic 4 | Uppercut | 0,85 s | plongée puis extension complète ; petit décollage ; envol du mannequin ; anneau de poussière au sol |
| Q après l'uppercut | Relance | 0,42 s | les jointures se frappent devant la poitrine, étincelle d'or ; la case Q ne s'allume que pendant la fenêtre |
| Clic 5 et 6 | Grand crochet, revers | 0,62 s, 0,55 s | les coups les plus amples : balancés de loin derrière, arcs de 3 studs, rubans larges |
| Clic 7 et 8 | Direct court, rafale | 0,42 s, 0,40 s | de plus en plus compacts : plus de balancier ; la rafale touche deux fois en 0,1 s |
| Clic 9 | Crochet plaqueur | 0,95 s | longue armée au-dessus de la tête, descente en diagonale ; le mannequin est écrasé sur le dos (fissures, poussière en anneau, éclats), reste à terre 1,5 s, se relève |
| E maintenu | Coup chargé | 0,3 s + charge + 0,8 s | armé loin derrière ; barre d'incantation ; jointures qui chauffent ; cône de lignes ; fissures à pleine charge |
| F | Fracas | 0,85 s | bras grands ouverts ; attire gauche et droite ; poings qui se rejoignent ; étoile au centre |
| Espace | Esquive | 0,42 s | pas glissé bas de 9 studs ; deux silhouettes rémanentes ; poussière |

### Suite du combo (ajoutée après ton retour : « le combo de base est un peu court »)
- **Q relance le combo** après l'uppercut, comme le reset d'auto de Knuckle Down. Le clic suivant part sur la suite
  au lieu de revenir au jab.
- **La suite est un rythme qui se resserre**. Entre les touches, il s'écoule 0,40 s, puis 0,28 s, puis 0,15 s
  (la rafale), puis 0,45 s : on relâche sur le finisseur.
  - Les arcs rétrécissent : grand crochet, revers, puis plus aucun balancier.
  - La largeur des rubans suit : 1,1, puis 1,0, puis 0,7, puis 0,6, et 1,3 pour le plaqueur.
- **Le crochet plaqueur** remplace l'envol par un **état « à terre »** du mannequin :
  - chute sur le dos en 0,1 s, avec un petit rebond ;
  - 1,5 s au sol, genoux relevés pour ne pas s'étaler sous les pieds du Cogneur ;
  - relevé en 0,5 s.

  C'est la touche « R » : l'impact au sol reste sobre, sans gerbe de lumière.
- Simulateur : la suite complète touche, soit 4 coups, la relance, puis 5 coups avec 2 touches pour la rafale.

### Enchaînements (ajoutés à ta demande : « 4 clics puis E puis clic », « idem avec le sort pour rapprocher »)
Juste après l'uppercut s'ouvre une **fenêtre d'enchaînement** d'environ 1 s, avec un rappel à l'écran.
Trois touches y donnent trois suites différentes :

| Entrée | Ouverture | Suite (clics) | Fin |
|---|---|---|---|
| 4 clics · **Q** · clic ×5 | relance (jointures frappées) | grand crochet, revers, direct court, rafale | crochet plaqueur : à terre |
| 4 clics · **E** · clic ×3 | chargé express, sans maintenir (~60 %, presque pas de recul) | coude (le coude frappe), genou (les mains tirent la cible vers le bas) | **bélier** : double direct, la cible glisse loin |
| 4 clics · **F** · clic ×3 | fracas (le « sort qui rapproche » : la cible est collée) | crochet au foie, uppercut court (petit décollage) | **coup de tête** : la tête de la cible part en arrière |

| 4 clics · **Espace** · clic ×3 | **low kick** : la jambe tendue balaie bas, la cible pose un genou à terre | marteau (poing vers le bas sur la cible à genou), crochet remontant (elle se relève sous le coup) | **coup de pied retourné** : un tour complet, talon dans le buste, la cible part loin |

- Pour la fauche, j'ai trouvé l'angle du low kick **par calcul** plutôt qu'à l'œil :
  - Le premier jet frappait à 2,3 studs sur la droite.
  - Une recherche sur (rotation du bassin, flexion et ouverture de la hanche) a placé le pied devant, à hauteur de
    cuisse (0,1 ; 1,4 ; -3,1).
  - La trajectoire est maintenant un vrai arc bas : derrière, puis à droite, puis devant, puis à gauche.
- Le retourné fait un tour complet dans le clip (Root ry de -18 à -378). La dernière clé garde ce tour : c'est la
  règle déjà notée à l'étape 3.
- Si la cible retombe encore de l'uppercut, le low kick la ramène au sol, à genou. Sans ça, on fauchait un mannequin
  en plein vol.
- Chaque suite a sa propre fin et sa propre réaction de cible : **au sol** (Q), **repoussée** (E), **sonnée sur
  place** (F). Les enchaînements se distinguent donc même sans regarder l'animation.
- Hors de la fenêtre, E et F gardent leur comportement normal : coup chargé à maintenir, fracas seul.
- Le genou, le coude et le coup de tête n'ont **pas de traînée de jointures**. Ce ne sont pas les poings qui
  frappent : la touche est un cône étroit devant, avec le contact au genou, au coude ou au front.
- Mes tests ont trouvé deux défauts, corrigés :
  - le chargé express repoussait la cible hors de portée du coude ; son recul est maintenant réduit quand il ouvre
    l'enchaînement ;
  - le coude ramenait le poing contre la poitrine, donc la traînée des jointures ne touchait jamais.
- Simulateur : les trois suites touchent en entier, soit 4 + 1 + 3 et 4 + 1 + 5 coups.

### Rythme : les combos écrits comme des phrases (après ton retour « trop monotone »)
Le défaut venait de mes réglages. Tous les coups avaient le même découpage : un élan de 0,07 à 0,15 s et 0,3 à 0,45 s
entre deux touches. L'arrêt sur image d'un finisseur ne valait que 2 à 3 fois celui d'un jab, et la fenêtre
d'enchaînement s'ouvrait juste après chaque touche. Le résultat était un métronome.

**Méthode** : chaque combo est une phrase, avec des temps courts, une respiration puis **un** temps fort. Je ne
retouche pas les poses : j'insère des temps morts dans les clips (`pause(clip, t, durée)`) ou je les resserre
(`tempo(clip, k)`). Ce sont deux fonctions de 20 lignes à la fin d'`AnimData.luau`.

| Phrase | Écarts entre touches (simulateur) | Ce qui a changé |
|---|---|---|
| Base « ta-ta… TAAA » | 0,33 · 0,40 · 0,53 s (avant : 0,32 · 0,35 · 0,42) | jab et direct serrés ; ½ temps d'armé visible avant le crochet ; l'uppercut tient l'accroupi 0,12 s, puis le bras en l'air 0,15 s |
| Relance « TAM · TAM · ta-tatata… BOUM » | 0,40 · 0,27 · 0,13 · 0,10 · **0,57** | les deux grands coups posés, puis accélération (direct ×1,15, rafale ×1,35) ; le plaqueur tient le poing au-dessus de la tête 0,14 s et reste sur l'impact 0,15 s |
| Éclat « BAM · ta-ta… VLAN » | 0,45 · 0,30 · **0,51** | coude et genou plus secs ; bélier armé à vue (0,12 s) |
| Étau « ta-ta… TOC » | 0,35 · 0,26 · **0,65** | foie et uppercut court collés ; le buste se cambre et tient avant le coup de tête |
| Fauche « TCHAC · tam-tam… VLOUF » | 0,43 · 0,32 · **0,56** | le retourné s'arme genou replié (tenue 0,1 s) |

**Le temps fort** (tous les finisseurs, et le coup chargé à pleine charge) :
- **arrêt sur image en paliers** :

  | Coup | Arrêt au contact |
  |---|---|
  | jab | 0,03 s |
  | direct | 0,05 s |
  | crochet | 0,07 s |
  | finisseurs | 0,20 à 0,24 s, soit 7 à 8 fois un jab (avant : 2 à 3 fois) |

- **zoom caméra** au contact ;
- **0,25 s de ralenti** juste après l'arrêt : le jeu tourne à 30 %, puis revient progressivement. La cible part au
  ralenti, tandis que la caméra et l'interface restent en temps réel ;
- **fin de geste tenue** de 0,15 s. L'enchaînement suivant ne s'ouvre qu'après : on ne peut plus écraser le
  finisseur en cliquant ;
- **des effets qui restent** : poussière qui retombe en 1,2 s, onde au sol, étoile plus longue. Les coups courants
  gardent leurs effets brefs, ce qui fait le contraste.

À juger dans Studio : le ralenti (30 % pendant 0,25 s) peut paraître trop marqué si on enchaîne beaucoup de
finisseurs. Les réglages sont `SLOW_T` et `SLOW_K` en tête de `Cogneur.luau`.

## 3. Choix de méthode (nouveautés par rapport à l'étape 3)
1. **Les poings sont posés par IK, pas par angles.**
   - Une pose dit où va le poing, dans le repère de la racine (`RF = {x, y, z, coude}`). L'IK à deux segments place
     le bras.
   - Ce repère ne tourne pas avec le buste : un direct reste droit même quand les hanches pivotent de 50°.
   - Si l'épaule est trop loin, le bras se tend et s'arrête. Il ne s'allonge jamais.
   - C'est la suite logique de « bras par directions » de l'étape 3. Pour des coups de poing, c'est encore plus
     direct.
2. **Les hanches contre-tournent la racine** (`hips(rootY, …)`), ce qui supprime le patinage des pieds quand le
   bassin pivote. C'est une réponse au manque de fluidité relevé à l'étape 3.
3. **La traînée suit les jointures** : c'est la même méthode que le pinceau qui suivait la lame. Le clip est
   échantillonné à 60 Hz avec la même FK et la même IK que le corps. La détection de touche utilise les mêmes
   segments. Les rubans sont fins, de 0,75 à 1,5 stud.
4. **Le poids vient du temps, pas des effets** :
   - **Arrêt sur image** au contact (0,045 s pour le jab, 0,1 s pour l'uppercut, jusqu'à 0,15 s pour le chargé) ;
   - **réaction propre à chaque coup** : tête, torsion, plié en deux, envol ;
   - **ressort amorti** : le mannequin dépasse puis revient ;
   - **glissade** avec poussière, petite secousse de caméra, chiffre de dégâts qui jaillit.
5. **Effets sobres mais pas en aplats**. Tout est fin et dure moins de 0,2 s :
   - étoile de rayons inégaux ;
   - onde en anneau brisé, d'épaisseur irrégulière ;
   - lignes de vitesse ;
   - étincelles ;
   - poussière texturée ;
   - fissures en zigzag (seulement à pleine charge).

   Il y a une seule couleur d'accent : l'or des poings.
6. **Confort de MMO** :
   - ciblage doux (on se tourne vers la cible proche, sans verrou) ;
   - rapprochement automatique de 4 studs au plus, avec une portée propre à chaque coup (le poing touche la surface,
     il ne traverse pas) ;
   - tampon d'entrée et fenêtre d'enchaînement ;
   - recharges visibles sur la barre ;
   - collision avec les mannequins ;
   - barres de vie qui se régénèrent.

## 4. Constats pour la mise à jour du skill
1. **IK vers un point** pour les membres qui frappent : la pose se lit comme « où est le poing ». Il faut l'écrire
   dans le repère de la racine, pas du torse, sinon la rotation du buste déporte le coup.
2. **Contre-rotation des hanches** dans tout clip qui pivote : `Hip.ry = -Root.ry`.
3. **Crochet** : au contact, le buste doit être presque de face. Si on le tourne trop tôt, l'épaule recule et le
   poing n'arrive plus à la cible. C'est l'erreur que la planche de poses m'a montrée au premier essai.
4. **Portée par coup** (`reach`) : une seule distance de contact fait traverser la cible aux coups longs et rater
   les coups courts.
5. **Le profil, pas le dos** : pour juger un coup hors Studio, la caméra de contrôle doit être perpendiculaire à
   l'axe du coup. De dos, le personnage cache l'impact.
6. **Simulateur** : un journal de chaque touche (coup, cible, distance) a vérifié que les 20 coups du scénario
   touchent.
   - L'envol de l'uppercut était trop long (30) : le jab suivant frappait dans le vide. Je l'ai ramené à 22.
   - Le Fracas visait la cible la plus proche et ne prenait qu'un côté. Il garde maintenant l'orientation du joueur.

## 5. Ce qui n'a PAS pu être vérifié
- Rien n'a tourné dans Studio. Le ressenti réel du poids reste à juger (arrêt sur image, secousse, rythme du combo),
  ainsi que les images par seconde.
- Il n'y a **pas de son**. C'est la moitié de l'impact d'un coup de poing : c'est le premier ajout à faire avec de
  vrais assets.
- Les symboles de la barre de raccourcis (✊ ◉ ✕ ») dépendent de la police Roblox.

## 6. À vérifier au premier lancement
- [ ] Play sans erreur rouge dans Output.
- [ ] Clic ×4 rapide : l'enchaînement est fluide, sans à-coup entre deux coups.
- [ ] Le poing touche la surface du mannequin, sans le traverser ni s'arrêter devant.
- [ ] L'arrêt sur image est perceptible sans être collant.
- [ ] La queue de crinière et les pans du manteau suivent sans rester raides.
- [ ] Le Fracas entre les deux mannequins : les deux sont attirés puis frappés.
- [ ] Clic ×4, puis Q quand la case s'allume, puis clic ×5 : on sent l'accélération, puis le plaqueur ; le mannequin
      reste à terre et se relève proprement.
- [ ] 4 clics puis E (simple pression) puis 3 clics, et 4 clics puis F puis 3 clics : les deux suites partent et
      finissent bien (le bélier repousse, le coup de tête sonne).
- [ ] 4 clics puis Espace puis 3 clics : le low kick met bien la cible à genou, puis le retourné la repousse.
- [ ] Le rythme : les coups de base restent vifs, chaque finisseur « pèse » (tenue, arrêt, ralenti), et l'ensemble
      n'est plus monotone sans devenir lent.
- [ ] En AZERTY : Q-gauche ne déclenche pas la relance par erreur pendant les déplacements. Sinon, utiliser R.
