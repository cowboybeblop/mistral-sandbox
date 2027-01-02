# Bot de trading fictif — rapport

**Dernier passage : 2027-01-02 13:18 UTC** · démarré le 2026-12-13 16:00 UTC · 1838 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

## Stratégie 4h

Bollinger 65 × 2.9 en 4h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (25 b.).

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 671 $** | **11 $** | 9 660 $ | -3.3 % | 3.3 % | 6 | 17 % |

**Positions ouvertes (3)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| PEPE | VENTE | 2027-01-01 20:00 | 0.000003500 | 0.000003718 | 0.000003470 | 3 b. | +0.10 R · 7 $ |
| SUI | VENTE | 2027-01-02 04:00 | 0.5171 | 0.5355 | 0.5222 | 1 b. | -0.35 R · −25 $ |
| INJ | VENTE | 2027-01-02 04:00 | 4.5300 | 4.7830 | 4.5880 | 1 b. | -0.28 R · −20 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| ZAMA | achat | 2026-12-31 00:00 | 2027-01-02 04:00 | stop | -1.03 | −75 $ |
| LTC | vente | 2026-12-28 16:00 | 2026-12-31 00:00 | stop | -1.07 | −79 $ |
| ENA | achat | 2026-12-17 12:00 | 2026-12-24 04:00 | durée (40 bougies) | +1.31 | 98 $ |
| 币安人生 | achat | 2026-12-21 12:00 | 2026-12-22 12:00 | stop | -1.07 | −80 $ |
| PUMP | achat | 2026-12-18 16:00 | 2026-12-22 04:00 | stop | -1.04 | −77 $ |
| HYPE | achat | 2026-12-17 00:00 | 2026-12-17 20:00 | stop | -1.04 | −78 $ |

## Stratégie 1h

