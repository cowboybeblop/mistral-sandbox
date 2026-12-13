# Collage à la bande : trader dans son sens, et filtrer les cassures

BTC + top 30 de chaque année (sans biais du survivant), 4h, archives Binance 2020-2026, frais OKX. Avant juillet 2024 → après. Script : `study/collage_bande.js`.


## En bref

- **A. Trader dans le sens de la bande quand le prix risque de coller : environ zéro.** Sans filtre, on fait −0,01 puis +0,01 R par trade. La meilleure règle (avec la tendance de fond EMA 200, et moyenne des bandes pas encore en pente dans le sens du trade) fait +0,23 R avant juillet 2024, puis seulement **+0,08 R après** (t 1,9). C’est un petit gain réel mais fragile, qui a fondu des deux tiers. Pas assez solide pour en faire une stratégie.
- **B. Comme filtres de la stratégie initiale 65 × 2,9 : un petit gain régulier.** Deux tranches perdent sur les deux périodes :
  - les cassures qui clôturent à peine au-delà de la bande (moins de 0,3 ATR) : −0,23 puis −0,14 R ;
  - les cassures contre la tendance de fond (EMA 200) : +0,03 puis +0,05 R.

  Les écarter fait passer la stratégie de +0,20 à **+0,26 R** avant juillet 2024 et de +0,18 à **+0,20 R** après. La règle « optimisée » automatiquement (+0,77 R avant) retombe à +0,14 R après : elle avait eu de la chance.
- **Mais en portefeuille, le filtre n’aide pas sur toute la période :** il améliore la 2e moitié (2025-2026) et dégrade la 1re (juillet 2024 → juin 2025) (voir docs/RISQUE_DEPUIS_2024_LARGE.md). Gain trop petit et pas assez régulier pour le rendre obligatoire. Option possible, pas une règle.

## A. Au signal « mèche sortie, clôture à l’intérieur », trader DANS le sens de la bande

**Sans filtre :** sortie à la moyenne -0.01 R <small>(t -1.0, 46793)</small> → +0.01 R <small>(t 0.6, 24722)</small> · laisser courir -0.01 R <small>(t -1.0, 46793)</small> → -0.00 R <small>(t -0.1, 24722)</small>


**Où clôture la bougie (en ATR depuis la bande ; négatif = à l’intérieur)**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| plus de 1 ATR à l’intérieur | -0.04 R <small>(t -0.6, 2351)</small> | +0.22 R <small>(t 1.6, 1464)</small> | -0.03 R <small>(t -0.4, 2351)</small> | +0.19 R <small>(t 1.3, 1464)</small> |
| 0,3 à 1 ATR à l’intérieur | -0.02 R <small>(t -1.0, 22502)</small> | +0.02 R <small>(t 0.8, 11665)</small> | -0.03 R <small>(t -1.7, 22502)</small> | +0.02 R <small>(t 0.8, 11665)</small> |
| tout près de la bande (< 0,3 ATR) | -0.00 R <small>(t -0.1, 21940)</small> | -0.03 R <small>(t -1.5, 11593)</small> | +0.01 R <small>(t 0.5, 21940)</small> | -0.05 R <small>(t -2.7, 11593)</small> |

**Clôtures au-delà de la bande sur les 10 bougies d’avant (marche le long de la bande)**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| aucune | +0.00 R <small>(t 0.0, 19471)</small> | +0.04 R <small>(t 1.3, 10181)</small> | -0.00 R <small>(t -0.2, 19471)</small> | +0.03 R <small>(t 1.0, 10181)</small> |
| 1 à 2 | -0.01 R <small>(t -0.8, 16437)</small> | -0.07 R <small>(t -3.1, 8946)</small> | -0.00 R <small>(t -0.1, 16437)</small> | -0.09 R <small>(t -3.8, 8946)</small> |
| 3 ou plus | -0.03 R <small>(t -1.8, 10885)</small> | +0.09 R <small>(t 3.0, 5595)</small> | -0.04 R <small>(t -2.8, 10885)</small> | +0.07 R <small>(t 2.5, 5595)</small> |

