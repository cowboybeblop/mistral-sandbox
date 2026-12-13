# Corrélation du top 30 avec BTC : mesurer, anticiper, prévoir l’essoufflement

Archives Binance 4h, BTC + top 30 de chaque année (sans biais du survivant), 2020-2026, frais OKX. Corrélation : rendements 4h, fenêtre glissante de 30 jours (180 bougies). Périodes : avant juillet 2024 / juillet 2024 → décembre 2025 / 2026. Script : `study/correlation_btc.js`.

## En bref

1. **Corrélation avec BTC.** Le top 30 suit BTC à 0,61-0,70 en moyenne selon les années. Aujourd’hui, les plus liées sont BNB (0,92), ETH (0,91), SOL (0,88), DOGE (0,88), ADA (0,86), SUI (0,85) et LINK (0,84). Les moins liées sont TRX (0,51) et ZEC (0,69). Les « cryptos » à 0,3-0,6 du classement actuel (NVDAB, SOXLB, SNDKB, SPCXB, MUB, MSTRB, CRCLB, XAUT, U) sont des **actions ou de l’or tokenisés et un stablecoin** : à exclure de la liste à trader.
2. **Anticiper (« preshot ») : non.** Quand BTC fait un gros mouvement sur une bougie 4h et qu’une crypto très corrélée n’a pas encore suivi, elle ne rattrape pas ensuite : elle part dans le même sens que BTC 48 à 51 % du temps, et ce trade est perdant après frais. En 4h, le marché a déjà intégré le mouvement de BTC à la clôture.
3. **Prévoir l’essoufflement : oui, pour protéger.**
   - Sortir dès que BTC repasse sous ou au-dessus de sa moyenne, ou chute de 1,5 ATR : on coupe trop de gagnants. Le gain par trade baisse sur toutes les périodes.
   - **Sortir seulement si le trade est déjà gagnant et que BTC part fort à l’inverse** (−1,5 ATR sur 6 bougies, crypto corrélée à plus de 0,6) : le résultat reste presque le même (+118 % au lieu de +125 % depuis juillet 2024), mais **la pire baisse passe de 25 % à 16 %**. C’est la « protection BTC » : moins de gain en 2026 (+54 % au lieu de +64 %), mais un parcours plus calme.
   - Filtrer l’entrée selon BTC ou selon la corrélation donne des résultats incohérents d’une période à l’autre. Non retenu.

**Dans le logiciel :** case « Protection BTC » (désactivée par défaut). Les bougies BTC du même timeframe sont téléchargées automatiquement. À activer pour un profil prudent.

## 1. Corrélation avec BTC (top 30 actuel)

*Moyenne par année quand la crypto était dans le top 30 ; « fin 2026 » = valeur sur les 30 derniers jours des données.*

| Crypto | Fin 2026 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|---|---|
| ETH | **0.91** | 0.82 | 0.83 | 0.90 | 0.86 | 0.80 | 0.80 | 0.88 |
| SOL | **0.88** | — | — | 0.79 | 0.66 | 0.75 | 0.76 | 0.84 |
| ZEC | **0.69** | 0.66 | 0.68 | — | — | — | — | 0.54 |
| XRP | **0.80** | 0.71 | 0.65 | 0.71 | 0.58 | 0.59 | 0.73 | 0.79 |
| BNB | **0.92** | 0.71 | 0.73 | 0.81 | 0.70 | 0.67 | 0.70 | 0.79 |
| NEAR | **0.72** | — | — | 0.70 | 0.65 | 0.63 | — | 0.60 |
| NVDAB | **0.53** | — | — | — | — | — | — | — |
| SOXLB | **0.56** | — | — | — | — | — | — | — |
| PEPE | **0.65** | — | — | — | — | — | 0.72 | 0.67 |
| HYPE | **0.77** | — | — | — | — | — | — | — |
| UNI | **0.76** | — | 0.70 | — | — | — | 0.69 | 0.62 |
| U | **-0.02** | — | — | — | — | — | — | — |
| DOGE | **0.88** | — | — | 0.68 | 0.65 | 0.73 | 0.78 | 0.79 |
| SNDKB | **0.34** | — | — | — | — | — | — | — |
| TRX | **0.51** | 0.66 | 0.69 | 0.62 | 0.54 | — | 0.51 | 0.27 |
| SUI | **0.85** | — | — | — | — | — | 0.74 | 0.73 |
| XAUT | **0.49** | — | — | — | — | — | — | — |
| SPCXB | **0.51** | — | — | — | — | — | — | — |
| ENA | **0.78** | — | — | — | — | — | 0.61 | 0.65 |
| LINK | **0.84** | 0.59 | 0.73 | 0.78 | 0.67 | 0.65 | 0.76 | 0.81 |
| ADA | **0.86** | 0.66 | 0.67 | 0.77 | 0.71 | 0.71 | 0.76 | 0.74 |
| MUB | **0.58** | — | — | — | — | — | — | — |
| AVAX | **0.76** | — | — | 0.79 | 0.68 | 0.69 | 0.74 | 0.73 |
| CRCLB | **0.75** | — | — | — | — | — | — | — |
| LTC | **0.83** | 0.79 | 0.80 | 0.81 | 0.69 | — | 0.69 | 0.71 |
| AAVE | **0.71** | — | 0.71 | — | — | — | 0.71 | 0.66 |
| TAO | **0.83** | — | — | — | — | — | — | 0.62 |
| WLD | **0.76** | — | — | — | — | — | 0.65 | — |
| MSTRB | **0.84** | — | — | — | — | — | — | — |
| *Moyenne du top 30* | | 0.61 | 0.67 | 0.70 | 0.64 | 0.64 | 0.68 | 0.63 |

