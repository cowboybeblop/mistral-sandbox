# Compression des bandes de Bollinger (squeeze)

Archives Binance spot, 32 séries. *Faible volume* : moins de 50 M$ échangés par jour en moyenne (ANKRUSDT, CELRUSDT, COTIUSDT, CTSIUSDT, DENTUSDT, HOTUSDT, IOSTUSDT, OGNUSDT, ONEUSDT, SKLUSDT) ; *gros volume* : les autres. Frais + glissement : 0.10 % par côté sur les petites, 0.05 % sur les grosses. Script : `study/bollinger_squeeze.js`.


## En bref

Testé sur 16 cryptos (10 petites à faible volume : ANKR, CELR, COTI, CTSI, DENT, HOT, IOST, OGN, ONE, SKL ; 6 grosses : BTC, ETH, SOL, BNB, XRP, ADA), en 1h et 4h, de 2020 à 2026, avec trois seuils de compression (5, 10 et 20 % les plus étroits des 250 dernières bougies).

1. **Après une compression, le mouvement qui suit n’est guère plus grand que d’habitude.** En 4h au seuil de 5 %, l’amplitude des 20 bougies suivantes vaut 1,11 fois (petites) à 1,16 fois (grosses) celle d’un instant quelconque, mesurée en ATR. En 1h, c’est 1,02 à 1,06 fois : rien. Les petites cryptos ne réagissent pas plus fort que les grosses ; c’est même l’inverse.
2. **Le sens de la cassure ne se lit pas mieux pendant une compression.** Les meilleurs indices (prix au-dessus de la moyenne des bandes, RSI > 50, prix au-dessus de la SMA 50) donnent le bon côté 55 à 65 % du temps. Mais le témoin, c’est-à-dire le même indice à des instants quelconques hors compression, fait aussi bien (57 à 65 %). Ce n’est pas la compression qui informe : c’est simplement que le prix sort plus souvent par la bande dont il est déjà proche. Le flux acheteur (part des achats « taker ») pendant la compression ne prédit rien (51 à 55 %), petites comme grosses.
3. **Anticiper la cassure ne rapporte rien sur les petites cryptos.** Les trades sont négatifs en 1h, nuls en 4h, et pires après juillet 2024. Sur les grosses en 4h, entrer dans le sens de la tendance (SMA 50 ou RSI) au moment de la compression gagne bien (+0,4 R, y compris après 2024). Mais le même trade pris n’importe quand hors compression gagne autant ou plus (+0,4 à +0,7 R). C’est l’effet « tendance et continuation » déjà trouvé sur BTC/ETH 4h, pas un effet de la compression.
4. **Attendre la cassure qui suit une compression n’est pas mieux que prendre n’importe quelle cassure.** Sur les grosses en 4h, la continuation après compression fait +0,5 R avant juillet 2024 puis 0 après, alors que les cassures ordinaires tiennent (+0,3 R, t 3). Sur les petites, toutes les cassures perdent une fois les frais réalistes payés (0,1 % par côté).

**Conclusion : la compression n’est pas un signal exploitable, ni sur les petites cryptos ni sur les grosses.** Elle annonce un léger retour de la volatilité à la normale, pas un mouvement violent ni un sens. Il y a beaucoup de tests (7 indices × 3 seuils × 2 unités de temps × 2 groupes) : un t de 2 isolé ne veut rien dire ici.

Limites : la liste des petites cryptos ne contient que des cryptos toujours cotées en 2026, ce qui crée un biais du survivant (pas de cryptos retirées de la cote). Les petites cryptos à très faible volume (moins de 5 M$ par jour) ne sont pas représentées. Il n’y a pas de 15m, où la continuation perdait déjà.

## 1h — squeeze = largeur sous le centile 5 % de ses 250 dernières valeurs

### 1. Un mouvement suit-il ?

| Groupe | Squeezes | Amplitude des 20 bougies suivantes (médiane) | Instants au hasard | Rapport | Cassure d’un côté dans les 50 bougies |
|---|---|---|---|---|---|
| Faible volume | 4456 | 4.53 ATR | 4.29 ATR | ×1.06 | 99.9 % |
| Gros volume | 2652 | 4.39 ATR | 4.18 ATR | ×1.05 | 100.0 % |

### 2. Peut-on prévoir le côté de la cassure ?

*Part des squeezes où le prédicteur annonçait le bon côté (± intervalle à 95 %), avant juillet 2024 puis après ; et le trade « anticipé » (entrée au squeeze dans le sens du prédicteur). Le témoin applique le même prédicteur à des instants au hasard hors compression : s’il fait aussi bien, ce n’est pas la compression qui informe.*

