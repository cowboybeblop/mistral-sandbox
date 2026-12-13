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
