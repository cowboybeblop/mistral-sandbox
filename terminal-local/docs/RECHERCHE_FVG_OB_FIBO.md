# Recherche par backtest : FVG, order blocks, Fibonacci (retracements et extensions)

Données : archives Binance spot (data.binance.vision). Calibration avant le 2024-07-01, hors échantillon après. Frais : 0,02 % par ordre limite, 0,07 % par stop / sortie au marché (frais + glissement). Généré par `study/zones_research.js`.

Lecture des colonnes de résultats : *trades · gagnants · espérance par trade en R (risque initial) · t de Student · espérance du jumeau au hasard (même instant, mêmes distances, sens tiré au sort)*. Une stratégie n’a un avantage crédible que si l’espérance hors échantillon est positive, nettement au-dessus du hasard, avec t ≥ 2, et stable d’une année sur l’autre.


## Synthèse

6 010 configurations testées en tout. Candidats qui restent positifs hors échantillon (≥ 30 trades, t ≥ 2, calibration positive, au moins 0,1 R au-dessus du hasard) : **0**.

Avec autant d’essais, quelques candidats apparaissent par hasard (environ 2,5 % des configurations franchissent t ≥ 2 sans aucun avantage) : un candidat n’est crédible que s’il se retrouve sur plusieurs timeframes ou actifs et sous plusieurs réglages voisins.


## BTCUSDT-4h (2018-01-01 → 2026-11-30, 19 520 bougies, 1 154 FVG ≥ 0,5 ATR, 400 OB)


### FVG : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 1154 | 41 % | 12 % | 39 % | 0 % | 9 % | 71 % |
| <i>Placebo, toutes</i> | 1154 | 42 % | 11 % | 42 % | 1 % | 5 % | 72 % |
| Taille 0,5–1 ATR | 715 | 35 % | 13 % | 44 % | 0 % | 8 % | 78 % |
| <i>Placebo 0,5–1 ATR</i> | 715 | 34 % | 13 % | 47 % | 0 % | 5 % | 77 % |
| Taille 1–2 ATR | 372 | 48 % | 10 % | 33 % | 0 % | 8 % | 62 % |
| <i>Placebo 1–2 ATR</i> | 372 | 52 % | 8 % | 34 % | 1 % | 5 % | 66 % |
| Taille 2–3 ATR | 57 | 65 % | 2 % | 16 % | 4 % | 14 % | 47 % |
| <i>Placebo 2–3 ATR</i> | 57 | 63 % | 7 % | 19 % | 4 % | 7 % | 49 % |
| Taille ≥ 3 ATR | 10 | 40 % | 10 % | 40 % | 0 % | 10 % | 56 % |
| <i>Placebo ≥ 3 ATR</i> | 10 | 70 % | 0 % | 20 % | 0 % | 10 % | 56 % |
| Dans le sens de l’EMA 200 | 819 | 41 % | 12 % | 37 % | 0 % | 9 % | 70 % |
| Contre le sens de l’EMA 200 | 335 | 40 % | 10 % | 43 % | 0 % | 7 % | 74 % |

### Order blocks : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 400 | 35 % | 14 % | 31 % | 0 % | 20 % | 76 % |
| <i>Placebo, toutes</i> | 400 | 34 % | 14 % | 38 % | 0 % | 14 % | 73 % |
| Taille 0,5–1 ATR | 318 | 34 % | 15 % | 32 % | 0 % | 19 % | 77 % |
| <i>Placebo 0,5–1 ATR</i> | 318 | 31 % | 15 % | 39 % | 0 % | 15 % | 75 % |
| Taille 1–2 ATR | 78 | 40 % | 8 % | 27 % | 0 % | 26 % | 69 % |
| <i>Placebo 1–2 ATR</i> | 78 | 46 % | 10 % | 33 % | 0 % | 10 % | 66 % |
| Taille 2–3 ATR | 4 | 50 % | 25 % | 25 % | 0 % | 0 % | 75 % |
| <i>Placebo 2–3 ATR</i> | 4 | 25 % | 0 % | 25 % | 25 % | 25 % | 67 % |
| Taille ≥ 3 ATR | 0 | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| <i>Placebo ≥ 3 ATR</i> | 0 | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| Dans le sens de l’EMA 200 | 322 | 36 % | 11 % | 31 % | 0 % | 21 % | 74 % |
| Contre le sens de l’EMA 200 | 78 | 32 % | 22 % | 31 % | 0 % | 15 % | 83 % |

### Stratégies