| Groupe | Prédicteur | Bon côté, calibration | Bon côté, après | Témoin hors compression | Trade anticipé, calibration | Trade anticipé, après | Même trade hors compression (toute la période) |
|---|---|---|---|---|---|---|---|
| Faible volume | Tendance : clôture au-dessus de la SMA 50 | 51.8 % ± 1.9 (2798) | 53.4 % ± 2.4 (1653) | 58.2 % | 2798 · -0.148 R · t -2.8 | 1653 · +0.029 R · t 0.3 | 4402 · -0.129 R · t -2.7 |
| Faible volume | Pente de la SMA 50 (10 bougies) | 50.4 % ± 1.9 (2798) | 47.5 % ± 2.4 (1652) | 54.8 % | 2798 · -0.122 R · t -2.3 | 1652 · -0.142 R · t -1.8 | 4401 · -0.140 R · t -3.1 |
| Faible volume | Position dans les bandes (%B > 50 %) | 60.1 % ± 1.8 (2798) | 63.6 % ± 2.3 (1653) | 59.9 % | 2798 · -0.134 R · t -2.5 | 1653 · +0.049 R · t 0.5 | 4402 · -0.108 R · t -2.2 |
| Faible volume | RSI 14 > 50 | 55.8 % ± 1.8 (2798) | 59.5 % ± 2.4 (1653) | 59.0 % | 2798 · -0.129 R · t -2.4 | 1653 · +0.105 R · t 1.1 | 4402 · -0.143 R · t -2.9 |
| Faible volume | Mouvement des 20 bougies précédentes | 48.0 % ± 1.9 (2797) | 49.5 % ± 2.4 (1653) | 57.6 % | 2797 · -0.147 R · t -2.9 | 1653 · +0.005 R · t 0.1 | 4385 · -0.147 R · t -3.1 |
| Faible volume | Flux acheteur pendant la compression (10 bougies) | 50.7 % ± 1.9 (2798) | 52.8 % ± 2.4 (1653) | 55.9 % | 2798 · -0.121 R · t -2.3 | 1653 · -0.096 R · t -1.4 | 4402 · -0.059 R · t -1.3 |
| Faible volume | Volume en baisse puis bougie verte | 57.9 % ± 1.9 (2678) | 59.1 % ± 2.5 (1514) | 54.2 % | 2678 · -0.046 R · t -0.8 | 1514 · -0.068 R · t -1.0 | 4218 · -0.197 R · t -4.3 |
| Gros volume | Tendance : clôture au-dessus de la SMA 50 | 54.4 % ± 2.3 (1819) | 54.6 % ± 3.4 (833) | 58.7 % | 1819 · +0.128 R · t 1.7 | 833 · +0.012 R · t 0.1 | 2617 · +0.068 R · t 1.0 |
| Gros volume | Pente de la SMA 50 (10 bougies) | 52.9 % ± 2.3 (1818) | 52.0 % ± 3.4 (833) | 55.0 % | 1818 · +0.097 R · t 1.3 | 833 · -0.043 R · t -0.5 | 2616 · +0.030 R · t 0.5 |
| Gros volume | Position dans les bandes (%B > 50 %) | 60.1 % ± 2.3 (1819) | 62.4 % ± 3.3 (833) | 61.3 % | 1819 · -0.008 R · t -0.1 | 833 · -0.123 R · t -1.4 | 2617 · +0.075 R · t 1.1 |
| Gros volume | RSI 14 > 50 | 57.2 % ± 2.3 (1819) | 57.6 % ± 3.4 (833) | 60.4 % | 1819 · +0.028 R · t 0.4 | 833 · -0.078 R · t -0.9 | 2617 · +0.059 R · t 0.8 |
| Gros volume | Mouvement des 20 bougies précédentes | 49.3 % ± 2.3 (1819) | 49.3 % ± 3.4 (833) | 59.0 % | 1819 · +0.059 R · t 0.8 | 833 · -0.038 R · t -0.4 | 2616 · +0.063 R · t 0.9 |
| Gros volume | Flux acheteur pendant la compression (10 bougies) | 52.8 % ± 2.3 (1819) | 53.3 % ± 3.4 (833) | 57.2 % | 1819 · -0.031 R · t -0.5 | 833 · -0.087 R · t -1.0 | 2617 · +0.046 R · t 0.7 |
| Gros volume | Volume en baisse puis bougie verte | 55.0 % ± 2.3 (1782) | 55.9 % ± 3.4 (828) | 57.2 % | 1782 · -0.108 R · t -1.7 | 828 · -0.213 R · t -2.5 | 2596 · +0.012 R · t 0.2 |

### 3. Attendre la cassure puis suivre

| Groupe | Cassure après squeeze : calibration | après | Toutes les autres cassures : calibration | après |
|---|---|---|---|---|
| Faible volume | 2798 · -0.204 R · t -3.8 | 1653 · -0.069 R · t -0.8 | 20627 · -0.237 R · t -11.8 | 10778 · -0.194 R · t -6.4 |
| Gros volume | 1819 · +0.073 R · t 0.9 | 833 · -0.137 R · t -1.5 | 13310 · +0.012 R · t 0.4 | 6935 · +0.081 R · t 1.9 |

## 1h — squeeze = largeur sous le centile 10 % de ses 250 dernières valeurs

### 1. Un mouvement suit-il ?

