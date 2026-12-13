# Anatomie des sorties de Bollinger et « double trade »

Frais 0,05 % par côté. Gains en R = ATR à l’entrée. Script : `study/bollinger_episodes.js`.


## BTCUSDT-4h — bandes 20 × 2 (666 épisodes)

### A. Ce qui se passe après la sortie

- Clôtures consécutives hors bande : médiane **2** (≤ 1 : 41 % · 1–2 : 23 % · 2–3 : 14 % · 3–5 : 18 % · > 5 : 4 %).
- Le sommet arrive au bout de : médiane **5** bougie(s) (≤ 0 : 12 % · 0–1 : 15 % · 1–2 : 6 % · 2–4 : 12 % · 4–8 : 15 % · > 8 : 40 %). 0 = la bougie de sortie était déjà le sommet.
- Ampleur du sommet depuis la clôture de sortie : médiane **1.81 ATR**, moyenne 3.57 ATR (≤ 0.25 : 4 % · 0.25–0.5 : 10 % · 0.5–1 : 18 % · 1–2 : 21 % · 2–4 : 22 % · > 4 : 25 %).
- Au sommet, le prix dépasse la bande de : médiane 0.66 ATR.
- Durée jusqu’au retour de l’autre côté de la moyenne : médiane 14 bougies.
- **Fibonacci** (extension de la dernière jambe ZigZag 3 ATR) : sommets à ±0,05 d’un niveau (1 ; 1,272 ; 1,414 ; 1,618 ; 2 ; 2,618) : **36 %**, contre 34 % pour les autres extrêmes de bougie des mêmes épisodes. Extension médiane au sommet : 1.18.

| Indicateur | À la bougie du sommet | Autres bougies de l’épisode |
|---|---|---|
| RSI 14 (vu dans le sens du mouvement) | 65.50 | 63.43 |
| Volume / moyenne 20 | 1.78 | 1.09 |
| Mèche côté sommet / amplitude | 0.41 | 0.29 |
| Distance à la bande (ATR) | -0.25 | -0.88 |
| Histogramme MACD (sens du mouvement, / ATR) | 0.20 | 0.14 |

### B. Trades

Continuation seule (sortie au passage de la moyenne) : **666 · 36 % · +0.54 R · t 3.1** · témoin (entrées au hasard) : 1332 · 32 % · +0.09 R · t 1.4

| Signal de sommet | Trade 1 clôturé au signal | Trade 2 « retour vers la moyenne » seul | Double trade (1 + 2) par épisode | Double trade − continuation seule | Avant 2024-07 / après (double) |
|---|---|---|---|---|---|
| Re-entrée dans les bandes (clôture de nouveau à l’intérieur) | 666 · 56 % · +0.16 R · t 2.0 | 396 · 39 % · -0.20 R · t -2.2 | 666 · 36 % · +0.04 R · t 0.5 | -0.50 R (t -2.8) | +0.13 / -0.18 R |
| Bougie de retournement (couleur opposée, mèche ≥ 50 % côté sommet) | 666 · 46 % · +0.19 R · t 2.0 | 282 · 47 % · -0.15 R · t -1.3 | 666 · 37 % · +0.13 R · t 1.3 | -0.41 R (t -2.6) | +0.14 / +0.10 R |
| RSI repasse sous 70 (au-dessus de 30 pour une baisse) | 666 · 46 % · +0.25 R · t 2.4 | 278 · 45 % · -0.35 R · t -2.6 | 666 · 35 % · +0.10 R · t 1.0 | -0.44 R (t -2.7) | +0.15 / -0.01 R |
| Histogramme MACD qui se retourne (2 baisses de suite) | 666 · 54 % · +0.29 R · t 3.1 | 391 · 46 % · -0.12 R · t -1.2 | 666 · 40 % · +0.22 R · t 2.2 | -0.32 R (t -1.9) | +0.40 / -0.21 R |
| Recul de 1 ATR depuis le meilleur prix (clôture) | 666 · 53 % · +0.17 R · t 2.1 | 371 · 47 % · -0.18 R · t -1.8 | 666 · 36 % · +0.07 R · t 0.7 | -0.47 R (t -2.7) | +0.15 / -0.14 R |
| Bougie de climax (volume ≥ 2 × la moyenne et mèche côté sommet ≥ 40 %) | 666 · 41 % · +0.34 R · t 2.6 | 141 · 34 % · -0.63 R · t -3.6 | 666 · 35 % · +0.20 R · t 1.6 | -0.33 R (t -2.8) | +0.32 / -0.09 R |
| Extension Fibonacci 1,618 atteinte puis clôture en recul | 666 · 41 % · +0.28 R · t 2.6 | 167 · 41 % · -0.31 R · t -1.6 | 666 · 37 % · +0.21 R · t 1.9 | -0.33 R (t -2.4) | +0.28 / +0.02 R |

