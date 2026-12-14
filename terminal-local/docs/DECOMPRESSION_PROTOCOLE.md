# Entrer quand les bandes commencent à se décompresser — protocole (figé avant le premier lancement)

Écrit le 14 décembre 2026, avant tout calcul. Demande : trader **dès que le mouvement commence à écarter les bandes**, après une compression, dans le sens du mouvement, au lieu d'attendre la cassure.

Déjà connu (études anciennes, sur 6 à 19 cryptos encore cotées, frais plus bas que ceux d'OKX, sans test final propre) :
- une compression seule n'annonce ni un grand mouvement ni un sens (`BOLLINGER_SQUEEZE.md`) ;
- la cassure des bandes 20 × 2 après une **longue** compression (au moins 20 bougies sous le 20e centile de largeur) gagnait de l'ordre de +0,25 à +0,9 R par trade (`BOLLINGER_COMPRESSION_CASSURE.md`, `BOLLINGER_LONGUE_COMPRESSION.md`).

Ici, on refait l'étude avec la méthode actuelle : top 30 de chaque année, frais OKX, sélection, validation et test final.

## Définitions (bandes de Bollinger 20 × 2)

- **Largeur** = (bande haute − bande basse) / moyenne ; **centile** = rang de la largeur parmi ses 250 valeurs précédentes.
- **Longue compression** : centile ≤ 20 % pendant au moins **20** bougies d'affilée (voisin annoncé : 10 bougies).
- **Début de décompression** à la bougie i : la compression a duré jusqu'à i − 2 au moins, et la largeur augmente deux bougies de suite (largeur[i] > largeur[i−1] > largeur[i−2]). **Sens** s = côté de la clôture par rapport à la moyenne des bandes, à condition que le prix ait avancé dans ce sens sur les 3 dernières bougies (s × (c[i] − c[i−3]) > 0) et que la clôture soit à au moins 0,25 ATR de la moyenne. Une seule entrée par décompression.

## Règles (entrée à la clôture de la bougie signal, une position à la fois par crypto)

| Règle | Entrée | Sortie |
|---|---|---|
| **D-courir** | début de décompression, dans le sens s | stop initial = bande opposée ∓ 0,5 ATR ; ensuite stop suiveur à 3 ATR de la meilleure clôture ; 100 bougies max |
| **D-moyenne** | idem | même stop initial ; sortie à la clôture qui repasse la moyenne des bandes ; 40 bougies max |
| **D-tendance** | D-courir, seulement dans le sens de l'EMA 200 | comme D-courir |
| **C-courir** (référence « attendre la cassure ») | 1re clôture hors des bandes 20 × 2 après une longue compression | stop initial = autre côté de la bougie de cassure ∓ 0,5 ATR ; ensuite comme D-courir |

Chacune en **4h** et en **1h** (8 règles). Voisin : compression de 10 bougies au lieu de 20, pour D-courir et C-courir, pour vérifier le plateau. Frais OKX 0,1 % par côté + glissement ; portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3 ; t hebdo = t des sommes de R par semaine.

## Critères

- **Sélection 2020-2023 (top 30)** : ≥ 150 trades ; R net > 0 avec t hebdo ≥ 2 ; ≥ 3 années positives sur 4 ; portefeuille positif avec pire baisse ≤ 30 % ; voisin (10 bougies) positif. On retient la meilleure MAR par unité de temps.
- **Validation 2024-2025 (top 30), une fois** : R net > 0, chaque année ≥ 0, portefeuille positif.
- **Test final, une fois** : 2026 top 30 et n° 31-100 2024-2026 ; R net > 0 et portefeuille positif sur chacun. Note : les grosses cryptos (BTC, ETH, SOL, BNB, XRP, ADA…) ont déjà servi aux anciennes études de compression ; les n° 31-100 sont les plus propres.
- Une règle qui passe devient un **onglet expérimental** du bot (risque 0,25 %).

Rapport : `DECOMPRESSION.md` ; script : `study/decompression.js`.

## Ajout du 14 décembre 2026 — stop serré sur la bande médiane (avant tout calcul)

Même entrée que D-tendance (décompression, sens de l'EMA 200, à la clôture). Deux stops plus serrés :
- **M1** : stop initial = bande médiane (moyenne 20) au moment de l'entrée, puis stop suiveur à 3 ATR comme D-tendance ;
- **M2** : le stop suit la bande médiane, mise à jour à chaque clôture (il ne fait que se resserrer), touché en cours de bougie ; 100 bougies au plus.

On les compare à D-tendance, en **4h, 1h et 15 min** (bougies 15 min agrégées des 5 min). Mêmes critères de sélection (2020-2023), puis validation 2024-2025 et test final (2026 top 30 + n° 31-100) une seule fois, pour la meilleure MAR admissible par unité. Pour la 4h, D-tendance a déjà été jugée en validation : seules M1 et M2 sont candidates. Script : `study/decompression_sl.js` ; rapports : `DECOMPRESSION_SL*.md`.
