# Cassure de Bollinger en 15 minutes — grille étendue (1 470 réglages)

Protocole figé avant le premier lancement : `M15_GRILLE_PROTOCOLE.md`. Script : `study/m15_grille.js`. Choix sur 2020-2023, top 30 ; frais OKX ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. **Brut** = R avant frais. **t hebdo** = t des sommes de R par semaine.

## En bref

- **1 470 réglages testés en 15 min** : période de 20 à 1040, multiplicateur de 2,0 à 3,8, stop de 0,5 à 6 ATR, 5 sorties (bande du milieu, stop suiveur, objectif 2R, objectif 4R, bande opposée), avec ou sans filtre de volume ; levier et risque sur le réglage choisi.
- **La carte est très nette sur 2020-2023.** Les petites périodes (20 à 130) perdent toutes, quelle que soit la sortie : leur avantage avant frais va de 0 à +0,08 R, et les frais le mangent. **Seules les très grandes périodes (520 et 1040) avec une sortie large** (bande opposée, ou bande du milieu avec un stop de 4 à 6 ATR) gagnent : de +0,15 à +0,25 R par trade. Les sorties serrées (stop suiveur, objectifs 2R et 4R) perdent partout. **16 réglages sur 1 470 sont admissibles.**
- **Réglage choisi par la règle fixée d'avance : 1040 × 2, sortie sur la bande opposée.** C'est presque la stratégie 4h du bot (1040 bougies de 15 min = 65 bougies de 4h), avec un multiplicateur plus petit et une sortie plus large. 2020-2023 : +0,24 R, t hebdo 2,5, portefeuille +126 %, pire baisse 8 %.
- **Il échoue à la vérification.** Le R net reste positif partout, mais faible : +0,14 R en 2024-2025, +0,05 R en 2026, +0,03 R sur les n° 31-100. Et le portefeuille est négatif en 2026 (−1 %) et sur les n° 31-100 (−10 %). Sur 2026, le bot 4h fait +65 % : lire les bandes 4h en bougies 15 min n'apporte rien de mieux.
- **Levier** : sans effet (de 3 à 10, mêmes résultats). Avec des stops larges, le levier ne plafonne jamais la taille des positions. **Le risque** ne fait que multiplier gains et pertes : à 2 %, +521 % en 2020-2023, mais −27 % sur les n° 31-100 avec une pire baisse de 52 %.
- **Conclusion** : en 15 min, le seul avantage vient de la tendance de fond (les très grandes périodes), que la stratégie 4h capte déjà mieux et avec moins de frais. Le 15 min en lui-même n'ajoute rien.


## Choix sur 2020-2023

**16 réglage(s) admissible(s)** sur 1470 (≥ 300 trades, R > 0 avec t hebdo ≥ 2, portefeuille positif avec pire baisse ≤ 30 %, voisins positifs). Choisi : **1040 × 2, bande opposée, volume libre**.

### Les 25 meilleurs MAR (au moins 300 trades)

