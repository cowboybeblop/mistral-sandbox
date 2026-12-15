# Sans garde-fou quand BTC casse sa bande, positions illimitées

Protocole écrit le 15/12/2026, **avant** le lancement de `study/sans_garde_fou.js`.

## Question

docs/CORRELATION_REGIMES.md (tests D1, D2) : quand BTC a cassé sa bande (D1) ou s'en approche à moins de 1 ATR (D2) dans le même sens, les cassures des autres cryptos prises **sans aucun filtre** gagnent en 4h et en 1h. Mais ajoutées au bot, elles prennent les 5 places de trades meilleurs, et le portefeuille baisse sur une période. L'utilisateur demande d'enlever aussi ce garde-fou : **positions illimitées**.

## Règles

- Mêmes définitions et mêmes trades que docs/CORRELATION_REGIMES.md (D1 : BTC a clôturé au-delà de sa bande, mêmes réglages que la stratégie, dans les 24 dernières heures ; D2 : BTC à moins de 1 ATR de sa bande). Stratégies 4h, 1h et 1h expérimentale (sans la règle BTC). Frais OKX compris. Risque 0,75 % par trade, wallet saver 10 %.
- Trois portefeuilles pour chaque ensemble de trades : 5 positions et levier ×3 (le bot) ; positions illimitées et levier ×3 ; positions et levier illimités (pour information).
- On mesure aussi : le nombre de positions ouvertes en même temps au maximum, et l'exposition maximale (somme des positions en fois le capital).
- Et D1, D2 seuls, dans un portefeuille à part (positions illimitées, levier ×3), avec le t hebdomadaire des trades ajoutés.

## Critère, fixé d'avance

« Bot + D1 » (ou D2) avec positions illimitées et levier ×3 est retenu pour une stratégie seulement si :

1. son portefeuille est **meilleur que le bot actuel** (5 positions) sur 2024-2025, 2026 et n° 31-100 ;
2. sa pire baisse ne dépasse **30 %** sur aucune des quatre périodes ;
3. les trades ajoutés ont un R moyen positif sur ces trois périodes.

Même critère pour « D1 seul » (ou D2) comme stratégie à part, avec en plus un portefeuille positif sur les quatre périodes. Avec beaucoup d'essais déjà faits ce jour, une réussite de justesse sera signalée comme telle.

## Résultats

Lancé le 15/12/2026 (59 secondes).

### 4h (65 × 2,9)

Chaque case : portefeuille (pire baisse, positions ouvertes en même temps au maximum, exposition maximale en fois le capital). Risque 0,75 % par trade.

| Trades ajoutés seuls (R moyen, t hebdo, nombre) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| D1, BTC a cassé sa bande (24 h) | +0.18 R (t 1.2) · 373 | +0.60 R (t 1.0) · 181 | +0.95 R (t 1.6) · 101 | +0.12 R (t 0.6) · 476 |
| D2, BTC à moins de 1 ATR de sa bande | +0.24 R (t 1.7) · 562 | +0.31 R (t 0.8) · 287 | +0.78 R (t 1.5) · 160 | +0.18 R (t 1.0) · 791 |