**Pente de la moyenne sur 10 bougies dans le sens du trade (ATR)**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| contre ou plate | +0.01 R <small>(t 0.3, 13707)</small> | +0.08 R <small>(t 2.0, 7452)</small> | +0.02 R <small>(t 1.1, 13707)</small> | +0.09 R <small>(t 2.3, 7452)</small> |
| 0 à 1,5 | -0.02 R <small>(t -1.1, 28067)</small> | -0.02 R <small>(t -1.1, 14193)</small> | -0.03 R <small>(t -1.7, 28067)</small> | -0.04 R <small>(t -2.0, 14193)</small> |
| > 1,5 | -0.02 R <small>(t -0.9, 5019)</small> | +0.01 R <small>(t 0.2, 3077)</small> | -0.02 R <small>(t -0.9, 5019)</small> | -0.03 R <small>(t -0.8, 3077)</small> |

**Écartement des bandes sur 5 bougies**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| stables ou se resserrent | -0.00 R <small>(t -0.0, 22702)</small> | +0.00 R <small>(t 0.1, 12184)</small> | -0.01 R <small>(t -0.4, 22702)</small> | -0.02 R <small>(t -0.5, 12184)</small> |
| s’écartent un peu | -0.05 R <small>(t -2.2, 8423)</small> | +0.00 R <small>(t 0.1, 4564)</small> | -0.04 R <small>(t -1.8, 8423)</small> | +0.00 R <small>(t 0.1, 4564)</small> |
| s’écartent fort | -0.01 R <small>(t -0.4, 15668)</small> | +0.03 R <small>(t 1.2, 7974)</small> | -0.00 R <small>(t -0.2, 15668)</small> | +0.02 R <small>(t 0.7, 7974)</small> |

**RSI 14 dans le sens du trade**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| < 60 | -0.04 R <small>(t -2.0, 22674)</small> | +0.02 R <small>(t 0.7, 11636)</small> | -0.04 R <small>(t -1.8, 22674)</small> | +0.03 R <small>(t 0.8, 11636)</small> |
| 60 à 70 | +0.02 R <small>(t 1.2, 19386)</small> | +0.00 R <small>(t 0.0, 10518)</small> | +0.02 R <small>(t 1.1, 19386)</small> | -0.03 R <small>(t -1.5, 10518)</small> |
| > 70 | +0.01 R <small>(t 0.4, 4733)</small> | -0.00 R <small>(t -0.0, 2568)</small> | -0.01 R <small>(t -0.7, 4733)</small> | -0.02 R <small>(t -1.1, 2568)</small> |

**Divergence RSI contre le trade**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| oui | -0.01 R <small>(t -0.6, 8062)</small> | -0.01 R <small>(t -0.3, 4480)</small> | -0.01 R <small>(t -0.3, 8062)</small> | -0.02 R <small>(t -0.5, 4480)</small> |
| non | -0.01 R <small>(t -0.8, 38731)</small> | +0.02 R <small>(t 0.9, 20242)</small> | -0.01 R <small>(t -1.0, 38731)</small> | +0.00 R <small>(t 0.1, 20242)</small> |

**Mèche contre le trade (part de la bougie)**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| < 20 % | -0.01 R <small>(t -0.2, 9206)</small> | +0.01 R <small>(t 0.2, 5236)</small> | -0.02 R <small>(t -1.0, 9206)</small> | -0.01 R <small>(t -0.3, 5236)</small> |
| 20 à 50 % | -0.02 R <small>(t -1.3, 21655)</small> | -0.02 R <small>(t -1.3, 11496)</small> | -0.01 R <small>(t -0.7, 21655)</small> | -0.05 R <small>(t -2.3, 11496)</small> |
| > 50 % | -0.00 R <small>(t -0.0, 15932)</small> | +0.06 R <small>(t 1.8, 7990)</small> | -0.00 R <small>(t -0.2, 15932)</small> | +0.07 R <small>(t 2.0, 7990)</small> |

**Bougie de la couleur du trade**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| oui | +0.01 R <small>(t 0.3, 22099)</small> | +0.04 R <small>(t 1.9, 11602)</small> | +0.00 R <small>(t 0.2, 22099)</small> | +0.02 R <small>(t 0.9, 11602)</small> |
| non | -0.03 R <small>(t -1.6, 24694)</small> | -0.02 R <small>(t -0.7, 13120)</small> | -0.03 R <small>(t -1.6, 24694)</small> | -0.02 R <small>(t -0.9, 13120)</small> |

