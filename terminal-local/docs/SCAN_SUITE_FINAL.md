# Suite du passage complet sur les indicateurs — test final (2026 et n° 31-100)

Protocole figé avant le premier lancement : `SCAN_SUITE_PROTOCOLE.md`. Script : `study/scan_suite.js`. Seuils calculés sur 2020-2023 et figés (`SCAN_SUITE_SEUILS.json`) : **S15 = -0.469** (pente HMA, tiers haut ; médiane -0.693), **S4 = 0.367** (retracement, tiers bas ; médiane 0.566). t hebdo = t des sommes de R par semaine.

## En bref

- **À la lettre, le test final passe** : R moyen positif sur le top 30 2026 (**+0,06 R**, 1 224 trades) et sur les cryptos n° 31-100 2024-2026 (**+0,04 R**, 8 796 trades).
- **En pratique, la règle n'est pas utilisable.** L'avantage fond d'année en année (+0,25 R en 2020 → +0,09 en 2023 → +0,15 en 2024 → +0,07 en 2025 → +0,06 en 2026, et −0,02 en 2026 sur les n° 31-100). En 2026, elle ne fait pas mieux que son témoin au hasard (+0,05 R ; t hebdo 0,5). Son portefeuille 2026 finit à 0 % avec une pire baisse de 30 %, et **ajoutée au bot, elle aurait fait passer 2026 de +67 % (pire baisse 8 %) à 0 % (pire baisse 42 %)**.
- **Verdict : ne pas l'ajouter au bot**, même en variante, sauf pour l'observer : son avantage de 2020-2023 ressemble à l'effet de tendance générale de cette période, qui s'est usé depuis.

## Top 30, 2026

| Règle | Trades | Gagnants | R moyen | t hebdo | t par trade | Témoin | Achats | Ventes | Sans les 6 déjà vus en 15 min | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| H2 · stop 3 ATR | 1224 | 32 % | **+0.06** | 0.5 | 1.4 | +0.05 | +0.17 (509) | -0.02 (715) | +0.00 (980) | 1/2 | -0.21 | ETH 31 % | -0 % | 30 % | -0.00 |  |

**Par année (R moyen, trades)**

| Règle | 2026 |
|---|---|
| H2 · stop 3 ATR | +0.06 (1224) |

**Référence : cassure de Bollinger 4h du bot** : 138 trades, +0.58 R (t hebdo 2.0), sans les 5 % meilleurs +0.16 R, portefeuille +65 %, pire baisse 7 %.

| Règle | Trades en commun avec le bot | Portefeuille commun bot + règle (8 places) |
|---|---|---|
| *Bot seul, 8 places* | — | +67 %, pire baisse 8 % |
| H2 · stop 3 ATR | 2 % | +0 %, pire baisse 42 % |

## N° 31-100, 2024-2026

| Règle | Trades | Gagnants | R moyen | t hebdo | t par trade | Témoin | Achats | Ventes | Sans les 6 déjà vus en 15 min | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| H2 · stop 3 ATR | 8796 | 34 % | **+0.04** | 1.0 | 3.0 | -0.00 | -0.01 (3682) | +0.08 (5114) | +0.04 (8796) | 4/6 | -0.17 | PEPE 13 % | +9 % | 32 % | 0.09 |  |

**Par année (R moyen, trades)**

| Règle | 2024 | 2025 | 2026 |
|---|---|---|---|
| H2 · stop 3 ATR | +0.10 (3113) | +0.04 (3043) | -0.02 (2640) |

**Référence : cassure de Bollinger 4h du bot** : 988 trades, -0.04 R (t hebdo -0.5), sans les 5 % meilleurs -0.31 R, portefeuille +33 %, pire baisse 17 %.

| Règle | Trades en commun avec le bot | Portefeuille commun bot + règle (8 places) |
|---|---|---|
| *Bot seul, 8 places* | — | +10 %, pire baisse 27 % |
| H2 · stop 3 ATR | 2 % | -13 %, pire baisse 39 % |
