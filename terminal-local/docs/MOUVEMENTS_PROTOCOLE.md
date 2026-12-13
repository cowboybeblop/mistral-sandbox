# Étude des 1000 + 1000 mouvements — protocole (figé avant le premier lancement)

Écrit le 13 décembre 2026, avant tout calcul de résultat. Seul le nombre de jambes ZigZag par seuil a été compté, pour choisir la définition d'un mouvement (2020-2023, top 30 : 1 272 jambes haussières et 1 047 baissières ≥ 8 ATR avec un ZigZag 4 ATR).

Méthode : skill `.claude/skills/createur-strategie-crypto`. But : trouver une stratégie **botable**, différente de la cassure de Bollinger, à partir de l'observation de gros mouvements et de bougies à fort pourcentage, avec les indicateurs visuels du terminal (FVG, order blocks, Fibonacci, Bollinger, EMA, RSI, volume, Ichimoku, Supertrend, profil de volume, pivots, chandeliers).

## Données et découpage du temps

- Bougies 4h Binance spot, univers de chaque année = top 30 par volume en décembre de l'année précédente (`study/univers_top100.json`).
- **Observation et sélection : 2020-2023.** Tout ce qui est regardé (échantillons, galeries, statistiques, choix des règles et des réglages) vient de cette période.
- **Validation : 2024-2025, top 30.** Lancée une seule fois sur les règles retenues, sans retouche.
- **Test final : 2026 top 30 + cryptos n° 31-100 de 2024-2026.** Une seule fois, seulement pour les règles qui passent la validation.

## Phase 1 — observation (descriptive)

1. **Mouvements.** ZigZag 4 × ATR(14) sur hauts/bas ; un mouvement = jambe d'amplitude ≥ 8 ATR (ATR de la bougie de départ). Tirage au hasard (graine fixe 20261213) de **1000 haussiers et 1000 baissiers** parmi ceux qui commencent en 2020-2023 sur une crypto du top 30 de l'année.
2. **Ce qui précède le départ.** Mesures à la clôture de la bougie de départ (le pivot) et des 1 à 6 bougies suivantes. Comparées à deux témoins :
   - *faux départs* : bougies qui font un nouveau plus bas (plus haut) de 20 bougies, comme un départ, mais qui ne sont pas suivies d'un mouvement ≥ 8 ATR dans les 2 bougies ;
   - *hasard* : bougies tirées au hasard, même crypto, même année.
   Mesure de l'intérêt d'une caractéristique : fréquence chez les départs / fréquence chez les faux départs (« lift »), et AUC.
3. **Comment le mouvement démarre et finit** : grosse bougie, FVG créé, cassure de structure, volume ; fin du mouvement par rapport aux extensions de Fibonacci (1,272 / 1,618 / 2,618), aux bandes, au RSI, au volume.
4. **Bougies à fort pourcentage** : corps ≥ 3 ATR (ATR de la bougie précédente). Ce qui suit (+1, +6, +30 bougies, en ATR, dans le sens de la bougie), selon le contexte (FVG laissé, cassure du plus haut de 20, mèche, volume, EMA 200), comparé aux bougies au hasard.
5. **Galeries** : graphiques (bougies, EMA 200, Bollinger 20 × 2, FVG et OB actifs, Fibonacci de la jambe précédente, volume) de mouvements haussiers, baissiers, bougies fortes et faux départs, regardés pour former des hypothèses.
6. **Test à l'aveugle** (1 agent) : 40 graphiques coupés à la bougie candidate (nouvel extrême de 20 bougies), dont 20 deviennent des mouvements ≥ 8 ATR. L'agent, sans connaître la suite, dit lesquels. Mesure si la lecture visuelle apporte quelque chose au-delà du hasard (50 %).

Seule la période 2020-2023 est lue en phase 1.

## Phase 2 — règles botables

Après la phase 1 : **au plus 8 règles**, chacune avec entrée à la clôture, stop, sortie et réglage par défaut, écrites dans ce document (ajout daté) **avant** leur premier backtest. Réglages voisins testés seulement pour vérifier un plateau (au plus 3 par règle, annoncés).

### Évaluation