## BTCUSDT-4h — bandes 20 × 2.5 (462 épisodes)

### A. Ce qui se passe après la sortie

- Clôtures consécutives hors bande : médiane **1** (≤ 1 : 58 % · 1–2 : 27 % · 2–3 : 11 % · 3–5 : 4 % · > 5 : 1 %).
- Le sommet arrive au bout de : médiane **5** bougie(s) (≤ 0 : 11 % · 0–1 : 16 % · 1–2 : 5 % · 2–4 : 13 % · 4–8 : 15 % · > 8 : 40 %). 0 = la bougie de sortie était déjà le sommet.
- Ampleur du sommet depuis la clôture de sortie : médiane **2.03 ATR**, moyenne 3.91 ATR (≤ 0.25 : 3 % · 0.25–0.5 : 7 % · 0.5–1 : 16 % · 1–2 : 23 % · 2–4 : 24 % · > 4 : 27 %).
- Au sommet, le prix dépasse la bande de : médiane 0.29 ATR.
- Durée jusqu’au retour de l’autre côté de la moyenne : médiane 15 bougies.
- **Fibonacci** (extension de la dernière jambe ZigZag 3 ATR) : sommets à ±0,05 d’un niveau (1 ; 1,272 ; 1,414 ; 1,618 ; 2 ; 2,618) : **36 %**, contre 35 % pour les autres extrêmes de bougie des mêmes épisodes. Extension médiane au sommet : 1.34.

| Indicateur | À la bougie du sommet | Autres bougies de l’épisode |
|---|---|---|
| RSI 14 (vu dans le sens du mouvement) | 67.70 | 64.97 |
| Volume / moyenne 20 | 1.91 | 1.12 |
| Mèche côté sommet / amplitude | 0.42 | 0.29 |
| Distance à la bande (ATR) | -0.76 | -1.57 |
| Histogramme MACD (sens du mouvement, / ATR) | 0.21 | 0.14 |

### B. Trades

Continuation seule (sortie au passage de la moyenne) : **462 · 38 % · +0.72 R · t 3.1** · témoin (entrées au hasard) : 924 · 31 % · +0.02 R · t 0.3

| Signal de sommet | Trade 1 clôturé au signal | Trade 2 « retour vers la moyenne » seul | Double trade (1 + 2) par épisode | Double trade − continuation seule | Avant 2024-07 / après (double) |
|---|---|---|---|---|---|
| Re-entrée dans les bandes (clôture de nouveau à l’intérieur) | 462 · 58 % · +0.27 R · t 2.5 | 268 · 31 % · -0.27 R · t -2.4 | 462 · 35 % · +0.11 R · t 1.0 | -0.61 R (t -2.6) | +0.26 / -0.27 R |
| Bougie de retournement (couleur opposée, mèche ≥ 50 % côté sommet) | 462 · 51 % · +0.33 R · t 2.4 | 210 · 46 % · -0.23 R · t -1.6 | 462 · 40 % · +0.23 R · t 1.7 | -0.50 R (t -2.4) | +0.27 / +0.10 R |
| RSI repasse sous 70 (au-dessus de 30 pour une baisse) | 462 · 52 % · +0.37 R · t 2.7 | 226 · 46 % · -0.34 R · t -2.1 | 462 · 36 % · +0.20 R · t 1.5 | -0.53 R (t -2.3) | +0.29 / -0.04 R |
| Histogramme MACD qui se retourne (2 baisses de suite) | 462 · 59 % · +0.43 R · t 3.3 | 293 · 44 % · -0.15 R · t -1.3 | 462 · 42 % · +0.33 R · t 2.4 | -0.39 R (t -1.7) | +0.54 / -0.22 R |
| Recul de 1 ATR depuis le meilleur prix (clôture) | 462 · 58 % · +0.25 R · t 2.3 | 282 · 46 % · -0.15 R · t -1.2 | 462 · 39 % · +0.16 R · t 1.3 | -0.57 R (t -2.4) | +0.24 / -0.06 R |
| Bougie de climax (volume ≥ 2 × la moyenne et mèche côté sommet ≥ 40 %) | 462 · 45 % · +0.41 R · t 2.4 | 116 · 34 % · -0.63 R · t -3.1 | 462 · 36 % · +0.25 R · t 1.5 | -0.47 R (t -2.8) | +0.33 / +0.04 R |
| Extension Fibonacci 1,618 atteinte puis clôture en recul | 462 · 45 % · +0.30 R · t 2.2 | 138 · 37 % · -0.45 R · t -2.1 | 462 · 37 % · +0.16 R · t 1.2 | -0.56 R (t -2.8) | +0.26 / -0.11 R |

