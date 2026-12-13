# Critique du bot de trading fictif (moteur v3)

Revue faite sur `app/bot_engine.js` (md5 `a41b8f6f…`) et `app/app_bot.js` (md5 `0ca1f948…`) tels qu'ils sont au 13/12/2026, avant l'ajout des tactiques « swing par scénarios ».
Les numéros de ligne renvoient à ces versions. Aucun fichier de code n'a été modifié. Les essais ont été faits hors du dépôt, dans `/tmp/critique_bot/` :

- `scripts/lib.js` : chargement des archives data.binance.vision, générateurs synthétiques, lancement du moteur (`create` → init → recherche de fond → stop) ;
- `scripts/e1_null.js`, `e6_drift.js` : taux de faux « validé » sur marches aléatoires, avec et sans tendance ;
- `scripts/e2_intrabar.js`, `e2b_trail.js` : simulation OHLC du moteur comparée au chemin réel en 1 minute ;
- `scripts/e3_real.js` : moteur complet sur BTCUSDT 1h réel (2023-2024), 5 fins de fenêtre ;
- `scripts/e4_cost.js` : frais aller-retour exprimés en ATR selon le timeframe ;
- `scripts/e5_forming.js` : caractéristiques d'une bougie en cours comparées à celles des bougies clôturées ;
- `patched/bot_engine.js` : copie avec **une seule ligne** corrigée (stop suiveur actif dès l'entrée), qui a servi à mesurer l'effet du bug C1.

Données : BTCUSDT spot 1h (2023-01 → 2024-12), 1m (2024-07 → 2024-12) et 5m (2024-10 → 2024-12), récupérées sur le miroir S3 de data.binance.vision.

---

## 1. Verdict

**En l'état, le bot n'a pas d'avantage démontré, et son principal outil de mesure en fabrique un faux.**

1. **Le simulateur fabrique de l'argent avec des stops suiveurs serrés** (C1). Le stop suiveur n'existe pas pendant la première bougie : le plus bas de cette bougie est comparé au stop initial large, puis le stop est remonté sous le plus haut de cette même bougie. Sur BTCUSDT 1h, des trades **au sens tiré à pile ou face** avec la politique qu'aime la recherche (SL 3,8 ATR, stop suiveur 0,3 ATR) rapportent **+4 à +10 pb par trade après 0,05 % de frais (PF 1,5 à 2,0, t ≈ 20 à 30)** en simulation OHLC. Rejoués sur le vrai chemin en 1 minute, ils perdent **−9 pb par trade (PF ≈ 0,3 à 0,4)**. La recherche de politique (mutations jusqu'à `trail = 0,3`, `be = 0,2`) trouve ce trou toute seule : sur les 5 fenêtres BTC 1h testées à frais nuls, elle retient `trail 0,3` et affiche des résultats hors échantillon impossibles (t = 9 à 15, PF 2,5 à 4,9, avec une justesse du sens de 50 à 54 %).
2. **Une fois C1 corrigé, il ne reste rien à frais réalistes.** Avec la copie corrigée et 0,05 %/côté, les 5 fenêtres BTC 1h donnent hors échantillon +1,2 %, +1,5 %, −2,8 %, −4,7 % et −2,2 %, sans aucune validation. La justesse du sens reste à 47,7 à 55,4 %, avec une corrélation prévision/réalité de −0,03 à +0,08. L'étude du développeur (`docs/BOT_DONNEES_REELLES.md`) dit la même chose : 49 à 52 % de justesse sur BTC et ETH de 5m à 4h.
3. **Le garde-fou « validé » ne contrôle pas les tests multiples.** La politique change à chaque amélioration de la recherche de fond, jusqu'à 40 000 essais. Chaque nouvelle politique est rejugée sur la même période hors échantillon (`bot_engine.js:392`), puis tout est refait toutes les 240 bougies (`:431`). L'utilisateur peut aussi changer de marché, de timeframe, de frais ou d'indicateurs jusqu'à voir « validé ». Sur 20 marches aléatoires, en seulement 15 s de calcul de fond, le drapeau s'est allumé au moins une fois sur 2 séries sur 20, contre 0 sur 20 au premier jugement. En direct, il tourne des heures. Dans `BOT_DONNEES_REELLES.md`, l'unique « oui » sur 10 configurations (BTCUSDT-5m à 0,02 %, 35 trades) est exactement ce que le hasard produit.
4. **Le trading en direct n'est pas la politique validée** (C3, C4). En cours de bougie, le direct remonte le stop et repousse l'objectif selon des prévisions faites sur une bougie incomplète, et rien de cela n'est simulé. Ces prévisions sont faussées : le volume relatif d'une bougie 1h après 15 min est décalé de −2,1 écarts-types par rapport aux bougies clôturées. Les sorties se font aussi au prix exact du stop, sans glissement.
5. **Les coûts rendent les petits timeframes impossibles.** Avec 0,05 %/côté, l'aller-retour coûte 1,64 ATR en 1m, 0,60 ATR en 5m et 0,14 ATR en 1h (ATR médian BTC 2024). Le moteur prévoit au mieux quelques centièmes d'ATR. Le profil 1s/1m du terminal n'a donc aucune chance en ordres au marché.