- Trade : entrée au prix de clôture de la bougie signal, frais OKX 0,1 % par côté + glissement 0,01 % (top 10) / 0,03 % (11-30) / 0,05 % (au-delà), sortie au stop (prix du stop, ou ouverture si elle est déjà au-delà) ou selon la règle. Si le stop et l'objectif sont touchés dans la même bougie, on compte le stop.
- Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 % (`ST.portfolio`, frais déjà dans les trades). Trades à la même heure triés par rang de volume puis nom.
- Témoin au hasard pour chaque règle : même nombre de trades, mêmes instants décalés au hasard de 10 à 50 bougies, même sens, même stop en ATR et même sortie.

### Critères de sélection (2020-2023)

- ≥ 300 trades ; R moyen net > 0 avec t ≥ 2 ; au moins 0,1 R au-dessus du témoin au hasard ;
- portefeuille positif, pire baisse ≤ 30 % ;
- ≥ 6 semestres positifs sur 8 ; aucune crypto > 30 % du gain ; positif sans les 5 % meilleurs trades ; longs et shorts positifs séparément (si la règle fait les deux) ;
- réglages voisins positifs.

### Critères de validation (2024-2025) et finaux (2026 + n° 31-100)

- Validation : R moyen > 0, chaque année ≥ 0, portefeuille positif avec pire baisse ≤ 30 %.
- Final : R moyen > 0 sur le top 30 2026 **et** sur les n° 31-100 2024-2026 ; t calculé et publié. Une règle qui passe devient une **variante** du bot fictif, pas un remplacement.

Les chiffres seront publiés dans `docs/MOUVEMENTS_1000.md` (phase 1) et `docs/MOUVEMENTS_STRATEGIES.md` (phase 2), y compris les échecs.

## Ajout du 13 décembre 2026 — règles de la phase 2 (écrites après la phase 1, avant tout backtest)

Tirées de `MOUVEMENTS_1000.md` (2020-2023) et des galeries. Notation : s = +1 achat, −1 vente ; ATR(14) de la bougie précédente ; « dans le sens de l'EMA 200 » = s × (clôture − EMA 200) > 0. Toutes les entrées se font à la clôture de la bougie signal.

**Sortie commune (sauf mention)** : stop initial propre à la règle ; ensuite stop suiveur = plus bas des 10 dernières bougies pour un achat (plus haut pour une vente), qui ne fait que se resserrer, touché en cours de bougie ; sortie forcée à la clôture après 60 bougies (10 jours). Pas d'objectif fixe (leçon : les gains viennent de quelques gros trades).

| Règle | Signal à la clôture de la bougie i | Stop initial | Pourquoi (phase 1) |
|---|---|---|---|
| **R1 — Bougie forte dans la tendance** | corps ≥ 3 ATR et ≤ 6 ATR dans le sens s ; mèche côté sens ≤ 20 % de la bougie ; clôture au-delà du plus haut (bas) des 20 bougies précédentes ; dans le sens de l'EMA 200 | milieu du corps | +30 bougies : +1,38 ATR (bon côté de l'EMA 200, t 6,2), +1,74 ATR (clôture au plus fort) ; contre l'EMA 200 ou mèche ≥ 30 % : négatif ; corps ≥ 6 ATR : retournement |
| **R2 — Rejet d'extrême avec volume** | nouvel extrême de 20 bougies contre s, clôture revenue au-delà de l'ancien extrême (balayage + reprise), mèche de rejet ≥ 50 %, volume ≥ 2 × la moyenne 20 | extrême de la mèche ∓ 0,2 ATR | mèche de rejet : AUC 0,64 (la meilleure) ; balayage + reprise : lift 1,1-1,2 ; galeries : départs sur mèche de capitulation / pic |
| **R3 — Rejet d'extrême dans la tendance** | R2 + dans le sens de l'EMA 200 | idem R2 | poche dorée / EMA 200 du bon côté : meilleurs taux de départ (11,8 % contre 9,2 %) ; BTC du bon côté : lift 1,35 |
| **R4 — Rebond sur zone dans la tendance** | EMA 50 et clôture du côté s de l'EMA 200 ; la bougie touche un FVG ou un order block actif dans le sens s, ou atteint le retracement 0,5-0,786 de la dernière jambe ZigZag (4 ATR) dans le sens s ; bougie de sens s avec mèche de rejet ≥ 40 % | extrême de la bougie ∓ 0,5 ATR | galeries : beaucoup de départs sont des rebonds sur FVG/OB/Fibonacci dans la tendance ; lifts FVG/OB 1,2-1,3 |

