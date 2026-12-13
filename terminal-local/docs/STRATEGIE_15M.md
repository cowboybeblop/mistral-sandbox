# Stratégies en 15 minutes : Bollinger, stratégies connues et filtres d’indicateurs

Archives Binance spot 15m : BNBUSDT, BTCUSDT, DOGEUSDT, ETHUSDT, SOLUSDT, XRPUSDT, de janvier 2023 à novembre 2026. **Calibration : 2023-2024 ; vérification : 2025-2026.** R = résultat net de frais ÷ risque initial du trade (pour le momentum intrajournalier, ÷ 1 ATR). « pb » = résultat moyen par trade en points de base (0,01 %), frais compris. Script : `study/strategie_15m.js`.

## En bref

**En 15 minutes, aucune stratégie testée ne gagne de façon fiable, ni avec les filtres du logiciel.**

- **Avec des frais de 0,05 % par côté (ordres au marché), les 8 stratégies perdent sur les deux périodes.** Le problème principal, ce sont les frais : un trade 15m rapporte en moyenne quelques centièmes de %, et un aller-retour coûte 0,10 %. Par exemple, le RSI(2) de Connors gagne environ +3,8 pb brut par trade, mais 10 pb de frais le rendent perdant.
- **Avec des ordres limites (0,02 % par côté)**, trois stratégies sont légèrement positives en 2025-2026 (Donchian +0,05 R, Bollinger 65 × 2,9 +0,03 R, cassure de Londres +0,03 R). Mais elles étaient négatives ou nulles en 2023-2024 : rien de solide.
- **L’étude académique (Shen, Urquhart & Wang 2022 : la 1re demi-heure prédit la dernière) ne fonctionne pas** sur 2023-2026 une fois les frais payés.
- **Filtres (tendance 4h, volume, ADX, RSI, MACD, flux acheteur, VWAP, Supertrend, volatilité, sessions, week-end) :** certains rendent les pertes moins lourdes (tendance 4h, Supertrend, volume), mais aucun ne rend une stratégie gagnante. Les 2 meilleurs filtres choisis sur 2023-2024 ne tiennent jamais en 2025-2026.

**Conseil :** rester en 4h. Le 15m ne devient envisageable qu’avec des frais très bas (ordres limites, remises VIP) et une stratégie qui gagne nettement plus que 10 pb brut par trade, ce qu’aucune ne fait ici.

## 1. Les stratégies telles quelles

| Stratégie | Frais 0,05 % par côté : 2023-2024 | 2025-2026 | moyenne par trade | Frais 0,02 % (ordres limites) : 2023-2024 | 2025-2026 | moyenne par trade |
|---|---|---|---|---|---|---|
| Bollinger continuation 20 × 2,5 (sortie à la moyenne) | -0.17 R <small>(t -9.7, 9842)</small> | -0.13 R <small>(t -7.4, 9151)</small> | -12.4 pb | -0.08 R <small>(t -4.5, 9842)</small> | -0.04 R <small>(t -2.2, 9151)</small> | -6.4 pb |
| Bollinger zone 65 × 2,9 | -0.11 R <small>(t -4.0, 4017)</small> | -0.04 R <small>(t -1.3, 3591)</small> | -8.4 pb | -0.04 R <small>(t -1.4, 4017)</small> | +0.03 R <small>(t 1.1, 3591)</small> | -2.4 pb |
| Longue compression (≥ 80 bougies = 20 h), laisser courir | -1.32 R <small>(t -13.3, 10)</small> | -0.07 R <small>(t -0.1, 26)</small> | -6.8 pb | -1.05 R <small>(t -12.0, 10)</small> | +0.24 R <small>(t 0.4, 26)</small> | -0.8 pb |
| Donchian 55 / 20 (« tortues ») | -0.16 R <small>(t -6.0, 6815)</small> | -0.04 R <small>(t -1.4, 6885)</small> | -10.6 pb | -0.07 R <small>(t -2.7, 6815)</small> | +0.05 R <small>(t 1.7, 6885)</small> | -4.6 pb |
| RSI(2) de Connors (retour à la moyenne) | -0.07 R <small>(t -14.1, 8705)</small> | -0.08 R <small>(t -16.5, 8614)</small> | -6.2 pb | -0.01 R <small>(t -1.5, 8705)</small> | -0.02 R <small>(t -3.4, 8614)</small> | -0.2 pb |
| TTM Squeeze | -0.26 R <small>(t -12.2, 7019)</small> | -0.18 R <small>(t -8.3, 6331)</small> | -12.9 pb | -0.13 R <small>(t -6.3, 7019)</small> | -0.06 R <small>(t -2.5, 6331)</small> | -6.9 pb |
| Momentum intrajournalier (Shen et al. 2022) | -0.27 R <small>(t -23.6, 4262)</small> | -0.32 R <small>(t -22.1, 4181)</small> | -9.6 pb | -0.10 R <small>(t -9.1, 4262)</small> | -0.14 R <small>(t -10.0, 4181)</small> | -3.6 pb |
| Cassure de la session asiatique à Londres | -0.05 R <small>(t -1.0, 3303)</small> | -0.03 R <small>(t -1.1, 3431)</small> | -8.3 pb | +0.01 R <small>(t 0.2, 3303)</small> | +0.03 R <small>(t 0.8, 3431)</small> | -2.3 pb |