| Groupe | Squeezes | Amplitude des 20 bougies suivantes (médiane) | Instants au hasard | Rapport | Cassure d’un côté dans les 50 bougies |
|---|---|---|---|---|---|
| Faible volume | 6052 | 4.47 ATR | 4.29 ATR | ×1.04 | 99.9 % |
| Gros volume | 3618 | 4.28 ATR | 4.21 ATR | ×1.02 | 99.9 % |

### 2. Peut-on prévoir le côté de la cassure ?

*Part des squeezes où le prédicteur annonçait le bon côté (± intervalle à 95 %), avant juillet 2024 puis après ; et le trade « anticipé » (entrée au squeeze dans le sens du prédicteur). Le témoin applique le même prédicteur à des instants au hasard hors compression : s’il fait aussi bien, ce n’est pas la compression qui informe.*

| Groupe | Prédicteur | Bon côté, calibration | Bon côté, après | Témoin hors compression | Trade anticipé, calibration | Trade anticipé, après | Même trade hors compression (toute la période) |
|---|---|---|---|---|---|---|---|
| Faible volume | Tendance : clôture au-dessus de la SMA 50 | 51.8 % ± 1.6 (3818) | 51.3 % ± 2.1 (2228) | 57.4 % | 3818 · -0.116 R · t -2.6 | 2228 · -0.204 R · t -3.3 | 5982 · -0.095 R · t -2.2 |
| Faible volume | Pente de la SMA 50 (10 bougies) | 49.4 % ± 1.6 (3817) | 46.4 % ± 2.1 (2228) | 54.2 % | 3817 · -0.137 R · t -3.2 | 2228 · -0.279 R · t -4.7 | 5982 · -0.101 R · t -2.5 |
| Faible volume | Position dans les bandes (%B > 50 %) | 59.8 % ± 1.6 (3818) | 61.9 % ± 2.0 (2228) | 58.7 % | 3818 · -0.160 R · t -3.8 | 2228 · -0.087 R · t -1.0 | 5982 · -0.110 R · t -2.5 |
| Faible volume | RSI 14 > 50 | 55.8 % ± 1.6 (3818) | 56.1 % ± 2.1 (2228) | 58.4 % | 3818 · -0.121 R · t -2.7 | 2228 · -0.155 R · t -2.4 | 5982 · -0.122 R · t -2.8 |
| Faible volume | Mouvement des 20 bougies précédentes | 48.2 % ± 1.6 (3817) | 47.2 % ± 2.1 (2226) | 56.8 % | 3817 · -0.143 R · t -3.3 | 2226 · -0.212 R · t -3.3 | 5951 · -0.103 R · t -2.4 |
| Faible volume | Flux acheteur pendant la compression (10 bougies) | 51.1 % ± 1.6 (3818) | 52.4 % ± 2.1 (2228) | 54.4 % | 3818 · -0.114 R · t -2.6 | 2228 · -0.181 R · t -2.7 | 5982 · -0.110 R · t -2.7 |
| Faible volume | Volume en baisse puis bougie verte | 55.8 % ± 1.6 (3657) | 59.0 % ± 2.1 (2019) | 54.7 % | 3657 · -0.146 R · t -3.3 | 2019 · -0.045 R · t -0.5 | 5748 · -0.191 R · t -4.8 |
| Gros volume | Tendance : clôture au-dessus de la SMA 50 | 52.0 % ± 2.0 (2442) | 54.7 % ± 2.8 (1173) | 57.5 % | 2442 · -0.011 R · t -0.2 | 1173 · -0.027 R · t -0.3 | 3589 · +0.109 R · t 1.7 |
| Gros volume | Pente de la SMA 50 (10 bougies) | 50.3 % ± 2.0 (2442) | 50.2 % ± 2.9 (1173) | 55.2 % | 2442 · +0.001 R · t 0.0 | 1173 · -0.096 R · t -1.3 | 3589 · +0.150 R · t 2.5 |
| Gros volume | Position dans les bandes (%B > 50 %) | 59.8 % ± 1.9 (2442) | 62.2 % ± 2.8 (1173) | 58.8 % | 2442 · -0.087 R · t -1.5 | 1173 · -0.023 R · t -0.3 | 3589 · +0.084 R · t 1.3 |
| Gros volume | RSI 14 > 50 | 54.8 % ± 2.0 (2442) | 58.1 % ± 2.8 (1173) | 58.5 % | 2442 · -0.059 R · t -1.0 | 1173 · -0.017 R · t -0.2 | 3589 · +0.108 R · t 1.7 |
| Gros volume | Mouvement des 20 bougies précédentes | 47.4 % ± 2.0 (2442) | 48.9 % ± 2.9 (1173) | 57.5 % | 2442 · -0.067 R · t -1.2 | 1173 · -0.098 R · t -1.3 | 3588 · +0.095 R · t 1.5 |
| Gros volume | Flux acheteur pendant la compression (10 bougies) | 50.6 % ± 2.0 (2442) | 52.0 % ± 2.9 (1173) | 55.3 % | 2442 · -0.179 R · t -3.6 | 1173 · -0.051 R · t -0.7 | 3589 · -0.015 R · t -0.3 |
| Gros volume | Volume en baisse puis bougie verte | 55.9 % ± 2.0 (2416) | 57.2 % ± 2.8 (1164) | 54.8 % | 2416 · -0.082 R · t -1.5 | 1164 · -0.105 R · t -1.4 | 3560 · -0.025 R · t -0.4 |