| Réglage | Trades | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | Voisins positifs |
|---|---|---|---|---|---|---|---|---|---|
| 1040 × 2, bande opposée, volume libre **(choisi)** | 609 | 45 % | +0.24 | +0.26 | 2.5 | +126 % | 8 % | 2.92 | oui |
| 520 × 2.5, sortie au milieu, stop 4 ATR, volume ≥ 2× | 956 | 34 % | +0.19 | +0.25 | 2.1 | +227 % | 17 % | 2.01 | oui |
| 520 × 3.8, bande opposée, volume ≥ 2× | 305 | 50 % | +0.14 | +0.16 | 1.9 | +39 % | 4 % | 1.93 | oui |
| 520 × 2.5, sortie au milieu, stop 6 ATR, volume ≥ 2× | 955 | 39 % | +0.18 | +0.22 | 2.5 | +195 % | 16 % | 1.92 | oui |
| 520 × 2.5, sortie au milieu, stop 4 ATR, volume libre | 1454 | 33 % | +0.18 | +0.24 | 2.0 | +241 % | 21 % | 1.72 | oui |
| 1040 × 2.5, bande opposée, volume libre | 595 | 51 % | +0.22 | +0.23 | 2.9 | +108 % | 12 % | 1.64 | oui |
| 520 × 2.5, sortie au milieu, stop 6 ATR, volume libre | 1452 | 38 % | +0.15 | +0.20 | 2.1 | +181 % | 18 % | 1.63 | oui |
| 520 × 2, bande opposée, volume libre | 1249 | 43 % | +0.17 | +0.19 | 2.7 | +145 % | 16 % | 1.62 | oui |
| 520 × 2, bande opposée, volume ≥ 2× | 832 | 43 % | +0.18 | +0.21 | 2.8 | +122 % | 14 % | 1.62 | oui |
| 1040 × 2, bande opposée, volume ≥ 2× | 438 | 44 % | +0.22 | +0.24 | 2.2 | +73 % | 10 % | 1.48 | oui |
| 1040 × 2.5, sortie au milieu, stop 6 ATR, volume libre | 680 | 34 % | +0.25 | +0.29 | 2.4 | +210 % | 22 % | 1.47 | oui |
| 1040 × 2.5, bande opposée, volume ≥ 2× | 392 | 48 % | +0.19 | +0.20 | 2.0 | +57 % | 8 % | 1.41 | oui |
| 520 × 2.5, sortie au milieu, stop 2 ATR, volume ≥ 2× | 957 | 26 % | +0.21 | +0.30 | 1.7 | +261 % | 27 % | 1.38 | oui |
| 520 × 3.3, bande opposée, volume ≥ 2× | 546 | 49 % | +0.13 | +0.15 | 2.0 | +66 % | 10 % | 1.34 | oui |
| 520 × 2.5, sortie au milieu, stop 2 ATR, volume libre | 1457 | 24 % | +0.18 | +0.28 | 1.5 | +319 % | 34 % | 1.27 | oui |
| 260 × 2, bande opposée, volume ≥ 2× | 1824 | 42 % | +0.10 | +0.14 | 2.0 | +137 % | 20 % | 1.22 | oui |
| 260 × 2, bande opposée, volume libre | 2712 | 41 % | +0.10 | +0.14 | 1.9 | +139 % | 21 % | 1.16 | oui |
| 260 × 3.3, bande opposée, volume ≥ 2× | 1120 | 48 % | +0.09 | +0.12 | 2.0 | +68 % | 12 % | 1.15 | oui |
| 520 × 2.9, bande opposée, volume ≥ 2× | 735 | 49 % | +0.13 | +0.15 | 1.9 | +66 % | 12 % | 1.13 | oui |
| 260 × 3.8, bande opposée, volume libre | 961 | 48 % | +0.13 | +0.15 | 2.5 | +113 % | 19 % | 1.10 | oui |
| 1040 × 2.9, bande opposée, volume libre | 543 | 49 % | +0.15 | +0.16 | 1.6 | +44 % | 10 % | 0.97 | oui |
| 520 × 2, sortie au milieu, stop 2 ATR, volume libre | 1447 | 23 % | +0.10 | +0.21 | 1.1 | +175 % | 30 % | 0.96 | oui |
| 520 × 2, sortie au milieu, stop 4 ATR, volume libre | 1444 | 31 % | +0.10 | +0.17 | 1.3 | +146 % | 27 % | 0.93 | oui |
| 520 × 2, sortie au milieu, stop 6 ATR, volume libre | 1441 | 34 % | +0.09 | +0.14 | 1.4 | +116 % | 23 % | 0.90 | oui |
| 260 × 3.8, bande opposée, volume ≥ 2× | 681 | 48 % | +0.12 | +0.15 | 2.3 | +66 % | 17 % | 0.82 | oui |

### Les 15 meilleurs R moyens nets (au moins 300 trades)