## 2. Filtres sur « Bollinger continuation 20 × 2,5 (sortie à la moyenne) » (frais 0,05 %)

| Filtre (lu à la bougie d’entrée) | Trades gardés : 2023-2024 | 2025-2026 | Trades écartés : 2023-2024 | 2025-2026 |
|---|---|---|---|---|
| *Aucun* | -0.17 R <small>(t -9.7, 9842)</small> | -0.13 R <small>(t -7.4, 9151)</small> | | |
| Tendance de fond (prix du côté de l’EMA 800 = EMA 50 en 4h) | -0.14 R <small>(t -6.1, 6182)</small> | -0.11 R <small>(t -5.0, 5790)</small> | -0.21 R <small>(t -8.4, 3660)</small> | -0.16 R <small>(t -5.8, 3361)</small> |
| Volume de la bougie > 1,5 × moyenne 20 | -0.14 R <small>(t -7.7, 7821)</small> | -0.10 R <small>(t -5.1, 7146)</small> | -0.26 R <small>(t -6.0, 2021)</small> | -0.23 R <small>(t -6.3, 2005)</small> |
| ADX 14 > 25 (tendance forte) | -0.19 R <small>(t -6.9, 3288)</small> | -0.13 R <small>(t -4.3, 3069)</small> | -0.15 R <small>(t -7.1, 6554)</small> | -0.13 R <small>(t -6.1, 6082)</small> |
| ADX 14 < 20 (pas de tendance) | -0.14 R <small>(t -5.2, 4276)</small> | -0.13 R <small>(t -4.8, 3982)</small> | -0.19 R <small>(t -8.4, 5566)</small> | -0.13 R <small>(t -5.7, 5169)</small> |
| RSI 14 dans le sens (> 50 achat) | -0.17 R <small>(t -9.7, 9838)</small> | -0.13 R <small>(t -7.5, 9139)</small> | -1.11 R <small>(t -10.9, 4)</small> | +0.45 R <small>(t 0.6, 12)</small> |
| MACD (histogramme) dans le sens | -0.16 R <small>(t -9.5, 9586)</small> | -0.13 R <small>(t -7.2, 8859)</small> | -0.23 R <small>(t -2.1, 256)</small> | -0.19 R <small>(t -2.2, 292)</small> |
| Flux acheteur de la bougie dans le sens (> 55 %) | -0.17 R <small>(t -8.4, 6862)</small> | -0.12 R <small>(t -5.7, 6972)</small> | -0.16 R <small>(t -5.0, 2980)</small> | -0.18 R <small>(t -5.1, 2179)</small> |
| Prix du bon côté du VWAP du jour | -0.16 R <small>(t -9.0, 9529)</small> | -0.12 R <small>(t -6.9, 8750)</small> | -0.43 R <small>(t -6.7, 313)</small> | -0.27 R <small>(t -3.2, 401)</small> |
| Supertrend (10, 3) dans le sens | -0.15 R <small>(t -8.3, 8516)</small> | -0.10 R <small>(t -5.4, 7926)</small> | -0.26 R <small>(t -5.2, 1326)</small> | -0.32 R <small>(t -6.5, 1225)</small> |
| Volatilité haute (ATR % au-dessus de sa médiane 10 j) | -0.12 R <small>(t -5.7, 4697)</small> | -0.14 R <small>(t -6.7, 4311)</small> | -0.21 R <small>(t -7.8, 5145)</small> | -0.12 R <small>(t -4.4, 4840)</small> |
| Volatilité basse (ATR % sous sa médiane 10 j) | -0.21 R <small>(t -7.8, 5108)</small> | -0.12 R <small>(t -4.4, 4808)</small> | -0.12 R <small>(t -5.8, 4734)</small> | -0.14 R <small>(t -6.8, 4343)</small> |
| Session Asie (00-08 h UTC) | -0.26 R <small>(t -10.5, 3143)</small> | -0.16 R <small>(t -5.4, 2785)</small> | -0.12 R <small>(t -5.5, 6699)</small> | -0.12 R <small>(t -5.4, 6366)</small> |
| Session Europe (08-13 h UTC) | -0.20 R <small>(t -4.6, 2062)</small> | -0.08 R <small>(t -1.7, 1987)</small> | -0.16 R <small>(t -8.6, 7780)</small> | -0.15 R <small>(t -7.7, 7164)</small> |
| Session États-Unis (13-21 h UTC) | -0.07 R <small>(t -2.3, 3632)</small> | -0.15 R <small>(t -5.7, 3349)</small> | -0.22 R <small>(t -10.6, 6210)</small> | -0.12 R <small>(t -5.2, 5802)</small> |
| Hors week-end | -0.12 R <small>(t -6.2, 7056)</small> | -0.15 R <small>(t -7.5, 6436)</small> | -0.27 R <small>(t -8.4, 2786)</small> | -0.09 R <small>(t -2.5, 2715)</small> |
| **Les 2 meilleurs sur 2023-2024 : « Session États-Unis (13-21 h UTC) » + « Volatilité haute (ATR % au-dessus de sa médiane 10 j) »** | -0.01 R <small>(t -0.3, 2094)</small> | **-0.11 R <small>(t -3.5, 2056)</small>** | | |

