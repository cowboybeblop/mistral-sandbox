# Suite du passage complet sur les indicateurs — sélection (2020-2023)

Protocole figé avant le premier lancement : `SCAN_SUITE_PROTOCOLE.md`. Script : `study/scan_suite.js`. Seuils calculés sur 2020-2023 et figés (`SCAN_SUITE_SEUILS.json`) : **S15 = -0.469** (pente HMA, tiers haut ; médiane -0.693), **S4 = 0.367** (retracement, tiers bas ; médiane 0.566). t hebdo = t des sommes de R par semaine.

## En bref

- **H1 (15 min, retournement avec Hull MA qui tourne) : abandonnée.** −0,44 R sur 125 000 trades, comme son témoin (−0,43 R) : les frais et les stops serrés l'écrasent, et la pente de la HMA n'ajoute rien.
- **H2 (4h, continuation près de l'extrémité de la jambe) : un vrai signal en 2020-2023.** Réglage par défaut : +0,20 R, t hebdo 3,1, témoin +0,06, 8 semestres positifs sur 8, achats et ventes positifs, et seulement 2 % de trades en commun avec la cassure de Bollinger. Les 4 réglages sont positifs (+0,11 à +0,20 R).
- Le réglage par défaut échoue pourtant à un seul critère, de justesse : sans ses 5 % meilleurs trades, il fait −0,20 R contre −0,14 R pour le bot. Le voisin « stop 3 ATR » passe tout (+0,16 R, t hebdo 3,4, pire baisse 15 %, MAR 2,19). Selon la lettre du protocole, aucune règle n'est retenue. La validation porte sur ce voisin, en **repêchage annoncé** (ajout daté du protocole).

## Top 30, 2020-2023

| Règle | Trades | Gagnants | R moyen | t hebdo | t par trade | Témoin | Achats | Ventes | Sans les 6 déjà vus en 15 min | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| H1 — Retournement avec Hull MA qui tourne | 125756 | 15 % | **-0.44** | -13.2 | -16.2 | -0.43 | -0.39 (59309) | -0.49 (66447) | -0.42 (105013) | 0/8 | -0.90 | LUNA  | -86 % | 86 % | -0.45 | non : R ou t hebdo insuffisant, pas 0,1 R au-dessus du témoin, portefeuille, 0/8 semestres, plus fragile que le bot, achats ou ventes négatifs |
| H1 · stop suiveur 10 bougies | 140468 | 19 % | **-0.44** | -14.0 | -17.1 | -0.43 | -0.39 (66407) | -0.49 (74061) | -0.41 (117207) | 0/8 | -0.83 | LUNA  | -91 % | 91 % | -0.50 | non : R ou t hebdo insuffisant, pas 0,1 R au-dessus du témoin, portefeuille, 0/8 semestres, plus fragile que le bot, achats ou ventes négatifs |
| H1 · stop 1 ATR | 121634 | 17 % | **-0.28** | -14.4 | -19.1 | -0.26 | -0.25 (57334) | -0.30 (64300) | -0.26 (101541) | 0/8 | -0.59 | LUNA  | -82 % | 82 % | -0.42 | non : R ou t hebdo insuffisant, pas 0,1 R au-dessus du témoin, portefeuille, 0/8 semestres, plus fragile que le bot, achats ou ventes négatifs |
| H1 · seuil = médiane | 160245 | 15 % | **-0.44** | -15.2 | -20.0 | -0.43 | -0.39 (75300) | -0.48 (84945) | -0.41 (133995) | 0/8 | -0.89 | LUNA  | -86 % | 86 % | -0.45 | non : R ou t hebdo insuffisant, pas 0,1 R au-dessus du témoin, portefeuille, 0/8 semestres, plus fragile que le bot, achats ou ventes négatifs |
| H2 — Continuation près de l’extrémité de la jambe | 5755 | 31 % | **+0.20** | 3.1 | 6.8 | +0.06 | +0.36 (2799) | +0.05 (2956) | +0.18 (4777) | 8/8 | -0.20 | ADA 7 % | +266 % | 28 % | 1.35 | non : plus fragile que le bot |
| H2 · stop 3 ATR | 5223 | 34 % | **+0.16** | 3.4 | 7.3 | +0.03 | +0.29 (2489) | +0.04 (2734) | +0.14 (4336) | 8/8 | -0.11 | ADA 7 % | +210 % | 15 % | 2.19 | **retenue** |
| H2 · stop suiveur 10 bougies | 6859 | 32 % | **+0.11** | 2.6 | 5.5 | +0.02 | +0.19 (3333) | +0.04 (3526) | +0.10 (5701) | 8/8 | -0.18 | BTC 9 % | +160 % | 29 % | 0.92 | non : pas 0,1 R au-dessus du témoin, plus fragile que le bot |
| H2 · seuil = médiane | 5179 | 30 % | **+0.13** | 2.6 | 4.4 | +0.04 | +0.25 (2826) | -0.02 (2353) | +0.12 (4311) | 8/8 | -0.23 | BTC 11 % | +109 % | 28 % | 0.73 | non : pas 0,1 R au-dessus du témoin, plus fragile que le bot, achats ou ventes négatifs |

**Par année (R moyen, trades)**

| Règle | 2020 | 2021 | 2022 | 2023 |
|---|---|---|---|---|
| H1 — Retournement avec Hull MA qui tourne | -0.46 (30872) | -0.28 (32722) | -0.35 (30829) | -0.69 (31333) |
| H1 · stop suiveur 10 bougies | -0.47 (34443) | -0.27 (36432) | -0.35 (34501) | -0.68 (35092) |
| H1 · stop 1 ATR | -0.30 (29866) | -0.17 (31634) | -0.22 (29738) | -0.43 (30396) |
| H1 · seuil = médiane | -0.45 (39110) | -0.27 (41870) | -0.35 (39213) | -0.68 (40052) |
| H2 — Continuation près de l’extrémité de la jambe | +0.34 (1438) | +0.18 (1440) | +0.18 (1359) | +0.12 (1518) |
| H2 · stop 3 ATR | +0.25 (1289) | +0.15 (1317) | +0.14 (1238) | +0.09 (1379) |
| H2 · stop suiveur 10 bougies | +0.16 (1740) | +0.10 (1744) | +0.14 (1570) | +0.05 (1805) |
| H2 · seuil = médiane | +0.10 (1318) | +0.13 (1259) | +0.12 (1243) | +0.14 (1359) |

**Référence : cassure de Bollinger 4h du bot** : 633 trades, +0.31 R (t hebdo 1.9), sans les 5 % meilleurs -0.14 R, portefeuille +168 %, pire baisse 18 %.

| Règle | Trades en commun avec le bot | Portefeuille commun bot + règle (8 places) |
|---|---|---|
| *Bot seul, 8 places* | — | +175 %, pire baisse 18 % |
| H1 — Retournement avec Hull MA qui tourne | 0 % | -85 %, pire baisse 85 % |
| H1 · stop suiveur 10 bougies | 0 % | -91 %, pire baisse 91 % |
| H1 · stop 1 ATR | 0 % | -79 %, pire baisse 79 % |
| H1 · seuil = médiane | 0 % | -85 %, pire baisse 85 % |
| H2 — Continuation près de l’extrémité de la jambe | 2 % | +994 %, pire baisse 32 % |
| H2 · stop 3 ATR | 2 % | +575 %, pire baisse 17 % |
| H2 · stop suiveur 10 bougies | 2 % | +388 %, pire baisse 38 % |
| H2 · seuil = médiane | 1 % | +126 %, pire baisse 42 % |
