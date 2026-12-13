# Suite du passage complet sur les indicateurs — validation (2024-2025)

Protocole figé avant le premier lancement : `SCAN_SUITE_PROTOCOLE.md`. Script : `study/scan_suite.js`. Seuils calculés sur 2020-2023 et figés (`SCAN_SUITE_SEUILS.json`) : **S15 = -0.469** (pente HMA, tiers haut ; médiane -0.693), **S4 = 0.367** (retracement, tiers bas ; médiane 0.566). t hebdo = t des sommes de R par semaine.

## En bref

- **« H2 · stop 3 ATR » (repêchage) passe la validation 2024-2025** aux critères écrits d'avance : +0,11 R sur 2 624 trades, 2024 +0,15 R et 2025 +0,07 R, portefeuille +68 % avec une pire baisse de 16 %.
- **Signaux de faiblesse déjà visibles** : t hebdo de 1,7 seulement, effet plus petit qu'en sélection (+0,16 → +0,11 R), et ventes faibles (+0,07 R).
- Ajoutée au bot, la règle donne sur 2024-2025 un portefeuille commun à +191 % (pire baisse 18 %), contre +86 % (pire baisse 25 %) pour le bot seul sur 8 places.

## Top 30, 2024-2025

| Règle | Trades | Gagnants | R moyen | t hebdo | t par trade | Témoin | Achats | Ventes | Sans les 6 déjà vus en 15 min | Semestres + | Sans top 5 % | Crypto n° 1 | Portefeuille | Pire baisse | MAR | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| H2 · stop 3 ATR | 2624 | 35 % | **+0.11** | 1.7 | 3.2 | -0.03 | +0.16 (1160) | +0.07 (1464) | +0.11 (2058) | 4/4 | -0.14 | SHIB 17 % | +68 % | 16 % | 1.91 |  |

**Par année (R moyen, trades)**

| Règle | 2024 | 2025 |
|---|---|---|
| H2 · stop 3 ATR | +0.15 (1336) | +0.07 (1288) |

**Référence : cassure de Bollinger 4h du bot** : 309 trades, +0.34 R (t hebdo 1.5), sans les 5 % meilleurs -0.14 R, portefeuille +90 %, pire baisse 20 %.

| Règle | Trades en commun avec le bot | Portefeuille commun bot + règle (8 places) |
|---|---|---|
| *Bot seul, 8 places* | — | +86 %, pire baisse 25 % |
| H2 · stop 3 ATR | 2 % | +191 %, pire baisse 18 % |
