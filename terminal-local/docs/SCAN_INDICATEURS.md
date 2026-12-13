# Passage complet sur tous les indicateurs du terminal (15 min et 4h, top 30, 2020-2023)

Protocole figé avant le premier lancement : `SCAN_INDICATEURS_PROTOCOLE.md`. Script : `study/scan_indicateurs.js`. Réglages par défaut du terminal (`app/app_core.js`). Toutes les mesures sont **orientées dans le sens du trade** (pour une vente, on prend le miroir) ; « non orienté » = la mesure ne dépend pas du sens.

**Écart** = rendement à +64 bougies (en ATR, dans le sens du trade) du tiers haut de la mesure moins celui du tiers bas. **t hebdo** = t des écarts semaine par semaine. **Années** et **sens** = signe de l’écart en 2020 · 2021 · 2022 · 2023 et pour les achats · les ventes. **AUC** = vrais départs (mouvement ≥ 8 ATR) contre faux départs, parmi les nouveaux extrêmes de 20 bougies (descriptif). Une mesure **ressort** si |t hebdo| ≥ 3, même signe chaque année et dans les deux sens, et |écart| ≥ coût d’un aller-retour + 0,1 ATR.

## En bref

- **116 mesures testées** (58 mesures tirées d'une cinquantaine d'indicateurs du terminal × 2 unités de temps), chacune dans deux contextes. Seules **2 mesures « ressortent »** au critère fixé d'avance, et chacune de justesse. Avec environ 220 essais, on attendait environ 0,6 faux positif au seul seuil de t ; les conditions « même signe chaque année et dans les deux sens » réduisent ce risque, sans l'annuler.
  1. **4h — retracement de Fibonacci de la dernière jambe, à n'importe quel moment** : un prix encore près de l'extrémité de la dernière jambe dans le sens du trade fait mieux, à +64 bougies (10 jours), qu'un prix qui a déjà profondément corrigé : **1,81 ATR** d'écart (t hebdo −3,6), même signe les 4 années et dans les deux sens. C'est l'effet de **tendance (momentum)** : les mesures de tendance en 4h (distance à l'EMA 200, nuage d'Ichimoku, Supertrend, EMA 20/50) montrent la même chose, chaque année, juste sous le seuil (t ≈ 2,7-3,0). C'est déjà ce qu'exploite la cassure de Bollinger du bot.
  2. **15 min — pente de la Hull MA 21 sur 3 bougies, au moment d'un nouvel extrême de 20 bougies** : si la HMA a déjà commencé à se retourner, la suite est meilleure de **0,48 ATR** (t hebdo 3,3), même signe chaque année et dans les deux sens. Le seuil exigé (coût d'un aller-retour + 0,1 = 0,47 ATR) n'est franchi que de 0,01.
- **Tout le reste ne ressort pas**, en 4h comme en 15 min : MACD, stochastique, Stoch RSI, CCI, MFI, Williams %R, Awesome Oscillator, ROC, Aroon, Parabolic SAR, Keltner, Donchian, OBV, A/D, CMF, Force Index, volatilités (historique, Parkinson, Garman-Klass, Rogers-Satchell), skewness, kurtosis, drawdown, variation multi-fenêtres (maison), pivots, VWAP, profil de volume, chandeliers, FVG, order blocks, divergences. Comme attendu, les oscillateurs de momentum sont des cousins du RSI et les indicateurs de volume des cousins du flux acheteur : ils donnent tous à peu près le même résultat faible.
- **Les AUC « vrais départs contre faux départs » restent entre 0,45 et 0,56** pour tous les indicateurs : aucun ne dit à l'avance d'où part un gros mouvement.
- Suite prévue au protocole : un backtest à part pour ces 2 mesures (`SCAN_SUITE_PROTOCOLE.md`).

## 4 heures

Coût médian d’un aller-retour au marché : **0.08 ATR**. Échantillons : 46302 nouveaux extrêmes de 20 bougies (dont 3678 vrais départs), 15528 bougies au hasard.

