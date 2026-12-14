# 1h « hybride » : entrées rapides, sorties sur l’enveloppe lente 260 × 2

Protocole figé avant le premier lancement : `H1_HYBRIDE_PROTOCOLE.md`.
 Script : `study/m15_hybride.js`. Frais OKX ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. t hebdo = t des sommes de R par semaine.


## En bref

- **En sélection 2020-2023, les 4 variantes sont admissibles.** La meilleure (V3 : cassure 65 × 2,9 dans le sens de la tendance lente, sortie sur l'enveloppe 260 × 2) fait +0,26 R par trade, environ 0,7 trade par jour, avec une pire baisse de 9 %.
- **Elle échoue à la vérification** : +0,02 R en 2024-2025 (portefeuille −16 %), +0,07 R en 2026 (+14 %), +0,06 R sur les n° 31-100 (portefeuille −16 %). **Rien ne change dans le bot.**
- **La stratégie 1h actuelle (260 × 2,9) fait nettement mieux** sur les mêmes ensembles : +0,24 R en 2024-2025, **+0,73 R en 2026** (portefeuille +62 %, pire baisse 6 %), +0,07 R sur les n° 31-100. Elle trade 3 à 4 fois moins, mais chaque trade vaut beaucoup plus.
- **Comme en 15 min** : entrer souvent sur des cassures courtes et laisser courir dans l'enveloppe lente marche bien sur 2020-2023, puis s'efface. Les cassures courtes ajoutent surtout des trades moyens ; la sélection de la cassure lente (260 × 2,9) garde les meilleurs.

## Sélection 2020-2023 (top 30)

| | Trades | Par jour | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | Stop médian | Durée médiane | R net par année |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V1 — entrée 65 × 2,9 (volume ≥ 2×), stop et sortie sur la bande lente opposée | 1103 | 0.8 | 46 % | **+0.24** | +0.25 | 3.2 | +137 % | 12 % | 1.93 | 15.9 % | 325 h | 20 +0.34 · 21 +0.19 · 22 +0.16 · 23 +0.24 |
| V2 — entrée 65 × 2,9 (volume ≥ 2×), stop 2 ATR, sortie à la bande du milieu lente | 1313 | 0.9 | 27 % | **+0.23** | +0.28 | 2.2 | +181 % | 24 % | 1.21 | 5.3 % | 51 h | 20 +0.23 · 21 +0.28 · 22 +0.18 · 23 +0.22 |
| V3 — comme V1, seulement dans le sens de la bande du milieu lente **(choisie)** | 1040 | 0.7 | 48 % | **+0.26** | +0.28 | 3.4 | +163 % | 9 % | 3.22 | 16.7 % | 325 h | 20 +0.33 · 21 +0.21 · 22 +0.17 · 23 +0.32 |
| V4 — entrée 20 × 2,5 (volume libre), stop et sortie sur la bande lente opposée | 2914 | 2.0 | 41 % | **+0.18** | +0.20 | 3.4 | +101 % | 17 % | 1.11 | 15.0 % | 291 h | 20 +0.22 · 21 +0.20 · 22 +0.13 · 23 +0.16 |

**4 variante(s) admissible(s)** (≥ 300 trades, R > 0 avec t hebdo ≥ 2, portefeuille positif avec pire baisse ≤ 30 %). Choisie : **V3**.

## Vérification de V3 (une seule fois)

| | Trades | Par jour | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | Stop médian | Durée médiane | R net par année |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sélection 2020-2023 | 1040 | 0.7 | 48 % | **+0.26** | +0.28 | 3.4 | +163 % | 9 % | 3.22 | 16.7 % | 325 h | 20 +0.33 · 21 +0.21 · 22 +0.17 · 23 +0.32 |
| 2024-2025, top 30 | 607 | 0.8 | 36 % | **+0.02** | +0.04 | 0.3 | -16 % | 22 % | -0.39 | 16.9 % | 262 h | 24 +0.10 · 25 -0.05 |
| 2026, top 30 | 238 | 0.7 | 42 % | **+0.07** | +0.10 | 0.7 | +14 % | 8 % | 1.78 | 11.2 % | 325 h | 26 +0.07 |
| N° 31-100, 2024-2026 | 1889 | 1.7 | 40 % | **+0.06** | +0.08 | 0.8 | -16 % | 21 % | -0.26 | 17.2 % | 283 h | 24 +0.26 · 25 -0.07 · 26 -0.01 |

**Verdict : échoue — rien ne change dans le bot.**

**Pour comparaison : la stratégie 1h actuelle du bot (260 × 2,9) sur les mêmes ensembles**

| | Trades | Par jour | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | Stop médian | Durée médiane | R net par année |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sélection 2020-2023 | 348 | 0.2 | 36 % | **+0.55** | +0.60 | 2.4 | +231 % | 16 % | 2.24 | 6.3 % | 94 h | 20 +0.28 · 21 +0.42 · 22 +1.13 · 23 +0.47 |
| 2024-2025, top 30 | 181 | 0.2 | 31 % | **+0.24** | +0.28 | 1.0 | +27 % | 17 % | 0.74 | 5.8 % | 83 h | 24 +0.07 · 25 +0.41 |
| 2026, top 30 | 93 | 0.3 | 46 % | **+0.73** | +0.79 | 2.2 | +62 % | 6 % | 9.66 | 4.8 % | 140 h | 26 +0.73 |
| N° 31-100, 2024-2026 | 653 | 0.6 | 33 % | **+0.07** | +0.12 | 0.5 | +24 % | 26 % | 0.29 | 6.4 % | 72 h | 24 -0.00 · 25 +0.07 · 26 +0.15 |