| Portefeuille | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot seul, 5 positions, levier ×3 (bot) | +168 % (baisse 18 %, 5 pos., ×1.9) | +90 % (baisse 20 %, 5 pos., ×1.4) | +65 % (baisse 7 %, 5 pos., ×1.7) | +33 % (baisse 17 %, 5 pos., ×1.1) |
| bot seul, positions illimitées, levier ×3 | +181 % (baisse 17 %, 14 pos., ×2.8) | +77 % (baisse 30 %, 18 pos., ×2.8) | +68 % (baisse 8 %, 12 pos., ×2.3) | -30 % (baisse 47 %, 41 pos., ×3.0) |
| bot seul, positions et levier illimités | +181 % (baisse 17 %, 14 pos., ×2.8) | +77 % (baisse 30 %, 18 pos., ×2.8) | +68 % (baisse 8 %, 12 pos., ×2.3) | -38 % (baisse 51 %, 42 pos., ×4.7) |
| bot + D1, 5 positions, levier ×3 (bot) | +261 % (baisse 17 %, 5 pos., ×3.0) | +178 % (baisse 22 %, 5 pos., ×1.4) | +56 % (baisse 8 %, 5 pos., ×1.7) | +39 % (baisse 21 %, 5 pos., ×1.1) |
| bot + D1, positions illimitées, levier ×3 | +299 % (baisse 19 %, 28 pos., ×3.0) | +147 % (baisse 45 %, 20 pos., ×3.0) | +164 % (baisse 10 %, 18 pos., ×3.0) | -38 % (baisse 64 %, 41 pos., ×3.0) |
| bot + D1, positions et levier illimités | +277 % (baisse 22 %, 28 pos., ×4.1) | +158 % (baisse 48 %, 24 pos., ×4.6) | +176 % (baisse 13 %, 29 pos., ×5.5) | -46 % (baisse 72 %, 59 pos., ×8.7) |
| bot + D2, 5 positions, levier ×3 (bot) | +259 % (baisse 20 %, 5 pos., ×2.8) | +190 % (baisse 21 %, 5 pos., ×1.4) | +39 % (baisse 11 %, 5 pos., ×1.4) | +44 % (baisse 19 %, 5 pos., ×1.0) |
| bot + D2, positions illimitées, levier ×3 | +389 % (baisse 26 %, 29 pos., ×3.0) | +123 % (baisse 45 %, 26 pos., ×3.0) | +192 % (baisse 13 %, 21 pos., ×3.0) | +9 % (baisse 48 %, 53 pos., ×3.0) |
| bot + D2, positions et levier illimités | +365 % (baisse 26 %, 29 pos., ×4.1) | +126 % (baisse 50 %, 26 pos., ×4.6) | +213 % (baisse 14 %, 29 pos., ×5.5) | -26 % (baisse 66 %, 61 pos., ×8.7) |
| D1 seul (portefeuille à part), positions illimitées, levier ×3 | +55 % (baisse 19 %, 20 pos., ×3.0) | +76 % (baisse 29 %, 19 pos., ×2.4) | +77 % (baisse 7 %, 16 pos., ×3.0) | +3 % (baisse 60 %, 29 pos., ×3.0) |
| D2 seul (portefeuille à part), positions illimitées, levier ×3 | +125 % (baisse 20 %, 21 pos., ×3.0) | +54 % (baisse 32 %, 21 pos., ×2.4) | +97 % (baisse 9 %, 21 pos., ×3.0) | +56 % (baisse 43 %, 51 pos., ×3.0) |

### 1h (260 × 2,9)

Chaque case : portefeuille (pire baisse, positions ouvertes en même temps au maximum, exposition maximale en fois le capital). Risque 0,75 % par trade.

| Trades ajoutés seuls (R moyen, t hebdo, nombre) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| D1, BTC a cassé sa bande (24 h) | +0.27 R (t 1.5) · 666 | +0.34 R (t 1.0) · 308 | +0.42 R (t 1.1) · 164 | +0.07 R (t 0.4) · 898 |
| D2, BTC à moins de 1 ATR de sa bande | +0.25 R (t 1.5) · 740 | +0.17 R (t 0.6) · 375 | +0.62 R (t 1.2) · 189 | +0.13 R (t 0.8) · 1040 |