| Famille | Stratégie | Par défaut — calibration | Par défaut — hors échantillon | Meilleure config (calibration) | Meilleure — hors échantillon |
|---|---|---|---|---|---|
| FVG | Rejet au 1er retour, limite au bord | 714 · 36 % · +0.051 R · t 0.91 · hasard -0.074 R | 303 · 35 % · -0.010 R · t -0.12 · hasard -0.089 R | taille petit, R:R 1, tendance avec, marge stop 0<br>279 · 56 % · +0.199 R · t 2.64 · hasard -0.177 R | 148 · 40 % · -0.241 R · t -2.68 · hasard -0.232 R |
| OB | Rejet au 1er retour, limite au bord | 198 · 38 % · +0.167 R · t 1.34 · hasard -0.111 R | 91 · 25 % · -0.331 R · t -2.36 · hasard -0.182 R | taille tous, R:R 3, tendance aucun, marge stop 0<br>198 · 33 % · +0.290 R · t 1.97 · hasard +0.032 R | 91 · 16 % · -0.436 R · t -2.74 · hasard -0.294 R |
| FVG | Rejet au 1er retour, limite au milieu (50 %) | 648 · 33 % · -0.005 R · t -0.08 · hasard -0.269 R | 282 · 29 % · -0.182 R · t -1.88 · hasard -0.482 R | taille petit, R:R 1, tendance avec, marge stop 0.25<br>262 · 52 % · +0.112 R · t 1.45 · hasard -0.250 R | 144 · 45 % · -0.096 R · t -0.98 · hasard -0.350 R |
| OB | Rejet au 1er retour, limite au milieu (50 %) | 179 · 25 % · -0.244 R · t -1.85 · hasard -0.650 R | 88 · 22 % · -0.512 R · t -3.50 · hasard -0.806 R | taille tous, R:R 3, tendance aucun, marge stop 0.25<br>179 · 27 % · -0.003 R · t -0.02 · hasard -0.079 R | 88 · 19 % · -0.332 R · t -1.93 · hasard -0.383 R |
| FVG | Rejet confirmé (clôture qui ressort de la zone) | 588 · 34 % · -0.144 R · t -2.41 · hasard -0.238 R | 225 · 31 % · -0.359 R · t -2.89 · hasard -0.382 R | taille grand, R:R 2, tendance avec, marge stop 0.25<br>31 · 48 % · +0.382 R · t 1.37 · hasard +0.025 R | 6 · 83 % · +1.403 R · t 2.83 · hasard -0.124 R |
| OB | Rejet confirmé (clôture qui ressort de la zone) | 146 · 30 % · -0.221 R · t -1.89 · hasard -0.283 R | 59 · 34 % · -0.160 R · t -0.85 · hasard -0.250 R | taille tous, R:R 2, tendance aucun, marge stop 0.25<br>146 · 38 % · +0.047 R · t 0.39 · hasard -0.005 R | 59 · 27 % · -0.304 R · t -1.74 · hasard -0.362 R |
| FVG | Rejet au 2e retour (la zone a tenu une fois) | 302 · 32 % · -0.066 R · t -0.80 · hasard -0.042 R | 117 · 24 % · -0.335 R · t -2.64 · hasard -0.317 R | taille moyen, R:R 3, tendance aucun, marge stop 0.25<br>111 · 31 % · +0.104 R · t 0.62 · hasard -0.018 R | 33 · 21 % · -0.195 R · t -0.67 · hasard -0.173 R |
| OB | Rejet au 2e retour (la zone a tenu une fois) | 77 · 36 % · +0.042 R · t 0.24 · hasard -0.160 R | 31 · 35 % · +0.050 R · t 0.17 · hasard +0.016 R | taille tous, R:R 3, tendance avec, marge stop 0.25<br>55 · 35 % · +0.333 R · t 1.28 · hasard -0.099 R | 26 · 23 % · -0.145 R · t -0.43 · hasard -0.033 R |
| FVG | Inversion (zone cassée, retest par l’autre côté) | 473 · 32 % · -0.065 R · t -0.91 · hasard -0.171 R | 226 · 37 % · +0.036 R · t 0.36 · hasard -0.099 R | taille moyen, R:R 1, tendance avec, marge stop 0.25<br>42 · 64 % · +0.278 R · t 1.81 · hasard -0.032 R | 17 · 24 % · -0.545 R · t -2.41 · hasard -0.084 R |
| OB | Inversion (zone cassée, retest par l’autre côté) | 126 · 35 % · +0.135 R · t 0.80 · hasard -0.192 R | 72 · 32 % · -0.127 R · t -0.75 · hasard -0.135 R | taille tous, R:R 3, tendance avec, marge stop 0.25<br>34 · 38 % · +0.526 R · t 1.49 · hasard -0.063 R | 9 · 22 % · -0.174 R · t -0.29 · hasard +0.218 R |
| FVG | Continuation immédiate (entrée à la formation) | 816 · 39 % · +0.086 R · t 1.70 · hasard -0.061 R | 338 · 38 % · +0.039 R · t 0.49 · hasard -0.109 R | taille grand, R:R 3, tendance aucun, marge stop 0<br>56 · 52 % · +0.689 R · t 2.94 · hasard +0.228 R | 11 · 45 % · +0.532 R · t 0.90 · hasard +0.130 R |
| OB | Continuation immédiate (entrée à la formation) | 285 · 45 % · +0.287 R · t 3.33 · hasard +0.063 R | 115 · 36 % · -0.023 R · t -0.18 · hasard +0.021 R | taille moyen, R:R 2, tendance avec, marge stop 0<br>39 · 69 % · +1.021 R · t 4.56 · hasard +0.271 R | 26 · 38 % · +0.115 R · t 0.39 · hasard +0.030 R |
| FVG | Range dans une grande zone (achat au bord éloigné) | 73 · 21 % · -0.065 R · t -0.26 · hasard -0.231 R | 23 · 17 % · -0.344 R · t -0.89 · hasard -0.510 R | taille tous, R:R 1, tendance avec, marge stop 0<br>55 · 25 % · +0.106 R · t 0.37 · hasard -0.317 R | 17 · 12 % · -0.644 R · t -1.84 · hasard -0.686 R |
| OB | Range dans une grande zone (achat au bord éloigné) | 5 · 20 % · +0.005 R · t 0.00 · hasard -0.450 R | 5 · 40 % · +0.918 R · t 0.71 · hasard +1.025 R | — | — |
| Fibo ×2 | Retracement : limite sur le niveau | 501 · 38 % · -0.076 R · t -1.37 · hasard -0.038 R | 206 · 44 % · +0.052 R · t 0.59 · hasard -0.035 R | niveau 0.786, stop 1, objectif 1.272, tendance avec<br>281 · 22 % · +0.109 R · t 0.83 · hasard +0.034 R | 107 · 24 % · +0.174 R · t 0.79 · hasard +0.151 R |
| Fibo ×2 | Retracement confirmé (rejet du niveau en clôture) | 328 · 38 % · -0.199 R · t -2.90 · hasard -0.076 R | 127 · 51 % · +0.206 R · t 1.55 · hasard -0.127 R | niveau 0.786, stop 0.886, objectif 1.272, tendance avec<br>179 · 35 % · +0.081 R · t 0.61 · hasard -0.023 R | 67 · 36 % · +0.166 R · t 0.75 · hasard +0.001 R |
| Fibo ×2 | Expansion : achat au pivot C confirmé, objectif extension | 521 · 35 % · +0.066 R · t 0.87 · hasard -0.021 R | 191 · 36 % · +0.066 R · t 0.53 · hasard +0.013 R | extension 2, repli min 0.236, repli max 0.786, tendance avec<br>372 · 27 % · +0.275 R · t 2.11 · hasard +0.110 R | 135 · 29 % · +0.263 R · t 1.23 · hasard +0.126 R |
| Fibo ×2 | Expansion : achat à la cassure de B, objectif extension | 239 · 46 % · +0.019 R · t 0.23 · hasard -0.003 R | 90 · 43 % · +0.028 R · t 0.20 · hasard -0.019 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>75 · 35 % · +0.370 R · t 1.54 · hasard +0.251 R | 40 · 38 % · +0.322 R · t 1.10 · hasard +0.286 R |
| Fibo ×3 | Retracement : limite sur le niveau | 239 · 39 % · -0.021 R · t -0.26 · hasard +0.067 R | 99 · 40 % · -0.043 R · t -0.35 · hasard -0.043 R | niveau 0.786, stop 0.886, objectif 1.272, tendance avec<br>127 · 17 % · +0.513 R · t 1.59 · hasard +0.260 R | 52 · 15 % · +0.337 R · t 0.70 · hasard -0.149 R |
| Fibo ×3 | Retracement confirmé (rejet du niveau en clôture) | 176 · 34 % · -0.105 R · t -0.92 · hasard -0.014 R | 76 · 33 % · -0.200 R · t -1.30 · hasard -0.014 R | niveau 0.786, stop 0.886, objectif 1.272, tendance avec<br>89 · 36 % · +0.490 R · t 1.96 · hasard +0.294 R | 37 · 24 % · +0.005 R · t 0.01 · hasard -0.036 R |
| Fibo ×3 | Expansion : achat au pivot C confirmé, objectif extension | 250 · 37 % · +0.153 R · t 1.31 · hasard +0.013 R | 89 · 29 % · -0.144 R · t -0.87 · hasard -0.060 R | extension 2, repli min 0.236, repli max 0.786, tendance aucun<br>250 · 30 % · +0.398 R · t 2.38 · hasard +0.171 R | 89 · 19 % · -0.183 R · t -0.87 · hasard -0.205 R |
| Fibo ×3 | Expansion : achat à la cassure de B, objectif extension | 123 · 50 % · +0.141 R · t 1.22 · hasard -0.020 R | 46 · 28 % · -0.222 R · t -1.10 · hasard +0.111 R | extension 2, repli min 0.236, repli max 0.786, tendance aucun<br>123 · 47 % · +0.293 R · t 2.12 · hasard +0.050 R | 46 · 24 % · -0.216 R · t -0.99 · hasard +0.056 R |
| Fibo ×5 | Retracement : limite sur le niveau | 93 · 42 % · +0.072 R · t 0.55 · hasard +0.120 R | 38 · 39 % · -0.072 R · t -0.36 · hasard -0.073 R | niveau 0.5, stop 0.886, objectif 1.618, tendance aucun<br>64 · 44 % · +0.288 R · t 1.42 · hasard +0.219 R | 24 · 38 % · +0.218 R · t 0.63 · hasard +0.024 R |
| Fibo ×5 | Retracement confirmé (rejet du niveau en clôture) | 76 · 34 % · +0.483 R · t 1.51 · hasard +0.364 R | 33 · 24 % · -0.104 R · t -0.31 · hasard +0.123 R | niveau 0.618, stop 0.886, objectif 1.618, tendance aucun<br>76 · 24 % · +0.713 R · t 1.58 · hasard +0.272 R | 33 · 9 % · -0.729 R · t -3.03 · hasard -0.212 R |
| Fibo ×5 | Expansion : achat au pivot C confirmé, objectif extension | 97 · 39 % · +0.272 R · t 1.45 · hasard +0.089 R | 39 · 26 % · -0.252 R · t -1.18 · hasard -0.117 R | extension 2, repli min 0.236, repli max 0.786, tendance avec<br>83 · 34 % · +0.565 R · t 1.93 · hasard +0.195 R | 37 · 24 % · +0.009 R · t 0.03 · hasard -0.063 R |
| Fibo ×5 | Expansion : achat à la cassure de B, objectif extension | 54 · 48 % · +0.265 R · t 1.32 · hasard +0.064 R | 19 · 37 % · -0.183 R · t -0.67 · hasard +0.091 R | extension 2, repli min 0.236, repli max 0.786, tendance avec<br>48 · 48 % · +0.457 R · t 1.77 · hasard +0.275 R | 18 · 33 % · -0.102 R · t -0.30 · hasard -0.051 R |

## BTCUSDT-1h (2019-01-01 → 2026-11-30, 69 325 bougies, 3 107 FVG ≥ 0,5 ATR, 1 403 OB)


### FVG : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 3107 | 40 % | 11 % | 43 % | 1 % | 6 % | 74 % |
| <i>Placebo, toutes</i> | 3107 | 40 % | 14 % | 41 % | 0 % | 4 % | 73 % |
| Taille 0,5–1 ATR | 1952 | 34 % | 13 % | 48 % | 0 % | 5 % | 80 % |
| <i>Placebo 0,5–1 ATR</i> | 1952 | 33 % | 16 % | 47 % | 0 % | 4 % | 80 % |
| Taille 1–2 ATR | 953 | 47 % | 8 % | 36 % | 1 % | 9 % | 67 % |
| <i>Placebo 1–2 ATR</i> | 953 | 50 % | 10 % | 35 % | 1 % | 5 % | 66 % |
| Taille 2–3 ATR | 150 | 60 % | 3 % | 27 % | 3 % | 7 % | 56 % |
| <i>Placebo 2–3 ATR</i> | 150 | 64 % | 4 % | 23 % | 3 % | 6 % | 46 % |
| Taille ≥ 3 ATR | 52 | 60 % | 0 % | 13 % | 8 % | 19 % | 29 % |
| <i>Placebo ≥ 3 ATR</i> | 52 | 65 % | 0 % | 21 % | 2 % | 12 % | 39 % |
| Dans le sens de l’EMA 200 | 2245 | 41 % | 11 % | 41 % | 1 % | 7 % | 74 % |
| Contre le sens de l’EMA 200 | 862 | 36 % | 11 % | 47 % | 1 % | 5 % | 75 % |

### Order blocks : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 1403 | 37 % | 15 % | 33 % | 0 % | 15 % | 72 % |
| <i>Placebo, toutes</i> | 1403 | 38 % | 15 % | 33 % | 0 % | 14 % | 72 % |
| Taille 0,5–1 ATR | 1032 | 32 % | 17 % | 35 % | 0 % | 16 % | 77 % |
| <i>Placebo 0,5–1 ATR</i> | 1032 | 33 % | 17 % | 34 % | 0 % | 16 % | 77 % |
| Taille 1–2 ATR | 340 | 51 % | 9 % | 27 % | 0 % | 13 % | 59 % |
| <i>Placebo 1–2 ATR</i> | 340 | 50 % | 11 % | 30 % | 0 % | 9 % | 62 % |
| Taille 2–3 ATR | 26 | 58 % | 4 % | 27 % | 4 % | 8 % | 58 % |
| <i>Placebo 2–3 ATR</i> | 26 | 69 % | 4 % | 27 % | 0 % | 0 % | 46 % |
| Taille ≥ 3 ATR | 5 | 60 % | 0 % | 20 % | 0 % | 20 % | 50 % |
| <i>Placebo ≥ 3 ATR</i> | 5 | 60 % | 0 % | 40 % | 0 % | 0 % | 40 % |
| Dans le sens de l’EMA 200 | 1137 | 36 % | 16 % | 32 % | 0 % | 16 % | 71 % |
| Contre le sens de l’EMA 200 | 266 | 40 % | 11 % | 36 % | 0 % | 13 % | 73 % |

### Stratégies

