# Bot de trading fictif — rapport

**Dernier passage : 2026-12-31 01:18 UTC** · démarré le 2026-12-13 16:00 UTC · 1598 passage(s). Aucun ordre réel : simulation avec les prix réels de Binance. Chaque stratégie a son propre portefeuille de 10 000 $ (risque 0.75 %, 5 positions max, levier max 3, wallet saver 10 %, frais OKX).

## Stratégie 4h

Bollinger 65 × 2.9 en 4h, sortie à la moyenne (40 bougies max), stop 0.5 ATR, filtres cassure franche, anti-épuisement, vraie cassure, première cassure (25 b.).

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **9 807 $** | **10 $** | 9 797 $ | -1.9 % | 2.3 % | 4 | 25 % |

**Positions ouvertes (1)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| LTC | VENTE | 2026-12-28 16:00 | 39.2100 | 40.6219 | 40.1900 | 13 b. | -0.77 R · −57 $ |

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
| **10 053 $** | **13 $** | 10 039 $ | +0.5 % | 0.8 % | 2 | 50 % |

**Positions ouvertes (1)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| PENGU | ACHAT | 2026-12-30 06:00 | 0.003606 | 0.003370 | 0.003663 | 18 b. | +0.20 R · 15 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| UNI | achat | 2026-12-18 19:00 | 2026-12-25 11:00 | durée (160 bougies) | +1.55 | 115 $ |
| HYPE | achat | 2026-12-17 01:00 | 2026-12-17 23:00 | stop | -1.04 | −78 $ |

## Stratégie 1h expérimentale

V7 normale · Risque de base de 0,25 % ajusté selon le score de continuation, les cinq derniers signaux, BTC sur 130 h et 24 h et l’extension journalière 1,618. Sortie si la perte dépasse 0,5 R à la quatrième clôture. Cinq places, 40 bougies maximum. Les positions antérieures conservent leurs règles. Les statistiques incluent l’historique des versions précédentes..

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 323 $** | **79 $** | 10 243 $ | +3.2 % | 3.8 % | 25 | 32 % |

**Positions ouvertes (5)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| PEPE | ACHAT | 2026-12-30 23:00 | 0.000003980 | 0.000003874 | 0.000004050 | 1 b. | +0.56 R · 9 $ |
| ETH | ACHAT | 2026-12-31 00:00 | 1636.5 | 1587.0 | 1636.5 | 0 b. | -0.07 R · −1 $ |
| BNB | ACHAT | 2026-12-31 00:00 | 471.6000 | 461.5207 | 471.6000 | 0 b. | -0.10 R · −4 $ |
| ENA | ACHAT | 2026-12-31 00:00 | 0.1311 | 0.1271 | 0.1311 | 0 b. | -0.07 R · −1 $ |
| UNI | ACHAT | 2026-12-31 00:00 | 5.0080 | 4.8759 | 5.0080 | 0 b. | -0.10 R · −3 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| XRP | vente | 2026-12-28 02:00 | 2026-12-29 18:00 | durée (40 bougies) | +3.26 | 83 $ |
| UNI | achat | 2026-12-29 03:00 | 2026-12-29 07:00 | stop | -1.05 | −20 $ |
| INJ | vente | 2026-12-28 01:00 | 2026-12-29 03:00 | stop | -1.13 | −14 $ |
| HBAR | vente | 2026-12-28 07:00 | 2026-12-28 23:00 | stop | -1.13 | −18 $ |
| NEAR | vente | 2026-12-28 05:00 | 2026-12-28 23:00 | stop | -1.08 | −14 $ |
| TAO | achat | 2026-12-26 13:00 | 2026-12-28 05:00 | durée (40 bougies) | -0.17 | −2 $ |
| VTHO | achat | 2026-12-24 15:00 | 2026-12-24 19:00 | stop | -1.14 | −37 $ |
| HBAR | achat | 2026-12-24 14:00 | 2026-12-24 19:00 | V7 · perte supérieure à 0,5 R après 4 h | -0.67 | −9 $ |
| INJ | achat | 2026-12-24 08:00 | 2026-12-24 18:00 | stop | -1.09 | −35 $ |
| WLD | achat | 2026-12-23 17:00 | 2026-12-23 22:00 | V7 · perte supérieure à 0,5 R après 4 h | -0.73 | −19 $ |

## Stratégie 15m expérimental

Bollinger 130 × 2.9 en 15m, sortie à la moyenne (81 bougies max), stop 2 ATR, filtres cassure franche, anti-épuisement, vraie cassure, volume ≥ 2 ×, risque 0.25 % par trade. EXPÉRIMENTALE, PERDANTE ATTENDUE : l'ancien système 15 min (beaucoup de trades courts). Aucun des 1 470 réglages 15 min ne passe la vérification (docs/M15_GRILLE.md), ni la version « hybride » à sortie lente (docs/M15_HYBRIDE.md). Vérifié à −36 % sur 2024-2025 et −37 % en 2026 au risque de 0,75 %. Sans règle de première cassure depuis le 14/12/2026 : environ 30 % de trades en plus pour un résultat à peu près identique (docs/PREMIERE_CASSURE_RETEST.md). Suivie pour l'animation, avec un risque réduit.