| Indicateur | Mesure | AUC départs | Retournement : écart | t hebdo | années | sens | N’importe quand : écart | t hebdo | années | sens | Ressort ? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ZigZag + Fibonacci | Retracement de la dernière jambe | +0.48 | -1.75 | -2.8 | − − − − | − − | -1.81 | -3.6 | − − − − | − − | **OUI** (n’importe quand) |
| ATR en % | ATR en % (non orienté) | +0.45 | +0.79 | +3.2 | + + − + | − + | -0.05 | -0.3 | + − + − | − + | non |
| Drawdown courant | Distance au plus haut (bas) de 100 (%) | +0.56 | +0.47 | +0.8 | + + − + | + + | +1.39 | +3.0 | + + + + | + + | non |
| EMA 200 | Distance à l’EMA 200 (ATR) | +0.51 | +1.34 | +2.0 | + + + + | + + | +1.57 | +2.9 | + + + + | + + | non |
| Ichimoku 9/26/52 | Distance au milieu du nuage (ATR) | +0.51 | +1.40 | +2.1 | + + + + | + + | +1.54 | +2.9 | + + + + | + + | non |
| Supertrend 10/3 | Sens du Supertrend | +0.49 | +1.14 | +2.7 | + + + + | + + | +1.01 | +2.9 | + + + + | + + | non |
| EMA 20 / 50 | EMA 20 − EMA 50 (ATR) | +0.51 | +1.27 | +2.0 | + + + + | + + | +1.57 | +2.9 | + + + + | + + | non |
| Profil de volume 100 | Distance au POC (ATR) | +0.51 | +0.89 | +1.3 | + + + + | + + | +1.16 | +2.8 | + + + + | + + | non |
| EMA 50 | Distance à l’EMA 50 (ATR) | +0.51 | +1.28 | +1.6 | + + + + | + + | +1.38 | +2.7 | + + + + | + + | non |
| Accumulation / Distribution | Variation A/D sur 20 / volume 20 | +0.53 | +1.00 | +1.1 | + + + + | − + | +1.00 | +2.6 | + + + + | + + | non |
| Chaikin Money Flow 20 | CMF | +0.53 | +1.00 | +1.1 | + + + + | − + | +1.00 | +2.6 | + + + + | + + | non |
| MACD 12/26/9 | Ligne MACD (ATR) | +0.50 | +1.00 | +0.6 | + + − + | − + | +1.24 | +2.2 | + + + + | + + | non |
| Awesome Oscillator | AO (ATR) | +0.48 | +0.79 | -0.2 | + + − + | − + | +1.06 | +2.2 | + + + + | + + | non |
| SMA 50 | Distance à la SMA 50 (ATR) | +0.50 | +1.02 | +0.9 | + + + + | + + | +1.20 | +2.2 | + + + + | + + | non |
| CCI 20 | CCI | +0.49 | +0.51 | +1.0 | + + + + | + + | +0.75 | +2.1 | + + + + | + + | non |
| RSI 14 | RSI | +0.50 | +1.09 | +0.7 | + + − + | + + | +1.02 | +2.1 | + + + + | + + | non |
| Bollinger 20 × 2 | %B | +0.51 | +0.65 | +1.1 | + + + + | + + | +0.75 | +2.0 | + + + + | + + | non |
| Variation multi-fenêtres | Moyenne des z-scores | +0.50 | +0.32 | +0.0 | + + + + | + + | +0.50 | +2.0 | + + + + | + + | non |
| ADX / DI 14 | DI+ − DI− | +0.48 | +0.88 | +0.8 | + + − + | + + | +1.00 | +2.0 | + + + + | + + | non |
| FVG | Touche un FVG actif dans le sens | +0.52 | +0.67 | +1.9 | + + + + | + + | +0.15 | +1.0 | − + + − | + + | non |
| Williams %R 14 | %R + 100 | +0.55 | +0.29 | +1.0 | + + − + | + + | +0.66 | +1.9 | + + + + | + + | non |
| EMA 20 | Distance à l’EMA 20 (ATR) | +0.51 | +0.93 | +0.7 | + + − + | + + | +0.84 | +1.8 | + + + + | + + | non |
| Keltner 20 × 2 | Position dans Keltner | +0.51 | +1.00 | +0.7 | + + − + | + + | +0.85 | +1.8 | + + + + | + + | non |
| Ichimoku 9/26/52 | Tenkan − Kijun (ATR) | +0.47 | +0.54 | +0.6 | + + + + | + + | +0.74 | +1.8 | + + + + | + + | non |
| Force Index 13 | Force / (ATR × volume moyen) | +0.49 | +0.92 | +1.1 | + + + + | + + | +0.74 | +1.8 | + + + + | + + | non |
| Donchian 20 | Position dans Donchian | +0.55 | +0.32 | +1.0 | + + − + | + + | +0.68 | +1.7 | + + + + | + + | non |
| Stochastique 14/3/3 | %K | +0.53 | +0.33 | +0.9 | + − − + | + + | +0.62 | +1.6 | + + + + | + + | non |
| Garman-Klass 24 | GK / moyenne 100 | +0.48 | -0.57 | -0.0 | − − − + | − − | -0.20 | -1.6 | + − − − | − − | non |
| Parkinson 24 | Parkinson / moyenne 100 | +0.48 | -0.62 | -0.5 | − − − − | − − | -0.19 | -1.6 | + − − − | − − | non |
| VWMA 20 | Distance à la VWMA 20 (ATR) | +0.52 | +0.78 | +1.3 | + + − + | + + | +0.63 | +1.6 | + + + + | + + | non |
| WMA 20 | Distance à la WMA 20 (ATR) | +0.51 | +0.81 | +0.9 | + + − + | + + | +0.63 | +1.6 | + + + + | + + | non |
| MFI 14 | MFI | +0.49 | +0.57 | +0.7 | + + + + | + + | +0.58 | +1.6 | + + + + | + + | non |
| Parabolic SAR | Distance au SAR (ATR) | +0.51 | +0.61 | +1.4 | + + + + | + + | +0.43 | +1.6 | + + + + | + + | non |
| Hull MA 21 | Pente de la HMA sur 3 bougies (ATR) | +0.50 | +0.15 | -0.0 | + − − + | − + | +0.44 | +1.6 | + + + + | + + | non |
| Aroon 25 | Aroon haut − bas | +0.46 | +0.35 | -0.8 | − + + + | − + | +0.75 | +1.6 | + + + + | + + | non |
| Pivots classiques | Distance au pivot P (ATR) | +0.52 | +0.59 | +0.9 | + + − + | + + | +0.48 | +1.5 | + + + + | + + | non |
| Garman-Klass / HV | GK / HV (non orienté) | +0.52 | +0.00 | +1.3 | + − − + | + − | +0.21 | +1.5 | + − + + | + + | non |
| VWAP du jour | Distance au VWAP (ATR) | +0.53 | +0.54 | +1.5 | + + + + | + + | +0.23 | +0.9 | − + + − | + + | non |
| Rogers-Satchell 24 | RS / moyenne 100 | +0.48 | -0.50 | +0.8 | − − − + | − − | -0.15 | -1.3 | + − − − | − − | non |
| Delta par bougie | Delta cumulé 20 / volume 20 | +0.48 | -0.38 | -0.6 | − − + − | + + | -0.43 | -1.3 | − − + − | + + | non |
| ROC 12 | ROC (%) | +0.54 | +0.14 | -0.9 | + + − − | + − | +0.54 | +1.2 | + + + + | + + | non |
| Kurtosis 100 | Kurtosis (non orienté) | +0.50 | -0.45 | +0.4 | + + − − | − − | +0.32 | +1.1 | + + + + | + − | non |
| Patterns de chandeliers | Figure dans le sens (+1) / contraire (−1) | +0.50 | +0.17 | +1.1 | + + + − | + + | +0.04 | -0.0 | − + + − | + − | non |
| Volatilité historique 24 | HV / moyenne 100 (non orienté) | +0.47 | -0.57 | -0.7 | − − − − | − − | -0.17 | -1.0 | − + − − | − − | non |
| Skewness 100 | Asymétrie des rendements | +0.50 | +0.69 | +0.7 | + + + + | + + | +0.49 | +1.0 | − + + + | + + | non |
| Volume | Volume / moyenne 20 (non orienté) | +0.53 | -0.60 | -1.0 | − − + − | − − | +0.09 | +0.4 | + − + − | + − | non |
| Hull MA 21 | Distance à la HMA 21 (ATR) | +0.52 | +0.50 | +0.9 | + + − + | + + | +0.13 | +0.7 | + + + − | + − | non |
| OBV | Variation de l’OBV sur 20 / volume 20 | +0.48 | +0.41 | -0.7 | + + − + | − + | +0.38 | +0.9 | + + + − | + + | non |
| Bougie | Corps dans le sens (ATR) | +0.50 | +0.33 | +0.8 | + + + − | + + | +0.18 | +0.8 | + + + − | + + | non |
| ADX 14 | ADX (non orienté) | +0.50 | -0.20 | +0.8 | − − + − | + − | -0.03 | +0.2 | + + − − | − − | non |
| Stoch RSI 14/14/3/3 | %K | +0.51 | -0.10 | +0.7 | + − − − | + − | +0.09 | +0.1 | − − + + | + + | non |
| RSI | Divergence RSI (0 / 1) | +0.51 | -0.48 | -0.2 | − − + − | − − | -0.58 | -0.7 | − − + − | − − | non |
| Order blocks | Touche un OB actif dans le sens | +0.50 | +0.14 | +0.3 | + + + − | + − | +0.30 | +0.6 | + + + + | + + | non |
| Variation multi-fenêtres | Signal (−1 / 0 / +1) | +0.50 | — | — | — | — | +0.29 | +0.5 | + + − − | − + | non |
| Part acheteuse du volume | Part agresseur dans le sens | +0.49 | -0.02 | +0.4 | − + + − | + + | +0.04 | +0.1 | − + + − | + + | non |
| Bougie | Mèche de rejet (part de la bougie) | +0.53 | +0.24 | +0.3 | + + − + | − + | +0.03 | +0.2 | + + − + | − − | non |
| Bollinger largeur | Largeur / moyenne 100 (non orienté) | +0.49 | -0.91 | -0.3 | − − − − | − − | -0.08 | -0.2 | + + − − | − + | non |
| MACD 12/26/9 | Histogramme MACD (ATR) | +0.51 | -0.05 | -0.1 | + − − + | + − | +0.13 | +0.1 | − + + + | + + | non |