### 3. Attendre la cassure puis suivre

| Groupe | Cassure après squeeze : calibration | après | Toutes les autres cassures : calibration | après |
|---|---|---|---|---|
| Faible volume | 3818 · -0.183 R · t -4.1 | 2228 · -0.165 R · t -2.3 | 19612 · -0.242 R · t -11.7 | 10219 · -0.179 R · t -5.8 |
| Gros volume | 2442 · -0.024 R · t -0.4 | 1173 · -0.079 R · t -1.0 | 12701 · +0.026 R · t 0.9 | 6597 · +0.084 R · t 1.9 |

## 1h — squeeze = largeur sous le centile 20 % de ses 250 dernières valeurs

### 1. Un mouvement suit-il ?

| Groupe | Squeezes | Amplitude des 20 bougies suivantes (médiane) | Instants au hasard | Rapport | Cassure d’un côté dans les 50 bougies |
|---|---|---|---|---|---|
| Faible volume | 8287 | 4.40 ATR | 4.30 ATR | ×1.02 | 99.8 % |
| Gros volume | 5081 | 4.27 ATR | 4.32 ATR | ×0.99 | 99.8 % |

### 2. Peut-on prévoir le côté de la cassure ?

*Part des squeezes où le prédicteur annonçait le bon côté (± intervalle à 95 %), avant juillet 2024 puis après ; et le trade « anticipé » (entrée au squeeze dans le sens du prédicteur). Le témoin applique le même prédicteur à des instants au hasard hors compression : s’il fait aussi bien, ce n’est pas la compression qui informe.*

| Groupe | Prédicteur | Bon côté, calibration | Bon côté, après | Témoin hors compression | Trade anticipé, calibration | Trade anticipé, après | Même trade hors compression (toute la période) |
|---|---|---|---|---|---|---|---|
| Faible volume | Tendance : clôture au-dessus de la SMA 50 | 51.6 % ± 1.4 (5264) | 49.5 % ± 1.8 (3010) | 57.1 % | 5264 · -0.163 R · t -4.5 | 3010 · -0.347 R · t -7.9 | 8181 · -0.148 R · t -3.7 |
| Faible volume | Pente de la SMA 50 (10 bougies) | 48.8 % ± 1.4 (5263) | 46.8 % ± 1.8 (3009) | 53.0 % | 5263 · -0.178 R · t -4.9 | 3009 · -0.360 R · t -8.2 | 8181 · -0.172 R · t -5.1 |
| Faible volume | Position dans les bandes (%B > 50 %) | 59.7 % ± 1.3 (5264) | 59.1 % ± 1.8 (3010) | 59.0 % | 5264 · -0.146 R · t -3.8 | 3010 · -0.305 R · t -5.9 | 8181 · -0.145 R · t -3.6 |
| Faible volume | RSI 14 > 50 | 55.9 % ± 1.3 (5264) | 53.7 % ± 1.8 (3010) | 58.3 % | 5264 · -0.134 R · t -3.5 | 3010 · -0.336 R · t -7.1 | 8181 · -0.165 R · t -4.1 |
| Faible volume | Mouvement des 20 bougies précédentes | 49.0 % ± 1.4 (5263) | 47.6 % ± 1.8 (3010) | 56.4 % | 5263 · -0.126 R · t -3.4 | 3010 · -0.244 R · t -5.0 | 8145 · -0.178 R · t -4.5 |
| Faible volume | Flux acheteur pendant la compression (10 bougies) | 52.0 % ± 1.3 (5264) | 52.9 % ± 1.8 (3010) | 54.0 % | 5264 · -0.097 R · t -2.6 | 3010 · -0.229 R · t -4.9 | 8181 · -0.143 R · t -3.8 |
| Faible volume | Volume en baisse puis bougie verte | 56.0 % ± 1.4 (5044) | 54.4 % ± 1.9 (2758) | 56.1 % | 5044 · -0.149 R · t -3.9 | 2758 · -0.303 R · t -6.2 | 7864 · -0.135 R · t -3.5 |
| Gros volume | Tendance : clôture au-dessus de la SMA 50 | 50.4 % ± 1.7 (3381) | 53.8 % ± 2.4 (1692) | 57.3 % | 3381 · -0.020 R · t -0.4 | 1692 · +0.049 R · t 0.5 | 5025 · +0.098 R · t 1.8 |
| Gros volume | Pente de la SMA 50 (10 bougies) | 49.7 % ± 1.7 (3381) | 50.4 % ± 2.4 (1692) | 55.1 % | 3381 · +0.010 R · t 0.2 | 1692 · +0.014 R · t 0.2 | 5025 · +0.151 R · t 2.9 |
| Gros volume | Position dans les bandes (%B > 50 %) | 60.2 % ± 1.7 (3381) | 60.6 % ± 2.3 (1692) | 58.5 % | 3381 · -0.041 R · t -0.8 | 1692 · -0.041 R · t -0.5 | 5025 · +0.078 R · t 1.5 |
| Gros volume | RSI 14 > 50 | 54.5 % ± 1.7 (3381) | 56.9 % ± 2.4 (1692) | 58.0 % | 3381 · -0.024 R · t -0.4 | 1692 · +0.043 R · t 0.5 | 5025 · +0.080 R · t 1.5 |
| Gros volume | Mouvement des 20 bougies précédentes | 47.1 % ± 1.7 (3381) | 49.2 % ± 2.4 (1692) | 56.5 % | 3381 · -0.039 R · t -0.7 | 1692 · -0.030 R · t -0.3 | 5022 · +0.062 R · t 1.2 |
| Gros volume | Flux acheteur pendant la compression (10 bougies) | 51.3 % ± 1.7 (3381) | 53.7 % ± 2.4 (1692) | 56.5 % | 3381 · -0.164 R · t -3.6 | 1692 · +0.036 R · t 0.5 | 5025 · +0.071 R · t 1.3 |
| Gros volume | Volume en baisse puis bougie verte | 55.0 % ± 1.7 (3341) | 56.5 % ± 2.4 (1680) | 55.0 % | 3341 · -0.066 R · t -1.3 | 1680 · -0.094 R · t -1.1 | 4985 · -0.034 R · t -0.7 |

