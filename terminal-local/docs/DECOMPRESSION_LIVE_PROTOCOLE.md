# Décompression avec entrée en direct pendant la bougie — protocole (figé avant le premier lancement)

Écrit le 14 décembre 2026, avant tout calcul. Suite de `DECOMPRESSION_PROTOCOLE.md` : là, l'entrée se faisait à la clôture de la bougie signal. Ici, on entre **pendant la bougie**, dès que les conditions sont remplies sur la bougie en cours.

## Simulation

Bougies 5 min des archives Binance. Les bougies 15 min, 1h et 4h sont refaites à partir d'elles. Toutes les 5 minutes, la bougie en cours est traitée comme si elle se terminait à la clôture de la bougie 5 min : on recalcule avec ce prix provisoire la moyenne et l'écart-type des bandes 20 × 2, la largeur et l'EMA 200 (méthode de `study/entree_intrabougie.js`). La compression (au moins 20 bougies dans les 20 % les plus serrées) ne regarde que des bougies terminées.

- **Signal en direct** à la clôture 5 min k de la bougie i : la compression a duré jusqu'à i − 2 au moins, et largeur provisoire[i] > largeur[i−1] > largeur[i−2]. Le prix provisoire est à au moins 0,25 ATR de la moyenne provisoire, du côté s. Il a avancé dans ce sens depuis la clôture de i − 3. Il est du côté s de l'EMA 200 provisoire. ATR = celui de la bougie i − 1.
- **Entrée** au prix de clôture de cette bougie 5 min (au marché). Stop initial = bande opposée provisoire ∓ 0,5 ATR. Une seule entrée par compression, une position à la fois par crypto.
- **Sortie** (comme D-tendance) : stop touché en cours de bougie, vérifié sur les bougies 5 min (au prix d'ouverture si l'une s'ouvre déjà au-delà). Stop suiveur à 3 ATR de la meilleure clôture, mis à jour à chaque clôture de la bougie de l'unité. 100 bougies de l'unité au plus.
- **Référence « à la clôture »** : la même règle, avec le signal calculé sur la bougie terminée et l'entrée à sa clôture, simulée avec les mêmes bougies 5 min.

Unités : **15 min, 1h, 4h**. Frais OKX 0,1 % par côté + glissement ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3 ; t hebdo = t des sommes de R par semaine.

## Critères

- **Sélection 2020-2023 (top 30)**, pour chaque unité, version en direct : ≥ 150 trades ; R net > 0 avec t hebdo ≥ 2 ; ≥ 3 années positives sur 4 ; portefeuille positif avec pire baisse ≤ 30 %. Les données 5 min commencent en janvier 2020 : le premier trimestre 2020 sert de préchauffage en 4h.
- **Validation 2024-2025 (top 30), une fois, versions retenues** : R net > 0, chaque année ≥ 0, portefeuille positif.
- **Test final, une fois** : cryptos n° 31-100 de 2024-2026 (bougies 5 min disponibles). Il n'y a pas de bougies 5 min pour le top 30 de 2026. R net > 0 et portefeuille positif.
- Une version en direct ne peut **pas** passer dans le bot actuel, qui ne voit que des bougies terminées toutes les 15 minutes. Si elle passe, on le note comme argument pour construire un programme allumé en permanence.

Rapport : `DECOMPRESSION_LIVE.md` ; script : `study/decompression_live.js`.
