# Les 3 scénarios du mode projection : cohérence, sélection, trading en swing

Archives Binance spot. Reproduction du calcul du mode projection (indicateurs par défaut + Fibonacci, 60 voisins, 3 groupes). Résultats **hors échantillon** (à partir du 2024-07-01) sauf mention contraire. Généré par `study/scenarios_research.js`.

## 1. Cohérence : la réalité ressemble-t-elle à l’un des 3 scénarios ?

*Placebo* : 3 scénarios construits exactement de la même façon, mais à partir de 60 situations passées tirées au hasard, sans regarder les indicateurs.

| Marché | Horizon | Points | Erreur du scénario le plus proche (ATR) | idem placebo | Réalité entre le scénario haut et le bas | idem placebo |
|---|---|---|---|---|---|---|
| 4h | 5 | 5293 | 0.72 | 0.73 | 80.2 % | 83.2 % |
| 4h | 10 | 5288 | 1.03 | 1.04 | 76.7 % | 81.5 % |
| 4h | 20 | 5278 | 1.53 | 1.53 | 77.7 % | 82.9 % |
| 1h | 5 | 7062 | 0.74 | 0.74 | 80.1 % | 82.3 % |
| 1h | 10 | 7060 | 1.06 | 1.07 | 78.5 % | 82.5 % |
| 1h | 20 | 7057 | 1.54 | 1.53 | 77.9 % | 82.4 % |
| 1h ETH | 5 | 7062 | 0.73 | 0.73 | 78.9 % | 81.8 % |
| 1h ETH | 10 | 7060 | 1.06 | 1.05 | 77.7 % | 81.9 % |
| 1h ETH | 20 | 7057 | 1.53 | 1.53 | 77.1 % | 81.7 % |
| 15m | 5 | 7063 | 0.74 | 0.75 | 77.8 % | 81.0 % |
| 15m | 10 | 7063 | 1.07 | 1.06 | 77.7 % | 80.2 % |
| 15m | 20 | 7062 | 1.57 | 1.54 | 77.6 % | 81.2 % |

## 2. Lequel se réalise ?

| Marché | Horizon | Haut / médian / bas le plus proche | Le plus probable est le bon | Sélecteur appris | Toujours parier sur la classe la plus fréquente |
|---|---|---|---|---|---|
| 4h | 5 | 20 / 56 / 23 % | 58.2 % | 58.5 % | 56.3 % |
| 4h | 10 | 22 / 53 / 25 % | 55.1 % | 55.5 % | 53.1 % |
| 4h | 20 | 22 / 52 / 26 % | 54.8 % | 55.7 % | 52.4 % |
| 1h | 5 | 21 / 57 / 22 % | 58.1 % | 58.6 % | 56.8 % |
| 1h | 10 | 20 / 57 / 23 % | 58.5 % | 59.1 % | 56.5 % |
| 1h | 20 | 20 / 57 / 23 % | 58.0 % | 58.5 % | 56.6 % |
| 1h ETH | 5 | 22 / 55 / 22 % | 57.4 % | 58.0 % | 55.5 % |
| 1h ETH | 10 | 22 / 55 / 23 % | 57.6 % | 58.5 % | 54.9 % |
| 1h ETH | 20 | 22 / 54 / 24 % | 57.5 % | 58.6 % | 54.2 % |
| 15m | 5 | 24 / 51 / 25 % | 51.5 % | 53.1 % | 50.7 % |
| 15m | 10 | 24 / 53 / 23 % | 54.3 % | 55.6 % | 53.2 % |
| 15m | 20 | 22 / 55 / 23 % | 56.3 % | 57.2 % | 55.0 % |

## 3. Le sens à l’horizon

AUC : 0,5 = hasard, 0,55 = faible mais exploitable si les frais sont petits devant le mouvement, ≥ 0,6 = fort. *Consensus* = les 3 scénarios finissent du même côté.

