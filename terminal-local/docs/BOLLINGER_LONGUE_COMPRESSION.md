# Longues compressions puis cassure : confirmation sur des cryptos jamais testées

Cryptos d’origine (où la piste a été trouvée) : BTCUSDT, ETHUSDT, SOLUSDT, BNBUSDT, XRPUSDT, ADAUSDT. **Nouvelles cryptos (test hors échantillon)** : ATOMUSDT*, AVAXUSDT, BCHUSDT*, DOGEUSDT, DOTUSDT, ETCUSDT*, FILUSDT, LINKUSDT, LTCUSDT, NEARUSDT, TRXUSDT, UNIUSDT*, XLMUSDT* (* moins de 50 M$ par jour : frais 0,1 % par côté ; sinon 0,05 %). Bandes 20 × 2, 4h, archives Binance spot 2019-2026. Script : `study/bollinger_longue_compression.js`.

Règle : 1re clôture hors des bandes alors que leur largeur est restée dans les 20 % les plus serrées de ses 250 dernières valeurs pendant au moins N bougies. Entrée à cette clôture, stop initial de l’autre côté de la bougie + 0,5 ATR (= 1 R). Sortie « moyenne » : clôture de l’autre côté de la moyenne des bandes (40 bougies max). Sortie « courir » : stop suiveur à 3 ATR de la meilleure clôture (100 bougies max). Un trade à la fois par crypto, frais compris.

## En bref

1. **La piste se confirme sur 13 cryptos jamais utilisées.** Les cassures après au moins 20 bougies de bandes serrées font +0,28 R par trade avant juillet 2024 et +0,25 R après (sortie à la moyenne), ou +0,49 puis +0,39 R en laissant courir. Les cassures ordinaires des mêmes cryptos ne font que +0,08 et +0,06 R. En laissant courir, 12 cryptos sur 13 sont positives.
2. **« Surtout vers le haut » ne se confirme pas.** Sur les nouvelles cryptos, les achats ne marchent qu’après 2024 et les ventes qu’avant. C’est le climat du marché (haussier ou baissier), pas une règle stable : on garde les deux sens.
3. **20 bougies est le bon seuil.** À 10 bougies, l’effet est faible et le portefeuille perd après 2024. À 30 bougies, il reste positif mais avec trop peu de cas pour être fiable.
4. **En portefeuille (19 cryptos, 4h), « laisser courir » donne la courbe la plus régulière** : +606 % avant juillet 2024 et +42 % après, pire baisse 24 à 28 %. Toutes les années sont positives sauf 2025 (−9 %). La zone 65 × 2,9 avec sortie à la moyenne est aussi très solide (positive chaque année de 2018 à 2026 sur ces 19 cryptos, dont 13 jamais utilisées pour la choisir). **La continuation d’origine 20 × 2,5 sur toutes les cassures perd en 2022, 2023, 2025 et 2026 : c’est elle qui rend la stratégie perdante après 2024.**

Limites : les cryptos choisies sont toujours cotées en 2026 (biais du survivant). Le levier, le financement et le glissement sur les gros mouvements ne sont pas comptés. Il y a environ 30 à 90 trades par an sur 19 cryptos, donc une année peut être mauvaise par hasard.

## 1. Espérance par trade

