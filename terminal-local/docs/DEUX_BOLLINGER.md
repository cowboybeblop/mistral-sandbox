# Deux Bollinger : celles de Binance (20 × 2) et les nôtres

Protocole écrit le 15/12/2026, **avant** le lancement de `study/deux_bollinger.js`.

## Idée (de l'utilisateur)

Utiliser ensemble les bandes de Binance (20 × 2, le réglage par défaut des graphiques) et les nôtres (65 × 2,9 en 4h et en 1h expérimentale, 260 × 2,9 en 1h). Par exemple : quand la bande Binance est cassée, le prix va-t-il jusqu'à la nôtre ? Ou s'en servir pour améliorer l'entrée et la sortie de notre stratégie.

Ce que le bot fait déjà avec la 20 × 2 : la « cassure franche » exige que la clôture de cassure soit au moins 0,3 ATR au-delà de la bande 20 × 2.

## Tests fixés d'avance

Stratégies du bot : 4h, 1h, 1h expérimentale (sans la règle BTC, pour comparer avec les études précédentes). Frais OKX compris. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. Périodes : 2020-2023, 2024-2025, 2026 (top 30), n° 31-100 de 2024 à 2026.

- **N. Nouvelle stratégie « de la bande Binance à la nôtre »** : entrée à la 1re clôture au-delà de la bande 20 × 2, dans le sens de l'EMA 200, alors que le prix est encore à au moins 0,5 ATR de notre bande. Objectif : toucher notre bande (ordre limite au niveau de notre bande à la clôture précédente). 20 bougies au plus. Une position à la fois par crypto.
  - N1 : stop à la moyenne 20 au moment de l'entrée ;
  - N2 : stop à 1,5 ATR.
  On mesure aussi la part des trades qui atteignent notre bande.
- **U. Notre cassure, filtrée selon la 20 × 2** :
  - U1 : départ net, aucune clôture au-delà de la 20 × 2 dans les 10 bougies avant ;
  - U2 : le prix « marchait » déjà le long de la 20 × 2, au moins 3 clôtures au-delà sur les 10 bougies avant ;
  - U3 : la bande 20 × 2 s'écarte, largeur en hausse sur 5 bougies.
- **S. Sorties sur la 20 × 2** :
  - S1 : sortie à la clôture de l'autre côté de la moyenne 20 au lieu de notre moyenne ;
  - S2 : moyenne 20 seulement une fois le trade à +1 R, sinon notre moyenne ;
  - S3 : sortie à la 1re clôture qui rentre dans la bande 20 × 2.
  Le stop et la durée maximale du bot restent.

## Critères, fixés d'avance

- **N (nouvelle stratégie)** : R moyen positif sur les 4 périodes, t hebdo d'au moins 2 sur 2020-2023, et portefeuille positif sur 2024-2025, 2026 et n° 31-100. Sinon, rejetée.
- **U et S (améliorations du bot)** : retenue pour une stratégie seulement si elle fait **mieux en R par trade sur 2024-2025, 2026 et n° 31-100**, sans perdre plus de 0,05 R sur 2020-2023, et si son portefeuille n'est pas moins bon sur 2026 ni sur les n° 31-100.
- Contrôle : les sorties recalculées doivent être identiques à celles du moteur pour la ligne « bot ».
- Environ 24 essais : un succès isolé et de justesse peut être dû au hasard.

## Résultats

Lancé le 15/12/2026 (1 min 05).

### 4h (65 × 2,9)

Contrôle : sorties recalculées identiques au moteur pour 633/633, 309/309, 138/138, 988/988 trades. Chaque case : R moyen (t hebdo) · trades · portefeuille (pire baisse).

| N. De la bande Binance à la nôtre (nouvelle stratégie, seule) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| N1. Stop à la moyenne 20 | +0.00 R (t 0.1) · 6170 · +16 % (31 %) | -0.03 R (t -0.7) · 3212 · -1 % (26 %) | -0.10 R (t -1.3) · 1498 · -47 % (52 %) | -0.03 R (t -0.6) · 10903 · -29 % (32 %) |
| N2. Stop à 1,5 ATR | -0.00 R (t -0.0) · 6170 · -2 % (36 %) | -0.03 R (t -0.6) · 3212 · +17 % (21 %) | -0.11 R (t -1.4) · 1498 · -36 % (47 %) | -0.03 R (t -0.8) · 10903 · -20 % (36 %) |
| part des trades qui touchent notre bande | N1 35 % · N2 34 % | N1 31 % · N2 30 % | N1 31 % · N2 30 % | N1 31 % · N2 30 % |