| Famille | Stratégie | Par défaut — calibration | Par défaut — hors échantillon | Meilleure config (calibration) | Meilleure — hors échantillon |
|---|---|---|---|---|---|
| FVG | Rejet au 1er retour, limite au bord | 1846 · 33 % · -0.113 R · t -3.31 · hasard -0.155 R | 954 · 34 % · -0.152 R · t -3.16 · hasard -0.221 R | taille petit, R:R 2, tendance avec, marge stop 0.25<br>769 · 36 % · -0.022 R · t -0.40 · hasard -0.116 R | 442 · 32 % · -0.194 R · t -2.82 · hasard -0.190 R |
| OB | Rejet au 1er retour, limite au bord | 716 · 30 % · -0.213 R · t -3.71 · hasard -0.276 R | 336 · 31 % · -0.186 R · t -2.19 · hasard -0.236 R | taille moyen, R:R 2, tendance avec, marge stop 0<br>126 · 41 % · +0.167 R · t 1.24 · hasard +0.040 R | 87 · 33 % · -0.091 R · t -0.59 · hasard -0.008 R |
| FVG | Rejet au 1er retour, limite au milieu (50 %) | 1712 · 34 % · -0.145 R · t -3.53 · hasard -0.453 R | 885 · 30 % · -0.387 R · t -7.04 · hasard -0.531 R | taille petit, R:R 2, tendance avec, marge stop 0.25<br>735 · 39 % · +0.039 R · t 0.65 · hasard -0.237 R | 421 · 34 % · -0.183 R · t -2.44 · hasard -0.305 R |
| OB | Rejet au 1er retour, limite au milieu (50 %) | 664 · 27 % · -0.372 R · t -4.99 · hasard -0.861 R | 313 · 21 % · -0.628 R · t -6.46 · hasard -0.740 R | taille moyen, R:R 3, tendance avec, marge stop 0<br>106 · 25 % · -0.113 R · t -0.62 · hasard -0.235 R | 78 · 23 % · -0.267 R · t -1.34 · hasard +0.002 R |
| FVG | Rejet confirmé (clôture qui ressort de la zone) | 1457 · 32 % · -0.382 R · t -8.55 · hasard -0.431 R | 742 · 34 % · -0.472 R · t -7.17 · hasard -0.475 R | taille grand, R:R 1, tendance avec, marge stop 0.25<br>91 · 54 % · -0.082 R · t -0.76 · hasard -0.193 R | 44 · 48 % · -0.226 R · t -1.40 · hasard -0.254 R |
| OB | Rejet confirmé (clôture qui ressort de la zone) | 531 · 31 % · -0.375 R · t -5.75 · hasard -0.390 R | 237 · 30 % · -0.550 R · t -4.69 · hasard -0.547 R | taille moyen, R:R 1, tendance avec, marge stop 0.25<br>98 · 58 % · -0.002 R · t -0.02 · hasard -0.211 R | 65 · 52 % · -0.190 R · t -1.42 · hasard -0.217 R |
| FVG | Rejet au 2e retour (la zone a tenu une fois) | 714 · 34 % · -0.089 R · t -1.58 · hasard -0.219 R | 358 · 33 % · -0.168 R · t -2.15 · hasard -0.191 R | taille moyen, R:R 1, tendance avec, marge stop 0.25<br>191 · 54 % · +0.055 R · t 0.73 · hasard -0.078 R | 74 · 46 % · -0.150 R · t -1.25 · hasard -0.093 R |
| OB | Rejet au 2e retour (la zone a tenu une fois) | 263 · 30 % · -0.211 R · t -2.27 · hasard -0.344 R | 117 · 27 % · -0.317 R · t -2.38 · hasard -0.283 R | taille moyen, R:R 3, tendance avec, marge stop 0.25<br>48 · 35 % · +0.299 R · t 1.08 · hasard +0.141 R | 37 · 35 % · +0.327 R · t 1.01 · hasard +0.195 R |
| FVG | Inversion (zone cassée, retest par l’autre côté) | 1264 · 33 % · -0.124 R · t -2.98 · hasard -0.186 R | 695 · 32 % · -0.178 R · t -3.09 · hasard -0.263 R | taille grand, R:R 3, tendance aucun, marge stop 0.25<br>51 · 43 % · +0.231 R · t 1.00 · hasard +0.055 R | 29 · 14 % · -0.555 R · t -2.53 · hasard -0.235 R |
| OB | Inversion (zone cassée, retest par l’autre côté) | 473 · 31 % · -0.186 R · t -2.67 · hasard -0.253 R | 245 · 31 % · -0.231 R · t -2.45 · hasard -0.206 R | taille moyen, R:R 1, tendance aucun, marge stop 0<br>89 · 53 % · +0.028 R · t 0.24 · hasard -0.131 R | 77 · 49 % · -0.098 R · t -0.83 · hasard -0.058 R |
| FVG | Continuation immédiate (entrée à la formation) | 2066 · 35 % · -0.084 R · t -2.69 · hasard -0.097 R | 1041 · 35 % · -0.126 R · t -2.80 · hasard -0.159 R | taille moyen, R:R 3, tendance avec, marge stop 0.25<br>522 · 34 % · +0.101 R · t 1.34 · hasard -0.010 R | 226 · 27 % · -0.180 R · t -1.71 · hasard -0.095 R |
| OB | Continuation immédiate (entrée à la formation) | 967 · 39 % · +0.061 R · t 1.35 · hasard +0.005 R | 436 · 40 % · +0.043 R · t 0.63 · hasard -0.075 R | taille moyen, R:R 3, tendance avec, marge stop 0<br>164 · 43 % · +0.464 R · t 3.26 · hasard +0.128 R | 106 · 31 % · -0.035 R · t -0.22 · hasard -0.030 R |
| FVG | Range dans une grande zone (achat au bord éloigné) | 197 · 20 % · -0.214 R · t -1.44 · hasard -0.272 R | 96 · 21 % · -0.231 R · t -1.02 · hasard -0.304 R | taille tous, R:R 3, tendance aucun, marge stop 0.25<br>197 · 22 % · -0.042 R · t -0.28 · hasard +0.045 R | 96 · 21 % · -0.152 R · t -0.71 · hasard -0.104 R |
| OB | Range dans une grande zone (achat au bord éloigné) | 32 · 19 % · -0.248 R · t -0.65 · hasard -0.463 R | 25 · 8 % · -0.951 R · t -3.66 · hasard -0.341 R | taille tous, R:R 1, tendance aucun, marge stop 0<br>32 · 22 % · -0.149 R · t -0.39 · hasard -0.226 R | 25 · 8 % · -0.983 R · t -4.14 · hasard -0.371 R |
| Fibo ×2 | Retracement : limite sur le niveau | 1879 · 37 % · -0.133 R · t -4.65 · hasard -0.081 R | 792 · 38 % · -0.140 R · t -3.17 · hasard -0.067 R | niveau 0.382, stop 1, objectif 1.618, tendance avec<br>530 · 43 % · +0.051 R · t 0.94 · hasard -0.011 R | 260 · 36 % · -0.130 R · t -1.72 · hasard -0.088 R |
| Fibo ×2 | Retracement confirmé (rejet du niveau en clôture) | 1284 · 38 % · -0.270 R · t -7.79 · hasard -0.213 R | 511 · 40 % · -0.236 R · t -4.01 · hasard -0.216 R | niveau 0.382, stop 0.886, objectif 1.618, tendance avec<br>369 · 23 % · -0.043 R · t -0.37 · hasard -0.068 R | 166 · 20 % · -0.205 R · t -1.14 · hasard -0.014 R |
| Fibo ×2 | Expansion : achat au pivot C confirmé, objectif extension | 1814 · 32 % · -0.107 R · t -2.75 · hasard -0.086 R | 829 · 34 % · -0.014 R · t -0.22 · hasard -0.066 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>525 · 22 % · +0.171 R · t 1.43 · hasard +0.004 R | 240 · 20 % · +0.183 R · t 0.93 · hasard +0.057 R |
| Fibo ×2 | Expansion : achat à la cassure de B, objectif extension | 778 · 47 % · -0.032 R · t -0.76 · hasard -0.045 R | 370 · 47 % · +0.047 R · t 0.69 · hasard -0.053 R | extension 2, repli min 0.236, repli max 0.786, tendance avec<br>557 · 43 % · +0.101 R · t 1.63 · hasard -0.002 R | 275 · 41 % · +0.153 R · t 1.58 · hasard +0.019 R |
| Fibo ×3 | Retracement : limite sur le niveau | 899 · 38 % · -0.076 R · t -1.82 · hasard -0.038 R | 363 · 38 % · -0.096 R · t -1.46 · hasard -0.040 R | niveau 0.618, stop 0.886, objectif 1.618, tendance avec<br>455 · 27 % · +0.250 R · t 2.36 · hasard +0.155 R | 194 · 21 % · -0.106 R · t -0.74 · hasard -0.006 R |
| Fibo ×3 | Retracement confirmé (rejet du niveau en clôture) | 682 · 34 % · -0.126 R · t -2.09 · hasard -0.140 R | 271 · 34 % · -0.234 R · t -2.56 · hasard -0.212 R | niveau 0.382, stop 0.886, objectif 1.618, tendance avec<br>231 · 19 % · +0.098 R · t 0.50 · hasard -0.076 R | 109 · 22 % · +0.359 R · t 1.12 · hasard +0.109 R |
| Fibo ×3 | Expansion : achat au pivot C confirmé, objectif extension | 887 · 33 % · -0.055 R · t -1.00 · hasard -0.107 R | 376 · 32 % · -0.071 R · t -0.79 · hasard -0.066 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>282 · 24 % · +0.170 R · t 1.09 · hasard +0.106 R | 131 · 27 % · +0.455 R · t 1.75 · hasard +0.211 R |
| Fibo ×3 | Expansion : achat à la cassure de B, objectif extension | 403 · 47 % · +0.001 R · t 0.02 · hasard -0.018 R | 193 · 41 % · -0.114 R · t -1.28 · hasard -0.035 R | extension 2, repli min 0.236, repli max 0.786, tendance avec<br>313 · 42 % · +0.100 R · t 1.23 · hasard -0.014 R | 157 · 38 % · +0.020 R · t 0.17 · hasard +0.015 R |
| Fibo ×5 | Retracement : limite sur le niveau | 318 · 42 % · -0.000 R · t -0.00 · hasard +0.028 R | 150 · 39 % · -0.058 R · t -0.58 · hasard +0.029 R | niveau 0.705, stop 1, objectif 1.272, tendance avec<br>174 · 35 % · +0.220 R · t 1.60 · hasard +0.044 R | 73 · 34 % · +0.239 R · t 1.10 · hasard +0.143 R |
| Fibo ×5 | Retracement confirmé (rejet du niveau en clôture) | 268 · 24 % · -0.249 R · t -2.35 · hasard -0.169 R | 113 · 27 % · -0.152 R · t -0.87 · hasard -0.122 R | niveau 0.705, stop 0.886, objectif 1.618, tendance avec<br>142 · 25 % · +0.522 R · t 1.74 · hasard +0.193 R | 58 · 21 % · -0.420 R · t -1.94 · hasard +0.039 R |
| Fibo ×5 | Expansion : achat au pivot C confirmé, objectif extension | 331 · 34 % · +0.051 R · t 0.53 · hasard -0.015 R | 136 · 36 % · +0.026 R · t 0.19 · hasard -0.078 R | extension 1.272, repli min 0.236, repli max 0.5, tendance avec<br>118 · 37 % · +0.450 R · t 2.20 · hasard +0.098 R | 61 · 38 % · +0.177 R · t 0.76 · hasard -0.023 R |
| Fibo ×5 | Expansion : achat à la cassure de B, objectif extension | 165 · 45 % · +0.123 R · t 1.13 · hasard +0.023 R | 73 · 45 % · +0.014 R · t 0.10 · hasard -0.007 R | extension 2, repli min 0.236, repli max 0.5, tendance aucun<br>72 · 46 % · +0.613 R · t 2.52 · hasard +0.208 R | 36 · 50 % · +0.429 R · t 1.50 · hasard +0.195 R |