| Marché | Horizon | Hausse réelle | AUC prob. de hausse | AUC placebo | AUC moyenne pondérée | AUC sélecteur | Consensus : fréquence → sens juste | Placebo : fréquence → sens juste |
|---|---|---|---|---|---|---|---|---|
| 4h | 5 | 51.2 % | 0.530 | 0.509 | 0.518 | 0.496 | 0.1 % → 60.0 % | 0.0 % → NaN % |
| 4h | 10 | 51.2 % | 0.522 | 0.489 | 0.512 | 0.501 | 0.2 % → 72.7 % | 0.0 % → 0.0 % |
| 4h | 20 | 50.7 % | 0.510 | 0.492 | 0.504 | 0.511 | 0.7 % → 55.3 % | 0.0 % → 100.0 % |
| 1h | 5 | 50.1 % | 0.509 | 0.515 | 0.497 | 0.508 | 0.1 % → 25.0 % | 0.0 % → NaN % |
| 1h | 10 | 51.3 % | 0.514 | 0.503 | 0.502 | 0.500 | 0.1 % → 85.7 % | 0.0 % → 100.0 % |
| 1h | 20 | 50.9 % | 0.508 | 0.502 | 0.502 | 0.501 | 0.2 % → 57.1 % | 0.0 % → NaN % |
| 1h ETH | 5 | 50.3 % | 0.515 | 0.492 | 0.490 | 0.522 | 0.1 % → 71.4 % | 0.0 % → 0.0 % |
| 1h ETH | 10 | 51.0 % | 0.522 | 0.495 | 0.487 | 0.531 | 0.1 % → 44.4 % | 0.0 % → NaN % |
| 1h ETH | 20 | 50.1 % | 0.525 | 0.509 | 0.487 | 0.518 | 0.2 % → 37.5 % | 0.0 % → NaN % |
| 15m | 5 | 50.4 % | 0.516 | 0.505 | 0.499 | 0.519 | 0.0 % → 100.0 % | 0.0 % → NaN % |
| 15m | 10 | 50.7 % | 0.506 | 0.510 | 0.491 | 0.512 | 0.1 % → 25.0 % | 0.0 % → NaN % |
| 15m | 20 | 50.2 % | 0.497 | 0.500 | 0.487 | 0.516 | 0.4 % → 46.4 % | 0.0 % → 0.0 % |

## 4. Trading en swing dans le sens du scénario

Un trade à la fois, entrée à la clôture, stop large et objectif modeste en ATR, sortie à l’horizon ; frais + glissement 0,07 % par côté. *Par défaut* : consensus des 3 scénarios, stop 2,5 ATR, objectif 1,5 ATR (fixé à l’avance). *Optimisée* : meilleure règle de la calibration (consensus, sélecteur ou moyenne pondérée × seuils × stop × objectif).

