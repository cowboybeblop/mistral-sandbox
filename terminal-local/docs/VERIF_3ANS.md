# Vérification sur 3 ans : 2024, 2025, 2026

Script : `study/verif_3ans.js`. Règles inchangées (voir `PISTES_PORTEFEUILLE.md`, `FINANCEMENT_FILTRE.md`). BTC + top 30 de chaque année, frais OKX, portefeuille 10 000 $ (levier 3, wallet saver 10 %), neuf chaque année ; « 3 ans » = un seul portefeuille de janvier 2024 à novembre 2026.

**Attention :** 2024 et 2025 faisaient partie de la période de sélection. Seul 2026 est hors échantillon. Le score t mesure si l’écart de rendement hebdomadaire entre la règle et sa référence se distingue du hasard : |t| ≥ 2 = écart probablement réel ; |t| < 2 = indistinguable du bruit.

## En bref

**Tu avais raison : 1 an ne suffit pas pour trancher. Même 3 ans ne suffisent pas.** Aucune règle ne montre un écart qui dépasse le bruit (tous les scores t < 2).

| Règle | 2024 | 2025 | 2026 | 3 ans (règle / bot) | Score t sur 3 ans |
|---|---|---|---|---|---|
| 4h, risque selon la foule (F3) | +20 % / +20 % | +81 % / +63 % | +72 % / +65 % | **+246 % / +201 %**, baisse 18 % / 20 % | +1,1 |
| 1h, risque selon la foule (F3) | +13 % / +5 % | +28 % / +22 % | +66 % / +62 % | **+128 % / +97 %**, baisse 17 % / 17 % | +1,5 |
| 4h + 1h, 8 places à 0,5 % | +15 % / +20 % | +49 % / +63 % | +84 % / +65 % | +192 % / +201 % | −0,2 |
| 4h + 1h, 8 places + risque selon la fraîcheur | +35 % / +20 % | +58 % / +63 % | +74 % / +65 % | **+245 % / +201 %**, baisse 16 % / 20 % | +0,7 |

*(2024 et 2025 faisaient partie de la période de sélection : seul 2026 est hors échantillon.)*

- **Le risque selon la foule (F3) n’est jamais moins bon que le bot**, en 4h comme en 1h, aucune année. Sur 3 ans, il fait +45 points en 4h et +31 points en 1h, pour la même pire baisse ou moins. Mais l’écart semaine par semaine reste dans le bruit (t = 1,1 et 1,5).
- **Le portefeuille commun 4h + 1h seul n’apporte rien sur 3 ans.** Avec le risque selon la fraîcheur, il fait mieux, mais sans dépasser le bruit (t = 0,7).
- **Pourquoi on ne peut pas trancher :** un trade du bot a un écart-type d’environ 3 R, à cause des rares gros gagnants. L’effet « foule » vaut environ 0,35 R par trade (+0,54 R contre +0,20 R en 4h sur 2020-2026, t = 1,9). Pour qu’un tel écart sorte du bruit (t = 2), il faut environ 580 trades par groupe, soit **environ 8 ans de bot 4h** et plus de 10 ans en 1h. Aucun test final, même de plusieurs années, ne pourra trancher ce genre de règle à lui seul.
- **La fraîcheur atteint t = 2,5 sur 7 ans en 4h,** mais c’est surtout grâce à la période où l’idée est née, et elle s’inverse en 2026 (t = −1,3). Elle n’est pas fiable.
- **ETH seul** (n° 2 du top 30, déjà dans toutes les études) : 16 trades en 4h et 8 en 1h sur 3 ans. C’est beaucoup trop peu pour conclure quoi que ce soit.

**Comment décider alors ?** Pour une règle qui ne fait que changer la taille des positions, sans ajouter de trades, il faut :
- une raison logique (une cassure que la foule n’a pas encore achetée a plus de carburant) ;
- un effet du bon côté sur toute la période, dans les deux stratégies ;
- et, dans le pire cas, un coût faible : F3 n’a fait moins bien que le bot aucune année.

C’est le profil de F3. **La passer en direct fictif reste raisonnable, mais en sachant qu’aucun backtest ne prouvera son avantage.** Seuls plusieurs années de direct le pourraient.

## 4h : F3 risque selon la foule (validée en 2026)