## ETHUSDT-1h (2019-01-01 → 2026-11-30, 69 325 bougies, 3 445 FVG ≥ 0,5 ATR, 1 447 OB)


### FVG : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 3445 | 39 % | 11 % | 43 % | 1 % | 7 % | 73 % |
| <i>Placebo, toutes</i> | 3445 | 39 % | 12 % | 44 % | 0 % | 5 % | 74 % |
| Taille 0,5–1 ATR | 2207 | 32 % | 13 % | 50 % | 0 % | 6 % | 79 % |
| <i>Placebo 0,5–1 ATR</i> | 2207 | 32 % | 14 % | 49 % | 0 % | 5 % | 79 % |
| Taille 1–2 ATR | 1030 | 50 % | 7 % | 34 % | 1 % | 8 % | 64 % |
| <i>Placebo 1–2 ATR</i> | 1030 | 48 % | 10 % | 36 % | 1 % | 5 % | 67 % |
| Taille 2–3 ATR | 160 | 58 % | 4 % | 25 % | 4 % | 9 % | 52 % |
| <i>Placebo 2–3 ATR</i> | 160 | 56 % | 4 % | 33 % | 1 % | 6 % | 53 % |
| Taille ≥ 3 ATR | 48 | 63 % | 2 % | 8 % | 15 % | 13 % | 31 % |
| <i>Placebo ≥ 3 ATR</i> | 48 | 73 % | 4 % | 13 % | 2 % | 8 % | 39 % |
| Dans le sens de l’EMA 200 | 2431 | 40 % | 11 % | 42 % | 1 % | 7 % | 72 % |
| Contre le sens de l’EMA 200 | 1014 | 36 % | 11 % | 48 % | 0 % | 5 % | 76 % |

### Order blocks : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 1447 | 36 % | 13 % | 35 % | 0 % | 17 % | 73 % |
| <i>Placebo, toutes</i> | 1447 | 34 % | 15 % | 35 % | 0 % | 16 % | 75 % |
| Taille 0,5–1 ATR | 1096 | 32 % | 14 % | 36 % | 0 % | 18 % | 78 % |
| <i>Placebo 0,5–1 ATR</i> | 1096 | 30 % | 16 % | 37 % | 0 % | 17 % | 79 % |
| Taille 1–2 ATR | 329 | 49 % | 7 % | 31 % | 0 % | 13 % | 60 % |
| <i>Placebo 1–2 ATR</i> | 329 | 47 % | 11 % | 31 % | 0 % | 10 % | 66 % |
| Taille 2–3 ATR | 20 | 60 % | 0 % | 20 % | 10 % | 10 % | 50 % |
| <i>Placebo 2–3 ATR</i> | 20 | 70 % | 0 % | 25 % | 0 % | 5 % | 47 % |
| Taille ≥ 3 ATR | 2 | 50 % | 0 % | 50 % | 0 % | 0 % | 50 % |
| <i>Placebo ≥ 3 ATR</i> | 2 | 50 % | 50 % | 0 % | 0 % | 0 % | 50 % |
| Dans le sens de l’EMA 200 | 1178 | 37 % | 13 % | 33 % | 0 % | 17 % | 72 % |
| Contre le sens de l’EMA 200 | 269 | 34 % | 9 % | 41 % | 1 % | 16 % | 75 % |

### Stratégies

