# Gestion du risque de la stratégie initiale, depuis juillet 2024

Stratégie Bollinger 65 × 2,9 (sortie à la moyenne), 4h, **BTC + top 30 de chaque année**, frais OKX (taker 0,10 % + glissement). Capital de départ 10 000 $ le 1er juillet 2024, jusqu’à fin novembre 2026. 1202 signaux. 1170 réglages testés. Script : `study/risque_2024.js`.

Espérance par trade sur la période : 0.18 R. Stop médian : 6.0 % du prix.

« Score prudent » = croissance (en log) ÷ pire baisse : récompense ce qui monte sans grosses chutes. « 1re moitié » = juillet 2024 → juin 2025, « 2e moitié » = juillet 2025 → novembre 2026 (chacune repart de 10 000 $).

## En bref

- **Depuis juillet 2024, la stratégie gagne +0,18 R par trade en moyenne, mais pas régulièrement.** La 1re année (juillet 2024 → juin 2025) est à peu près plate, voire perdante avec beaucoup de risque. Toute la progression vient de la 2e moitié. Un bon réglage doit donc surtout **survivre à une mauvaise année**.
- **Le réglage qui compte le plus, c’est le risque par trade.**
  - 0,25 % : +19 %, baisse max 9 % ;
  - 0,5 % : +37 %, baisse 18 % ;
  - 0,75 % : +54 %, baisse 26 % ;
  - 1 % : +67 %, baisse 33 % ;
  - au-delà de 1,5 %, on gagne à peine plus (+85 %) mais la baisse dépasse 45 %, et la 1re année finit en perte.
- **Positions simultanées : 5 est le bon chiffre.** Avec 1 ou 2, on rate les meilleurs trades (résultat à peu près nul). Avec 8 à 12, les baisses augmentent beaucoup, car les cryptos chutent ensemble.
- **« X % du portefeuille par position » est moins bon que « X % de risque par trade ».** Une part fixe ignore la distance du stop : les positions au stop large font perdre beaucoup plus. La meilleure part fixe (20 %, 5 positions) fait +19 % pour 44 % de baisse, contre +54 % pour 26 % de baisse avec 0,75 % de risque.
- **Le levier n’apporte rien au-delà de 2** : à 1 % de risque, levier 1 = +47 %, levier 2 à 10 = +67 %, à l’identique. Les stops font environ 6 %, donc les positions sont petites.
- **Le wallet saver** réduit un peu la pire baisse (33 % → 27 % avec 25 %) et met de l’argent à l’abri (7 530 $), au prix d’un total un peu plus faible.

**Réglage conseillé :** **risque 0,75 % par trade, 5 positions max, levier max 3, wallet saver 10 %** (+54 % environ, baisse max 26 %). Version prudente : 0,5 % de risque (+37 %, baisse 18 %). Version offensive : 1 % (+67 %, baisse 33 %). Ne pas dépasser 1 %.

## Les 15 meilleurs réglages, score prudent

| # | Taille | Positions max | Levier max | Wallet saver | Résultat 2024-07 → 2026-11 | Dans le wallet saver | 1re moitié | 2e moitié |
|---|---|---|---|---|---|---|---|---|
| 1 | risque 0,25 % / trade | 5 | 1 | 0 % | **+19 % · baisse 9 %** | — | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 2 | risque 0,25 % / trade | 5 | 2 | 0 % | **+19 % · baisse 9 %** | — | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 3 | risque 0,25 % / trade | 5 | 3 | 0 % | **+19 % · baisse 9 %** | — | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 4 | risque 0,25 % / trade | 5 | 5 | 0 % | **+19 % · baisse 9 %** | — | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 5 | risque 0,25 % / trade | 5 | 10 | 0 % | **+19 % · baisse 9 %** | — | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 6 | risque 0,25 % / trade | 5 | 1 | 10 % | **+18 % · baisse 9 %** | 987 $ | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 7 | risque 0,25 % / trade | 5 | 2 | 10 % | **+18 % · baisse 9 %** | 987 $ | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 8 | risque 0,25 % / trade | 5 | 3 | 10 % | **+18 % · baisse 9 %** | 987 $ | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 9 | risque 0,25 % / trade | 5 | 5 | 10 % | **+18 % · baisse 9 %** | 987 $ | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 10 | risque 0,25 % / trade | 5 | 10 | 10 % | **+18 % · baisse 9 %** | 987 $ | +0 % · baisse 9 % | +19 % · baisse 8 % |
| 11 | risque 0,25 % / trade | 5 | 1 | 25 % | **+17 % · baisse 9 %** | 2 305 $ | +0 % · baisse 9 % | +18 % · baisse 7 % |
| 12 | risque 0,25 % / trade | 5 | 2 | 25 % | **+17 % · baisse 9 %** | 2 305 $ | +0 % · baisse 9 % | +18 % · baisse 7 % |
| 13 | risque 0,25 % / trade | 5 | 3 | 25 % | **+17 % · baisse 9 %** | 2 305 $ | +0 % · baisse 9 % | +18 % · baisse 7 % |
| 14 | risque 0,25 % / trade | 5 | 5 | 25 % | **+17 % · baisse 9 %** | 2 305 $ | +0 % · baisse 9 % | +18 % · baisse 7 % |
| 15 | risque 0,25 % / trade | 5 | 10 | 25 % | **+17 % · baisse 9 %** | 2 305 $ | +0 % · baisse 9 % | +18 % · baisse 7 % |

## Les 10 meilleurs par résultat brut (sans tenir compte des baisses)