## 2. Filtres sur « Bollinger zone 65 × 2,9 » (frais 0,05 %)

| Filtre (lu à la bougie d’entrée) | Trades gardés : 2023-2024 | 2025-2026 | Trades écartés : 2023-2024 | 2025-2026 |
|---|---|---|---|---|
| *Aucun* | -0.11 R <small>(t -4.0, 4017)</small> | -0.04 R <small>(t -1.3, 3591)</small> | | |
| Tendance de fond (prix du côté de l’EMA 800 = EMA 50 en 4h) | -0.05 R <small>(t -1.5, 2926)</small> | -0.03 R <small>(t -0.9, 2720)</small> | -0.28 R <small>(t -6.2, 1091)</small> | -0.06 R <small>(t -1.0, 871)</small> |
| Volume de la bougie > 1,5 × moyenne 20 | -0.11 R <small>(t -3.8, 3563)</small> | -0.01 R <small>(t -0.3, 3137)</small> | -0.14 R <small>(t -1.4, 454)</small> | -0.26 R <small>(t -3.2, 454)</small> |
| ADX 14 > 25 (tendance forte) | -0.12 R <small>(t -3.0, 1948)</small> | -0.05 R <small>(t -1.1, 1675)</small> | -0.11 R <small>(t -2.7, 2069)</small> | -0.03 R <small>(t -0.7, 1916)</small> |
| ADX 14 < 20 (pas de tendance) | -0.05 R <small>(t -1.0, 1025)</small> | -0.02 R <small>(t -0.3, 959)</small> | -0.13 R <small>(t -4.1, 2992)</small> | -0.05 R <small>(t -1.3, 2632)</small> |
| RSI 14 dans le sens (> 50 achat) | -0.11 R <small>(t -4.0, 4017)</small> | -0.04 R <small>(t -1.3, 3591)</small> | — | — |
| MACD (histogramme) dans le sens | -0.11 R <small>(t -4.0, 4012)</small> | -0.04 R <small>(t -1.3, 3588)</small> | -0.17 R <small>(t -0.4, 5)</small> | -0.63 R <small>(t -2.2, 3)</small> |
| Flux acheteur de la bougie dans le sens (> 55 %) | -0.13 R <small>(t -4.0, 2688)</small> | -0.06 R <small>(t -1.5, 2625)</small> | -0.07 R <small>(t -1.4, 1329)</small> | -0.01 R <small>(t -0.1, 966)</small> |
| Prix du bon côté du VWAP du jour | -0.11 R <small>(t -4.0, 4011)</small> | -0.04 R <small>(t -1.3, 3590)</small> | +0.03 R <small>(t 0.0, 6)</small> | -1.18 R <small>(t 0.0, 1)</small> |
| Supertrend (10, 3) dans le sens | -0.11 R <small>(t -4.0, 4007)</small> | -0.04 R <small>(t -1.3, 3586)</small> | +0.00 R <small>(t 0.0, 10)</small> | -0.27 R <small>(t -0.5, 5)</small> |
| Volatilité haute (ATR % au-dessus de sa médiane 10 j) | -0.07 R <small>(t -2.3, 2468)</small> | -0.04 R <small>(t -1.2, 2123)</small> | -0.18 R <small>(t -3.4, 1549)</small> | -0.04 R <small>(t -0.7, 1468)</small> |
| Volatilité basse (ATR % sous sa médiane 10 j) | -0.18 R <small>(t -3.3, 1537)</small> | -0.04 R <small>(t -0.7, 1457)</small> | -0.08 R <small>(t -2.3, 2480)</small> | -0.04 R <small>(t -1.2, 2134)</small> |
| Session Asie (00-08 h UTC) | -0.20 R <small>(t -4.1, 1005)</small> | -0.04 R <small>(t -0.7, 878)</small> | -0.08 R <small>(t -2.5, 3012)</small> | -0.04 R <small>(t -1.1, 2713)</small> |
| Session Europe (08-13 h UTC) | -0.18 R <small>(t -2.7, 725)</small> | +0.10 R <small>(t 1.1, 675)</small> | -0.10 R <small>(t -3.2, 3292)</small> | -0.08 R <small>(t -2.2, 2916)</small> |
| Session États-Unis (13-21 h UTC) | -0.07 R <small>(t -1.6, 1901)</small> | -0.14 R <small>(t -3.2, 1694)</small> | -0.15 R <small>(t -4.1, 2116)</small> | +0.05 R <small>(t 1.0, 1897)</small> |
| Hors week-end | -0.07 R <small>(t -2.2, 2875)</small> | -0.03 R <small>(t -0.9, 2497)</small> | -0.22 R <small>(t -3.9, 1142)</small> | -0.06 R <small>(t -0.9, 1094)</small> |
| **Les 2 meilleurs sur 2023-2024 : « Tendance de fond (prix du côté de l’EMA 800 = EMA 50 en 4h) » + « ADX 14 < 20 (pas de tendance) »** | +0.02 R <small>(t 0.3, 693)</small> | **-0.03 R <small>(t -0.3, 667)</small>** | | |

