# 1h « hybride » : entrées rapides, sorties sur l'enveloppe lente 260 × 2 — protocole (figé avant le premier lancement)

Écrit le 14 décembre 2026, avant tout calcul. Même idée que `M15_HYBRIDE_PROTOCOLE.md`, transposée en 1h : entrer sur des cassures 1h rapides et nombreuses, puis laisser courir le trade dans l'enveloppe lente **260 × 2** (environ 11 jours, l'équivalent exact de 1040 × 2 en 15 min et de 65 en 4h). Même script (`study/m15_hybride.js`, réglé par `HYB_TF=1h`), mêmes règles.

## Entrées (moteur du bot, mêmes filtres)

- **a** : 65 × 2,9, volume ≥ 2×, première cassure 25, 40 bougies, stop 2 ATR. C'est le réglage 4h appliqué à la 1h, qui fait environ 0 R tout seul (`TEST_1H.md`).
- **b** : 20 × 2,5, volume libre, première cassure 8, 12 bougies, stop 0,5 ATR (le plus actif).

## Variantes (comme en 15 min)

V1 = entrée a, stop et sortie sur la bande lente opposée · V2 = entrée a, stop 2 ATR, sortie à la bande du milieu lente · V3 = V1 seulement dans le sens de la bande du milieu lente · V4 = entrée b, stop et sortie sur la bande lente opposée. Au plus 325 bougies (13,5 jours). Frais OKX, portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3.

## Critères et décision

- **Sélection 2020-2023 (top 30)** : ≥ 300 trades, R net > 0 avec t hebdo ≥ 2, portefeuille positif avec pire baisse ≤ 30 % ; meilleure MAR parmi les admissibles.
- **Vérification, une fois** : top 30 2024-2025, top 30 2026, n° 31-100 2024-2026. Il faut un R net > 0 et un portefeuille positif sur chacun. On publie aussi la comparaison avec la stratégie 1h actuelle du bot (260 × 2,9) sur les mêmes ensembles.
- **Décision** : la stratégie 1h du bot est validée, elle n'est **pas** remplacée. Une variante qui passe devient un **onglet expérimental « 1h hybride »** à côté d'elle (risque 0,25 %). Sinon, rien ne change.

Rapport : `H1_HYBRIDE.md`.