**Qu'est-ce qui empêche aujourd'hui de le savoir ?** Un simulateur biaisé (C1), un critère de validation qui se laisse « pêcher » (C2), une seule fenêtre hors échantillon courte (≈ 1 080 bougies, soit 11 jours en 15m ou 18 heures en 1m) et un direct qui ne suit pas la politique testée (C3). Tant que ces quatre points ne sont pas réglés, aucun chiffre affiché dans l'onglet ne mesure un avantage réel.

Points positifs, vérifiés :

- je n'ai trouvé **aucune fuite du futur** dans les caractéristiques, la standardisation, les voisins, la pondération ni la justesse (détail en §5) ;
- le recalcul sur une queue de 600 bougies est identique au calcul complet (écart 1,2e-11) ;
- le contrôle « anti-triche » des indicateurs du graphique (`app_bot.js:73-80`) est une bonne idée ;
- comparer le bot à des traders au hasard qui entrent aux mêmes instants est le bon réflexe, mais le test est mal calibré (I1).

---

## 2. Problèmes

### Critique

#### C1. Stop suiveur absent pendant la première bougie : gains fictifs systématiques
- **Où** : `bot_engine.js:175-178` (`openPos` : `sl = sl0`, aucun stop suiveur initial), puis `bot_engine.js:183` (le SL est testé avec le stop de début de bougie), puis `:188-191` (`best` est mis à jour avec le plus haut, puis le stop suiveur est calculé). Le rattrapage de `:192-198` ne couvre que les bougies de sens opposé.
- **Scénario** : achat à 100, SL 3,8 ATR, stop suiveur 0,3 ATR. La bougie suivante descend à −1 ATR, remonte à +1 ATR et clôture à +0,8 ATR. En réalité, le stop suiveur posé à −0,3 ATR est touché sur la baisse : perte. La simulation compare le plus bas au SL de −3,8 ATR, puis place le stop suiveur à +0,7 ATR : position gagnante, qui sort à +0,7 ATR à la bougie suivante.
- **Mesure** (`e2b_trail.js`, BTCUSDT 1h, 2024-07 → 12, sens au hasard, 20 graines, ≈ 24 000 trades par ligne) :

  | Politique | Frais | OHLC (moteur) | OHLC + stop initial corrigé | Chemin 1m |
  |---|---|---|---|---|
  | SL 3,8 · suiveur 0,3 · point mort 0,2 · TP 0,6 | 0,05 % | **+4,3 pb, PF 1,56** | −11,1 pb, PF 0,43 | −9,0 pb, PF 0,29 |
  | SL 3,8 · suiveur 0,3 | 0,05 % | **+10,0 pb, PF 2,00** | −6,0 pb | −8,9 pb, PF 0,42 |
  | SL 0,75 · TP 1,5 (témoin sans stop suiveur) | 0,05 % | −9,1 pb | −9,1 pb | −8,8 pb |

  Sur les vraies données, le moteur choisit justement ces politiques (`e3_real.js` à frais nuls : `trail 0,3` dans les 5 fenêtres, hors échantillon t = 8,8 à 15,1). Les traders au hasard profitent du même artefact. Leur percentile ne le révèle donc pas, mais le critère « résultat > 0 et t ≥ 1,5 » devient trivial.
