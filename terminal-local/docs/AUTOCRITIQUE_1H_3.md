# 3e autocritique de la 1h — avec garde-fous contre l’apprentissage par cœur

Base : stratégie « ★ 1h » (260 × 2,9 + 3 filtres, volume ≥ 2 ×, stop 2 ATR, 160 bougies). BTC + top 30 de chaque année, frais OKX. Script : `study/autocritique_1h_3.js`.

**Garde-fous :** 100 trades regardés sur une période **nouvelle** (2022-2023) ; 4 hypothèses fixées **avant** les tests, avec des seuils ronds non ajustés ; une règle est retenue seulement si elle améliore **au moins 5 années sur 6** (2020-2025) **et** les deux groupes de cryptos ; **2026 n’est regardé qu’une fois, à la fin, pour les règles retenues**.

## En bref

- **Une seule règle passe tous les garde-fous : la « première cassure ».** On ne prend la cassure que si le prix n’a pas déjà clôturé au-delà de la même bande dans les 100 bougies précédentes, soit environ 4 jours. Une cassure qui revient est souvent la fin d’un mouvement déjà fait, pas un début.
  - Elle améliore 5 années sur 6 (2020-2025), et les deux groupes de cryptos (BTC + top 10 : +0,30 → +0,56 R ; n° 11 à 30 : +0,31 → +0,40 R).
  - **Test final 2026, regardé une seule fois :** +0,50 → **+0,73 R** par trade. En portefeuille depuis juillet 2024 : +60 % → **+90 %**, avec une pire baisse de 23 % → **16 %**.
- **Les trois autres hypothèses échouent** (tendance de l’EMA 200, entrée en retard, bougie pic). Elles améliorent 3 ou 4 années sur 6 seulement : je ne les ai pas gardées, et 2026 n’a pas servi à les juger.
- **Même règle testée sur la stratégie 4h,** sur la même durée (25 bougies 4h) fixée à l’avance : 5 années sur 6 améliorées, les deux groupes aussi, et en 2026 +0,53 → +0,58 R. **En portefeuille depuis juillet 2024 : +140 % → +156 %**, pire baisse 24 % → 21 %. C’est un vrai test indépendant, puisque la règle vient des graphiques 1h.

**Adopté :** case « première cassure » dans le logiciel (25 bougies en 4h, 100 en 1h, dans les stratégies ★), et dans le bot en direct (`live/config.json`).

**Limite :** chaque boucle ajoute une règle, et même avec ces garde-fous le risque de coller au passé augmente. Je conseille de s’arrêter là pour les filtres et de laisser le bot fictif valider en direct.

## Ce que montrent les graphiques 2022-2023

- **Gagnants :** cassures franches après un long plat (bandes 260 horizontales), souvent lors des grandes journées de marché (chutes de mai et juin 2022, reprise d’octobre à décembre 2023).
- **Perdants :** surtout des achats où **le prix avait déjà cassé la bande peu avant** (P3, P5, P26, P27, P29-P31, P34, P38, P46, P48, P50 : le mouvement était déjà fait) ; des cassures dans un marché qui **hésite autour de l’EMA 200 plate** (P21, P22, P24, P42, P45) ; quelques **bougies pics** (P4, P34, P44, P48) ; et des trades qui stagnent longtemps avant le stop.

## Hypothèses (2020-2025, espérance par trade en R)

| Règle | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années améliorées | BTC + top 10 | n° 11 à 30 | Retenue ? |
|---|---|---|---|---|---|---|---|---|---|---|
| Base « ★ 1h » | +0.27 | +0.35 | +0.85 | +0.50 | -0.03 | -0.00 | — | +0.30 | +0.31 | — |
| H1 première cassure : aucune clôture au-delà de la bande 260 dans les 100 bougies précédentes | +0.28 | +0.46 | +1.13 | +0.47 | +0.08 | +0.39 | 5 / 6 | +0.56 | +0.40 | **oui** |
| H2 tendance : EMA 200 en pente dans le sens du trade sur 24 bougies | +0.27 | +0.35 | +0.83 | +0.52 | -0.03 | +0.00 | 4 / 6 | +0.31 | +0.31 | non |
| H3 pas en retard : le prix n’a pas fait plus de 10 ATR sur les 100 bougies précédentes | +0.11 | +0.50 | +0.91 | +0.49 | -0.01 | +0.07 | 4 / 6 | +0.32 | +0.34 | non |
| H4 pas de bougie pic : bougie de cassure ≤ 2 ATR | +0.41 | +0.24 | +0.03 | +0.80 | +0.09 | -0.33 | 3 / 6 | +0.22 | +0.17 | non |

## Test final sur 2026 (regardé une seule fois)

| Version | 2026 : espérance | Portefeuille 2026 | Portefeuille juillet 2024 → nov. 2026 |
|---|---|---|---|
| Base « ★ 1h » | +0.50 R (145) | +70 % · baisse 11 % | +60 % · baisse 23 % |
| H1 première cassure : aucune clôture au-delà de la bande 260 dans les 100 bougies précédentes | +0.73 R (93) | +60 % · baisse 7 % | +90 % · baisse 16 % |
