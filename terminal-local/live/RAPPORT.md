# Bot de trading fictif — rapport

**Dernier passage : 2026-12-15 06:08 UTC** · démarré le 2026-12-13 16:00 UTC · 90 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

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

## Stratégie 1h d'origine

Bollinger 65 × 2.9 en 1h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement sans limite de volume, vraie cassure, première cassure (25 b.), risque 0.25 % par trade. EXPÉRIMENTALE : la cassure de Bollinger avec sa propre fenêtre 1h (65 bougies = 2,7 jours), au lieu de la fenêtre de 11 jours de la stratégie 1h (260 × 2,9), qui reprend en partie les cassures de la 4h. Testée dans docs/TEST_1H.md : +0,03 R par trade avant juillet 2024, +0,00 R jusqu'à fin 2025, −0,04 R en 2026, portefeuille −49 % depuis juillet 2024 à 0,75 % de risque. Suivie en direct avec un risque réduit. Depuis le 14/12/2026, sans la limite « volume > 4 × la moyenne » de l'anti-épuisement (demande de l'utilisateur). Effet vérifié sur ce réglage, à 0,75 % de risque : R par trade +0,08 → +0,09 (2020-2023), +0,00 → +0,00 (2024-2025), −0,07 → −0,06 (2026), +0,11 → +0,10 (n° 31-100), environ 5 à 10 % de trades en plus ; portefeuille meilleur en 2020-2023 (+101 % au lieu de +61 %) et en 2026 (+2 % au lieu de −4 %), moins bon en 2024-2025 (−21 % au lieu de −18 %) et sur les n° 31-100 (−33 % au lieu de −23 %) : à peu près neutre.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 374 $** | **37 $** | 10 336 $ | +3.7 % | 0.0 % | 0 | — |

**Positions ouvertes (5)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| ZEC | VENTE | 2026-12-14 17:00 | 688.5700 | 699.5297 | 630.1500 | 12 b. | +5.19 R · 130 $ |
| DOGE | VENTE | 2026-12-14 17:00 | 0.04670 | 0.04733 | 0.04488 | 12 b. | +2.75 R · 69 $ |
| LINK | VENTE | 2026-12-14 17:00 | 7.0640 | 7.1748 | 6.8210 | 12 b. | +2.03 R · 51 $ |
| SUI | VENTE | 2026-12-14 17:00 | 0.5677 | 0.5764 | 0.5406 | 12 b. | +2.95 R · 74 $ |
| BNB | VENTE | 2026-12-14 20:00 | 439.7900 | 446.4151 | 425.3600 | 9 b. | +2.03 R · 51 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : l'ancien système 15 min (beaucoup de trades courts). Aucun des 1 470 réglages 15 min ne passe la vérification (docs/M15_GRILLE.md), ni la version « hybride » à sortie lente (docs/M15_HYBRIDE.md). Vérifié à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 %. Sans règle de première cassure depuis le 14/12/2026 : environ 30 % de trades en plus pour un résultat à peu près identique (docs/PREMIERE_CASSURE_RETEST.md). Suivie pour l'animation, avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 085 $** | **14 $** | 10 072 $ | +0.9 % | 0.5 % | 2 | 0 % |

**Positions ouvertes (2)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| ZEC | VENTE | 2026-12-14 14:15 | 696.5000 | 713.7001 | 630.1500 | 62 b. | +3.77 R · 94 $ |
| ADA | VENTE | 2026-12-14 16:30 | 0.1219 | 0.1242 | 0.1175 | 53 b. | +1.77 R · 44 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| HYPE | achat | 2026-12-14 13:45 | 2026-12-14 20:30 | retour à la moyenne des bandes | -0.95 | −24 $ |
| LINK | achat | 2026-12-14 06:00 | 2026-12-14 08:30 | stop | -1.17 | −29 $ |

## Variantes en test (même signaux, autre taille de position)

| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |
|---|---|---|---|---|---|---|
| 4h foule | **10 000 $** | +0.0 % | 0.0 % | 0 | 0 | Stratégie 4h |
| 1h foule | **10 000 $** | +0.0 % | 0.0 % | 0 | 0 | Stratégie 1h |
| 4h + 1h fraîcheur | **10 000 $** | +0.0 % | 0.0 % | 0 | 0 | Stratégie 4h |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. SOL · 4. ZEC · 5. XRP · 6. HYPE · 7. BNB · 8. NEAR · 9. DOGE · 10. TRX · 11. MIRA · 12. TRUMP · 13. UNI · 14. PEPE · 15. TAO · 16. ENA · 17. LTC · 18. LINK · 19. SUI · 20. ADA · 21. ASTER · 22. AAVE · 23. WLD · 24. PUMP · 25. XPL · 26. AVAX · 27. CFG · 28. QNT · 29. INJ · 30. ONDO


Écartées : EDEN (corrélation BTC 0.18), INIT (corrélation BTC 0.08), STRK (corrélation BTC 0.03), SAPIEN (corrélation BTC 0.29), MON (historique court), PREDICT (historique court), MEME (corrélation BTC 0.17), RWUSD (historique court), ALGO (corrélation BTC 0.02), AT (corrélation BTC 0.11), ACT (corrélation BTC 0.09).
