# Entrer quand les bandes commencent à se décompresser — validation 2024-2025

Protocole figé avant le premier lancement : `DECOMPRESSION_PROTOCOLE.md`. Script : `study/decompression.js`. Bandes 20 × 2 ; longue compression = largeur dans les 20 % les plus serrées (250 dernières bougies) pendant 20 bougies ou plus. **D** = entrée au début de la décompression (la largeur augmente deux bougies de suite), dans le sens du mouvement ; **C** = entrée à la cassure qui suit la compression (référence). Frais OKX ; t hebdo = t des sommes de R par semaine.

## En bref

- **D-tendance 4h échoue de justesse en validation 2024-2025** : +0,07 R par trade sur 250 trades, portefeuille +15 % avec une pire baisse de 9 %, mais **2025 à −0,01 R**, alors que le protocole exigeait chaque année ≥ 0. Le test final n'est pas lancé.
- **L'effet a nettement fondu** : +0,34 R en 2020-2023, +0,14 R en 2024, −0,01 R en 2025. C'est le même schéma que pour la plupart des effets tirés du prix seul.
- La règle reste prudente (pire baisse de 9-10 % sur les deux périodes), mais elle n'apporte pas assez pour justifier un onglet.

## Validation 2024-2025, top 30

| Règle | Trades | Par semaine | Gagnants | R net | R brut | t hebdo | Stop médian | Portefeuille | Pire baisse | MAR | R par année | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D-tendance 4h | 250 | 2.4 | 40 % | **+0.07** | +0.11 | 0.8 | 7.9 % | +15 % | 9 % | 0.80 | 24 +0.14 · 25 -0.01 | échoue |

## Pourquoi l'effet fond (diagnostic du 14/12/2026, règle D-tendance 4h, top 30)

| Année | Longues compressions | Trades | R moyen | Gagnants | Gros gains (≥ 3 R) | Mouvement max médian après l'entrée | BTC dans le même sens |
|---|---|---|---|---|---|---|---|
| 2020 | 194 | 145 | +0,16 | 32 % | 4 % | 2,6 ATR | 70 % |
| 2021 | 193 | 169 | +0,33 | 44 % | 5 % | 3,7 ATR | 85 % |
| 2022 | 240 | 185 | +0,29 | 48 % | 3 % | 3,9 ATR | 91 % |
| 2023 | 196 | 161 | **+0,56** | 42 % | **11 %** | 2,8 ATR | 73 % |
| 2024 | 173 | 133 | +0,14 | 44 % | 2 % | 3,0 ATR | 62 % |
| 2025 | 184 | 117 | −0,01 | 35 % | 3 % | **1,9 ATR** | 75 % |

1. **La situation existe toujours** : il y a autant de longues compressions chaque année (170 à 240). Ce n'est pas le signal qui a disparu, c'est ce qui suit.
2. **Une année exceptionnelle gonflait la moyenne** : en 2023, 11 % des trades ont rapporté 3 R ou plus, contre 2 à 5 % les autres années. Sans 2023, la sélection aurait donné environ +0,26 R au lieu de +0,34. Et comme on a choisi la meilleure de 4 variantes, une partie de l'avance vient aussi de la chance (« malédiction du vainqueur »).
3. **En 2025, les décompressions vont moins loin** : le mouvement maximal médian après l'entrée tombe à 1,9 ATR, contre 2,6 à 3,9 avant. Les bandes s'écartent, mais le mouvement s'essouffle vite, et le stop suiveur à 3 ATR sort avant d'avoir gagné.
4. **Le bruit compte aussi** : sur 250 trades, l'incertitude sur le R moyen est d'environ ± 0,16 R. Une partie de l'écart entre +0,34 et +0,07 peut venir du hasard.
