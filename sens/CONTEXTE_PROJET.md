# Contexte du projet « sens » (à donner au début d'une nouvelle discussion)

État au 24 décembre 2026. Réponds en français, simplement, sans trop parler.

## 1. Le principe

Créer une **mini-IA qui apprend par ses sens avant d'apprendre des mots**, comme un bébé
ou un animal qui goûte les fruits et retient ce que ça lui fait.

- Elle vit dans un monde simulé et ne reçoit que des **signaux bruts** : jamais un nom, jamais
  « c'est dur » ou « c'est un poison ».
- Personne ne lui donne la réponse. Elle apprend des **conséquences sur son corps**.
- Les mots viendront plus tard, accrochés à ce qu'elle distingue déjà.

**Ce n'est pas de la recherche sur les LLM.** L'architecture visée ressemble à un **NNUE**
(le petit réseau d'évaluation de Stockfish) :

| NNUE aux échecs | Notre agent |
|---|---|
| beaucoup d'entrées binaires simples | signaux des sens découpés en tranches 0/1 |
| un accumulateur par point de vue | un accumulateur par sens, que l'on additionne |
| deux ou trois petites couches | pareil, rapide sur processeur |
| donne la valeur d'une position | donne la valeur de chaque action |
| la recherche explore les coups | la « réflexion » essaie des actions en imagination |

Différence à garder en tête : aux échecs les règles sont connues ; ici l'agent doit apprendre
le modèle du monde, et un modèle faux donne de mauvais plans.

## 2. D'où l'on vient

1. De petits modèles de texte (« fondateurs ») : ils retiennent les mots vus (80 à 100 %) mais
   échouent sur un mot inconnu (10 à 20 %).
2. Décision : **les sens avant le langage**.
3. Premier monde de cueillette avec des propriétés toutes faites. Un agent de 1 700 paramètres
   y généralise à des espèces nouvelles. Un réseau plus grand n'apportait rien.
4. Critique : « dureté = 0,8 » n'est pas un sens. Passage aux **signaux bruts** : 540 fruits et
   objets fictifs, 13 composés cachés, 4 maturités, poison, soin, poison retardé.

## 3. Résultats acquis (ancien monde, sur le PC)

**Solide**
- Espèces et familles nouvelles : environ +44 points face à un agent qui n'a que les noms.
- Niveau du plafond du monde sans corps (environ 94 %) : c'est le monde qui limite, pas le réseau.
- Malade, il mange le charbon (soin), et l'argile qui lui ressemble. Malade, il ne mange pas
  pour autant plus de poisons.
- La vue en petite image 16×16 marche presque aussi bien que 8 nombres (−1,2 point).
- Quand la mère dit « ça soigne », il choisit un soin inconnu 100 % du temps, contre 24 % sans.
- Il apprend la fiabilité de la mère : 1,00 / 0,80 / 0,50 estimés, et c'est la vérité.
- Perdre un sens coûte jusqu'à 21 points, mais 2,7 au plus si on l'a entraîné avec des sens
  coupés au hasard.

**Négatif ou fragile**
- Un soin qui ne ressemble à rien de connu (le baume) n'est pas reconnu.
- Goûter un peu n'aide que si le goût est le seul indice (+0,12 par rencontre), et l'agent goûte
  alors presque tout le temps.
- Prédire un sens par un autre : pas mieux qu'un simple auto-encodeur. Le pré-entraînement
  n'aide que quand les essais sont rares.
- La réflexion (essai mental de 3 pas) aide avec peu d'expérience, puis l'agent simple rattrape.
- Vérifier la parole par une petite bouchée : +0,088 ± 0,044 sur des mondes neufs, sous le seuil
  de +0,15 : non démontré.
- Mère qui ment une fois sur deux : toujours moins bien que sans parole.

**Retiré :** le « concept soigne » à +1,66 était un effet de bug (−0,03 après correction).

## 4. Règles de travail

- **Critères écrits avant de lancer**, et résultat donné tel quel, même négatif.
- **Vérifier le monde avant de juger l'agent.** Presque tous nos faux résultats venaient du
  monde : odeur qui trahissait tout, goût absent des entrées, poison gratuit en fin d'épisode.
- Confirmer sur des mondes neufs, jamais sur ceux qui ont servi à régler.
- Toujours comparer à un témoin (sans sens, hasard) et à un plafond.
- Séparer ce qui est **mesuré** de ce qui est **inventé par nous**.
- Sur le PC : une seule tâche GPU à la fois, pause propre, ne jamais supprimer un monde. Ne pas
  éteindre l'ordinateur sans une demande explicite.

## 5. Le patch en préparation : monde v4

Priorité choisie : **améliorer le monde, puis le réseau. Les mots sont en pause.**

### 5.1 De vrais fruits
- 57 espèces réelles lues dans la base USDA SR28 : eau, calories, sucre, fibres, vitamine C,
  pigments (`monde/fruits_reels.py`).
- **Ne vient pas de l'USDA :** toxicité, pH, fermeté, couleur de peau, odeur, taille, maturité.
- Fermetés trouvées par recherche web : kiwi 12 à 16 livres-force à la récolte, 2 à 3 mûr ;
  mangue mûre 3 à 8 N ; avocat dur au-dessus de 28 N, mûr 5 à 8 N. Le reste est à estimer,
  et à marquer comme tel.
- L'USDA ne contient pas de fruits vénéneux : 10 ajoutés, entièrement estimés (couleur, goût, danger, odeur).
- 4 objets (pierre, bois, coquille, feuille) et 2 soins (charbon, argile).

### 5.2 Des besoins plus réels
Énergie, eau, vitamine C, fatigue et sommeil, ventre qui se remplit, poison qui passe du ventre
au sang avec retard, santé. L'agent n'est récompensé que par le retour à l'équilibre de son corps.

### 5.3 L'exploration
Carte de 20×20 cases, plantes, objets et mares. Actions : 4 déplacements, goûter, manger, dormir.

| Sens | Portée | Particularité |
|---|---|---|
| Vue | 7 cases | donne la direction, presque nulle la nuit |
| Odeur | moyenne | marche la nuit, mais mélange les sources |
| Toucher | contact | courbe de force : cède ou résiste |
| Goût | en bouche | seulement après avoir goûté ou mangé |

L'état du corps (faim, soif, nausée…) est toujours perçu : c'est la base commune.

### 5.4 Un monde qui change
Jour et nuit, saisons, fruits qui mûrissent puis pourrissent, stocks qui s'épuisent.

### 5.5 Le plan de test
1. **Audit du monde (fait) :** que peut dire chaque sens sur « poison », « nourrit », « trop dur » ?
   Aucun ne doit tout trahir.
2. **Mono-sens (fait) :** corps seul, puis vue, odeur, toucher, goût, un par un.
3. **Combinaisons (fait) :** les 6 paires, les 4 « tout sauf un », puis tous les sens.
4. Témoins : hasard, corps seul. Plafond : un agent écrit à la main qui connaît la vérité.
5. Mesures : durée de vie, bien-être, poisons mangés, sur des cartes neuves et des espèces
   jamais vues.

### 5.6 Résultats de la première série (24 décembre 2026)
16 combinaisons de sens × 4 graines, 300 000 pas chacune. Durée de vie sur 480, espèces connues / jamais vues :

| Agent | Connues | Jamais vues |
|---|---|---|
| expert qui connaît tout | 480 | 480 |
| odeur + toucher (le meilleur) | 473 | 433 |
| odeur + toucher + goût | 470 | 435 |
| tous les sens | 458 | 406 |
| odeur seule | 427 | 365 |
| toucher seul | 314 | 268 |
| vue seule | 284 | 255 |
| goût seul | 252 | 236 |
| corps seul | 237 | 228 |
| hasard | 199 | 193 |

- C1 : odeur, toucher et vue servent seuls (la vue de justesse échoue sur espèces nouvelles) ; le goût, non.
- C2 réussi de justesse : tous les sens battent l'odeur seule de 31 pas (seuil 30).
- C3 : l'odeur (−111) et le toucher (−28) sont irremplaçables ; pas le goût ; **retirer la vue rapporte 11 pas**.
- C4 réussi : 11 % de perte sur les espèces jamais vues.
- Pronostic faux : on attendait la vue en tête.

**Contrôle K1, odeur équitable (4 graines) : l'artefact est confirmé.** J'avais créé presque tous les toxiques sans
odeur. Quand ils sentent comme les fruits, l'avance de l'odeur seule sur le corps seul passe de +190 à +127 pas (connues)
et de +136 à +35 (jamais vues), où 38 % de ses bouchées sont du poison.

| Monde à odeur équitable | Connues | Jamais vues |
|---|---|---|
| tous les sens | 431 | 339 |
| sans la vue | 430 | 320 |
| odeur seule | 364 | 264 |

La vue n'y nuit plus : +1 pas (connues), +19 (jamais vues, 4 graines sur 4).

**Contrôle K2, 1 000 000 de pas (2 graines, monde d'origine) : non confirmé.** La vue seule ne gagne que 18 pas
(seuil 40), et la retirer rapporte encore 14 pas sur espèces connues. S'entraîner plus ne suffit pas.

**Décision :** l'odeur équitable est le monde par défaut. Le tableau de la première série vaut pour l'ancien
réglage (`SENS_ODEUR=origine`), donc le classement mono-sens et les paires sont à refaire.

### 5.7 Ensuite
- Refaire la série complète dans le monde à odeur équitable.
- Réseau : mieux lire la vue. Hypothèse non testée : couleur, taille et distance entrent séparément, alors qu'il
  faudrait les croiser par objet (comme « pièce × case » dans un NNUE).
- Réseau : la mémoire (où était le fruit, qu'est-ce qui m'a rendu malade), puis la réflexion.
- Puis curiosité et peur, et enfin les mots (« dur et amer », négation, mère qui se trompe).

## 6. Où sont les choses

- **Dépôt** `cowboybeblop/mistral-sandbox`, branche `claude/pensive-hypatia-0xuin0`, dossier `sens/` :
  - `monde/fruits_reels.py` : mesures USDA ; `monde/especes.py` : 73 espèces et objets, avec ce qui est estimé.
  - `monde/monde.py` : le monde ; `monde/agent.py` : l'agent NNUE ; `monde/audit.py` : ce que dit chaque sens.
  - `monde/experience.py`, `lancer.sh`, `monde/analyse.py` : la série et son jugement (`logs/v4`).
  - `CRITERES_V4.md` : critères écrits d'avance ; `tests/test_monde.py` : 7 tests du monde.
- **PC** `T:\mistery` : tout l'ancien projet. Bilan complet dans `BILAN_MONDE_BRUT.md`, code dans
  `mistery/monde_brut.py`, `exp_brut.py`, `exp_integre.py`, `exp_reflexion.py`, `exp_valid_sens.py`.
  Une session en ligne n'y a pas accès si le PC n'est pas connecté.
- **Ancienne discussion :** « Système de dialogue et sensations de bébé » (6 au 9 décembre 2026).

## 7. Pour reprendre

> Lis `sens/CONTEXTE_PROJET.md` sur la branche `claude/pensive-hypatia-0xuin0`, puis
> continue le patch à la partie 5.7.
