# « Mèche rejetée » : prévoir quand le prix colle à la bande

Bandes 20 × 2, 4h, BTC + top 30 de chaque année (sans biais du survivant), archives Binance 2020-2026, frais OKX. 71515 signaux. « Colle à la bande » = le stop (juste au-delà de la mèche) est touché avant que le prix revienne à la moyenne. Avant juillet 2024 → après. Script : `study/meche_signaux.js`.

**Tous les signaux :** colle à la bande 62 % → 62 % · résultat -0.20 R <small>(t -28.5, 46793)</small> → -0.21 R <small>(t -21.0, 24722)</small> · sans frais -0.05 R <small>(t -6.8, 46793)</small> → -0.04 R <small>(t -3.8, 24722)</small>.


## En bref

1. **On peut en partie prévoir quand le prix va coller à la bande.** Le collage baisse de 62 % à environ 45-50 % avec :
   - une **bougie de la bonne couleur** (rouge pour une vente) : 55 % au lieu de 69 % ;
   - une **divergence RSI** : 53 % au lieu de 63 % ;
   - un **gros volume** (plus de 2 × la moyenne) : 51-53 % ;
   - une **longue mèche** (plus de 50 % de la bougie) : 57 %.

   À l’inverse, le prix colle plus souvent quand il « marchait » déjà le long de la bande, quand les bandes s’écartent, quand le RSI est au-dessus de 70 et quand la moyenne monte fort contre le trade.
2. **Clôture proche de la bande : c’est l’inverse de ton impression.** Plus la clôture est près de la bande, plus le prix colle : **76 %** de stops quand elle est à moins de 15 % de la bande, 16 % quand elle est près de la moyenne. Une clôture collée à la bande montre que les acheteurs (pour une vente) sont encore là. Près de la moyenne, le stop saute rarement, mais l’objectif est tout près, donc le gain est petit. Les deux finissent perdants (−0,27 R et −0,12 R).
3. **Mettre plus de levier près de la bande aggrave les pertes** (−0,22 R au lieu de −0,20 R), puisque c’est la tranche la plus perdante.
4. **Aucune combinaison ne devient gagnante de façon fiable.**
   - La règle choisie automatiquement sur la période d’avant juillet 2024 (+0,18 R) s’effondre ensuite (−0,36 R).
   - La meilleure combinaison vue à la main, « bonne couleur + volume > 2 », fait −0,11 R avant puis +0,02 R après. C’est du hasard.
   - Sans aucun frais, la stratégie est déjà à −0,04 R. Le problème n’est pas que les frais : quand le prix rejette la bande, il ne revient à la moyenne qu’une fois sur trois avant de toucher un stop aussi serré.

**Conclusion : on laisse tomber la « mèche rejetée ».** Le seul enseignement utile : ces signaux (couleur, divergence, volume, marche le long de la bande) disent quand une cassure a plus de chances de continuer. Ils pourraient servir de filtre à la stratégie de cassure plutôt qu’à celle de rejet. Ce serait une piste à tester à part.

### Où clôture la bougie (0 = collée à la bande, 1 = à la moyenne)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| 0 à 15 % (tout près de la bande) | 76 % → 76 % | -0.27 R <small>(t -19.2, 18642)</small> | -0.27 R <small>(t -14.0, 10223)</small> |
| 15 à 30 % | 65 % → 65 % | -0.18 R <small>(t -14.9, 12814)</small> | -0.18 R <small>(t -10.4, 6608)</small> |
| 30 à 50 % | 50 % → 51 % | -0.13 R <small>(t -11.5, 8934)</small> | -0.14 R <small>(t -8.9, 4484)</small> |
| 50 à 75 % | 34 % → 36 % | -0.12 R <small>(t -11.1, 4668)</small> | -0.16 R <small>(t -10.3, 2374)</small> |
| 75 à 100 % (près de la moyenne) | 16 % → 16 % | -0.12 R <small>(t -11.0, 1735)</small> | -0.13 R <small>(t -9.1, 1033)</small> |

### Clôtures au-delà de la bande sur les 10 bougies d’avant (le prix « marche » le long de la bande)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| aucune | 59 % → 61 % | -0.24 R <small>(t -24.3, 19471)</small> | -0.26 R <small>(t -18.1, 10181)</small> |
| 1 à 2 | 61 % → 60 % | -0.18 R <small>(t -15.0, 16437)</small> | -0.15 R <small>(t -9.1, 8946)</small> |
| 3 ou plus | 67 % → 69 % | -0.15 R <small>(t -9.4, 10885)</small> | -0.21 R <small>(t -8.8, 5595)</small> |