| Marché | Horizon | Par défaut, calibration | Par défaut, hors échantillon | Règle optimisée | Optimisée, calibration | Optimisée, hors échantillon | Hasard (même instants) : médiane, part battue |
|---|---|---|---|---|---|---|---|
| 4h | 5 | 8 · 63 % gagnants · +0.194 R · total 17.6 % · t 1.28 | 3 · 33 % gagnants · -0.040 R · total -2.7 % · t -0.86 | moyenne pondérée ≥ 1, stop 4, obj. 1 ATR | 68 · 74 % gagnants · +0.089 R · total 40.8 % · t 3.13 | 20 · 70 % gagnants · +0.042 R · total 5.9 % · t 0.84 | 0.6 %, 80.0 % |
| 4h | 10 | 35 · 63 % gagnants · +0.062 R · total 20.4 % · t 0.81 | 10 · 70 % gagnants · +0.150 R · total 5.2 % · t 0.81 | moyenne pondérée ≥ 0.2, stop 2.5, obj. 2.5 ATR | 1186 · 52 % gagnants · +0.003 R · total 79.7 % · t 0.63 | 567 · 49 % gagnants · -0.014 R · total -43.9 % · t -0.71 | -76.7 %, 68.5 % |
| 4h | 20 | 55 · 64 % gagnants · +0.060 R · total 34.5 % · t 1.25 | 16 · 75 % gagnants · +0.223 R · total 12.1 % · t 1.36 | moyenne pondérée ≥ 0.5, stop 2.5, obj. 1.5 ATR | 982 · 63 % gagnants · +0.038 R · total 285.1 % · t 2.46 | 474 · 59 % gagnants · -0.040 R · total -53.8 % · t -0.95 | -106.8 %, 85.0 % |
| 1h | 5 | 22 · 45 % gagnants · -0.094 R · total -2.6 % · t -0.44 | 4 · 25 % gagnants · -0.101 R · total -0.4 % · t -0.32 | moyenne pondérée ≥ 1, stop 4, obj. 1 ATR | 79 · 59 % gagnants · +0.009 R · total 5.7 % · t 0.51 | 6 · 50 % gagnants · -0.054 R · total -0.5 % · t -0.36 | -0.7 %, 52.0 % |
| 1h | 10 | 62 · 52 % gagnants · -0.042 R · total -8.1 % · t -0.61 | 7 · 71 % gagnants · +0.189 R · total 2.0 % · t 1.45 | consensus, stop 4, obj. 1 ATR | 63 · 67 % gagnants · +0.003 R · total 0.7 % · t 0.06 | 7 · 100 % gagnants · +0.170 R · total 2.7 % · t 7.04 | -0.1 %, 99.0 % |
| 1h | 20 | 96 · 60 % gagnants · +0.008 R · total -7.1 % · t -0.36 | 13 · 62 % gagnants · -0.111 R · total -2.8 % · t -0.75 | consensus, stop 2.5, obj. 2.5 ATR | 95 · 52 % gagnants · +0.047 R · total 6.3 % · t 0.26 | 13 · 62 % gagnants · -0.027 R · total -1.1 % · t -0.25 | -1.6 %, 55.5 % |
| 1h ETH | 5 | 13 · 62 % gagnants · +0.146 R · total 7.8 % · t 1.56 | 7 · 57 % gagnants · -0.092 R · total -1.3 % · t -0.38 | moyenne pondérée ≥ 1, stop 4, obj. 1 ATR | 88 · 57 % gagnants · -0.012 R · total -13.3 % · t -0.76 | 8 · 50 % gagnants · -0.111 R · total -1.2 % · t -0.42 | 0.1 %, 24.5 % |
| 1h ETH | 10 | 48 · 58 % gagnants · +0.018 R · total 8.2 % · t 0.60 | 9 · 56 % gagnants · +0.050 R · total 4.2 % · t 0.75 | consensus, stop 4, obj. 2.5 ATR | 48 · 58 % gagnants · +0.078 R · total 17.3 % · t 1.22 | 9 · 44 % gagnants · +0.040 R · total 5.8 % · t 0.71 | 1.3 %, 75.5 % |
| 1h ETH | 20 | 54 · 69 % gagnants · +0.045 R · total 6.4 % · t 0.34 | 14 · 57 % gagnants · -0.071 R · total -0.0 % · t -0.01 | consensus, stop 4, obj. 2.5 ATR | 53 · 64 % gagnants · +0.086 R · total 17.9 % · t 0.75 | 14 · 50 % gagnants · -0.108 R · total -3.6 % · t -0.32 | -0.5 %, 33.5 % |
| 15m | 5 | 5 · 20 % gagnants · -0.064 R · total -0.4 % · t -0.73 | 1 · 100 % gagnants · +0.021 R · total 0.0 % · t 0.00 | moyenne pondérée ≥ 0.5, stop 4, obj. 2.5 ATR | 731 · 38 % gagnants · -0.109 R · total -84.7 % · t -4.63 | 579 · 36 % gagnants · -0.141 R · total -65.0 % · t -5.23 | -80.1 %, 90.0 % |
| 15m | 10 | 25 · 56 % gagnants · +0.012 R · total 2.6 % · t 0.69 | 4 · 0 % gagnants · -0.685 R · total -1.4 % · t -2.52 | moyenne pondérée ≥ 1, stop 4, obj. 2.5 ATR | 364 · 44 % gagnants · -0.096 R · total -44.7 % · t -2.72 | 223 · 42 % gagnants · -0.137 R · total -24.1 % · t -2.89 | -27.9 %, 70.0 % |
| 15m | 20 | 54 · 56 % gagnants · -0.185 R · total -1.5 % · t -0.21 | 28 · 50 % gagnants · -0.320 R · total -5.2 % · t -1.63 | consensus, stop 1.5, obj. 2.5 ATR | 54 · 43 % gagnants · -0.147 R · total 1.7 % · t 0.24 | 28 · 32 % gagnants · -0.513 R · total -5.2 % · t -1.67 | -4.0 %, 32.0 % |
