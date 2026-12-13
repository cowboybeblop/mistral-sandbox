# Recherche : les motifs de Bollinger

## Conclusions (décembre 2026)

1. **« Quand le prix ressort des bandes, il revient » : faux sur ces données.** Le prix touche la moyenne mobile avant de repartir de 1 ATR contre exactement aussi souvent qu'à des instants tirés au hasard avec les mêmes distances (ex. BTC 1h : 40,8 % contre 41,5 % au placebo ; 15m : 40,8 % / 40,8 %).
2. **En 4h et 1h, c'est même l'inverse : la sortie des bandes est suivie d'une continuation** (BTC 4h : +0,3 à +0,5 ATR à 5 bougies, t 4 à 5, pour 2, 2,5 et 3 écarts-types ; idem BTC et ETH 1h). En 5m, léger retour (t ≈ 3) ; en 15m et 1m, rien. Les excursions fortes et la « marche sur la bande » continuent aussi (le pari sur le retour perd).
3. **Tradée avec une sortie à durée fixe, cette continuation semble avoir disparu depuis mi-2024** (BTC 4h, sortie au bout de 5 ou 10 bougies : nettement gagnante sur 2019-2024, nulle après). **Mais tradée comme une stratégie de tendance — entrée à la 1re clôture hors bande, sortie quand le prix repasse la moyenne des bandes — elle reste positive** sur BTC et ETH, en 4h et 1h, pour les 3 largeurs, avec 0,02 % comme 0,05 % de frais (BTC 4h 20 × 2 : +0,52 R par trade, t 3,1, 6 années positives sur 8 dont 2026 ; ETH 4h 20 × 2,5 : +0,77 R, t 3,7, 8 années sur 8). Le témoin (mêmes sorties, entrées au hasard) est proche de zéro. En 15m, les frais l'emportent. Détail : `BOLLINGER_CONTINUATION.md` et `BOLLINGER_CONTINUATION_frais0.05.md` (script `study/bollinger_continuation.js`).
4. **W de Bollinger** (2e creux au-dessus du 1er et dans les bandes, achat au passage de la moyenne) : le seul motif dont le mouvement suivant est positif sur les 6 marchés, mais seulement avec des bandes à 2 écarts-types ; à 2,5 et 3 il disparaît, et hors échantillon il reste non significatif (BTC 4h : +0,10 R, t 1,9, 140 trades). À surveiller, pas à trader.
5. **Squeeze puis cassure, rebond sur la moyenne en tendance, mèche hors bande** : rien d'exploitable après frais.

162 combinaisons testées (9 motifs × 3 largeurs × 6 marchés) : quelques résultats « significatifs » isolés sont attendus par hasard ; seuls comptent ceux qui tiennent sur plusieurs marchés, largeurs et périodes — aucun ne le fait jusqu'au bout.

Archives Binance spot (BTC 4h, 1h, 15m, 5m, 1m ; ETH 1h). Script : `study/bollinger_research.js`. Bandes : moyenne 20 ± 2, 2,5 ou 3 écarts-types.

## Synthèse par motif (bandes 20 × 2)

*Mouvement à 5 bougies dans le sens attendu, tendance de fond retirée (ATR) ; t ; sens juste. Puis : la moyenne est-elle touchée avant 1 ATR contre (réel / placebo). Puis la stratégie hors échantillon (après juillet 2024) à 0,02 % de frais : trades · gagnants · espérance · t ; et son jumeau au sens tiré au hasard.*

| Motif | Marché | Événements | Mouvement à 5 b. | Sens juste | Retour à la moyenne (réel / placebo) | Stratégie hors échantillon, frais 0,02 % | Jumeau au hasard | Frais 0,05 % |
|---|---|---|---|---|---|---|---|---|
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 1165 | -0.069 (t -1.3) | 53.2 % | 37.3 % / 37.9 % | 327 · 59 % · -0.031 R · t 0.06 | 340 · 57 % · -0.060 R · t -1.15 | 327 · 59 % · -0.052 R · t -0.32 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 4210 | -0.060 (t -2.3) | 52.8 % | 40.8 % / 41.5 % | 1251 · 59 % · -0.042 R · t -1.45 | 1293 · 58 % · -0.048 R · t -1.22 | 1251 · 57 % · -0.088 R · t -3.03 |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 4178 | -0.025 (t -1.0) | 53.9 % | 40.7 % / 40.3 % | 1236 · 59 % · -0.040 R · t -1.24 | 1265 · 58 % · -0.038 R · t -1.50 | 1236 · 58 % · -0.070 R · t -2.28 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 14795 | +0.001 (t 0.1) | 53.8 % | 40.8 % / 40.8 % | 5064 · 57 % · -0.084 R · t -5.39 | 5197 · 57 % · -0.086 R · t -5.10 | 5064 · 54 % · -0.186 R · t -11.90 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 24808 | +0.008 (t 0.7) | 52.8 % | 38.0 % / 38.4 % | 14973 · 54 % · -0.140 R · t -13.07 | 15232 · 54 % · -0.146 R · t -13.18 | 14973 · 46 % · -0.351 R · t -31.70 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 15478 | +0.010 (t 0.5) | 51.6 % | 34.0 % / 34.7 % | 15283 · 47 % · -0.344 R · t -24.08 | 15478 · 46 % · -0.342 R · t -24.22 | 15283 · 29 % · -0.876 R · t -60.54 |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 763 | +0.007 (t 0.1) | 47.8 % | — | 194 · 51 % · +0.001 R · t 0.63 | 194 · 54 % · +0.029 R · t 0.77 | 194 · 51 % · -0.024 R · t 0.30 |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 2646 | -0.026 (t -0.8) | 47.7 % | — | 755 · 50 % · -0.025 R · t -2.02 | 755 · 51 % · -0.017 R · t -0.60 | 755 · 50 % · -0.082 R · t -3.33 |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 2564 | +0.074 (t 2.1) | 49.1 % | — | 747 · 48 % · -0.045 R · t -2.65 | 747 · 48 % · -0.060 R · t -1.29 | 747 · 48 % · -0.082 R · t -3.54 |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 8870 | -0.025 (t -1.4) | 47.2 % | — | 2840 · 49 % · -0.089 R · t -4.23 | 2840 · 50 % · -0.089 R · t -2.81 | 2840 · 47 % · -0.213 R · t -9.22 |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 12473 | -0.020 (t -1.2) | 48.2 % | — | 7780 · 49 % · -0.158 R · t -9.35 | 7780 · 49 % · -0.180 R · t -12.12 | 7780 · 46 % · -0.388 R · t -23.15 |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 5707 | +0.048 (t 1.7) | 49.9 % | — | 5707 · 49 % · -0.300 R · t -16.37 | 5707 · 49 % · -0.311 R · t -14.69 | 5707 · 34 % · -0.755 R · t -38.80 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 1164 | -0.316 (t -5.0) | 49.1 % | 32.0 % / 34.0 % | 339 · 48 % · -0.035 R · t -0.41 | 339 · 43 % · -0.131 R · t -2.55 | 339 · 48 % · -0.063 R · t -0.84 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 4210 | -0.089 (t -2.8) | 54.1 % | 34.6 % / 34.6 % | 1292 · 48 % · -0.067 R · t -1.84 | 1292 · 48 % · -0.062 R · t -2.24 | 1292 · 47 % · -0.130 R · t -3.49 |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 4178 | -0.086 (t -2.9) | 54.0 % | 32.9 % / 33.7 % | 1265 · 49 % · -0.070 R · t -1.90 | 1265 · 48 % · -0.061 R · t -2.15 | 1265 · 49 % · -0.110 R · t -3.04 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 14795 | +0.005 (t 0.3) | 56.5 % | 34.5 % / 34.0 % | 5197 · 48 % · -0.101 R · t -4.16 | 5197 · 47 % · -0.104 R · t -4.99 | 5197 · 47 % · -0.251 R · t -11.01 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 24808 | +0.048 (t 3.3) | 55.9 % | 32.0 % / 31.9 % | 15232 · 45 % · -0.191 R · t -12.30 | 15232 · 44 % · -0.202 R · t -12.76 | 15232 · 41 % · -0.505 R · t -32.59 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 15478 | -0.016 (t -0.8) | 51.4 % | 29.1 % / 29.8 % | 15478 · 39 % · -0.483 R · t -23.48 | 15478 · 39 % · -0.477 R · t -23.20 | 15478 · 30 % · -1.268 R · t -63.76 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 1164 | +0.316 (t 5.0) | 50.9 % | — | 339 · 56 % · -0.014 R · t -0.31 | 339 · 56 % · -0.013 R · t 0.32 | 339 · 55 % · -0.032 R · t -0.69 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 4210 | +0.089 (t 2.8) | 45.9 % | — | 1292 · 54 % · -0.019 R · t -0.44 | 1292 · 55 % · -0.011 R · t -0.46 | 1292 · 54 % · -0.060 R · t -1.92 |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 4178 | +0.086 (t 2.9) | 46.0 % | — | 1265 · 55 % · +0.007 R · t 0.44 | 1265 · 54 % · -0.031 R · t -0.91 | 1265 · 54 % · -0.020 R · t -0.58 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 14795 | -0.005 (t -0.3) | 43.5 % | — | 5197 · 53 % · -0.078 R · t -5.53 | 5197 · 53 % · -0.087 R · t -6.06 | 5197 · 52 % · -0.172 R · t -11.47 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 24808 | -0.048 (t -3.3) | 44.1 % | — | 15232 · 53 % · -0.146 R · t -14.33 | 15232 · 54 % · -0.133 R · t -12.95 | 15232 · 49 % · -0.332 R · t -32.18 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 15478 | +0.016 (t 0.8) | 48.6 % | — | 15478 · 52 % · -0.291 R · t -27.73 | 15478 · 53 % · -0.283 R · t -25.63 | 15478 · 31 % · -0.701 R · t -64.75 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 178 | +0.198 (t 1.5) | 54.5 % | — | 48 · 54 % · -0.099 R · t -0.83 | 48 · 58 % · -0.028 R · t 0.12 | 48 · 52 % · -0.120 R · t -1.00 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 645 | -0.071 (t -0.9) | 43.1 % | — | 190 · 56 % · +0.009 R · t 0.82 | 190 · 51 % · -0.077 R · t -1.37 | 190 · 55 % · -0.052 R · t -0.02 |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 580 | +0.017 (t 0.2) | 49.5 % | — | 169 · 56 % · +0.034 R · t -0.01 | 169 · 56 % · -0.015 R · t -0.12 | 169 · 56 % · -0.004 R · t -0.47 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 2073 | -0.026 (t -0.5) | 42.8 % | — | 727 · 50 % · -0.139 R · t -3.98 | 727 · 54 % · -0.098 R · t -1.64 | 727 · 48 % · -0.267 R · t -6.90 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 3554 | -0.057 (t -1.5) | 45.5 % | — | 2174 · 53 % · -0.179 R · t -6.36 | 2174 · 54 % · -0.156 R · t -6.36 | 2174 · 48 % · -0.419 R · t -15.59 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 2232 | +0.096 (t 1.6) | 51.3 % | — | 2232 · 51 % · -0.331 R · t -13.02 | 2232 · 51 % · -0.338 R · t -11.36 | 2232 · 26 % · -0.830 R · t -30.44 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 451 | +0.245 (t 3.3) | 55.7 % | — | 140 · 64 % · +0.100 R · t 1.90 | 140 · 55 % · -0.046 R · t -1.21 | 140 · 64 % · +0.087 R · t 1.68 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 1956 | +0.059 (t 1.6) | 50.4 % | — | 569 · 57 % · -0.022 R · t -0.86 | 569 · 59 % · +0.037 R · t 1.36 | 569 · 56 % · -0.057 R · t -1.80 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 2036 | +0.094 (t 2.6) | 49.7 % | — | 624 · 58 % · +0.029 R · t 2.01 | 624 · 54 % · -0.036 R · t -0.95 | 624 · 57 % · +0.006 R · t 1.24 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 7861 | +0.034 (t 1.9) | 50.2 % | — | 2615 · 54 % · -0.059 R · t -3.43 | 2615 · 52 % · -0.081 R · t -5.11 | 2615 · 52 % · -0.138 R · t -7.72 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 13199 | +0.031 (t 2.0) | 50.8 % | — | 7785 · 56 % · -0.083 R · t -7.09 | 7785 · 55 % · -0.101 R · t -9.31 | 7785 · 50 % · -0.234 R · t -20.17 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 7741 | +0.045 (t 1.8) | 52.2 % | — | 7741 · 54 % · -0.217 R · t -17.01 | 7741 · 53 % · -0.227 R · t -19.00 | 7741 · 34 % · -0.522 R · t -41.86 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 557 | -0.431 (t -4.3) | 47.0 % | 22.3 % / 26.7 % | 158 · 44 % · +0.042 R · t 0.21 | 158 · 35 % · -0.143 R · t -1.31 | 158 · 44 % · +0.015 R · t -0.03 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 1912 | -0.168 (t -3.4) | 52.4 % | 24.8 % / 26.2 % | 560 · 40 % · -0.142 R · t -2.85 | 560 · 41 % · -0.083 R · t -1.89 | 560 · 39 % · -0.201 R · t -3.80 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 1929 | -0.139 (t -3.0) | 53.1 % | 24.9 % / 27.4 % | 610 · 45 % · -0.055 R · t -1.43 | 610 · 44 % · -0.032 R · t -0.21 | 610 · 45 % · -0.092 R · t -2.13 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 6292 | -0.004 (t -0.1) | 55.7 % | 26.8 % / 27.2 % | 2219 · 42 % · -0.099 R · t -3.08 | 2219 · 42 % · -0.096 R · t -1.89 | 2219 · 41 % · -0.238 R · t -6.85 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 10808 | +0.044 (t 1.8) | 57.2 % | 25.9 % / 25.5 % | 6559 · 40 % · -0.196 R · t -8.05 | 6559 · 38 % · -0.235 R · t -9.04 | 6559 · 38 % · -0.505 R · t -19.77 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 7486 | -0.000 (t -0.0) | 53.2 % | 24.7 % / 24.8 % | 7486 · 35 % · -0.515 R · t -15.00 | 7486 · 34 % · -0.531 R · t -15.80 | 7486 · 28 % · -1.360 R · t -40.89 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 394 | -0.247 (t -2.3) | 51.0 % | 23.0 % / 27.3 % | 93 · 43 % · -0.124 R · t -0.52 | 93 · 49 % · +0.057 R · t 0.67 | 93 · 42 % · -0.149 R · t -0.70 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 1264 | -0.144 (t -2.5) | 53.1 % | 24.4 % / 26.9 % | 402 · 46 % · -0.060 R · t -1.00 | 402 · 45 % · -0.034 R · t -0.50 | 402 · 45 % · -0.113 R · t -1.78 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 1241 | -0.124 (t -2.4) | 52.9 % | 26.7 % / 27.7 % | 391 · 51 % · -0.005 R · t 0.74 | 391 · 43 % · -0.101 R · t -1.23 | 391 · 51 % · -0.038 R · t 0.23 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 3770 | +0.027 (t 0.8) | 55.3 % | 27.9 % / 26.6 % | 1333 · 46 % · -0.069 R · t -1.49 | 1333 · 43 % · -0.102 R · t -2.49 | 1333 · 44 % · -0.185 R · t -4.25 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 5895 | +0.063 (t 2.0) | 57.8 % | 25.8 % / 25.9 % | 3680 · 43 % · -0.153 R · t -5.32 | 3680 · 42 % · -0.174 R · t -5.28 | 3680 · 40 % · -0.413 R · t -12.86 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 3873 | +0.051 (t 1.2) | 53.4 % | 24.9 % / 24.8 % | 3873 · 37 % · -0.428 R · t -7.67 | 3873 · 37 % · -0.419 R · t -7.90 | 3873 · 30 % · -1.162 R · t -23.38 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 1186 | -0.046 (t -0.9) | 54.2 % | 48.2 % / 51.2 % | 298 · 56 % · -0.154 R · t -3.56 | 322 · 65 % · -0.056 R · t -1.52 | 298 · 56 % · -0.178 R · t -4.06 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 4591 | -0.061 (t -2.2) | 53.8 % | 51.5 % / 52.4 % | 1214 · 64 % · -0.037 R · t -0.74 | 1282 · 63 % · -0.049 R · t -2.37 | 1214 · 61 % · -0.091 R · t -2.66 |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 4523 | -0.062 (t -2.2) | 53.3 % | 50.1 % / 50.0 % | 1350 · 64 % · -0.042 R · t -0.78 | 1420 · 66 % · -0.017 R · t -0.63 | 1350 · 62 % · -0.078 R · t -2.21 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 14820 | -0.053 (t -3.5) | 52.8 % | 48.3 % / 49.3 % | 4479 · 60 % · -0.095 R · t -5.72 | 4687 · 60 % · -0.091 R · t -6.20 | 4479 · 54 % · -0.219 R · t -13.31 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20456 | +0.027 (t 2.0) | 52.8 % | 43.8 % / 44.6 % | 11965 · 56 % · -0.162 R · t -14.13 | 12330 · 55 % · -0.166 R · t -16.01 | 11965 · 43 % · -0.394 R · t -34.60 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 8502 | +0.093 (t 4.0) | 51.8 % | 40.5 % / 40.1 % | 8265 · 49 % · -0.283 R · t -19.50 | 8502 · 48 % · -0.282 R · t -19.09 | 8265 · 29 % · -0.732 R · t -49.36 |