| Réglage | Trades | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | Voisins positifs |
|---|---|---|---|---|---|---|---|---|---|
| 1040 × 2.5, sortie au milieu, stop 6 ATR, volume libre | 680 | 34 % | +0.25 | +0.29 | 2.4 | +210 % | 22 % | 1.47 | oui |
| 1040 × 2, bande opposée, volume libre **(choisi)** | 609 | 45 % | +0.24 | +0.26 | 2.5 | +126 % | 8 % | 2.92 | oui |
| 1040 × 2, bande opposée, volume ≥ 2× | 438 | 44 % | +0.22 | +0.24 | 2.2 | +73 % | 10 % | 1.48 | oui |
| 1040 × 2.5, bande opposée, volume libre | 595 | 51 % | +0.22 | +0.23 | 2.9 | +108 % | 12 % | 1.64 | oui |
| 520 × 2.5, sortie au milieu, stop 2 ATR, volume ≥ 2× | 957 | 26 % | +0.21 | +0.30 | 1.7 | +261 % | 27 % | 1.38 | oui |
| 520 × 2.5, sortie au milieu, stop 4 ATR, volume ≥ 2× | 956 | 34 % | +0.19 | +0.25 | 2.1 | +227 % | 17 % | 2.01 | oui |
| 1040 × 2.5, bande opposée, volume ≥ 2× | 392 | 48 % | +0.19 | +0.20 | 2.0 | +57 % | 8 % | 1.41 | oui |
| 520 × 2.5, bande opposée, volume ≥ 2× | 865 | 46 % | +0.19 | +0.21 | 2.6 | +93 % | 28 % | 0.64 | oui |
| 1040 × 2, sortie au milieu, stop 2 ATR, volume libre | 694 | 21 % | +0.18 | +0.28 | 1.2 | +108 % | 30 % | 0.66 | non |
| 520 × 2.5, sortie au milieu, stop 2 ATR, volume libre | 1457 | 24 % | +0.18 | +0.28 | 1.5 | +319 % | 34 % | 1.27 | oui |
| 520 × 2.5, sortie au milieu, stop 6 ATR, volume ≥ 2× | 955 | 39 % | +0.18 | +0.22 | 2.5 | +195 % | 16 % | 1.92 | oui |
| 520 × 2, bande opposée, volume ≥ 2× | 832 | 43 % | +0.18 | +0.21 | 2.8 | +122 % | 14 % | 1.62 | oui |
| 520 × 2.5, sortie au milieu, stop 4 ATR, volume libre | 1454 | 33 % | +0.18 | +0.24 | 2.0 | +241 % | 21 % | 1.72 | oui |
| 520 × 2, bande opposée, volume libre | 1249 | 43 % | +0.17 | +0.19 | 2.7 | +145 % | 16 % | 1.62 | oui |
| 1040 × 2.9, sortie au milieu, stop 6 ATR, volume libre | 597 | 36 % | +0.16 | +0.20 | 1.5 | +74 % | 18 % | 0.81 | oui |

### Vue d’ensemble : meilleur R net par période et par sortie (au moins 300 trades)

| Période | mid | trail | tp2 | tp4 | bandClose |
|---|---|---|---|---|---|
| 20 | -0.05 (brut +0.00) | -0.06 (brut -0.00) | -0.05 (brut +0.00) | -0.06 (brut -0.00) | -0.06 (brut +0.02) |
| 40 | -0.05 (brut +0.01) | -0.04 (brut +0.02) | -0.03 (brut +0.02) | -0.03 (brut +0.02) | -0.05 (brut +0.01) |
| 65 | -0.00 (brut +0.04) | -0.04 (brut +0.02) | -0.03 (brut +0.02) | -0.03 (brut +0.02) | +0.03 (brut +0.07) |
| 130 | +0.02 (brut +0.08) | -0.02 (brut +0.03) | -0.02 (brut +0.03) | -0.02 (brut +0.03) | +0.01 (brut +0.05) |
| 260 | +0.04 (brut +0.08) | -0.02 (brut +0.03) | -0.02 (brut +0.03) | -0.02 (brut +0.03) | +0.13 (brut +0.15) |
| 520 | +0.21 (brut +0.30) | -0.05 (brut -0.00) | -0.04 (brut +0.01) | -0.05 (brut -0.01) | +0.19 (brut +0.21) |
| 1040 | +0.25 (brut +0.29) | -0.03 (brut +0.01) | -0.02 (brut +0.03) | -0.02 (brut +0.04) | +0.24 (brut +0.26) |

Part des réglages (≥ 300 trades) au R net positif : 109 sur 1386 ; au R brut positif : 683.

## Vérification du réglage choisi : 1040 × 2, bande opposée, volume libre

