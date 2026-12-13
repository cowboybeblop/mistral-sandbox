# Taux de financement des perpétuels comme filtre des cassures

Protocole, règles et critères figés dans l’en-tête de `study/financement_filtre.js` avant le premier lancement. Financement = moyenne des 3 derniers taux (≈ 24 h) du perpétuel Binance USDⓈ-M, en % par 8 h ; neutre = +0,01 %. Trades du bot actuel, BTC + top 30 de chaque année, frais OKX.

## En bref

**Un premier résultat positif, modeste : en 4h, prendre plus de risque quand la foule n’est pas du côté du trade passe le test final 2026.**

- **La donnée :** le taux de financement des perpétuels Binance. Positif = les acheteurs à levier paient, donc la foule est acheteuse. Cette donnée n’avait jamais servi dans nos études. On en a une pour 91-93 % des trades du bot.
- **Le constat (2020-2025)** : moyenne par trade selon la position de la foule.

  | | Foule contre le trade (financement neutre ou opposé) | Foule du même côté |
  |---|---|---|
  | 4h | +0,51 R, positif chaque année | +0,08 R |
  | 1h | +0,73 R, positif chaque année | +0,36 R |

  C’est logique : une cassure que la foule n’a pas encore achetée a plus de carburant.
- **Les filtres F1 et F2 (refuser les trades « avec la foule ») échouent** : ils retirent trop de trades, et le portefeuille fait moins bien (4h : +268 % et +188 % contre +361 %).
- **F3, risque selon la foule (1 % contre la foule, 0,5 % avec)**, garde tous les trades.
  - Sur 2020-2025, pour information : 4h +444 % contre +361 % ; 1h +401 % contre +307 %, pour une pire baisse comparable.
  - **Test final 2026**, la seule chose qui compte, puisque l’idée vient du descriptif :
    - **4h : réussi.** +72 % contre +65 %, même pire baisse (7 %).
    - **1h : échec de justesse.** +66 % contre +62 %, mais une pire baisse de 7 % contre 6 %.
  - Après le test, pour information : en 2026, l’écart tient en 4h (+0,70 R contre +0,45 R) mais disparaît en 1h (+0,72 contre +0,74).
- **Prudence :**
  - Le gain 2026 est petit (+7 points sur 11 mois) et repose sur 133 trades.
  - L’effet existe mais varie d’une année à l’autre (en 1h, il a disparu en 2026).
  - **À suivre en direct fictif avant d’y croire.** En direct, il faut lire le financement sur l’API des contrats à terme de Binance au moment du signal.

## Stratégie 4h

942 trades 2020-2025, dont 861 (91 %) avec une donnée de financement.

**Descriptif** : moyenne par trade selon le financement « dans le sens du trade » (achat : financement − 0,01 % ; vente : l’inverse), par tiers.

| Tiers | Seuils | Trades | Moy. R | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|---|---|---|---|
| foule contre le trade | ≤ 0.0000 % | 437 | +0.51 | +0.54 | +0.43 | +0.68 | +0.34 | +0.07 | +1.11 |
| milieu | 0.0000 à 0.0092 % | 138 | +0.35 | -0.58 | -0.17 | +0.73 | +1.39 | -0.15 | +0.74 |
| foule du même côté | > 0.0092 % | 286 | +0.08 | +0.44 | +0.07 | -0.03 | -0.02 | +0.65 | -0.46 |

| Règle | Trades | Moy. R | Portefeuille | Pire baisse | Rendement / baisse | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Semestres > 0 | C1 | C2 | C3 | C4 | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot actuel | 942 | +0.32 | +361 % | 18 % | 20.3 | +49 % | +22 % | +16 % | +29 % | +15 % | +49 % | 9/13 |  |  |  |  | — |
| F1 foule du même côté refusée | 759 | +0.33 | +268 % | 17 % | 16.1 | +27 % | +25 % | +22 % | +26 % | +1 % | +48 % | 9/13 | ✗ | ✓ | 2/6 ✗ | ✓ | non |
| F2 seulement si la foule n’est pas du côté du trade | 518 | +0.44 | +188 % | 17 % | 11.1 | +34 % | +18 % | +10 % | +6 % | +8 % | +45 % | 8/12 | ✗ | ✓ | 0/6 ✗ | ✗ | non |

## Stratégie 1h

529 trades 2020-2025, dont 491 (93 %) avec une donnée de financement.

**Descriptif** : moyenne par trade selon le financement « dans le sens du trade » (achat : financement − 0,01 % ; vente : l’inverse), par tiers.

| Tiers | Seuils | Trades | Moy. R | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|---|---|---|---|
| foule contre le trade | ≤ 0.0000 % | 270 | +0.73 | +0.37 | +0.75 | +2.04 | +0.46 | +0.36 | +0.74 |
| milieu | 0.0000 à 0.0071 % | 58 | -0.03 | -1.05 | -0.37 | +0.50 | +0.28 | -0.75 | +0.80 |
| foule du même côté | > 0.0071 % | 163 | +0.36 | +0.81 | +0.38 | +0.80 | +0.91 | -0.19 | -0.34 |

| Règle | Trades | Moy. R | Portefeuille | Pire baisse | Rendement / baisse | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Semestres > 0 | C1 | C2 | C3 | C4 | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Bot actuel | 529 | +0.44 | +307 % | 16 % | 19.7 | +15 % | +40 % | +68 % | +22 % | +4 % | +18 % | 11/13 |  |  |  |  | — |
| F1 foule du même côté refusée | 437 | +0.43 | +214 % | 15 % | 14.6 | +17 % | +21 % | +46 % | +20 % | +4 % | +22 % | 10/12 | ✗ | ✓ | 2/6 ✗ | ✓ | non |
| F2 seulement si la foule n’est pas du côté du trade | 308 | +0.58 | +190 % | 13 % | 14.5 | +7 % | +26 % | +45 % | +9 % | +14 % | +19 % | 11/12 | ✗ | ✓ | 2/6 ✗ | ✓ | non |

## F3 : risque selon la foule (ajoutée après le 1er lancement)

1 % de risque si la foule n’est pas du côté du trade, 0,5 % sinon. Idée née du descriptif ci-dessus : les chiffres 2020-2025 sont donnés pour information, **seul 2026 compte**.

| Stratégie | Portefeuille 2020-2025 | Baisse | Rendement / baisse | Bot : portefeuille · baisse · rendement/baisse |
|---|---|---|---|---|
| 4h | +444 % | 19 % | 23.0 | +361 % · 18 % · 20.3 |
| 1h | +401 % | 18 % | 22.8 | +307 % · 16 % · 19.7 |

## Test final 2026 (janvier-novembre, top 30 2026, regardé une seule fois)

| Stratégie | Règle | Trades | Portefeuille | Baisse | Rendement / baisse | Bot : portefeuille · baisse · rendement/baisse | Réussi ? |
|---|---|---|---|---|---|---|---|
| 4h | F3 risque selon la foule | 110 | +72 % | 7 % | 10.2 | +65 % · 7 % · 9.7 | **oui** |
| 1h | F3 risque selon la foule | 88 | +66 % | 7 % | 9.6 | +62 % · 6 % · 9.7 | non |

**Constat descriptif 2026** (après le test, ne sert à aucune décision) : moyenne par trade du bot selon la foule.

| Stratégie | Trades 2026 | Avec donnée | Contre la foule : trades · moy. R | Foule du même côté : trades · moy. R |
|---|---|---|---|---|
| 4h | 138 | 133 | 73 · +0.70 | 60 · +0.45 |
| 1h | 93 | 93 | 60 · +0.72 | 33 · +0.74 |

