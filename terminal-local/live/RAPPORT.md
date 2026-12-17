# Bot de trading fictif — rapport

**Dernier passage : 2026-12-17 19:03 UTC** · démarré le 2026-12-13 16:00 UTC · 334 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

## Stratégie 4h

Bollinger 65 × 2.9 en 4h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (25 b.).

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 980 $** | **0 $** | 9 980 $ | -0.2 % | 0.2 % | 0 | — |

**Positions ouvertes (2)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| HYPE | ACHAT | 2026-12-17 00:00 | 66.5100 | 62.4376 | 65.7100 | 3 b. | -0.23 R · −17 $ |
| ENA | ACHAT | 2026-12-17 12:00 | 0.1175 | 0.1101 | 0.1175 | 0 b. | -0.04 R · −3 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|

## Stratégie 1h

Bollinger 260 × 2.9 en 1h, sortie à la moyenne (160 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (100 b.), volume ≥ 2 ×, quand BTC est haussier : pas de vente et achats à risque × 1,5. Depuis le 15/12/2026 : quand BTC est en tendance haussière (au-dessus de son EMA 200 en 4h et +5 % sur 30 jours), pas de vente, et achats à risque × 1,5 (docs/REGLES_HAUSSIER.md, règle H6 : +87 % au lieu de +55 % sur 2023-2025, +89 % au lieu de +59 % sur 2020-2021, +85 % au lieu de +62 % en 2026). Ne s'applique qu'aux signaux suivants..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 980 $** | **0 $** | 9 980 $ | -0.2 % | 0.2 % | 0 | — |

**Positions ouvertes (1)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| HYPE | ACHAT | 2026-12-17 01:00 | 66.2900 | 62.4610 | 65.4100 | 17 b. | -0.27 R · −20 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|

## Stratégie 1h expérimentale

Bollinger 65 × 2.9 en 1h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement sans limite de volume, vraie cassure, première cassure (25 b.), BTC du même côté de sa moyenne, risque 0.25 % par trade. EXPÉRIMENTALE (anciennement « 1h d'origine ») : la cassure de Bollinger avec sa propre fenêtre 1h (65 bougies = 2,7 jours), au lieu de la fenêtre de 11 jours de la stratégie 1h (260 × 2,9). Sans la limite « volume > 4 × la moyenne » de l'anti-épuisement depuis le 14/12/2026. Depuis le 15/12/2026, règle BTC : une cassure n'est prise que si BTC est du même côté de sa moyenne des bandes 1h (65 × 2,9) à la même clôture (docs/CORRELATION_REGIMES.md, règle E2 : R par trade +0,01 / −0,04 / +0,13 au lieu de +0,00 / −0,06 / +0,10 sur 2024-2025 / 2026 / n° 31-100). Les trades ouverts avant cette règle restent tels quels. Suivie en direct avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 515 $** | **56 $** | 10 459 $ | +5.1 % | 0.3 % | 5 | 80 % |

**Positions ouvertes (4)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| HYPE | ACHAT | 2026-12-17 01:00 | 66.2900 | 64.1477 | 65.4100 | 17 b. | -0.48 R · −12 $ |
| PUMP | ACHAT | 2026-12-17 03:00 | 0.002558 | 0.002469 | 0.002575 | 15 b. | +0.12 R · 3 $ |
| ENA | ACHAT | 2026-12-17 05:00 | 0.1086 | 0.1055 | 0.1173 | 13 b. | +2.71 R · 70 $ |
| LINK | ACHAT | 2026-12-17 05:00 | 7.3940 | 7.2189 | 7.5880 | 13 b. | +1.00 R · 26 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| BNB | vente | 2026-12-14 20:00 | 2026-12-16 12:00 | durée (40 bougies) | +1.65 | 41 $ |
| SUI | vente | 2026-12-14 17:00 | 2026-12-16 09:00 | durée (40 bougies) | +4.58 | 115 $ |
| DOGE | vente | 2026-12-14 17:00 | 2026-12-16 09:00 | durée (40 bougies) | +4.92 | 123 $ |
| ZEC | vente | 2026-12-14 17:00 | 2026-12-16 09:00 | durée (40 bougies) (trade manuel) | +7.13 | 178 $ |
| LINK | vente | 2026-12-14 17:00 | 2026-12-15 19:00 | stop | -1.17 | −29 $ |

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : l'ancien système 15 min (beaucoup de trades courts). Aucun des 1 470 réglages 15 min ne passe la vérification (docs/M15_GRILLE.md), ni la version « hybride » à sortie lente (docs/M15_HYBRIDE.md). Vérifié à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 %. Sans règle de première cassure depuis le 14/12/2026 : environ 30 % de trades en plus pour un résultat à peu près identique (docs/PREMIERE_CASSURE_RETEST.md). Suivie pour l'animation, avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 062 $** | **21 $** | 10 041 $ | +0.6 % | 0.8 % | 8 | 25 % |

**Positions ouvertes (3)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| HYPE | ACHAT | 2026-12-17 01:45 | 66.2900 | 64.4787 | 65.4100 | 68 b. | -0.57 R · −14 $ |
| ADA | ACHAT | 2026-12-17 06:00 | 0.1247 | 0.1225 | 0.1300 | 51 b. | +2.23 R · 55 $ |
| WLD | ACHAT | 2026-12-17 13:00 | 0.2114 | 0.2030 | 0.2264 | 23 b. | +1.72 R · 43 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| PEPE | achat | 2026-12-16 12:45 | 2026-12-17 09:00 | durée (81 bougies) | +0.66 | 17 $ |
| BCH | vente | 2026-12-16 18:00 | 2026-12-17 01:30 | stop | -1.10 | −28 $ |
| AAVE | vente | 2026-12-16 18:15 | 2026-12-16 18:45 | stop | -1.14 | −28 $ |
| TRUMP | achat | 2026-12-16 05:00 | 2026-12-16 17:45 | stop | -1.05 | −26 $ |
| ADA | vente | 2026-12-14 16:30 | 2026-12-15 12:15 | retour à la moyenne des bandes | -0.01 | −0 $ |
| ZEC | vente | 2026-12-14 14:15 | 2026-12-15 10:30 | durée (81 bougies) | +3.88 | 97 $ |
| HYPE | achat | 2026-12-14 13:45 | 2026-12-14 20:30 | retour à la moyenne des bandes | -0.95 | −24 $ |
| LINK | achat | 2026-12-14 06:00 | 2026-12-14 08:30 | stop | -1.17 | −29 $ |

## Variantes en test (même signaux, autre taille de position)

| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |
|---|---|---|---|---|---|---|
| 4h foule | **9 973 $** | -0.3 % | 0.3 % | 0 | 2 | Stratégie 4h |
| 1h foule | **9 973 $** | -0.3 % | 0.3 % | 0 | 1 | Stratégie 1h |
| 4h + 1h fraîcheur | **9 965 $** | -0.3 % | 0.3 % | 0 | 3 | Stratégie 4h |

## Sans garde-fou (BTC)

Quand BTC a clôturé au-delà de sa bande dans les 24 dernières heures, ou s'en approche à moins de 1 ATR (mêmes réglages de bandes que la stratégie), toute cassure d'une crypto du top dans le même sens est prise sans aucun filtre. S'y ajoutent tous les signaux des stratégies 4h, 1h, 1h expérimentale, 15m expérimental. En direct seulement : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de 20 min) ; un signal manqué n'est jamais rattrapé. Positions illimitées, levier ×3 au plus, risque de la stratégie d'origine, mêmes stops et sorties. Aucune protection automatique : bouton « Sortir tous les trades sans garde-fou ». Demandé le 15/12/2026, en direct depuis le 15/12/2026 à 10h28 (heure de Paris). NON VALIDÉ : dans les tests (docs/SANS_GARDE_FOU.md), sans limite de places la pire baisse monte à 45-64 % ; c'est l'utilisateur qui joue le rôle de garde-fou.

| Total | Résultat | Pire baisse | Trades terminés | Ouvertes |
|---|---|---|---|---|
| **9 738 $** | -2.6 % | 4.5 % | 10 | 10 |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. SOL · 4. ZEC · 5. XRP · 6. BNB · 7. HYPE · 8. PEPE · 9. ENA · 10. NEAR · 11. WLD · 12. TRX · 13. DOGE · 14. NOT · 15. ADA · 16. LTC · 17. SUI · 18. LINK · 19. UNI · 20. PUMP · 21. TRUMP · 22. TAO · 23. AAVE · 24. FIL · 25. AVAX · 26. EGLD · 27. FRAX · 28. XLM · 29. FET · 30. PNUT


Écartées : STRK (corrélation BTC 0.02), RWUSD (historique court), INIT (corrélation BTC 0.07), EDEN (corrélation BTC 0.07), MON (historique court), FF (corrélation BTC -0.08).