| Famille | Stratégie | Par défaut — calibration | Par défaut — hors échantillon | Meilleure config (calibration) | Meilleure — hors échantillon |
|---|---|---|---|---|---|
| FVG | Rejet au 1er retour, limite au bord | 2170 · 34 % · -0.065 R · t -2.05 · hasard -0.110 R | 948 · 32 % · -0.130 R · t -2.70 · hasard -0.151 R | taille moyen, R:R 1, tendance avec, marge stop 0.25<br>469 · 56 % · +0.086 R · t 1.80 · hasard -0.060 R | 233 · 47 % · -0.109 R · t -1.63 · hasard -0.057 R |
| OB | Rejet au 1er retour, limite au bord | 746 · 29 % · -0.204 R · t -3.68 · hasard -0.239 R | 323 · 33 % · -0.092 R · t -1.07 · hasard -0.308 R | taille moyen, R:R 3, tendance aucun, marge stop 0.25<br>176 · 26 % · -0.050 R · t -0.38 · hasard -0.046 R | 90 · 26 % · -0.028 R · t -0.15 · hasard -0.159 R |
| FVG | Rejet au 1er retour, limite au milieu (50 %) | 1994 · 33 % · -0.132 R · t -3.50 · hasard -0.413 R | 868 · 27 % · -0.366 R · t -7.12 · hasard -0.448 R | taille moyen, R:R 3, tendance avec, marge stop 0.25<br>415 · 31 % · +0.166 R · t 1.71 · hasard +0.036 R | 201 · 21 % · -0.247 R · t -2.11 · hasard -0.087 R |
| OB | Rejet au 1er retour, limite au milieu (50 %) | 701 · 27 % · -0.351 R · t -5.60 · hasard -0.681 R | 303 · 29 % · -0.189 R · t -1.57 · hasard -0.722 R | taille moyen, R:R 2, tendance avec, marge stop 0<br>138 · 38 % · +0.028 R · t 0.21 · hasard -0.143 R | 66 · 32 % · +0.117 R · t 0.35 · hasard -0.374 R |
| FVG | Rejet confirmé (clôture qui ressort de la zone) | 1734 · 34 % · -0.418 R · t -3.06 · hasard -0.478 R | 713 · 36 % · -0.206 R · t -3.61 · hasard -0.300 R | taille grand, R:R 1, tendance avec, marge stop 0.25<br>94 · 63 % · +0.137 R · t 1.32 · hasard -0.114 R | 45 · 44 % · -0.225 R · t -1.47 · hasard -0.079 R |
| OB | Rejet confirmé (clôture qui ressort de la zone) | 540 · 31 % · -0.366 R · t -5.31 · hasard -0.381 R | 252 · 34 % · -0.253 R · t -2.63 · hasard -0.283 R | taille moyen, R:R 3, tendance aucun, marge stop 0.25<br>134 · 25 % · -0.223 R · t -1.48 · hasard -0.203 R | 75 · 29 % · -0.079 R · t -0.39 · hasard -0.106 R |
| FVG | Rejet au 2e retour (la zone a tenu une fois) | 844 · 34 % · -0.057 R · t -1.12 · hasard -0.124 R | 334 · 31 % · -0.186 R · t -2.36 · hasard -0.147 R | taille moyen, R:R 1, tendance aucun, marge stop 0.25<br>278 · 54 % · +0.056 R · t 0.85 · hasard -0.068 R | 121 · 45 % · -0.149 R · t -1.59 · hasard -0.065 R |
| OB | Rejet au 2e retour (la zone a tenu une fois) | 267 · 33 % · -0.126 R · t -1.41 · hasard -0.195 R | 121 · 33 % · -0.113 R · t -0.84 · hasard -0.235 R | taille moyen, R:R 3, tendance aucun, marge stop 0<br>65 · 29 % · +0.107 R · t 0.47 · hasard +0.165 R | 36 · 19 % · -0.291 R · t -1.07 · hasard -0.204 R |
| FVG | Inversion (zone cassée, retest par l’autre côté) | 1516 · 34 % · -0.059 R · t -1.51 · hasard -0.153 R | 678 · 31 % · -0.168 R · t -2.96 · hasard -0.163 R | taille moyen, R:R 3, tendance aucun, marge stop 0.25<br>387 · 30 % · +0.137 R · t 1.47 · hasard -0.059 R | 197 · 22 % · -0.207 R · t -1.78 · hasard -0.136 R |
| OB | Inversion (zone cassée, retest par l’autre côté) | 530 · 29 % · -0.244 R · t -3.90 · hasard -0.202 R | 225 · 31 % · -0.138 R · t -1.34 · hasard -0.215 R | taille moyen, R:R 2, tendance aucun, marge stop 0.25<br>116 · 29 % · -0.177 R · t -1.37 · hasard -0.132 R | 59 · 32 % · -0.094 R · t -0.50 · hasard +0.070 R |
| FVG | Continuation immédiate (entrée à la formation) | 2405 · 36 % · -0.045 R · t -1.53 · hasard -0.059 R | 1040 · 34 % · -0.095 R · t -2.15 · hasard -0.115 R | taille moyen, R:R 1, tendance avec, marge stop 0.25<br>536 · 57 % · +0.099 R · t 2.29 · hasard -0.056 R | 263 · 53 % · +0.009 R · t 0.14 · hasard -0.039 R |
| OB | Continuation immédiate (entrée à la formation) | 1021 · 38 % · +0.053 R · t 1.21 · hasard -0.024 R | 426 · 38 % · +0.009 R · t 0.13 · hasard -0.064 R | taille tous, R:R 3, tendance aucun, marge stop 0.25<br>1021 · 34 % · +0.083 R · t 1.61 · hasard +0.002 R | 426 · 35 % · +0.099 R · t 1.23 · hasard +0.015 R |
| FVG | Range dans une grande zone (achat au bord éloigné) | 211 · 18 % · -0.143 R · t -0.67 · hasard -0.306 R | 105 · 14 % · -0.464 R · t -2.53 · hasard -0.343 R | taille tous, R:R 2, tendance aucun, marge stop 0.25<br>211 · 25 % · -0.094 R · t -0.61 · hasard -0.156 R | 105 · 22 % · -0.297 R · t -1.88 · hasard -0.139 R |
| OB | Range dans une grande zone (achat au bord éloigné) | 33 · 12 % · -0.630 R · t -2.14 · hasard -0.421 R | 20 · 20 % · -0.243 R · t -0.53 · hasard -0.407 R | taille tous, R:R 1, tendance aucun, marge stop 0.25<br>33 · 30 % · -0.188 R · t -0.73 · hasard -0.102 R | 20 · 30 % · -0.161 R · t -0.46 · hasard -0.387 R |
| Fibo ×2 | Retracement : limite sur le niveau | 1883 · 38 % · -0.108 R · t -3.77 · hasard -0.043 R | 858 · 36 % · -0.133 R · t -3.14 · hasard -0.067 R | niveau 0.382, stop 0.886, objectif 1.618, tendance avec<br>578 · 37 % · +0.007 R · t 0.12 · hasard +0.011 R | 276 · 32 % · -0.136 R · t -1.70 · hasard -0.034 R |
| Fibo ×2 | Retracement confirmé (rejet du niveau en clôture) | 1311 · 39 % · -0.228 R · t -6.65 · hasard -0.132 R | 554 · 40 % · -0.198 R · t -3.66 · hasard -0.143 R | niveau 0.786, stop 0.886, objectif 1.272, tendance avec<br>652 · 30 % · -0.043 R · t -0.60 · hasard -0.106 R | 293 · 30 % · -0.023 R · t -0.21 · hasard -0.084 R |
| Fibo ×2 | Expansion : achat au pivot C confirmé, objectif extension | 1868 · 33 % · -0.105 R · t -2.85 · hasard -0.095 R | 809 · 35 % · +0.034 R · t 0.54 · hasard -0.022 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>561 · 21 % · +0.161 R · t 1.41 · hasard -0.030 R | 223 · 23 % · +0.215 R · t 1.19 · hasard +0.039 R |
| Fibo ×2 | Expansion : achat à la cassure de B, objectif extension | 855 · 45 % · -0.053 R · t -1.29 · hasard -0.017 R | 358 · 48 % · +0.024 R · t 0.37 · hasard +0.004 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>296 · 31 % · +0.048 R · t 0.47 · hasard +0.056 R | 116 · 34 % · +0.174 R · t 1.00 · hasard +0.197 R |
| Fibo ×3 | Retracement : limite sur le niveau | 894 · 38 % · -0.062 R · t -1.49 · hasard +0.006 R | 400 · 38 % · -0.084 R · t -1.36 · hasard -0.078 R | niveau 0.618, stop 0.886, objectif 1.618, tendance aucun<br>894 · 23 % · +0.080 R · t 1.10 · hasard +0.089 R | 400 · 21 % · -0.092 R · t -0.92 · hasard -0.082 R |
| Fibo ×3 | Retracement confirmé (rejet du niveau en clôture) | 690 · 33 % · -0.148 R · t -2.54 · hasard -0.087 R | 301 · 37 % · -0.056 R · t -0.62 · hasard -0.036 R | niveau 0.618, stop 0.886, objectif 1.618, tendance avec<br>345 · 23 % · +0.083 R · t 0.62 · hasard +0.044 R | 161 · 22 % · +0.006 R · t 0.03 · hasard -0.007 R |
| Fibo ×3 | Expansion : achat au pivot C confirmé, objectif extension | 905 · 33 % · -0.058 R · t -1.12 · hasard -0.065 R | 390 · 34 % · +0.015 R · t 0.17 · hasard +0.002 R | extension 2, repli min 0.236, repli max 0.786, tendance avec<br>703 · 26 % · +0.129 R · t 1.55 · hasard +0.041 R | 290 · 23 % · +0.075 R · t 0.50 · hasard +0.030 R |
| Fibo ×3 | Expansion : achat à la cassure de B, objectif extension | 434 · 47 % · +0.048 R · t 0.79 · hasard +0.006 R | 183 · 43 % · -0.072 R · t -0.81 · hasard -0.051 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>148 · 40 % · +0.391 R · t 2.56 · hasard +0.145 R | 63 · 29 % · -0.164 R · t -0.84 · hasard +0.060 R |
| Fibo ×5 | Retracement : limite sur le niveau | 343 · 39 % · -0.048 R · t -0.73 · hasard +0.040 R | 155 · 39 % · -0.058 R · t -0.59 · hasard -0.019 R | niveau 0.382, stop 1, objectif 1.618, tendance avec<br>117 · 50 % · +0.044 R · t 0.48 · hasard +0.024 R | 57 · 39 % · -0.119 R · t -0.90 · hasard +0.035 R |
| Fibo ×5 | Retracement confirmé (rejet du niveau en clôture) | 287 · 22 % · -0.225 R · t -2.04 · hasard -0.115 R | 124 · 27 % · +0.010 R · t 0.05 · hasard -0.091 R | niveau 0.382, stop 0.886, objectif 1.618, tendance avec<br>102 · 16 % · +0.065 R · t 0.18 · hasard -0.167 R | 44 · 14 % · -0.433 R · t -1.56 · hasard -0.029 R |
| Fibo ×5 | Expansion : achat au pivot C confirmé, objectif extension | 352 · 38 % · +0.084 R · t 0.97 · hasard -0.025 R | 158 · 36 % · -0.000 R · t -0.00 · hasard -0.054 R | extension 2, repli min 0.236, repli max 0.786, tendance avec<br>313 · 34 % · +0.276 R · t 2.35 · hasard +0.113 R | 134 · 30 % · +0.003 R · t 0.02 · hasard +0.082 R |
| Fibo ×5 | Expansion : achat à la cassure de B, objectif extension | 188 · 48 % · +0.148 R · t 1.55 · hasard +0.059 R | 85 · 41 % · -0.037 R · t -0.26 · hasard -0.017 R | extension 1.618, repli min 0.236, repli max 0.786, tendance avec<br>172 · 49 % · +0.197 R · t 1.94 · hasard +0.043 R | 77 · 43 % · +0.017 R · t 0.11 · hasard +0.052 R |

## BTCUSDT-15m (2021-01-01 → 2026-11-30, 207 290 bougies, 10 900 FVG ≥ 0,5 ATR, 3 681 OB)


### FVG : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 10900 | 38 % | 9 % | 47 % | 0 % | 5 % | 75 % |
| <i>Placebo, toutes</i> | 10900 | 36 % | 12 % | 46 % | 0 % | 5 % | 77 % |
| Taille 0,5–1 ATR | 7767 | 34 % | 11 % | 50 % | 0 % | 5 % | 79 % |
| <i>Placebo 0,5–1 ATR</i> | 7767 | 31 % | 13 % | 51 % | 0 % | 5 % | 81 % |
| Taille 1–2 ATR | 2691 | 48 % | 7 % | 38 % | 1 % | 6 % | 66 % |
| <i>Placebo 1–2 ATR</i> | 2691 | 47 % | 10 % | 38 % | 1 % | 5 % | 67 % |
| Taille 2–3 ATR | 357 | 56 % | 4 % | 27 % | 3 % | 10 % | 52 % |
| <i>Placebo 2–3 ATR</i> | 357 | 59 % | 6 % | 25 % | 1 % | 9 % | 53 % |
| Taille ≥ 3 ATR | 85 | 62 % | 1 % | 19 % | 4 % | 14 % | 38 % |
| <i>Placebo ≥ 3 ATR</i> | 85 | 69 % | 0 % | 20 % | 2 % | 8 % | 40 % |
| Dans le sens de l’EMA 200 | 7620 | 39 % | 10 % | 44 % | 0 % | 6 % | 73 % |
| Contre le sens de l’EMA 200 | 3280 | 36 % | 9 % | 52 % | 0 % | 4 % | 78 % |