## 2. Anticiper : BTC bouge fort, la crypto corrélée n’a pas encore suivi

*Signal : |rendement BTC| > 2 écarts-types sur une bougie 4h, crypto corrélée > 0,7, qui a bougé moins de la moitié de BTC (en écarts-types). Trade dans le sens de BTC, entrée à la clôture, sortie après N bougies, frais OKX. Résultat moyen par trade en %.*

| Sortie après | Avant juillet 2024 | Juillet 2024 → déc. 2025 | 2026 | Part qui suit (même sens) |
|---|---|---|---|---|
| 1 bougie (4 h) | -0.26 % <small>(t -3.9, 1846)</small> | +0.11 % <small>(t 1.0, 635)</small> | -0.33 % <small>(t -2.6, 325)</small> | 49 % |
| 2 bougies (8 h) | -0.32 % <small>(t -3.2, 1846)</small> | -0.13 % <small>(t -0.9, 635)</small> | -0.38 % <small>(t -2.4, 325)</small> | 48 % |
| 3 bougies (12 h) | -0.14 % <small>(t -1.3, 1846)</small> | -0.05 % <small>(t -0.3, 635)</small> | -0.00 % <small>(t -0.0, 325)</small> | 51 % |

## 3. Prévoir l’essoufflement : que faire quand BTC part à l’inverse du trade ?

*Stratégie actuelle (cassure 65 × 2,9 + cassure franche + anti-épuisement + vraie cassure) sur le top 30 hors BTC. Espérance par trade ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3.*

| Variante | Avant juillet 2024 | Juillet 2024 → déc. 2025 | 2026 | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |
|---|---|---|---|---|---|
| Stratégie actuelle (65 × 2,9 + 3 filtres) | +0.24 R <small>(t 2.5, 862)</small> | +0.18 R <small>(t 1.2, 270)</small> | +0.54 R <small>(t 2.9, 156)</small> | +125 % · baisse 25 % | +64 % · baisse 7 % |
| Sortie si BTC clôture de l’autre côté de sa moyenne 20 (cryptos corrélées > 0,6) | +0.18 R <small>(t 2.2, 877)</small> | -0.03 R <small>(t -0.4, 276)</small> | +0.43 R <small>(t 2.5, 163)</small> | +66 % · baisse 15 % | +52 % · baisse 8 % |
| Sortie si BTC fait −1,5 ATR contre le trade sur 6 bougies (corrélées > 0,6) | +0.19 R <small>(t 2.1, 867)</small> | -0.03 R <small>(t -0.3, 275)</small> | +0.45 R <small>(t 2.6, 159)</small> | +79 % · baisse 15 % | +55 % · baisse 7 % |
| Sortie si BTC −1,5 ATR contre, mais seulement si le trade est déjà gagnant | +0.19 R <small>(t 2.1, 865)</small> | +0.18 R <small>(t 1.3, 272)</small> | +0.46 R <small>(t 2.6, 157)</small> | +118 % · baisse 16 % | +54 % · baisse 7 % |
| Entrée refusée si BTC est de l’autre côté de sa moyenne 20 (corrélées > 0,6) | +0.28 R <small>(t 2.8, 826)</small> | +0.13 R <small>(t 0.9, 267)</small> | +0.58 R <small>(t 3.0, 151)</small> | +110 % · baisse 25 % | +66 % · baisse 7 % |
| Entrée refusée si la crypto est très corrélée (> 0,8) | +0.29 R <small>(t 2.6, 724)</small> | +0.23 R <small>(t 1.3, 222)</small> | +0.45 R <small>(t 2.2, 130)</small> | +97 % · baisse 22 % | +37 % · baisse 8 % |
| Entrée seulement si la crypto est peu corrélée (< 0,6) | +0.12 R <small>(t 0.9, 325)</small> | -0.42 R <small>(t -3.6, 66)</small> | +1.00 R <small>(t 2.7, 61)</small> | +26 % · baisse 21 % | +50 % · baisse 4 % |