- **Correction** :
  1. Dans `openPos`, poser `sl = côté le plus serré entre px − side·sl·a et px − side·trail·a` quand `trail > 0`, et calculer `sl0` (et donc le risque R) sur ce stop effectif.
  2. Plus généralement, simuler les sorties sur des sous-bougies 1m (Binance les fournit ; c'est le chemin « 1m » du tableau). À défaut, interdire `trail < 1 ATR` et `be < 0,5 ATR` sur des données OHLC. Même corrigé, l'ordre supposé dans la bougie laisse un écart de ±1 à 3 pb par rapport au chemin 1m.
  3. Ajouter un test de non-régression : **des trades de sens aléatoire, sur données réelles, doivent perdre en moyenne environ les frais** (±2 erreurs-types), pour toute politique de la grille et des mutations.

#### C2. Validation hors échantillon rejugée en boucle : tests multiples non contrôlés
- **Où** : `bot_engine.js:383-400` (recherche de fond jusqu'à 40 000 politiques ; `evalHoldout()` à chaque amélioration, `:392`) ; `:431` (nouvelle recherche toutes les 240 bougies, avec le découpage `splits()` qui glisse) ; `:418-419` (`isValid` : n ≥ 30, total > 0, t ≥ 1,5, percentile ≥ 95 %) ; `app_bot.js:215` (le direct trade dès que `it.validated` est vrai) ; `app_bot.js:486` (changer les frais relance la recherche).
- **Scénario** : chaque nouvelle politique est un nouveau tirage jugé sur les mêmes ≈ 1 080 bougies. Le direct ouvre des trades dès qu'un de ces tirages passe le seuil, puis s'arrête quand le suivant échoue. L'utilisateur essaie aussi BTC puis ETH, 5m puis 15m, avec ou sans indicateurs du graphique (autant de nouveaux tests), et garde celui qui est « validé ».
- **Mesure** : `e1_null.js` (20 marches aléatoires, 15 s de fond) donne 0/20 validé au premier jugement, 2/20 validé au moins une fois et 1/20 à la fin. L'avantage est nul par construction, et le taux dépasse déjà le taux nominal (≤ 5 %) alors qu'en direct le fond tourne des heures. Dans `docs/BOT_DONNEES_REELLES.md`, 1 configuration sur 10 est « validée » (5m, 35 trades, +1,8 %), ce qui correspond au bruit attendu.
- **Correction** :
  - figer la politique au premier jugement et ne jamais la rejuger sur la même période : toute nouvelle politique attend une période **nouvelle** ;
  - compter tous les essais (politiques × marchés × timeframes × réglages), les enregistrer et les corriger (Deflated Sharpe Ratio, White Reality Check ou Hansen SPA, voire un simple Bonferroni sur le nombre de configurations essayées) ;
  - remplacer l'unique découpage par un walk-forward glissant avec re-sélection (§4).

#### C3. Le direct ne trade pas la politique validée
- **Où** : `app_bot.js:221-236` (`onLive` : quand la prévision se retourne en cours de bougie, le SL monte à mi-chemin du prix ; quand le TP est presque atteint, il est repoussé de +0,5 ATR, deux fois au plus), activé par défaut (`DEF.intra = true`, `:11`). Rien de tout cela n'existe dans `simulate` (`bot_engine.js:214-244`).
- **Scénario** : la politique validée sort au TP de 1,5 ATR. En direct, le TP est repoussé deux fois, puis le prix revient et la sortie se fait au stop. Ce cas n'a jamais été mesuré. La justesse et le percentile affichés décrivent une autre stratégie.
- **Correction** : tout ajustement en direct doit exister dans `onPrice`/`onClose` et donc dans la simulation, ou être désactivé. Le direct ne doit faire que ce que le simulateur sait rejouer. Il faut aussi tenir un journal « fantôme » : à chaque clôture, ce que la simulation aurait fait sur la même bougie, comparé à ce que le direct a fait.

#### C4. Prévisions en cours de bougie hors distribution
- **Où** : `bot_engine.js:434-441` (`query` : les caractéristiques de la bougie **incomplète** sont comparées à des voisins calculés sur des bougies **complètes**) ; ces prévisions servent à C3.
- **Mesure** (`e5_forming.js`, BTC 1h, bougie observée après 15 min) : volume relatif décalé de **−2,09 écarts-types**, amplitude de −0,85 écart-type. Le k-NN va donc chercher des « bougies anormalement calmes », ce qui n'a rien à voir avec la situation réelle.
- **Correction** : ne prévoir qu'à la clôture. Pour des décisions en cours de bougie, construire des voisins sur des bougies partielles au même avancement (par exemple, les 15 premières minutes de chaque bougie passée, à partir du 1m), ou normaliser le volume et l'amplitude par la fraction de bougie écoulée.

### Important

#### I1. « Contre le hasard » récompense le simple biais acheteur et compare des gestions différentes
- **Où** : `bot_engine.js:218` (les traders au hasard ont `flip = 0` et `ext = 0` alors que le bot peut les avoir) ; `:235` (sens tiré 50/50) ; `:361` (percentile sur le résultat composé).
- **Scénario** : dans un marché haussier, le k-NN apprend la dérive (les voisins montent en moyenne) et prend 55 à 78 % d'achats (mesuré sur BTC 1h, `e3_real.js`). Il bat des traders 50/50 sans aucun sens du timing : c'est du bêta, pas de l'alpha. À l'inverse, comme la gestion diffère (retournement, prolongation), l'écart ne « mesure uniquement la qualité du sens » que si `flip = ext = 0`, contrairement à ce qu'affiche `app_bot.js:437`.
- **Mesure** (`e6_drift.js`) : marche aléatoire pure avec une tendance constante (aucune information exploitable au-delà de la dérive), moteur corrigé de C1 : **validé 10 fois sur 10, avec 100 % d'achats**. La même série sans tendance donne 0 validation sur 10.
- **Correction** : tirer le sens au hasard **en gardant la proportion d'achats du bot**, ou permuter les signes des trades. Comparer aussi à l'achat-conservation sur la même exposition, et donner aux traders au hasard exactement la même politique, retournement compris (sens retourné à partir d'un signal aléatoire de même fréquence).

#### I2. Période hors échantillon minuscule et un seul découpage
- **Où** : `bot_engine.js:306` et `:330`. Avec les réglages par défaut (`hist 10000`, `walk 3000`), la période hors échantillon fait ≈ 1 080 bougies : 18 h en 1m, 3,75 j en 5m, 11 j en 15m (timeframe par défaut du terminal), 45 j en 1h. En 1m, l'historique entier ne couvre qu'une semaine, et en 1s moins de 3 heures (le 1s n'est pas bloqué, `app_bot.js:94`).
- **Scénario** : 30 trades en 11 jours d'un seul régime, avec t ≥ 1,5 exigé, donc environ p ≈ 0,07 unilatéral avant même la correction des tests multiples.
- **Correction** : historique bien plus long, chargé depuis les archives data.binance.vision et mis en cache (IndexedDB) ; plusieurs périodes de test ; exiger plusieurs centaines de trades et la stabilité d'une période à l'autre ; bloquer 1s, 1m et 5m tant que l'exécution reste au marché (I3).

#### I3. Coûts sous-estimés et incomplets
- **Où** : `app_bot.js:11` (`cost: 0.05` % « frais + glissement » ; c'est déjà le tarif taker des perpétuels USDⓈ-M, donc **zéro glissement et zéro écart acheteur/vendeur**) ; `bot_engine.js:221` ; pas de financement des perpétuels (marché par défaut `fut`, `app_core.js:20`).
- **Mesure** (`e4_cost.js`) : aller-retour à 0,10 % = 1,64 ATR en 1m, 0,60 ATR en 5m, 0,14 ATR en 1h. Les prévisions moyennes du moteur valent quelques centièmes d'ATR.
- **Correction** : frais séparés du glissement, ce dernier modélisé en fonction de l'ATR et du volume (au moins 1 à 2 pb sur BTC, beaucoup plus sur le top 100) ; financement réel des perpétuels (déjà récupéré par `data.js:86`) imputé aux positions qui passent une échéance de 8 h (frais de 1 à 5 jours en 4h/1d avec prolongation) ; test de résistance à frais × 1,5 et × 2.

#### I4. Exécution en direct trop favorable
- **Où** :
  - `app_bot.js:192` et `bot_engine.js:184` : la sortie se fait au prix exact du stop (`min(sl, o)` où `o = lastPx`) même quand le prix a sauté au-delà entre deux relevés de 400 ms ; un ordre stop réel est exécuté au marché, plus bas.
  - `app_bot.js:191` : au premier relevé après l'entrée, `P.seen` n'existe pas, donc le plus haut et le plus bas de **toute** la bougie en cours, y compris avant l'entrée, servent à la gestion. Il faut initialiser `P.seen = {t: cur, h: px, l: px}` dans `openTrade`.
  - `app_bot.js:216` : l'entrée se fait au prix du moment où le Worker répond, mais la simulation entre à la clôture (`bot_engine.js:235-236`).
  - Le direct ne tourne que si l'onglet est ouvert et au premier plan : Chrome bride `setInterval` dans un onglet caché (≥ 1 s, puis 1 fois par minute après 5 min). Les stops ne sont alors plus surveillés. `stop()` laisse aussi la position ouverte sans gestion (`app_bot.js:116`).
- **Correction** : appliquer à chaque sortie sur stop un glissement égal au pire prix observé entre deux relevés ; pour le passage au réel, utiliser des ordres stop côté serveur (`STOP_MARKET reduceOnly`) posés dès l'entrée ; surveiller les relevés manqués et fermer la position (ou la couvrir par un stop serveur) si le flux s'interrompt.

#### I5. L'objectif d'optimisation récompense l'artefact et la fréquence
- **Où** : `bot_engine.js:245` (`t × min(1, n/40)`, t calculé sur les rendements non dimensionnés) ; `:250-251` (grille de 4 800 politiques) ; `:254-262` (les mutations descendent à `trail 0,3`, `be 0,2`, `thr 0`).
- **Scénario** : beaucoup de petits trades « protégés » à la première bougie donnent un t énorme sur la calibration (10 à 19 mesuré), et la recherche converge vers le bug C1 plutôt que vers un signal.
- **Correction** : réduire l'espace (3 ou 4 paramètres, grille grossière) ; viser l'espérance nette en R avec une pénalité de complexité ; validation imbriquée.

#### I6. Choix de l'horizon par maximum de 5 estimations bruitées
- **Où** : `bot_engine.js:167-173` (`decide` garde l'horizon où `|mu| − coût` divisé par √h est le plus grand). Le maximum de 5 bruits est biaisé vers le haut (malédiction du gagnant). Le seuil `thr` compare donc un avantage gonflé ; `p` et `sd` ne servent pas à la décision.
- **Correction** : fixer l'horizon par timeframe, ou réduire `mu` par sa précision (`mu / (sd / √k_eff)`), et ne décider que si l'intervalle de confiance exclut le coût.

#### I7. Le test « marche aléatoire » du dépôt n'est pas un vrai témoin nul
- **Où** : `tests/moteur_bot.js:4-15` : chaque bougie a une dérive `r/10` répétée sur ses 10 sous-pas. Il y a donc de l'élan **à l'intérieur** de la bougie, et un stop suiveur ou un point mort peut l'exploiter.
- **Mesure** (`e2_intrabar.js`) : sur ce générateur « sans avantage », des trades au hasard avec stop suiveur 1 ATR gagnent **+0,27 R par trade sur le chemin exact**. C'est pourquoi le test affiche +18 % hors échantillon et PF 1,21 sur la « marche aléatoire ».
- **Correction** : générer les sous-pas sans dérive aléatoire propre à la bougie (bruit indépendant, plus une dérive constante éventuelle), et ajouter le test de non-régression de C1.

### Mineur

- **M1.** `bot_engine.js:132` : poids des experts = ratio d'information d'une moyenne mobile exponentielle (α ≥ 1/300) calculée sur des prévisions qui se chevauchent (h = 2 à 5). C'est très bruité, et le poids vaut 1 tant que n < 40. Proposition : ratio réduit vers 0 (shrinkage), ou pondération exponentielle de type Hedge avec un taux d'apprentissage fixé.
- **M2.** `bot_engine.js:275` : l'intervalle de confiance de la justesse ignore le chevauchement (h > 1) et l'autocorrélation. Proposition : erreurs Newey-West, ou ne compter qu'une prévision toutes les h bougies. L'interface le signale (`app_bot.js:424`) mais garde ce calcul.
- **M3.** `bot_engine.js:308-309` : la standardisation est figée au démarrage ; en direct sur plusieurs jours, les z-scores dérivent avec le régime de volatilité. À recalculer à chaque nouvelle recherche, sur le passé seulement.
- **M4.** `bot_engine.js:437` : `hi = n − 1 − HM` alors que `n − HM` est admissible (un voisin perdu, sans conséquence).
- **M5.** `bot_engine.js:41-49` : sous-ensemble « Synthèse » à 22 dimensions en k-NN euclidien sans pondération des caractéristiques. Avec cette malédiction de la dimension, les voisins sont presque équidistants.
- **M6.** `app_bot.js:324-326` : les statistiques du direct mélangent les trades forcés à la main et ceux du bot, ainsi que les changements de réglages en cours de route. Le capital fictif continue d'un marché à l'autre (`:98`) et le journal est tronqué à 400 trades (`:264`).
- **M7.** `bot_engine.js:420-431` : les tableaux d'état (`st.o…`, `pred`, `mats`) grossissent sans limite en direct, ce qui pèse en 1s sur une longue durée.
- **M8.** `bot_engine.js:221` : la taille de position est calculée sur le stop initial `sl0`. Après C1, le risque réel par trade dépend du stop effectif. Le levier max de 10 n'intègre ni la marge de maintenance ni la liquidation.

---

## 3. Améliorations de l'avantage (classées par gain attendu / effort)

| # | Idée | Gain attendu | Effort |
|---|---|---|---|
| 1 | **Corriger C1 et simuler les sorties sur 1m** : sans cela, toute optimisation optimise un bug | indispensable | faible |
| 2 | **Changer de timeframe et d'exécution** : 1h à 4h (frais 0,06 à 0,14 ATR) ; en 5m-15m, seulement avec des ordres limites post-only (frais maker de 0,02 %/côté ou moins), avec un modèle de remplissage (file d'attente, sélection adverse) ; bloquer 1s et 1m pour la prise de position directionnelle | très élevé (passe de « impossible » à « plausible ») | faible à moyen |
| 3 | **Étiquettes alignées sur la politique** : prévoir le résultat net en R du trade réellement joué (étiquettes « triple barrière » TP/SL/durée, frais compris) plutôt que le mouvement moyen à h ; méta-étiquetage (le k-NN donne le sens, un second modèle dit s'il faut le prendre) | élevé | moyen |
| 4 | **Caractéristiques de dérivés et de flux** déjà présentes dans le terminal (`data.js`) : financement et sa variation, open interest (Δ OI sur 1h/4h), écart spot/perp (premium), liquidations, déséquilibre du carnet (flux `depth@100ms`), contexte multi-timeframe (tendance 4h pour une entrée 15m), BTC comme facteur pour les altcoins | élevé | moyen |
| 5 | **Tactiques par timeframe** : 1h-4h, momentum de série temporelle et cassures de volatilité filtrées par régime (ATR relatif, tendance 1d) ; 15m, retour à la moyenne autour du VWAP de séance et des heures de financement / ouverture US, en ordres limites ; 1d, momentum transversal sur le top 20 et portage (financement) ; 1s-1m, pas de directionnel (seulement de la tenue de marché, hors de portée d'un onglet de navigateur) | élevé | moyen à élevé |
| 6 | **Modèle témoin simple** : régression logistique régularisée ou gradient boosting peu profond sur les mêmes caractéristiques, validation croisée purgée avec embargo (López de Prado) ; garder le k-NN seulement s'il bat ce témoin hors échantillon | moyen (surtout : savoir si le k-NN apporte quelque chose) | moyen |
| 7 | **Apprentissage de la métrique du k-NN** (poids par caractéristique appris en walk-forward) et réduction à 4 à 6 caractéristiques par expert | moyen | moyen |
| 8 | **Dimensionnement selon la confiance** : probabilité calibrée (isotonique sur les prévisions passées), fraction de Kelly divisée par 4 et plafonnée ; aucun trade si l'intervalle de confiance couvre les frais | moyen | faible |
| 9 | **Multi-actifs et risque de portefeuille** : 5 à 10 contrats liquides, budget de risque commun, corrélations ; plus d'opportunités, donc des statistiques plus solides | moyen | élevé |
| 10 | **Filtres de régime** : ne pas trader en volatilité extrême ni autour des annonces macro (`events_data.js` existe déjà), ni pendant les week-ends peu liquides | faible à moyen | faible |

Pour la tactique « swing par scénarios » en cours d'ajout : elle hérite de C1 (stops suiveurs / point mort sur OHLC), de C2 (chaque tactique multiplie les essais) et de I1. Il faut la brancher sur le même simulateur corrigé et la compter dans le nombre total de tests.

---

## 4. Plan de validation avant tout argent réel

1. **Corriger le simulateur (C1, I3, I4) et le prouver par des tests** :
   - des trades au hasard sur données réelles perdent environ les frais, pour toutes les politiques autorisées ;
   - une marche aléatoire pure (sans élan dans la bougie) ne donne jamais plus de 5 % de « validé » sur 100 graines, **recherche de fond comprise** ;
   - la simulation OHLC et la simulation 1m d'une même politique diffèrent de moins de 1 pb par trade.
2. **Geler le code et pré-enregistrer** : marchés, timeframes, grille, critère de succès et nombre total d'essais, notés dans un fichier daté **avant** de regarder les résultats.
3. **Données** : au moins 3 ans pour 5 à 10 symboles (archives data.binance.vision, financement inclus) et le 1m pour les sorties. Les dernières 6 à 12 semaines sont mises de côté et ne seront ouvertes qu'une seule fois.
4. **Walk-forward glissant avec re-sélection** (par exemple, choix sur 6 mois et test sur le mois suivant, en avançant d'un mois), sur tous les symboles. Critères :
   - Sharpe net après frais × 1,5 et glissement de 2 pb, avec Deflated Sharpe significatif compte tenu du nombre d'essais ;
   - positif sur au moins 60 % des mois et sur la majorité des symboles ;
   - bat l'achat-conservation de même exposition et le témoin au hasard **à proportion d'achats égale** ;
   - au moins 300 trades.
5. **Une seule ouverture de la période mise de côté**, avec la politique gelée. Si c'est un échec, on n'ajuste pas : on repart de l'étape 2 avec une nouvelle période future.
6. **Paper trading fantôme pendant au moins 8 semaines ou 150 trades** :
   - à chaque clôture, journal de la décision, des caractéristiques, du prix théorique et du prix observé ;
   - comparaison quotidienne entre le direct et la simulation des mêmes bougies (écart d'exécution, divergence des décisions) ;
   - arrêt si l'écart d'exécution dépasse 30 % de l'avantage attendu.
7. **Testnet Binance Futures** avec la vraie API : ordres limites et stops côté serveur (`reduceOnly`), réconciliation des positions et des soldes, reprise après coupure, gestion des erreurs et des limites de débit.
8. **Petit capital réel** (somme qu'on accepte de perdre) avec garde-fous indépendants du navigateur :
   - perte maximale par jour et par semaine, exposition maximale, nombre maximal d'ordres par heure ;
   - kill-switch manuel et automatique (flux coupé, écart d'exécution anormal, baisse au-delà de X) ;
   - alertes (Telegram ou courriel) et journal horodaté exportable ;
   - le bot tourne dans un processus serveur (Node), pas dans un onglet Chrome.

---

## 5. Points vérifiés sans problème (pas de fuite du futur trouvée)

- **Caractéristiques** (`bot_engine.js:54-78`) : uniquement des calculs causaux (EMA, Wilder, fenêtres glissantes). L'heure utilise l'heure de clôture `t + tf`. Le flux acheteur utilise i, i−1, i−2.
- **Standardisation** (`:307-309`) : calculée sur `[WARM, ws)` seulement, donc sur la période qui précède le walk-forward.
- **Voisins** (`:110-111`, `:157`) : à la clôture de i, les voisins j vérifient j + 5 ≤ i, donc leur issue est connue.
- **Pondération** (`:146-154`) : une prévision faite en k = i − h est notée avec c[i], connu à la clôture de i.
- **Simulation** : entrée à la clôture de la bougie du signal, à partir de prévisions refaites en walk-forward. Le SL est testé avant le TP quand les deux sont touchés.
- **Direct** : `tailRaw` (queue de 600 bougies) donne le même résultat que le calcul complet (écart mesuré 1,2e-11). Les indicateurs du graphique passent un contrôle de recalcul (`app_bot.js:73-80`).

---

## 6. Résultats bruts des essais

**E3, moteur tel quel, BTCUSDT 1h** (10 000 bougies, walk 3 000, 10 s de recherche de fond, état final) :

| Fin | Frais | Politique retenue | Hors échantillon | Percentile | Validé (au moins une fois / fin) | Achats | Achat-conservation |
|---|---|---|---|---|---|---|---|
| 2023-12 | 0,05 % | SL 1,4 · suiveur 0,3 · point mort 0,2 | 131 tr · +10,7 % · t 1,79 | 82 % | non / non | 63 % | +16,9 % |
| 2024-03 | 0,05 % | SL 2 · point mort 0,5 · TP 2,2 | 40 tr · +1,5 % · t 0,58 | 94 % | non / non | 63 % | +36,8 % |
| 2024-06 | 0,05 % | SL 2,35 · TP 2,15 | 228 tr · −2,8 % | 34 % | non / non | 58 % | −3,6 % |
| 2024-09 | 0,05 % | SL 3,8 · suiveur 0,3 · point mort 0,2 | **759 tr · +25,7 % · t 6,49 · PF 2,14** | 77 % | **oui** / non | 63 % | +7,8 % |
| 2024-12 | 0,05 % | SL 2,33 · TP 2,59 | 30 tr · −2,2 % | 40 % | non / non | 70 % | +3,2 % |
| 5 fenêtres | 0 % | suiveur 0,3 dans les 5 cas | t 8,8 à 15,1 · PF 2,5 à 4,9 | 56 à 100 % | 5 sur 5 / 3 sur 5 | 51 à 59 % | — |

**E3 bis, copie corrigée (C1 seulement), 0,05 %** : hors échantillon +1,2 % / +1,5 % / −2,8 % / −4,7 % / −2,2 %, aucune validation. La ligne 2024-09 (+25,7 %, t 6,5) devient −4,7 %.

Justesse du sens hors échantillon (prévision combinée, de h1 à h5), toutes fenêtres confondues : de 47,7 % à 55,4 %, corrélation de −0,03 à +0,08.

**E1, marche aléatoire du test du dépôt** (20 graines, 0,02 %, 15 s de fond) : validé au départ 0/20, au moins une fois 2/20, à la fin 1/20. Une des séries validées affiche +52 % hors échantillon, t = 6,65 (artefacts C1 + I7).

**E6, marche aléatoire pure (sous-pas indépendants), copie corrigée, 0,02 %, 8 s de fond, 10 graines** :
- sans tendance : validé 0/10 (jamais), percentile moyen 32 %, 50 % d'achats. Une fois C1 et I7 neutralisés, le témoin nul se comporte correctement ;
- tendance constante de +0,02 %/bougie (≈ +24 % sur la période hors échantillon, aucune prévisibilité au-delà de la dérive) : **validé 10/10**, percentile 100 %, **100 % d'achats**, hors échantillon de +22 % à +70 %. Le test « contre le hasard » valide donc un simple biais acheteur (I1).

**E1 bis, générateur du dépôt avec tendance de +0,01 %/bougie** (12 graines, 12 s de fond) : validé au départ 2/12, au moins une fois 6/12, à la fin 5/12.


---

## Suite donnée (V9.1, même jour)

| Point | Correctif | Vérification |
|---|---|---|
| C1 stop suiveur dans la 1re bougie | Le stop suiveur est posé dès l'entrée (le plus serré des deux stops, et le risque R est calculé sur lui). Le stop suiveur et le point mort ne sont plus déplacés qu'à la **clôture** de chaque bougie, pour les bougies suivantes ; si la clôture est déjà au-delà du nouveau stop, sortie au prix de clôture. Règle identique en simulation et en direct (`onBarEnd`). Grilles : stop suiveur ≥ 1 ATR, point mort ≥ 0,5 ATR. | `tests/ohlc_vs_1m.js` : sur BTCUSDT juillet-décembre 2024, la simulation sur bougies 1h et 15m n'est jamais plus optimiste que le rejeu exact sur le chemin 1 minute (au plus 0,02 R ; les écarts restants sont prudents). |
| C2 validation rejugée | La recherche de fond ne change plus la politique jugée : une meilleure candidate n'est appliquée qu'à la réévaluation suivante (toutes les 240 bougies). Chaque jugement de la même période (recherche initiale, réévaluation, changement de réglage) est compté et le seuil devient p ≤ 0,05 / nombre de jugements ; t ≥ 2 exigé. | Marches aléatoires sans tendance : 0 « validé » sur 10. |
| I1 témoin qui récompense un biais acheteur | Le témoin reprend **exactement les trades du bot** (sens et durée) et les redistribue au hasard entre les mêmes instants d'entrée ; la comparaison se fait sur le **rendement moyen par trade** (un témoin dont les trades se chevauchent en prend moins, ce qui faussait la comparaison des totaux). | Marche aléatoire à tendance : le bot reste validé 8 fois sur 10. Il ne s'agit plus d'un biais du témoin : à trades identiques, le bot choisit mieux ses instants (probablement en entrant quand la volatilité est basse par rapport à la tendance). C'est un avantage réel sur ces données, mais il faut le garder à l'esprit sur un marché en forte tendance. |
| C3 / C4 direct ≠ simulation | Ajustements en cours de bougie **désactivés par défaut** et signalés « non simulés » dans les réglages ; le stop suiveur du direct suit la même règle « à la clôture » que la simulation. | Tests navigateur (`tests/ui_faux_binance.js`) sans erreur. |
| Fenêtre hors échantillon courte | Walk-forward par défaut porté à 5 000 bougies. | — |

Restent ouverts : walk-forward glissant multi-actifs, période mise de côté ouverte une seule fois, glissement explicite sur les stops, financement des perpétuels, onglet bridé en arrière-plan (exécuter le bot dans un processus serveur), prévision du résultat net du trade réellement joué, données de dérivés et de carnet en historique.