### Order blocks : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 3681 | 37 % | 13 % | 38 % | 0 % | 12 % | 73 % |
| <i>Placebo, toutes</i> | 3681 | 36 % | 16 % | 35 % | 0 % | 13 % | 74 % |
| Taille 0,5–1 ATR | 2554 | 31 % | 14 % | 41 % | 0 % | 13 % | 78 % |
| <i>Placebo 0,5–1 ATR</i> | 2554 | 31 % | 18 % | 38 % | 0 % | 13 % | 78 % |
| Taille 1–2 ATR | 1042 | 49 % | 9 % | 31 % | 1 % | 11 % | 63 % |
| <i>Placebo 1–2 ATR</i> | 1042 | 48 % | 10 % | 30 % | 0 % | 12 % | 64 % |
| Taille 2–3 ATR | 76 | 59 % | 4 % | 26 % | 3 % | 8 % | 51 % |
| <i>Placebo 2–3 ATR</i> | 76 | 54 % | 7 % | 28 % | 3 % | 9 % | 58 % |
| Taille ≥ 3 ATR | 9 | 56 % | 0 % | 0 % | 0 % | 44 % | 20 % |
| <i>Placebo ≥ 3 ATR</i> | 9 | 67 % | 0 % | 11 % | 11 % | 11 % | 38 % |
| Dans le sens de l’EMA 200 | 3060 | 37 % | 13 % | 37 % | 0 % | 13 % | 72 % |
| Contre le sens de l’EMA 200 | 621 | 36 % | 13 % | 42 % | 0 % | 10 % | 76 % |

### Stratégies

| Famille | Stratégie | Par défaut — calibration | Par défaut — hors échantillon | Meilleure config (calibration) | Meilleure — hors échantillon |
|---|---|---|---|---|---|
| FVG | Rejet au 1er retour, limite au bord | 5170 · 33 % · -0.354 R · t -15.70 · hasard -0.380 R | 4754 · 34 % · -0.410 R · t -16.96 · hasard -0.479 R | taille grand, R:R 3, tendance avec, marge stop 0.25<br>203 · 27 % · -0.322 R · t -3.28 · hasard -0.081 R | 140 · 33 % · +0.020 R · t 0.14 · hasard -0.044 R |
| OB | Rejet au 1er retour, limite au bord | 1674 · 30 % · -0.485 R · t -11.97 · hasard -0.499 R | 1247 · 30 % · -0.548 R · t -10.97 · hasard -0.535 R | taille grand, R:R 2, tendance aucun, marge stop 0.25<br>34 · 47 % · +0.367 R · t 1.41 · hasard +0.048 R | 38 · 39 % · +0.099 R · t 0.42 · hasard -0.028 R |
| FVG | Rejet au 1er retour, limite au milieu (50 %) | 4844 · 30 % · -0.755 R · t -25.20 · hasard -0.942 R | 4453 · 29 % · -0.960 R · t -31.02 · hasard -1.170 R | taille grand, R:R 3, tendance avec, marge stop 0.25<br>167 · 19 % · -0.514 R · t -4.22 · hasard -0.286 R | 109 · 26 % · -0.218 R · t -1.26 · hasard -0.211 R |
| OB | Rejet au 1er retour, limite au milieu (50 %) | 1576 · 25 % · -0.998 R · t -18.19 · hasard -1.307 R | 1164 · 25 % · -1.192 R · t -16.63 · hasard -1.452 R | taille moyen, R:R 3, tendance avec, marge stop 0.25<br>348 · 28 % · -0.177 R · t -1.69 · hasard -0.242 R | 311 · 20 % · -0.576 R · t -5.97 · hasard -0.363 R |
| FVG | Rejet confirmé (clôture qui ressort de la zone) | 3913 · 31 % · -1.927 R · t -2.00 · hasard -1.931 R | 3482 · 33 % · -7.084 R · t -1.67 · hasard -6.134 R | taille grand, R:R 2, tendance avec, marge stop 0<br>157 · 39 % · -1.188 R · t -1.37 · hasard -1.342 R | 112 · 39 % · -0.505 R · t -2.67 · hasard -0.707 R |
| OB | Rejet confirmé (clôture qui ressort de la zone) | 1225 · 32 % · -0.747 R · t -13.38 · hasard -0.782 R | 900 · 31 % · -1.051 R · t -13.70 · hasard -1.042 R | taille moyen, R:R 3, tendance avec, marge stop 0.25<br>293 · 25 % · -0.478 R · t -4.41 · hasard -0.536 R | 271 · 31 % · -0.263 R · t -2.28 · hasard -0.412 R |
| FVG | Rejet au 2e retour (la zone a tenu une fois) | 1906 · 32 % · -0.388 R · t -10.47 · hasard -0.432 R | 1823 · 31 % · -0.500 R · t -13.33 · hasard -0.495 R | taille moyen, R:R 2, tendance avec, marge stop 0.25<br>390 · 38 % · -0.020 R · t -0.26 · hasard -0.131 R | 375 · 33 % · -0.256 R · t -3.34 · hasard -0.227 R |
| OB | Rejet au 2e retour (la zone a tenu une fois) | 634 · 30 % · -0.434 R · t -6.78 · hasard -0.450 R | 455 · 29 % · -0.528 R · t -6.84 · hasard -0.431 R | taille moyen, R:R 2, tendance avec, marge stop 0.25<br>166 · 34 % · -0.126 R · t -1.07 · hasard -0.091 R | 153 · 34 % · -0.198 R · t -1.65 · hasard -0.072 R |
| FVG | Inversion (zone cassée, retest par l’autre côté) | 3844 · 33 % · -0.364 R · t -13.73 · hasard -0.422 R | 3619 · 30 % · -0.549 R · t -20.08 · hasard -0.525 R | taille grand, R:R 3, tendance aucun, marge stop 0<br>119 · 30 % · -0.148 R · t -1.01 · hasard -0.078 R | 78 · 31 % · -0.100 R · t -0.51 · hasard -0.063 R |
| OB | Inversion (zone cassée, retest par l’autre côté) | 1205 · 33 % · -0.421 R · t -8.57 · hasard -0.469 R | 919 · 30 % · -0.588 R · t -10.45 · hasard -0.567 R | taille moyen, R:R 1, tendance avec, marge stop 0.25<br>44 · 52 % · -0.134 R · t -0.80 · hasard -0.177 R | 43 · 47 % · -0.257 R · t -1.62 · hasard -0.216 R |
| FVG | Continuation immédiate (entrée à la formation) | 5698 · 35 % · -0.315 R · t -15.34 · hasard -0.322 R | 5202 · 36 % · -0.368 R · t -16.90 · hasard -0.414 R | taille grand, R:R 2, tendance avec, marge stop 0<br>257 · 41 % · -0.025 R · t -0.30 · hasard -0.045 R | 162 · 38 % · -0.089 R · t -0.84 · hasard -0.138 R |
| OB | Continuation immédiate (entrée à la formation) | 2104 · 34 % · -0.195 R · t -6.41 · hasard -0.152 R | 1577 · 34 % · -0.230 R · t -6.46 · hasard -0.226 R | taille grand, R:R 3, tendance aucun, marge stop 0.25<br>41 · 44 % · +0.353 R · t 1.35 · hasard +0.081 R | 44 · 32 % · -0.146 R · t -0.73 · hasard -0.097 R |
| FVG | Range dans une grande zone (achat au bord éloigné) | 414 · 20 % · -0.755 R · t -6.36 · hasard -0.768 R | 316 · 16 % · -1.137 R · t -9.25 · hasard -0.942 R | taille tous, R:R 3, tendance avec, marge stop 0.25<br>365 · 18 % · -0.543 R · t -4.60 · hasard -0.483 R | 264 · 20 % · -0.541 R · t -3.99 · hasard -0.320 R |
| OB | Range dans une grande zone (achat au bord éloigné) | 86 · 20 % · -0.788 R · t -3.19 · hasard -0.645 R | 96 · 22 % · -0.668 R · t -2.90 · hasard -0.468 R | taille tous, R:R 3, tendance avec, marge stop 0.25<br>67 · 27 % · -0.133 R · t -0.47 · hasard -0.270 R | 84 · 23 % · -0.402 R · t -1.75 · hasard -0.129 R |
| Fibo ×2 | Retracement : limite sur le niveau | 4916 · 39 % · -0.165 R · t -8.95 · hasard -0.144 R | 3235 · 38 % · -0.223 R · t -9.74 · hasard -0.192 R | niveau 0.5, stop 1, objectif 1.272, tendance avec<br>2156 · 43 % · -0.040 R · t -1.49 · hasard -0.065 R | 1487 · 43 % · -0.066 R · t -2.01 · hasard -0.114 R |
| Fibo ×2 | Retracement confirmé (rejet du niveau en clôture) | 3475 · 39 % · -0.384 R · t -16.25 · hasard -0.369 R | 2164 · 40 % · -0.434 R · t -14.34 · hasard -0.410 R | niveau 0.382, stop 0.886, objectif 1.618, tendance avec<br>911 · 22 % · -0.305 R · t -4.04 · hasard -0.282 R | 706 · 24 % · -0.349 R · t -4.33 · hasard -0.400 R |
| Fibo ×2 | Expansion : achat au pivot C confirmé, objectif extension | 4888 · 33 % · -0.257 R · t -11.12 · hasard -0.220 R | 3446 · 34 % · -0.245 R · t -8.58 · hasard -0.263 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>1229 · 20 % · -0.123 R · t -1.70 · hasard -0.130 R | 900 · 22 % · -0.055 R · t -0.64 · hasard -0.218 R |
| Fibo ×2 | Expansion : achat à la cassure de B, objectif extension | 2085 · 46 % · -0.127 R · t -4.89 · hasard -0.100 R | 1601 · 44 % · -0.153 R · t -4.90 · hasard -0.164 R | extension 2, repli min 0.236, repli max 0.5, tendance aucun<br>706 · 32 % · -0.073 R · t -1.17 · hasard -0.046 R | 574 · 31 % · -0.064 R · t -0.86 · hasard -0.119 R |
| Fibo ×3 | Retracement : limite sur le niveau | 2460 · 37 % · -0.163 R · t -6.35 · hasard -0.122 R | 1552 · 38 % · -0.161 R · t -4.94 · hasard -0.132 R | niveau 0.382, stop 0.886, objectif 1.272, tendance aucun<br>966 · 46 % · -0.018 R · t -0.49 · hasard -0.049 R | 739 · 43 % · -0.086 R · t -2.08 · hasard -0.074 R |
| Fibo ×3 | Retracement confirmé (rejet du niveau en clôture) | 1955 · 31 % · -0.446 R · t -12.48 · hasard -0.387 R | 1186 · 33 % · -0.431 R · t -9.15 · hasard -0.415 R | niveau 0.382, stop 0.886, objectif 1.618, tendance avec<br>518 · 15 % · -0.397 R · t -3.31 · hasard -0.285 R | 429 · 17 % · -0.459 R · t -3.93 · hasard -0.440 R |
| Fibo ×3 | Expansion : achat au pivot C confirmé, objectif extension | 2354 · 31 % · -0.220 R · t -6.53 · hasard -0.181 R | 1668 · 34 % · -0.103 R · t -2.36 · hasard -0.147 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>631 · 19 % · -0.125 R · t -1.32 · hasard -0.232 R | 487 · 23 % · +0.100 R · t 0.79 · hasard +0.048 R |
| Fibo ×3 | Expansion : achat à la cassure de B, objectif extension | 1059 · 41 % · -0.162 R · t -4.41 · hasard -0.108 R | 819 · 44 % · -0.077 R · t -1.73 · hasard -0.122 R | extension 1.272, repli min 0.236, repli max 0.5, tendance avec<br>297 · 41 % · -0.073 R · t -0.97 · hasard -0.115 R | 245 · 44 % · -0.001 R · t -0.01 · hasard -0.049 R |
| Fibo ×5 | Retracement : limite sur le niveau | 881 · 42 % · -0.029 R · t -0.70 · hasard -0.025 R | 565 · 35 % · -0.212 R · t -4.13 · hasard -0.065 R | niveau 0.5, stop 1, objectif 1.272, tendance avec<br>397 · 46 % · +0.042 R · t 0.75 · hasard -0.030 R | 269 · 41 % · -0.023 R · t -0.32 · hasard -0.040 R |
| Fibo ×5 | Retracement confirmé (rejet du niveau en clôture) | 743 · 28 % · -0.263 R · t -3.52 · hasard -0.351 R | 460 · 22 % · -0.450 R · t -4.59 · hasard -0.336 R | niveau 0.382, stop 0.886, objectif 1.272, tendance avec<br>260 · 22 % · +0.056 R · t 0.31 · hasard +0.000 R | 179 · 18 % · -0.159 R · t -0.70 · hasard -0.438 R |
| Fibo ×5 | Expansion : achat au pivot C confirmé, objectif extension | 915 · 32 % · -0.133 R · t -2.41 · hasard -0.090 R | 634 · 35 % · +0.001 R · t 0.01 · hasard -0.065 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>320 · 27 % · +0.107 R · t 0.79 · hasard +0.060 R | 247 · 24 % · +0.044 R · t 0.26 · hasard +0.027 R |
| Fibo ×5 | Expansion : achat à la cassure de B, objectif extension | 458 · 43 % · -0.068 R · t -1.20 · hasard -0.008 R | 335 · 43 % · -0.052 R · t -0.77 · hasard -0.115 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>182 · 36 % · +0.043 R · t 0.37 · hasard +0.073 R | 141 · 34 % · -0.080 R · t -0.63 · hasard -0.157 R |

