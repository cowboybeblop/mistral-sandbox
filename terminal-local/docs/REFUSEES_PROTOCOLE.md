# Prendre à l'envers les cassures que le bot refuse — protocole (figé avant le premier lancement)

Écrit le 14 décembre 2026, avant tout calcul. Point de départ : TRUMP en 1h a cassé sa bande sur une bougie à volume × 11. Le bot l'a refusée (anti-épuisement) et le prix est retombé juste après. Question : **les cassures que le bot refuse sont-elles bonnes à prendre dans l'autre sens ?** (short en haut de la bougie de cassure haussière, achat en bas de la bougie de cassure baissière).

Déjà connu :
- la **règle de première cassure** a été testée avant adoption (`AUTOCRITIQUE_1H_3.md`, seule règle à passer tous les garde-fous en 1h) ;
- le **retest après épuisement**, qui rachète au retour sur la bande dans le sens de la cassure, a été bon jusqu'en 2025 puis s'est effondré en 2026 (`INVERSES_2_3.md`, `DIAGNOSTIC_2026.md`).

**Jouer contre la cassure refusée n'a jamais été testé.**

## Cassures étudiées

Cassures de la stratégie 4h (65 × 2,9) et de la stratégie 1h (260 × 2,9) du bot, qui passent tous les filtres du bot (dépassement de la bande 20 × 2, sens de l'EMA 200, vraie cassure ; volume ≥ 2× en 1h), **sauf un** :

- **E — refusées pour épuisement** : bougie de plus de 2,5 ATR, ou volume de plus de 4 fois la moyenne, ou mèche contre la cassure de plus de 30 % de la bougie ;
- **P — refusées parce que ce n'est pas la première cassure** : une clôture au-delà de la même bande dans les 25 (4h) ou 100 (1h) bougies précédentes. L'anti-épuisement, lui, est respecté.

## Règles testées (4) : à l'envers de la cassure

Entrée **dans le sens opposé**, à la clôture de la bougie de cassure. Stop à 0,5 ATR au-delà de l'extrême de cette bougie (au-dessus du plus haut pour un short). Sortie à la première clôture qui repasse la bande du milieu 20 (retour vers la moyenne), ou après 20 bougies. Frais OKX taker + glissement. Unité R = distance du stop.

Règles : **E-4h, E-1h, P-4h, P-1h**.

Pour information : le résultat de ces cassures prises **dans le sens de la cassure**, avec les sorties du bot. Ce sont les trades que les filtres retirent ; cela montre ce que coûte ou rapporte chaque filtre.

## Découpage et critères

- **Sélection 2020-2023 (top 30)** : ≥ 150 trades ; R net > 0 avec t hebdo ≥ 2 ; au moins 3 années positives sur 4 ; portefeuille (10 000 $, risque 0,75 %, 5 positions, levier 3) positif, avec une pire baisse ≤ 30 %.
- **Validation 2024-2025 (top 30), une fois, règles retenues seulement** : R net > 0, chaque année ≥ 0, portefeuille positif.
- **Test final, une fois** : 2026 top 30 et n° 31-100 2024-2026, R net > 0 et portefeuille positif sur chacun. Note : 2026 a déjà servi à juger des règles voisines (retest après épuisement, première cassure) ; les n° 31-100 sont plus propres.
- Une règle qui passe devient un onglet expérimental du bot (risque 0,25 %).

Rapport : `REFUSEES.md` ; script : `study/refusees.js`.