| Portefeuille | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot seul, 5 positions, levier ×3 (bot) | +231 % (baisse 16 %, 5 pos., ×1.4) | +27 % (baisse 17 %, 5 pos., ×1.1) | +62 % (baisse 6 %, 5 pos., ×1.7) | +24 % (baisse 26 %, 5 pos., ×1.2) |
| bot seul, positions illimitées, levier ×3 | +217 % (baisse 16 %, 10 pos., ×1.6) | +27 % (baisse 19 %, 7 pos., ×1.5) | +59 % (baisse 7 %, 7 pos., ×1.7) | +11 % (baisse 37 %, 27 pos., ×2.8) |
| bot seul, positions et levier illimités | +217 % (baisse 16 %, 10 pos., ×1.6) | +27 % (baisse 19 %, 7 pos., ×1.5) | +59 % (baisse 7 %, 7 pos., ×1.7) | +11 % (baisse 37 %, 27 pos., ×2.8) |
| bot + D1, 5 positions, levier ×3 (bot) | +476 % (baisse 21 %, 5 pos., ×1.5) | +25 % (baisse 20 %, 5 pos., ×1.6) | +72 % (baisse 10 %, 5 pos., ×1.8) | +41 % (baisse 23 %, 5 pos., ×1.2) |
| bot + D1, positions illimitées, levier ×3 | +542 % (baisse 29 %, 28 pos., ×3.0) | +65 % (baisse 47 %, 21 pos., ×3.0) | +113 % (baisse 17 %, 18 pos., ×3.0) | -17 % (baisse 58 %, 41 pos., ×3.0) |
| bot + D1, positions et levier illimités | +533 % (baisse 29 %, 28 pos., ×4.6) | +81 % (baisse 47 %, 25 pos., ×4.9) | +118 % (baisse 17 %, 25 pos., ×5.0) | -22 % (baisse 66 %, 58 pos., ×9.7) |
| bot + D2, 5 positions, levier ×3 (bot) | +518 % (baisse 23 %, 5 pos., ×1.7) | +8 % (baisse 21 %, 5 pos., ×1.6) | +60 % (baisse 9 %, 5 pos., ×1.8) | +58 % (baisse 22 %, 5 pos., ×1.2) |
| bot + D2, positions illimitées, levier ×3 | +530 % (baisse 33 %, 29 pos., ×3.0) | +29 % (baisse 52 %, 25 pos., ×3.0) | +142 % (baisse 16 %, 20 pos., ×3.0) | +5 % (baisse 51 %, 38 pos., ×3.0) |
| bot + D2, positions et levier illimités | +513 % (baisse 33 %, 29 pos., ×4.6) | +40 % (baisse 53 %, 25 pos., ×4.9) | +176 % (baisse 16 %, 27 pos., ×5.3) | +1 % (baisse 64 %, 59 pos., ×9.7) |
| D1 seul (portefeuille à part), positions illimitées, levier ×3 | +148 % (baisse 24 %, 28 pos., ×3.0) | +58 % (baisse 38 %, 21 pos., ×3.0) | +48 % (baisse 14 %, 16 pos., ×3.0) | -28 % (baisse 61 %, 43 pos., ×3.0) |
| D2 seul (portefeuille à part), positions illimitées, levier ×3 | +144 % (baisse 27 %, 29 pos., ×3.0) | +22 % (baisse 47 %, 22 pos., ×3.0) | +85 % (baisse 15 %, 19 pos., ×3.0) | -1 % (baisse 54 %, 39 pos., ×3.0) |

### 1h expérimentale (65 × 2,9, sans la règle BTC)

Chaque case : portefeuille (pire baisse, positions ouvertes en même temps au maximum, exposition maximale en fois le capital). Risque 0,75 % par trade.

| Trades ajoutés seuls (R moyen, t hebdo, nombre) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| D1, BTC a cassé sa bande (24 h) | +0.01 R (t 0.2) · 2585 | -0.02 R (t -0.2) · 1118 | +0.01 R (t 0.0) · 585 | -0.09 R (t -0.9) · 3111 |
| D2, BTC à moins de 1 ATR de sa bande | +0.03 R (t 0.4) · 2953 | +0.14 R (t 1.1) · 1368 | -0.11 R (t -0.5) · 709 | -0.06 R (t -0.6) · 3715 |

