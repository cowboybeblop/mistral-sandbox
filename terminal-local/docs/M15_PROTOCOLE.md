# Étude des mouvements en 15 minutes — tous les indicateurs, vagues et focus ABCD — protocole (figé avant le premier lancement)

Écrit le 13 décembre 2026, avant tout calcul de résultat. Méthode : skill `.claude/skills/createur-strategie-crypto`. Suite de `MOUVEMENTS_1000.md` (4h, aucune stratégie trouvée), cette fois **en 15 minutes uniquement**, avec en plus les détecteurs de vagues du terminal (`app/zones_calc.js`) : correction ABC, **ABCD**, harmoniques XABCD (Gartley, Bat, Butterfly, Crab), WXY / WXYXZ, impulsion 1-5, triangle ABCDE.

## Données et découpage du temps

- Bougies 15 min fabriquées à partir des archives 5 min de Binance spot (ouverture de la 1re, plus haut, plus bas, clôture de la 3e, volumes additionnés). Univers de chaque année : top 30 par volume de décembre précédent (`study/univers_top100.json`).
- **Observation et sélection : 2020-2023, top 30.**
- **Validation (une fois) : 2024-2025, top 30.**
- **Test final (une fois) : 2026 top 30** (bougies 15 min à télécharger seulement si une règle y arrive) **+ cryptos n° 31-100 2024-2026.**

## Frais en 15 minutes (le principal obstacle connu)

- Ordre au marché (taker) : 0,1 % par côté + glissement 0,01 % (top 10) / 0,03 % (11-30) / 0,05 % (au-delà).
- Ordre limite (maker), seulement pour les règles qui entrent sur un niveau calculé d'avance : 0,08 % sans glissement. L'ordre n'est compté exécuté que si le prix **dépasse** le niveau (un simple contact ne suffit pas).
- Le rapport donne le coût médian d'un aller-retour en ATR 15 min. Un avantage plus petit que ce coût ne sert à rien.

## Réglages des vagues

Ceux du terminal : ZigZag 3 × ATR(14), tolérance 10 % sur les rapports de Fibonacci. Un motif n'existe qu'à la **confirmation de son dernier pivot** (la bougie où le ZigZag le valide) : aucune information future. Pour l'ABCD, on étudie aussi le motif **en devenir** : dès que C est confirmé, la zone de D (AB = CD, 1,272 × BC, 1,618 × BC) est connue d'avance et peut recevoir un ordre limite.

## Phase 1 — observation, avec une boucle d'évaluation et de critique à chaque « moment »

Chaque moment étudié suit la même boucle, écrite dans le rapport : **hypothèse → mesure → témoin → critique (biais possibles : recul, taux de base, géométrie, frais, essais multiples, une seule année) → contre-épreuve → verdict** (« piste », « rien », ou « à tester en phase 2 »).