### 3. Attendre la cassure puis suivre

| Groupe | Cassure après squeeze : calibration | après | Toutes les autres cassures : calibration | après |
|---|---|---|---|---|
| Faible volume | 5264 · -0.176 R · t -4.7 | 3010 · -0.220 R · t -3.7 | 18211 · -0.250 R · t -11.6 | 9462 · -0.161 R · t -5.0 |
| Gros volume | 3381 · -0.009 R · t -0.2 | 1692 · +0.041 R · t 0.5 | 11788 · +0.026 R · t 0.9 | 6084 · +0.064 R · t 1.4 |

## 4h — squeeze = largeur sous le centile 5 % de ses 250 dernières valeurs

### 1. Un mouvement suit-il ?

| Groupe | Squeezes | Amplitude des 20 bougies suivantes (médiane) | Instants au hasard | Rapport | Cassure d’un côté dans les 50 bougies |
|---|---|---|---|---|---|
| Faible volume | 1095 | 4.63 ATR | 4.15 ATR | ×1.11 | 100.0 % |
| Gros volume | 797 | 4.97 ATR | 4.29 ATR | ×1.16 | 100.0 % |

### 2. Peut-on prévoir le côté de la cassure ?

*Part des squeezes où le prédicteur annonçait le bon côté (± intervalle à 95 %), avant juillet 2024 puis après ; et le trade « anticipé » (entrée au squeeze dans le sens du prédicteur). Le témoin applique le même prédicteur à des instants au hasard hors compression : s’il fait aussi bien, ce n’est pas la compression qui informe.*

