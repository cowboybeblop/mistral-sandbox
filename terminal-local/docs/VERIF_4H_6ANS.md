# Vérification : la stratégie 4h sur 6 ans (2020-2025)

15/12/2026, `study/verif_4h_6ans.js`. Un ami de l'utilisateur obtient +10 % sur 6 ans avec la stratégie 4h. Relance de notre côté : un seul portefeuille continu de 10 000 $, top 30 de chaque année, frais OKX (0,1 % + glissement par côté), risque 0,75 % par trade, 5 positions, levier ×3, wallet saver 10 %. Puis des versions qui expliqueraient un résultat plus faible.

| Version | Trades | Gagnants | R moyen | Portefeuille | Pire baisse | Par année |
|---|---|---|---|---|---|---|
| **Bot 4h, 2020-2025 (6 ans)** | 942 | 36 % | +0.32 R | +358 % | 18 % | 2020 +49 % · 2021 +22 % · 2022 +16 % · 2023 +29 % · 2024 +15 % · 2025 +49 % · 2026 -1 % |
| Bot 4h, 2020 → fin nov. 2026 | 1080 | 37 % | +0.35 R | +594 % | 18 % | 2020 +49 % · 2021 +22 % · 2022 +16 % · 2023 +29 % · 2024 +15 % · 2025 +49 % · 2026 +50 % |
| Bot 4h, 6 ans, risque 1 % | 942 | 36 % | +0.32 R | +552 % | 22 % | 2020 +66 % · 2021 +28 % · 2022 +19 % · 2023 +36 % · 2024 +18 % · 2025 +63 % · 2026 -1 % |
| Bot 4h, 6 ans, sans réinvestir les gains (mise fixe 75 $ de risque) | 942 | 36 % | +0.32 R | +210 % | 12 % | 2020 +46 % · 2021 +18 % · 2022 +13 % · 2023 +19 % · 2024 +9 % · 2025 +24 % · 2026 -0 % |
| Bot 4h, 6 ans, achats seulement | 553 | 34 % | +0.47 R | +364 % | 16 % | 2020 +34 % · 2021 +17 % · 2022 +19 % · 2023 +32 % · 2024 +33 % · 2025 +43 % |
| Bot 4h, 6 ans, BTC seul | 29 | 48 % | +0.99 R | +23 % | 4 % | 2020 +9 % · 2021 -2 % · 2022 +7 % · 2023 -2 % · 2024 +11 % · 2025 -1 % |
| Bot 4h, 6 ans, BTC et ETH seuls | 62 | 44 % | +0.51 R | +25 % | 7 % | 2020 +10 % · 2021 -2 % · 2022 +5 % · 2023 -2 % · 2024 +16 % · 2025 -4 % |
| Bot 4h, 6 ans, sans aucun filtre | 3186 | 35 % | +0.17 R | +358 % | 21 % | 2020 +70 % · 2021 +35 % · 2022 -6 % · 2023 +14 % · 2024 +62 % · 2025 +16 % · 2026 -1 % |
| Bot 4h, 6 ans, bandes 20 × 2 (réglage Binance) | 1243 | 36 % | +0.14 R | +116 % | 16 % | 2020 +46 % · 2021 +20 % · 2022 -4 % · 2023 +7 % · 2024 -1 % · 2025 +25 % · 2026 -2 % |
| Bot 4h, 6 ans, frais 0,2 % par côté | 942 | 35 % | +0.29 R | +295 % | 19 % | 2020 +44 % · 2021 +19 % · 2022 +14 % · 2023 +25 % · 2024 +12 % · 2025 +45 % · 2026 -1 % |
| Bot 4h, 6 ans, 1 seule position à la fois | 942 | 36 % | +0.32 R | +108 % | 13 % | 2020 +7 % · 2021 +13 % · 2022 +16 % · 2023 +7 % · 2024 +14 % · 2025 +23 % · 2026 -1 % |

La colonne « 2026 » des lignes 2020-2025 ne contient que la sortie de trades ouverts fin 2025.

## Lecture

- **Notre résultat : +358 % sur 6 ans** (pire baisse 18 %, 942 trades, toutes les années positives), cohérent avec le bilan (+361 %).
- **On retrouve un résultat proche de +10 % seulement en changeant l'univers** : sur BTC seul, +23 % en 6 ans (29 trades) ; sur BTC et ETH, +25 % (62 trades). La stratégie ne prend que quelques trades par an sur une seule crypto ; son gain vient de la diversité du top 30.
- Les autres écarts possibles réduisent le gain sans le ramener à +10 % : 1 seule position à la fois (+108 %), sans réinvestir les gains (+210 %), bandes 20 × 2 de Binance (+116 %), sans aucun filtre (+358 % mais pire baisse plus forte), frais doublés (+295 %).
- À demander à l'ami : sur quelles cryptos, avec quels réglages (65 × 2,9 ? filtres ?), quelle sortie (retour à la moyenne, 40 bougies max ?), quel stop, quelle taille de position, frais, achats et ventes ou achats seulement.