## BTCUSDT-5m (2023-01-01 → 2026-11-30, 411 824 bougies, 37 930 FVG ≥ 0,5 ATR, 8 202 OB)


### FVG : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 37930 | 36 % | 9 % | 51 % | 0 % | 4 % | 76 % |
| <i>Placebo, toutes</i> | 37930 | 35 % | 10 % | 50 % | 0 % | 4 % | 77 % |
| Taille 0,5–1 ATR | 26600 | 32 % | 10 % | 55 % | 0 % | 4 % | 80 % |
| <i>Placebo 0,5–1 ATR</i> | 26600 | 30 % | 11 % | 55 % | 0 % | 4 % | 81 % |
| Taille 1–2 ATR | 10016 | 45 % | 7 % | 43 % | 0 % | 5 % | 69 % |
| <i>Placebo 1–2 ATR</i> | 10016 | 44 % | 8 % | 42 % | 0 % | 5 % | 70 % |
| Taille 2–3 ATR | 1082 | 61 % | 4 % | 28 % | 1 % | 6 % | 50 % |
| <i>Placebo 2–3 ATR</i> | 1082 | 60 % | 4 % | 28 % | 1 % | 7 % | 53 % |
| Taille ≥ 3 ATR | 232 | 65 % | 2 % | 19 % | 5 % | 9 % | 40 % |
| <i>Placebo ≥ 3 ATR</i> | 232 | 65 % | 3 % | 18 % | 4 % | 9 % | 42 % |
| Dans le sens de l’EMA 200 | 25024 | 37 % | 9 % | 49 % | 0 % | 5 % | 75 % |
| Contre le sens de l’EMA 200 | 12906 | 34 % | 8 % | 54 % | 0 % | 3 % | 78 % |

### Order blocks : que se passe-t-il au premier retour ?

Chaque groupe est suivi de son *placebo* : des zones fictives de même taille et à la même distance du prix, placées à des instants tirés au hasard. Seul l’écart entre une ligne et son placebo mesure un effet propre aux zones ; le reste vient de la géométrie (une zone large est plus loin de son bord éloigné, donc plus difficile à « casser »).

Issue observée dans les 60 bougies après le premier retour : *rejet* = le prix repart de 1,5 ATR au-delà de la zone sans clôturer au-delà du bord éloigné ; *balayée puis rejet* = même chose après une mèche au-delà du bord éloigné ; *cassée* = clôture au-delà du bord éloigné ; *indécis* = ni l’un ni l’autre (le prix range).

| Groupe | Zones | rejet | balayée puis rejet | cassée (clôture au-delà) | indécis (range) | jamais revisitée | Retour atteint 50 % de la zone |
|---|---|---|---|---|---|---|---|
| Toutes | 8202 | 34 % | 12 % | 43 % | 0 % | 11 % | 76 % |
| <i>Placebo, toutes</i> | 8202 | 34 % | 13 % | 41 % | 0 % | 12 % | 76 % |
| Taille 0,5–1 ATR | 5778 | 29 % | 13 % | 46 % | 0 % | 12 % | 80 % |
| <i>Placebo 0,5–1 ATR</i> | 5778 | 28 % | 15 % | 43 % | 0 % | 14 % | 80 % |
| Taille 1–2 ATR | 2262 | 46 % | 7 % | 38 % | 0 % | 9 % | 67 % |
| <i>Placebo 1–2 ATR</i> | 2262 | 46 % | 9 % | 36 % | 0 % | 9 % | 66 % |
| Taille 2–3 ATR | 145 | 61 % | 2 % | 29 % | 1 % | 8 % | 57 % |
| <i>Placebo 2–3 ATR</i> | 145 | 57 % | 9 % | 23 % | 0 % | 11 % | 57 % |
| Taille ≥ 3 ATR | 17 | 47 % | 12 % | 24 % | 0 % | 18 % | 64 % |
| <i>Placebo ≥ 3 ATR</i> | 17 | 71 % | 0 % | 6 % | 12 % | 12 % | 27 % |
| Dans le sens de l’EMA 200 | 6848 | 34 % | 12 % | 42 % | 0 % | 11 % | 76 % |
| Contre le sens de l’EMA 200 | 1354 | 33 % | 10 % | 48 % | 0 % | 8 % | 77 % |

### Stratégies