## ETHUSDT-4h — bandes 20 × 2 (686 épisodes)

### A. Ce qui se passe après la sortie

- Clôtures consécutives hors bande : médiane **2** (≤ 1 : 41 % · 1–2 : 24 % · 2–3 : 13 % · 3–5 : 17 % · > 5 : 5 %).
- Le sommet arrive au bout de : médiane **5** bougie(s) (≤ 0 : 15 % · 0–1 : 17 % · 1–2 : 6 % · 2–4 : 12 % · 4–8 : 15 % · > 8 : 35 %). 0 = la bougie de sortie était déjà le sommet.
- Ampleur du sommet depuis la clôture de sortie : médiane **1.60 ATR**, moyenne 3.43 ATR (≤ 0.25 : 4 % · 0.25–0.5 : 11 % · 0.5–1 : 21 % · 1–2 : 22 % · 2–4 : 17 % · > 4 : 27 %).
- Au sommet, le prix dépasse la bande de : médiane 0.67 ATR.
- Durée jusqu’au retour de l’autre côté de la moyenne : médiane 14 bougies.
- **Fibonacci** (extension de la dernière jambe ZigZag 3 ATR) : sommets à ±0,05 d’un niveau (1 ; 1,272 ; 1,414 ; 1,618 ; 2 ; 2,618) : **36 %**, contre 34 % pour les autres extrêmes de bougie des mêmes épisodes. Extension médiane au sommet : 1.15.

| Indicateur | À la bougie du sommet | Autres bougies de l’épisode |
|---|---|---|
| RSI 14 (vu dans le sens du mouvement) | 66.08 | 63.18 |
| Volume / moyenne 20 | 1.82 | 1.10 |
| Mèche côté sommet / amplitude | 0.42 | 0.29 |
| Distance à la bande (ATR) | -0.19 | -0.89 |
| Histogramme MACD (sens du mouvement, / ATR) | 0.22 | 0.15 |

### B. Trades

Continuation seule (sortie au passage de la moyenne) : **686 · 32 % · +0.48 R · t 3.2** · témoin (entrées au hasard) : 1372 · 35 % · +0.15 R · t 2.3

| Signal de sommet | Trade 1 clôturé au signal | Trade 2 « retour vers la moyenne » seul | Double trade (1 + 2) par épisode | Double trade − continuation seule | Avant 2024-07 / après (double) |
|---|---|---|---|---|---|
| Re-entrée dans les bandes (clôture de nouveau à l’intérieur) | 686 · 53 % · +0.15 R · t 2.0 | 385 · 39 % · -0.25 R · t -2.6 | 686 · 36 % · +0.01 R · t 0.1 | -0.47 R (t -3.0) | +0.07 / -0.12 R |
| Bougie de retournement (couleur opposée, mèche ≥ 50 % côté sommet) | 686 · 45 % · +0.25 R · t 2.3 | 276 · 45 % · -0.27 R · t -2.3 | 686 · 35 % · +0.14 R · t 1.3 | -0.34 R (t -2.8) | +0.16 / +0.10 R |
| RSI repasse sous 70 (au-dessus de 30 pour une baisse) | 686 · 41 % · +0.15 R · t 1.5 | 266 · 42 % · -0.40 R · t -2.9 | 686 · 30 % · -0.00 R · t -0.0 | -0.48 R (t -3.6) | -0.00 / +0.01 R |
| Histogramme MACD qui se retourne (2 baisses de suite) | 686 · 53 % · +0.26 R · t 3.0 | 378 · 46 % · -0.20 R · t -2.0 | 686 · 40 % · +0.15 R · t 1.7 | -0.33 R (t -2.2) | +0.27 / -0.13 R |
| Recul de 1 ATR depuis le meilleur prix (clôture) | 686 · 51 % · +0.09 R · t 1.2 | 364 · 48 % · -0.23 R · t -2.3 | 686 · 38 % · -0.03 R · t -0.4 | -0.51 R (t -3.3) | +0.02 / -0.16 R |
| Bougie de climax (volume ≥ 2 × la moyenne et mèche côté sommet ≥ 40 %) | 686 · 38 % · +0.20 R · t 2.0 | 165 · 39 % · -0.43 R · t -2.5 | 686 · 32 % · +0.10 R · t 0.9 | -0.38 R (t -2.9) | +0.18 / -0.11 R |
| Extension Fibonacci 1,618 atteinte puis clôture en recul | 686 · 36 % · +0.23 R · t 2.1 | 166 · 32 % · -0.72 R · t -4.4 | 686 · 32 % · +0.05 R · t 0.5 | -0.43 R (t -3.9) | +0.12 / -0.13 R |

