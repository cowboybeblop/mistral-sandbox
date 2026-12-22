# Bot de trading fictif — rapport

**Dernier passage : 2026-12-22 22:18 UTC** · démarré le 2026-12-13 16:00 UTC · 823 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

## Stratégie 4h

Bollinger 65 × 2.9 en 4h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (25 b.).

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 744 $** | **0 $** | 9 744 $ | -2.6 % | 2.6 % | 3 | 0 % |

**Positions ouvertes (1)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| ENA | ACHAT | 2026-12-17 12:00 | 0.1175 | 0.1101 | 0.1157 | 31 b. | -0.29 R · −21 $ |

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
| **10 010 $** | **9 $** | 10 001 $ | +0.1 % | 0.8 % | 1 | 0 % |

**Positions ouvertes (1)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| UNI | ACHAT | 2026-12-18 19:00 | 4.2370 | 4.0394 | 4.4820 | 98 b. | +1.18 R · 88 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| HYPE | achat | 2026-12-17 01:00 | 2026-12-17 23:00 | stop | -1.04 | −78 $ |

## Stratégie 1h expérimentale

V7 normale · Risque de base de 0,25 % ajusté selon le score de continuation, les cinq derniers signaux, BTC sur 130 h et 24 h et l’extension journalière 1,618. Sortie si la perte dépasse 0,5 R à la quatrième clôture. Cinq places, 40 bougies maximum. Les positions antérieures conservent leurs règles. Les statistiques incluent l’historique des versions précédentes..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 540 $** | **70 $** | 10 470 $ | +5.4 % | 1.0 % | 11 | 64 % |

**Positions ouvertes (4)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| PUMP | VENTE | 2026-12-21 15:00 | 0.002632 | 0.002706 | 0.002665 | 30 b. | -0.54 R · −21 $ |
| BNB | ACHAT | 2026-12-22 21:00 | 462.6000 | 451.9215 | 462.6000 | 0 b. | -0.10 R · −4 $ |
| HYPE | ACHAT | 2026-12-22 21:00 | 69.0300 | 67.1003 | 69.0300 | 0 b. | -0.08 R · −3 $ |
| DOGE | ACHAT | 2026-12-22 21:00 | 0.05141 | 0.04985 | 0.05141 | 0 b. | -0.07 R · −3 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| GRAM | vente | 2026-12-21 13:00 | 2026-12-22 21:00 | stop | -1.13 | −30 $ |
| BCH | vente | 2026-12-21 12:00 | 2026-12-22 00:00 | stop | -1.13 | −45 $ |
| LINK | achat | 2026-12-17 05:00 | 2026-12-18 21:00 | durée (40 bougies) | +2.39 | 62 $ |
| ENA | achat | 2026-12-17 05:00 | 2026-12-18 21:00 | durée (40 bougies) | +4.58 | 119 $ |
| PUMP | achat | 2026-12-17 03:00 | 2026-12-18 19:00 | durée (40 bougies) | +2.50 | 65 $ |
| HYPE | achat | 2026-12-17 01:00 | 2026-12-17 21:00 | stop | -1.07 | −28 $ |
| BNB | vente | 2026-12-14 20:00 | 2026-12-16 12:00 | durée (40 bougies) | +1.65 | 41 $ |
| SUI | vente | 2026-12-14 17:00 | 2026-12-16 09:00 | durée (40 bougies) | +4.58 | 115 $ |
| DOGE | vente | 2026-12-14 17:00 | 2026-12-16 09:00 | durée (40 bougies) | +4.92 | 123 $ |
| ZEC | vente | 2026-12-14 17:00 | 2026-12-16 09:00 | durée (40 bougies) (trade manuel) | +7.13 | 178 $ |

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : l'ancien système 15 min (beaucoup de trades courts). Aucun des 1 470 réglages 15 min ne passe la vérification (docs/M15_GRILLE.md), ni la version « hybride » à sortie lente (docs/M15_HYBRIDE.md). Vérifié à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 %. Sans règle de première cassure depuis le 14/12/2026 : environ 30 % de trades en plus pour un résultat à peu près identique (docs/PREMIERE_CASSURE_RETEST.md). Suivie pour l'animation, avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 129 $** | **42 $** | 10 086 $ | +1.3 % | 0.9 % | 23 | 39 % |

