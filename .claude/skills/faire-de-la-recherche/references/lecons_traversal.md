# Leçons du programme « recherche arène » (bot Traversal, 26 décembre 2026)

Traversal est un jeu de course à deux sur un relief de 10 × 10. Le bot est un moteur alpha-bêta en Rust, avec un petit réseau de neurones, limité à 2 milliards d'opérations (« 2G de fuel ») par coup. But fixé par l'utilisateur : le classement réel. Moyens : une machine de 4 cœurs, une équipe de quatre (scientifique, assistant critique, deux techniciens).

Le détail complet est dans le dépôt `traversal-bot-and-all`, branche `claude/recherche-arene`, dossier `arena-rs/labo` : `JOURNAL.md`, `PROGRAMME.md`, `REPRISE.md`, `critiques/`.

## Sommaire

1. Ce qui a rapporté
2. Les cas à retenir
3. Mes erreurs
4. Propre aux moteurs de jeu

## 1. Ce qui a rapporté

| Version | Contenu principal | Gain à pleine puissance |
|---|---|---|
| r1 contre x5o | moteur environ deux fois plus rapide, mêmes coups ou presque | +191 [+134 ; +259], 96 parties |
| r2 contre r1 | menaces de sortie mieux traitées, un bogue corrigé | +137 [+76 ; +207], 96 parties |
| r3 contre r2 | nouveau réseau, élagage plus fort | +85 [+41 ; +131], 192 parties |

| Famille d'idées | Rendement |
|---|---|
| Optimisations exactes | excellent, sans risque : une dizaine de gains de 1 à 14 % qui se multiplient |
| Défauts propres au jeu, trouvés en mesurant | très bon : +93, +48, +45, +42 au crible |
| Données du réseau (50 000 parties sur de vrais plateaux, en partant du réseau précédent) | très bon : +74 [+41 ; +108] |
| Bogues trouvés en relisant | bon : +26 [+8 ; +45] pour celui de la racine |
| Techniques reconnues ailleurs, copiées telles quelles | faible : la plupart rejetées au banc |
| Réglage de paramètres par lot | presque rien : 2 048 parties, aucun des 7 effets séparé de zéro |

## 2. Les cas à retenir

**Une technique reconnue peut être inversée chez nous.** Aux échecs, on réduit davantage les coups tardifs quand les réponses coupent souvent. Le banc annonçait 8 % de calcul en moins. La mesure directe, sur 2 millions de coups, a montré le contraire : ces coups montaient dans environ 2 % des cas, contre 0,06 % pour les autres. L'économie venait des coups les plus prometteurs. → *Mesurer le mécanisme avant de croire l'économie.*

**Un signal juste n'est pas un gain.** La part de coupures fausses dépendait de l'avance et presque pas de la profondeur, sur des dizaines de milliers de cas. Le plafond qui en découlait semblait évident. Résultat : aucune économie, car une autre règle coupait déjà ces positions. → *Demander ce que l'idée change, pas seulement si elle est vraie.*

**Regarder où part le coût donne les bonnes idées.** 23 à 31 % du calcul partait dans des relances à la racine. Le remède évident (fenêtre plus large) n'a rien donné ; un autre (relance moins profonde) a économisé 9 % au banc. → *La mesure désigne le problème, pas la solution.*

**Un chiffre provisoire s'effondre, puis se redresse, puis retombe.** Le même réglage a affiché +28, +19, +8,7 au fil du plan, puis +38, +33, +19 et enfin +21 [+2 ; +41] au contrôle. → *N'annoncer que la fin.*

**Deux juges en désaccord annoncent un résultat nul.** Un réseau gagnait 1,4 % sur le résultat réel mais rien sur la note profonde : +6 [-10 ; +22] en 1 500 parties. Le précédent gagnait sur les deux : +74. → *Exiger l'accord de juges différents avant un essai long.* (Deux points seulement : c'est un indice, pas une loi.)