## ETHUSDT-4h — bandes 20 × 2.5 (449 épisodes)

### A. Ce qui se passe après la sortie

- Clôtures consécutives hors bande : médiane **1** (≤ 1 : 55 % · 1–2 : 27 % · 2–3 : 13 % · 3–5 : 5 % · > 5 : 0 %).
- Le sommet arrive au bout de : médiane **5** bougie(s) (≤ 0 : 14 % · 0–1 : 15 % · 1–2 : 6 % · 2–4 : 12 % · 4–8 : 15 % · > 8 : 37 %). 0 = la bougie de sortie était déjà le sommet.
- Ampleur du sommet depuis la clôture de sortie : médiane **2.03 ATR**, moyenne 3.95 ATR (≤ 0.25 : 3 % · 0.25–0.5 : 6 % · 0.5–1 : 16 % · 1–2 : 24 % · 2–4 : 20 % · > 4 : 31 %).
- Au sommet, le prix dépasse la bande de : médiane 0.30 ATR.
- Durée jusqu’au retour de l’autre côté de la moyenne : médiane 15 bougies.
- **Fibonacci** (extension de la dernière jambe ZigZag 3 ATR) : sommets à ±0,05 d’un niveau (1 ; 1,272 ; 1,414 ; 1,618 ; 2 ; 2,618) : **36 %**, contre 34 % pour les autres extrêmes de bougie des mêmes épisodes. Extension médiane au sommet : 1.35.

| Indicateur | À la bougie du sommet | Autres bougies de l’épisode |
|---|---|---|
| RSI 14 (vu dans le sens du mouvement) | 68.48 | 64.79 |
| Volume / moyenne 20 | 1.98 | 1.14 |
| Mèche côté sommet / amplitude | 0.42 | 0.29 |
| Distance à la bande (ATR) | -0.69 | -1.57 |
| Histogramme MACD (sens du mouvement, / ATR) | 0.24 | 0.15 |

### B. Trades

Continuation seule (sortie au passage de la moyenne) : **449 · 36 % · +0.79 R · t 3.7** · témoin (entrées au hasard) : 898 · 32 % · -0.07 R · t -1.4

| Signal de sommet | Trade 1 clôturé au signal | Trade 2 « retour vers la moyenne » seul | Double trade (1 + 2) par épisode | Double trade − continuation seule | Avant 2024-07 / après (double) |
|---|---|---|---|---|---|
| Re-entrée dans les bandes (clôture de nouveau à l’intérieur) | 449 · 60 % · +0.21 R · t 2.4 | 270 · 31 % · -0.30 R · t -2.6 | 449 · 38 % · +0.03 R · t 0.3 | -0.75 R (t -3.4) | +0.04 / +0.01 R |
| Bougie de retournement (couleur opposée, mèche ≥ 50 % côté sommet) | 449 · 52 % · +0.51 R · t 3.4 | 209 · 44 % · -0.27 R · t -2.0 | 449 · 39 % · +0.39 R · t 2.5 | -0.40 R (t -2.5) | +0.32 / +0.55 R |
| RSI repasse sous 70 (au-dessus de 30 pour une baisse) | 449 · 51 % · +0.39 R · t 2.7 | 224 · 46 % · -0.33 R · t -2.2 | 449 · 36 % · +0.22 R · t 1.4 | -0.57 R (t -3.0) | +0.18 / +0.30 R |
| Histogramme MACD qui se retourne (2 baisses de suite) | 449 · 61 % · +0.48 R · t 4.1 | 284 · 43 % · -0.24 R · t -2.0 | 449 · 44 % · +0.33 R · t 2.8 | -0.45 R (t -2.1) | +0.48 / -0.03 R |
| Recul de 1 ATR depuis le meilleur prix (clôture) | 449 · 61 % · +0.29 R · t 3.2 | 282 · 47 % · -0.16 R · t -1.4 | 449 · 45 % · +0.19 R · t 1.8 | -0.59 R (t -2.6) | +0.26 / +0.03 R |
| Bougie de climax (volume ≥ 2 × la moyenne et mèche côté sommet ≥ 40 %) | 449 · 45 % · +0.36 R · t 2.7 | 133 · 35 % · -0.50 R · t -2.5 | 449 · 36 % · +0.21 R · t 1.5 | -0.58 R (t -3.1) | +0.29 / -0.00 R |
| Extension Fibonacci 1,618 atteinte puis clôture en recul | 449 · 43 % · +0.39 R · t 2.8 | 152 · 31 % · -0.71 R · t -4.1 | 449 · 35 % · +0.15 R · t 1.2 | -0.63 R (t -3.8) | +0.17 / +0.12 R |