| Groupe | Prédicteur | Bon côté, calibration | Bon côté, après | Témoin hors compression | Trade anticipé, calibration | Trade anticipé, après | Même trade hors compression (toute la période) |
|---|---|---|---|---|---|---|---|
| Faible volume | Tendance : clôture au-dessus de la SMA 50 | 54.4 % ± 3.7 (691) | 58.2 % ± 4.8 (404) | 59.6 % | 691 · -0.057 R · t -0.6 | 404 · -0.044 R · t -0.4 | 1075 · +0.068 R · t 0.7 |
| Faible volume | Pente de la SMA 50 (10 bougies) | 48.4 % ± 3.7 (690) | 53.3 % ± 4.9 (403) | 55.7 % | 690 · -0.130 R · t -1.3 | 403 · +0.059 R · t 0.5 | 1075 · +0.177 R · t 1.7 |
| Faible volume | Position dans les bandes (%B > 50 %) | 56.6 % ± 3.7 (691) | 63.6 % ± 4.7 (404) | 58.2 % | 691 · -0.167 R · t -1.5 | 404 · +0.093 R · t 0.7 | 1075 · -0.039 R · t -0.4 |
| Faible volume | RSI 14 > 50 | 58.2 % ± 3.7 (691) | 60.1 % ± 4.8 (404) | 59.3 % | 691 · -0.115 R · t -1.1 | 404 · -0.030 R · t -0.3 | 1075 · -0.011 R · t -0.1 |
| Faible volume | Mouvement des 20 bougies précédentes | 50.4 % ± 3.7 (691) | 51.2 % ± 4.9 (404) | 57.5 % | 691 · -0.164 R · t -1.7 | 404 · -0.202 R · t -2.1 | 1074 · +0.013 R · t 0.1 |
| Faible volume | Flux acheteur pendant la compression (10 bougies) | 51.4 % ± 3.7 (691) | 50.5 % ± 4.9 (404) | 50.0 % | 691 · -0.116 R · t -1.1 | 404 · +0.031 R · t 0.2 | 1075 · -0.110 R · t -1.3 |
| Faible volume | Volume en baisse puis bougie verte | 56.6 % ± 3.7 (671) | 56.1 % ± 4.9 (387) | 53.5 % | 671 · -0.142 R · t -1.3 | 387 · -0.006 R · t -0.0 | 1059 · -0.015 R · t -0.2 |
| Gros volume | Tendance : clôture au-dessus de la SMA 50 | 52.4 % ± 4.2 (531) | 60.5 % ± 5.9 (266) | 62.5 % | 531 · +0.403 R · t 2.4 | 266 · +0.439 R · t 2.4 | 793 · +0.707 R · t 4.1 |
| Gros volume | Pente de la SMA 50 (10 bougies) | 45.2 % ± 4.2 (531) | 57.5 % ± 5.9 (266) | 59.1 % | 531 · +0.032 R · t 0.2 | 266 · +0.397 R · t 2.2 | 792 · +0.626 R · t 3.8 |
| Gros volume | Position dans les bandes (%B > 50 %) | 59.1 % ± 4.2 (531) | 65.8 % ± 5.7 (266) | 63.8 % | 531 · +0.349 R · t 1.9 | 266 · +0.199 R · t 1.1 | 793 · +0.686 R · t 4.0 |
| Gros volume | RSI 14 > 50 | 55.0 % ± 4.2 (531) | 64.3 % ± 5.8 (266) | 64.2 % | 531 · +0.408 R · t 2.4 | 266 · +0.329 R · t 1.8 | 793 · +0.726 R · t 4.2 |
| Gros volume | Mouvement des 20 bougies précédentes | 44.8 % ± 4.2 (531) | 48.1 % ± 6.0 (266) | 61.8 % | 531 · +0.033 R · t 0.3 | 266 · +0.080 R · t 0.5 | 793 · +0.672 R · t 3.9 |
| Gros volume | Flux acheteur pendant la compression (10 bougies) | 53.5 % ± 4.2 (531) | 54.9 % ± 6.0 (266) | 58.1 % | 531 · +0.158 R · t 1.2 | 266 · +0.384 R · t 1.6 | 793 · +0.380 R · t 2.7 |
| Gros volume | Volume en baisse puis bougie verte | 54.6 % ± 4.2 (529) | 55.5 % ± 6.0 (265) | 57.8 % | 529 · +0.252 R · t 1.8 | 265 · +0.190 R · t 0.8 | 790 · +0.567 R · t 3.6 |

### 3. Attendre la cassure puis suivre

| Groupe | Cassure après squeeze : calibration | après | Toutes les autres cassures : calibration | après |
|---|---|---|---|---|
| Faible volume | 691 · +0.063 R · t 0.5 | 404 · +0.003 R · t 0.0 | 5084 · -0.081 R · t -1.9 | 2796 · -0.169 R · t -3.2 |
| Gros volume | 531 · +0.515 R · t 2.8 | 266 · +0.025 R · t 0.1 | 3376 · +0.360 R · t 5.5 | 1722 · +0.293 R · t 3.1 |

## 4h — squeeze = largeur sous le centile 10 % de ses 250 dernières valeurs

### 1. Un mouvement suit-il ?

| Groupe | Squeezes | Amplitude des 20 bougies suivantes (médiane) | Instants au hasard | Rapport | Cassure d’un côté dans les 50 bougies |
|---|---|---|---|---|---|
| Faible volume | 1522 | 4.48 ATR | 4.20 ATR | ×1.07 | 100.0 % |
| Gros volume | 1085 | 4.85 ATR | 4.35 ATR | ×1.11 | 100.0 % |

### 2. Peut-on prévoir le côté de la cassure ?

*Part des squeezes où le prédicteur annonçait le bon côté (± intervalle à 95 %), avant juillet 2024 puis après ; et le trade « anticipé » (entrée au squeeze dans le sens du prédicteur). Le témoin applique le même prédicteur à des instants au hasard hors compression : s’il fait aussi bien, ce n’est pas la compression qui informe.*