| Ensemble | Trades | Gagnants | R net | R brut | t hebdo | Portefeuille | Pire baisse | MAR | R net par année |
|---|---|---|---|---|---|---|---|---|---|
| Choix : 2020-2023, top 30 | 609 | 45 % | **+0.24** | +0.26 | 2.5 | +126 % | 8 % | 2.92 | 2020 +0.39 · 2021 +0.19 · 2022 +0.23 · 2023 +0.13 |
| 2024-2025, top 30 | 367 | 42 % | **+0.14** | +0.16 | 1.0 | +14 % | 13 % | 0.53 | 2024 +0.04 · 2025 +0.25 |
| 2026, top 30 | 121 | 41 % | **+0.05** | +0.07 | 0.3 | -1 % | 14 % | -0.10 | 2026 +0.05 |
| N° 31-100, 2024-2026 | 1103 | 42 % | **+0.03** | +0.05 | 0.5 | -10 % | 26 % | -0.13 | 2024 +0.10 · 2025 +0.04 · 2026 -0.07 |

**Verdict : le réglage échoue à la vérification.**

### Levier et risque (portefeuille ; le R par trade ne change pas)

| Risque par trade | Levier | Choix : 2020-2023, top 30 | 2024-2025, top 30 | 2026, top 30 | N° 31-100, 2024-2026 |
|---|---|---|---|---|---|
| 0.25 % | 3 | +35 % / baisse 3 % | +5 % / baisse 5 % | -0 % / baisse 5 % | -3 % / baisse 10 % |
| 0.25 % | 5 | +35 % / baisse 3 % | +5 % / baisse 5 % | -0 % / baisse 5 % | -3 % / baisse 10 % |
| 0.25 % | 10 | +35 % / baisse 3 % | +5 % / baisse 5 % | -0 % / baisse 5 % | -3 % / baisse 10 % |
| 0.5 % | 3 | +76 % / baisse 5 % | +10 % / baisse 9 % | -1 % / baisse 10 % | -7 % / baisse 18 % |
| 0.5 % | 5 | +76 % / baisse 5 % | +10 % / baisse 9 % | -1 % / baisse 10 % | -7 % / baisse 18 % |
| 0.5 % | 10 | +76 % / baisse 5 % | +10 % / baisse 9 % | -1 % / baisse 10 % | -7 % / baisse 18 % |
| 0.75 % | 3 | +126 % / baisse 8 % | +14 % / baisse 13 % | -1 % / baisse 14 % | -10 % / baisse 26 % |
| 0.75 % | 5 | +126 % / baisse 8 % | +14 % / baisse 13 % | -1 % / baisse 14 % | -10 % / baisse 26 % |
| 0.75 % | 10 | +126 % / baisse 8 % | +14 % / baisse 13 % | -1 % / baisse 14 % | -10 % / baisse 26 % |
| 1 % | 3 | +185 % / baisse 10 % | +18 % / baisse 17 % | -2 % / baisse 18 % | -13 % / baisse 33 % |
| 1 % | 5 | +185 % / baisse 10 % | +18 % / baisse 17 % | -2 % / baisse 18 % | -13 % / baisse 33 % |
| 1 % | 10 | +185 % / baisse 10 % | +18 % / baisse 17 % | -2 % / baisse 18 % | -13 % / baisse 33 % |
| 1.5 % | 3 | +331 % / baisse 15 % | +25 % / baisse 24 % | -4 % / baisse 26 % | -20 % / baisse 44 % |
| 1.5 % | 5 | +331 % / baisse 15 % | +25 % / baisse 24 % | -4 % / baisse 26 % | -20 % / baisse 44 % |
| 1.5 % | 10 | +331 % / baisse 15 % | +25 % / baisse 24 % | -4 % / baisse 26 % | -20 % / baisse 44 % |
| 2 % | 3 | +521 % / baisse 19 % | +30 % / baisse 30 % | -6 % / baisse 33 % | -27 % / baisse 52 % |
| 2 % | 5 | +521 % / baisse 19 % | +30 % / baisse 30 % | -6 % / baisse 33 % | -27 % / baisse 52 % |
| 2 % | 10 | +521 % / baisse 19 % | +30 % / baisse 30 % | -6 % / baisse 33 % | -27 % / baisse 52 % |
