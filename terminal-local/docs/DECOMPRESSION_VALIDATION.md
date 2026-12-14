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

## Dans les autres unités de temps (relevé d'information du 14/12/2026, pas un test)

Même règle (décompression après 20 bougies de compression, sens de l'EMA 200, laisser courir), top 30, 2020-2025, frais OKX. Ces années ont déjà été regardées : c'est une description, pas une validation. Script : `study/decompression_tf.js`.

| Unité | Trades (2020-2025) | R net moyen | R net 2020 → 2025 | Avant frais |
|---|---|---|---|---|
| 1 jour | 144 | +0,12 | +0,13 · +0,00 · +0,22 · +0,13 · +0,07 · +0,07 | presque pareil (frais négligeables) |
| 4h | 910 | +0,26 | +0,16 · +0,33 · +0,29 · +0,56 · +0,14 · −0,01 | +0,03 à +0,06 de plus |
| 1h | 4 363 | +0,01 | −0,05 · +0,11 · −0,02 · −0,05 · +0,02 · +0,05 | +0,03 à +0,16 : les frais mangent tout |
| 15 min | 16 756 | −0,16 | −0,10 · −0,09 · −0,15 · −0,27 · −0,15 · −0,22 | autour de 0 |

- **Avant frais, l'effet est petit mais positif presque partout** (+0,0 à +0,2 R), sauf en 4h sur 2021-2023, où il était bien plus fort. Ce qui « fond », c'est surtout cet excédent du 4h.
- **Plus l'unité est courte, plus les frais l'emportent** : rien en 1h, perte en 15 min.
- **En journalier, c'est régulier mais rare** : 10 à 40 trades par an sur tout le top 30, trop peu pour conclure ou pour faire vivre un portefeuille.
- **La 1h ne fond pas** (avant frais +0,11 puis +0,15 en 2024-2025), mais elle n'a jamais été rentable une fois les frais payés.