| Total | dont wallet saver | Capital de trading | Résultat | Pire baisse | Trades terminés | Gagnants |
|---|---|---|---|---|---|---|
| **10 194 $** | **76 $** | 10 119 $ | +1.9 % | 1.6 % | 44 | 45 % |

**Positions ouvertes (5)**

| Crypto | Sens | Entrée (UTC) | Prix d’entrée | Stop | Dernier prix | Depuis | Latent |
|---|---|---|---|---|---|---|---|
| COW | ACHAT | 2026-12-30 05:00 | 0.1168 | 0.1137 | 0.1278 | 80 b. | +3.40 R · 85 $ |
| TAO | VENTE | 2026-12-30 06:00 | 166.5000 | 178.5190 | 160.5000 | 76 b. | +0.47 R · 12 $ |
| UNI | ACHAT | 2026-12-30 22:00 | 4.9420 | 4.7619 | 5.0430 | 12 b. | +0.49 R · 12 $ |
| PEPE | ACHAT | 2026-12-30 23:45 | 0.000003980 | 0.000003883 | 0.000004060 | 5 b. | +0.72 R · 18 $ |
| ADA | ACHAT | 2026-12-31 00:15 | 0.1280 | 0.1245 | 0.1308 | 3 b. | +0.70 R · 18 $ |

**10 derniers trades terminés**

| Crypto | Sens | Entrée | Sortie | Raison | R | Résultat |
|---|---|---|---|---|---|---|
| SUI | vente | 2026-12-30 19:15 | 2026-12-30 22:00 | stop | -1.12 | −28 $ |
| PENGU | achat | 2026-12-30 07:30 | 2026-12-30 12:45 | stop | -1.05 | −26 $ |
| BANANA | achat | 2026-12-29 12:30 | 2026-12-30 08:45 | durée (81 bougies) | +3.39 | 84 $ |
| NEAR | vente | 2026-12-28 04:30 | 2026-12-28 21:15 | retour à la moyenne des bandes | -0.37 | −9 $ |
| XPL | vente | 2026-12-27 23:15 | 2026-12-28 19:30 | durée (81 bougies) | +0.42 | 10 $ |
| TRUMP | vente | 2026-12-27 22:30 | 2026-12-28 18:45 | durée (81 bougies) | +0.06 | 1 $ |
| INJ | vente | 2026-12-27 22:30 | 2026-12-28 18:45 | durée (81 bougies) | +1.57 | 39 $ |
| XRP | vente | 2026-12-27 22:30 | 2026-12-28 18:45 | durée (81 bougies) | +2.81 | 69 $ |
| AAVE | achat | 2026-12-27 18:00 | 2026-12-27 21:15 | stop | -1.15 | −28 $ |
| TAO | achat | 2026-12-26 19:00 | 2026-12-27 15:15 | durée (81 bougies) | +0.02 | 0 $ |

## Variantes en test (même signaux, autre taille de position)

| Variante | Total | Résultat | Pire baisse | Trades terminés | Ouvertes | À comparer avec |
|---|---|---|---|---|---|---|
| 4h foule | **9 834 $** | -1.7 % | 2.6 % | 4 | 1 | Stratégie 4h |
| 1h foule | **10 070 $** | +0.7 % | 1.0 % | 2 | 1 | Stratégie 1h |
| 4h + 1h fraîcheur | **9 843 $** | -1.6 % | 2.1 % | 6 | 2 | Stratégie 4h |

## Sans garde-fou (BTC)

Quand BTC a clôturé au-delà de sa bande dans les 24 dernières heures, ou s'en approche à moins de 1 ATR (mêmes réglages de bandes que la stratégie), toute cassure d'une crypto du top dans le même sens est prise sans aucun filtre. S'y ajoutent tous les signaux des stratégies 4h, 1h, 1h expérimentale, 15m expérimental. En direct seulement : un trade n'est pris qu'au passage du bot qui suit la clôture de sa bougie de signal (moins de 20 min) ; un signal manqué n'est jamais rattrapé. Positions illimitées, levier ×3 au plus, risque de la stratégie d'origine, mêmes stops et sorties. Aucune protection automatique : bouton « Sortir tous les trades sans garde-fou ». Demandé le 15/12/2026, en direct depuis le 15/12/2026 à 10h28 (heure de Paris). NON VALIDÉ : dans les tests (docs/SANS_GARDE_FOU.md), sans limite de places la pire baisse monte à 45-64 % ; c'est l'utilisateur qui joue le rôle de garde-fou.

| Total | Résultat | Pire baisse | Trades terminés | Ouvertes |
|---|---|---|---|---|
| **9 246 $** | -7.5 % | 11.4 % | 123 | 30 |

## Cryptos suivies (top 30 du moment)

1. BTC · 2. ETH · 3. ZEC · 4. SOL · 5. NEAR · 6. XRP · 7. HYPE · 8. TAO · 9. BNB · 10. ENA · 11. RED · 12. UNI · 13. DOGE · 14. SUI · 15. PEPE · 16. PUMP · 17. ADA · 18. TRX · 19. WLD · 20. ENJ · 21. DASH · 22. LINK · 23. LTC · 24. ZAMA · 25. AAVE · 26. SUPER · 27. CETUS · 28. AVAX · 29. COW · 30. ARKM


Écartées : STRK (corrélation BTC 0.06), BANANA (corrélation BTC 0.27), HOME (corrélation BTC 0.16), ALGO (corrélation BTC 0.03).