1. **Mouvements 15 min.** ZigZag 4 ATR, jambes ≥ 8 ATR ; tirage (graine 20261213) de 1000 haussiers et 1000 baissiers en 2020-2023. Caractéristiques à la bougie de départ (tous les indicateurs de l'étude 4h, plus : séance asiatique / européenne / américaine, VWAP du jour, contexte 1h et 4h — EMA 200, position dans Bollinger — calculé sur des bougies déjà closes, motif de vague qui vient de se confirmer). Comparées aux faux départs (nouvel extrême de 20 bougies sans mouvement) et au hasard.
2. **Bougies fortes 15 min** (corps ≥ 3 ATR) : ce qui suit à +1, +4, +16, +64 bougies, selon le contexte, comparé aux bougies ordinaires ; frais en ATR.
3. **Motifs de vagues confirmés** (ABC, ABCD, 4 harmoniques, WXY, impulsion, triangle) : mouvement dans le sens annoncé par le motif à +4, +16, +64 bougies (en ATR), comparé à un **placebo** : séquences de pivots de même nombre et de même sens qui ne respectent pas les rapports (même géométrie de base, sans Fibonacci).
4. **Focus ABCD** :
   - a. ABCD confirmé (D validé) : suite dans le sens du retournement, contre le placebo.
   - b. ABCD en devenir : à la confirmation de C, ordre limite sur la zone de D ; taux d'exécution, de rebond, R d'une entrée type (stop au-delà de D à 0,618 × |CD| de D… voir phase 2), contre un **placebo de rapport** : même construction, mais D placé à un multiple de AB tiré au hasard entre 0,6 et 1,6 en excluant 0,9-1,1 (teste si le rapport de Fibonacci compte, ou seulement la distance).
   - c. Même étude a/b en 1h et 4h (bougies refaites à partir des 15 min), puisque l'ABCD est plutôt un motif de long terme ; information seulement, la phase 2 reste en 15 min sauf si l'écart est flagrant (alors annoncé dans l'ajout du protocole).
   - d. Triangle ABCDE : sens et ampleur de la sortie après E, contre un placebo (6 pivots alternés non contractants).
5. **Galeries** (mouvements, bougies fortes, ABCD, triangles) regardées pour former des hypothèses.
6. **Critique externe** : un agent `critique-bot-trading` lit le rapport de phase 1 et les règles proposées **avant** qu'elles soient figées.

## Phase 2 — règles

Au plus 8 règles (réglage par défaut + au plus 3 voisins annoncés), écrites dans ce document (ajout daté) avant leur premier backtest.

**Évaluation** : entrée à la clôture (ou ordre limite selon la règle), frais ci-dessus, stop touché en cours de bougie (à l'ouverture si elle est déjà au-delà), stop prioritaire si stop et objectif dans la même bougie. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %. Jumeau au hasard : bougie tirée au hasard sur la même crypto, la même année, dans la même condition de tendance, même sens, même stop en ATR, même sortie.

**Critères de sélection (2020-2023)** : ≥ 300 trades ; R moyen net > 0 avec t ≥ 2 ; ≥ 0,1 R au-dessus du jumeau ; portefeuille positif avec pire baisse ≤ 30 % ; ≥ 6 semestres positifs sur 8 ; aucune crypto > 30 % du gain ; sans les 5 % meilleurs trades, pas plus fragile que la cassure de Bollinger 4h du bot ; longs et shorts positifs séparément ; réglages voisins positifs.

**Validation (2024-2025)** : R moyen > 0, chaque année ≥ 0, portefeuille positif, pire baisse ≤ 30 %. **Final** : R moyen > 0 sur le top 30 2026 et sur les n° 31-100 2024-2026. Une règle qui passe devient une variante du bot fictif, pas un remplacement.

Rapports : `M15_OBSERVATION.md` (phase 1), `M15_STRATEGIES.md`, `M15_VALIDATION.md`, `M15_FINAL.md`.

## Ajout du 13 décembre 2026 (1) — critique externe et contre-épreuves, avant de figer les règles

Phase 1 terminée (`M15_OBSERVATION.md`). Correction en route : `detectWXY` (`app/zones_calc.js`) regarde les 4 pivots suivants pour choisir entre WXY et WXYXZ ; l'étude compte désormais chaque double correction à la confirmation de Y.

Brouillon de 4 règles (T1 bougie forte dans la double tendance, A1 ABCD confirmé dans le sens de la tendance 4h, A2 ABCD en ordre limite en D, P1 retournement avec figure de chandelier dans la tendance 4h) relu par l'agent `critique-bot-trading`. Ce qui est retenu de sa critique :

1. **t gonflés** (cryptos corrélées, fenêtres qui se chevauchent) : en phase 2, le critère « t ≥ 2 » se calcule sur les **sommes de R par semaine**, plus prudent que le t par trade.
2. **Périodes pas vierges pour 6 cryptos** : `STRATEGIE_15M.md` a déjà exploré le 15 min de BTC, ETH, BNB, DOGE, SOL et XRP sur 2023-2026, et y a vu que le filtre « tendance 4h » ne tenait pas hors échantillon. La validation et le test final seront aussi publiés **sans ces 6 cryptos**, et c'est ce résultat qui décide.
3. **A2 supprimée** (ABCD en ordre limite : −0,27 R, identique à son placebo).
4. **Conditions fixées avant de les mesurer** (`study/m15_contre_epreuves.js`, 2020-2023 seulement) :
   - T1 n'est gardée que si 2020, 2021 et 2023 sont positives chacune (en R du stop prévu, nets de frais) et si achats et ventes ont le même signe ;
   - A1 n'est gardée que si l'écart avec un placebo apparié sur la taille de CD est ≥ +0,15 ATR ;
   - P1 n'est gardée que si la figure de chandelier ajoute ≥ 0,4 ATR à +64 bougies par rapport aux mêmes situations sans figure.
5. **Voisin ajouté à T1** : même signal, entrée par ordre limite au milieu du corps de la bougie forte (maker 0,08 %, exécuté seulement si le prix dépasse le niveau, valable 16 bougies), stop à l'autre extrême.

Les règles finales et leur réglage seront écrites dans l'ajout (2), après les contre-épreuves et avant tout backtest.

## Ajout du 13 décembre 2026 (2) — résultat des contre-épreuves : aucune règle à backtester

`M15_CONTRE_EPREUVES.md` : T1, A1 et P1 ne remplissent pas les conditions fixées dans l'ajout (1) (A2 avait déjà été supprimée). **La phase 2 n'est pas lancée.** Aucune règle n'a été backtestée en sélection, et la validation 2024-2025 et le test final (2026, n° 31-100) n'ont pas été regardés pour cette étude : ils restent disponibles. Le moteur de phase 2 écrit à l'avance (`study/m15_strategies.js`, commité avant le gel et jamais lancé) est retiré du dépôt pour ne pas laisser un script incomplet (il attendait un fichier de règles qui n'existe pas).