## BTCUSDT-1h — bandes 20 × 2 (2574 épisodes)

### A. Ce qui se passe après la sortie

- Clôtures consécutives hors bande : médiane **2** (≤ 1 : 47 % · 1–2 : 22 % · 2–3 : 14 % · 3–5 : 14 % · > 5 : 4 %).
- Le sommet arrive au bout de : médiane **4** bougie(s) (≤ 0 : 15 % · 0–1 : 19 % · 1–2 : 7 % · 2–4 : 12 % · 4–8 : 15 % · > 8 : 33 %). 0 = la bougie de sortie était déjà le sommet.
- Ampleur du sommet depuis la clôture de sortie : médiane **1.62 ATR**, moyenne 3.16 ATR (≤ 0.25 : 6 % · 0.25–0.5 : 10 % · 0.5–1 : 19 % · 1–2 : 22 % · 2–4 : 22 % · > 4 : 22 %).
- Au sommet, le prix dépasse la bande de : médiane 0.73 ATR.
- Durée jusqu’au retour de l’autre côté de la moyenne : médiane 13 bougies.
- **Fibonacci** (extension de la dernière jambe ZigZag 3 ATR) : sommets à ±0,05 d’un niveau (1 ; 1,272 ; 1,414 ; 1,618 ; 2 ; 2,618) : **35 %**, contre 35 % pour les autres extrêmes de bougie des mêmes épisodes. Extension médiane au sommet : 1.16.

| Indicateur | À la bougie du sommet | Autres bougies de l’épisode |
|---|---|---|
| RSI 14 (vu dans le sens du mouvement) | 64.77 | 62.31 |
| Volume / moyenne 20 | 1.95 | 1.08 |
| Mèche côté sommet / amplitude | 0.43 | 0.28 |
| Distance à la bande (ATR) | -0.21 | -0.92 |
| Histogramme MACD (sens du mouvement, / ATR) | 0.20 | 0.14 |

### B. Trades

Continuation seule (sortie au passage de la moyenne) : **2574 · 30 % · +0.07 R · t 1.0** · témoin (entrées au hasard) : 5148 · 27 % · -0.10 R · t -3.3

| Signal de sommet | Trade 1 clôturé au signal | Trade 2 « retour vers la moyenne » seul | Double trade (1 + 2) par épisode | Double trade − continuation seule | Avant 2024-07 / après (double) |
|---|---|---|---|---|---|
| Re-entrée dans les bandes (clôture de nouveau à l’intérieur) | 2574 · 46 % · -0.11 R · t -2.8 | 1367 · 41 % · -0.37 R · t -7.6 | 2574 · 31 % · -0.31 R · t -7.3 | -0.38 R (t -5.4) | -0.27 / -0.39 R |
| Bougie de retournement (couleur opposée, mèche ≥ 50 % côté sommet) | 2574 · 40 % · -0.08 R · t -1.7 | 1003 · 45 % · -0.37 R · t -5.8 | 2574 · 30 % · -0.23 R · t -4.5 | -0.30 R (t -4.7) | -0.23 / -0.23 R |
| RSI repasse sous 70 (au-dessus de 30 pour une baisse) | 2574 · 37 % · -0.03 R · t -0.5 | 865 · 42 % · -0.49 R · t -6.4 | 2574 · 27 % · -0.20 R · t -3.2 | -0.27 R (t -4.5) | -0.15 / -0.30 R |
| Histogramme MACD qui se retourne (2 baisses de suite) | 2574 · 45 % · -0.09 R · t -2.1 | 1350 · 46 % · -0.33 R · t -6.4 | 2574 · 34 % · -0.26 R · t -5.7 | -0.34 R (t -5.0) | -0.22 / -0.38 R |
| Recul de 1 ATR depuis le meilleur prix (clôture) | 2574 · 45 % · -0.12 R · t -3.2 | 1328 · 47 % · -0.33 R · t -6.2 | 2574 · 32 % · -0.29 R · t -6.7 | -0.37 R (t -4.9) | -0.27 / -0.36 R |
| Bougie de climax (volume ≥ 2 × la moyenne et mèche côté sommet ≥ 40 %) | 2574 · 37 % · -0.08 R · t -1.6 | 659 · 41 % · -0.36 R · t -4.2 | 2574 · 29 % · -0.17 R · t -3.4 | -0.25 R (t -4.1) | -0.15 / -0.24 R |
| Extension Fibonacci 1,618 atteinte puis clôture en recul | 2574 · 34 % · -0.04 R · t -0.8 | 569 · 37 % · -0.56 R · t -5.5 | 2574 · 30 % · -0.17 R · t -3.3 | -0.24 R (t -4.6) | -0.14 / -0.24 R |