| Cryptos | Règle | Sortie moyenne : avant 2024-07 | après | Sortie courir : avant | après |
|---|---|---|---|---|---|
| Origine | Toutes les cassures (témoin) | +0.19 R (t 4.3, 2344) | +0.08 R (t 1.4, 1210) | +0.24 R (t 3.8, 1793) | +0.11 R (t 1.6, 926) |
| Origine | Compression ≥ 10 bougies | +0.40 R (t 3.8, 570) | +0.19 R (t 1.3, 255) | +0.46 R (t 3.5, 514) | +0.05 R (t 0.4, 224) |
| Origine | **Compression ≥ 20 bougies** | +0.46 R (t 2.7, 235) | +0.88 R (t 2.5, 95) | +0.63 R (t 3.1, 226) | +0.54 R (t 1.9, 87) |
| Origine | Compression ≥ 30 bougies | +0.25 R (t 1.2, 74) | +1.49 R (t 2.4, 35) | +0.43 R (t 1.4, 72) | +1.23 R (t 2.3, 34) |
| Origine | ≥ 20 bougies, achats seulement | +0.87 R (t 2.6, 106) | +1.47 R (t 3.0, 63) | +1.20 R (t 3.1, 103) | +1.26 R (t 2.7, 59) |
| Origine | ≥ 20 bougies, ventes seulement | +0.16 R (t 1.2, 131) | -0.29 R (t -1.4, 32) | +0.27 R (t 1.3, 128) | -0.36 R (t -1.9, 31) |
| **Nouvelles** | Toutes les cassures (témoin) | +0.08 R (t 2.4, 4836) | +0.06 R (t 1.6, 2612) | +0.07 R (t 1.9, 3735) | +0.08 R (t 1.4, 2004) |
| **Nouvelles** | Compression ≥ 10 bougies | +0.17 R (t 2.5, 1144) | +0.17 R (t 2.0, 568) | +0.26 R (t 3.6, 1000) | +0.18 R (t 1.8, 505) |
| **Nouvelles** | **Compression ≥ 20 bougies** | +0.28 R (t 2.3, 398) | +0.25 R (t 1.8, 190) | +0.49 R (t 3.4, 380) | +0.39 R (t 2.1, 182) |
| **Nouvelles** | Compression ≥ 30 bougies | +0.42 R (t 1.7, 144) | +0.18 R (t 0.7, 61) | +0.65 R (t 2.3, 142) | +0.45 R (t 1.2, 58) |
| **Nouvelles** | ≥ 20 bougies, achats seulement | +0.15 R (t 0.8, 205) | +0.59 R (t 2.6, 99) | +0.34 R (t 1.5, 203) | +0.49 R (t 1.8, 97) |
| **Nouvelles** | ≥ 20 bougies, ventes seulement | +0.42 R (t 2.8, 194) | -0.11 R (t -0.8, 91) | +0.58 R (t 3.4, 185) | +0.30 R (t 1.1, 87) |
| Toutes | Toutes les cassures (témoin) | +0.12 R (t 4.3, 7180) | +0.06 R (t 2.1, 3822) | +0.13 R (t 3.8, 5528) | +0.09 R (t 2.0, 2930) |
| Toutes | Compression ≥ 10 bougies | +0.25 R (t 4.3, 1714) | +0.18 R (t 2.4, 823) | +0.33 R (t 5.0, 1514) | +0.14 R (t 1.7, 729) |
| Toutes | **Compression ≥ 20 bougies** | +0.35 R (t 3.5, 633) | +0.46 R (t 3.1, 285) | +0.54 R (t 4.6, 606) | +0.44 R (t 2.8, 269) |
| Toutes | Compression ≥ 30 bougies | +0.36 R (t 2.1, 218) | +0.66 R (t 2.3, 96) | +0.58 R (t 2.6, 214) | +0.74 R (t 2.4, 92) |
| Toutes | ≥ 20 bougies, achats seulement | +0.39 R (t 2.3, 311) | +0.93 R (t 3.9, 162) | +0.63 R (t 3.2, 306) | +0.78 R (t 3.2, 156) |
| Toutes | ≥ 20 bougies, ventes seulement | +0.31 R (t 3.0, 325) | -0.16 R (t -1.3, 123) | +0.46 R (t 3.4, 313) | +0.12 R (t 0.6, 118) |

## 2. Chaque nouvelle crypto (compression ≥ 20 bougies)