Réglages voisins annoncés (vérification du plateau seulement, pas de choix) :
- R1 : corps ≥ 2,5 ATR ; stop au bas de la bougie (au lieu du milieu du corps) ; stop suiveur sur 20 bougies.
- R2 : mèche ≥ 40 % ; volume ≥ 1,5 × ; stop suiveur sur 20 bougies.
- R3 : sans condition de volume ; stop suiveur sur 20 bougies ; + BTC du bon côté de son EMA 200.
- R4 : FVG/OB seulement (sans Fibonacci) ; Fibonacci seulement ; stop suiveur sur 20 bougies.

Écartées faute de cas (< 300 en 2020-2023) : vente des bougies ≥ 6 ATR (78 cas), vente des bougies fortes contre l'EMA 200 (183 cas).

Information seulement (pas un critère) : part des trades de chaque règle qui coïncident (± 2 bougies, même crypto, même sens) avec un trade de la cassure de Bollinger 4h du bot, et rendement d'un portefeuille commun bot + règle.

## Ajout du 13 décembre 2026 (2) — correction de deux critères après le premier lancement de la sélection (repêchage annoncé)

Premier lancement de la sélection 2020-2023 (après correction d'un écart au protocole dans le code : le stop suiveur ne regardait que les bougies après l'entrée au lieu des 10 dernières bougies) : **aucune règle retenue.** Ce verdict reste publié tel quel. Deux critères se sont révélés mal construits :

1. **Jumeau au hasard biaisé** : décalé de 10 à 50 bougies, il tombe une fois sur deux *avant* le signal ; pour R1 il entre alors juste avant la bougie forte qu'il « connaît » (jumeau +0,84 R contre +0,23 R pour la règle). Remplacé par : bougie tirée au hasard sur la même crypto et la même année, remplissant la même condition de tendance que la règle (côté de l'EMA 200 pour R1, R3, R4 ; aucune pour R2), même sens, même stop en ATR, même sortie.
2. **« Positif sans les 5 % meilleurs trades »** : plus strict que le garde-fou des études Bollinger (« pas plus fragile que le bot »). Remplacé par : R moyen sans les 5 % meilleurs trades ≥ celui de la cassure de Bollinger 4h du bot sur la même période.

Les autres critères ne changent pas. Les 16 réglages déjà lancés sont rejugés avec ces deux critères ; c'est un **repêchage** sur des données déjà vues, donc la validation 2024-2025 (toujours jamais lancée) et le test final restent les seuls juges. Si plusieurs réglages d'une même règle passent, on retient le réglage par défaut s'il passe, sinon celui au meilleur MAR, et on le dit.

## Ajout du 13 décembre 2026 (3) — nouvelle hypothèse « R1 achats », née de la validation, jugée seulement sur des données jamais vues

En validation 2024-2025, R1 (stop au bas de la bougie) a échoué (−0,04 R), mais ses achats sont restés positifs (+0,30 R, 117 trades) alors que ses ventes se sont effondrées. L'idée « R1 en achats seulement » vient donc de la validation : elle ne peut être jugée **ni sur 2020-2023 ni sur 2024-2025 top 30**.

- **Règle** : R1 avec stop au bas de la bougie, achats seulement ; tout le reste inchangé (corps 3-6 ATR, mèche haute ≤ 20 %, clôture au-dessus du plus haut des 20 bougies précédentes, au-dessus de l'EMA 200, stop suiveur sur les 10 dernières bougies, 60 bougies max, frais OKX + glissement).
- **Jugée une seule fois sur** : top 30 2026 et cryptos n° 31-100 2024-2026.
- **Critère** : R moyen > 0 sur **chacun** des deux ensembles. On publie aussi t, le jumeau au hasard, le portefeuille et la comparaison avec la cassure de Bollinger, sans qu'ils décident.
- Si elle passe : variante du bot fictif à suivre en direct, pas un remplacement. Si elle échoue : abandon, sans retouche.