| U. Notre cassure, filtrée selon la 20 × 2 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.31 R (t 1.8) · 633 · +168 % (18 %) | +0.34 R (t 1.5) · 309 · +90 % (20 %) | +0.58 R (t 1.8) · 138 · +65 % (7 %) | -0.04 R (t -0.5) · 988 · +33 % (17 %) |
| U1. Départ net (aucune clôture au-delà de la 20 × 2 dans les 10 bougies) | +0.30 R (t 1.3) · 81 · +19 % (10 %) | +1.29 R (t 0.9) · 23 · +21 % (7 %) | +0.91 R (t 1.3) · 19 · +13 % (3 %) | -0.12 R (t -0.7) · 120 · -12 % (17 %) |
| U2. Le prix marchait déjà le long de la 20 × 2 (≥ 3 clôtures au-delà sur 10) | +0.28 R (t 1.2) · 272 · +27 % (20 %) | +0.23 R (t 1.0) · 165 · +38 % (15 %) | +1.03 R (t 2.0) · 52 · +44 % (5 %) | -0.08 R (t -0.7) · 418 · -6 % (22 %) |
| U3. La bande 20 × 2 s'écarte (largeur en hausse sur 5 bougies) | +0.29 R (t 1.7) · 586 · +130 % (18 %) | +0.33 R (t 1.4) · 298 · +78 % (21 %) | +0.51 R (t 1.7) · 131 · +56 % (7 %) | -0.07 R (t -0.8) · 944 · +14 % (17 %) |

| S. Sorties sur la 20 × 2 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (moyenne de notre bande) | +0.31 R (t 1.8) · 633 · +168 % (18 %) | +0.34 R (t 1.5) · 309 · +90 % (20 %) | +0.58 R (t 1.8) · 138 · +65 % (7 %) | -0.04 R (t -0.5) · 988 · +33 % (17 %) |
| S1. Moyenne 20 au lieu de la nôtre | +0.18 R (t 1.3) · 633 · +69 % (15 %) | +0.25 R (t 1.3) · 309 · +72 % (10 %) | +0.22 R (t 1.0) · 138 · +28 % (10 %) | -0.10 R (t -1.2) · 988 · +21 % (16 %) |
| S2. Moyenne 20 une fois à +1 R, sinon la nôtre | +0.22 R (t 1.5) · 633 · +106 % (14 %) | +0.28 R (t 1.4) · 309 · +74 % (11 %) | +0.39 R (t 1.5) · 138 · +42 % (7 %) | -0.07 R (t -0.9) · 988 · +18 % (16 %) |
| S3. Retour dans la bande 20 × 2 après être sorti de la nôtre | -0.00 R (t -0.0) · 633 · -5 % (20 %) | +0.06 R (t 0.7) · 309 · +14 % (9 %) | +0.08 R (t 0.5) · 138 · +9 % (10 %) | -0.00 R (t -0.1) · 988 · +8 % (20 %) |

### 1h (260 × 2,9)

Contrôle : sorties recalculées identiques au moteur pour 348/348, 181/181, 93/93, 653/653 trades. Chaque case : R moyen (t hebdo) · trades · portefeuille (pire baisse).

| N. De la bande Binance à la nôtre (nouvelle stratégie, seule) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| N1. Stop à la moyenne 20 | -0.05 R (t -2.3) · 27923 · -64 % (66 %) | -0.07 R (t -2.2) · 14223 · -68 % (72 %) | -0.09 R (t -2.1) · 6525 · -53 % (61 %) | -0.08 R (t -3.4) · 47539 · -74 % (78 %) |
| N2. Stop à 1,5 ATR | -0.06 R (t -2.5) · 27923 · -60 % (62 %) | -0.06 R (t -1.9) · 14223 · -57 % (64 %) | -0.10 R (t -2.1) · 6525 · -61 % (67 %) | -0.09 R (t -3.4) · 47539 · -62 % (68 %) |
| part des trades qui touchent notre bande | N1 14 % · N2 13 % | N1 12 % · N2 11 % | N1 13 % · N2 13 % | N1 12 % · N2 11 % |

