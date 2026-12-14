# 15 minutes « hybride » : entrées rapides, sorties sur l’enveloppe lente 1040 × 2

Protocole figé avant le premier lancement : `M15_HYBRIDE_PROTOCOLE.md`. Script : `study/m15_hybride.js`. Frais OKX ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. t hebdo = t des sommes de R par semaine.


## En bref

- **La fusion marche en sélection** : entrer sur la cassure rapide 130 × 2,9 puis laisser courir le trade dans l'enveloppe lente 1040 × 2 rend positives 3 variantes sur 4 en 2020-2023 (+0,15 à +0,19 R par trade, environ 1 à 2 trades par jour, durée médiane d'environ 11 jours). L'ancien système, qui sortait vite à la bande du milieu rapide, faisait −0,01 R.
- **La variante choisie (V3 : dans le sens de la tendance lente) échoue de peu à la vérification.** Le R net reste positif partout, mais petit : +0,03 R en 2024-2025 (portefeuille +13 %), +0,08 R en 2026 (+23 %, pire baisse 9 %), +0,03 R sur les n° 31-100. Le portefeuille finit à −5 % sur les n° 31-100. D'après la règle fixée d'avance, le bot **reprend l'ancien système 15 min**.
- **Ce que ça montre** : le gain vient de la sortie lente (laisser courir les tendances de 11 jours), pas de l'entrée 15 min. On retrouve encore l'avantage de la 4h, en plus petit.

## Sélection 2020-2023 (top 30)

| | Trades | Par jour | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | Stop médian | Durée médiane | R net par année |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V1 — entrée 130 × 2,9 (volume ≥ 2×), stop et sortie sur la bande lente opposée | 1947 | 1.3 | 38 % | **+0.15** | +0.17 | 2.4 | +66 % | 19 % | 0.71 | 14.2 % | 272 h | 20 +0.27 · 21 +0.08 · 22 +0.13 · 23 +0.13 |
| V2 — entrée 130 × 2,9 (volume ≥ 2×), stop 2 ATR, sortie à la bande du milieu lente | 3041 | 2.1 | 18 % | **+0.11** | +0.21 | 1.0 | +198 % | 53 % | 0.59 | 2.8 % | 9 h | 20 +0.23 · 21 +0.09 · 22 +0.06 · 23 +0.05 |
| V3 — comme V1, seulement dans le sens de la bande du milieu lente **(choisie)** | 1621 | 1.1 | 41 % | **+0.19** | +0.21 | 2.9 | +91 % | 18 % | 0.96 | 16.4 % | 294 h | 20 +0.35 · 21 +0.14 · 22 +0.15 · 23 +0.13 |
| V4 — entrée 65 × 2,5 (volume libre), stop et sortie sur la bande lente opposée | 3544 | 2.4 | 37 % | **+0.16** | +0.19 | 3.1 | +30 % | 18 % | 0.37 | 12.9 % | 253 h | 20 +0.14 · 21 +0.07 · 22 +0.23 · 23 +0.21 |

**3 variante(s) admissible(s)** (≥ 300 trades, R > 0 avec t hebdo ≥ 2, portefeuille positif avec pire baisse ≤ 30 %). Choisie : **V3**.

## Vérification de V3 (une seule fois)

| | Trades | Par jour | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | Stop médian | Durée médiane | R net par année |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sélection 2020-2023 | 1621 | 1.1 | 41 % | **+0.19** | +0.21 | 2.9 | +91 % | 18 % | 0.96 | 16.4 % | 294 h | 20 +0.35 · 21 +0.14 · 22 +0.15 · 23 +0.13 |
| 2024-2025, top 30 | 944 | 1.3 | 37 % | **+0.03** | +0.05 | 0.4 | +13 % | 10 % | 0.63 | 16.4 % | 266 h | 24 +0.06 · 25 +0.00 |
| 2026, top 30 | 351 | 1.0 | 39 % | **+0.08** | +0.11 | 1.1 | +23 % | 9 % | 2.71 | 11.7 % | 277 h | 26 +0.08 |
| N° 31-100, 2024-2026 | 2631 | 2.4 | 39 % | **+0.03** | +0.05 | 0.5 | -5 % | 21 % | -0.08 | 17.1 % | 273 h | 24 +0.12 · 25 -0.01 · 26 -0.05 |

**Verdict : échoue — le bot reprend l’ancien système 15 min.**
