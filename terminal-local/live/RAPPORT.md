# Bot de trading fictif — rapport

**Dernier passage : 2026-12-22 04:18 UTC** · démarré le 2026-12-13 16:00 UTC · 751 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

## Stratégie 4h

Bollinger 65 × 2.9 en 4h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (25 b.).

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 053 $** | **19 $** | 10 034 $ | +0.5 % | 1.0 % | 1 | 0 % |

**Positions ouvertes (3)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| ENA | ACHAT | 2026-12-17 12:00 | 0.1175 | 0.1101 | 0.1208 | 27 b. | +0.41 R · 31 $ |
| PUMP | ACHAT | 2026-12-18 16:00 | 0.002786 | 0.002582 | 0.002635 | 20 b. | -0.78 R · −58 $ |
| 币安人生 | ACHAT | 2026-12-21 12:00 | 0.5087 | 0.4903 | 0.5490 | 3 b. | +2.12 R · 158 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| HYPE | achat | 2026-12-17 00:00 | 2026-12-17 20:00 | stop | -1.04 | −78 $ |

## Stratégie 1h

Bollinger 260 × 2.9 en 1h, sortie à la moyenne (160 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (100 b.), volume ≥ 2 ×, quand BTC est haussier : pas de vente et achats à risque × 1,5. Depuis le 15/12/2026 : quand BTC est en tendance haussière (au-dessus de son EMA 200 en 4h et +5 % sur 30 jours), pas de vente, et achats à risque × 1,5 (docs/REGLES_HAUSSIER.md, règle H6 : +87 % au lieu de +55 % sur 2023-2025, +89 % au lieu de +59 % sur 2020-2021, +85 % au lieu de +62 % en 2026). Ne s'applique qu'aux signaux suivants..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 961 $** | **4 $** | 9 957 $ | -0.4 % | 0.8 % | 1 | 0 % |

**Positions ouvertes (1)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| UNI | ACHAT | 2026-12-18 19:00 | 4.2370 | 4.0394 | 4.3510 | 80 b. | +0.52 R · 39 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| HYPE | achat | 2026-12-17 01:00 | 2026-12-17 23:00 | stop | -1.04 | −78 $ |

## Stratégie 1h expérimentale

V7 normale · Risque de base de 0,25 % ajusté selon le score de continuation, les cinq derniers signaux, BTC sur 130 h et 24 h et l’extension journalière 1,618. Sortie si la perte dépasse 0,5 R à la quatrième clôture. Cinq places, 40 bougies maximum. Les positions antérieures conservent leurs règles. Les statistiques incluent l’historique des versions précédentes..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 609 $** | **72 $** | 10 537 $ | +6.1 % | 0.4 % | 10 | 70 % |

**Positions ouvertes (2)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| GRAM | VENTE | 2026-12-21 13:00 | 0.7310 | 0.7454 | 0.7220 | 14 b. | +0.49 R · 13 $ |
| PUMP | VENTE | 2026-12-21 15:00 | 0.002632 | 0.002706 | 0.002635 | 12 b. | -0.13 R · −5 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| BCH | vente | 2026-12-21 12:00 | 2026-12-22 00:00 | stop | -1.13 | −45 $ |
| LINK | achat | 2026-12-17 05:00 | 2026-12-18 21:00 | durée (40 bougies) | +2.39 | 62 $ |
| ENA | achat | 2026-12-17 05:00 | 2026-12-18 21:00 | durée (40 bougies) | +4.58 | 119 $ |
| PUMP | achat | 2026-12-17 03:00 | 2026-12-18 19:00 | durée (40 bougies) | +2.50 | 65 $ |
| HYPE | achat | 2026-12-17 01:00 | 2026-12-17 21:00 | stop | -1.07 | −28 $ |
| BNB | vente | 2026-12-14 20:00 | 2026-12-16 12:00 | durée (40 bougies) | +1.65 | 41 $ |
| SUI | vente | 2026-12-14 17:00 | 2026-12-16 09:00 | durée (40 bougies) | +4.58 | 115 $ |
| DOGE | vente | 2026-12-14 17:00 | 2026-12-16 09:00 | durée (40 bougies) | +4.92 | 123 $ |
| ZEC | vente | 2026-12-14 17:00 | 2026-12-16 09:00 | durée (40 bougies) (trade manuel) | +7.13 | 178 $ |
| LINK | vente | 2026-12-14 17:00 | 2026-12-15 19:00 | stop | -1.17 | −29 $ |

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : l'ancien système 15 min (beaucoup de trades courts). Aucun des 1 470 réglages 15 min ne passe la vérification (docs/M15_GRILLE.md), ni la version « hybride » à sortie lente (docs/M15_HYBRIDE.md). Vérifié à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 %. Sans règle de première cassure depuis le 14/12/2026 : environ 30 % de trades en plus pour un résultat à peu près identique (docs/PREMIERE_CASSURE_RETEST.md). Suivie pour l'animation, avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 176 $** | **44 $** | 10 132 $ | +1.8 % | 0.9 % | 19 | 42 % |

**Positions ouvertes (3)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| SOL | VENTE | 2026-12-21 08:45 | 57.9100 | 59.0154 | 58.2200 | 77 b. | -0.40 R · −10 $ |
| ADA | VENTE | 2026-12-21 08:45 | 0.1283 | 0.1306 | 0.1266 | 77 b. | +0.60 R · 15 $ |
| 币安人生 | ACHAT | 2026-12-21 14:30 | 0.5054 | 0.4941 | 0.5499 | 54 b. | +3.82 R · 95 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| BNB | vente | 2026-12-21 08:45 | 2026-12-22 02:30 | retour à la moyenne des bandes | -0.91 | −23 $ |
| ONDO | vente | 2026-12-20 19:15 | 2026-12-21 15:30 | durée (81 bougies) | +3.48 | 87 $ |
| SOL | achat | 2026-12-20 13:15 | 2026-12-20 14:00 | stop | -1.12 | −28 $ |
| ENA | achat | 2026-12-19 21:30 | 2026-12-20 03:15 | stop | -1.05 | −26 $ |
| DOGE | achat | 2026-12-19 01:15 | 2026-12-19 21:30 | durée (81 bougies) | +0.37 | 9 $ |
| LINK | achat | 2026-12-19 00:30 | 2026-12-19 19:45 | retour à la moyenne des bandes | -0.72 | −18 $ |
| PUMP | achat | 2026-12-18 17:30 | 2026-12-19 13:45 | durée (81 bougies) | +1.69 | 42 $ |
| AAVE | achat | 2026-12-18 16:30 | 2026-12-19 12:45 | durée (81 bougies) | +0.15 | 4 $ |
| WLD | achat | 2026-12-17 13:00 | 2026-12-18 09:15 | durée (81 bougies) | +1.52 | 38 $ |
| ADA | achat | 2026-12-17 06:00 | 2026-12-18 02:15 | durée (81 bougies) | +1.60 | 40 $ |

## Variantes en test (même signaux, autre taille de position)

| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |
|---|---|---|---|---|---|---|
| 4h foule | **10 018 $** | +0.2 % | 1.4 % | 1 | 3 | Stratégie 4h |
| 1h foule | **9 948 $** | -0.5 % | 1.0 % | 1 | 1 | Stratégie 1h |
| 4h + 1h fraîcheur | **9 937 $** | -0.6 % | 1.4 % | 2 | 4 | Stratégie 4h |

Financement indisponible pour 1 trade(s) : taille normale en attendant.

## Sans garde-fou (BTC)

Quand BTC a clôturé au-delà de sa bande dans les 24 dernières heures, ou s'en approche à moins de 1 ATR (mêmes réglages de bandes que la stratégie), toute cassure d'une crypto du top dans le même sens est prise sans aucun filtre. S'y ajoutent tous les signaux des stratégies 4h, 1h, 1h expérimentale, 15m expérimental. En direct seulement : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de 20 min) ; un signal manqué n'est jamais rattrapé. Positions illimitées, levier ×3 au plus, risque de la stratégie d'origine, mêmes stops et sorties. Aucune protection automatique : bouton « Sortir tous les trades sans garde-fou ». Demandé le 15/12/2026, en direct depuis le 15/12/2026 à 10h28 (heure de Paris). NON VALIDÉ : dans les tests (docs/SANS_GARDE_FOU.md), sans limite de places la pire baisse monte à 45-64 % ; c'est l'utilisateur qui joue le rôle de garde-fou.

| Total | Résultat | Pire baisse | Trades terminés | Ouvertes |
|---|---|---|---|---|
| **9 820 $** | -1.8 % | 5.9 % | 37 | 6 |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. SOL · 4. ZEC · 5. XRP · 6. BNB · 7. ONDO · 8. HYPE · 9. TRX · 10. ENA · 11. NEAR · 12. DOGE · 13. UNI · 14. PEPE · 15. SUI · 16. LTC · 17. ADA · 18. WLD · 19. KAT · 20. BCH · 21. LINK · 22. HUMA · 23. PNUT · 24. FET · 25. AAVE · 26. ZK · 27. TAO · 28. 币安人生 · 29. PUMP · 30. AVAX


Écartées : HOME (corrélation BTC 0.21), STRK (corrélation BTC -0.00), INIT (corrélation BTC 0.09), FRAX (corrélation BTC 0.23), MMT (corrélation BTC 0.15), EDEN (corrélation BTC 0.07), ALGO (corrélation BTC 0.01).