| U. Notre cassure, filtrée selon la 20 × 2 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.55 R (t 2.3) · 348 · +231 % (16 %) | +0.24 R (t 0.8) · 181 · +27 % (17 %) | +0.73 R (t 2.2) · 93 · +62 % (6 %) | +0.07 R (t 0.6) · 653 · +24 % (26 %) |
| U1. Départ net (aucune clôture au-delà de la 20 × 2 dans les 10 bougies) | +0.26 R (t 0.7) · 45 · +8 % (5 %) | +0.21 R (t 0.5) · 23 · +3 % (6 %) | +0.92 R (t 0.9) · 8 · +6 % (3 %) | -0.20 R (t -1.2) · 97 · -14 % (17 %) |
| U2. Le prix marchait déjà le long de la 20 × 2 (≥ 3 clôtures au-delà sur 10) | +0.48 R (t 2.1) · 159 · +70 % (12 %) | +0.59 R (t 1.3) · 76 · +34 % (9 %) | +0.67 R (t 1.6) · 58 · +31 % (5 %) | -0.03 R (t -0.2) · 285 · -4 % (21 %) |
| U3. La bande 20 × 2 s'écarte (largeur en hausse sur 5 bougies) | +0.44 R (t 2.3) · 315 · +146 % (14 %) | +0.30 R (t 1.0) · 166 · +35 % (12 %) | +0.69 R (t 2.1) · 89 · +55 % (6 %) | +0.09 R (t 0.6) · 586 · +40 % (20 %) |

| S. Sorties sur la 20 × 2 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (moyenne de notre bande) | +0.55 R (t 2.3) · 348 · +231 % (16 %) | +0.24 R (t 0.8) · 181 · +27 % (17 %) | +0.73 R (t 2.2) · 93 · +62 % (6 %) | +0.07 R (t 0.6) · 653 · +24 % (26 %) |
| S1. Moyenne 20 au lieu de la nôtre | +0.04 R (t 0.6) · 348 · +11 % (12 %) | +0.15 R (t 1.5) · 181 · +21 % (6 %) | +0.04 R (t 0.2) · 93 · +2 % (10 %) | +0.07 R (t 0.8) · 653 · +16 % (17 %) |
| S2. Moyenne 20 une fois à +1 R, sinon la nôtre | +0.17 R (t 1.9) · 348 · +45 % (10 %) | +0.14 R (t 1.0) · 181 · +17 % (7 %) | +0.44 R (t 1.6) · 93 · +33 % (6 %) | +0.12 R (t 1.1) · 653 · +42 % (16 %) |
| S3. Retour dans la bande 20 × 2 après être sorti de la nôtre | -0.06 R (t -1.8) · 348 · -15 % (15 %) | +0.07 R (t 0.9) · 181 · +9 % (5 %) | -0.13 R (t -2.8) · 93 · -9 % (10 %) | -0.01 R (t -0.1) · 653 · -5 % (16 %) |

### 1h expérimentale (65 × 2,9, sans la règle BTC)

Contrôle : sorties recalculées identiques au moteur pour 2413/2413, 1469/1469, 614/614, 4835/4835 trades. Chaque case : R moyen (t hebdo) · trades · portefeuille (pire baisse).

| N. De la bande Binance à la nôtre (nouvelle stratégie, seule) | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| N1. Stop à la moyenne 20 | -0.11 R (t -6.7) · 26146 · -81 % (81 %) | -0.10 R (t -4.1) · 13191 · -70 % (72 %) | -0.09 R (t -2.1) · 5952 · -71 % (72 %) | -0.11 R (t -6.0) · 44131 · -81 % (83 %) |
| N2. Stop à 1,5 ATR | -0.13 R (t -7.3) · 26146 · -79 % (79 %) | -0.10 R (t -3.9) · 13191 · -68 % (70 %) | -0.10 R (t -2.1) · 5952 · -72 % (74 %) | -0.12 R (t -6.0) · 44131 · -80 % (81 %) |
| part des trades qui touchent notre bande | N1 33 % · N2 32 % | N1 31 % · N2 30 % | N1 32 % · N2 31 % | N1 31 % · N2 30 % |

