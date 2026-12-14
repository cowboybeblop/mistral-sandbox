# Bot de trading fictif — rapport

**Dernier passage : 2026-12-14 04:18 UTC** · démarré le 2026-12-13 16:00 UTC · 28 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

## Stratégie 4h

Bollinger 65 × 2.9 en 4h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (25 b.).

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 000 $** | **0 $** | 10 000 $ | +0.0 % | 0.0 % | 0 | — |

**Positions ouvertes (0)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|

## Stratégie 1h

Bollinger 260 × 2.9 en 1h, sortie à la moyenne (160 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (100 b.), volume ≥ 2 ×.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 000 $** | **0 $** | 10 000 $ | +0.0 % | 0.0 % | 0 | — |

**Positions ouvertes (0)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|

## Stratégie 15m expérimental v2

Bollinger 1040 × 2 en 15m, stop sur la bande opposée et sortie à la clôture au-delà de la bande opposée (1300 bougies max), filtres cassure franche, anti-épuisement, vraie cassure, première cassure (400 b.), risque 0.25 % par trade. EXPÉRIMENTALE : meilleur des 1 470 réglages 15 min sur 2020-2023 (+0,24 R par trade), mais elle a échoué à la vérification : +0,14 R sur 2024-2025, +0,05 R en 2026, +0,03 R sur les n° 31-100, portefeuille négatif en 2026 et sur les n° 31-100 (docs/M15_GRILLE.md). C'est presque la stratégie 4h lue en bougies 15 min. Risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 000 $** | **0 $** | 10 000 $ | +0.0 % | 0.0 % | 0 | — |

**Positions ouvertes (0)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|

## Variantes en test (même signaux, autre taille de position)

| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |
|---|---|---|---|---|---|---|
| 4h foule | **10 000 $** | +0.0 % | 0.0 % | 0 | 0 | Stratégie 4h |
| 1h foule | **10 000 $** | +0.0 % | 0.0 % | 0 | 0 | Stratégie 1h |
| 4h + 1h fraîcheur | **10 000 $** | +0.0 % | 0.0 % | 0 | 0 | Stratégie 4h |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. SOL · 4. ZEC · 5. XRP · 6. HYPE · 7. BNB · 8. DOGE · 9. TRX · 10. UNI · 11. NEAR · 12. PEPE · 13. ENA · 14. ETC · 15. LTC · 16. WLD · 17. XPL · 18. CFX · 19. SUI · 20. ADA · 21. TRUMP · 22. AAVE · 23. TAO · 24. LINK · 25. AVAX · 26. PUMP · 27. ARK · 28. KAIA · 29. XLM · 30. FIL


Écartées : EDEN (corrélation BTC 0.18), INIT (corrélation BTC 0.09), AT (corrélation BTC 0.10), STRK (corrélation BTC 0.04), EUL (corrélation BTC 0.25), PREDICT (historique court), RWUSD (historique court), SHELL (corrélation BTC 0.25), BARD (corrélation BTC 0.27), PORTAL (corrélation BTC 0.13), MON (historique court), HEI (corrélation BTC 0.26).
