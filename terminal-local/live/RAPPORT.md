# Bot de trading fictif — rapport

**Dernier passage : 2026-12-28 18:48 UTC** · démarré le 2026-12-13 16:00 UTC · 1385 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

## Stratégie 4h

Bollinger 65 × 2.9 en 4h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (25 b.).

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 864 $** | **10 $** | 9 854 $ | -1.4 % | 2.3 % | 4 | 25 % |

**Positions ouvertes (0)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| ENA | achat | 2026-12-17 12:00 | 2026-12-24 04:00 | durée (40 bougies) | +1.31 | 98 $ |
| 币安人生 | achat | 2026-12-21 12:00 | 2026-12-22 12:00 | stop | -1.07 | −80 $ |
| PUMP | achat | 2026-12-18 16:00 | 2026-12-22 04:00 | stop | -1.04 | −77 $ |
| HYPE | achat | 2026-12-17 00:00 | 2026-12-17 20:00 | stop | -1.04 | −78 $ |

## Stratégie 1h

Bollinger 260 × 2.9 en 1h, sortie à la moyenne (160 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (100 b.), volume ≥ 2 ×, quand BTC est haussier : pas de vente et achats à risque × 1,5. Depuis le 15/12/2026 : quand BTC est en tendance haussière (au-dessus de son EMA 200 en 4h et +5 % sur 30 jours), pas de vente, et achats à risque × 1,5 (docs/REGLES_HAUSSIER.md, règle H6 : +87 % au lieu de +55 % sur 2023-2025, +89 % au lieu de +59 % sur 2020-2021, +85 % au lieu de +62 % en 2026). Ne s'applique qu'aux signaux suivants..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 037 $** | **12 $** | 10 026 $ | +0.4 % | 0.8 % | 2 | 50 % |

**Positions ouvertes (0)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| UNI | achat | 2026-12-18 19:00 | 2026-12-25 11:00 | durée (160 bougies) | +1.55 | 115 $ |
| HYPE | achat | 2026-12-17 01:00 | 2026-12-17 23:00 | stop | -1.04 | −78 $ |

## Stratégie 1h expérimentale

V7 normale · Risque de base de 0,25 % ajusté selon le score de continuation, les cinq derniers signaux, BTC sur 130 h et 24 h et l’extension journalière 1,618. Sortie si la perte dépasse 0,5 R à la quatrième clôture. Cinq places, 40 bougies maximum. Les positions antérieures conservent leurs règles. Les statistiques incluent l’historique des versions précédentes..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 357 $** | **75 $** | 10 281 $ | +3.6 % | 3.2 % | 20 | 35 % |

**Positions ouvertes (3)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| XRP | VENTE | 2026-12-28 02:00 | 0.7800 | 0.7893 | 0.7611 | 15 b. | +1.85 R · 47 $ |
| NEAR | VENTE | 2026-12-28 05:00 | 2.1400 | 2.1992 | 2.1210 | 12 b. | +0.24 R · 3 $ |
| HBAR | VENTE | 2026-12-28 07:00 | 0.04475 | 0.04568 | 0.04458 | 10 b. | +0.06 R · 1 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| TAO | achat | 2026-12-26 13:00 | 2026-12-28 05:00 | durée (40 bougies) | -0.17 | −2 $ |
| VTHO | achat | 2026-12-24 15:00 | 2026-12-24 19:00 | stop | -1.14 | −37 $ |
| HBAR | achat | 2026-12-24 14:00 | 2026-12-24 19:00 | V7 · perte supérieure à 0,5 R après 4 h | -0.67 | −9 $ |
| INJ | achat | 2026-12-24 08:00 | 2026-12-24 18:00 | stop | -1.09 | −35 $ |
| WLD | achat | 2026-12-23 17:00 | 2026-12-23 22:00 | V7 · perte supérieure à 0,5 R après 4 h | -0.73 | −19 $ |
| BNB | achat | 2026-12-22 21:00 | 2026-12-23 02:00 | V7 · perte supérieure à 0,5 R après 4 h | -0.91 | −36 $ |
| DOGE | achat | 2026-12-22 21:00 | 2026-12-23 01:00 | stop | -1.07 | −42 $ |
| HYPE | achat | 2026-12-22 21:00 | 2026-12-23 01:00 | stop | -1.08 | −42 $ |
| PUMP | vente | 2026-12-21 15:00 | 2026-12-22 22:00 | stop | -1.09 | −43 $ |
| GRAM | vente | 2026-12-21 13:00 | 2026-12-22 21:00 | stop | -1.13 | −30 $ |

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : l'ancien système 15 min (beaucoup de trades courts). Aucun des 1 470 réglages 15 min ne passe la vérification (docs/M15_GRILLE.md), ni la version « hybride » à sortie lente (docs/M15_HYBRIDE.md). Vérifié à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 %. Sans règle de première cassure depuis le 14/12/2026 : environ 30 % de trades en plus pour un résultat à peu près identique (docs/PREMIERE_CASSURE_RETEST.md). Suivie pour l'animation, avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 972 $** | **47 $** | 9 925 $ | -0.3 % | 1.5 % | 34 | 41 % |

**Positions ouvertes (4)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| XRP | VENTE | 2026-12-27 22:30 | 0.7944 | 0.8052 | 0.7638 | 80 b. | +2.67 R · 66 $ |
| NEAR | VENTE | 2026-12-28 04:30 | 2.1530 | 2.2038 | 2.1260 | 56 b. | +0.44 R · 11 $ |
| DOGE | VENTE | 2026-12-28 07:15 | 0.04697 | 0.04765 | 0.04720 | 45 b. | -0.49 R · −12 $ |
| CATI | ACHAT | 2026-12-28 11:30 | 0.04769 | 0.04488 | 0.04659 | 28 b. | -0.44 R · −11 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| AAVE | achat | 2026-12-27 18:00 | 2026-12-27 21:15 | stop | -1.15 | −28 $ |
| TAO | achat | 2026-12-26 19:00 | 2026-12-27 15:15 | durée (81 bougies) | +0.02 | 0 $ |
| AAVE | achat | 2026-12-25 10:15 | 2026-12-25 13:15 | stop | -1.15 | −28 $ |
| ZEC | achat | 2026-12-24 15:00 | 2026-12-24 19:30 | stop | -1.05 | −26 $ |
| TRX | achat | 2026-12-22 21:00 | 2026-12-23 17:15 | durée (81 bougies) | +0.18 | 5 $ |
| XRP | achat | 2026-12-22 20:45 | 2026-12-23 14:45 | retour à la moyenne des bandes | -0.83 | −21 $ |
| LINK | achat | 2026-12-22 21:00 | 2026-12-23 01:45 | stop | -1.12 | −28 $ |
| AVAX | achat | 2026-12-22 22:00 | 2026-12-23 00:30 | stop | -1.10 | −28 $ |
| VTHO | vente | 2026-12-21 14:00 | 2026-12-22 10:15 | durée (81 bougies) | +0.14 | 4 $ |
| ADA | vente | 2026-12-21 08:45 | 2026-12-22 05:00 | durée (81 bougies) | +0.99 | 25 $ |

## Variantes en test (même signaux, autre taille de position)

| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |
|---|---|---|---|---|---|---|
| 4h foule | **9 872 $** | -1.3 % | 2.6 % | 4 | 0 | Stratégie 4h |
| 1h foule | **10 049 $** | +0.5 % | 1.0 % | 2 | 0 | Stratégie 1h |
| 4h + 1h fraîcheur | **9 887 $** | -1.1 % | 2.1 % | 6 | 0 | Stratégie 4h |

## Sans garde-fou (BTC)

Quand BTC a clôturé au-delà de sa bande dans les 24 dernières heures, ou s'en approche à moins de 1 ATR (mêmes réglages de bandes que la stratégie), toute cassure d'une crypto du top dans le même sens est prise sans aucun filtre. S'y ajoutent tous les signaux des stratégies 4h, 1h, 1h expérimentale, 15m expérimental. En direct seulement : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de 20 min) ; un signal manqué n'est jamais rattrapé. Positions illimitées, levier ×3 au plus, risque de la stratégie d'origine, mêmes stops et sorties. Aucune protection automatique : bouton « Sortir tous les trades sans garde-fou ». Demandé le 15/12/2026, en direct depuis le 15/12/2026 à 10h28 (heure de Paris). NON VALIDÉ : dans les tests (docs/SANS_GARDE_FOU.md), sans limite de places la pire baisse monte à 45-64 % ; c'est l'utilisateur qui joue le rôle de garde-fou.

| Total | Résultat | Pire baisse | Trades terminés | Ouvertes |
|---|---|---|---|---|
| **9 147 $** | -8.5 % | 10.4 % | 102 | 16 |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. SOL · 4. ZEC · 5. XRP · 6. BNB · 7. NEAR · 8. ENA · 9. DOGE · 10. PUMP · 11. HYPE · 12. LTC · 13. UNI · 14. TRX · 15. SUI · 16. PEPE · 17. ADA · 18. TAO · 19. ZRO · 20. LINK · 21. PNUT · 22. WLD · 23. CATI · 24. BEL · 25. AAVE · 26. AVAX · 27. GRAM · 28. VTHO · 29. XLM · 30. SAHARA


Écartées : HOME (corrélation BTC 0.19), RWUSD (corrélation BTC 0.00), STRK (corrélation BTC 0.06), BANK (corrélation BTC 0.29), FRAX (corrélation BTC 0.25), FF (corrélation BTC -0.07), ALGO (corrélation BTC 0.02).