**Volume ÷ moyenne 20**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| < 1 | -0.02 R <small>(t -1.3, 17904)</small> | -0.02 R <small>(t -0.8, 9579)</small> | -0.01 R <small>(t -0.6, 17904)</small> | -0.06 R <small>(t -2.5, 9579)</small> |
| 1 à 2 | -0.01 R <small>(t -0.6, 23250)</small> | +0.03 R <small>(t 1.4, 11970)</small> | -0.02 R <small>(t -1.2, 23250)</small> | +0.04 R <small>(t 1.4, 11970)</small> |
| > 2 | +0.02 R <small>(t 0.6, 5639)</small> | +0.02 R <small>(t 0.3, 3173)</small> | +0.02 R <small>(t 0.6, 5639)</small> | +0.02 R <small>(t 0.4, 3173)</small> |

**Tendance de fond (EMA 200) dans le sens du trade**

| Tranche | sortie à la moyenne : avant | après | laisser courir : avant | après |
|---|---|---|---|---|
| oui | +0.07 R <small>(t 4.9, 31049)</small> | +0.01 R <small>(t 0.7, 16677)</small> | +0.08 R <small>(t 5.3, 31049)</small> | +0.00 R <small>(t 0.2, 16677)</small> |
| non | -0.17 R <small>(t -10.1, 15744)</small> | +0.01 R <small>(t 0.2, 8045)</small> | -0.19 R <small>(t -11.6, 15744)</small> | -0.01 R <small>(t -0.4, 8045)</small> |

**Règle combinée pour « sortie à la moyenne » (choisie avant juillet 2024)** : Tendance de fond : oui + Pente de la moyenne sur 10 bougies dans le sens du trade : contre ou plate → avant +0.23 R <small>(t 6.9, 6403)</small> · **après +0.08 R <small>(t 1.9, 3598)</small>** (sans filtre après : +0.01 R <small>(t 0.6, 24722)</small>).

**Règle combinée pour « laisser courir » (choisie avant juillet 2024)** : Tendance de fond : oui + Pente de la moyenne sur 10 bougies dans le sens du trade : contre ou plate → avant +0.27 R <small>(t 7.6, 6403)</small> · **après +0.07 R <small>(t 1.6, 3598)</small>** (sans filtre après : -0.00 R <small>(t -0.1, 24722)</small>).

## B. Les indices comme filtres de la stratégie initiale (65 × 2,9)

**Sans filtre :** cassure 65 × 2,9 +0.20 R <small>(t 3.7, 2469)</small> → +0.18 R <small>(t 3.0, 1202)</small>


**Clôture au-delà de la bande (en ATR)**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| < 0,3 ATR | -0.23 R <small>(t -1.8, 191)</small> | -0.14 R <small>(t -0.8, 104)</small> |
| 0,3 à 1 ATR | +0.26 R <small>(t 2.5, 1152)</small> | +0.16 R <small>(t 2.0, 573)</small> |
| > 1 ATR | +0.23 R <small>(t 3.8, 1055)</small> | +0.25 R <small>(t 2.5, 495)</small> |

**Clôtures au-delà de la bande sur les 10 bougies d’avant (marche le long de la bande)**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| aucune | +0.16 R <small>(t 2.1, 544)</small> | +0.41 R <small>(t 2.0, 185)</small> |
| 1 à 2 | +0.31 R <small>(t 2.8, 1043)</small> | +0.12 R <small>(t 1.6, 524)</small> |
| 3 ou plus | +0.11 R <small>(t 1.4, 882)</small> | +0.15 R <small>(t 1.6, 493)</small> |

**Pente de la moyenne sur 10 bougies dans le sens du trade (ATR)**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| contre ou plate | +0.32 R <small>(t 2.1, 139)</small> | +0.88 R <small>(t 4.3, 76)</small> |
| 0 à 1,5 | +0.21 R <small>(t 3.3, 2033)</small> | +0.12 R <small>(t 1.7, 977)</small> |
| > 1,5 | +0.09 R <small>(t 0.8, 297)</small> | +0.21 R <small>(t 1.3, 149)</small> |