## Sortie au temps (sans stop ni objectif), frais 0,02 % par côté : calibration / hors échantillon

*Espérance en R = en ATR au moment de l’entrée.*

| Motif | Marché | Bandes | 5 bougies : calibration | 5 bougies : hors échantillon | 10 bougies : calibration | 10 bougies : hors échantillon |
|---|---|---|---|---|---|---|
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 20 × 2 | 648 · 51 % · -0.150 R · t -1.09 | 267 · 52 % · -0.089 R · t -0.21 | 546 · 51 % · -0.200 R · t -0.74 | 214 · 53 % · -0.066 R · t 0.21 |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 20 × 2 | 481 · 49 % · +0.018 R · t 0.67 | 164 · 43 % · -0.070 R · t -0.36 | 417 · 48 % · -0.022 R · t 0.26 | 140 · 46 % · -0.009 R · t 0.32 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 20 × 2 | 636 · 46 % · -0.490 R · t -4.78 | 270 · 54 % · +0.069 R · t 1.26 | 540 · 49 % · -0.528 R · t -3.18 | 213 · 53 % · -0.121 R · t -0.33 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 20 × 2 | 636 · 52 % · +0.437 R · t 4.26 | 270 · 44 % · -0.136 R · t -1.89 | 540 · 50 % · +0.475 R · t 2.81 | 213 · 45 % · +0.052 R · t -0.03 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 20 × 2 | 114 · 56 % · +0.391 R · t 2.38 | 38 · 45 % · -0.187 R · t -1.00 | 113 · 54 % · +0.332 R · t 1.29 | 38 · 45 % · -0.501 R · t -1.29 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 20 × 2 | 236 · 53 % · +0.237 R · t 2.21 | 110 · 57 % · +0.223 R · t 1.29 | 203 · 51 % · +0.207 R · t 0.92 | 93 · 55 % · +0.393 R · t 1.63 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 20 × 2 | 336 · 42 % · -0.727 R · t -4.57 | 129 · 52 % · -0.025 R · t 0.01 | 313 · 45 % · -0.708 R · t -3.03 | 124 · 56 % · +0.024 R · t 0.73 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 20 × 2 | 287 · 49 % · -0.351 R · t -2.38 | 92 · 52 % · +0.006 R · t 0.23 | 281 · 48 % · -0.429 R · t -1.95 | 90 · 53 % · -0.165 R · t -0.19 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 20 × 2 | 651 · 53 % · -0.123 R · t -1.30 | 248 · 53 % · -0.073 R · t -0.90 | 541 · 51 % · -0.323 R · t -2.00 | 201 · 54 % · -0.115 R · t -0.98 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 20 × 2.5 | 508 · 50 % · -0.238 R · t -1.99 | 204 · 56 % · -0.013 R · t 0.51 | 432 · 54 % · -0.285 R · t -0.97 | 168 · 57 % · -0.153 R · t -0.18 |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 20 × 2.5 | 481 · 49 % · +0.018 R · t 0.67 | 164 · 43 % · -0.070 R · t -0.36 | 417 · 48 % · -0.022 R · t 0.26 | 140 · 46 % · -0.009 R · t 0.32 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 20 × 2.5 | 394 · 41 % · -0.618 R · t -4.73 | 148 · 49 % · -0.064 R · t -0.46 | 371 · 47 % · -0.598 R · t -3.34 | 140 · 53 % · -0.152 R · t -0.13 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 20 × 2.5 | 394 · 58 % · +0.561 R · t 4.33 | 148 · 50 % · -0.003 R · t 0.01 | 371 · 52 % · +0.541 R · t 3.03 | 140 · 46 % · +0.084 R · t -0.16 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 20 × 2.5 | 402 · 48 % · -0.139 R · t -1.96 | 149 · 50 % · -0.052 R · t -0.03 | 371 · 47 % · -0.249 R · t -2.00 | 141 · 52 % · -0.283 R · t -0.53 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 20 × 2.5 | 159 · 40 % · -0.813 R · t -4.34 | 47 · 49 % · +0.135 R · t 0.68 | 155 · 48 % · -0.643 R · t -2.62 | 45 · 56 % · -0.156 R · t 0.22 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 20 × 2.5 | 92 · 57 % · +0.355 R · t 2.13 | 32 · 56 % · +0.012 R · t 0.02 | 92 · 50 % · +0.107 R · t 0.49 | 32 · 56 % · +0.149 R · t 0.05 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 20 × 2.5 | 76 · 46 % · -0.503 R · t -2.04 | 16 · 50 % · -0.121 R · t 0.11 | 76 · 47 % · -0.458 R · t -1.57 | 16 · 31 % · -1.433 R · t -1.55 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 20 × 2.5 | 150 · 51 % · +0.191 R · t 1.74 | 46 · 52 % · -0.038 R · t -0.33 | 126 · 49 % · +0.205 R · t 0.51 | 41 · 54 % · -0.269 R · t -1.09 |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 20 × 3 | 481 · 49 % · +0.018 R · t 0.67 | 164 · 43 % · -0.070 R · t -0.36 | 417 · 48 % · -0.022 R · t 0.26 | 140 · 46 % · -0.009 R · t 0.32 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 20 × 3 | 365 · 46 % · -0.519 R · t -3.33 | 134 · 52 % · -0.042 R · t -0.05 | 327 · 50 % · -0.504 R · t -2.24 | 122 · 50 % · -0.233 R · t -0.68 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 20 × 3 | 198 · 40 % · -0.720 R · t -4.02 | 55 · 47 % · +0.069 R · t 0.43 | 193 · 47 % · -0.661 R · t -2.96 | 53 · 55 % · +0.032 R · t 0.46 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 20 × 3 | 198 · 59 % · +0.663 R · t 3.75 | 55 · 51 % · -0.143 R · t -0.72 | 193 · 53 % · +0.603 R · t 2.73 | 53 · 45 % · -0.107 R · t -0.61 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 20 × 3 | 49 · 43 % · -0.988 R · t -2.59 | 16 · 31 % · -0.467 R · t -0.46 | 49 · 49 % · -0.944 R · t -1.89 | 16 · 44 % · -1.036 R · t -0.61 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 20 × 3 | 63 · 46 % · +0.089 R · t 0.82 | 19 · 53 % · -0.207 R · t -0.69 | 63 · 41 % · -0.436 R · t -1.12 | 19 · 47 % · -0.531 R · t -0.92 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 20 × 3 | 199 · 48 % · -0.145 R · t -1.36 | 55 · 51 % · +0.043 R · t 0.50 | 193 · 49 % · -0.353 R · t -2.18 | 53 · 55 % · -0.394 R · t -0.27 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 20 × 3 | 7 · 43 % · -0.369 R · t -0.65 | — | 7 · 57 % · +0.116 R · t -0.43 | — |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 20 × 3 | 63 · 52 % · +0.106 R · t 0.24 | 17 · 41 % · -0.351 R · t -0.89 | 49 · 49 % · +0.158 R · t 0.04 | 16 · 31 % · -0.670 R · t -1.36 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 20 × 2 | 2445 · 52 % · -0.108 R · t -1.58 | 979 · 51 % · -0.101 R · t -0.99 | 1920 · 52 % · -0.079 R · t -0.51 | 787 · 53 % · -0.022 R · t -0.19 |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 20 × 2 | 1578 · 45 % · -0.063 R · t -1.95 | 644 · 46 % · -0.178 R · t -2.89 | 1374 · 44 % · -0.078 R · t -1.53 | 583 · 44 % · -0.211 R · t -2.14 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 20 × 2 | 2307 · 54 % · -0.161 R · t -2.23 | 998 · 49 % · -0.136 R · t -1.77 | 1963 · 53 % · -0.194 R · t -1.65 | 841 · 51 % · -0.117 R · t -0.91 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 20 × 2 | 2307 · 43 % · +0.044 R · t 0.01 | 998 · 47 % · -0.017 R · t -0.20 | 1963 · 44 % · +0.076 R · t 0.20 | 841 · 47 % · -0.037 R · t -0.54 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 20 × 2 | 1169 · 49 % · -0.290 R · t -2.31 | 498 · 50 % · -0.158 R · t -1.42 | 1096 · 48 % · -0.334 R · t -2.28 | 468 · 51 % · -0.128 R · t -0.45 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 20 × 2 | 850 · 50 % · -0.301 R · t -3.94 | 396 · 53 % · +0.004 R · t -0.01 | 826 · 49 % · -0.358 R · t -3.48 | 381 · 52 % · -0.069 R · t -0.18 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 20 × 2 | 2333 · 51 % · -0.142 R · t -3.42 | 1019 · 48 % · -0.085 R · t -1.66 | 1963 · 50 % · -0.110 R · t -1.25 | 845 · 49 % · -0.131 R · t -1.48 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 20 × 2 | 370 · 38 % · -0.124 R · t -1.06 | 152 · 45 % · -0.140 R · t -0.31 | 361 · 38 % · -0.212 R · t -1.01 | 150 · 47 % · -0.122 R · t -0.36 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 20 × 2 | 1066 · 46 % · -0.002 R · t -0.03 | 446 · 49 % · -0.048 R · t -0.39 | 890 · 50 % · +0.136 R · t 1.96 | 379 · 50 % · -0.070 R · t -0.79 |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 20 × 2.5 | 1578 · 45 % · -0.063 R · t -1.95 | 644 · 46 % · -0.178 R · t -2.89 | 1374 · 44 % · -0.078 R · t -1.53 | 583 · 44 % · -0.211 R · t -2.14 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 20 × 2.5 | 1957 · 54 % · -0.099 R · t -1.85 | 757 · 48 % · -0.085 R · t -0.86 | 1620 · 54 % · -0.094 R · t -0.88 | 647 · 51 % · +0.018 R · t 0.32 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 20 × 2.5 | 1402 · 49 % · -0.262 R · t -3.33 | 573 · 48 % · -0.122 R · t -1.25 | 1313 · 51 % · -0.265 R · t -2.54 | 533 · 52 % · -0.083 R · t -0.53 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 20 × 2.5 | 1402 · 47 % · +0.145 R · t 1.67 | 573 · 46 % · -0.032 R · t -0.18 | 1313 · 47 % · +0.148 R · t 1.37 | 533 · 46 % · -0.070 R · t -0.60 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 20 × 2.5 | 570 · 46 % · -0.320 R · t -2.70 | 228 · 50 % · -0.087 R · t -0.88 | 557 · 45 % · -0.435 R · t -2.69 | 223 · 50 % · -0.129 R · t -0.50 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 20 × 2.5 | 1403 · 48 % · -0.233 R · t -4.35 | 575 · 50 % · +0.014 R · t 0.00 | 1315 · 48 % · -0.201 R · t -2.43 | 537 · 51 % · -0.100 R · t -1.00 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 20 × 2.5 | 636 · 46 % · +0.112 R · t 0.87 | 237 · 51 % · +0.119 R · t 1.25 | 538 · 51 % · +0.238 R · t 1.84 | 207 · 46 % · -0.065 R · t -0.28 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 20 × 2.5 | 271 · 38 % · -0.119 R · t -0.88 | 112 · 44 % · -0.187 R · t -0.51 | 271 · 38 % · -0.195 R · t -0.92 | 112 · 48 % · -0.076 R · t -0.24 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 20 × 2.5 | 234 · 53 % · -0.311 R · t -2.39 | 93 · 51 % · +0.022 R · t 0.37 | 234 · 51 % · -0.299 R · t -1.84 | 93 · 55 % · +0.080 R · t 0.27 |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 20 × 3 | 1578 · 45 % · -0.063 R · t -1.95 | 644 · 46 % · -0.178 R · t -2.89 | 1374 · 44 % · -0.078 R · t -1.53 | 583 · 44 % · -0.211 R · t -2.14 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 20 × 3 | 729 · 48 % · -0.287 R · t -2.70 | 268 · 49 % · -0.116 R · t -0.79 | 711 · 48 % · -0.329 R · t -2.20 | 263 · 51 % · -0.108 R · t -0.48 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 20 × 3 | 729 · 49 % · +0.170 R · t 1.52 | 268 · 46 % · -0.031 R · t -0.20 | 711 · 49 % · +0.212 R · t 1.37 | 263 · 47 % · -0.039 R · t -0.26 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 20 × 3 | 203 · 39 % · -0.410 R · t -2.72 | 59 · 44 % · -0.591 R · t -1.71 | 203 · 44 % · -0.647 R · t -2.64 | 59 · 41 % · -0.810 R · t -1.67 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 20 × 3 | 730 · 47 % · -0.264 R · t -3.26 | 268 · 53 % · +0.025 R · t 0.30 | 712 · 48 % · -0.325 R · t -2.44 | 263 · 50 % · -0.092 R · t -0.47 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 20 × 3 | 271 · 49 % · +0.141 R · t 1.18 | 84 · 50 % · -0.123 R · t 0.27 | 233 · 52 % · +0.103 R · t 0.45 | 76 · 46 % · -0.258 R · t 0.07 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 20 × 3 | 1506 · 53 % · -0.177 R · t -2.25 | 525 · 47 % · -0.146 R · t -2.03 | 1311 · 53 % · -0.168 R · t -1.61 | 479 · 52 % · +0.060 R · t 0.24 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 20 × 3 | 160 · 41 % · -0.102 R · t -0.77 | 50 · 40 % · -0.043 R · t 0.72 | 160 · 43 % · -0.185 R · t -0.55 | 50 · 48 % · -0.232 R · t 0.38 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 20 × 3 | 12 · 33 % · -0.224 R · t -0.96 | 4 · 75 % · +1.976 R · t 1.66 | 12 · 42 % · -0.462 R · t -1.45 | 4 · 100 % · +2.456 R · t 2.28 |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 20 × 2 | 1541 · 48 % · +0.050 R · t 1.51 | 652 · 45 % · -0.070 R · t -1.62 | 1349 · 46 % · +0.071 R · t 0.84 | 578 · 43 % · -0.003 R · t -1.04 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 20 × 2 | 1078 · 46 % · +0.038 R · t 0.53 | 478 · 50 % · +0.096 R · t 1.82 | 889 · 52 % · +0.024 R · t 0.04 | 410 · 48 % · -0.149 R · t -0.62 |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 20 × 2 | 2322 · 53 % · -0.144 R · t -1.65 | 1010 · 50 % · -0.139 R · t -2.08 | 1964 · 52 % · -0.211 R · t -2.10 | 843 · 53 % · -0.150 R · t -0.77 |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 20 × 2 | 2322 · 44 % · +0.054 R · t -0.08 | 1010 · 47 % · +0.039 R · t 0.69 | 1964 · 46 % · +0.120 R · t 0.92 | 843 · 44 % · +0.050 R · t -0.14 |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 20 × 2 | 2335 · 52 % · -0.082 R · t -2.13 | 1017 · 52 % · -0.046 R · t -0.78 | 1986 · 52 % · -0.117 R · t -1.79 | 851 · 54 % · -0.043 R · t -0.51 |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 20 × 2 | 2349 · 52 % · -0.117 R · t -1.70 | 1040 · 51 % · -0.121 R · t -1.31 | 1903 · 50 % · -0.195 R · t -2.01 | 838 · 51 % · -0.030 R · t -0.26 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 20 × 2 | 834 · 51 % · -0.201 R · t -2.77 | 384 · 53 % · -0.094 R · t -0.59 | 816 · 49 % · -0.308 R · t -3.14 | 370 · 54 % · -0.135 R · t -0.89 |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 20 × 2 | 341 · 51 % · +0.159 R · t 1.98 | 141 · 43 % · -0.416 R · t -2.07 | 340 · 47 % · +0.236 R · t 1.82 | 138 · 39 % · -0.243 R · t -0.47 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 20 × 2 | 1145 · 52 % · -0.217 R · t -2.73 | 531 · 50 % · -0.182 R · t -2.00 | 1093 · 50 % · -0.240 R · t -2.41 | 494 · 51 % · -0.256 R · t -1.52 |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 20 × 2.5 | 1541 · 48 % · +0.050 R · t 1.51 | 652 · 45 % · -0.070 R · t -1.62 | 1349 · 46 % · +0.071 R · t 0.84 | 578 · 43 % · -0.003 R · t -1.04 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 20 × 2.5 | 566 · 49 % · +0.227 R · t 2.56 | 288 · 51 % · +0.043 R · t 0.60 | 477 · 54 % · +0.423 R · t 3.15 | 247 · 47 % · -0.141 R · t -0.28 |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 20 × 2.5 | 1378 · 50 % · -0.231 R · t -3.35 | 620 · 51 % · -0.099 R · t -1.11 | 1292 · 49 % · -0.248 R · t -2.85 | 570 · 53 % · -0.152 R · t -0.75 |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 20 × 2.5 | 1378 · 48 % · +0.139 R · t 1.96 | 620 · 46 % · +0.000 R · t 0.02 | 1292 · 49 % · +0.156 R · t 1.87 | 570 · 44 % · +0.052 R · t 0.03 |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 20 × 2.5 | 1384 · 49 % · -0.135 R · t -2.74 | 620 · 51 % · -0.127 R · t -1.84 | 1292 · 49 % · -0.168 R · t -2.72 | 572 · 52 % · -0.187 R · t -1.40 |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 20 × 2.5 | 1900 · 54 % · -0.068 R · t 0.10 | 829 · 50 % · -0.199 R · t -2.46 | 1586 · 53 % · -0.114 R · t -0.78 | 723 · 52 % · -0.155 R · t -1.24 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 20 × 2.5 | 528 · 46 % · -0.393 R · t -3.81 | 211 · 50 % · -0.204 R · t -1.46 | 519 · 45 % · -0.606 R · t -4.64 | 209 · 52 % · -0.428 R · t -1.50 |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 20 × 2.5 | 249 · 51 % · +0.154 R · t 2.01 | 94 · 37 % · -0.487 R · t -2.21 | 249 · 49 % · +0.150 R · t 1.47 | 94 · 39 % · -0.364 R · t -0.57 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 20 × 2.5 | 173 · 51 % · -0.232 R · t -1.37 | 88 · 41 % · -0.446 R · t -1.96 | 172 · 41 % · -0.508 R · t -2.76 | 88 · 48 % · -0.537 R · t -1.73 |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 20 × 3 | 1541 · 48 % · +0.050 R · t 1.51 | 652 · 45 % · -0.070 R · t -1.62 | 1349 · 46 % · +0.071 R · t 0.84 | 578 · 43 % · -0.003 R · t -1.04 |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 20 × 3 | 1400 · 52 % · -0.104 R · t -1.15 | 634 · 51 % · -0.050 R · t -0.55 | 1233 · 52 % · -0.135 R · t -1.65 | 561 · 55 % · -0.060 R · t -0.30 |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 20 × 3 | 651 · 49 % · -0.292 R · t -3.27 | 266 · 50 % · -0.211 R · t -1.73 | 637 · 46 % · -0.471 R · t -3.99 | 264 · 51 % · -0.375 R · t -1.55 |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 20 × 3 | 651 · 49 % · +0.197 R · t 2.22 | 266 · 48 % · +0.110 R · t 1.04 | 637 · 53 % · +0.375 R · t 3.27 | 264 · 47 % · +0.273 R · t 1.05 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 20 × 3 | 172 · 46 % · -0.444 R · t -1.75 | 80 · 51 % · +0.012 R · t -0.50 | 168 · 40 % · -0.917 R · t -3.33 | 80 · 49 % · -0.303 R · t -1.05 |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 20 × 3 | 143 · 49 % · +0.131 R · t 1.35 | 45 · 36 % · -0.432 R · t -0.97 | 143 · 47 % · -0.042 R · t 0.28 | 45 · 42 % · -0.338 R · t -0.48 |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 20 × 3 | 651 · 49 % · -0.191 R · t -2.47 | 266 · 50 % · -0.194 R · t -1.98 | 637 · 46 % · -0.358 R · t -3.78 | 263 · 52 % · -0.349 R · t -1.61 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 20 × 3 | 237 · 46 % · +0.063 R · t 0.53 | 105 · 48 % · -0.099 R · t 0.12 | 198 · 51 % · +0.124 R · t 0.61 | 89 · 48 % · -0.210 R · t 0.15 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 20 × 3 | 15 · 60 % · +0.101 R · t 0.72 | 3 · 33 % · +0.498 R · t 0.71 | 15 · 40 % · -0.157 R · t -0.07 | 3 · 67 % · +2.170 R · t 1.39 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 20 × 2 | 3953 · 45 % · -0.075 R · t -0.63 | 1982 · 44 % · -0.171 R · t -3.88 | 3296 · 46 % · -0.068 R · t -0.25 | 1673 · 48 % · -0.167 R · t -2.88 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 20 × 2 | 7715 · 49 % · -0.205 R · t -5.45 | 3673 · 47 % · -0.178 R · t -4.18 | 6202 · 51 % · -0.195 R · t -3.88 | 2998 · 49 % · -0.198 R · t -3.24 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 20 × 2 | 7473 · 53 % · -0.128 R · t -2.45 | 3968 · 49 % · -0.206 R · t -4.22 | 6230 · 55 % · -0.109 R · t -1.09 | 3331 · 51 % · -0.175 R · t -1.68 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 20 × 2 | 7473 · 39 % · -0.139 R · t -5.05 | 3968 · 42 % · -0.145 R · t -3.35 | 6230 · 40 % · -0.158 R · t -4.21 | 3331 · 43 % · -0.180 R · t -3.54 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 20 × 2 | 7503 · 50 % · -0.127 R · t -4.21 | 4046 · 46 % · -0.180 R · t -4.17 | 6331 · 52 % · -0.089 R · t -2.10 | 3366 · 48 % · -0.206 R · t -2.46 |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 20 × 2 | 5092 · 42 % · -0.149 R · t -5.16 | 2428 · 45 % · -0.180 R · t -4.11 | 4433 · 41 % · -0.163 R · t -4.09 | 2144 · 44 % · -0.157 R · t -2.58 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 20 × 2 | 3550 · 54 % · -0.104 R · t -0.70 | 1905 · 50 % · -0.214 R · t -2.20 | 3323 · 55 % · -0.129 R · t -0.94 | 1777 · 50 % · -0.219 R · t -1.66 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 20 × 2 | 2394 · 53 % · -0.090 R · t -0.19 | 1308 · 50 % · -0.119 R · t -1.18 | 2305 · 52 % · -0.201 R · t -1.78 | 1266 · 49 % · -0.153 R · t -0.89 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 20 × 2 | 1104 · 38 % · -0.230 R · t -3.00 | 583 · 38 % · -0.246 R · t -2.01 | 1077 · 40 % · -0.165 R · t -1.57 | 570 · 41 % · -0.257 R · t -1.42 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 20 × 2.5 | 6048 · 50 % · -0.213 R · t -5.23 | 2830 · 47 % · -0.225 R · t -4.22 | 5027 · 51 % · -0.196 R · t -3.18 | 2414 · 48 % · -0.261 R · t -3.15 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 20 × 2.5 | 4210 · 54 % · -0.103 R · t -0.97 | 2087 · 51 % · -0.196 R · t -2.11 | 3919 · 55 % · -0.106 R · t -0.10 | 1926 · 50 % · -0.216 R · t -1.52 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 20 × 2.5 | 4210 · 40 % · -0.157 R · t -4.26 | 2087 · 41 % · -0.148 R · t -2.70 | 3919 · 40 % · -0.155 R · t -3.74 | 1926 · 44 % · -0.130 R · t -2.08 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 20 × 2.5 | 4223 · 50 % · -0.105 R · t -1.42 | 2099 · 47 % · -0.195 R · t -3.07 | 3926 · 53 % · -0.094 R · t -0.75 | 1938 · 47 % · -0.248 R · t -1.99 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 20 × 2.5 | 2148 · 45 % · -0.070 R · t -0.41 | 960 · 44 % · -0.109 R · t -1.17 | 1811 · 47 % · -0.084 R · t -0.50 | 809 · 49 % · +0.030 R · t 0.06 |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 20 × 2.5 | 5092 · 42 % · -0.149 R · t -5.16 | 2428 · 45 % · -0.180 R · t -4.11 | 4433 · 41 % · -0.163 R · t -4.09 | 2144 · 44 % · -0.157 R · t -2.58 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 20 × 2.5 | 1533 · 51 % · -0.173 R · t -1.62 | 766 · 49 % · -0.287 R · t -1.89 | 1499 · 52 % · -0.169 R · t -1.25 | 755 · 46 % · -0.427 R · t -2.44 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 20 × 2.5 | 549 · 47 % · -0.255 R · t -1.39 | 282 · 51 % · -0.254 R · t -0.82 | 544 · 49 % · -0.384 R · t -1.83 | 281 · 48 % · -0.557 R · t -2.05 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 20 × 2.5 | 731 · 37 % · -0.304 R · t -3.89 | 355 · 36 % · -0.265 R · t -1.41 | 728 · 41 % · -0.171 R · t -2.00 | 354 · 38 % · -0.329 R · t -1.29 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 20 × 3 | 4312 · 49 % · -0.220 R · t -4.29 | 1866 · 48 % · -0.260 R · t -3.80 | 3862 · 52 % · -0.177 R · t -2.05 | 1697 · 49 % · -0.255 R · t -2.30 |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 20 × 3 | 5092 · 42 % · -0.149 R · t -5.16 | 2428 · 45 % · -0.180 R · t -4.11 | 4433 · 41 % · -0.163 R · t -4.09 | 2144 · 44 % · -0.157 R · t -2.58 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 20 × 3 | 1832 · 53 % · -0.124 R · t -1.56 | 859 · 49 % · -0.310 R · t -2.21 | 1788 · 54 % · -0.123 R · t -0.94 | 846 · 47 % · -0.472 R · t -3.03 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 20 × 3 | 1832 · 41 % · -0.129 R · t -1.57 | 859 · 44 % · -0.020 R · t -0.58 | 1788 · 42 % · -0.132 R · t -1.34 | 846 · 48 % · +0.140 R · t 0.83 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 20 × 3 | 480 · 51 % · -0.174 R · t -0.39 | 222 · 45 % · -0.454 R · t -1.51 | 480 · 50 % · -0.077 R · t 0.19 | 222 · 43 % · -0.833 R · t -2.35 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 20 × 3 | 1838 · 52 % · -0.092 R · t -1.32 | 860 · 42 % · -0.317 R · t -3.17 | 1789 · 52 % · -0.136 R · t -1.71 | 846 · 43 % · -0.438 R · t -3.41 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 20 × 3 | 831 · 46 % · -0.057 R · t -0.01 | 323 · 45 % · -0.072 R · t -1.20 | 706 · 46 % · -0.131 R · t -0.57 | 271 · 51 % · +0.182 R · t 0.16 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 20 × 3 | 47 · 38 % · -0.865 R · t -1.30 | 22 · 45 % · -1.051 R · t -1.47 | 47 · 36 % · -1.962 R · t -3.00 | 22 · 41 % · -1.209 R · t -1.22 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 20 × 3 | 350 · 37 % · -0.286 R · t -2.03 | 161 · 39 % · -0.182 R · t -0.71 | 350 · 41 % · -0.183 R · t -0.96 | 161 · 40 % · -0.168 R · t -0.23 |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 20 × 2 | 4075 · 38 % · -0.386 R · t -10.24 | 6769 · 40 % · -0.363 R · t -11.04 | 3633 · 39 % · -0.336 R · t -5.81 | 5969 · 43 % · -0.330 R · t -7.62 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20 × 2 | 6536 · 45 % · -0.336 R · t -9.61 | 9973 · 43 % · -0.320 R · t -11.42 | 5397 · 47 % · -0.363 R · t -6.52 | 8284 · 45 % · -0.351 R · t -7.54 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 20 × 2 | 7396 · 48 % · -0.351 R · t -8.48 | 11860 · 46 % · -0.328 R · t -10.17 | 6196 · 49 % · -0.380 R · t -5.46 | 9983 · 48 % · -0.319 R · t -6.19 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 20 × 2 | 7396 · 34 % · -0.452 R · t -10.11 | 11860 · 37 % · -0.390 R · t -12.98 | 6196 · 37 % · -0.428 R · t -7.04 | 9983 · 40 % · -0.407 R · t -10.34 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 20 × 2 | 3622 · 50 % · -0.354 R · t -4.74 | 5661 · 48 % · -0.310 R · t -4.81 | 3342 · 51 % · -0.460 R · t -4.92 | 5261 · 50 % · -0.313 R · t -3.55 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 20 × 2 | 7454 · 43 % · -0.391 R · t -11.20 | 11961 · 44 % · -0.319 R · t -11.13 | 6251 · 46 % · -0.412 R · t -7.68 | 10070 · 46 % · -0.324 R · t -7.46 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 20 × 2 | 4092 · 39 % · -0.392 R · t -9.58 | 5973 · 42 % · -0.302 R · t -8.94 | 3421 · 42 % · -0.365 R · t -6.21 | 5013 · 45 % · -0.277 R · t -5.60 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 20 × 2 | 2182 · 52 % · -0.339 R · t -4.05 | 3622 · 49 % · -0.239 R · t -3.32 | 2115 · 51 % · -0.380 R · t -4.24 | 3504 · 49 % · -0.255 R · t -2.14 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 20 × 2 | 1134 · 33 % · -0.643 R · t -8.50 | 1781 · 37 % · -0.416 R · t -5.10 | 1112 · 35 % · -0.617 R · t -5.56 | 1739 · 41 % · -0.469 R · t -3.90 |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 20 × 2.5 | 4075 · 38 % · -0.386 R · t -10.24 | 6769 · 40 % · -0.363 R · t -11.04 | 3633 · 39 % · -0.336 R · t -5.81 | 5969 · 43 % · -0.330 R · t -7.62 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 20 × 2.5 | 3800 · 50 % · -0.316 R · t -4.34 | 5663 · 48 % · -0.329 R · t -5.70 | 3545 · 51 % · -0.402 R · t -4.45 | 5330 · 50 % · -0.318 R · t -3.76 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 20 × 2.5 | 3800 · 34 % · -0.456 R · t -6.84 | 5663 · 37 % · -0.375 R · t -8.20 | 3545 · 36 % · -0.380 R · t -4.03 | 5330 · 40 % · -0.393 R · t -6.81 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 20 × 2.5 | 3807 · 46 % · -0.405 R · t -6.79 | 5674 · 44 % · -0.374 R · t -8.18 | 3543 · 47 % · -0.474 R · t -6.09 | 5342 · 47 % · -0.339 R · t -5.39 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20 × 2.5 | 5168 · 47 % · -0.350 R · t -8.45 | 7066 · 45 % · -0.278 R · t -7.45 | 4442 · 48 % · -0.388 R · t -6.23 | 6224 · 47 % · -0.285 R · t -4.62 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 20 × 2.5 | 1425 · 54 % · -0.257 R · t -1.90 | 1940 · 49 % · -0.461 R · t -3.66 | 1399 · 53 % · -0.370 R · t -2.84 | 1904 · 49 % · -0.512 R · t -2.70 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 20 × 2.5 | 1967 · 41 % · -0.326 R · t -6.83 | 2444 · 43 % · -0.243 R · t -4.48 | 1666 · 44 % · -0.243 R · t -2.49 | 2092 · 45 % · -0.220 R · t -2.91 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 20 × 2.5 | 689 · 30 % · -0.700 R · t -6.78 | 1039 · 37 % · -0.432 R · t -3.60 | 688 · 36 % · -0.614 R · t -3.27 | 1038 · 41 % · -0.464 R · t -2.87 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 20 × 2.5 | 434 · 53 % · -0.227 R · t -1.54 | 638 · 51 % · -0.284 R · t -1.63 | 434 · 55 % · -0.245 R · t -1.49 | 638 · 51 % · -0.319 R · t -1.25 |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 20 × 3 | 4075 · 38 % · -0.386 R · t -10.24 | 6769 · 40 % · -0.363 R · t -11.04 | 3633 · 39 % · -0.336 R · t -5.81 | 5969 · 43 % · -0.330 R · t -7.62 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20 × 3 | 3489 · 47 % · -0.333 R · t -6.10 | 4154 · 46 % · -0.308 R · t -5.10 | 3153 · 49 % · -0.436 R · t -6.22 | 3884 · 50 % · -0.270 R · t -3.12 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 20 × 3 | 1448 · 52 % · -0.318 R · t -2.48 | 1873 · 48 % · -0.447 R · t -4.14 | 1429 · 51 % · -0.427 R · t -2.94 | 1840 · 48 % · -0.512 R · t -3.23 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 20 × 3 | 1448 · 35 % · -0.398 R · t -2.89 | 1873 · 39 % · -0.257 R · t -2.33 | 1429 · 38 % · -0.292 R · t -1.32 | 1840 · 42 % · -0.194 R · t -2.14 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 20 × 3 | 444 · 54 % · -0.457 R · t -1.29 | 518 · 50 % · -0.632 R · t -2.62 | 443 · 51 % · -0.536 R · t -1.24 | 517 · 48 % · -0.611 R · t -1.63 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 20 × 3 | 1450 · 45 % · -0.437 R · t -5.02 | 1871 · 46 % · -0.400 R · t -5.14 | 1429 · 48 % · -0.519 R · t -4.37 | 1841 · 46 % · -0.449 R · t -3.69 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 20 × 3 | 677 · 36 % · -0.457 R · t -6.44 | 676 · 41 % · -0.359 R · t -3.65 | 570 · 41 % · -0.400 R · t -2.86 | 585 · 42 % · -0.346 R · t -2.43 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 20 × 3 | 280 · 30 % · -0.822 R · t -4.41 | 402 · 36 % · -0.409 R · t -1.19 | 280 · 38 % · -0.547 R · t -1.44 | 402 · 41 % · -0.333 R · t -0.73 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 20 × 3 | 35 · 49 % · -0.341 R · t -0.85 | 54 · 56 % · -0.226 R · t -0.75 | 35 · 37 % · -0.179 R · t -0.28 | 54 · 54 % · -0.178 R · t -0.60 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 20 × 2 | — | 7266 · 39 % · -0.563 R · t -15.42 | — | 6320 · 43 % · -0.552 R · t -10.12 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 20 × 2 | — | 5966 · 37 % · -0.773 R · t -18.07 | — | 5095 · 40 % · -0.804 R · t -12.29 |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 20 × 2 | — | 5070 · 36 % · -0.658 R · t -15.94 | — | 4632 · 40 % · -0.653 R · t -11.44 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 20 × 2 | — | 12129 · 36 % · -0.890 R · t -25.20 | — | 10326 · 41 % · -0.854 R · t -15.26 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 20 × 2 | — | 12129 · 34 % · -0.814 R · t -24.40 | — | 10326 · 37 % · -0.859 R · t -17.94 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 20 × 2 | — | 6377 · 37 % · -0.948 R · t -16.07 | — | 5897 · 42 % · -0.931 R · t -10.29 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 20 × 2 | — | 1835 · 33 % · -0.967 R · t -12.79 | — | 1802 · 37 % · -0.974 R · t -9.77 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 20 × 2 | — | 12157 · 36 % · -0.817 R · t -24.47 | — | 10392 · 41 % · -0.814 R · t -15.79 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 20 × 2 | — | 3799 · 39 % · -0.809 R · t -10.63 | — | 3702 · 42 % · -0.809 R · t -7.87 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 20 × 2.5 | — | 4981 · 39 % · -0.598 R · t -12.70 | — | 4589 · 43 % · -0.606 R · t -8.53 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 20 × 2.5 | — | 2139 · 36 % · -0.721 R · t -10.14 | — | 1843 · 40 % · -0.788 R · t -7.59 |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 20 × 2.5 | — | 5070 · 36 % · -0.658 R · t -15.94 | — | 4632 · 40 % · -0.653 R · t -11.44 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 20 × 2.5 | — | 5276 · 38 % · -0.873 R · t -13.46 | — | 5025 · 42 % · -0.890 R · t -9.99 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 20 × 2.5 | — | 5276 · 33 % · -0.858 R · t -16.32 | — | 5025 · 37 % · -0.847 R · t -11.22 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 20 × 2.5 | — | 1928 · 41 % · -1.003 R · t -5.92 | — | 1883 · 43 % · -1.007 R · t -4.88 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 20 × 2.5 | — | 1081 · 33 % · -0.952 R · t -9.06 | — | 1079 · 38 % · -0.843 R · t -6.26 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 20 × 2.5 | — | 5290 · 36 % · -0.827 R · t -15.80 | — | 5026 · 41 % · -0.837 R · t -11.21 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 20 × 2.5 | — | 576 · 42 % · -0.676 R · t -2.32 | — | 575 · 46 % · -0.565 R · t -1.27 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 20 × 3 | — | 2498 · 40 % · -0.599 R · t -7.68 | — | 2398 · 45 % · -0.626 R · t -5.42 |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 20 × 3 | — | 5070 · 36 % · -0.658 R · t -15.94 | — | 4632 · 40 % · -0.653 R · t -11.44 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 20 × 3 | — | 1516 · 41 % · -0.835 R · t -4.85 | — | 1493 · 44 % · -0.798 R · t -3.91 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 20 × 3 | — | 1516 · 33 % · -0.956 R · t -8.76 | — | 1493 · 36 % · -0.986 R · t -6.27 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 20 × 3 | — | 378 · 34 % · -1.050 R · t -4.05 | — | 378 · 37 % · -1.065 R · t -3.58 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 20 × 3 | — | 1515 · 39 % · -0.832 R · t -6.86 | — | 1493 · 42 % · -0.753 R · t -4.73 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 20 × 3 | — | 394 · 40 % · -1.210 R · t -3.83 | — | 391 · 41 % · -1.289 R · t -3.82 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 20 × 3 | — | 525 · 38 % · -0.649 R · t -4.32 | — | 459 · 42 % · -0.726 R · t -4.31 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 20 × 3 | — | 22 · 59 % · +0.066 R · t 1.32 | — | 22 · 68 % · +1.066 R · t 1.96 |