Bollinger 260 × 2.9 en 1h, sortie à la moyenne (160 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (100 b.), volume ≥ 2 ×, quand BTC est haussier : pas de vente et achats à risque × 1,5. Depuis le 15/12/2026 : quand BTC est en tendance haussière (au-dessus de son EMA 200 en 4h et +5 % sur 30 jours), pas de vente, et achats à risque × 1,5 (docs/REGLES_HAUSSIER.md, règle H6 : +87 % au lieu de +55 % sur 2023-2025, +89 % au lieu de +59 % sur 2020-2021, +85 % au lieu de +62 % en 2026). Ne s'applique qu'aux signaux suivants..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 959 $** | **12 $** | 9 948 $ | -0.4 % | 0.8 % | 3 | 33 % |

**Positions ouvertes (0)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| PENGU | achat | 2026-12-30 06:00 | 2027-01-02 00:00 | stop | -1.04 | −78 $ |
| UNI | achat | 2026-12-18 19:00 | 2026-12-25 11:00 | durée (160 bougies) | +1.55 | 115 $ |
| HYPE | achat | 2026-12-17 01:00 | 2026-12-17 23:00 | stop | -1.04 | −78 $ |

## Stratégie 1h expérimentale

V7 normale · Risque de base de 0,25 % ajusté selon le score de continuation, les cinq derniers signaux, BTC sur 130 h et 24 h et l’extension journalière 1,618. Sortie si la perte dépasse 0,5 R à la quatrième clôture. Cinq places, 40 bougies maximum. Les positions antérieures conservent leurs règles. Les statistiques incluent l’historique des versions précédentes..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 232 $** | **82 $** | 10 150 $ | +2.3 % | 4.2 % | 30 | 27 % |

**Positions ouvertes (4)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| DOGE | VENTE | 2027-01-01 22:00 | 0.04380 | 0.04481 | 0.04379 | 14 b. | -0.10 R · −3 $ |
| TRX | VENTE | 2027-01-01 23:00 | 0.2852 | 0.2863 | 0.2837 | 13 b. | +0.71 R · 13 $ |
| SOL | VENTE | 2027-01-02 00:00 | 57.5300 | 58.9690 | 57.5100 | 12 b. | -0.07 R · −1 $ |
| INJ | VENTE | 2027-01-02 00:00 | 4.7020 | 4.8455 | 4.5570 | 12 b. | +0.93 R · 23 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| BNB | achat | 2026-12-31 00:00 | 2026-12-31 16:00 | stop | -1.10 | −42 $ |
| ETH | achat | 2026-12-31 00:00 | 2026-12-31 16:00 | stop | -1.07 | −21 $ |
| UNI | achat | 2026-12-31 00:00 | 2026-12-31 15:00 | stop | -1.10 | −28 $ |
| PEPE | achat | 2026-12-30 23:00 | 2026-12-31 09:00 | stop | -1.10 | −18 $ |
| ENA | achat | 2026-12-31 00:00 | 2026-12-31 06:00 | stop | -1.07 | −14 $ |
| XRP | vente | 2026-12-28 02:00 | 2026-12-29 18:00 | durée (40 bougies) | +3.26 | 83 $ |
| UNI | achat | 2026-12-29 03:00 | 2026-12-29 07:00 | stop | -1.05 | −20 $ |
| INJ | vente | 2026-12-28 01:00 | 2026-12-29 03:00 | stop | -1.13 | −14 $ |
| HBAR | vente | 2026-12-28 07:00 | 2026-12-28 23:00 | stop | -1.13 | −18 $ |
| NEAR | vente | 2026-12-28 05:00 | 2026-12-28 23:00 | stop | -1.08 | −14 $ |

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : l'ancien système 15 min (beaucoup de trades courts). Aucun des 1 470 réglages 15 min ne passe la vérification (docs/M15_GRILLE.md), ni la version « hybride » à sortie lente (docs/M15_HYBRIDE.md). Vérifié à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 %. Sans règle de première cassure depuis le 14/12/2026 : environ 30 % de trades en plus pour un résultat à peu près identique (docs/PREMIERE_CASSURE_RETEST.md). Suivie pour l'animation, avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 992 $** | **71 $** | 9 922 $ | -0.1 % | 1.9 % | 52 | 42 % |

**Positions ouvertes (1)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| ENJ | ACHAT | 2027-01-02 09:30 | 0.01982 | 0.01828 | 0.01918 | 14 b. | -0.45 R · −11 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| QNT | achat | 2027-01-01 17:15 | 2027-01-02 01:30 | stop | -1.09 | −27 $ |
| HYPE | achat | 2027-01-01 13:15 | 2027-01-01 21:15 | stop | -1.14 | −28 $ |
| ADA | achat | 2026-12-31 00:15 | 2026-12-31 15:45 | retour à la moyenne des bandes | -0.64 | −16 $ |
| UNI | achat | 2026-12-30 22:00 | 2026-12-31 15:45 | retour à la moyenne des bandes | -0.60 | −15 $ |
| PEPE | achat | 2026-12-30 23:45 | 2026-12-31 08:00 | stop | -1.11 | −28 $ |
| TAO | vente | 2026-12-30 06:00 | 2026-12-31 02:15 | durée (81 bougies) | +0.65 | 16 $ |
| COW | achat | 2026-12-30 05:00 | 2026-12-31 01:15 | durée (81 bougies) | +3.08 | 77 $ |
| SUI | vente | 2026-12-30 19:15 | 2026-12-30 22:00 | stop | -1.12 | −28 $ |
| PENGU | achat | 2026-12-30 07:30 | 2026-12-30 12:45 | stop | -1.05 | −26 $ |
| BANANA | achat | 2026-12-29 12:30 | 2026-12-30 08:45 | durée (81 bougies) | +3.39 | 84 $ |

## Variantes en test (même signaux, autre taille de position)

| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |
|---|---|---|---|---|---|---|
| 4h foule | **9 693 $** | -3.1 % | 3.1 % | 6 | 3 | Stratégie 4h |
| 1h foule | **9 945 $** | -0.5 % | 1.0 % | 3 | 0 | Stratégie 1h |
| 4h + 1h fraîcheur | **9 732 $** | -2.7 % | 2.7 % | 9 | 3 | Stratégie 4h |

## Sans garde-fou (BTC)

Quand BTC a clôturé au-delà de sa bande dans les 24 dernières heures, ou s'en approche à moins de 1 ATR (mêmes réglages de bandes que la stratégie), toute cassure d'une crypto du top dans le même sens est prise sans aucun filtre. S'y ajoutent tous les signaux des stratégies 4h, 1h, 1h expérimentale, 15m expérimental. En direct seulement : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de 20 min) ; un signal manqué n'est jamais rattrapé. Positions illimitées, levier ×3 au plus, risque de la stratégie d'origine, mêmes stops et sorties. Aucune protection automatique : bouton « Sortir tous les trades sans garde-fou ». Demandé le 15/12/2026, en direct depuis le 15/12/2026 à 10h28 (heure de Paris). NON VALIDÉ : dans les tests (docs/SANS_GARDE_FOU.md), sans limite de places la pire baisse monte à 45-64 % ; c'est l'utilisateur qui joue le rôle de garde-fou.

| Total | Résultat | Pire baisse | Trades terminés | Ouvertes |
|---|---|---|---|---|
| **8 643 $** | -13.6 % | 15.7 % | 158 | 21 |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. ZEC · 4. SOL · 5. XRP · 6. NEAR · 7. BNB · 8. HYPE · 9. ENA · 10. DOGE · 11. UNI · 12. TRX · 13. PEPE · 14. ADA · 15. SUI · 16. PUMP · 17. LINK · 18. AVAX · 19. WLD · 20. QNT · 21. TAO · 22. AAVE · 23. LTC · 24. BICO · 25. INJ · 26. AVNT · 27. ENJ · 28. PNUT · 29. TURBO · 30. ZRO


Écartées : STRK (corrélation BTC 0.21), BANANA (corrélation BTC 0.22), RWUSD (corrélation BTC 0.04), HOME (corrélation BTC 0.16), ALGO (corrélation BTC 0.22), RED (corrélation BTC 0.29).