| # | Taille | Positions max | Levier max | Wallet saver | Résultat 2024-07 → 2026-11 | Dans le wallet saver | 1re moitié | 2e moitié |
|---|---|---|---|---|---|---|---|---|
| 1 | risque 1,5 % / trade | 8 | 5 | 0 % | **+88 % · baisse 61 %** | — | -41 % · baisse 61 % | +218 % · baisse 44 % |
| 2 | risque 1,5 % / trade | 8 | 10 | 0 % | **+88 % · baisse 61 %** | — | -41 % · baisse 61 % | +218 % · baisse 44 % |
| 3 | risque 2 % / trade | 5 | 5 | 0 % | **+87 % · baisse 56 %** | — | -18 % · baisse 56 % | +128 % · baisse 52 % |
| 4 | risque 2 % / trade | 5 | 10 | 0 % | **+86 % · baisse 56 %** | — | -18 % · baisse 56 % | +128 % · baisse 52 % |
| 5 | risque 1 % / trade | 12 | 3 | 0 % | **+86 % · baisse 63 %** | — | -47 % · baisse 63 % | +251 % · baisse 38 % |
| 6 | risque 1,5 % / trade | 5 | 3 | 0 % | **+85 % · baisse 46 %** | — | -11 % · baisse 46 % | +107 % · baisse 41 % |
| 7 | risque 1,5 % / trade | 5 | 5 | 0 % | **+84 % · baisse 46 %** | — | -11 % · baisse 46 % | +106 % · baisse 41 % |
| 8 | risque 1,5 % / trade | 5 | 10 | 0 % | **+84 % · baisse 46 %** | — | -11 % · baisse 46 % | +106 % · baisse 41 % |
| 9 | risque 2 % / trade | 5 | 3 | 0 % | **+84 % · baisse 56 %** | — | -19 % · baisse 56 % | +126 % · baisse 51 % |
| 10 | risque 1 % / trade | 12 | 5 | 0 % | **+84 % · baisse 63 %** | — | -47 % · baisse 63 % | +245 % · baisse 39 % |

## Risque par trade × positions max (levier 3, sans wallet saver)

| Risque | 1 position | 2 | 3 | 5 | 8 | 12 |
|---|---|---|---|---|---|---|
| 0,25 % | -1 % · baisse 5 % | +2 % · baisse 8 % | +10 % · baisse 7 % | +19 % · baisse 9 % | +26 % · baisse 14 % | +32 % · baisse 21 % |
| 0,5 % | -2 % · baisse 11 % | +2 % · baisse 16 % | +18 % · baisse 14 % | +37 % · baisse 18 % | +50 % · baisse 26 % | +59 % · baisse 38 % |
| 0,75 % | -4 % · baisse 16 % | +2 % · baisse 24 % | +24 % · baisse 20 % | +54 % · baisse 26 % | +69 % · baisse 37 % | +77 % · baisse 52 % |
| 1 % | -5 % · baisse 20 % | +1 % · baisse 30 % | +28 % · baisse 26 % | +67 % · baisse 33 % | +83 % · baisse 46 % | +86 % · baisse 63 % |
| 1,5 % | -9 % · baisse 29 % | -4 % · baisse 42 % | +31 % · baisse 37 % | +85 % · baisse 46 % | +82 % · baisse 61 % | +4 % · baisse 74 % |
| 2 % | -14 % · baisse 37 % | -12 % · baisse 52 % | +28 % · baisse 46 % | +84 % · baisse 56 % | +10 % · baisse 72 % | -29 % · baisse 79 % |
| 3 % | -25 % · baisse 51 % | -30 % · baisse 68 % | +2 % · baisse 62 % | +16 % · baisse 70 % | -51 % · baisse 84 % | -52 % · baisse 86 % |

## Part du portefeuille par position × positions max (levier 3, sans wallet saver)

| Part | 1 position | 2 | 3 | 5 | 8 | 12 |
|---|---|---|---|---|---|---|
| 5 % | -3 % · baisse 10 % | -6 % · baisse 14 % | +3 % · baisse 9 % | +10 % · baisse 13 % | +10 % · baisse 20 % | +8 % · baisse 29 % |
| 10 % | -6 % · baisse 18 % | -13 % · baisse 27 % | +3 % · baisse 17 % | +17 % · baisse 25 % | +13 % · baisse 37 % | +4 % · baisse 50 % |
| 20 % | -14 % · baisse 34 % | -27 % · baisse 47 % | -2 % · baisse 32 % | +19 % · baisse 44 % | -1 % · baisse 61 % | -27 % · baisse 77 % |
| 30 % | -23 % · baisse 46 % | -41 % · baisse 62 % | -12 % · baisse 45 % | +7 % · baisse 61 % | -30 % · baisse 77 % | -59 % · baisse 85 % |
| 50 % | -42 % · baisse 66 % | -65 % · baisse 81 % | -42 % · baisse 67 % | -39 % · baisse 85 % | -49 % · baisse 88 % | -49 % · baisse 88 % |
| 100 % | -78 % · baisse 91 % | -95 % · baisse 97 % | -91 % · baisse 96 % | -91 % · baisse 96 % | -91 % · baisse 96 % | -91 % · baisse 96 % |

## Effet du levier max (risque 1 %, 5 positions, sans wallet saver)

| Levier 1 | 2 | 3 | 5 | 10 |
|---|---|---|---|---|
| +47 % · baisse 31 % | +68 % · baisse 33 % | +67 % · baisse 33 % | +67 % · baisse 33 % | +67 % · baisse 33 % |

## Effet du wallet saver (risque 1 %, 5 positions, levier 3)

| Wallet saver | Total | dont à l’abri | Pire baisse |
|---|---|---|---|
| 0 % | 16 724 $ | 0 $ | 33 % |
| 10 % | 15 672 $ | 3 845 $ | 31 % |
| 25 % | 14 508 $ | 7 530 $ | 27 % |