## 2. Filtres sur « Donchian 55 / 20 (« tortues ») » (frais 0,05 %)

| Filtre (lu à la bougie d’entrée) | Trades gardés : 2023-2024 | 2025-2026 | Trades écartés : 2023-2024 | 2025-2026 |
|---|---|---|---|---|
| *Aucun* | -0.16 R <small>(t -6.0, 6815)</small> | -0.04 R <small>(t -1.4, 6885)</small> | | |
| Tendance de fond (prix du côté de l’EMA 800 = EMA 50 en 4h) | -0.10 R <small>(t -2.7, 4407)</small> | -0.02 R <small>(t -0.5, 4445)</small> | -0.27 R <small>(t -7.7, 2408)</small> | -0.08 R <small>(t -1.7, 2440)</small> |
| Volume de la bougie > 1,5 × moyenne 20 | -0.14 R <small>(t -4.8, 5461)</small> | -0.01 R <small>(t -0.3, 5220)</small> | -0.23 R <small>(t -3.9, 1354)</small> | -0.13 R <small>(t -2.7, 1665)</small> |
| ADX 14 > 25 (tendance forte) | -0.18 R <small>(t -4.2, 2463)</small> | -0.05 R <small>(t -1.1, 2418)</small> | -0.15 R <small>(t -4.4, 4352)</small> | -0.03 R <small>(t -0.9, 4467)</small> |
| ADX 14 < 20 (pas de tendance) | -0.15 R <small>(t -3.5, 2460)</small> | -0.04 R <small>(t -0.8, 2519)</small> | -0.16 R <small>(t -4.9, 4355)</small> | -0.04 R <small>(t -1.1, 4366)</small> |
| RSI 14 dans le sens (> 50 achat) | -0.16 R <small>(t -6.0, 6815)</small> | -0.04 R <small>(t -1.4, 6885)</small> | — | — |
| MACD (histogramme) dans le sens | -0.16 R <small>(t -6.3, 6746)</small> | -0.04 R <small>(t -1.3, 6741)</small> | +0.35 R <small>(t 0.9, 69)</small> | -0.14 R <small>(t -0.6, 144)</small> |
| Flux acheteur de la bougie dans le sens (> 55 %) | -0.15 R <small>(t -4.9, 4742)</small> | -0.04 R <small>(t -1.3, 5133)</small> | -0.17 R <small>(t -3.6, 2073)</small> | -0.03 R <small>(t -0.5, 1752)</small> |
| Prix du bon côté du VWAP du jour | -0.16 R <small>(t -6.0, 6806)</small> | -0.04 R <small>(t -1.3, 6876)</small> | -1.12 R <small>(t -21.9, 9)</small> | -0.67 R <small>(t -2.9, 9)</small> |
| Supertrend (10, 3) dans le sens | -0.16 R <small>(t -5.9, 6776)</small> | -0.04 R <small>(t -1.3, 6845)</small> | -0.47 R <small>(t -2.3, 39)</small> | -0.31 R <small>(t -1.6, 40)</small> |
| Volatilité haute (ATR % au-dessus de sa médiane 10 j) | -0.12 R <small>(t -3.6, 3530)</small> | -0.05 R <small>(t -1.5, 3418)</small> | -0.20 R <small>(t -4.9, 3285)</small> | -0.03 R <small>(t -0.6, 3467)</small> |
| Volatilité basse (ATR % sous sa médiane 10 j) | -0.20 R <small>(t -4.9, 3255)</small> | -0.03 R <small>(t -0.6, 3443)</small> | -0.12 R <small>(t -3.6, 3560)</small> | -0.05 R <small>(t -1.5, 3442)</small> |
| Session Asie (00-08 h UTC) | -0.22 R <small>(t -5.2, 1910)</small> | +0.01 R <small>(t 0.1, 1982)</small> | -0.14 R <small>(t -4.2, 4905)</small> | -0.06 R <small>(t -1.8, 4903)</small> |
| Session Europe (08-13 h UTC) | -0.23 R <small>(t -4.1, 1359)</small> | +0.03 R <small>(t 0.3, 1427)</small> | -0.14 R <small>(t -4.7, 5456)</small> | -0.06 R <small>(t -1.9, 5458)</small> |
| Session États-Unis (13-21 h UTC) | -0.10 R <small>(t -2.2, 2899)</small> | -0.13 R <small>(t -3.5, 2845)</small> | -0.20 R <small>(t -6.2, 3916)</small> | +0.02 R <small>(t 0.5, 4040)</small> |
| Hors week-end | -0.12 R <small>(t -4.3, 4880)</small> | -0.05 R <small>(t -1.5, 4957)</small> | -0.25 R <small>(t -4.4, 1935)</small> | -0.02 R <small>(t -0.3, 1928)</small> |
| **Les 2 meilleurs sur 2023-2024 : « Session États-Unis (13-21 h UTC) » + « Tendance de fond (prix du côté de l’EMA 800 = EMA 50 en 4h) »** | -0.01 R <small>(t -0.1, 1890)</small> | **-0.13 R <small>(t -2.8, 1922)</small>** | | |