| Période | Règle : trades · portefeuille · baisse · rend./baisse | Référence : trades · portefeuille · baisse · rend./baisse | Écart de rendement annualisé | Score t |
|---|---|---|---|---|
| 2024 | 125 · +20 % · 12 % · 1.7 | 125 · +20 % · 12 % · 1.7 | +1 % | +0.1 |
| 2025 | 100 · +81 % · 15 % · 5.3 | 100 · +63 % · 14 % · 4.4 | +12 % | +1.2 |
| 2026 (janv.-nov.) | 110 · +72 % · 7 % · 10.2 | 110 · +65 % · 7 % · 9.7 | +6 % | +0.6 |
| 3 ans (2024 → nov. 2026) | 335 · +246 % · 18 % · 13.7 | 335 · +201 % · 20 % · 10.2 | +6 % | +1.1 |

## 1h : F3 risque selon la foule (échec de justesse en 2026)

| Période | Règle : trades · portefeuille · baisse · rend./baisse | Référence : trades · portefeuille · baisse · rend./baisse | Écart de rendement annualisé | Score t |
|---|---|---|---|---|
| 2024 | 91 · +13 % · 12 % · 1.1 | 91 · +5 % · 11 % · 0.4 | +8 % | +1.5 |
| 2025 | 85 · +28 % · 13 % · 2.1 | 85 · +22 % · 10 % · 2.1 | +6 % | +0.8 |
| 2026 (janv.-nov.) | 88 · +66 % · 7 % · 9.6 | 88 · +62 % · 6 % · 9.7 | +4 % | +0.5 |
| 3 ans (2024 → nov. 2026) | 264 · +128 % · 17 % · 7.5 | 264 · +97 % · 17 % · 5.8 | +6 % | +1.5 |

## 4h + 1h : 8 places à 0,5 % (P5b)

| Période | Règle : trades · portefeuille · baisse · rend./baisse | Référence : trades · portefeuille · baisse · rend./baisse | Écart de rendement annualisé | Score t |
|---|---|---|---|---|
| 2024 | 215 · +15 % · 12 % · 1.3 | 125 · +20 % · 12 % · 1.7 | -4 % | -0.4 |
| 2025 | 188 · +49 % · 16 % · 3.1 | 100 · +63 % · 14 % · 4.4 | -8 % | -0.8 |
| 2026 (janv.-nov.) | 191 · +84 % · 7 % · 11.9 | 110 · +65 % · 7 % · 9.7 | +13 % | +0.8 |
| 3 ans (2024 → nov. 2026) | 594 · +192 % · 19 % · 9.9 | 335 · +201 % · 20 % · 10.2 | -1 % | -0.2 |

## 4h + 1h : P5b + risque selon la fraîcheur (échec de justesse en 2026)

| Période | Règle : trades · portefeuille · baisse · rend./baisse | Référence : trades · portefeuille · baisse · rend./baisse | Écart de rendement annualisé | Score t |
|---|---|---|---|---|
| 2024 | 215 · +35 % · 8 % · 4.3 | 125 · +20 % · 12 % · 1.7 | +13 % | +1.4 |
| 2025 | 188 · +58 % · 14 % · 4.2 | 100 · +63 % · 14 % · 4.4 | -1 % | -0.0 |
| 2026 (janv.-nov.) | 191 · +74 % · 8 % · 9.4 | 110 · +65 % · 7 % · 9.7 | +7 % | +0.4 |
| 3 ans (2024 → nov. 2026) | 594 · +245 % · 16 % · 14.9 | 335 · +201 % · 20 % · 10.2 | +5 % | +0.7 |

## L’effet lui-même, trade par trade

Moyenne par trade du bot, et score t de la différence entre les deux groupes.

