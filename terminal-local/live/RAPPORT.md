# Bot de trading fictif — rapport

**Dernier passage : 2026-12-15 09:33 UTC** · démarré le 2026-12-13 16:00 UTC · 104 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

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

## Stratégie 1h expérimentale

Bollinger 65 × 2.9 en 1h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement sans limite de volume, vraie cassure, première cassure (25 b.), BTC du même côté de sa moyenne, risque 0.25 % par trade. EXPÉRIMENTALE (anciennement « 1h d'origine ») : la cassure de Bollinger avec sa propre fenêtre 1h (65 bougies = 2,7 jours), au lieu de la fenêtre de 11 jours de la stratégie 1h (260 × 2,9). Sans la limite « volume > 4 × la moyenne » de l'anti-épuisement depuis le 14/12/2026. Depuis le 15/12/2026, règle BTC : une cassure n'est prise que si BTC est du même côté de sa moyenne des bandes 1h (65 × 2,9) à la même clôture (docs/CORRELATION_REGIMES.md, règle E2 : R par trade +0,01 / −0,04 / +0,13 au lieu de +0,00 / −0,06 / +0,10 sur 2024-2025 / 2026 / n° 31-100). Les trades ouverts avant cette règle restent tels quels. Suivie en direct avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 411 $** | **41 $** | 10 370 $ | +4.1 % | 0.0 % | 0 | — |

**Positions ouvertes (5)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| ZEC | VENTE | 2026-12-14 17:00 | 688.5700 | 699.5297 | 623.7600 | 15 b. | +5.78 R · 144 $ |
| DOGE | VENTE | 2026-12-14 17:00 | 0.04670 | 0.04733 | 0.04461 | 15 b. | +3.18 R · 79 $ |
| LINK | VENTE | 2026-12-14 17:00 | 7.0640 | 7.1748 | 6.8360 | 15 b. | +1.89 R · 47 $ |
| SUI | VENTE | 2026-12-14 17:00 | 0.5677 | 0.5764 | 0.5377 | 15 b. | +3.29 R · 82 $ |
| BNB | VENTE | 2026-12-14 20:00 | 439.7900 | 446.4151 | 423.5500 | 12 b. | +2.31 R · 58 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : l'ancien système 15 min (beaucoup de trades courts). Aucun des 1 470 réglages 15 min ne passe la vérification (docs/M15_GRILLE.md), ni la version « hybride » à sortie lente (docs/M15_HYBRIDE.md). Vérifié à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 %. Sans règle de première cassure depuis le 14/12/2026 : environ 30 % de trades en plus pour un résultat à peu près identique (docs/PREMIERE_CASSURE_RETEST.md). Suivie pour l'animation, avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 075 $** | **13 $** | 10 062 $ | +0.7 % | 0.5 % | 2 | 0 % |

**Positions ouvertes (2)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| ZEC | VENTE | 2026-12-14 14:15 | 696.5000 | 713.7001 | 623.2300 | 76 b. | +4.17 R · 104 $ |
| ADA | VENTE | 2026-12-14 16:30 | 0.1219 | 0.1242 | 0.1194 | 67 b. | +0.95 R · 24 $ |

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

## Sans garde-fou (BTC)

Quand BTC a clôturé au-delà de sa bande dans les 24 dernières heures, ou s'en approche à moins de 1 ATR (mêmes réglages de bandes que la stratégie), toute cassure d'une crypto du top dans le même sens est prise sans aucun filtre. S'y ajoutent tous les signaux des stratégies 4h, 1h, 1h expérimentale, 15m expérimental. En direct seulement : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de 20 min) ; un signal manqué n'est jamais rattrapé. Positions illimitées, levier ×3 au plus, risque de la stratégie d'origine, mêmes stops et sorties. Aucune protection automatique : bouton « Sortir tous les trades sans garde-fou ». Demandé le 15/12/2026, en direct depuis le 15/12/2026 à 10h28 (heure de Paris). NON VALIDÉ : dans les tests (docs/SANS_GARDE_FOU.md), sans limite de places la pire baisse monte à 45-64 % ; c'est l'utilisateur qui joue le rôle de garde-fou.

| Total | Résultat | Pire baisse | Trades terminés | Ouvertes |
|---|---|---|---|---|
| **10 000 $** | +0.0 % | 0.0 % | 0 | 0 |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. SOL · 4. ZEC · 5. XRP · 6. BNB · 7. HYPE · 8. NEAR · 9. DOGE · 10. TRX · 11. MIRA · 12. UNI · 13. PEPE · 14. TRUMP · 15. TAO · 16. LTC · 17. ENA · 18. LINK · 19. SUI · 20. ADA · 21. WLD · 22. AAVE · 23. ASTER · 24. PUMP · 25. CFG · 26. AVAX · 27. INJ · 28. XPL · 29. QNT · 30. ERA


Écartées : EDEN (corrélation BTC 0.18), STRK (corrélation BTC 0.02), INIT (corrélation BTC 0.09), RWUSD (historique court), MON (historique court), MEME (corrélation BTC 0.17), ALGO (corrélation BTC 0.02), PREDICT (historique court), ACT (corrélation BTC 0.08), SAPIEN (corrélation BTC 0.29).