## 2. Filtres sur « TTM Squeeze » (frais 0,05 %)

| Filtre (lu à la bougie d’entrée) | Trades gardés : 2023-2024 | 2025-2026 | Trades écartés : 2023-2024 | 2025-2026 |
|---|---|---|---|---|
| *Aucun* | -0.26 R <small>(t -12.2, 7019)</small> | -0.18 R <small>(t -8.3, 6331)</small> | | |
| Tendance de fond (prix du côté de l’EMA 800 = EMA 50 en 4h) | -0.26 R <small>(t -8.8, 3987)</small> | -0.16 R <small>(t -5.3, 3567)</small> | -0.25 R <small>(t -8.6, 3032)</small> | -0.21 R <small>(t -6.8, 2764)</small> |
| Volume de la bougie > 1,5 × moyenne 20 | -0.21 R <small>(t -5.6, 2525)</small> | -0.15 R <small>(t -4.2, 2275)</small> | -0.28 R <small>(t -11.4, 4494)</small> | -0.20 R <small>(t -7.2, 4056)</small> |
| ADX 14 > 25 (tendance forte) | -0.27 R <small>(t -7.1, 1875)</small> | -0.11 R <small>(t -2.3, 1562)</small> | -0.25 R <small>(t -10.0, 5144)</small> | -0.20 R <small>(t -8.4, 4769)</small> |
| ADX 14 < 20 (pas de tendance) | -0.26 R <small>(t -9.5, 3617)</small> | -0.22 R <small>(t -7.8, 3408)</small> | -0.25 R <small>(t -7.9, 3402)</small> | -0.14 R <small>(t -4.1, 2923)</small> |
| RSI 14 dans le sens (> 50 achat) | -0.26 R <small>(t -12.1, 6907)</small> | -0.18 R <small>(t -8.4, 6220)</small> | -0.27 R <small>(t -2.2, 112)</small> | -0.01 R <small>(t -0.0, 111)</small> |
| MACD (histogramme) dans le sens | -0.26 R <small>(t -12.6, 6776)</small> | -0.19 R <small>(t -8.6, 6092)</small> | +0.01 R <small>(t 0.1, 243)</small> | +0.03 R <small>(t 0.2, 239)</small> |
| Flux acheteur de la bougie dans le sens (> 55 %) | -0.24 R <small>(t -8.1, 3316)</small> | -0.20 R <small>(t -7.0, 3278)</small> | -0.27 R <small>(t -9.1, 3703)</small> | -0.16 R <small>(t -4.9, 3053)</small> |
| Prix du bon côté du VWAP du jour | -0.25 R <small>(t -11.1, 6432)</small> | -0.19 R <small>(t -8.4, 5754)</small> | -0.34 R <small>(t -6.2, 587)</small> | -0.11 R <small>(t -1.3, 577)</small> |
| Supertrend (10, 3) dans le sens | -0.21 R <small>(t -8.1, 5107)</small> | -0.16 R <small>(t -6.3, 4650)</small> | -0.36 R <small>(t -12.0, 1912)</small> | -0.23 R <small>(t -5.9, 1681)</small> |
| Volatilité haute (ATR % au-dessus de sa médiane 10 j) | -0.21 R <small>(t -7.2, 2903)</small> | -0.16 R <small>(t -5.3, 2628)</small> | -0.29 R <small>(t -9.9, 4116)</small> | -0.20 R <small>(t -6.5, 3703)</small> |
| Volatilité basse (ATR % sous sa médiane 10 j) | -0.29 R <small>(t -9.9, 4091)</small> | -0.19 R <small>(t -6.4, 3686)</small> | -0.21 R <small>(t -7.2, 2928)</small> | -0.16 R <small>(t -5.4, 2645)</small> |
| Session Asie (00-08 h UTC) | -0.29 R <small>(t -8.9, 2353)</small> | -0.21 R <small>(t -6.1, 2224)</small> | -0.24 R <small>(t -8.8, 4666)</small> | -0.17 R <small>(t -6.0, 4107)</small> |
| Session Europe (08-13 h UTC) | -0.32 R <small>(t -6.5, 1446)</small> | -0.09 R <small>(t -1.5, 1273)</small> | -0.24 R <small>(t -10.4, 5573)</small> | -0.20 R <small>(t -9.0, 5058)</small> |
| Session États-Unis (13-21 h UTC) | -0.14 R <small>(t -3.7, 2399)</small> | -0.23 R <small>(t -7.5, 2024)</small> | -0.31 R <small>(t -12.9, 4620)</small> | -0.16 R <small>(t -5.5, 4307)</small> |
| Hors week-end | -0.21 R <small>(t -7.8, 4919)</small> | -0.18 R <small>(t -7.2, 4467)</small> | -0.37 R <small>(t -11.5, 2100)</small> | -0.18 R <small>(t -4.2, 1864)</small> |
| **Les 2 meilleurs sur 2023-2024 : « Session États-Unis (13-21 h UTC) » + « Hors week-end »** | -0.07 R <small>(t -1.3, 1643)</small> | **-0.18 R <small>(t -4.9, 1445)</small>** | | |