## BTCUSDT-1h — bandes 20 × 2.5 (1720 épisodes)

### A. Ce qui se passe après la sortie

- Clôtures consécutives hors bande : médiane **1** (≤ 1 : 58 % · 1–2 : 26 % · 2–3 : 11 % · 3–5 : 4 % · > 5 : 0 %).
- Le sommet arrive au bout de : médiane **5** bougie(s) (≤ 0 : 13 % · 0–1 : 18 % · 1–2 : 7 % · 2–4 : 12 % · 4–8 : 14 % · > 8 : 37 %). 0 = la bougie de sortie était déjà le sommet.
- Ampleur du sommet depuis la clôture de sortie : médiane **1.97 ATR**, moyenne 3.53 ATR (≤ 0.25 : 4 % · 0.25–0.5 : 8 % · 0.5–1 : 16 % · 1–2 : 22 % · 2–4 : 25 % · > 4 : 25 %).
- Au sommet, le prix dépasse la bande de : médiane 0.42 ATR.
- Durée jusqu’au retour de l’autre côté de la moyenne : médiane 15 bougies.
- **Fibonacci** (extension de la dernière jambe ZigZag 3 ATR) : sommets à ±0,05 d’un niveau (1 ; 1,272 ; 1,414 ; 1,618 ; 2 ; 2,618) : **35 %**, contre 34 % pour les autres extrêmes de bougie des mêmes épisodes. Extension médiane au sommet : 1.35.

| Indicateur | À la bougie du sommet | Autres bougies de l’épisode |
|---|---|---|
| RSI 14 (vu dans le sens du mouvement) | 67.15 | 63.87 |
| Volume / moyenne 20 | 2.13 | 1.11 |
| Mèche côté sommet / amplitude | 0.43 | 0.28 |
| Distance à la bande (ATR) | -0.70 | -1.60 |
| Histogramme MACD (sens du mouvement, / ATR) | 0.21 | 0.14 |

### B. Trades

Continuation seule (sortie au passage de la moyenne) : **1720 · 34 % · +0.21 R · t 2.2** · témoin (entrées au hasard) : 3440 · 28 % · -0.10 R · t -3.1

| Signal de sommet | Trade 1 clôturé au signal | Trade 2 « retour vers la moyenne » seul | Double trade (1 + 2) par épisode | Double trade − continuation seule | Avant 2024-07 / après (double) |
|---|---|---|---|---|---|
| Re-entrée dans les bandes (clôture de nouveau à l’intérieur) | 1720 · 49 % · -0.02 R · t -0.4 | 937 · 34 % · -0.35 R · t -5.5 | 1720 · 33 % · -0.21 R · t -3.7 | -0.42 R (t -4.5) | -0.25 / -0.11 R |
| Bougie de retournement (couleur opposée, mèche ≥ 50 % côté sommet) | 1720 · 45 % · +0.00 R · t 0.1 | 745 · 43 % · -0.42 R · t -5.5 | 1720 · 33 % · -0.18 R · t -2.8 | -0.39 R (t -4.5) | -0.18 / -0.18 R |
| RSI repasse sous 70 (au-dessus de 30 pour une baisse) | 1720 · 46 % · +0.14 R · t 1.8 | 764 · 44 % · -0.37 R · t -4.6 | 1720 · 32 % · -0.03 R · t -0.4 | -0.24 R (t -3.0) | +0.00 / -0.11 R |
| Histogramme MACD qui se retourne (2 baisses de suite) | 1720 · 49 % · +0.02 R · t 0.4 | 997 · 42 % · -0.38 R · t -6.0 | 1720 · 36 % · -0.20 R · t -3.2 | -0.40 R (t -4.5) | -0.17 / -0.27 R |
| Recul de 1 ATR depuis le meilleur prix (clôture) | 1720 · 51 % · -0.00 R · t -0.0 | 990 · 43 % · -0.35 R · t -5.4 | 1720 · 35 % · -0.20 R · t -3.4 | -0.41 R (t -4.3) | -0.22 / -0.16 R |
| Bougie de climax (volume ≥ 2 × la moyenne et mèche côté sommet ≥ 40 %) | 1720 · 43 % · +0.04 R · t 0.6 | 519 · 39 % · -0.38 R · t -3.8 | 1720 · 33 % · -0.07 R · t -1.0 | -0.28 R (t -3.7) | -0.07 / -0.08 R |
| Extension Fibonacci 1,618 atteinte puis clôture en recul | 1720 · 41 % · +0.07 R · t 1.0 | 524 · 37 % · -0.53 R · t -5.2 | 1720 · 35 % · -0.09 R · t -1.4 | -0.30 R (t -4.2) | -0.04 / -0.22 R |