| U. Notre cassure, filtrée selon la 20 × 2 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot | +0.09 R (t 1.2) · 2413 · +101 % (35 %) | +0.00 R (t 0.0) · 1469 · -26 % (42 %) | -0.06 R (t -0.4) · 614 · +1 % (36 %) | +0.10 R (t 1.1) · 4835 · -18 % (49 %) |
| U1. Départ net (aucune clôture au-delà de la 20 × 2 dans les 10 bougies) | +0.02 R (t 0.2) · 388 · +11 % (22 %) | -0.08 R (t -0.5) · 236 · -14 % (21 %) | +0.06 R (t 0.2) · 108 · +2 % (10 %) | -0.04 R (t -0.3) · 772 · -9 % (44 %) |
| U2. Le prix marchait déjà le long de la 20 × 2 (≥ 3 clôtures au-delà sur 10) | +0.07 R (t 0.7) · 847 · +20 % (29 %) | -0.02 R (t -0.2) · 458 · -13 % (37 %) | -0.22 R (t -1.4) · 234 · -26 % (37 %) | +0.08 R (t 0.7) · 1587 · +115 % (36 %) |
| U3. La bande 20 × 2 s'écarte (largeur en hausse sur 5 bougies) | +0.10 R (t 1.2) · 2273 · +101 % (36 %) | +0.03 R (t 0.3) · 1397 · -12 % (35 %) | -0.05 R (t -0.3) · 585 · +5 % (34 %) | +0.11 R (t 1.2) · 4604 · -18 % (50 %) |

| S. Sorties sur la 20 × 2 | 2020-2023 | 2024-2025 | 2026 | n° 31-100 |
|---|---|---|---|---|
| bot (moyenne de notre bande) | +0.09 R (t 1.2) · 2413 · +101 % (35 %) | +0.00 R (t 0.0) · 1469 · -26 % (42 %) | -0.06 R (t -0.4) · 614 · +1 % (36 %) | +0.10 R (t 1.1) · 4835 · -18 % (49 %) |
| S1. Moyenne 20 au lieu de la nôtre | +0.08 R (t 1.1) · 2413 · +69 % (42 %) | -0.01 R (t -0.2) · 1469 · -24 % (36 %) | -0.06 R (t -0.5) · 614 · -8 % (34 %) | +0.08 R (t 1.0) · 4835 · -27 % (46 %) |
| S2. Moyenne 20 une fois à +1 R, sinon la nôtre | +0.07 R (t 1.0) · 2413 · +54 % (37 %) | -0.03 R (t -0.4) · 1469 · -33 % (43 %) | -0.05 R (t -0.3) · 614 · +0 % (34 %) | +0.10 R (t 1.2) · 4835 · -5 % (46 %) |
| S3. Retour dans la bande 20 × 2 après être sorti de la nôtre | -0.11 R (t -3.7) · 2413 · -71 % (74 %) | -0.07 R (t -1.8) · 1469 · -49 % (51 %) | -0.13 R (t -2.7) · 614 · -33 % (35 %) | -0.08 R (t -3.0) · 4835 · -75 % (75 %) |

## Verdict

**Rien à changer dans le bot. La nouvelle stratégie est rejetée.**

- **N. « Quand la bande Binance casse, le prix va jusqu'à la nôtre » : non.** Seulement 30 à 35 % des cas atteignent notre bande en 4h et en 1h expérimentale, et 11 à 14 % en 1h (260 × 2,9, bande beaucoup plus loin). Le trade est nul en 4h (−0,03 à +0,00 R) et nettement perdant en 1h (−0,05 à −0,13 R, sur des dizaines de milliers de trades). Casser la 20 × 2 est trop fréquent pour annoncer un grand mouvement.
- **U. Filtrer notre cassure selon la 20 × 2** : rien de régulier en 4h et en 1h. En 1h expérimentale, U3 (bande 20 × 2 qui s'écarte) passe le critère **à la lettre**, mais avec des écarts minuscules (+0,01 à +0,03 R par trade) : c'est du bruit, et ça ressemble à la règle « vraie cassure » que le bot a déjà. Non appliqué.
- **S. Sortir sur la 20 × 2** : toujours moins bien. La moyenne 20 suit le prix de trop près et coupe les gros gagnants, comme les stops suiveurs (docs/SORTIES_EVOLUTIVES.md, docs/SORTIES_PROTECTION.md). Rentrer dans la bande 20 × 2 (S3) est la pire sortie.
- Le bot utilise déjà la 20 × 2 là où elle sert : la cassure doit être franche, à au moins 0,3 ATR au-delà de la bande 20 × 2.