| Famille | Stratégie | Par défaut — calibration | Par défaut — hors échantillon | Meilleure config (calibration) | Meilleure — hors échantillon |
|---|---|---|---|---|---|
| FVG | Rejet au 1er retour, limite au bord | 12940 · 29 % · -1.343 R · t -67.24 · hasard -1.214 R | 22330 · 31 % · -1.041 R · t -78.48 · hasard -0.972 R | taille grand, R:R 3, tendance avec, marge stop 0<br>404 · 27 % · -0.686 R · t -6.91 · hasard -0.562 R | 604 · 31 % · -0.311 R · t -4.08 · hasard -0.383 R |
| OB | Rejet au 1er retour, limite au bord | 2586 · 29 % · -30.923 R · t -5.74 · hasard -28.930 R | 4089 · 27 % · -34.138 R · t -4.26 · hasard -33.200 R | taille grand, R:R 3, tendance aucun, marge stop 0.25<br>63 · 25 % · -0.449 R · t -1.94 · hasard -0.513 R | 72 · 31 % · -0.166 R · t -0.74 · hasard -0.262 R |
| FVG | Rejet au 1er retour, limite au milieu (50 %) | 12310 · 22 % · -2.902 R · t -86.54 · hasard -2.681 R | 21165 · 25 % · -2.264 R · t -110.64 · hasard -2.163 R | taille grand, R:R 3, tendance avec, marge stop 0.25<br>353 · 25 % · -1.243 R · t -9.09 · hasard -1.080 R | 511 · 25 % · -0.788 R · t -8.27 · hasard -0.729 R |
| OB | Rejet au 1er retour, limite au milieu (50 %) | 2464 · 22 % · -64.983 R · t -5.75 · hasard -62.426 R | 3913 · 22 % · -71.262 R · t -4.25 · hasard -70.402 R | taille grand, R:R 3, tendance aucun, marge stop 0<br>56 · 23 % · -0.921 R · t -3.32 · hasard -0.701 R | 59 · 25 % · -0.681 R · t -2.43 · hasard -0.749 R |
| FVG | Rejet confirmé (clôture qui ressort de la zone) | 8669 · 26 % · -32.683 R · t -8.23 · hasard -29.486 R | 15473 · 26 % · -50.235 R · t -8.09 · hasard -47.495 R | taille grand, R:R 2, tendance avec, marge stop 0<br>306 · 30 % · -56.657 R · t -1.67 · hasard -54.474 R | 472 · 32 % · -47.398 R · t -1.69 · hasard -52.838 R |
| OB | Rejet confirmé (clôture qui ressort de la zone) | 1722 · 29 % · -11.844 R · t -2.01 · hasard -11.482 R | 2663 · 28 % · -6.111 R · t -1.52 · hasard -6.115 R | taille grand, R:R 1, tendance avec, marge stop 0<br>37 · 35 % · -6.305 R · t -1.25 · hasard -5.478 R | 51 · 43 % · -1.175 R · t -3.91 · hasard -1.233 R |
| FVG | Rejet au 2e retour (la zone a tenu une fois) | 4688 · 29 % · -1.285 R · t -39.25 · hasard -1.151 R | 8274 · 30 % · -1.050 R · t -48.69 · hasard -0.946 R | taille grand, R:R 3, tendance avec, marge stop 0.25<br>213 · 28 % · -0.675 R · t -5.17 · hasard -0.558 R | 325 · 30 % · -0.358 R · t -3.51 · hasard -0.363 R |
| OB | Rejet au 2e retour (la zone a tenu une fois) | 937 · 31 % · -12.787 R · t -2.28 · hasard -11.416 R | 1418 · 29 % · -16.051 R · t -1.75 · hasard -12.529 R | taille petit, R:R 1, tendance avec, marge stop 0<br>487 · 33 % · -23.972 R · t -2.23 · hasard -21.534 R | 732 · 34 % · -19.020 R · t -1.38 · hasard -15.924 R |
| FVG | Inversion (zone cassée, retest par l’autre côté) | 10282 · 29 % · -1.461 R · t -62.69 · hasard -1.303 R | 17591 · 29 % · -1.168 R · t -76.41 · hasard -1.035 R | taille grand, R:R 3, tendance avec, marge stop 0.25<br>54 · 28 % · -1.075 R · t -3.27 · hasard -1.155 R | 60 · 20 % · -1.129 R · t -4.83 · hasard -0.642 R |
| OB | Inversion (zone cassée, retest par l’autre côté) | 2004 · 28 % · -33.158 R · t -5.26 · hasard -30.670 R | 3184 · 28 % · -39.809 R · t -3.99 · hasard -36.449 R | taille grand, R:R 3, tendance aucun, marge stop 0.25<br>41 · 29 % · -0.324 R · t -1.08 · hasard -0.325 R | 46 · 24 % · -0.618 R · t -2.71 · hasard -0.435 R |
| FVG | Continuation immédiate (entrée à la formation) | 13882 · 31 % · -1.269 R · t -64.71 · hasard -1.285 R | 24048 · 33 % · -1.008 R · t -78.55 · hasard -1.024 R | taille grand, R:R 3, tendance avec, marge stop 0.25<br>448 · 31 % · -0.697 R · t -7.31 · hasard -0.729 R | 690 · 34 % · -0.327 R · t -4.87 · hasard -0.468 R |
| OB | Continuation immédiate (entrée à la formation) | 3166 · 33 % · -0.526 R · t -18.75 · hasard -0.514 R | 5036 · 34 % · -0.476 R · t -22.19 · hasard -0.452 R | taille grand, R:R 3, tendance avec, marge stop 0.25<br>64 · 28 % · -0.367 R · t -1.68 · hasard -0.324 R | 70 · 37 % · -0.165 R · t -0.86 · hasard -0.277 R |
| FVG | Range dans une grande zone (achat au bord éloigné) | 1037 · 14 % · -4.375 R · t -25.93 · hasard -3.990 R | 1642 · 17 % · -2.895 R · t -30.39 · hasard -2.611 R | taille tous, R:R 1, tendance avec, marge stop 0.25<br>815 · 23 % · -2.568 R · t -20.52 · hasard -2.335 R | 1294 · 28 % · -1.583 R · t -22.08 · hasard -1.508 R |
| OB | Range dans une grande zone (achat au bord éloigné) | 187 · 14 % · -2.514 R · t -11.12 · hasard -2.436 R | 267 · 16 % · -2.081 R · t -11.52 · hasard -2.019 R | taille tous, R:R 1, tendance avec, marge stop 0.25<br>167 · 23 % · -1.590 R · t -9.19 · hasard -1.348 R | 226 · 27 % · -1.186 R · t -8.56 · hasard -1.157 R |
| Fibo ×2 | Retracement : limite sur le niveau | 6451 · 37 % · -0.474 R · t -26.79 · hasard -0.385 R | 9928 · 38 % · -0.418 R · t -29.74 · hasard -0.357 R | niveau 0.382, stop 1, objectif 1.618, tendance avec<br>1907 · 39 % · -0.184 R · t -6.21 · hasard -0.164 R | 3255 · 39 % · -0.170 R · t -7.49 · hasard -0.155 R |
| Fibo ×2 | Retracement confirmé (rejet du niveau en clôture) | 4246 · 35 % · -0.821 R · t -34.44 · hasard -0.804 R | 6526 · 37 % · -0.765 R · t -39.48 · hasard -0.779 R | niveau 0.382, stop 0.886, objectif 1.618, tendance avec<br>1222 · 23 % · -0.791 R · t -11.24 · hasard -0.735 R | 2115 · 23 % · -0.741 R · t -15.17 · hasard -0.736 R |
| Fibo ×2 | Expansion : achat au pivot C confirmé, objectif extension | 7032 · 33 % · -0.568 R · t -26.09 · hasard -0.572 R | 11038 · 33 % · -0.526 R · t -32.30 · hasard -0.507 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>1808 · 19 % · -0.551 R · t -8.74 · hasard -0.573 R | 3009 · 19 % · -0.566 R · t -13.18 · hasard -0.580 R |
| Fibo ×2 | Expansion : achat à la cassure de B, objectif extension | 3282 · 42 % · -0.403 R · t -17.76 · hasard -0.376 R | 5510 · 42 % · -0.347 R · t -20.26 · hasard -0.330 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>944 · 29 % · -0.456 R · t -8.07 · hasard -0.447 R | 1664 · 28 % · -0.394 R · t -9.47 · hasard -0.362 R |
| Fibo ×3 | Retracement : limite sur le niveau | 3405 · 38 % · -0.334 R · t -14.15 · hasard -0.270 R | 5147 · 39 % · -0.285 R · t -14.98 · hasard -0.254 R | niveau 0.382, stop 1, objectif 1.618, tendance avec<br>907 · 40 % · -0.106 R · t -2.67 · hasard -0.100 R | 1584 · 41 % · -0.098 R · t -3.25 · hasard -0.114 R |
| Fibo ×3 | Retracement confirmé (rejet du niveau en clôture) | 2580 · 32 % · -0.780 R · t -21.38 · hasard -0.813 R | 3887 · 33 % · -0.757 R · t -25.76 · hasard -0.762 R | niveau 0.382, stop 0.886, objectif 1.618, tendance avec<br>659 · 20 % · -0.638 R · t -6.03 · hasard -0.618 R | 1217 · 18 % · -0.765 R · t -10.57 · hasard -0.755 R |
| Fibo ×3 | Expansion : achat au pivot C confirmé, objectif extension | 3662 · 33 % · -0.433 R · t -15.07 · hasard -0.426 R | 5422 · 33 % · -0.377 R · t -16.56 · hasard -0.361 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>950 · 19 % · -0.496 R · t -6.36 · hasard -0.477 R | 1500 · 22 % · -0.299 R · t -4.85 · hasard -0.314 R |
| Fibo ×3 | Expansion : achat à la cassure de B, objectif extension | 1696 · 41 % · -0.327 R · t -10.58 · hasard -0.316 R | 2720 · 41 % · -0.258 R · t -10.43 · hasard -0.236 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>490 · 27 % · -0.425 R · t -5.50 · hasard -0.362 R | 808 · 31 % · -0.169 R · t -2.68 · hasard -0.219 R |
| Fibo ×5 | Retracement : limite sur le niveau | 1355 · 38 % · -0.244 R · t -6.90 · hasard -0.175 R | 1948 · 38 % · -0.207 R · t -7.08 · hasard -0.164 R | niveau 0.382, stop 0.886, objectif 1.618, tendance aucun<br>568 · 42 % · -0.029 R · t -0.55 · hasard -0.092 R | 894 · 40 % · -0.071 R · t -1.75 · hasard -0.096 R |
| Fibo ×5 | Retracement confirmé (rejet du niveau en clôture) | 1131 · 26 % · -0.819 R · t -12.12 · hasard -0.856 R | 1607 · 26 % · -0.740 R · t -13.64 · hasard -0.702 R | niveau 0.382, stop 0.886, objectif 1.618, tendance avec<br>312 · 14 % · -0.811 R · t -4.36 · hasard -0.696 R | 557 · 15 % · -0.734 R · t -5.47 · hasard -0.803 R |
| Fibo ×5 | Expansion : achat au pivot C confirmé, objectif extension | 1525 · 32 % · -0.337 R · t -7.96 · hasard -0.328 R | 2185 · 33 % · -0.275 R · t -7.86 · hasard -0.268 R | extension 2, repli min 0.236, repli max 0.5, tendance avec<br>458 · 22 % · -0.252 R · t -2.15 · hasard -0.340 R | 725 · 26 % · -0.185 R · t -2.33 · hasard -0.175 R |
| Fibo ×5 | Expansion : achat à la cassure de B, objectif extension | 701 · 41 % · -0.224 R · t -4.71 · hasard -0.237 R | 1105 · 41 % · -0.169 R · t -4.36 · hasard -0.179 R | extension 1.272, repli min 0.236, repli max 0.5, tendance avec<br>214 · 40 % · -0.183 R · t -2.02 · hasard -0.307 R | 383 · 40 % · -0.080 R · t -1.14 · hasard -0.178 R |