## ETHUSDT-1h — bandes 20 × 2 (2535 épisodes)

### A. Ce qui se passe après la sortie

- Clôtures consécutives hors bande : médiane **2** (≤ 1 : 44 % · 1–2 : 24 % · 2–3 : 14 % · 3–5 : 14 % · > 5 : 4 %).
- Le sommet arrive au bout de : médiane **4** bougie(s) (≤ 0 : 16 % · 0–1 : 18 % · 1–2 : 8 % · 2–4 : 10 % · 4–8 : 14 % · > 8 : 34 %). 0 = la bougie de sortie était déjà le sommet.
- Ampleur du sommet depuis la clôture de sortie : médiane **1.70 ATR**, moyenne 3.15 ATR (≤ 0.25 : 4 % · 0.25–0.5 : 10 % · 0.5–1 : 19 % · 1–2 : 22 % · 2–4 : 22 % · > 4 : 23 %).
- Au sommet, le prix dépasse la bande de : médiane 0.76 ATR.
- Durée jusqu’au retour de l’autre côté de la moyenne : médiane 13 bougies.
- **Fibonacci** (extension de la dernière jambe ZigZag 3 ATR) : sommets à ±0,05 d’un niveau (1 ; 1,272 ; 1,414 ; 1,618 ; 2 ; 2,618) : **34 %**, contre 34 % pour les autres extrêmes de bougie des mêmes épisodes. Extension médiane au sommet : 1.15.

| Indicateur | À la bougie du sommet | Autres bougies de l’épisode |
|---|---|---|
| RSI 14 (vu dans le sens du mouvement) | 65.68 | 62.43 |
| Volume / moyenne 20 | 2.07 | 1.09 |
| Mèche côté sommet / amplitude | 0.44 | 0.28 |
| Distance à la bande (ATR) | -0.12 | -0.93 |
| Histogramme MACD (sens du mouvement, / ATR) | 0.21 | 0.15 |

### B. Trades

Continuation seule (sortie au passage de la moyenne) : **2535 · 32 % · +0.14 R · t 2.1** · témoin (entrées au hasard) : 5070 · 29 % · -0.10 R · t -3.8

| Signal de sommet | Trade 1 clôturé au signal | Trade 2 « retour vers la moyenne » seul | Double trade (1 + 2) par épisode | Double trade − continuation seule | Avant 2024-07 / après (double) |
|---|---|---|---|---|---|
| Re-entrée dans les bandes (clôture de nouveau à l’intérieur) | 2535 · 50 % · -0.01 R · t -0.2 | 1414 · 43 % · -0.22 R · t -4.7 | 2535 · 34 % · -0.13 R · t -3.0 | -0.28 R (t -4.1) | -0.16 / -0.07 R |
| Bougie de retournement (couleur opposée, mèche ≥ 50 % côté sommet) | 2535 · 42 % · +0.01 R · t 0.2 | 988 · 43 % · -0.38 R · t -6.5 | 2535 · 31 % · -0.14 R · t -2.6 | -0.28 R (t -5.2) | -0.12 / -0.17 R |
| RSI repasse sous 70 (au-dessus de 30 pour une baisse) | 2535 · 40 % · +0.07 R · t 1.3 | 923 · 46 % · -0.23 R · t -3.1 | 2535 · 31 % · -0.01 R · t -0.2 | -0.15 R (t -2.6) | -0.04 / +0.06 R |
| Histogramme MACD qui se retourne (2 baisses de suite) | 2535 · 48 % · +0.01 R · t 0.3 | 1384 · 44 % · -0.31 R · t -6.3 | 2535 · 34 % · -0.16 R · t -3.3 | -0.30 R (t -4.7) | -0.21 / -0.03 R |
| Recul de 1 ATR depuis le meilleur prix (clôture) | 2535 · 49 % · -0.02 R · t -0.6 | 1382 · 46 % · -0.30 R · t -6.0 | 2535 · 35 % · -0.19 R · t -4.4 | -0.33 R (t -4.7) | -0.23 / -0.09 R |
| Bougie de climax (volume ≥ 2 × la moyenne et mèche côté sommet ≥ 40 %) | 2535 · 41 % · +0.03 R · t 0.6 | 716 · 41 % · -0.26 R · t -3.3 | 2535 · 33 % · -0.04 R · t -0.8 | -0.19 R (t -3.2) | -0.08 / +0.05 R |
| Extension Fibonacci 1,618 atteinte puis clôture en recul | 2535 · 36 % · +0.00 R · t 0.1 | 583 · 37 % · -0.46 R · t -4.9 | 2535 · 32 % · -0.10 R · t -2.0 | -0.24 R (t -4.6) | -0.11 / -0.09 R |

