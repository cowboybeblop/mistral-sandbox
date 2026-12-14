# Touche de la bande basse de Bollinger en 15 min — observation 2020-2023 (100 images + 103 080 touches)

Protocole figé avant le premier lancement : `TOUCHE_BASSE_15M_PROTOCOLE.md`. Scripts : `study/touche_basse_15m.js` (touches, indicateurs, galerie) et `study/touche_basse_analyse.js` (tableaux). **Galerie : `galerie_touche_basse/touche_001.jpg` à `touche_100.jpg`.** Chaque image montre 60 bougies avant la touche, la bougie de touche (jaune) et 40 bougies après, avec Bollinger 20 × 2, EMA 50 / 200, VWAP, Supertrend, pivots, FVG / OB, Fibonacci, volume, RSI + Stoch RSI, MACD, et à droite la valeur de 69 indicateurs à la clôture de la touche.

## En bref

- **Toucher la bande basse en 15 min ne donne presque aucun avantage, avant même les frais.** 8 h après une touche, le prix est en moyenne +0,10 ATR plus haut ; après une bougie prise au hasard, +0,06 ATR. Un achat à la clôture de la touche (objectif la moyenne, stop 1 ATR sous le plus bas) fait −0,01 R avant frais et **−0,31 R après frais**, chaque année de 2020 à 2023, sur BTC + ETH comme sur les autres cryptos. Vendre à la touche perd aussi (−0,54 ATR à 8 h).
- **Les frais pèsent 4 fois plus que tout le mouvement qui suit.** Un aller-retour coûte 0,38 ATR en médiane (0,45 en moyenne). Le prix rebondit vers la moyenne dans 55 % des cas, mais la moyenne n'est qu'à 1,27 ATR (médiane), et le stop à 1,47 ATR.
- **Les indicateurs prédisent l'issue, pas le gain.** Plusieurs mesures séparent nettement les rebonds des continuations (Williams %R, position dans Donchian, %B, z-score, RSI : AUC 0,64 à 0,66 ; 78-80 % de rebonds dans le meilleur quintile contre 39-40 % dans le pire). Mais ce qui rend le rebond plus probable le rend aussi **plus petit** : la clôture est déjà remontée près de la moyenne. Le résultat avant frais ne change presque pas d'un quintile à l'autre (écart de 0,10 R au plus). C'est la leçon principale de cette étude.
- **Le seul effet réel est petit et va contre l'intuition** : plus la touche est violente (grosse bougie rouge, clôture loin sous la bande, MACD très négatif), plus le prix est **haut** 8 h plus tard (+0,30 ATR contre −0,14). C'est un léger retour à la moyenne. Il vaut +0,06 R avant frais dans le meilleur quintile, soit 5 fois moins que les frais.
- **Plus la crypto est volatile, moins les frais pèsent.** Ils passent de 0,88 ATR (ATR < 0,41 % du prix) à 0,18 ATR (ATR > 1 %). Même là, l'achat naïf perd −0,13 R. La meilleure combinaison, choisie après coup (forte volatilité + MACD très négatif), fait −0,05 R après frais : +0,01 en 2020, −0,02 en 2021, −0,11 en 2022, −0,14 en 2023. Elle se dégrade chaque année. Ce n'est pas une piste.

**Conclusion pour le bot 15 min :** la touche de la bande basse, lue à la clôture de la bougie, ne contient pas d'avantage exploitable. Aucun indicateur du terminal n'en crée un : ils trient l'issue, pas l'argent. Ce qui pourrait encore changer la donne ne se voit pas à la clôture. Ce serait **le prix et les frais d'entrée au moment même du contact**, par exemple un ordre limite posé sur la bande, frais maker 0,08 % sans glissement. C'est exactement l'objet de la 2e série de 100 images, avec un piège connu : un ordre limite sur la bande est rempli justement quand le prix la traverse.

## Ce que les 100 images ont montré à l'œil, et ce que les chiffres en disent

Les impressions ont été notées en regardant les 100 graphiques, avant de calculer les tableaux qui suivent.

