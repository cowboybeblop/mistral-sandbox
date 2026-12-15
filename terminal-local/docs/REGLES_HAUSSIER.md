# Gagner plus quand BTC est en tendance haussière

Protocole écrit le 15/12/2026, **avant** le lancement de `study/regles_haussier.js`.

## Question

Peut-on augmenter les gains pendant le cycle haussier de BTC (2023 → 2025) ?

Piège : en réglant des règles sur une période qu'on sait haussière, on trouve forcément quelque chose, qui ne servira pas ailleurs. Garde-fous :
- les règles ne s'activent que si BTC est en tendance haussière **détectée en direct**, jamais par une date. Définition, la même que dans docs/CORRELATION_REGIMES.md : BTC au-dessus de son EMA 200 en 4h, et plus de +5 % sur 30 jours ;
- les règles sont choisies sur le cycle 2023-2025, puis vérifiées sur l'autre cycle haussier (octobre 2020 → mi-novembre 2021), sur les marchés baissiers (2022 et 2026) et sur les cryptos n° 31-100 (2024 → septembre 2025).

## Règles testées (stratégies 4h et 1h du bot)

- H1 : pas de vente quand BTC est haussier.
- H2 : achats en haussier, risque × 1,5 (1,125 % au lieu de 0,75 %).
- H3 : achats en haussier, durée maximale × 2.
- H4 : achats en haussier, sans la règle de première cassure.
- H5 : achats en haussier, sans l'anti-épuisement.
- H6 : H1 + H2.

Frais OKX compris. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3.

## Critère, fixé d'avance

Une règle est retenue pour une stratégie seulement si :
1. son portefeuille est **meilleur** que le bot sur le cycle 2023-2025 (sélection) **et** sur le cycle 2020-2021 ;
2. il n'est pas moins bon de plus de 5 points sur 2022, sur 2026 et sur les n° 31-100 ;
3. sa pire baisse ne dépasse celle du bot de plus de 5 points sur aucune période.

S'il y en a plusieurs, on prend la meilleure sur la sélection. Les règles H2 et H6 augmentent le risque : un meilleur résultat avec une baisse plus forte s'explique en partie par cela, et on le dira.

## Résultats

(à remplir après le lancement)