## ETHUSDT-1h — bandes 20 × 2.5 (1718 épisodes)

### A. Ce qui se passe après la sortie

- Clôtures consécutives hors bande : médiane **1** (≤ 1 : 61 % · 1–2 : 26 % · 2–3 : 10 % · 3–5 : 3 % · > 5 : 0 %).
- Le sommet arrive au bout de : médiane **5** bougie(s) (≤ 0 : 14 % · 0–1 : 18 % · 1–2 : 7 % · 2–4 : 10 % · 4–8 : 14 % · > 8 : 37 %). 0 = la bougie de sortie était déjà le sommet.
- Ampleur du sommet depuis la clôture de sortie : médiane **1.94 ATR**, moyenne 3.44 ATR (≤ 0.25 : 3 % · 0.25–0.5 : 7 % · 0.5–1 : 18 % · 1–2 : 23 % · 2–4 : 23 % · > 4 : 25 %).
- Au sommet, le prix dépasse la bande de : médiane 0.43 ATR.
- Durée jusqu’au retour de l’autre côté de la moyenne : médiane 15 bougies.
- **Fibonacci** (extension de la dernière jambe ZigZag 3 ATR) : sommets à ±0,05 d’un niveau (1 ; 1,272 ; 1,414 ; 1,618 ; 2 ; 2,618) : **34 %**, contre 35 % pour les autres extrêmes de bougie des mêmes épisodes. Extension médiane au sommet : 1.31.

| Indicateur | À la bougie du sommet | Autres bougies de l’épisode |
|---|---|---|
| RSI 14 (vu dans le sens du mouvement) | 67.95 | 64.00 |
| Volume / moyenne 20 | 2.25 | 1.12 |
| Mèche côté sommet / amplitude | 0.45 | 0.29 |
| Distance à la bande (ATR) | -0.64 | -1.62 |
| Histogramme MACD (sens du mouvement, / ATR) | 0.22 | 0.15 |

### B. Trades

Continuation seule (sortie au passage de la moyenne) : **1718 · 36 % · +0.27 R · t 3.0** · témoin (entrées au hasard) : 3436 · 30 % · -0.04 R · t -1.1

| Signal de sommet | Trade 1 clôturé au signal | Trade 2 « retour vers la moyenne » seul | Double trade (1 + 2) par épisode | Double trade − continuation seule | Avant 2024-07 / après (double) |
|---|---|---|---|---|---|
| Re-entrée dans les bandes (clôture de nouveau à l’intérieur) | 1718 · 53 % · +0.05 R · t 1.0 | 930 · 35 % · -0.30 R · t -5.0 | 1718 · 35 % · -0.11 R · t -2.0 | -0.38 R (t -4.4) | -0.16 / -0.01 R |
| Bougie de retournement (couleur opposée, mèche ≥ 50 % côté sommet) | 1718 · 47 % · +0.12 R · t 1.8 | 747 · 46 % · -0.27 R · t -3.9 | 1718 · 36 % · -0.00 R · t -0.0 | -0.27 R (t -3.7) | -0.02 / +0.05 R |
| RSI repasse sous 70 (au-dessus de 30 pour une baisse) | 1718 · 47 % · +0.17 R · t 2.5 | 776 · 45 % · -0.25 R · t -3.2 | 1718 · 34 % · +0.06 R · t 0.8 | -0.21 R (t -2.7) | +0.06 / +0.06 R |
| Histogramme MACD qui se retourne (2 baisses de suite) | 1718 · 52 % · +0.06 R · t 1.0 | 1021 · 41 % · -0.32 R · t -5.5 | 1718 · 36 % · -0.13 R · t -2.2 | -0.40 R (t -4.9) | -0.16 / -0.07 R |
| Recul de 1 ATR depuis le meilleur prix (clôture) | 1718 · 54 % · +0.04 R · t 0.9 | 1038 · 43 % · -0.31 R · t -5.2 | 1718 · 37 % · -0.15 R · t -2.7 | -0.41 R (t -4.4) | -0.19 / -0.05 R |
| Bougie de climax (volume ≥ 2 × la moyenne et mèche côté sommet ≥ 40 %) | 1718 · 45 % · +0.10 R · t 1.6 | 570 · 39 % · -0.28 R · t -3.2 | 1718 · 35 % · +0.00 R · t 0.1 | -0.26 R (t -3.4) | -0.04 / +0.11 R |
| Extension Fibonacci 1,618 atteinte puis clôture en recul | 1718 · 42 % · +0.08 R · t 1.3 | 523 · 37 % · -0.45 R · t -4.7 | 1718 · 36 % · -0.06 R · t -0.9 | -0.32 R (t -4.5) | -0.05 / -0.07 R |