## 2. Filtres sur « Cassure de la session asiatique à Londres » (frais 0,05 %)

| Filtre (lu à la bougie d’entrée) | Trades gardés : 2023-2024 | 2025-2026 | Trades écartés : 2023-2024 | 2025-2026 |
|---|---|---|---|---|
| *Aucun* | -0.05 R <small>(t -1.0, 3303)</small> | -0.03 R <small>(t -1.1, 3431)</small> | | |
| Tendance de fond (prix du côté de l’EMA 800 = EMA 50 en 4h) | -0.06 R <small>(t -0.9, 2126)</small> | -0.01 R <small>(t -0.2, 2247)</small> | -0.02 R <small>(t -0.5, 1177)</small> | -0.09 R <small>(t -1.8, 1184)</small> |
| Volume de la bougie > 1,5 × moyenne 20 | -0.09 R <small>(t -2.8, 2400)</small> | +0.02 R <small>(t 0.6, 2375)</small> | +0.07 R <small>(t 0.4, 903)</small> | -0.17 R <small>(t -3.4, 1056)</small> |
| ADX 14 > 25 (tendance forte) | -0.13 R <small>(t -3.5, 1303)</small> | -0.04 R <small>(t -1.0, 1313)</small> | +0.00 R <small>(t 0.0, 2000)</small> | -0.03 R <small>(t -0.7, 2118)</small> |
| ADX 14 < 20 (pas de tendance) | +0.07 R <small>(t 0.6, 1233)</small> | -0.08 R <small>(t -1.4, 1287)</small> | -0.12 R <small>(t -3.6, 2070)</small> | -0.01 R <small>(t -0.2, 2144)</small> |
| RSI 14 dans le sens (> 50 achat) | -0.05 R <small>(t -1.0, 3303)</small> | -0.03 R <small>(t -1.1, 3431)</small> | — | — |
| MACD (histogramme) dans le sens | -0.06 R <small>(t -1.1, 3190)</small> | -0.04 R <small>(t -1.1, 3213)</small> | +0.17 R <small>(t 1.3, 113)</small> | -0.03 R <small>(t -0.4, 218)</small> |
| Flux acheteur de la bougie dans le sens (> 55 %) | -0.01 R <small>(t -0.2, 2201)</small> | -0.01 R <small>(t -0.4, 2439)</small> | -0.12 R <small>(t -2.5, 1102)</small> | -0.09 R <small>(t -1.6, 992)</small> |
| Prix du bon côté du VWAP du jour | -0.05 R <small>(t -1.0, 3303)</small> | -0.03 R <small>(t -1.1, 3431)</small> | — | — |
| Supertrend (10, 3) dans le sens | -0.05 R <small>(t -1.0, 3224)</small> | -0.03 R <small>(t -1.0, 3358)</small> | +0.04 R <small>(t 0.1, 79)</small> | -0.18 R <small>(t -0.4, 73)</small> |
| Volatilité haute (ATR % au-dessus de sa médiane 10 j) | -0.09 R <small>(t -2.3, 1360)</small> | +0.08 R <small>(t 1.6, 1281)</small> | -0.02 R <small>(t -0.3, 1943)</small> | -0.10 R <small>(t -2.6, 2150)</small> |
| Volatilité basse (ATR % sous sa médiane 10 j) | -0.02 R <small>(t -0.2, 1928)</small> | -0.10 R <small>(t -2.5, 2137)</small> | -0.09 R <small>(t -2.4, 1375)</small> | +0.07 R <small>(t 1.4, 1294)</small> |
| Session Asie (00-08 h UTC) | — | — | -0.05 R <small>(t -1.0, 3303)</small> | -0.03 R <small>(t -1.1, 3431)</small> |
| Session Europe (08-13 h UTC) | -0.03 R <small>(t -0.4, 2387)</small> | -0.00 R <small>(t -0.0, 2517)</small> | -0.10 R <small>(t -2.1, 916)</small> | -0.13 R <small>(t -3.1, 914)</small> |
| Session États-Unis (13-21 h UTC) | -0.10 R <small>(t -2.1, 916)</small> | -0.13 R <small>(t -3.1, 914)</small> | -0.03 R <small>(t -0.4, 2387)</small> | -0.00 R <small>(t -0.0, 2517)</small> |
| Hors week-end | -0.02 R <small>(t -0.3, 2447)</small> | -0.04 R <small>(t -1.0, 2488)</small> | -0.13 R <small>(t -2.4, 856)</small> | -0.03 R <small>(t -0.5, 943)</small> |
| **Les 2 meilleurs sur 2023-2024 : « ADX 14 < 20 (pas de tendance) » + « Flux acheteur de la bougie dans le sens (> 55 %) »** | +0.14 R <small>(t 0.8, 854)</small> | **-0.02 R <small>(t -0.3, 938)</small>** | | |