| Groupe | Prédicteur | Bon côté, calibration | Bon côté, après | Témoin hors compression | Trade anticipé, calibration | Trade anticipé, après | Même trade hors compression (toute la période) |
|---|---|---|---|---|---|---|---|
| Faible volume | Tendance : clôture au-dessus de la SMA 50 | 52.7 % ± 3.2 (932) | 59.0 % ± 4.0 (590) | 62.6 % | 932 · +0.085 R · t 0.7 | 590 · -0.015 R · t -0.2 | 1501 · +0.087 R · t 1.2 |
| Faible volume | Pente de la SMA 50 (10 bougies) | 48.4 % ± 3.2 (931) | 53.4 % ± 4.0 (590) | 56.0 % | 931 · -0.062 R · t -0.7 | 590 · +0.039 R · t 0.4 | 1501 · +0.051 R · t 0.7 |
| Faible volume | Position dans les bandes (%B > 50 %) | 57.2 % ± 3.2 (932) | 64.1 % ± 3.9 (590) | 64.6 % | 932 · -0.029 R · t -0.2 | 590 · -0.081 R · t -0.8 | 1501 · +0.034 R · t 0.5 |
| Faible volume | RSI 14 > 50 | 55.3 % ± 3.2 (932) | 61.4 % ± 3.9 (590) | 65.3 % | 932 · -0.003 R · t -0.0 | 590 · -0.062 R · t -0.6 | 1501 · +0.101 R · t 1.4 |
| Faible volume | Mouvement des 20 bougies précédentes | 50.9 % ± 3.2 (930) | 52.9 % ± 4.0 (590) | 62.7 % | 930 · -0.100 R · t -1.2 | 590 · -0.198 R · t -2.5 | 1498 · +0.073 R · t 1.0 |
| Faible volume | Flux acheteur pendant la compression (10 bougies) | 51.0 % ± 3.2 (932) | 51.4 % ± 4.0 (590) | 51.9 % | 932 · -0.027 R · t -0.2 | 590 · +0.022 R · t 0.2 | 1501 · -0.149 R · t -2.2 |
| Faible volume | Volume en baisse puis bougie verte | 53.5 % ± 3.2 (916) | 52.0 % ± 4.1 (563) | 56.1 % | 916 · -0.203 R · t -1.9 | 563 · -0.323 R · t -3.3 | 1475 · -0.039 R · t -0.5 |
| Gros volume | Tendance : clôture au-dessus de la SMA 50 | 51.3 % ± 3.6 (721) | 58.5 % ± 5.1 (364) | 60.6 % | 721 · +0.216 R · t 1.7 | 364 · +0.449 R · t 2.5 | 1071 · +0.474 R · t 3.4 |
| Gros volume | Pente de la SMA 50 (10 bougies) | 45.4 % ± 3.6 (721) | 54.7 % ± 5.1 (364) | 55.1 % | 721 · -0.019 R · t -0.2 | 364 · +0.379 R · t 2.1 | 1071 · +0.424 R · t 3.2 |
| Gros volume | Position dans les bandes (%B > 50 %) | 63.5 % ± 3.5 (721) | 62.4 % ± 5.0 (364) | 59.8 % | 721 · +0.300 R · t 2.0 | 364 · +0.214 R · t 1.2 | 1071 · +0.433 R · t 3.1 |
| Gros volume | RSI 14 > 50 | 56.6 % ± 3.6 (721) | 61.0 % ± 5.0 (364) | 60.7 % | 721 · +0.280 R · t 2.1 | 364 · +0.364 R · t 2.0 | 1071 · +0.464 R · t 3.3 |
| Gros volume | Mouvement des 20 bougies précédentes | 48.8 % ± 3.6 (721) | 48.4 % ± 5.1 (364) | 59.3 % | 721 · +0.169 R · t 1.5 | 364 · -0.032 R · t -0.2 | 1071 · +0.449 R · t 3.3 |
| Gros volume | Flux acheteur pendant la compression (10 bougies) | 55.8 % ± 3.6 (721) | 53.6 % ± 5.1 (364) | 56.5 % | 721 · +0.038 R · t 0.4 | 364 · +0.232 R · t 1.4 | 1071 · +0.320 R · t 2.5 |
| Gros volume | Volume en baisse puis bougie verte | 54.5 % ± 3.6 (719) | 56.0 % ± 5.1 (364) | 56.6 % | 719 · +0.046 R · t 0.4 | 364 · -0.000 R · t -0.0 | 1068 · +0.326 R · t 2.7 |

### 3. Attendre la cassure puis suivre

| Groupe | Cassure après squeeze : calibration | après | Toutes les autres cassures : calibration | après |
|---|---|---|---|---|
| Faible volume | 932 · +0.070 R · t 0.6 | 590 · -0.083 R · t -0.8 | 4848 · -0.091 R · t -2.1 | 2619 · -0.155 R · t -2.8 |
| Gros volume | 721 · +0.255 R · t 1.9 | 364 · -0.056 R · t -0.4 | 3189 · +0.404 R · t 5.8 | 1619 · +0.321 R · t 3.1 |

## 4h — squeeze = largeur sous le centile 20 % de ses 250 dernières valeurs

### 1. Un mouvement suit-il ?

| Groupe | Squeezes | Amplitude des 20 bougies suivantes (médiane) | Instants au hasard | Rapport | Cassure d’un côté dans les 50 bougies |
|---|---|---|---|---|---|
| Faible volume | 2159 | 4.44 ATR | 4.11 ATR | ×1.08 | 100.0 % |
| Gros volume | 1458 | 4.61 ATR | 4.38 ATR | ×1.05 | 99.9 % |

### 2. Peut-on prévoir le côté de la cassure ?

*Part des squeezes où le prédicteur annonçait le bon côté (± intervalle à 95 %), avant juillet 2024 puis après ; et le trade « anticipé » (entrée au squeeze dans le sens du prédicteur). Le témoin applique le même prédicteur à des instants au hasard hors compression : s’il fait aussi bien, ce n’est pas la compression qui informe.*

