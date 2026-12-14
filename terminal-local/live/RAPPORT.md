# Bot de trading fictif — rapport

**Dernier passage : 2026-12-14 01:33 UTC** · démarré le 2026-12-13 16:00 UTC · 17 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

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

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (50 b.), volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : meilleur des 54 réglages 15 min, mais aucun ne gagne en 2020-2023 ; vérifiée à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 % (docs/M15_BOT_EXPERIMENTAL.md). Suivie pour l'animation, avec un risque réduit.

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

1. BTC · 2. ETH · 3. SOL · 4. ZEC · 5. XRP · 6. HYPE · 7. BNB · 8. UNI · 9. DOGE · 10. TRX · 11. NEAR · 12. PEPE · 13. ETC · 14. ENA · 15. LTC · 16. WLD · 17. XPL · 18. CFX · 19. SUI · 20. AAVE · 21. ADA · 22. TAO · 23. LINK · 24. ARK · 25. KAIA · 26. AVAX · 27. PUMP · 28. XLM · 29. TRUMP · 30. TNSR


Écartées : EDEN (corrélation BTC 0.18), INIT (corrélation BTC 0.09), AT (corrélation BTC 0.10), STRK (corrélation BTC 0.05), RWUSD (historique court), EUL (corrélation BTC 0.25), PREDICT (historique court), SHELL (corrélation BTC 0.27), BARD (corrélation BTC 0.27), MON (historique court), PORTAL (corrélation BTC 0.13).