### Mèches qui ont touché la bande sur les 10 bougies d’avant

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| 0 ou 1 | 59 % → 59 % | -0.24 R <small>(t -23.0, 16609)</small> | -0.23 R <small>(t -15.0, 8599)</small> |
| 2 à 4 | 62 % → 62 % | -0.19 R <small>(t -17.1, 18624)</small> | -0.21 R <small>(t -13.6, 9909)</small> |
| 5 ou plus | 65 % → 66 % | -0.15 R <small>(t -9.4, 11560)</small> | -0.17 R <small>(t -7.7, 6214)</small> |

### Pente de la moyenne sur 10 bougies contre le trade (en ATR)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| dans le sens du trade ou plate | 60 % → 61 % | -0.27 R <small>(t -23.7, 13707)</small> | -0.23 R <small>(t -13.4, 7452)</small> |
| contre, faible (0 à 1,5) | 62 % → 62 % | -0.18 R <small>(t -20.0, 28067)</small> | -0.19 R <small>(t -14.7, 14193)</small> |
| contre, moyenne (1,5 à 3) | 67 % → 69 % | -0.10 R <small>(t -3.8, 4976)</small> | -0.22 R <small>(t -7.0, 3043)</small> |
| contre, forte (> 3) | 74 % → 91 % | -0.19 R <small>(t -0.6, 43)</small> | -0.96 R <small>(t -7.7, 34)</small> |

### Écartement des bandes sur 5 bougies (largeur ÷ largeur 5 bougies avant)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| se resserrent | 56 % → 57 % | -0.21 R <small>(t -19.2, 15294)</small> | -0.23 R <small>(t -14.5, 8135)</small> |
| stables | 61 % → 61 % | -0.24 R <small>(t -14.3, 7408)</small> | -0.21 R <small>(t -8.9, 4049)</small> |
| s’écartent un peu | 62 % → 63 % | -0.18 R <small>(t -10.4, 8423)</small> | -0.21 R <small>(t -9.0, 4564)</small> |
| s’écartent fort | 67 % → 68 % | -0.18 R <small>(t -13.7, 15668)</small> | -0.19 R <small>(t -9.8, 7974)</small> |

### Compression 10 bougies avant (rang de la largeur)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| bandes serrées (< 20 %) | 62 % → 62 % | -0.25 R <small>(t -19.2, 13564)</small> | -0.24 R <small>(t -12.7, 6987)</small> |
| moyennes | 62 % → 63 % | -0.20 R <small>(t -18.3, 18581)</small> | -0.22 R <small>(t -14.2, 10030)</small> |
| larges (> 60 %) | 62 % → 62 % | -0.15 R <small>(t -11.9, 14648)</small> | -0.17 R <small>(t -9.4, 7705)</small> |

### Divergence RSI (nouveau sommet / creux du prix, RSI moins haut / bas)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| oui | 53 % → 53 % | -0.11 R <small>(t -8.1, 8062)</small> | -0.13 R <small>(t -6.8, 4480)</small> |
| non | 63 % → 64 % | -0.22 R <small>(t -27.3, 38731)</small> | -0.23 R <small>(t -19.9, 20242)</small> |

### RSI 14 dans le sens de l’excès (vente : RSI ; achat : 100 − RSI)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| < 60 | 52 % → 53 % | -0.20 R <small>(t -25.8, 22674)</small> | -0.19 R <small>(t -16.2, 11636)</small> |
| 60 à 70 | 69 % → 69 % | -0.20 R <small>(t -16.5, 19386)</small> | -0.22 R <small>(t -13.2, 10518)</small> |
| > 70 (suracheté / survendu) | 77 % → 78 % | -0.18 R <small>(t -5.8, 4733)</small> | -0.25 R <small>(t -6.0, 2568)</small> |

### Taille de la mèche (part de la bougie)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| < 30 % | 65 % → 65 % | -0.22 R <small>(t -16.3, 16245)</small> | -0.25 R <small>(t -13.7, 9085)</small> |
| 30 à 50 % | 63 % → 63 % | -0.20 R <small>(t -16.4, 14616)</small> | -0.18 R <small>(t -10.2, 7647)</small> |
| > 50 % (longue mèche) | 57 % → 58 % | -0.17 R <small>(t -17.3, 15932)</small> | -0.18 R <small>(t -12.6, 7990)</small> |

### Couleur de la bougie dans le sens du trade (vente : bougie rouge)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| oui | 55 % → 55 % | -0.14 R <small>(t -17.9, 24338)</small> | -0.15 R <small>(t -13.5, 12835)</small> |
| non | 69 % → 71 % | -0.26 R <small>(t -22.2, 22455)</small> | -0.27 R <small>(t -16.2, 11887)</small> |