| Groupe | Prédicteur | Bon côté, calibration | Bon côté, après | Témoin hors compression | Trade anticipé, calibration | Trade anticipé, après | Même trade hors compression (toute la période) |
|---|---|---|---|---|---|---|---|
| Faible volume | Tendance : clôture au-dessus de la SMA 50 | 52.6 % ± 2.7 (1330) | 54.5 % ± 3.4 (828) | 58.2 % | 1330 · +0.131 R · t 1.4 | 828 · -0.091 R · t -1.1 | 2128 · +0.022 R · t 0.3 |
| Faible volume | Pente de la SMA 50 (10 bougies) | 51.8 % ± 2.7 (1329) | 51.0 % ± 3.4 (828) | 55.3 % | 1329 · +0.114 R · t 1.3 | 828 · -0.078 R · t -1.0 | 2128 · +0.068 R · t 1.0 |
| Faible volume | Position dans les bandes (%B > 50 %) | 59.9 % ± 2.6 (1330) | 65.6 % ± 3.2 (828) | 59.1 % | 1330 · +0.096 R · t 0.9 | 828 · -0.054 R · t -0.6 | 2128 · -0.029 R · t -0.4 |
| Faible volume | RSI 14 > 50 | 56.6 % ± 2.7 (1330) | 59.8 % ± 3.3 (828) | 58.9 % | 1330 · +0.117 R · t 1.2 | 828 · -0.121 R · t -1.5 | 2128 · -0.021 R · t -0.3 |
| Faible volume | Mouvement des 20 bougies précédentes | 50.6 % ± 2.7 (1330) | 48.2 % ± 3.4 (827) | 58.3 % | 1330 · +0.072 R · t 0.8 | 827 · -0.277 R · t -4.2 | 2122 · +0.010 R · t 0.1 |
| Faible volume | Flux acheteur pendant la compression (10 bougies) | 51.1 % ± 2.7 (1330) | 52.2 % ± 3.4 (828) | 53.8 % | 1330 · +0.041 R · t 0.4 | 828 · +0.033 R · t 0.4 | 2128 · +0.078 R · t 1.2 |
| Faible volume | Volume en baisse puis bougie verte | 53.9 % ± 2.7 (1308) | 57.6 % ± 3.4 (793) | 55.4 % | 1308 · -0.056 R · t -0.7 | 793 · -0.133 R · t -1.6 | 2095 · -0.082 R · t -1.2 |
| Gros volume | Tendance : clôture au-dessus de la SMA 50 | 53.3 % ± 3.1 (968) | 52.7 % ± 4.4 (488) | 62.7 % | 968 · +0.367 R · t 3.1 | 488 · +0.158 R · t 1.1 | 1445 · +0.411 R · t 4.0 |
| Gros volume | Pente de la SMA 50 (10 bougies) | 49.1 % ± 3.1 (968) | 51.0 % ± 4.4 (488) | 56.0 % | 968 · +0.246 R · t 2.2 | 488 · +0.084 R · t 0.6 | 1445 · +0.475 R · t 4.6 |
| Gros volume | Position dans les bandes (%B > 50 %) | 62.2 % ± 3.1 (968) | 59.4 % ± 4.4 (488) | 63.7 % | 968 · +0.506 R · t 3.8 | 488 · +0.007 R · t 0.1 | 1445 · +0.429 R · t 4.1 |
| Gros volume | RSI 14 > 50 | 57.9 % ± 3.1 (968) | 55.1 % ± 4.4 (488) | 63.5 % | 968 · +0.387 R · t 3.2 | 488 · -0.028 R · t -0.2 | 1445 · +0.406 R · t 3.9 |
| Gros volume | Mouvement des 20 bougies précédentes | 51.3 % ± 3.1 (968) | 47.7 % ± 4.4 (488) | 61.3 % | 968 · +0.368 R · t 3.2 | 488 · +0.110 R · t 0.8 | 1445 · +0.389 R · t 3.8 |
| Gros volume | Flux acheteur pendant la compression (10 bougies) | 55.2 % ± 3.1 (968) | 53.9 % ± 4.4 (488) | 57.5 % | 968 · +0.178 R · t 1.8 | 488 · +0.058 R · t 0.5 | 1445 · +0.250 R · t 2.6 |
| Gros volume | Volume en baisse puis bougie verte | 55.1 % ± 3.1 (965) | 53.9 % ± 4.4 (486) | 55.1 % | 965 · +0.195 R · t 1.8 | 486 · +0.092 R · t 0.6 | 1439 · +0.155 R · t 1.7 |

### 3. Attendre la cassure puis suivre

| Groupe | Cassure après squeeze : calibration | après | Toutes les autres cassures : calibration | après |
|---|---|---|---|---|
| Faible volume | 1330 · +0.161 R · t 1.7 | 828 · -0.171 R · t -2.1 | 4451 · -0.128 R · t -2.9 | 2387 · -0.142 R · t -2.4 |
| Gros volume | 968 · +0.345 R · t 2.8 | 488 · -0.036 R · t -0.3 | 2937 · +0.388 R · t 5.4 | 1499 · +0.346 R · t 3.2 |