**Une moyenne trompe.** « Le bot n'utilise que 85 % de son budget. » En coupant en groupes : 99 % tant que la partie est ouverte, 6 % quand elle est déjà décidée. Il n'y avait rien à gagner. → *Couper la moyenne avant d'en tirer une histoire.*

**Une évidence sans témoin ne prouve rien.** 43 défaites sur 44 contenaient un coup qui perdait beaucoup. Mais 28 des 44 vainqueurs en avaient fait un aussi. → *Regarder aussi les cas où tout s'est bien passé.*

**Une autre explication séduisante était fausse.** Les plateaux d'entraînement ne ressemblaient pas à ceux de l'arène. Pourtant, l'erreur du réseau était plus faible sur les vrais. → *Mesurer si le défaut compte avant de tout refaire.*

**La qualité des données compte autant que leur nombre.** Mêmes 2,6 millions de positions, notes refaites par le nouveau bot : environ 7 % d'erreur en moins face à une recherche profonde. À confirmer en match.

**Le transfert se vérifie.** Sur 34 coups décisifs de vraies défaites, l'ancien bot refaisait 19 fautes graves, r2 trois, r3 six. Ce lot favorise tout nouveau bot, donc 174 positions témoins ont servi à corriger. Le progrès contre x5o est réel ; entre r2 et r3, rien n'est prouvé sur ce lot, alors que r3 gagne le match direct.

## 3. Mes erreurs

- **Combiner un contrôle avec l'essai qui avait servi à choisir.** Le +8,7 du plan était sous le +9,5 que le hasard donne au meilleur de sept essais nuls. Seul le contrôle comptait. Il passait quand même, de peu.
- **Arrêter un match à 768 parties sans règle**, pour libérer la machine. Résultat perdu : +4 [-18 ; +27].
- **Répéter une idée fausse** (les 85 %) à l'utilisateur, parce qu'elle était écrite dans les journaux.
- **Recopier un chiffre de mémoire** : 192 parties notées au lieu de 320.
- **Oublier les nouveaux plateaux de match** dans la liste des plateaux interdits à l'entraînement. Repéré en relisant, avant le lancement.
- **Des fichiers de réglages écartés en silence** par `.gitignore`, donc jamais envoyés.
- **Une troisième idée web proposée alors qu'elle était au journal**, déjà rejetée. L'assistant n'avait pas relu.
- **Un script lancé pour « lire » son résultat**, qui a réécrit trois fichiers. Sans dégât grâce à une graine fixe.

La règle tenue au bon moment : r3 affichait +85 [+19,0 ; +157] pour un seuil à +20. Le match a continué, et a donné +85 [+41 ; +131]. L'attente a coûté environ 40 minutes et rendu le résultat solide.

## 4. Propre aux moteurs de jeu

- **Banc à profondeur fixe** sur une centaine de positions réelles : preuve d'égalité (coups, nœuds, notes) et coût exact, en dix secondes. Il ne juge pas la force : une option qui change 30 % des coups doit jouer. Il ne convient pas aux idées qui changent la profondeur elle-même.
- **Compter les opérations, pas les secondes** : on peut alors jouer plusieurs matchs en parallèle sans les fausser.
- **Paires** : même plateau, couleurs échangées, analyse par paires (« pentanomial »).
- **Cadence** : réductions et élagages se jugent à pleine puissance. Le crible rapide sert seulement à les éliminer.
- **Fautes d'abord** : une partie perdue par dépassement de temps coûte plus que ce que rapporte un peu de réflexion en plus. Garder une marge et compter les fautes à chaque match.
- **Coupures statiques** : vérifier leur justesse par une recherche de contrôle un cran plus profonde.
- **Réseau de correction** : partir du réseau précédent, surveiller le surapprentissage (dès la 2e époque avec peu de données), refaire les notes avec le bot le plus récent.