## Détail : mouvement après l’événement selon l’horizon et la largeur des bandes

| Motif | Marché | Bandes | Événements | 1 b. | 3 b. | 5 b. | 10 b. | 20 b. |
|---|---|---|---|---|---|---|---|---|
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 20 × 2 | 1165 | -0.06 (t -2.6) | -0.08 (t -1.8) | -0.07 (t -1.3) | -0.13 (t -1.7) | -0.22 (t -1.9) |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 20 × 2 | 763 | +0.01 (t 0.5) | +0.05 (t 1.3) | +0.01 (t 0.1) | -0.03 (t -0.3) | -0.13 (t -1.0) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 20 × 2 | 1164 | -0.08 (t -3.0) | -0.22 (t -4.9) | -0.32 (t -5.0) | -0.38 (t -4.3) | -0.46 (t -3.8) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 20 × 2 | 1164 | +0.08 (t 3.0) | +0.22 (t 4.9) | +0.32 (t 5.0) | +0.38 (t 4.3) | +0.46 (t 3.8) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 20 × 2 | 178 | +0.03 (t 0.5) | +0.20 (t 2.2) | +0.20 (t 1.5) | +0.11 (t 0.5) | +0.11 (t 0.3) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 20 × 2 | 451 | +0.08 (t 2.0) | +0.16 (t 2.9) | +0.25 (t 3.3) | +0.23 (t 2.2) | +0.11 (t 0.7) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 20 × 2 | 557 | -0.15 (t -3.2) | -0.28 (t -3.9) | -0.43 (t -4.3) | -0.47 (t -3.5) | -0.46 (t -2.5) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 20 × 2 | 394 | -0.09 (t -2.2) | -0.28 (t -3.5) | -0.25 (t -2.3) | -0.37 (t -2.5) | -0.52 (t -2.5) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 20 × 2 | 1186 | -0.00 (t -0.1) | -0.00 (t -0.0) | -0.05 (t -0.9) | -0.12 (t -1.5) | -0.16 (t -1.4) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 20 × 2.5 | 935 | -0.06 (t -2.3) | -0.12 (t -2.6) | -0.17 (t -2.5) | -0.24 (t -2.6) | -0.34 (t -2.5) |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 20 × 2.5 | 763 | +0.01 (t 0.5) | +0.05 (t 1.3) | +0.01 (t 0.1) | -0.03 (t -0.3) | -0.13 (t -1.0) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 20 × 2.5 | 646 | -0.14 (t -3.3) | -0.29 (t -4.5) | -0.43 (t -4.7) | -0.44 (t -3.5) | -0.52 (t -3.0) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 20 × 2.5 | 646 | +0.14 (t 3.3) | +0.29 (t 4.5) | +0.43 (t 4.7) | +0.44 (t 3.5) | +0.52 (t 3.0) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 20 × 2.5 | 646 | -0.08 (t -2.6) | -0.11 (t -2.1) | -0.07 (t -1.0) | -0.22 (t -2.0) | -0.25 (t -1.5) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 20 × 2.5 | 227 | -0.15 (t -2.5) | -0.39 (t -3.6) | -0.53 (t -3.3) | -0.58 (t -2.7) | -0.96 (t -3.1) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 20 × 2.5 | 141 | -0.01 (t -0.2) | +0.22 (t 2.1) | +0.26 (t 1.6) | +0.04 (t 0.2) | +0.15 (t 0.4) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 20 × 2.5 | 92 | -0.16 (t -1.8) | -0.55 (t -2.7) | -0.41 (t -1.8) | -0.60 (t -2.1) | -0.90 (t -2.0) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 20 × 2.5 | 252 | +0.05 (t 1.1) | +0.02 (t 0.2) | +0.11 (t 1.1) | +0.13 (t 0.9) | -0.01 (t -0.0) |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 20 × 3 | 763 | +0.01 (t 0.5) | +0.05 (t 1.3) | +0.01 (t 0.1) | -0.03 (t -0.3) | -0.13 (t -1.0) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 20 × 3 | 608 | -0.11 (t -3.2) | -0.23 (t -3.7) | -0.36 (t -3.9) | -0.43 (t -3.5) | -0.48 (t -2.9) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 20 × 3 | 268 | -0.16 (t -2.7) | -0.36 (t -3.9) | -0.47 (t -3.3) | -0.44 (t -2.3) | -0.70 (t -2.4) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 20 × 3 | 268 | +0.16 (t 2.7) | +0.36 (t 3.9) | +0.47 (t 3.3) | +0.44 (t 2.3) | +0.70 (t 2.4) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 20 × 3 | 65 | -0.17 (t -1.3) | -0.58 (t -2.8) | -0.81 (t -2.4) | -0.90 (t -1.9) | -1.16 (t -1.7) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 20 × 3 | 85 | -0.05 (t -0.7) | +0.09 (t 0.7) | +0.02 (t 0.1) | -0.45 (t -1.5) | -0.30 (t -0.5) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 20 × 3 | 268 | -0.08 (t -1.7) | -0.23 (t -2.3) | -0.05 (t -0.4) | -0.33 (t -1.8) | -0.49 (t -1.8) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 20 × 3 | 7 | -0.17 (t -0.6) | -0.64 (t -1.3) | -0.33 (t -0.3) | +0.16 (t 0.1) | -0.83 (t -0.6) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 20 × 3 | 100 | -0.03 (t -0.5) | -0.13 (t -1.3) | +0.01 (t 0.0) | +0.24 (t 1.2) | +0.02 (t 0.0) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 20 × 2 | 4591 | -0.03 (t -2.9) | -0.03 (t -1.2) | -0.06 (t -2.2) | -0.05 (t -1.2) | -0.03 (t -0.5) |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 20 × 2 | 2646 | -0.02 (t -1.6) | -0.03 (t -1.4) | -0.03 (t -0.8) | -0.03 (t -0.6) | +0.00 (t 0.0) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 20 × 2 | 4210 | -0.03 (t -2.0) | -0.08 (t -3.2) | -0.09 (t -2.8) | -0.12 (t -2.9) | -0.19 (t -3.0) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 20 × 2 | 4210 | +0.03 (t 2.0) | +0.08 (t 3.2) | +0.09 (t 2.8) | +0.12 (t 2.9) | +0.19 (t 3.0) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 20 × 2 | 1912 | -0.06 (t -2.3) | -0.14 (t -3.6) | -0.17 (t -3.4) | -0.29 (t -4.1) | -0.58 (t -5.8) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 20 × 2 | 1264 | -0.05 (t -1.6) | -0.10 (t -2.1) | -0.14 (t -2.5) | -0.21 (t -2.7) | -0.51 (t -4.3) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 20 × 2 | 4210 | -0.03 (t -2.5) | -0.05 (t -2.3) | -0.06 (t -2.3) | -0.06 (t -1.8) | -0.08 (t -1.5) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 20 × 2 | 645 | -0.04 (t -1.1) | -0.02 (t -0.3) | -0.07 (t -0.9) | -0.12 (t -1.0) | -0.10 (t -0.6) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 20 × 2 | 1956 | +0.04 (t 2.4) | +0.05 (t 1.9) | +0.06 (t 1.6) | +0.12 (t 2.2) | +0.09 (t 1.1) |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 20 × 2.5 | 2646 | -0.02 (t -1.6) | -0.03 (t -1.4) | -0.03 (t -0.8) | -0.03 (t -0.6) | +0.00 (t 0.0) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 20 × 2.5 | 3507 | -0.03 (t -2.4) | -0.03 (t -1.2) | -0.04 (t -1.2) | -0.05 (t -1.2) | -0.09 (t -1.3) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 20 × 2.5 | 2329 | -0.06 (t -2.7) | -0.12 (t -3.4) | -0.12 (t -2.8) | -0.18 (t -2.9) | -0.40 (t -4.4) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 20 × 2.5 | 2329 | +0.06 (t 2.7) | +0.12 (t 3.4) | +0.12 (t 2.8) | +0.18 (t 2.9) | +0.40 (t 4.4) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 20 × 2.5 | 848 | -0.03 (t -0.7) | -0.14 (t -2.4) | -0.19 (t -2.5) | -0.31 (t -2.9) | -0.59 (t -3.8) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 20 × 2.5 | 2329 | -0.03 (t -1.6) | -0.07 (t -2.3) | -0.08 (t -2.0) | -0.12 (t -2.3) | -0.27 (t -3.3) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 20 × 2.5 | 1115 | +0.04 (t 1.9) | +0.08 (t 2.2) | +0.15 (t 2.8) | +0.21 (t 2.9) | +0.23 (t 2.1) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 20 × 2.5 | 436 | -0.02 (t -0.5) | +0.02 (t 0.2) | -0.02 (t -0.2) | -0.05 (t -0.4) | +0.18 (t 0.9) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 20 × 2.5 | 328 | +0.02 (t 0.4) | -0.03 (t -0.4) | -0.16 (t -1.4) | -0.15 (t -1.0) | -0.59 (t -2.5) |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 20 × 3 | 2646 | -0.02 (t -1.6) | -0.03 (t -1.4) | -0.03 (t -0.8) | -0.03 (t -0.6) | +0.00 (t 0.0) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 20 × 3 | 1065 | -0.01 (t -0.2) | -0.14 (t -2.8) | -0.19 (t -2.8) | -0.24 (t -2.6) | -0.53 (t -4.0) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 20 × 3 | 1065 | +0.01 (t 0.2) | +0.14 (t 2.8) | +0.19 (t 2.8) | +0.24 (t 2.6) | +0.53 (t 4.0) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 20 × 3 | 265 | -0.14 (t -1.8) | -0.37 (t -3.5) | -0.39 (t -2.8) | -0.67 (t -3.3) | -0.94 (t -3.2) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 20 × 3 | 1065 | -0.04 (t -1.7) | -0.15 (t -3.3) | -0.13 (t -2.3) | -0.24 (t -2.9) | -0.48 (t -3.9) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 20 × 3 | 442 | +0.06 (t 1.5) | +0.04 (t 0.7) | +0.16 (t 1.9) | +0.15 (t 1.3) | +0.05 (t 0.3) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 20 × 3 | 2481 | -0.08 (t -4.3) | -0.08 (t -2.5) | -0.10 (t -2.3) | -0.08 (t -1.4) | -0.20 (t -2.3) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 20 × 3 | 221 | -0.03 (t -0.5) | +0.09 (t 0.7) | +0.03 (t 0.2) | -0.08 (t -0.4) | +0.33 (t 1.2) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 20 × 3 | 16 | +0.40 (t 2.4) | +0.42 (t 1.4) | +0.39 (t 1.0) | +0.34 (t 0.8) | -0.12 (t -0.1) |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 20 × 2 | 2564 | +0.00 (t 0.1) | +0.06 (t 2.2) | +0.07 (t 2.1) | +0.09 (t 1.7) | +0.11 (t 1.5) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 20 × 2 | 2036 | +0.02 (t 1.4) | +0.05 (t 1.8) | +0.09 (t 2.6) | +0.04 (t 0.7) | +0.07 (t 0.8) |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 20 × 2 | 4178 | -0.05 (t -3.5) | -0.08 (t -3.5) | -0.09 (t -2.9) | -0.12 (t -2.9) | -0.21 (t -3.6) |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 20 × 2 | 4178 | +0.05 (t 3.5) | +0.08 (t 3.5) | +0.09 (t 2.9) | +0.12 (t 2.9) | +0.21 (t 3.6) |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 20 × 2 | 4178 | -0.00 (t -0.3) | -0.03 (t -1.3) | -0.02 (t -1.0) | -0.05 (t -1.5) | -0.07 (t -1.2) |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 20 × 2 | 4523 | -0.03 (t -2.2) | -0.03 (t -1.7) | -0.06 (t -2.2) | -0.07 (t -1.8) | -0.05 (t -0.8) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 20 × 2 | 1241 | -0.05 (t -1.9) | -0.07 (t -1.8) | -0.12 (t -2.4) | -0.20 (t -2.7) | -0.34 (t -3.2) |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 20 × 2 | 580 | +0.09 (t 2.3) | +0.08 (t 1.1) | +0.02 (t 0.2) | +0.06 (t 0.6) | +0.12 (t 0.7) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 20 × 2 | 1929 | -0.05 (t -2.2) | -0.11 (t -2.9) | -0.14 (t -3.0) | -0.21 (t -3.2) | -0.34 (t -3.8) |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 20 × 2.5 | 2564 | +0.00 (t 0.1) | +0.06 (t 2.2) | +0.07 (t 2.1) | +0.09 (t 1.7) | +0.11 (t 1.5) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 20 × 2.5 | 1072 | +0.05 (t 2.0) | +0.11 (t 2.8) | +0.22 (t 4.4) | +0.25 (t 3.4) | +0.32 (t 3.0) |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 20 × 2.5 | 2312 | -0.05 (t -2.4) | -0.09 (t -2.9) | -0.12 (t -3.0) | -0.17 (t -2.9) | -0.26 (t -3.1) |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 20 × 2.5 | 2312 | +0.05 (t 2.4) | +0.09 (t 2.9) | +0.12 (t 3.0) | +0.17 (t 2.9) | +0.26 (t 3.1) |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 20 × 2.5 | 2312 | -0.05 (t -3.3) | -0.08 (t -2.9) | -0.08 (t -2.2) | -0.13 (t -2.4) | -0.19 (t -2.5) |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 20 × 2.5 | 3485 | -0.04 (t -2.4) | -0.04 (t -1.7) | -0.07 (t -2.1) | -0.09 (t -1.9) | -0.17 (t -2.6) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 20 × 2.5 | 782 | -0.10 (t -2.6) | -0.24 (t -3.8) | -0.30 (t -3.9) | -0.51 (t -4.5) | -0.67 (t -4.4) |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 20 × 2.5 | 393 | +0.02 (t 0.6) | +0.02 (t 0.3) | +0.01 (t 0.1) | +0.04 (t 0.3) | +0.25 (t 1.3) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 20 × 2.5 | 261 | -0.02 (t -0.4) | -0.16 (t -1.6) | -0.26 (t -2.3) | -0.47 (t -2.7) | -0.73 (t -3.1) |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 20 × 3 | 2564 | +0.00 (t 0.1) | +0.06 (t 2.2) | +0.07 (t 2.1) | +0.09 (t 1.7) | +0.11 (t 1.5) |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 20 × 3 | 2482 | -0.06 (t -3.1) | -0.06 (t -1.9) | -0.06 (t -1.5) | -0.05 (t -1.0) | -0.08 (t -1.1) |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 20 × 3 | 968 | -0.08 (t -2.4) | -0.19 (t -3.5) | -0.23 (t -3.3) | -0.40 (t -4.0) | -0.56 (t -4.1) |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 20 × 3 | 968 | +0.08 (t 2.4) | +0.19 (t 3.5) | +0.23 (t 3.3) | +0.40 (t 4.0) | +0.56 (t 4.1) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 20 × 3 | 255 | -0.13 (t -1.7) | -0.32 (t -2.9) | -0.24 (t -1.7) | -0.65 (t -3.1) | -0.78 (t -2.8) |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 20 × 3 | 205 | +0.06 (t 0.9) | +0.03 (t 0.2) | +0.02 (t 0.1) | -0.08 (t -0.4) | +0.24 (t 0.9) |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 20 × 3 | 968 | -0.06 (t -2.5) | -0.12 (t -2.5) | -0.15 (t -2.4) | -0.30 (t -3.4) | -0.46 (t -3.7) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 20 × 3 | 419 | +0.05 (t 1.3) | +0.06 (t 1.1) | +0.09 (t 1.2) | +0.10 (t 0.9) | +0.01 (t 0.1) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 20 × 3 | 18 | +0.32 (t 1.5) | +0.18 (t 0.5) | +0.21 (t 0.6) | +0.27 (t 0.6) | -0.89 (t -0.9) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 20 × 2 | 7861 | +0.01 (t 0.6) | +0.02 (t 1.5) | +0.03 (t 1.9) | +0.05 (t 1.7) | +0.01 (t 0.4) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 20 × 2 | 14820 | -0.02 (t -2.8) | -0.04 (t -3.4) | -0.05 (t -3.5) | -0.05 (t -2.3) | -0.06 (t -1.9) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 20 × 2 | 14795 | -0.01 (t -1.6) | -0.00 (t -0.3) | +0.00 (t 0.3) | +0.01 (t 0.6) | +0.01 (t 0.4) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 20 × 2 | 14795 | +0.01 (t 1.6) | +0.00 (t 0.3) | -0.00 (t -0.3) | -0.01 (t -0.6) | -0.01 (t -0.4) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 20 × 2 | 14795 | +0.00 (t 0.0) | -0.02 (t -1.9) | +0.00 (t 0.1) | +0.01 (t 0.2) | +0.01 (t 0.4) |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 20 × 2 | 8870 | -0.01 (t -0.7) | -0.02 (t -1.2) | -0.03 (t -1.4) | -0.05 (t -1.9) | -0.07 (t -1.8) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 20 × 2 | 6292 | -0.01 (t -0.8) | -0.00 (t -0.2) | -0.00 (t -0.1) | -0.01 (t -0.3) | -0.05 (t -0.9) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 20 × 2 | 3770 | +0.04 (t 2.2) | +0.03 (t 1.1) | +0.03 (t 0.8) | -0.06 (t -1.2) | -0.06 (t -1.0) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 20 × 2 | 2073 | -0.02 (t -0.9) | -0.05 (t -1.2) | -0.03 (t -0.5) | -0.00 (t -0.1) | -0.11 (t -1.0) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 20 × 2.5 | 11159 | -0.04 (t -4.8) | -0.06 (t -3.9) | -0.06 (t -3.1) | -0.05 (t -1.9) | -0.04 (t -1.1) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 20 × 2.5 | 7279 | -0.01 (t -0.7) | +0.01 (t 0.6) | -0.00 (t -0.1) | -0.03 (t -0.7) | -0.06 (t -1.2) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 20 × 2.5 | 7279 | +0.01 (t 0.7) | -0.01 (t -0.6) | +0.00 (t 0.1) | +0.03 (t 0.7) | +0.06 (t 1.2) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 20 × 2.5 | 7279 | +0.02 (t 2.3) | +0.00 (t 0.2) | -0.00 (t -0.2) | -0.01 (t -0.4) | -0.03 (t -0.7) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 20 × 2.5 | 3963 | +0.01 (t 1.2) | +0.05 (t 2.7) | +0.07 (t 2.9) | +0.11 (t 3.1) | +0.08 (t 1.4) |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 20 × 2.5 | 8870 | -0.01 (t -0.7) | -0.02 (t -1.2) | -0.03 (t -1.4) | -0.05 (t -1.9) | -0.07 (t -1.8) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 20 × 2.5 | 2446 | -0.05 (t -1.6) | -0.07 (t -1.7) | -0.05 (t -1.0) | -0.08 (t -1.1) | -0.15 (t -1.7) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 20 × 2.5 | 832 | -0.02 (t -0.4) | -0.08 (t -1.3) | -0.14 (t -1.7) | -0.32 (t -3.0) | -0.41 (t -3.0) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 20 × 2.5 | 1211 | -0.07 (t -2.2) | -0.13 (t -2.6) | -0.09 (t -1.4) | -0.02 (t -0.2) | -0.04 (t -0.3) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 20 × 3 | 7524 | -0.05 (t -4.2) | -0.05 (t -2.6) | -0.06 (t -2.4) | -0.06 (t -1.7) | -0.09 (t -1.8) |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 20 × 3 | 8870 | -0.01 (t -0.7) | -0.02 (t -1.2) | -0.03 (t -1.4) | -0.05 (t -1.9) | -0.07 (t -1.8) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 20 × 3 | 2843 | -0.03 (t -1.1) | -0.06 (t -1.5) | -0.04 (t -0.9) | -0.08 (t -1.3) | -0.13 (t -1.6) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 20 × 3 | 2843 | +0.03 (t 1.1) | +0.06 (t 1.5) | +0.04 (t 0.9) | +0.08 (t 1.3) | +0.13 (t 1.6) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 20 × 3 | 708 | -0.07 (t -1.0) | -0.09 (t -0.9) | -0.13 (t -1.3) | -0.19 (t -1.3) | -0.24 (t -1.4) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 20 × 3 | 2843 | -0.01 (t -0.7) | -0.04 (t -1.4) | -0.03 (t -0.8) | -0.09 (t -1.7) | -0.10 (t -1.4) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 20 × 3 | 1453 | +0.02 (t 0.9) | +0.07 (t 2.2) | +0.10 (t 2.6) | +0.13 (t 2.3) | +0.24 (t 2.8) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 20 × 3 | 69 | -0.05 (t -0.4) | -0.64 (t -2.4) | -0.82 (t -2.4) | -1.61 (t -3.7) | -1.71 (t -3.1) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 20 × 3 | 541 | -0.02 (t -0.4) | -0.08 (t -0.9) | -0.03 (t -0.3) | +0.01 (t 0.1) | -0.10 (t -0.5) |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 20 × 2 | 12473 | -0.00 (t -0.7) | -0.01 (t -0.8) | -0.02 (t -1.2) | +0.00 (t 0.2) | -0.01 (t -0.3) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20 × 2 | 20456 | +0.00 (t 0.3) | +0.01 (t 0.6) | +0.03 (t 2.0) | +0.02 (t 1.0) | +0.00 (t 0.1) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 20 × 2 | 24808 | +0.02 (t 2.2) | +0.03 (t 2.6) | +0.05 (t 3.3) | +0.04 (t 2.0) | +0.07 (t 2.6) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 20 × 2 | 24808 | -0.02 (t -2.2) | -0.03 (t -2.6) | -0.05 (t -3.3) | -0.04 (t -2.0) | -0.07 (t -2.6) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 20 × 2 | 10808 | +0.05 (t 3.9) | +0.03 (t 1.7) | +0.04 (t 1.8) | +0.00 (t 0.0) | +0.08 (t 1.8) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 20 × 2 | 24808 | -0.00 (t -0.4) | -0.00 (t -0.3) | +0.01 (t 0.7) | +0.01 (t 0.3) | +0.04 (t 1.6) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 20 × 2 | 13199 | +0.02 (t 2.3) | +0.02 (t 1.7) | +0.03 (t 2.0) | +0.05 (t 2.1) | +0.06 (t 1.7) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 20 × 2 | 5895 | +0.02 (t 1.2) | +0.06 (t 2.4) | +0.06 (t 2.0) | +0.04 (t 1.0) | +0.02 (t 0.4) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 20 × 2 | 3554 | -0.00 (t -0.1) | -0.02 (t -0.6) | -0.06 (t -1.5) | -0.07 (t -1.4) | -0.13 (t -1.8) |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 20 × 2.5 | 12473 | -0.00 (t -0.7) | -0.01 (t -0.8) | -0.02 (t -1.2) | +0.00 (t 0.2) | -0.01 (t -0.3) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 20 × 2.5 | 10844 | +0.04 (t 3.5) | +0.03 (t 1.6) | +0.04 (t 1.5) | +0.00 (t 0.2) | +0.08 (t 1.8) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 20 × 2.5 | 10844 | -0.04 (t -3.5) | -0.03 (t -1.6) | -0.04 (t -1.5) | -0.00 (t -0.2) | -0.08 (t -1.8) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 20 × 2.5 | 10844 | -0.03 (t -3.1) | -0.03 (t -1.9) | -0.04 (t -2.1) | -0.06 (t -1.9) | +0.03 (t 0.8) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20 × 2.5 | 14729 | +0.01 (t 0.7) | +0.02 (t 1.8) | +0.04 (t 2.3) | +0.01 (t 0.5) | +0.02 (t 0.5) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 20 × 2.5 | 3598 | +0.05 (t 1.9) | +0.00 (t 0.0) | -0.01 (t -0.1) | -0.06 (t -0.9) | -0.04 (t -0.5) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 20 × 2.5 | 5642 | +0.02 (t 2.1) | +0.03 (t 1.5) | +0.06 (t 2.5) | +0.09 (t 2.6) | +0.04 (t 0.7) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 20 × 2.5 | 1927 | -0.05 (t -1.8) | -0.04 (t -1.0) | -0.08 (t -1.5) | -0.06 (t -0.9) | -0.16 (t -1.5) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 20 × 2.5 | 1076 | +0.02 (t 0.6) | +0.04 (t 0.6) | +0.04 (t 0.5) | +0.01 (t 0.1) | +0.09 (t 0.6) |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 20 × 3 | 12473 | -0.00 (t -0.7) | -0.01 (t -0.8) | -0.02 (t -1.2) | +0.00 (t 0.2) | -0.01 (t -0.3) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20 × 3 | 8831 | +0.02 (t 1.5) | +0.03 (t 1.8) | +0.04 (t 1.5) | +0.02 (t 0.5) | +0.09 (t 2.0) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 20 × 3 | 3499 | +0.05 (t 2.0) | -0.01 (t -0.2) | -0.02 (t -0.5) | -0.11 (t -1.8) | -0.08 (t -0.9) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 20 × 3 | 3499 | -0.05 (t -2.0) | +0.01 (t 0.2) | +0.02 (t 0.5) | +0.11 (t 1.8) | +0.08 (t 0.9) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 20 × 3 | 984 | +0.06 (t 1.1) | -0.09 (t -1.0) | -0.20 (t -1.8) | -0.20 (t -1.5) | -0.29 (t -1.7) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 20 × 3 | 3499 | -0.05 (t -2.4) | -0.05 (t -1.7) | -0.08 (t -2.0) | -0.15 (t -2.6) | -0.09 (t -1.3) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 20 × 3 | 1716 | -0.01 (t -0.6) | -0.04 (t -1.4) | -0.06 (t -1.6) | -0.05 (t -0.8) | -0.10 (t -1.1) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 20 × 3 | 708 | -0.08 (t -1.7) | -0.02 (t -0.3) | -0.11 (t -1.2) | +0.08 (t 0.6) | +0.06 (t 0.3) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 20 × 3 | 89 | -0.31 (t -1.5) | -0.40 (t -1.6) | -0.04 (t -0.1) | +0.05 (t 0.1) | -0.11 (t -0.2) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 20 × 2 | 8502 | +0.03 (t 2.9) | +0.06 (t 3.6) | +0.09 (t 4.0) | +0.12 (t 3.7) | +0.08 (t 1.7) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 20 × 2 | 7741 | +0.04 (t 3.9) | +0.02 (t 1.2) | +0.04 (t 1.8) | +0.01 (t 0.4) | +0.03 (t 0.5) |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 20 × 2 | 5707 | +0.02 (t 2.0) | +0.03 (t 1.3) | +0.05 (t 1.7) | +0.06 (t 1.5) | +0.02 (t 0.3) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 20 × 2 | 15478 | -0.02 (t -2.7) | -0.03 (t -1.8) | -0.02 (t -0.8) | +0.04 (t 1.4) | +0.01 (t 0.4) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 20 × 2 | 15478 | +0.02 (t 2.7) | +0.03 (t 1.8) | +0.02 (t 0.8) | -0.04 (t -1.4) | -0.01 (t -0.4) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 20 × 2 | 7486 | -0.01 (t -0.3) | -0.02 (t -0.9) | -0.00 (t -0.0) | +0.00 (t 0.1) | -0.07 (t -1.2) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 20 × 2 | 2232 | +0.04 (t 1.8) | +0.07 (t 1.7) | +0.10 (t 1.6) | +0.07 (t 0.9) | +0.16 (t 1.3) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 20 × 2 | 15478 | -0.01 (t -0.7) | -0.01 (t -0.8) | +0.01 (t 0.5) | +0.05 (t 2.0) | +0.02 (t 0.7) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 20 × 2 | 3873 | +0.01 (t 0.7) | +0.06 (t 2.0) | +0.05 (t 1.2) | +0.06 (t 1.0) | -0.04 (t -0.5) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 20 × 2.5 | 5623 | +0.03 (t 1.8) | +0.06 (t 2.5) | +0.10 (t 3.4) | +0.14 (t 3.4) | +0.04 (t 0.7) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 20 × 2.5 | 2637 | +0.04 (t 2.3) | +0.04 (t 1.3) | +0.05 (t 1.2) | -0.01 (t -0.1) | -0.05 (t -0.7) |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 20 × 2.5 | 5707 | +0.02 (t 2.0) | +0.03 (t 1.3) | +0.05 (t 1.7) | +0.06 (t 1.5) | +0.02 (t 0.3) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 20 × 2.5 | 5933 | -0.01 (t -0.4) | -0.02 (t -0.8) | +0.01 (t 0.3) | -0.02 (t -0.5) | -0.08 (t -1.1) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 20 × 2.5 | 5933 | +0.01 (t 0.4) | +0.02 (t 0.8) | -0.01 (t -0.3) | +0.02 (t 0.5) | +0.08 (t 1.1) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 20 × 2.5 | 2053 | -0.03 (t -0.9) | -0.05 (t -0.9) | -0.02 (t -0.3) | -0.01 (t -0.1) | -0.08 (t -0.6) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 20 × 2.5 | 1194 | +0.04 (t 1.1) | +0.09 (t 1.4) | +0.11 (t 1.4) | +0.24 (t 2.0) | +0.36 (t 2.0) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 20 × 2.5 | 5933 | +0.00 (t 0.1) | -0.00 (t -0.2) | +0.00 (t 0.1) | -0.02 (t -0.3) | -0.09 (t -1.4) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 20 × 2.5 | 576 | +0.06 (t 1.1) | +0.19 (t 2.0) | +0.16 (t 1.4) | +0.26 (t 1.5) | +0.32 (t 1.4) |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 20 × 3 | 2712 | +0.02 (t 0.7) | +0.04 (t 1.1) | +0.09 (t 2.0) | +0.06 (t 0.9) | -0.06 (t -0.7) |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 20 × 3 | 5707 | +0.02 (t 2.0) | +0.03 (t 1.3) | +0.05 (t 1.7) | +0.06 (t 1.5) | +0.02 (t 0.3) |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 20 × 3 | 1575 | +0.02 (t 0.4) | +0.00 (t 0.1) | +0.06 (t 0.9) | +0.10 (t 0.9) | +0.10 (t 0.7) |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 20 × 3 | 1575 | -0.02 (t -0.4) | -0.00 (t -0.1) | -0.06 (t -0.9) | -0.10 (t -0.9) | -0.10 (t -0.7) |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 20 × 3 | 392 | +0.08 (t 1.0) | +0.14 (t 1.1) | +0.07 (t 0.5) | +0.05 (t 0.2) | -0.09 (t -0.3) |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 20 × 3 | 1575 | -0.05 (t -1.6) | -0.00 (t -0.1) | +0.02 (t 0.2) | +0.09 (t 0.9) | +0.05 (t 0.4) |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 20 × 3 | 402 | -0.03 (t -0.3) | -0.16 (t -1.0) | -0.23 (t -1.3) | -0.30 (t -1.2) | -0.33 (t -1.0) |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 20 × 3 | 634 | +0.04 (t 1.0) | +0.03 (t 0.4) | +0.11 (t 1.2) | +0.08 (t 0.6) | +0.04 (t 0.2) |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 20 × 3 | 22 | +0.36 (t 1.2) | +0.80 (t 1.4) | +0.59 (t 0.9) | +1.59 (t 1.9) | +0.02 (t 0.0) |