| Crypto | Sortie moyenne | Sortie courir | Témoin : toutes les cassures (moyenne) |
|---|---|---|---|
| ATOMUSDT | -0.05 R (t -0.3, 50) | +0.22 R (t 0.7, 48) | -0.05 R (t -0.9, 642) |
| AVAXUSDT | +0.12 R (t 0.6, 35) | +0.28 R (t 1.0, 34) | +0.12 R (t 1.3, 472) |
| BCHUSDT | -0.06 R (t -0.2, 45) | -0.01 R (t -0.0, 42) | +0.01 R (t 0.1, 589) |
| DOGEUSDT | +0.73 R (t 1.4, 58) | +0.76 R (t 1.6, 51) | +0.34 R (t 2.1, 581) |
| DOTUSDT | -0.01 R (t -0.0, 28) | +0.38 R (t 1.1, 28) | +0.05 R (t 0.7, 509) |
| ETCUSDT | +0.56 R (t 1.3, 56) | +0.34 R (t 1.0, 55) | +0.14 R (t 1.2, 646) |
| FILUSDT | +0.55 R (t 1.8, 37) | +2.23 R (t 2.6, 36) | +0.17 R (t 1.8, 464) |
| LINKUSDT | +0.25 R (t 0.7, 42) | +0.30 R (t 0.6, 40) | +0.11 R (t 1.5, 635) |
| LTCUSDT | +0.07 R (t 0.3, 55) | +0.12 R (t 0.4, 51) | -0.01 R (t -0.1, 643) |
| NEARUSDT | +0.46 R (t 1.4, 33) | +0.80 R (t 1.6, 33) | +0.10 R (t 1.2, 489) |
| TRXUSDT | +0.17 R (t 0.6, 67) | +0.18 R (t 0.6, 66) | -0.01 R (t -0.2, 648) |
| UNIUSDT | +0.51 R (t 1.4, 29) | +0.43 R (t 1.3, 29) | -0.07 R (t -1.1, 516) |
| XLMUSDT | +0.20 R (t 0.9, 53) | +0.37 R (t 1.3, 49) | +0.09 R (t 1.0, 614) |

Positives : 10 / 13 avec la sortie à la moyenne, 12 / 13 en laissant courir.

## 3. Portefeuille sur les 19 cryptos en 4h

Capital 10 000 $, risque 1 % par trade, levier max 5, 4 positions simultanées max. Chaque ligne est simulée séparément sur chaque période (le capital repart de 10 000 $).

| Stratégie | Avant juillet 2024 | Après juillet 2024 |
|---|---|---|
| Continuation actuelle 20 × 2,5, sortie moyenne (toutes les cassures) | 2217 trades · +0.05 R (t 1.2) · +70 % · pire baisse 71 % | 1010 trades · +0.07 R (t 0.8) · +13 % · pire baisse 54 % |
| Zone 65 × 2,9, sortie moyenne | 945 trades · +0.31 R (t 3.7) · +1027 % · pire baisse 39 % | 384 trades · +0.16 R (t 1.4) · +59 % · pire baisse 26 % |
| **Longue compression ≥ 20 b., 20 × 2, sortie moyenne** | 544 trades · +0.23 R (t 2.2) · +192 % · pire baisse 21 % | 222 trades · +0.25 R (t 1.5) · +45 % · pire baisse 27 % |
| **Longue compression ≥ 20 b., 20 × 2, laisser courir** | 499 trades · +0.47 R (t 3.5) · +606 % · pire baisse 28 % | 201 trades · +0.22 R (t 1.3) · +42 % · pire baisse 24 % |
| Longue compression ≥ 10 b., 20 × 2, laisser courir | 1036 trades · +0.20 R (t 2.7) · +412 % · pire baisse 55 % | 453 trades · -0.08 R (t -1.1) · -35 % · pire baisse 54 % |

**Résultat par année (simulation continue sur toute la période)**

| Stratégie | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|---|---|---|
| Continuation actuelle 20 × 2,5, sortie moyenne (toutes les cassures) | +94 % (77) | +11 % (292) | +45 % (378) | +40 % (402) | -32 % (399) | -41 % (453) | +53 % (423) | -20 % (392) | -11 % (411) |
| Zone 65 × 2,9, sortie moyenne | +17 % (30) | +19 % (118) | +75 % (153) | +122 % (208) | +14 % (167) | +52 % (186) | +39 % (166) | +5 % (147) | +30 % (154) |
| **Longue compression ≥ 20 b., 20 × 2, sortie moyenne** | +21 % (16) | +26 % (61) | +38 % (90) | +3 % (120) | +12 % (112) | +24 % (99) | +1 % (89) | -11 % (92) | +59 % (87) |
| **Longue compression ≥ 20 b., 20 × 2, laisser courir** | +44 % (16) | +29 % (58) | +47 % (81) | +52 % (109) | +14 % (99) | +20 % (95) | +26 % (82) | -9 % (88) | +54 % (72) |
| Longue compression ≥ 10 b., 20 × 2, laisser courir | +89 % (37) | +38 % (111) | +45 % (160) | +47 % (210) | +1 % (192) | -24 % (213) | +18 % (209) | -19 % (186) | -18 % (171) |