## 15 minutes

Coût médian d’un aller-retour au marché : **0.37 ATR**. Échantillons : 60929 nouveaux extrêmes de 20 bougies (dont 5284 vrais départs), 20649 bougies au hasard.

| Indicateur | Mesure | AUC départs | Retournement : écart | t hebdo | années | sens | N’importe quand : écart | t hebdo | années | sens | Ressort ? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Hull MA 21 | Pente de la HMA sur 3 bougies (ATR) | +0.49 | +0.48 | +3.3 | + + + + | + + | +0.12 | +0.5 | + + − + | + + | **OUI** (retournement) |
| ATR en % | ATR en % (non orienté) | +0.46 | +0.16 | +3.2 | + + + + | + − | -0.17 | -1.2 | − − − + | + − | non |
| Awesome Oscillator | AO (ATR) | +0.47 | +0.34 | +2.6 | + + − + | + + | -0.02 | -0.5 | + + − − | + − | non |
| EMA 20 | Distance à l’EMA 20 (ATR) | +0.48 | +0.39 | +2.5 | + + + + | + + | +0.23 | +1.3 | + + − + | + + | non |
| VWAP du jour | Distance au VWAP (ATR) | +0.50 | +0.44 | +2.5 | + + + + | + + | +0.12 | +0.2 | + − − + | + + | non |
| Keltner 20 × 2 | Position dans Keltner | +0.48 | +0.45 | +2.2 | + + + + | + + | +0.24 | +1.4 | + + + + | + + | non |
| WMA 20 | Distance à la WMA 20 (ATR) | +0.48 | +0.42 | +2.2 | + + + − | + + | +0.34 | +1.8 | + + + + | + + | non |
| VWMA 20 | Distance à la VWMA 20 (ATR) | +0.50 | +0.40 | +2.1 | + + + + | + + | +0.29 | +1.5 | + + + + | + + | non |
| Williams %R 14 | %R + 100 | +0.54 | +0.01 | -0.2 | + + − + | − + | +0.36 | +2.0 | + + + + | + + | non |
| RSI 14 | RSI | +0.48 | +0.31 | +2.0 | + + + + | + + | +0.14 | +0.4 | + + − + | + − | non |
| Drawdown courant | Distance au plus haut (bas) de 100 (%) | +0.52 | -0.10 | -2.0 | + − − + | − + | +0.23 | +1.1 | + + + − | + + | non |
| MACD 12/26/9 | Histogramme MACD (ATR) | +0.50 | +0.34 | +1.9 | + + + − | + + | +0.21 | +1.1 | + + + + | − + | non |
| ZigZag + Fibonacci | Retracement de la dernière jambe | +0.51 | -0.28 | -1.9 | − + − − | − − | +0.10 | +0.5 | − + + − | − + | non |
| ADX 14 | ADX (non orienté) | +0.50 | -0.30 | -1.9 | − − − − | − − | +0.08 | +0.5 | + + − + | + − | non |
| Bollinger largeur | Largeur / moyenne 100 (non orienté) | +0.52 | -0.26 | -1.8 | − − − + | + − | +0.01 | -0.4 | − + − + | + − | non |
| Part acheteuse du volume | Part agresseur dans le sens | +0.50 | -0.01 | -0.2 | − + + − | − + | +0.18 | +1.8 | − + + + | + + | non |
| SMA 50 | Distance à la SMA 50 (ATR) | +0.48 | +0.32 | +1.8 | + − + + | + + | +0.15 | +0.3 | + + − + | + + | non |
| Garman-Klass / HV | GK / HV (non orienté) | +0.49 | -0.15 | -1.7 | − − − − | − + | -0.24 | -1.1 | − − − + | − − | non |
| Donchian 20 | Position dans Donchian | +0.54 | -0.03 | -0.5 | + + − − | − + | +0.35 | +1.7 | + + + + | + + | non |
| MACD 12/26/9 | Ligne MACD (ATR) | +0.48 | +0.28 | +1.7 | + + + + | + + | +0.02 | -0.3 | + + − + | + − | non |
| Variation multi-fenêtres | Moyenne des z-scores | +0.49 | +0.14 | +0.6 | + + + − | − + | +0.29 | +1.7 | + + + + | + + | non |
| FVG | Touche un FVG actif dans le sens | +0.51 | +0.18 | +1.7 | + + − + | + + | +0.15 | +1.3 | − + + + | + + | non |
| Variation multi-fenêtres | Signal (−1 / 0 / +1) | +0.49 | — | — | — | — | +0.66 | +1.7 | + + + + | + + | non |
| ADX / DI 14 | DI+ − DI− | +0.46 | +0.34 | +1.6 | + + + + | + + | +0.13 | +0.7 | + − + − | + + | non |
| Ichimoku 9/26/52 | Tenkan − Kijun (ATR) | +0.48 | -0.04 | -0.5 | + − − + | − + | +0.26 | +1.6 | + + + + | + + | non |
| Aroon 25 | Aroon haut − bas | +0.46 | +0.14 | +1.0 | + + − + | − + | +0.23 | +1.5 | + + + + | + + | non |
| CCI 20 | CCI | +0.48 | +0.12 | +0.6 | + + + − | + + | +0.31 | +1.5 | + + + + | + + | non |
| Patterns de chandeliers | Figure dans le sens (+1) / contraire (−1) | +0.51 | +0.01 | +0.3 | − + + + | − + | +0.26 | +1.5 | + − + + | + + | non |
| Parabolic SAR | Distance au SAR (ATR) | +0.49 | +0.25 | +1.5 | + + + − | + + | +0.13 | +0.6 | + + + + | − + | non |
| Rogers-Satchell 24 | RS / moyenne 100 | +0.49 | -0.22 | -1.4 | − − − − | + − | -0.13 | -0.8 | + + − + | + − | non |
| Stoch RSI 14/14/3/3 | %K | +0.51 | +0.10 | +0.9 | + + − − | + + | +0.25 | +1.4 | + + + + | − + | non |
| Skewness 100 | Asymétrie des rendements | +0.49 | +0.04 | -0.1 | + − − + | + + | -0.24 | -1.4 | + − − − | − − | non |
| EMA 50 | Distance à l’EMA 50 (ATR) | +0.48 | +0.24 | +1.4 | + − + + | + + | +0.05 | -0.2 | + − − + | + − | non |
| Bollinger 20 × 2 | %B | +0.49 | +0.15 | +0.8 | + + + − | + + | +0.28 | +1.4 | + + + + | + + | non |
| Bougie | Corps dans le sens (ATR) | +0.50 | +0.10 | +0.5 | + + + − | + + | +0.19 | +1.4 | + + + + | + + | non |
| Force Index 13 | Force / (ATR × volume moyen) | +0.46 | +0.23 | +1.3 | + + + − | + + | +0.05 | +0.2 | + + + − | + + | non |
| Stochastique 14/3/3 | %K | +0.51 | +0.17 | +1.2 | + + − + | − + | +0.27 | +1.3 | + + + + | + + | non |
| Bougie | Mèche de rejet (part de la bougie) | +0.52 | +0.00 | -0.4 | + + − + | − + | -0.17 | -1.3 | − − − + | − − | non |
| Parkinson 24 | Parkinson / moyenne 100 | +0.49 | -0.21 | -1.2 | − + − − | + − | -0.10 | -0.7 | + + − + | + − | non |
| Ichimoku 9/26/52 | Distance au milieu du nuage (ATR) | +0.48 | +0.18 | +1.2 | + − + + | + + | -0.01 | -0.4 | + − − + | + − | non |
| Garman-Klass 24 | GK / moyenne 100 | +0.49 | -0.19 | -1.1 | − + − − | + − | -0.06 | -0.5 | + − − + | + − | non |
| ROC 12 | ROC (%) | +0.52 | +0.08 | -0.3 | + + + + | − + | +0.24 | +1.1 | + + + + | + + | non |
| Kurtosis 100 | Kurtosis (non orienté) | +0.51 | -0.13 | -1.0 | + + − − | − − | -0.12 | -0.7 | + − − + | − + | non |
| Volume | Volume / moyenne 20 (non orienté) | +0.55 | -0.04 | -0.1 | − − − + | + − | +0.18 | +1.0 | + + + − | − + | non |
| EMA 200 | Distance à l’EMA 200 (ATR) | +0.48 | +0.32 | +1.0 | + + − + | + + | +0.08 | -0.2 | + − − + | + − | non |
| Hull MA 21 | Distance à la HMA 21 (ATR) | +0.49 | +0.19 | +0.8 | + + + − | + + | +0.09 | +0.4 | + + + − | − + | non |
| OBV | Variation de l’OBV sur 20 / volume 20 | +0.48 | +0.09 | +0.4 | + + − + | − + | +0.10 | +0.8 | + − + + | + + | non |
| RSI | Divergence RSI (0 / 1) | +0.51 | -0.04 | -0.5 | − + − − | − + | +0.02 | +0.8 | − + + + | − + | non |
| Order blocks | Touche un OB actif dans le sens | +0.50 | +0.03 | +0.8 | − + − + | + − | +0.09 | +0.1 | + + − + | + − | non |
| Volatilité historique 24 | HV / moyenne 100 (non orienté) | +0.49 | -0.14 | -0.7 | − + − + | + − | -0.02 | -0.3 | − + − + | + − | non |
| Pivots classiques | Distance au pivot P (ATR) | +0.48 | +0.15 | +0.7 | + − − + | − + | -0.02 | -0.5 | + − − + | + − | non |
| Accumulation / Distribution | Variation A/D sur 20 / volume 20 | +0.50 | -0.02 | -0.5 | + + − + | − + | +0.12 | +0.7 | + − − + | + + | non |
| Chaikin Money Flow 20 | CMF | +0.50 | -0.02 | -0.5 | + + − + | − + | +0.12 | +0.7 | + − − + | + + | non |
| MFI 14 | MFI | +0.47 | +0.10 | +0.7 | + + + + | − + | +0.11 | +0.5 | + + + − | + + | non |
| EMA 20 / 50 | EMA 20 − EMA 50 (ATR) | +0.48 | +0.11 | +0.5 | + − − + | + + | -0.08 | -0.6 | + − − + | + − | non |
| Profil de volume 100 | Distance au POC (ATR) | +0.48 | +0.10 | +0.6 | + − + − | + + | -0.01 | -0.2 | − − − + | + − | non |
| Supertrend 10/3 | Sens du Supertrend | +0.47 | +0.09 | +0.5 | + − + + | − + | +0.04 | +0.1 | + − − + | + − | non |
| Delta par bougie | Delta cumulé 20 / volume 20 | +0.49 | -0.03 | -0.4 | − + − − | − + | +0.15 | +0.4 | + + + + | + + | non |