| Stratégie | Effet | Période | Groupe favorable : trades · moy. R | Autre groupe : trades · moy. R | Score t |
|---|---|---|---|---|---|
| 4h | Foule (contre / avec) | 2024 | 82 · +0.07 | 73 · +0.20 | -0.3 |
| 4h | Foule (contre / avec) | 2025 | 78 · +1.11 | 76 · -0.03 | +2.4 |
| 4h | Foule (contre / avec) | 2026 (janv.-nov.) | 73 · +0.70 | 60 · +0.45 | +0.6 |
| 4h | Foule (contre / avec) | 3 ans (2024 → nov. 2026) | 233 · +0.62 | 209 · +0.19 | +1.7 |
| 4h | Fraîcheur (≤ 5 % / > 5 %) | 2024 | 28 · +1.96 | 127 · -0.27 | +2.2 |
| 4h | Fraîcheur (≤ 5 % / > 5 %) | 2025 | 47 · +0.89 | 107 · +0.40 | +0.8 |
| 4h | Fraîcheur (≤ 5 % / > 5 %) | 2026 (janv.-nov.) | 55 · +0.28 | 83 · +0.78 | -1.3 |
| 4h | Fraîcheur (≤ 5 % / > 5 %) | 3 ans (2024 → nov. 2026) | 130 · +0.86 | 317 · +0.23 | +1.8 |
| 1h | Foule (contre / avec) | 2024 | 56 · +0.36 | 36 · -0.38 | +1.8 |
| 1h | Foule (contre / avec) | 2025 | 50 · +0.74 | 39 · -0.02 | +1.2 |
| 1h | Foule (contre / avec) | 2026 (janv.-nov.) | 60 · +0.72 | 33 · +0.74 | -0.1 |
| 1h | Foule (contre / avec) | 3 ans (2024 → nov. 2026) | 166 · +0.60 | 108 · +0.09 | +1.7 |
| 1h | Fraîcheur (≤ 5 % / > 5 %) | 2024 | 13 · +1.04 | 79 · -0.09 | +1.3 |
| 1h | Fraîcheur (≤ 5 % / > 5 %) | 2025 | 17 · +2.43 | 72 · -0.07 | +1.6 |
| 1h | Fraîcheur (≤ 5 % / > 5 %) | 2026 (janv.-nov.) | 32 · +0.96 | 61 · +0.60 | +0.6 |
| 1h | Fraîcheur (≤ 5 % / > 5 %) | 3 ans (2024 → nov. 2026) | 62 · +1.38 | 212 · +0.12 | +2.3 |
| 4h | Foule (contre / avec) | **7 ans (2020 → nov. 2026)** | 510 · +0.54 | 484 · +0.20 | **+1.9** |
| 4h | Fraîcheur (≤ 5 % / > 5 %) | **7 ans (2020 → nov. 2026)** | 294 · +0.80 | 786 · +0.18 | **+2.5** |
| 1h | Foule (contre / avec) | **7 ans (2020 → nov. 2026)** | 330 · +0.73 | 254 · +0.32 | **+1.5** |
| 1h | Fraîcheur (≤ 5 % / > 5 %) | **7 ans (2020 → nov. 2026)** | 134 · +1.28 | 488 · +0.27 | **+2.1** |

## ETH seul (pour information)

ETHUSDT est n° 2 du top 30 chaque année : il était dans toutes les études. Ce n’est donc pas une donnée neuve.

| Stratégie | Période | Trades | Gagnants | Moy. R | Total R | dont contre la foule : trades · moy. R | avec la foule : trades · moy. R |
|---|---|---|---|---|---|---|---|
| 4h | 2024 | 7 | 71 % | +0.88 | +6.2 | 5 · +1.65 | 2 · -1.06 |
| 4h | 2025 | 4 | 0 % | -1.06 | -4.2 | 3 · -1.06 | 1 · -1.03 |
| 4h | 2026 (janv.-nov.) | 5 | 60 % | +0.37 | +1.8 | 3 · +0.03 | 2 · +0.87 |
| 4h | 3 ans (2024 → nov. 2026) | 16 | 50 % | +0.24 | +3.8 | 11 · +0.47 | 5 · -0.28 |
| 1h | 2024 | 2 | 50 % | +0.90 | +1.8 | 1 · +2.86 | 1 · -1.05 |
| 1h | 2025 | 5 | 20 % | -0.50 | -2.5 | 2 · -1.07 | 3 · -0.11 |
| 1h | 2026 (janv.-nov.) | 1 | 100 % | +5.09 | +5.1 | 0 · — | 1 · +5.09 |
| 1h | 3 ans (2024 → nov. 2026) | 8 | 38 % | +0.55 | +4.4 | 3 · +0.24 | 5 · +0.74 |