### Trade contre la tendance de fond (EMA 200)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| oui, contre la tendance | 64 % → 64 % | -0.20 R <small>(t -23.1, 31049)</small> | -0.23 R <small>(t -18.3, 16677)</small> |
| non, avec la tendance | 58 % → 59 % | -0.19 R <small>(t -16.6, 15744)</small> | -0.17 R <small>(t -10.3, 8045)</small> |

### ADX 14 (force de la tendance)

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| < 20 | 60 % → 60 % | -0.27 R <small>(t -25.2, 15009)</small> | -0.27 R <small>(t -16.7, 7988)</small> |
| 20 à 30 | 62 % → 63 % | -0.19 R <small>(t -16.6, 17770)</small> | -0.18 R <small>(t -10.3, 9067)</small> |
| > 30 | 63 % → 63 % | -0.13 R <small>(t -9.1, 14014)</small> | -0.18 R <small>(t -10.1, 7667)</small> |

### Volume de la bougie ÷ moyenne 20

| Tranche | Colle à la bande : avant → après | Résultat : avant | après |
|---|---|---|---|
| < 1 | 66 % → 67 % | -0.24 R <small>(t -19.6, 17904)</small> | -0.27 R <small>(t -16.3, 9579)</small> |
| 1 à 2 | 60 % → 61 % | -0.17 R <small>(t -17.6, 23250)</small> | -0.19 R <small>(t -13.3, 11970)</small> |
| > 2 | 53 % → 51 % | -0.18 R <small>(t -11.8, 5639)</small> | -0.08 R <small>(t -3.6, 3173)</small> |

## Règle combinée (choisie avant juillet 2024, vérifiée après)

Conditions retenues, dans l’ordre : **Pente de la moyenne sur 10 bougies contre le trade : contre, moyenne (1,5 à 3)** + **Clôtures au-delà de la bande sur les 10 bougies d’avant : 1 à 2** + **Mèches qui ont touché la bande sur les 10 bougies d’avant : 5 ou plus**.

| | Signaux | Colle à la bande | Résultat (frais OKX) | Sans frais |
|---|---|---|---|---|
| Avant juillet 2024 (choix) | 304 | 63 % | +0.18 R <small>(t 1.5, 304)</small> | +0.29 R <small>(t 2.5, 304)</small> |
| **Après (vérification)** | 238 | 74 % | **-0.36 R <small>(t -3.5, 238)</small>** | -0.24 R <small>(t -2.3, 238)</small> |

**Risque doublé quand la clôture est tout près de la bande (< 15 %)** : résultat moyen pondéré -0.22 R → -0.23 R (contre -0.20 → -0.21 R sans pondération).

## Combinaisons des signaux qui réduisent le collage

*Choisies en regardant les tableaux ci-dessus (les deux périodes) : c’est un cas favorable, pas une vraie vérification.*

| Combinaison | Signaux avant → après | Colle à la bande | Résultat : avant | après | Sans frais : après |
|---|---|---|---|---|---|
| Divergence RSI + bougie de la bonne couleur | 5799 → 3189 | 49 % → 49 % | -0.10 R <small>(t -6.9, 5799)</small> | -0.11 R <small>(t -5.6, 3189)</small> | -0.02 R <small>(t -0.9, 3189)</small> |
| Divergence + bonne couleur + volume > 1 | 4622 → 2560 | 47 % → 46 % | -0.09 R <small>(t -5.5, 4622)</small> | -0.08 R <small>(t -3.5, 2560)</small> | +0.01 R <small>(t 0.3, 2560)</small> |
| Bonne couleur + longue mèche (> 50 %) + RSI < 60 | 3591 → 1772 | 44 % → 46 % | -0.13 R <small>(t -7.7, 3591)</small> | -0.18 R <small>(t -7.9, 1772)</small> | -0.07 R <small>(t -2.9, 1772)</small> |
| Bonne couleur + volume > 2 | 2576 → 1515 | 45 % → 40 % | -0.11 R <small>(t -5.8, 2576)</small> | +0.02 R <small>(t 0.8, 1515)</small> | +0.10 R <small>(t 3.3, 1515)</small> |
| Divergence + bonne couleur + clôture à plus de 50 % de la bande | 1254 → 759 | 23 % → 28 % | -0.04 R <small>(t -2.3, 1254)</small> | -0.13 R <small>(t -5.5, 759)</small> | -0.05 R <small>(t -2.3, 759)</small> |