**Écartement des bandes sur 5 bougies**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| stables ou se resserrent | +0.20 R <small>(t 1.5, 278)</small> | +0.36 R <small>(t 1.6, 95)</small> |
| s’écartent un peu | +0.12 R <small>(t 1.2, 344)</small> | +0.33 R <small>(t 1.5, 160)</small> |
| s’écartent fort | +0.22 R <small>(t 3.2, 1847)</small> | +0.13 R <small>(t 2.1, 947)</small> |

**RSI 14 dans le sens du trade**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| < 60 | — | — |
| 60 à 70 | +0.07 R <small>(t 0.5, 389)</small> | +0.20 R <small>(t 1.0, 200)</small> |
| > 70 | +0.23 R <small>(t 3.8, 2080)</small> | +0.17 R <small>(t 2.9, 1002)</small> |

**Divergence RSI contre le trade**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| oui | +0.32 R <small>(t 1.8, 102)</small> | -0.13 R <small>(t -0.4, 23)</small> |
| non | +0.20 R <small>(t 3.4, 2367)</small> | +0.18 R <small>(t 3.0, 1179)</small> |

**Mèche contre le trade (part de la bougie)**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| < 20 % | +0.18 R <small>(t 3.1, 1181)</small> | +0.18 R <small>(t 2.1, 656)</small> |
| 20 à 50 % | +0.18 R <small>(t 2.4, 1141)</small> | +0.16 R <small>(t 1.8, 460)</small> |
| > 50 % | +0.60 R <small>(t 1.0, 147)</small> | +0.25 R <small>(t 1.2, 86)</small> |

**Bougie de la couleur du trade**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| oui | +0.21 R <small>(t 3.7, 2468)</small> | +0.18 R <small>(t 3.0, 1202)</small> |
| non | -1.02 R <small>(t 0.0, 1)</small> | — |

**Volume ÷ moyenne 20**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| < 1 | -0.05 R <small>(t -0.3, 90)</small> | +0.37 R <small>(t 0.8, 29)</small> |
| 1 à 2 | +0.09 R <small>(t 1.1, 693)</small> | +0.17 R <small>(t 1.4, 328)</small> |
| > 2 | +0.26 R <small>(t 3.6, 1686)</small> | +0.17 R <small>(t 2.6, 845)</small> |

**Tendance de fond (EMA 200) dans le sens du trade**

| Tranche | cassure 65 × 2,9 : avant | après |
|---|---|---|
| oui | +0.22 R <small>(t 3.7, 2312)</small> | +0.19 R <small>(t 3.0, 1114)</small> |
| non | +0.03 R <small>(t 0.2, 157)</small> | +0.05 R <small>(t 0.2, 88)</small> |

**Règle combinée pour « cassure 65 × 2,9 » (choisie avant juillet 2024)** : Clôtures au-delà de la bande sur les 10 bougies d’avant : 1 à 2 + Clôture au-delà de la bande : 0,3 à 1 ATR + Volume ÷ moyenne 20 : > 2 → avant +0.77 R <small>(t 2.1, 272)</small> · **après +0.14 R <small>(t 1.0, 130)</small>** (sans filtre après : +0.18 R <small>(t 3.0, 1202)</small>).

### Filtre simple, fixé à l’avance (deux tranches négatives sur les deux périodes)

| Filtre | Avant juillet 2024 | Après |
|---|---|---|
| Sans filtre | +0.20 R <small>(t 3.7, 2469)</small> | +0.18 R <small>(t 3.0, 1202)</small> |
| Clôture à au moins 0,3 ATR au-delà de la bande | +0.24 R <small>(t 4.0, 2207)</small> | +0.20 R <small>(t 3.2, 1068)</small> |
| Avec la tendance de fond (EMA 200) | +0.22 R <small>(t 3.7, 2312)</small> | +0.19 R <small>(t 3.0, 1114)</small> |
| **Les deux (filtre simple)** | +0.26 R <small>(t 4.0, 2071)</small> | +0.20 R <small>(t 3.1, 990)</small> |