| Portefeuille | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot seul, 5 positions, levier ×3 (bot) | +101 % (baisse 35 %, 5 pos., ×3.0) | -26 % (baisse 42 %, 5 pos., ×3.0) | +1 % (baisse 36 %, 5 pos., ×3.0) | -18 % (baisse 49 %, 5 pos., ×3.0) |
| bot seul, positions illimitées, levier ×3 | +120 % (baisse 43 %, 16 pos., ×3.0) | -27 % (baisse 35 %, 14 pos., ×3.2) | -27 % (baisse 55 %, 14 pos., ×3.0) | +30 % (baisse 56 %, 23 pos., ×3.2) |
| bot seul, positions et levier illimités | +93 % (baisse 46 %, 18 pos., ×5.5) | -28 % (baisse 42 %, 16 pos., ×5.4) | -36 % (baisse 60 %, 14 pos., ×5.8) | +58 % (baisse 58 %, 41 pos., ×12.1) |
| bot + D1, 5 positions, levier ×3 (bot) | +216 % (baisse 29 %, 5 pos., ×3.0) | -38 % (baisse 40 %, 5 pos., ×3.2) | +1 % (baisse 31 %, 5 pos., ×3.1) | -20 % (baisse 40 %, 5 pos., ×3.0) |
| bot + D1, positions illimitées, levier ×3 | +199 % (baisse 50 %, 29 pos., ×3.1) | -47 % (baisse 50 %, 24 pos., ×3.2) | -42 % (baisse 60 %, 24 pos., ×3.1) | -7 % (baisse 51 %, 33 pos., ×3.5) |
| bot + D1, positions et levier illimités | +84 % (baisse 63 %, 30 pos., ×11.6) | -48 % (baisse 54 %, 27 pos., ×11.3) | -62 % (baisse 80 %, 28 pos., ×10.7) | -68 % (baisse 73 %, 64 pos., ×19.7) |
| bot + D2, 5 positions, levier ×3 (bot) | +194 % (baisse 27 %, 5 pos., ×3.0) | -14 % (baisse 31 %, 5 pos., ×3.2) | -3 % (baisse 25 %, 5 pos., ×3.0) | -26 % (baisse 46 %, 5 pos., ×3.0) |
| bot + D2, positions illimitées, levier ×3 | +231 % (baisse 39 %, 30 pos., ×3.1) | -16 % (baisse 42 %, 24 pos., ×3.2) | -52 % (baisse 61 %, 24 pos., ×3.1) | -4 % (baisse 50 %, 35 pos., ×3.2) |
| bot + D2, positions et levier illimités | +138 % (baisse 62 %, 30 pos., ×14.8) | +1 % (baisse 47 %, 27 pos., ×11.4) | -70 % (baisse 79 %, 28 pos., ×10.4) | -66 % (baisse 70 %, 64 pos., ×19.7) |
| D1 seul (portefeuille à part), positions illimitées, levier ×3 | +0 % (baisse 55 %, 26 pos., ×3.0) | -40 % (baisse 55 %, 24 pos., ×3.0) | -30 % (baisse 44 %, 24 pos., ×3.0) | -69 % (baisse 75 %, 35 pos., ×3.0) |
| D2 seul (portefeuille à part), positions illimitées, levier ×3 | +82 % (baisse 43 %, 26 pos., ×3.0) | +39 % (baisse 40 %, 24 pos., ×3.0) | -53 % (baisse 60 %, 24 pos., ×3.0) | -59 % (baisse 69 %, 34 pos., ×3.0) |

## Verdict

**Rien ne passe : ni « bot + D1/D2 » avec positions illimitées, ni D1/D2 seuls. Le bot garde ses 5 places et ses filtres.**

- **Enlever la limite de 5 places fait exploser les baisses.** Quand BTC casse, des dizaines de cryptos cassent en même temps, dans le même sens : le portefeuille monte à 20-40 positions (exposition au plafond ×3). C'est un seul gros pari sur BTC. Quand BTC se retourne, tout perd ensemble : pire baisse de 45 % en 4h sur 2024-2025 (au lieu de 20 %), 47 % en 1h, 58 à 64 % sur les n° 31-100.
- **2026 est spectaculaire, le reste non.** En 4h, « bot + D1 illimité » fait +164 % en 2026 (contre +65 %) et +147 % en 2024-2025 (contre +90 %), mais −38 % sur les n° 31-100 (contre +33 %), avec des baisses de 45 % et 64 %. En 1h : +113 % en 2026, mais −17 % sur les n° 31-100 et 47 % de baisse en 2024-2025.
- **Sans levier plafonné, c'est pire** : exposition jusqu'à 9 à 20 fois le capital, baisses de 50 à 80 %.
- **Même le bot seul, sans limite de places, fait moins bien** sur les n° 31-100 (4h : −30 % au lieu de +33 %). La limite de 5 places protège contre le risque de tout avoir dans le même sens, comme le montrait la règle « au plus 2 dans le même sens » (docs/CORRELATION_REGIMES.md).
- Les trades ajoutés restent gagnants en moyenne en 4h et en 1h (+0,07 à +0,95 R), mais jamais significatifs (t hebdo de 0,4 à 1,7).
