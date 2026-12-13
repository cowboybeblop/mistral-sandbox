# Autocritique de la stratégie 1h (sans le 4h)

Base : bandes 260 × 2,9 (même durée que 65 × 2,9 en 4h) + cassure franche + anti-épuisement + vraie cassure, sortie à la moyenne ou après 160 bougies 1h. 100 trades regardés sur juillet 2024 → décembre 2025 (40 gagnants, 60 perdants). BTC + top 30 de chaque année, frais OKX. Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3. Script : `study/autocritique_1h_test.js`.

## Ce que montrent les 100 graphiques 1h

- **Gagnants :** cassure d’un long range plat (bandes 260 horizontales), puis tendance régulière pendant plusieurs jours. Presque tous sortent à la limite de 160 bougies.
- **Perdants :**
  - **type 1, stop trop serré pour le bruit 1h :** 1,1 à 2,5 % du prix, touché en 1 à 10 heures ;
  - **type 2, achat trop tard** après une grosse montée ;
  - **type 3, vente après une chute déjà brutale**, puis rebond ;
  - **type 4, trade qui stagne** 60 à 150 heures avant de toucher le stop.

## Ce qui tient sur les périodes non regardées

- **Volume de la bougie de cassure supérieur à 2 fois la moyenne des 24 dernières heures :** il améliore les trois périodes (+0,28 / +0,08 / +0,19 R → +0,41 / +0,15 / +0,36 R).
- **Stop plus large (2 ATR au lieu de 0,5) :** il réduit fortement la pire baisse (50 % → 31 %) et améliore 2026.
- **Les deux ensemble** (stratégie « ★ 1h » du logiciel) : +0,42 R avant juillet 2024, −0,02 R sur juillet 2024 → décembre 2025, +0,50 R en 2026. En portefeuille : **+60 % depuis juillet 2024 (pire baisse 23 %)** et **+70 % en 2026 (pire baisse 11 %)**, contre +29 % et 50 % de baisse pour la base 1h.
- **Ne tiennent pas :** sortie si le trade stagne (elle coupe des gagnants), filtres d’extension (effet minime), heure de la journée (incohérente : séance américaine excellente avant 2024, perdante en 2026).

**Conclusion :** la 1h améliorée devient correcte, surtout en 2026, mais elle reste derrière la 4h sur l’ensemble (+140 % depuis juillet 2024, pire baisse 24 %). Elle peut servir de **seconde stratégie** à côté de la 4h, à tester ensemble en portefeuille.

| Règle | Avant juillet 2024 (non regardé) | Juillet 2024 → déc. 2025 (regardé) | 2026 (non regardé) | Portefeuille juillet 2024 → nov. 2026 | Portefeuille 2026 |
|---|---|---|---|---|---|
| Base 1h (260 × 2,9 + 3 filtres, 160 bougies) | +0.28 <small>(t 2.1, 1111)</small> | +0.08 <small>(t 0.5, 379)</small> | +0.19 <small>(t 0.9, 215)</small> | +29 % · baisse 50 % | +30 % · baisse 22 % |
| Type 1 : stop plus large (1 ATR au lieu de 0,5) | +0.27 <small>(t 2.4, 1090)</small> | +0.04 <small>(t 0.2, 372)</small> | +0.27 <small>(t 1.4, 210)</small> | +58 % · baisse 37 % | +44 % · baisse 21 % |
| Type 1 : stop plus large (1,5 ATR) | +0.25 <small>(t 2.5, 1070)</small> | +0.01 <small>(t 0.1, 368)</small> | +0.29 <small>(t 1.7, 206)</small> | +58 % · baisse 32 % | +45 % · baisse 17 % |
| Type 1 : stop plus large (2 ATR) | +0.27 <small>(t 3.0, 1047)</small> | -0.01 <small>(t -0.1, 365)</small> | +0.30 <small>(t 2.0, 203)</small> | +49 % · baisse 31 % | +50 % · baisse 15 % |
| Types 2-3 : prix à moins de 15 ATR de l’EMA 800 (≈ EMA 200 en 4h) | +0.23 <small>(t 1.6, 1014)</small> | +0.11 <small>(t 0.6, 359)</small> | +0.17 <small>(t 0.8, 205)</small> | +32 % · baisse 46 % | +28 % · baisse 22 % |
| Types 2-3 : le prix n’a pas déjà fait plus de 8 ATR sur 24 bougies | +0.27 <small>(t 2.1, 1095)</small> | +0.11 <small>(t 0.6, 368)</small> | +0.19 <small>(t 0.9, 210)</small> | +40 % · baisse 48 % | +33 % · baisse 21 % |
| Type 4 : sortie si pas à +0,5 R après 48 bougies | +0.22 <small>(t 1.8, 1116)</small> | +0.05 <small>(t 0.3, 381)</small> | +0.13 <small>(t 0.7, 215)</small> | +6 % · baisse 47 % | +14 % · baisse 21 % |
| Type 4 : sortie si pas à +0,5 R après 72 bougies | +0.28 <small>(t 2.1, 1114)</small> | +0.03 <small>(t 0.1, 381)</small> | +0.10 <small>(t 0.5, 215)</small> | +1 % · baisse 48 % | +12 % · baisse 26 % |
| Heure : entrée pendant la séance américaine (13-21 h UTC) | +0.52 <small>(t 1.9, 428)</small> | +0.12 <small>(t 0.4, 187)</small> | -0.26 <small>(t -1.1, 106)</small> | -36 % · baisse 43 % | -16 % · baisse 32 % |
| Heure : entrée hors séance asiatique (après 7 h UTC) | +0.31 <small>(t 1.9, 792)</small> | +0.04 <small>(t 0.2, 285)</small> | +0.18 <small>(t 0.7, 163)</small> | -14 % · baisse 55 % | +24 % · baisse 23 % |
| Volume : bougie de cassure > 2 × la moyenne 24 h | +0.41 <small>(t 2.1, 638)</small> | +0.15 <small>(t 0.6, 219)</small> | +0.36 <small>(t 1.3, 154)</small> | +49 % · baisse 28 % | +43 % · baisse 17 % |
| **Volume > 2 × + stop 1,5 ATR** | +0.40 <small>(t 2.8, 625)</small> | +0.01 <small>(t 0.1, 217)</small> | +0.47 <small>(t 2.3, 148)</small> | +52 % · baisse 22 % | +57 % · baisse 14 % |
| **Volume > 2 × + stop 2 ATR** | +0.42 <small>(t 3.3, 614)</small> | -0.02 <small>(t -0.1, 216)</small> | +0.50 <small>(t 2.7, 145)</small> | +60 % · baisse 23 % | +70 % · baisse 11 % |