| Impression à l'œil | Ce que disent les 103 080 touches |
|---|---|
| Une grosse bougie rouge qui traverse la bande annonce une continuation (#8, #11, #18, #26, #38, #44, #65, #72) | **Vrai pour l'issue** : 53 % de continuations contre 42 %. **Faux pour l'argent** : 8 h plus tard, le prix est en moyenne **plus haut** (+0,28 ATR contre +0,07). La continuation est courte, puis le prix revient |
| Une touche qui sort d'une compression (bandes étroites et plates) est une cassure baissière (#42, #62, #65, #72, #81, #90) | Faux : 61 % de rebonds, parce que la moyenne est toute proche. Et c'est la pire tranche après frais (−0,36 R), car l'ATR est petit et les frais pèsent plus |
| En tendance haussière (au-dessus de l'EMA 200), la touche rebondit (#5, #10, #14, #17, #23, #24, #86) | Un peu : 57 % de rebonds contre 54 % en tendance baissière, et +0,33 ATR à 8 h contre −0,06. Après frais : −0,27 R contre −0,33 R. Les deux perdent |
| Après une longue baisse, la touche marque la fin (#34, #53, #59, #69) | Non : 54 % de rebonds, comme la moyenne |
| Une petite touche avec une longue mèche rebondit (#2, #22, #93) | Oui pour l'issue (63 % de rebonds), non pour l'argent (−0,03 R avant frais) |
| Beaucoup de « rebonds » sont suivis d'une nouvelle baisse (#1, #4, #7, #16, #25) | Oui : la moyenne est proche (1,27 ATR) et le mouvement médian sur 8 h fait ±2,4 ATR dans les deux sens. Toucher la moyenne ne dit pas où le prix va ensuite |
| Gros volume à la touche = capitulation | Rien de net : 51 % de rebonds, −0,26 R après frais |

Rappel (`MOUVEMENTS_1000.md`, leçon 11 du skill) : à l'œil, sur des graphiques coupés au moment de décider, on fait 17 bonnes réponses sur 40, moins que le hasard. Ici, l'œil a bien vu quand le prix **continue**, mais pas **combien** il continue. C'est la différence entre un taux de réussite et un résultat.

## Pour la 2e série (images coupées au moment exact du contact)

À décider ensemble. Proposition :
- **Données 1 minute** pour couper l'image à la minute du contact (5 min suffit à ±5 min près). On les télécharge seulement pour les cas tirés.
- **Test à l'aveugle** : ces images, sans la suite, permettent de mesurer si une lecture (la mienne, la tienne ou celle d'un agent) bat le hasard pour annoncer rebond ou continuation. Le score se compare à 50 %, et au score d'une règle simple (Williams %R, %B) qui fait déjà 66 % d'AUC.
- **En parallèle, sur toutes les touches**, mesurer le vrai résultat d'un **ordre limite posé sur la bande basse** : prix d'entrée = bande, frais maker 0,08 %, rempli seulement si le prix passe sous la bande. C'est la seule différence d'exécution qui pourrait changer la conclusion ci-dessus.
- Période : toujours 2020-2023 pour regarder. 2024-2025 reste réservé à la validation et 2026 au test final.

---

## Ce qui suit une touche, comparé au hasard

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| Toutes les touches | 103080 | 55 % | 43 % | +0.01 | +0.10 | +0.45 | -0.01 | **-0.31** <small>(t -26.8)</small> | -0.54 <small>(t -8.4)</small> |
| 2020 | 25672 | 56 % | 42 % | +0.04 | +0.28 | +0.43 | +0.01 | **-0.27** <small>(t -16.4)</small> | -0.71 <small>(t -5.5)</small> |
| 2021 | 25641 | 54 % | 45 % | +0.04 | +0.19 | +0.30 | +0.00 | **-0.21** <small>(t -11.6)</small> | -0.49 <small>(t -4.4)</small> |
| 2022 | 25610 | 54 % | 44 % | -0.04 | -0.24 | +0.43 | -0.02 | **-0.32** <small>(t -15.6)</small> | -0.20 <small>(t -1.5)</small> |
| 2023 | 26157 | 56 % | 42 % | +0.01 | +0.14 | +0.63 | -0.01 | **-0.43** <small>(t -16.8)</small> | -0.77 <small>(t -6.0)</small> |
| BTC + ETH | 6924 | 56 % | 42 % | +0.00 | +0.09 | +0.66 | -0.04 | **-0.47** <small>(t -19.7)</small> | -0.75 <small>(t -8.7)</small> |
| n° 2 à 10 | 31305 | 55 % | 43 % | +0.02 | +0.08 | +0.43 | -0.01 | **-0.30** <small>(t -24.5)</small> | -0.51 <small>(t -7.3)</small> |
| n° 11 à 30 | 68313 | 55 % | 44 % | +0.01 | +0.10 | +0.44 | +0.00 | **-0.30** <small>(t -26.5)</small> | -0.54 <small>(t -8.5)</small> |

**Témoin au hasard** (71599 bougies hors touches) : +1 h +0.00 ATR, +8 h +0.06 ATR, frais +0.43 ATR. Touches : +1 h +0.01, +8 h +0.10.

Ordres de grandeur : la moyenne est à 1.27 ATR au-dessus de la clôture (médiane), le stop à 1.47 ATR en dessous ; un aller-retour coûte 0.38 ATR (médiane). Plus grande hausse sur 8 h : 2.44 ATR (médiane), plus grande baisse : 2.45 ATR.

## Quels indicateurs séparent les rebonds des continuations ?

56502 rebonds, 44780 continuations, 1798 sans issue. AUC : 0,5 = aucune séparation ; > 0,5 = valeur plus haute pour les rebonds. Les 15 plus séparateurs sur 69 mesures :

| Mesure (à la clôture de la touche) | Moyenne rebonds | Moyenne continuations | AUC |
|---|---|---|---|
| willr | -77.16 | -86.11 | **0.661** |
| donchian_pos | 0.24 | 0.15 | **0.659** |
| pb | 0.12 | 0.00 | **0.657** |
| zscore | -1.54 | -1.99 | **0.657** |
| rsi | 42.41 | 39.43 | **0.640** |
| corps_atr | -0.58 | -0.94 | **0.626** |
| cci | -133.24 | -157.80 | **0.625** |
| meche_basse | 0.38 | 0.29 | **0.623** |
| var_4h | -0.87 | -1.28 | **0.618** |
| roc10 | -0.99 | -1.40 | **0.616** |
| dist_vwap | -0.95 | -1.47 | **0.605** |
| dist_e50 | -0.97 | -1.44 | **0.601** |
| cloture_hors | 0.30 | 0.48 | **0.407** |
| baisse_bougies | 1.86 | 2.30 | **0.414** |
| stoch_k | 30.34 | 25.76 | **0.586** |

Toutes les autres mesures ont une AUC entre 0.43 et 0.58.

### Prédire l’issue n’est pas prédire le gain : ce qui change le résultat avant frais

Pour chaque mesure : résultat moyen de l’achat naïf **avant frais** dans le quintile le plus haut moins le plus bas (t par semaine sur la différence), et dérive à +8 h. Ajouté après le premier lancement.

| Mesure | Achat naïf avant frais : Q1 → Q5 (R) | Écart Q5 − Q1 | t hebdo | +8 h : Q1 → Q5 (ATR) |
|---|---|---|---|---|
| macd_hist | +0.06 → -0.04 | **-0.10** | -5.9 | +0.30 → -0.14 |
| pb | +0.04 → -0.05 | **-0.09** | -6.3 | +0.26 → -0.09 |
| zscore | +0.04 → -0.05 | **-0.09** | -6.3 | +0.26 → -0.09 |
| willr | +0.04 → -0.04 | **-0.09** | -5.2 | +0.22 → -0.02 |
| cci | +0.04 → -0.04 | **-0.08** | -5.8 | +0.27 → -0.07 |
| stoch_k | +0.04 → -0.03 | **-0.08** | -4.8 | +0.17 → +0.10 |
| donchian_pos | +0.04 → -0.04 | **-0.08** | -4.7 | +0.21 → -0.05 |
| adx | -0.04 → +0.03 | **+0.07** | +4.6 | -0.04 → +0.10 |
| corps_atr | +0.02 → -0.05 | **-0.07** | -4.3 | +0.28 → -0.04 |
| touches_50 | +0.03 → -0.04 | **-0.07** | -3.3 | +0.39 → -0.14 |
| var_4h | +0.03 → -0.04 | **-0.07** | -3.8 | +0.24 → -0.09 |
| meche_basse | +0.03 → -0.04 | **-0.07** | -3.9 | +0.21 → -0.03 |

### La volatilité décide du coût des frais (ajouté après le premier lancement)

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| ATR 0.02 à 0.41 % du prix | 20616 | 57 % | 42 % | -0.00 | -0.10 | +0.88 | -0.01 | **-0.60** <small>(t -11.4)</small> | -0.78 <small>(t -5.6)</small> |
| ATR 0.41 à 0.56 % du prix | 20616 | 56 % | 43 % | -0.02 | +0.01 | +0.51 | -0.02 | **-0.36** <small>(t -21.8)</small> | -0.52 <small>(t -5.5)</small> |
| ATR 0.56 à 0.74 % du prix | 20616 | 55 % | 43 % | +0.02 | +0.15 | +0.38 | -0.00 | **-0.26** <small>(t -18.4)</small> | -0.53 <small>(t -7.0)</small> |
| ATR 0.74 à 1.03 % du prix | 20616 | 55 % | 43 % | +0.05 | +0.21 | +0.29 | +0.02 | **-0.18** <small>(t -12.3)</small> | -0.50 <small>(t -6.2)</small> |
| ATR 1.03 à 25.81 % du prix | 20616 | 51 % | 46 % | +0.02 | +0.20 | +0.18 | -0.01 | **-0.13** <small>(t -6.5)</small> | -0.38 <small>(t -4.5)</small> |

### Tranches (quintiles) des mesures les plus séparatrices

**willr**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| -100.00 à -93.90 | 20616 | 39 % | 60 % | +0.05 | +0.22 | +0.43 | +0.04 | **-0.35** <small>(t -17.2)</small> | -0.65 <small>(t -7.7)</small> |
| -93.90 à -88.00 | 20616 | 45 % | 53 % | +0.03 | +0.11 | +0.42 | -0.00 | **-0.33** <small>(t -20.0)</small> | -0.54 <small>(t -7.8)</small> |
| -88.00 à -80.98 | 20616 | 52 % | 46 % | +0.03 | +0.11 | +0.44 | -0.00 | **-0.30** <small>(t -22.8)</small> | -0.55 <small>(t -7.4)</small> |
| -80.97 à -70.42 | 20616 | 60 % | 38 % | -0.01 | +0.06 | +0.46 | -0.03 | **-0.29** <small>(t -23.3)</small> | -0.52 <small>(t -7.3)</small> |
| -70.42 à 0.00 | 20616 | 78 % | 20 % | -0.02 | -0.02 | +0.48 | -0.04 | **-0.27** <small>(t -24.2)</small> | -0.46 <small>(t -5.9)</small> |

**donchian_pos**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| 0.00 à 0.07 | 20616 | 38 % | 60 % | +0.05 | +0.21 | +0.43 | +0.04 | **-0.35** <small>(t -17.0)</small> | -0.64 <small>(t -7.8)</small> |
| 0.07 à 0.13 | 20616 | 45 % | 53 % | +0.02 | +0.14 | +0.43 | +0.00 | **-0.32** <small>(t -20.8)</small> | -0.57 <small>(t -8.0)</small> |
| 0.13 à 0.20 | 20616 | 53 % | 45 % | +0.03 | +0.12 | +0.45 | -0.00 | **-0.30** <small>(t -22.1)</small> | -0.56 <small>(t -8.0)</small> |
| 0.20 à 0.32 | 20616 | 60 % | 38 % | -0.01 | +0.05 | +0.46 | -0.02 | **-0.29** <small>(t -25.4)</small> | -0.51 <small>(t -6.9)</small> |
| 0.32 à 1.00 | 20616 | 77 % | 22 % | -0.02 | -0.05 | +0.48 | -0.04 | **-0.28** <small>(t -24.1)</small> | -0.43 <small>(t -5.4)</small> |

**pb**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| -0.59 à -0.08 | 20616 | 40 % | 55 % | +0.06 | +0.26 | +0.43 | +0.04 | **-0.29** <small>(t -16.3)</small> | -0.69 <small>(t -8.4)</small> |
| -0.08 à 0.01 | 20616 | 45 % | 54 % | +0.03 | +0.18 | +0.43 | +0.02 | **-0.33** <small>(t -20.0)</small> | -0.61 <small>(t -8.7)</small> |
| 0.01 à 0.08 | 20616 | 50 % | 49 % | +0.03 | +0.07 | +0.43 | -0.00 | **-0.32** <small>(t -21.4)</small> | -0.51 <small>(t -7.0)</small> |
| 0.08 à 0.20 | 20616 | 59 % | 40 % | -0.01 | +0.06 | +0.46 | -0.02 | **-0.31** <small>(t -25.0)</small> | -0.52 <small>(t -7.4)</small> |
| 0.20 à 1.48 | 20616 | 80 % | 20 % | -0.04 | -0.09 | +0.48 | -0.05 | **-0.29** <small>(t -28.3)</small> | -0.39 <small>(t -5.2)</small> |

**zscore**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| -4.35 à -2.32 | 20616 | 40 % | 55 % | +0.06 | +0.26 | +0.43 | +0.04 | **-0.29** <small>(t -16.3)</small> | -0.69 <small>(t -8.4)</small> |
| -2.32 à -1.98 | 20616 | 45 % | 54 % | +0.03 | +0.18 | +0.43 | +0.02 | **-0.33** <small>(t -20.0)</small> | -0.61 <small>(t -8.7)</small> |
| -1.98 à -1.67 | 20616 | 50 % | 49 % | +0.03 | +0.07 | +0.43 | -0.00 | **-0.32** <small>(t -21.4)</small> | -0.51 <small>(t -7.0)</small> |
| -1.67 à -1.22 | 20616 | 59 % | 40 % | -0.01 | +0.06 | +0.46 | -0.02 | **-0.31** <small>(t -25.0)</small> | -0.52 <small>(t -7.4)</small> |
| -1.22 à 3.94 | 20616 | 80 % | 20 % | -0.04 | -0.09 | +0.48 | -0.05 | **-0.29** <small>(t -28.3)</small> | -0.39 <small>(t -5.2)</small> |

**rsi**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| 6.25 à 36.25 | 20616 | 39 % | 56 % | +0.00 | +0.08 | +0.40 | +0.00 | **-0.29** <small>(t -14.0)</small> | -0.48 <small>(t -4.9)</small> |
| 36.25 à 39.74 | 20616 | 47 % | 51 % | +0.02 | +0.12 | +0.44 | +0.00 | **-0.32** <small>(t -19.3)</small> | -0.56 <small>(t -6.9)</small> |
| 39.74 à 42.55 | 20616 | 53 % | 46 % | +0.03 | +0.08 | +0.45 | +0.01 | **-0.32** <small>(t -22.8)</small> | -0.54 <small>(t -7.3)</small> |
| 42.55 à 45.78 | 20616 | 60 % | 40 % | +0.02 | +0.10 | +0.47 | -0.00 | **-0.32** <small>(t -24.0)</small> | -0.57 <small>(t -8.0)</small> |
| 45.78 à 78.08 | 20616 | 75 % | 24 % | -0.00 | +0.09 | +0.47 | -0.03 | **-0.30** <small>(t -26.5)</small> | -0.56 <small>(t -7.6)</small> |

**corps_atr**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| -9.93 à -1.33 | 20616 | 41 % | 54 % | +0.05 | +0.28 | +0.43 | +0.02 | **-0.29** <small>(t -15.8)</small> | -0.71 <small>(t -7.8)</small> |
| -1.33 à -0.89 | 20616 | 48 % | 51 % | +0.03 | +0.17 | +0.44 | +0.01 | **-0.32** <small>(t -19.9)</small> | -0.61 <small>(t -7.9)</small> |
| -0.89 à -0.55 | 20616 | 52 % | 47 % | +0.03 | +0.05 | +0.44 | +0.00 | **-0.32** <small>(t -21.1)</small> | -0.50 <small>(t -7.1)</small> |
| -0.55 à -0.12 | 20616 | 58 % | 41 % | -0.01 | +0.01 | +0.46 | -0.01 | **-0.32** <small>(t -22.5)</small> | -0.47 <small>(t -6.8)</small> |
| -0.12 à 4.18 | 20616 | 74 % | 25 % | -0.03 | -0.04 | +0.47 | -0.05 | **-0.29** <small>(t -26.9)</small> | -0.43 <small>(t -5.7)</small> |

### Catégories

**ichimoku**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| sous le nuage | 55451 | 51 % | 47 % | -0.03 | -0.01 | +0.44 | -0.02 | **-0.32** <small>(t -22.5)</small> | -0.42 <small>(t -5.4)</small> |
| au-dessus du nuage | 28529 | 61 % | 38 % | +0.05 | +0.22 | +0.44 | +0.02 | **-0.27** <small>(t -22.4)</small> | -0.67 <small>(t -8.6)</small> |
| dans le nuage | 19100 | 57 % | 41 % | +0.07 | +0.22 | +0.48 | +0.01 | **-0.31** <small>(t -20.7)</small> | -0.70 <small>(t -8.4)</small> |

**pivot**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| S1-P | 50013 | 53 % | 45 % | -0.01 | +0.04 | +0.47 | -0.01 | **-0.33** <small>(t -22.2)</small> | -0.51 <small>(t -7.0)</small> |
| P-R1 | 34255 | 58 % | 41 % | +0.05 | +0.17 | +0.46 | -0.00 | **-0.31** <small>(t -25.4)</small> | -0.63 <small>(t -8.2)</small> |
| S2-S1 | 8700 | 50 % | 46 % | -0.01 | +0.08 | +0.40 | +0.00 | **-0.27** <small>(t -10.1)</small> | -0.49 <small>(t -3.2)</small> |
| au-dessus de R1 | 6075 | 62 % | 36 % | +0.11 | +0.32 | +0.36 | +0.06 | **-0.18** <small>(t -10.2)</small> | -0.68 <small>(t -5.2)</small> |
| sous S2 | 4037 | 46 % | 50 % | -0.08 | -0.21 | +0.34 | -0.06 | **-0.29** <small>(t -6.2)</small> | -0.12 <small>(t -0.7)</small> |

**profil**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| dans la zone de valeur | 69943 | 58 % | 41 % | +0.03 | +0.14 | +0.46 | -0.00 | **-0.31** <small>(t -25.8)</small> | -0.60 <small>(t -9.2)</small> |
| sous la zone de valeur | 28764 | 47 % | 50 % | -0.03 | -0.02 | +0.42 | -0.02 | **-0.31** <small>(t -18.9)</small> | -0.41 <small>(t -4.3)</small> |
| au-dessus de la zone de valeur | 4373 | 66 % | 33 % | +0.02 | +0.08 | +0.45 | +0.01 | **-0.28** <small>(t -13.7)</small> | -0.52 <small>(t -4.9)</small> |

**jambe**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| haussière | 83265 | 52 % | 46 % | +0.01 | +0.09 | +0.44 | -0.00 | **-0.30** <small>(t -25.2)</small> | -0.53 <small>(t -8.2)</small> |
| baissière | 19815 | 66 % | 34 % | +0.01 | +0.10 | +0.48 | -0.02 | **-0.35** <small>(t -26.1)</small> | -0.58 <small>(t -7.0)</small> |

**seance**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| Asie | 34313 | 53 % | 45 % | -0.02 | +0.09 | +0.46 | -0.02 | **-0.33** <small>(t -18.2)</small> | -0.55 <small>(t -6.5)</small> |
| États-Unis | 33535 | 56 % | 42 % | +0.02 | +0.07 | +0.42 | +0.01 | **-0.27** <small>(t -17.0)</small> | -0.49 <small>(t -6.1)</small> |
| Europe | 22107 | 55 % | 44 % | +0.05 | -0.01 | +0.47 | -0.02 | **-0.34** <small>(t -17.8)</small> | -0.46 <small>(t -4.1)</small> |
| soir | 13125 | 57 % | 41 % | +0.04 | +0.35 | +0.44 | +0.02 | **-0.28** <small>(t -11.5)</small> | -0.79 <small>(t -6.2)</small> |

**chandelier**

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| aucun | 68856 | 51 % | 47 % | +0.02 | +0.11 | +0.44 | -0.00 | **-0.31** <small>(t -25.5)</small> | -0.55 <small>(t -8.6)</small> |
| autre figure | 22542 | 55 % | 43 % | +0.02 | +0.11 | +0.45 | +0.01 | **-0.31** <small>(t -21.6)</small> | -0.56 <small>(t -7.3)</small> |
| figure haussière | 11682 | 74 % | 25 % | -0.04 | -0.03 | +0.47 | -0.04 | **-0.28** <small>(t -23.3)</small> | -0.44 <small>(t -5.4)</small> |

## Les impressions des 100 images, vérifiées sur les 103 080 touches

| Groupe | Touches | Rebond | Continuation | +1 h (ATR) | +8 h (ATR) | Frais A/R (ATR) | Achat naïf avant frais (R) | **Achat naïf après frais (R)** | Vente +8 h après frais (ATR) |
|---|---|---|---|---|---|---|---|---|---|
| 1. Grosse bougie rouge de touche (≥ 2 ATR, corps rouge, clôture sous la bande) | 13705 | 40 % | 53 % | +0.06 | +0.28 | +0.43 | +0.02 | **-0.27** <small>(t -12.6)</small> | -0.71 <small>(t -7.5)</small> |
|    — autres touches | 89375 | 57 % | 42 % | +0.01 | +0.07 | +0.45 | -0.01 | **-0.31** <small>(t -26.2)</small> | -0.52 <small>(t -7.9)</small> |
| 2. Sortie de compression (largeur des bandes ≤ centile 20) | 46812 | 61 % | 39 % | +0.01 | +0.06 | +0.51 | -0.01 | **-0.36** <small>(t -26.6)</small> | -0.58 <small>(t -7.9)</small> |
|    — bandes larges (≥ centile 80) | 5955 | 39 % | 50 % | +0.02 | +0.30 | +0.30 | +0.02 | **-0.17** <small>(t -6.0)</small> | -0.60 <small>(t -4.9)</small> |
| 3. Grosse bougie rouge ET compression | 3469 | 49 % | 49 % | +0.09 | +0.37 | +0.52 | +0.04 | **-0.31** <small>(t -9.9)</small> | -0.90 <small>(t -6.1)</small> |
| 4. Tendance haussière (au-dessus de l’EMA 200 en 15 min et en 4h) | 25240 | 57 % | 41 % | +0.06 | +0.33 | +0.39 | -0.00 | **-0.27** <small>(t -17.2)</small> | -0.72 <small>(t -7.5)</small> |
|    — tendance baissière (en dessous des deux) | 40323 | 54 % | 45 % | -0.01 | -0.06 | +0.49 | -0.00 | **-0.33** <small>(t -13.7)</small> | -0.42 <small>(t -4.7)</small> |
| 5. Fin de baisse : ≥ 8 touches basses sur les 50 bougies d’avant | 28034 | 54 % | 44 % | -0.06 | -0.10 | +0.43 | -0.03 | **-0.32** <small>(t -18.0)</small> | -0.33 <small>(t -3.4)</small> |
|    — repli rapide : bande haute touchée il y a ≤ 20 bougies | 68962 | 55 % | 43 % | +0.02 | +0.10 | +0.45 | -0.01 | **-0.31** <small>(t -25.7)</small> | -0.55 <small>(t -8.4)</small> |
| 6. Gros volume à la touche (≥ 3 × la moyenne) | 13513 | 51 % | 43 % | +0.01 | +0.25 | +0.45 | -0.01 | **-0.26** <small>(t -14.2)</small> | -0.70 <small>(t -7.2)</small> |
| 7. Petite touche : mèche basse ≥ 50 %, bougie < 1 ATR | 7625 | 63 % | 36 % | -0.03 | -0.06 | +0.48 | -0.03 | **-0.33** <small>(t -19.8)</small> | -0.42 <small>(t -4.8)</small> |
| 8. Tendance haussière + petite touche | 2035 | 64 % | 35 % | +0.02 | +0.31 | +0.42 | -0.02 | **-0.28** <small>(t -11.9)</small> | -0.72 <small>(t -5.5)</small> |

**Vérification ajoutée après le premier lancement (choisie en regardant, donc à ne pas prendre comme une piste)** : forte volatilité (ATR dans le quintile le plus haut) + histogramme MACD très négatif (quintile le plus bas) → 5 141 touches, +0,08 R avant frais, **−0,05 R après frais** ; par année +0,01 / −0,02 / −0,11 / −0,14 R.