**Positions ouvertes (4)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| XRP | ACHAT | 2026-12-22 20:45 | 0.7689 | 0.7533 | 0.7942 | 5 b. | +1.51 R · 38 $ |
| TRX | ACHAT | 2026-12-22 21:00 | 0.2815 | 0.2795 | 0.2825 | 4 b. | +0.19 R · 5 $ |
| LINK | ACHAT | 2026-12-22 21:00 | 7.8630 | 7.6869 | 8.0260 | 4 b. | +0.81 R · 20 $ |
| AVAX | ACHAT | 2026-12-22 22:00 | 5.9100 | 5.7581 | 5.9100 | 0 b. | -0.10 R · −3 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| 币安人生 | achat | 2026-12-21 14:30 | 2026-12-22 08:00 | retour à la moyenne des bandes | -0.20 | −5 $ |
| ADA | vente | 2026-12-21 08:45 | 2026-12-22 05:00 | durée (81 bougies) | +0.99 | 25 $ |
| SOL | vente | 2026-12-21 08:45 | 2026-12-22 05:00 | durée (81 bougies) | -0.05 | −1 $ |
| BNB | vente | 2026-12-21 08:45 | 2026-12-22 02:30 | retour à la moyenne des bandes | -0.91 | −23 $ |
| ONDO | vente | 2026-12-20 19:15 | 2026-12-21 15:30 | durée (81 bougies) | +3.48 | 87 $ |
| SOL | achat | 2026-12-20 13:15 | 2026-12-20 14:00 | stop | -1.12 | −28 $ |
| BANK | vente | 2026-12-20 10:45 | 2026-12-20 13:00 | stop | -1.05 | −26 $ |
| ENA | achat | 2026-12-19 21:30 | 2026-12-20 03:15 | stop | -1.05 | −26 $ |
| DOGE | achat | 2026-12-19 01:15 | 2026-12-19 21:30 | durée (81 bougies) | +0.37 | 9 $ |
| LINK | achat | 2026-12-19 00:30 | 2026-12-19 19:45 | retour à la moyenne des bandes | -0.72 | −18 $ |

## Variantes en test (même signaux, autre taille de position)

| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |
|---|---|---|---|---|---|---|
| 4h foule | **9 686 $** | -3.1 % | 3.1 % | 3 | 1 | Stratégie 4h |
| 1h foule | **10 013 $** | +0.1 % | 1.0 % | 1 | 1 | Stratégie 1h |
| 4h + 1h fraîcheur | **9 822 $** | -1.8 % | 2.2 % | 4 | 2 | Stratégie 4h |

Financement indisponible pour 1 trade(s) : taille normale en attendant.

## Sans garde-fou (BTC)

Quand BTC a clôturé au-delà de sa bande dans les 24 dernières heures, ou s'en approche à moins de 1 ATR (mêmes réglages de bandes que la stratégie), toute cassure d'une crypto du top dans le même sens est prise sans aucun filtre. S'y ajoutent tous les signaux des stratégies 4h, 1h, 1h expérimentale, 15m expérimental. En direct seulement : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de 20 min) ; un signal manqué n'est jamais rattrapé. Positions illimitées, levier ×3 au plus, risque de la stratégie d'origine, mêmes stops et sorties. Aucune protection automatique : bouton « Sortir tous les trades sans garde-fou ». Demandé le 15/12/2026, en direct depuis le 15/12/2026 à 10h28 (heure de Paris). NON VALIDÉ : dans les tests (docs/SANS_GARDE_FOU.md), sans limite de places la pire baisse monte à 45-64 % ; c'est l'utilisateur qui joue le rôle de garde-fou.

| Total | Résultat | Pire baisse | Trades terminés | Ouvertes |
|---|---|---|---|---|
| **10 117 $** | +1.2 % | 5.9 % | 40 | 28 |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. ZEC · 4. SOL · 5. XRP · 6. BNB · 7. NEAR · 8. HYPE · 9. TRX · 10. DOGE · 11. ENA · 12. ONDO · 13. WLD · 14. PEPE · 15. ADA · 16. BMT · 17. UNI · 18. SUI · 19. LTC · 20. TAO · 21. LINK · 22. AVAX · 23. PUMP · 24. BCH · 25. BANK · 26. PNUT · 27. TOWNS · 28. INJ · 29. FET · 30. XPL


Écartées : HOME (corrélation BTC 0.20), STRK (corrélation BTC -0.01), MIRA (corrélation BTC 0.29), INIT (corrélation BTC 0.10), ALGO (corrélation BTC 0.01), MEME (corrélation BTC 0.17), MMT (corrélation BTC 0.18).
