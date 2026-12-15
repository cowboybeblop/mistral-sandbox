# Sans garde-fou quand BTC casse sa bande, positions illimitées

Protocole écrit le 15/12/2026, **avant** le lancement de `study/sans_garde_fou.js`.

## Question

docs/CORRELATION_REGIMES.md (tests D1, D2) : quand BTC a cassé sa bande (D1) ou s'en approche à moins de 1 ATR (D2) dans le même sens, les cassures des autres cryptos prises **sans aucun filtre** gagnent en 4h et en 1h. Mais ajoutées au bot, elles prennent les 5 places de trades meilleurs, et le portefeuille baisse sur une période. L'utilisateur demande d'enlever aussi ce garde-fou : **positions illimitées**.

## Règles

- Mêmes définitions et mêmes trades que docs/CORRELATION_REGIMES.md (D1 : BTC a clôturé au-delà de sa bande, mêmes réglages que la stratégie, dans les 24 dernières heures ; D2 : BTC à moins de 1 ATR de sa bande). Stratégies 4h, 1h et 1h expérimentale (sans la règle BTC). Frais OKX compris. Risque 0,75 % par trade, wallet saver 10 %.
- Trois portefeuilles pour chaque ensemble de trades : 5 positions et levier ×3 (le bot) ; positions illimitées et levier ×3 ; positions et levier illimités (pour information).
- On mesure aussi : le nombre de positions ouvertes en même temps au maximum, et l'exposition maximale (somme des positions en fois le capital).
- Et D1, D2 seuls, dans un portefeuille à part (positions illimitées, levier ×3), avec le t hebdomadaire des trades ajoutés.

## Critère, fixé d'avance

« Bot + D1 » (ou D2) avec positions illimitées et levier ×3 est retenu pour une stratégie seulement si :

1. son portefeuille est **meilleur que le bot actuel** (5 positions) sur 2024-2025, 2026 et n° 31-100 ;
2. sa pire baisse ne dépasse **30 %** sur aucune des quatre périodes ;
3. les trades ajoutés ont un R moyen positif sur ces trois périodes.

Même critère pour « D1 seul » (ou D2) comme stratégie à part, avec en plus un portefeuille positif sur les quatre périodes. Avec beaucoup d'essais déjà faits ce jour, une réussite de justesse sera signalée comme telle.

## Résultats

(à remplir après le lancement)
