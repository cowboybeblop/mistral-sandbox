# Bot de trading fictif — rapport

**Dernier passage : 2026-12-23 14:03 UTC** · démarré le 2026-12-13 16:00 UTC · 886 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

## Stratégie 4h

Bollinger 65 × 2.9 en 4h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (25 b.).

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 788 $** | **2 $** | 9 786 $ | -2.1 % | 2.3 % | 3 | 0 % |

**Positions ouvertes (1)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| ENA | ACHAT | 2026-12-17 12:00 | 0.1175 | 0.1101 | 0.1200 | 35 b. | +0.30 R · 23 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| 币安人生 | achat | 2026-12-21 12:00 | 2026-12-22 12:00 | stop | -1.07 | −80 $ |
| PUMP | achat | 2026-12-18 16:00 | 2026-12-22 04:00 | stop | -1.04 | −77 $ |
| HYPE | achat | 2026-12-17 00:00 | 2026-12-17 20:00 | stop | -1.04 | −78 $ |

## Stratégie 1h

Bollinger 260 × 2.9 en 1h, sortie à la moyenne (160 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (100 b.), volume ≥ 2 ×, quand BTC est haussier : pas de vente et achats à risque × 1,5. Depuis le 15/12/2026 : quand BTC est en tendance haussière (au-dessus de son EMA 200 en 4h et +5 % sur 30 jours), pas de vente, et achats à risque × 1,5 (docs/REGLES_HAUSSIER.md, règle H6 : +87 % au lieu de +55 % sur 2023-2025, +89 % au lieu de +59 % sur 2020-2021, +85 % au lieu de +62 % en 2026). Ne s'applique qu'aux signaux suivants..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 910 $** | **0 $** | 9 910 $ | -0.9 % | 0.9 % | 1 | 0 % |

**Positions ouvertes (1)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| UNI | ACHAT | 2026-12-18 19:00 | 4.2370 | 4.0394 | 4.2160 | 114 b. | -0.16 R · −12 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| HYPE | achat | 2026-12-17 01:00 | 2026-12-17 23:00 | stop | -1.04 | −78 $ |

## Stratégie 1h expérimentale

V7 normale · Risque de base de 0,25 % ajusté selon le score de continuation, les cinq derniers signaux, BTC sur 130 h et 24 h et l’extension journalière 1,618. Sortie si la perte dépasse 0,5 R à la quatrième clôture. Cinq places, 40 bougies maximum. Les positions antérieures conservent leurs règles. Les statistiques incluent l’historique des versions précédentes..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 407 $** | **70 $** | 10 337 $ | +4.1 % | 2.2 % | 15 | 47 % |

**Positions ouvertes (0)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| BNB | achat | 2026-12-22 21:00 | 2026-12-23 02:00 | V7 · perte supérieure à 0,5 R après 4 h | -0.91 | −36 $ |
| DOGE | achat | 2026-12-22 21:00 | 2026-12-23 01:00 | stop | -1.07 | −42 $ |
| HYPE | achat | 2026-12-22 21:00 | 2026-12-23 01:00 | stop | -1.08 | −42 $ |
| PUMP | vente | 2026-12-21 15:00 | 2026-12-22 22:00 | stop | -1.09 | −43 $ |
| GRAM | vente | 2026-12-21 13:00 | 2026-12-22 21:00 | stop | -1.13 | −30 $ |
| BCH | vente | 2026-12-21 12:00 | 2026-12-22 00:00 | stop | -1.13 | −45 $ |
| LINK | achat | 2026-12-17 05:00 | 2026-12-18 21:00 | durée (40 bougies) | +2.39 | 62 $ |
| ENA | achat | 2026-12-17 05:00 | 2026-12-18 21:00 | durée (40 bougies) | +4.58 | 119 $ |
| PUMP | achat | 2026-12-17 03:00 | 2026-12-18 19:00 | durée (40 bougies) | +2.50 | 65 $ |
| HYPE | achat | 2026-12-17 01:00 | 2026-12-17 21:00 | stop | -1.07 | −28 $ |

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : l'ancien système 15 min (beaucoup de trades courts). Aucun des 1 470 réglages 15 min ne passe la vérification (docs/M15_GRILLE.md), ni la version « hybride » à sortie lente (docs/M15_HYBRIDE.md). Vérifié à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 %. Sans règle de première cassure depuis le 14/12/2026 : environ 30 % de trades en plus pour un résultat à peu près identique (docs/PREMIERE_CASSURE_RETEST.md). Suivie pour l'animation, avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 004 $** | **37 $** | 9 967 $ | +0.0 % | 0.9 % | 25 | 36 % |

**Positions ouvertes (2)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| XRP | ACHAT | 2026-12-22 20:45 | 0.7689 | 0.7533 | 0.7584 | 68 b. | -0.78 R · −20 $ |
| TRX | ACHAT | 2026-12-22 21:00 | 0.2815 | 0.2795 | 0.2831 | 67 b. | +0.43 R · 11 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| LINK | achat | 2026-12-22 21:00 | 2026-12-23 01:45 | stop | -1.12 | −28 $ |
| AVAX | achat | 2026-12-22 22:00 | 2026-12-23 00:30 | stop | -1.10 | −28 $ |
| 币安人生 | achat | 2026-12-21 14:30 | 2026-12-22 08:00 | retour à la moyenne des bandes | -0.20 | −5 $ |
| ADA | vente | 2026-12-21 08:45 | 2026-12-22 05:00 | durée (81 bougies) | +0.99 | 25 $ |
| SOL | vente | 2026-12-21 08:45 | 2026-12-22 05:00 | durée (81 bougies) | -0.05 | −1 $ |
| BNB | vente | 2026-12-21 08:45 | 2026-12-22 02:30 | retour à la moyenne des bandes | -0.91 | −23 $ |
| ONDO | vente | 2026-12-20 19:15 | 2026-12-21 15:30 | durée (81 bougies) | +3.48 | 87 $ |
| SOL | achat | 2026-12-20 13:15 | 2026-12-20 14:00 | stop | -1.12 | −28 $ |
| BANK | vente | 2026-12-20 10:45 | 2026-12-20 13:00 | stop | -1.05 | −26 $ |
| ENA | achat | 2026-12-19 21:30 | 2026-12-20 03:15 | stop | -1.05 | −26 $ |

## Variantes en test (même signaux, autre taille de position)

| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |
|---|---|---|---|---|---|---|
| 4h foule | **9 745 $** | -2.6 % | 2.9 % | 3 | 1 | Stratégie 4h |
| 1h foule | **9 880 $** | -1.2 % | 1.2 % | 1 | 1 | Stratégie 1h |
| 4h + 1h fraîcheur | **9 797 $** | -2.0 % | 2.1 % | 4 | 2 | Stratégie 4h |

Financement indisponible pour 1 trade(s) : taille normale en attendant.

## Sans garde-fou (BTC)

Quand BTC a clôturé au-delà de sa bande dans les 24 dernières heures, ou s'en approche à moins de 1 ATR (mêmes réglages de bandes que la stratégie), toute cassure d'une crypto du top dans le même sens est prise sans aucun filtre. S'y ajoutent tous les signaux des stratégies 4h, 1h, 1h expérimentale, 15m expérimental. En direct seulement : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de 20 min) ; un signal manqué n'est jamais rattrapé. Positions illimitées, levier ×3 au plus, risque de la stratégie d'origine, mêmes stops et sorties. Aucune protection automatique : bouton « Sortir tous les trades sans garde-fou ». Demandé le 15/12/2026, en direct depuis le 15/12/2026 à 10h28 (heure de Paris). NON VALIDÉ : dans les tests (docs/SANS_GARDE_FOU.md), sans limite de places la pire baisse monte à 45-64 % ; c'est l'utilisateur qui joue le rôle de garde-fou.

| Total | Résultat | Pire baisse | Trades terminés | Ouvertes |
|---|---|---|---|---|
| **9 272 $** | -7.3 % | 7.3 % | 57 | 12 |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. ZEC · 4. SOL · 5. XRP · 6. BNB · 7. NEAR · 8. DOGE · 9. HYPE · 10. ENA · 11. TRX · 12. PEPE · 13. ADA · 14. SUI · 15. UNI · 16. WLD · 17. LTC · 18. TAO · 19. PUMP · 20. ONDO · 21. TOWNS · 22. LINK · 23. AVAX · 24. AAVE · 25. INJ · 26. QNT · 27. PNUT · 28. TRUMP · 29. XPL · 30. HBAR


Écartées : STRK (corrélation BTC 0.06), HOME (corrélation BTC 0.21), DIA (corrélation BTC 0.22), MIRA (corrélation BTC 0.28), ALGO (corrélation BTC 0.03), RWUSD (corrélation BTC -0.02), INIT (corrélation BTC 0.11), MEME (corrélation BTC 0.17), WLFI (corrélation BTC 0.29), MMT (corrélation BTC 0.18).