## Détail : stratégies (calibration avant juillet 2024 / hors échantillon après), frais 0,02 % par côté

| Motif | Marché | Bandes | Calibration | Hors échantillon | Jumeau au hasard (hors éch.) |
|---|---|---|---|---|---|
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 20 × 2 | 805 · 56 % · -0.021 R · t -0.51 | 327 · 59 % · -0.031 R · t 0.06 | 340 · 57 % · -0.060 R · t -1.15 |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 20 × 2 | 569 · 53 % · +0.035 R · t 1.86 | 194 · 51 % · +0.001 R · t 0.63 | 194 · 54 % · +0.029 R · t 0.77 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 20 × 2 | 825 · 46 % · -0.115 R · t -2.10 | 339 · 48 % · -0.035 R · t -0.41 | 339 · 43 % · -0.131 R · t -2.55 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 20 × 2 | 825 · 57 % · +0.036 R · t 0.53 | 339 · 56 % · -0.014 R · t -0.31 | 339 · 56 % · -0.013 R · t 0.32 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 20 × 2 | 130 · 58 % · +0.020 R · t 0.21 | 48 · 54 % · -0.099 R · t -0.83 | 48 · 58 % · -0.028 R · t 0.12 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 20 × 2 | 311 · 60 % · +0.075 R · t 0.23 | 140 · 64 % · +0.100 R · t 1.90 | 140 · 55 % · -0.046 R · t -1.21 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 20 × 2 | 399 · 38 % · -0.153 R · t -1.90 | 158 · 44 % · +0.042 R · t 0.21 | 158 · 35 % · -0.143 R · t -1.31 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 20 × 2 | 301 · 42 % · -0.087 R · t -1.24 | 93 · 43 % · -0.124 R · t -0.52 | 93 · 49 % · +0.057 R · t 0.67 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 20 × 2 | 811 · 67 % · -0.011 R · t -0.39 | 298 · 56 % · -0.154 R · t -3.56 | 322 · 65 % · -0.056 R · t -1.52 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 20 × 2.5 | 633 · 58 % · -0.082 R · t -1.62 | 253 · 61 % · -0.002 R · t 0.33 | 268 · 60 % · -0.035 R · t -1.34 |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 20 × 2.5 | 569 · 53 % · +0.035 R · t 1.86 | 194 · 51 % · +0.001 R · t 0.63 | 194 · 49 % · -0.033 R · t -0.65 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 20 × 2.5 | 473 · 40 % · -0.158 R · t -2.82 | 173 · 44 % · -0.010 R · t -0.27 | 173 · 49 % · +0.044 R · t 0.10 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 20 × 2.5 | 473 · 63 % · +0.068 R · t 2.02 | 173 · 59 % · -0.018 R · t -0.20 | 173 · 61 % · +0.033 R · t 1.57 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 20 × 2.5 | 467 · 50 % · -0.059 R · t -1.69 | 171 · 55 % · -0.017 R · t 0.30 | 174 · 60 % · +0.089 R · t 0.57 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 20 × 2.5 | 178 · 38 % · -0.148 R · t -2.09 | 49 · 39 % · +0.029 R · t 0.06 | 49 · 31 % · -0.180 R · t -0.50 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 20 × 2.5 | 106 · 62 % · +0.043 R · t 0.64 | 35 · 57 % · -0.059 R · t -0.47 | 35 · 57 % · -0.032 R · t -0.20 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 20 × 2.5 | 76 · 37 % · -0.142 R · t -1.67 | 16 · 38 % · -0.264 R · t -0.36 | 16 · 38 % · -0.206 R · t -0.86 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 20 × 2.5 | 196 · 58 % · +0.042 R · t -0.15 | 56 · 59 % · +0.017 R · t 0.28 | 56 · 63 % · +0.070 R · t 1.29 |
| Rebond sur la moyenne en tendance | BTCUSDT-4h | 20 × 3 | 569 · 53 % · +0.035 R · t 1.86 | 194 · 51 % · +0.001 R · t 0.63 | 194 · 51 % · -0.014 R · t -0.18 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-4h | 20 × 3 | 425 · 52 % · -0.139 R · t -3.34 | 160 · 57 % · -0.021 R · t -0.20 | 167 · 57 % · -0.067 R · t -1.68 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-4h | 20 × 3 | 209 · 38 % · -0.184 R · t -2.79 | 59 · 37 % · -0.101 R · t -0.66 | 59 · 37 % · -0.164 R · t -1.07 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-4h | 20 × 3 | 209 · 64 % · +0.066 R · t 1.94 | 59 · 66 % · +0.018 R · t -0.05 | 59 · 59 % · -0.045 R · t -0.57 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-4h | 20 × 3 | 49 · 35 % · -0.211 R · t -1.42 | 16 · 25 % · -0.297 R · t -0.75 | 16 · 25 % · -0.469 R · t -1.28 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-4h | 20 × 3 | 65 · 54 % · -0.100 R · t -0.64 | 20 · 65 % · -0.041 R · t -0.17 | 20 · 70 % · +0.113 R · t 0.71 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-4h | 20 × 3 | 206 · 49 % · +0.013 R · t -0.76 | 58 · 40 % · -0.186 R · t -1.13 | 59 · 46 % · -0.125 R · t -0.81 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-4h | 20 × 3 | 7 · 43 % · +0.387 R · t -0.21 | — | — |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-4h | 20 × 3 | 79 · 58 % · +0.062 R · t 0.14 | 21 · 43 % · -0.235 R · t -1.31 | 21 · 57 % · +0.072 R · t -0.26 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 20 × 2 | 3072 · 68 % · -0.033 R · t 0.13 | 1214 · 64 % · -0.037 R · t -0.74 | 1282 · 63 % · -0.049 R · t -2.37 |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 20 × 2 | 1891 · 45 % · -0.102 R · t -5.07 | 755 · 50 % · -0.025 R · t -2.02 | 755 · 51 % · -0.017 R · t -0.60 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 20 × 2 | 2918 · 51 % · -0.051 R · t -0.99 | 1292 · 48 % · -0.067 R · t -1.84 | 1292 · 48 % · -0.062 R · t -2.24 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 20 × 2 | 2918 · 53 % · -0.028 R · t -2.27 | 1292 · 54 % · -0.019 R · t -0.44 | 1292 · 55 % · -0.011 R · t -0.46 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 20 × 2 | 1352 · 41 % · -0.134 R · t -2.78 | 560 · 40 % · -0.142 R · t -2.85 | 560 · 41 % · -0.083 R · t -1.89 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 20 × 2 | 862 · 44 % · -0.143 R · t -4.03 | 402 · 46 % · -0.060 R · t -1.00 | 402 · 45 % · -0.034 R · t -0.50 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 20 × 2 | 2827 · 61 % · -0.045 R · t -2.13 | 1251 · 59 % · -0.042 R · t -1.45 | 1293 · 58 % · -0.048 R · t -1.22 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 20 × 2 | 455 · 48 % · -0.090 R · t -1.56 | 190 · 56 % · +0.009 R · t 0.82 | 190 · 51 % · -0.077 R · t -1.37 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 20 × 2 | 1387 · 57 % · +0.035 R · t 2.29 | 569 · 57 % · -0.022 R · t -0.86 | 569 · 59 % · +0.037 R · t 1.36 |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 20 × 2.5 | 1891 · 45 % · -0.102 R · t -5.07 | 755 · 50 % · -0.025 R · t -2.02 | 755 · 51 % · -0.012 R · t -0.96 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 20 × 2.5 | 2386 · 65 % · -0.020 R · t -0.66 | 942 · 58 % · -0.091 R · t -2.24 | 976 · 61 % · -0.052 R · t -1.68 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 20 × 2.5 | 1662 · 45 % · -0.120 R · t -3.91 | 667 · 44 % · -0.101 R · t -2.37 | 667 · 45 % · -0.047 R · t -0.88 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 20 × 2.5 | 1662 · 57 % · +0.009 R · t 0.79 | 667 · 57 % · -0.004 R · t 0.72 | 667 · 57 % · -0.028 R · t -1.26 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 20 × 2.5 | 609 · 38 % · -0.156 R · t -3.46 | 239 · 39 % · -0.082 R · t -0.96 | 239 · 39 % · -0.068 R · t -0.26 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 20 × 2.5 | 1633 · 53 % · -0.112 R · t -4.48 | 652 · 54 % · -0.065 R · t -2.12 | 667 · 53 % · -0.081 R · t -1.59 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 20 × 2.5 | 822 · 59 % · +0.053 R · t 1.99 | 293 · 54 % · -0.070 R · t -1.99 | 293 · 60 % · +0.007 R · t 0.25 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 20 × 2.5 | 305 · 51 % · -0.063 R · t -0.84 | 131 · 54 % · -0.043 R · t 0.23 | 131 · 58 % · -0.009 R · t -0.29 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 20 × 2.5 | 235 · 42 % · -0.129 R · t -2.19 | 93 · 44 % · -0.058 R · t -0.33 | 93 · 47 % · +0.022 R · t 0.42 |
| Rebond sur la moyenne en tendance | BTCUSDT-1h | 20 × 3 | 1891 · 45 % · -0.102 R · t -5.07 | 755 · 50 % · -0.025 R · t -2.02 | 755 · 53 % · +0.022 R · t 0.79 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1h | 20 × 3 | 782 · 43 % · -0.116 R · t -2.84 | 283 · 40 % · -0.100 R · t -0.87 | 283 · 46 % · +0.056 R · t 0.71 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1h | 20 × 3 | 782 · 59 % · +0.007 R · t 0.76 | 283 · 60 % · +0.001 R · t -0.24 | 283 · 60 % · +0.010 R · t 0.01 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1h | 20 × 3 | 206 · 33 % · -0.249 R · t -3.17 | 59 · 34 % · -0.154 R · t -1.00 | 59 · 29 % · -0.174 R · t -1.30 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1h | 20 × 3 | 768 · 50 % · -0.138 R · t -4.09 | 277 · 50 % · -0.021 R · t -0.14 | 283 · 46 % · -0.089 R · t -1.56 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1h | 20 × 3 | 336 · 59 % · +0.050 R · t 1.10 | 106 · 53 % · -0.067 R · t -0.47 | 106 · 46 % · -0.174 R · t -2.52 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1h | 20 × 3 | 1766 · 60 % · -0.073 R · t -3.76 | 599 · 58 % · -0.096 R · t -3.07 | 618 · 61 % · -0.032 R · t -0.96 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1h | 20 × 3 | 168 · 51 % · -0.087 R · t -1.03 | 53 · 62 % · -0.005 R · t 0.72 | 53 · 58 % · -0.083 R · t -0.22 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1h | 20 × 3 | 12 · 33 % · -0.390 R · t -0.82 | 4 · 75 % · +0.688 R · t 0.75 | 4 · 25 % · -0.588 R · t -0.77 |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 20 × 2 | 1817 · 47 % · -0.068 R · t -2.97 | 747 · 48 % · -0.045 R · t -2.65 | 747 · 48 % · -0.060 R · t -1.29 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 20 × 2 | 1412 · 60 % · +0.047 R · t 2.52 | 624 · 58 % · +0.029 R · t 2.01 | 624 · 54 % · -0.036 R · t -0.95 |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 20 × 2 | 2913 · 50 % · -0.052 R · t -1.42 | 1265 · 49 % · -0.070 R · t -1.90 | 1265 · 48 % · -0.061 R · t -2.15 |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 20 × 2 | 2913 · 54 % · -0.013 R · t -0.60 | 1265 · 55 % · +0.007 R · t 0.44 | 1265 · 54 % · -0.031 R · t -0.91 |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 20 × 2 | 2856 · 60 % · -0.040 R · t -2.19 | 1236 · 59 % · -0.040 R · t -1.24 | 1265 · 58 % · -0.038 R · t -1.50 |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 20 × 2 | 2927 · 67 % · -0.020 R · t 0.09 | 1350 · 64 % · -0.042 R · t -0.78 | 1420 · 66 % · -0.017 R · t -0.63 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 20 × 2 | 850 · 45 % · -0.128 R · t -3.66 | 391 · 51 % · -0.005 R · t 0.74 | 391 · 43 % · -0.101 R · t -1.23 |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 20 × 2 | 411 · 52 % · -0.043 R · t -0.33 | 169 · 56 % · +0.034 R · t -0.01 | 169 · 56 % · -0.015 R · t -0.12 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 20 × 2 | 1319 · 43 % · -0.103 R · t -3.22 | 610 · 45 % · -0.055 R · t -1.43 | 610 · 44 % · -0.032 R · t -0.21 |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 20 × 2.5 | 1817 · 47 % · -0.068 R · t -2.97 | 747 · 48 % · -0.045 R · t -2.65 | 747 · 47 % · -0.081 R · t -2.10 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 20 × 2.5 | 706 · 65 % · +0.124 R · t 4.83 | 366 · 60 % · +0.028 R · t 1.51 | 366 · 58 % · +0.024 R · t 1.28 |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 20 × 2.5 | 1600 · 46 % · -0.087 R · t -3.13 | 712 · 47 % · -0.054 R · t -1.63 | 712 · 46 % · -0.044 R · t -1.21 |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 20 × 2.5 | 1600 · 56 % · -0.001 R · t 1.36 | 712 · 56 % · +0.003 R · t 0.58 | 712 · 56 % · -0.043 R · t -0.39 |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 20 × 2.5 | 1584 · 52 % · -0.090 R · t -4.01 | 703 · 54 % · -0.050 R · t -1.04 | 712 · 52 % · -0.078 R · t -2.39 |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 20 × 2.5 | 2315 · 63 % · -0.037 R · t -0.82 | 1034 · 61 % · -0.061 R · t -1.14 | 1074 · 61 % · -0.049 R · t -1.49 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 20 × 2.5 | 562 · 37 % · -0.198 R · t -4.60 | 220 · 44 % · -0.069 R · t -1.22 | 220 · 46 % · +0.009 R · t 0.21 |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 20 × 2.5 | 289 · 56 % · -0.015 R · t 0.72 | 104 · 54 % · -0.057 R · t -0.92 | 104 · 63 % · +0.049 R · t 0.68 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 20 × 2.5 | 173 · 40 % · -0.241 R · t -3.67 | 88 · 44 % · -0.136 R · t -1.52 | 88 · 44 % · +0.001 R · t -0.89 |
| Rebond sur la moyenne en tendance | ETHUSDT-1h | 20 × 3 | 1817 · 47 % · -0.068 R · t -2.97 | 747 · 48 % · -0.045 R · t -2.65 | 747 · 51 % · -0.009 R · t -0.27 |
| Mèche hors bande, clôture dedans (rejet) | ETHUSDT-1h | 20 × 3 | 1630 · 60 % · -0.042 R · t -1.69 | 762 · 59 % · -0.051 R · t -1.59 | 788 · 62 % · +0.006 R · t 0.28 |
| Clôture hors bande (1re), pari sur le retour | ETHUSDT-1h | 20 × 3 | 690 · 40 % · -0.163 R · t -4.86 | 278 · 46 % · -0.024 R · t -0.76 | 278 · 50 % · +0.080 R · t 0.14 |
| Clôture hors bande (1re), pari sur la continuation | ETHUSDT-1h | 20 × 3 | 690 · 62 % · +0.034 R · t 2.78 | 278 · 58 % · -0.002 R · t 0.71 | 278 · 59 % · +0.002 R · t -0.21 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | ETHUSDT-1h | 20 × 3 | 175 · 34 % · -0.228 R · t -2.82 | 80 · 41 % · -0.020 R · t -1.22 | 80 · 40 % · -0.032 R · t -0.27 |
| Squeeze puis cassure, pari sur la cassure | ETHUSDT-1h | 20 × 3 | 156 · 57 % · -0.026 R · t 0.49 | 49 · 53 % · -0.049 R · t -0.60 | 49 · 47 % · -0.140 R · t -0.91 |
| Retour dans les bandes après une clôture dehors | ETHUSDT-1h | 20 × 3 | 685 · 46 % · -0.167 R · t -5.08 | 276 · 52 % · -0.078 R · t -0.89 | 278 · 51 % · -0.043 R · t -0.25 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | ETHUSDT-1h | 20 × 3 | 291 · 64 % · +0.120 R · t 3.22 | 128 · 49 % · -0.101 R · t -1.13 | 128 · 55 % · -0.053 R · t -0.84 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | ETHUSDT-1h | 20 × 3 | 15 · 27 % · -0.315 R · t -0.93 | 3 · 33 % · +0.157 R · t 0.32 | 3 · 0 % · -1.022 R · t -5.97 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 20 × 2 | 5246 · 54 % · -0.035 R · t -1.73 | 2615 · 54 % · -0.059 R · t -3.43 | 2615 · 52 % · -0.081 R · t -5.11 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 20 × 2 | 9635 · 64 % · -0.063 R · t -3.91 | 4479 · 60 % · -0.095 R · t -5.72 | 4687 · 60 % · -0.091 R · t -6.20 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 20 × 2 | 9598 · 52 % · -0.045 R · t -1.91 | 5197 · 48 % · -0.101 R · t -4.16 | 5197 · 47 % · -0.104 R · t -4.99 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 20 × 2 | 9598 · 51 % · -0.081 R · t -7.74 | 5197 · 53 % · -0.078 R · t -5.53 | 5197 · 53 % · -0.087 R · t -6.06 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 20 × 2 | 9361 · 63 % · -0.038 R · t -2.76 | 5064 · 57 % · -0.084 R · t -5.39 | 5197 · 57 % · -0.086 R · t -5.10 |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 20 × 2 | 6030 · 46 % · -0.101 R · t -6.10 | 2840 · 49 % · -0.089 R · t -4.23 | 2840 · 50 % · -0.089 R · t -2.81 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 20 × 2 | 4073 · 46 % · -0.052 R · t -1.71 | 2219 · 42 % · -0.099 R · t -3.08 | 2219 · 42 % · -0.096 R · t -1.89 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 20 × 2 | 2437 · 49 % · -0.047 R · t -1.10 | 1333 · 46 % · -0.069 R · t -1.49 | 1333 · 43 % · -0.102 R · t -2.49 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 20 × 2 | 1346 · 50 % · -0.117 R · t -4.41 | 727 · 50 % · -0.139 R · t -3.98 | 727 · 54 % · -0.098 R · t -1.64 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 20 × 2.5 | 7332 · 61 % · -0.074 R · t -4.69 | 3382 · 58 % · -0.073 R · t -3.91 | 3514 · 58 % · -0.082 R · t -4.23 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 20 × 2.5 | 4851 · 49 % · -0.044 R · t -1.12 | 2428 · 44 % · -0.114 R · t -3.61 | 2428 · 44 % · -0.091 R · t -2.76 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 20 × 2.5 | 4851 · 53 % · -0.069 R · t -5.33 | 2428 · 56 % · -0.057 R · t -2.62 | 2428 · 54 % · -0.089 R · t -3.88 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 20 × 2.5 | 4755 · 58 % · -0.036 R · t -1.26 | 2391 · 53 % · -0.096 R · t -4.38 | 2428 · 53 % · -0.075 R · t -3.33 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 20 × 2.5 | 2763 · 56 % · -0.007 R · t -0.01 | 1200 · 59 % · +0.013 R · t 1.65 | 1200 · 53 % · -0.076 R · t -2.97 |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 20 × 2.5 | 6030 · 46 % · -0.101 R · t -6.10 | 2840 · 49 % · -0.089 R · t -4.23 | 2840 · 51 % · -0.060 R · t -2.96 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 20 × 2.5 | 1621 · 44 % · -0.058 R · t -1.61 | 825 · 37 % · -0.201 R · t -3.77 | 825 · 38 % · -0.097 R · t -1.67 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 20 × 2.5 | 550 · 43 % · -0.116 R · t -1.59 | 282 · 37 % · -0.198 R · t -1.89 | 282 · 38 % · -0.135 R · t -2.13 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 20 × 2.5 | 806 · 52 % · -0.103 R · t -3.50 | 405 · 50 % · -0.170 R · t -3.76 | 405 · 53 % · -0.140 R · t -2.27 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-15m | 20 × 3 | 5057 · 59 % · -0.070 R · t -4.29 | 2167 · 55 % · -0.110 R · t -5.42 | 2252 · 57 % · -0.071 R · t -2.64 |
| Rebond sur la moyenne en tendance | BTCUSDT-15m | 20 × 3 | 6030 · 46 % · -0.101 R · t -6.10 | 2840 · 49 % · -0.089 R · t -4.23 | 2840 · 51 % · -0.059 R · t -1.95 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-15m | 20 × 3 | 1937 · 46 % · -0.063 R · t -2.00 | 906 · 39 % · -0.187 R · t -3.63 | 906 · 40 % · -0.135 R · t -2.16 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-15m | 20 × 3 | 1937 · 56 % · -0.054 R · t -2.23 | 906 · 61 % · -0.006 R · t -0.15 | 906 · 60 % · -0.043 R · t -2.29 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-15m | 20 × 3 | 484 · 40 % · -0.101 R · t -1.16 | 224 · 34 % · -0.200 R · t -2.12 | 224 · 37 % · -0.049 R · t -0.91 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-15m | 20 × 3 | 1898 · 54 % · -0.049 R · t -1.67 | 903 · 48 % · -0.151 R · t -3.78 | 906 · 52 % · -0.048 R · t -0.23 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-15m | 20 × 3 | 1045 · 56 % · -0.006 R · t 0.58 | 408 · 63 % · +0.047 R · t 1.26 | 408 · 52 % · -0.104 R · t -3.03 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-15m | 20 × 3 | 47 · 23 % · -0.480 R · t -2.70 | 22 · 36 % · -0.331 R · t -0.83 | 22 · 36 % · -0.185 R · t -1.03 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-15m | 20 × 3 | 369 · 56 % · -0.076 R · t -1.75 | 172 · 55 % · -0.092 R · t -1.20 | 172 · 62 % · -0.037 R · t 0.47 |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 20 × 2 | 4693 · 49 % · -0.158 R · t -8.30 | 7780 · 49 % · -0.158 R · t -9.35 | 7780 · 49 % · -0.180 R · t -12.12 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20 × 2 | 7896 · 56 % · -0.185 R · t -13.64 | 11965 · 56 % · -0.162 R · t -14.13 | 12330 · 55 % · -0.166 R · t -16.01 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 20 × 2 | 9576 · 46 % · -0.203 R · t -8.90 | 15232 · 45 % · -0.191 R · t -12.30 | 15232 · 44 % · -0.202 R · t -12.76 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 20 × 2 | 9576 · 52 % · -0.155 R · t -11.47 | 15232 · 53 % · -0.146 R · t -14.33 | 15232 · 54 % · -0.133 R · t -12.95 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 20 × 2 | 4249 · 43 % · -0.176 R · t -4.14 | 6559 · 40 % · -0.196 R · t -8.05 | 6559 · 38 % · -0.235 R · t -9.04 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 20 × 2 | 9381 · 55 % · -0.160 R · t -10.46 | 14973 · 54 % · -0.140 R · t -13.07 | 15232 · 54 % · -0.146 R · t -13.18 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 20 × 2 | 5414 · 54 % · -0.116 R · t -8.05 | 7785 · 56 % · -0.083 R · t -7.09 | 7785 · 55 % · -0.101 R · t -9.31 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 20 × 2 | 2215 · 45 % · -0.141 R · t -3.13 | 3680 · 43 % · -0.153 R · t -5.32 | 3680 · 42 % · -0.174 R · t -5.28 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 20 × 2 | 1380 · 51 % · -0.215 R · t -6.47 | 2174 · 53 % · -0.179 R · t -6.36 | 2174 · 54 % · -0.156 R · t -6.36 |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 20 × 2.5 | 4693 · 49 % · -0.158 R · t -8.30 | 7780 · 49 % · -0.158 R · t -9.35 | 7780 · 50 % · -0.161 R · t -9.07 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 20 × 2.5 | 4368 · 44 % · -0.169 R · t -4.73 | 6476 · 42 % · -0.188 R · t -7.72 | 6476 · 40 % · -0.210 R · t -10.02 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 20 × 2.5 | 4368 · 54 % · -0.131 R · t -7.31 | 6476 · 55 % · -0.131 R · t -9.02 | 6476 · 58 % · -0.098 R · t -6.58 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 20 × 2.5 | 4310 · 53 % · -0.148 R · t -6.23 | 6397 · 50 % · -0.155 R · t -8.61 | 6476 · 50 % · -0.146 R · t -7.37 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20 × 2.5 | 6147 · 53 % · -0.180 R · t -10.97 | 8246 · 54 % · -0.144 R · t -9.83 | 8435 · 53 % · -0.144 R · t -9.84 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 20 × 2.5 | 1526 · 43 % · -0.106 R · t -0.68 | 2072 · 37 % · -0.226 R · t -4.48 | 2072 · 36 % · -0.189 R · t -3.67 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 20 × 2.5 | 2526 · 57 % · -0.082 R · t -3.23 | 3116 · 56 % · -0.081 R · t -4.40 | 3116 · 54 % · -0.102 R · t -5.84 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 20 × 2.5 | 774 · 52 % · -0.204 R · t -4.90 | 1153 · 54 % · -0.171 R · t -4.91 | 1153 · 53 % · -0.181 R · t -6.21 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 20 × 2.5 | 436 · 47 % · -0.016 R · t -0.21 | 640 · 40 % · -0.109 R · t -1.93 | 640 · 42 % · -0.067 R · t -0.34 |
| Rebond sur la moyenne en tendance | BTCUSDT-5m | 20 × 3 | 4693 · 49 % · -0.158 R · t -8.30 | 7780 · 49 % · -0.158 R · t -9.35 | 7780 · 50 % · -0.144 R · t -8.37 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-5m | 20 × 3 | 3978 · 53 % · -0.154 R · t -8.07 | 4655 · 54 % · -0.114 R · t -5.60 | 4753 · 51 % · -0.156 R · t -7.85 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-5m | 20 × 3 | 1541 · 43 % · -0.153 R · t -1.58 | 1958 · 38 % · -0.222 R · t -4.72 | 1958 · 38 % · -0.181 R · t -3.36 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-5m | 20 × 3 | 1541 · 57 % · -0.100 R · t -3.96 | 1958 · 59 % · -0.094 R · t -3.37 | 1958 · 57 % · -0.127 R · t -5.37 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-5m | 20 × 3 | 457 · 42 % · -0.119 R · t 0.15 | 527 · 35 % · -0.266 R · t -1.81 | 527 · 33 % · -0.233 R · t -2.50 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-5m | 20 × 3 | 1522 · 49 % · -0.158 R · t -3.57 | 1939 · 47 % · -0.175 R · t -5.34 | 1958 · 46 % · -0.153 R · t -4.42 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-5m | 20 × 3 | 865 · 54 % · -0.084 R · t -2.73 | 851 · 55 % · -0.091 R · t -2.55 | 851 · 56 % · -0.077 R · t -2.11 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-5m | 20 × 3 | 290 · 55 % · -0.169 R · t -2.38 | 418 · 59 % · -0.112 R · t -1.66 | 418 · 54 % · -0.193 R · t -3.70 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-5m | 20 × 3 | 35 · 34 % · -0.113 R · t 0.00 | 54 · 26 % · -0.414 R · t -1.97 | 54 · 33 % · -0.096 R · t -1.39 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 20 × 2 | — | 8265 · 49 % · -0.283 R · t -19.50 | 8502 · 48 % · -0.282 R · t -19.09 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 20 × 2 | — | 7741 · 54 % · -0.217 R · t -17.01 | 7741 · 53 % · -0.227 R · t -19.00 |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 20 × 2 | — | 5707 · 49 % · -0.300 R · t -16.37 | 5707 · 49 % · -0.311 R · t -14.69 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 20 × 2 | — | 15478 · 39 % · -0.483 R · t -23.48 | 15478 · 39 % · -0.477 R · t -23.20 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 20 × 2 | — | 15478 · 52 % · -0.291 R · t -27.73 | 15478 · 53 % · -0.283 R · t -25.63 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 20 × 2 | — | 7486 · 35 % · -0.515 R · t -15.00 | 7486 · 34 % · -0.531 R · t -15.80 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 20 × 2 | — | 2232 · 51 % · -0.331 R · t -13.02 | 2232 · 51 % · -0.338 R · t -11.36 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 20 × 2 | — | 15283 · 47 % · -0.344 R · t -24.08 | 15478 · 46 % · -0.342 R · t -24.22 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 20 × 2 | — | 3873 · 37 % · -0.428 R · t -7.67 | 3873 · 37 % · -0.419 R · t -7.90 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 20 × 2.5 | — | 5509 · 48 % · -0.253 R · t -12.23 | 5623 · 46 % · -0.293 R · t -15.57 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 20 × 2.5 | — | 2637 · 54 % · -0.198 R · t -8.99 | 2637 · 53 % · -0.209 R · t -9.94 |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 20 × 2.5 | — | 5707 · 49 % · -0.300 R · t -16.37 | 5707 · 50 % · -0.285 R · t -14.86 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 20 × 2.5 | — | 5933 · 36 % · -0.482 R · t -13.72 | 5933 · 35 % · -0.499 R · t -15.76 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 20 × 2.5 | — | 5933 · 54 % · -0.255 R · t -15.47 | 5933 · 54 % · -0.265 R · t -14.86 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 20 × 2.5 | — | 2053 · 33 % · -0.514 R · t -7.22 | 2053 · 32 % · -0.531 R · t -7.48 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 20 × 2.5 | — | 1194 · 53 % · -0.286 R · t -8.43 | 1194 · 51 % · -0.322 R · t -8.32 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 20 × 2.5 | — | 5894 · 43 % · -0.379 R · t -14.56 | 5933 · 43 % · -0.365 R · t -14.17 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 20 × 2.5 | — | 576 · 37 % · -0.330 R · t -0.02 | 576 · 33 % · -0.413 R · t -1.71 |
| Mèche hors bande, clôture dedans (rejet) | BTCUSDT-1m | 20 × 3 | — | 2653 · 46 % · -0.268 R · t -7.81 | 2712 · 45 % · -0.261 R · t -8.57 |
| Rebond sur la moyenne en tendance | BTCUSDT-1m | 20 × 3 | — | 5707 · 49 % · -0.300 R · t -16.37 | 5707 · 49 % · -0.303 R · t -15.86 |
| Clôture hors bande (1re), pari sur le retour | BTCUSDT-1m | 20 × 3 | — | 1575 · 35 % · -0.461 R · t -6.82 | 1575 · 33 % · -0.486 R · t -6.42 |
| Clôture hors bande (1re), pari sur la continuation | BTCUSDT-1m | 20 × 3 | — | 1575 · 56 % · -0.225 R · t -7.47 | 1575 · 57 % · -0.217 R · t -6.69 |
| Squeeze puis cassure, pari sur la cassure | BTCUSDT-1m | 20 × 3 | — | 392 · 55 % · -0.287 R · t -5.55 | 392 · 51 % · -0.324 R · t -5.09 |
| Retour dans les bandes après une clôture dehors | BTCUSDT-1m | 20 × 3 | — | 1571 · 42 % · -0.394 R · t -6.39 | 1575 · 42 % · -0.358 R · t -5.13 |
| Excursion forte (> 0,5 ATR hors bande), pari sur le retour | BTCUSDT-1m | 20 × 3 | — | 402 · 33 % · -0.474 R · t -2.79 | 402 · 31 % · -0.505 R · t -2.21 |
| W de Bollinger (2e creux dans les bandes), achat au passage de la moyenne | BTCUSDT-1m | 20 × 3 | — | 634 · 53 % · -0.197 R · t -5.24 | 634 · 54 % · -0.200 R · t -5.29 |
| Marche sur la bande (3 clôtures dehors), pari sur le retour | BTCUSDT-1m | 20 × 3 | — | 22 · 55 % · +0.439 R · t 1.56 | 22 · 36 % · -0.023 R · t 0.29 |
