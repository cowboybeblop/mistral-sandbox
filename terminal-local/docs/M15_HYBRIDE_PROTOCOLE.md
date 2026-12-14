# 15 minutes « hybride » : entrées rapides, sorties lentes — protocole (figé avant le premier lancement)

Écrit le 14 décembre 2026, avant tout calcul. Demande : garder l'esprit du 15 min, qui enchaîne les trades, en entrant sur les cassures rapides de l'ancien réglage, mais **laisser courir le trade tant que le prix reste dans l'enveloppe lente 1040 × 2**, le réglage sorti de la grille étendue (`M15_GRILLE.md`). Si aucune variante ne passe, le bot reprend l'ancien système 15 min.

## Entrées

Signaux de la cassure de Bollinger 15 min du bot (moteur `app/strat_engine.js`, mêmes filtres). Pendant qu'un trade est ouvert sur une crypto, les signaux de cette crypto sont ignorés (un trade à la fois).

## Variantes

| Variante | Entrée (bandes rapides) | Stop initial | Sortie |
|---|---|---|---|
| **V1** | 130 × 2,9, volume ≥ 2× (ancien réglage du bot) | bande lente opposée (1040 × 2) | clôture au-delà de la bande lente opposée |
| **V2** | 130 × 2,9, volume ≥ 2× | 2 ATR sous la bougie (comme avant) | clôture qui repasse la **bande du milieu lente** (1040) |
| **V3** | comme V1, mais seulement dans le sens de la bande du milieu lente (achat si la clôture est au-dessus) | bande lente opposée | clôture au-delà de la bande lente opposée |
| **V4** | 65 × 2,5, volume libre (le plus actif de la grille) | bande lente opposée | clôture au-delà de la bande lente opposée |

Toutes : 1300 bougies au plus (13,5 jours), stop touché en cours de bougie (au prix d'ouverture si elle s'ouvre déjà au-delà), frais OKX 0,1 % par côté + glissement. Portefeuille : 10 000 $, risque 0,75 %, 5 positions, levier 3. On publie aussi le nombre de trades par jour.

## Critères

- **Sélection 2020-2023 (top 30)** : ≥ 300 trades, R net > 0 avec t hebdo ≥ 2, portefeuille positif avec pire baisse ≤ 30 %. Parmi les variantes admissibles, on prend la meilleure MAR.
- **Vérification, une fois, de la variante choisie** sur le top 30 2024-2025, le top 30 2026 et les n° 31-100 2024-2026 : R net > 0 et portefeuille positif sur chacun. Note : ces données ont déjà servi pour deux réglages 15 min de la même famille.
- **Décision** : si la variante passe, elle remplace « 15m expérimental v2 » dans le bot (risque 0,25 %). Sinon, le bot reprend l'**ancien système** (130 × 2,9, sortie au milieu, stop 2 ATR, volume ≥ 2×, risque 0,25 %).

Rapport : `M15_HYBRIDE.md` ; script : `study/m15_hybride.js`.
