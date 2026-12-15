# Corrélation avec BTC et régimes de marché

Protocole écrit le 15/12/2026, **avant** le lancement de `study/correlation_regimes.js`.

## Questions (demandées le 15/12/2026)

1. **Limiter les positions dans le même sens.** Le 15/12, la 1h d'origine avait 5 ventes ouvertes, toutes liées à BTC : en réalité un seul gros pari.
2. **Stop de la 1h à 1 ATR au lieu de 2** (piste de docs/LEVIER_TPSL.md).
3. **Changer les règles selon le régime du marché** (haussier, baissier, range) : entrée, objectif, durée.
4. **Quand BTC s'approche ou casse sa bande, trader partout sans garde-fou** dans le même sens (vers le bas comme vers le haut).
5. **Autres tests sur la corrélation.**

Déjà connu (docs/CORRELATION_BTC.md, ancien système 4h) : filtrer l'entrée selon BTC ou la corrélation donnait des résultats incohérents d'une période à l'autre ; anticiper un alt qui n'a pas encore suivi BTC ne marche pas.

## Définitions (connues à la clôture de la bougie d'entrée)

- **Régime de BTC**, bougies 4h : **haussier** si BTC est au-dessus de son EMA 200 et a pris plus de 5 % en 30 jours ; **baissier** si en dessous et a perdu plus de 5 % ; sinon **range**.
- **Bande de BTC** : bandes de Bollinger de BTC avec les mêmes réglages que la stratégie, dans la même unité de temps. « BTC a cassé sa bande » = au moins une clôture de BTC au-delà de la bande, dans le sens du trade, dans les 24 dernières heures. « BTC approche » = BTC à moins de 1 ATR de sa bande (ou au-delà), dans le sens du trade.
- **Corrélation** : corrélation des rendements de la crypto avec ceux de BTC sur 30 jours, même unité de temps.

## Tests fixés d'avance

Stratégies du bot : 4h (65 × 2,9), 1h (260 × 2,9), 1h d'origine (65 × 2,9, sans limite de volume). Le 15 min, perdant partout, n'est pas testé. Frais OKX compris. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %. Périodes : 2020-2023, 2024-2025, 2026 (top 30), n° 31-100 de 2024 à 2026.

- **A. Positions dans le même sens** : au plus 2, 3 ou 4 positions ouvertes dans le même sens (sur 5 au total).
- **B. Stop de la 1h** : 1 ATR et 1,5 ATR au lieu de 2 ATR.
- **C. Régimes** : d'abord le R moyen par régime et par sens (information). Puis quatre règles :
  - C1 : ne trader que dans le sens du régime (achats en haussier, ventes en baissier, les deux en range) ;
  - C2 : ne pas trader en range ;
  - C3 : en range, ajouter un objectif fixe à +2 R ;
  - C4 : dans le sens du régime, doubler la durée maximale.
- **D. BTC casse ou approche sa bande** :
  - D1 : ajouter aux trades du bot les cassures **sans aucun filtre** (ni cassure franche, ni tendance, ni anti-épuisement, ni vraie cassure, ni première cassure, ni volume) quand BTC a cassé sa bande dans le même sens dans les 24 h ;
  - D2 : idem quand BTC approche sa bande ;
  - D3 : « panier » : quand BTC clôture hors de sa bande pour la 1re fois, vendre (ou acheter) toutes les cryptos du top corrélées à plus de 0,6. Stop à 2 ATR, sortie du bot (retour à la moyenne, même durée maximale). Mesuré seul, puis ajouté au bot.
- **E. Corrélation** : R moyen par niveau de corrélation, selon que BTC est du même côté de sa moyenne ou non, et selon que BTC a cassé sa bande ou non (information). Puis trois filtres :
  - E1 : seulement les cryptos corrélées à moins de 0,75 ;
  - E2 : seulement si BTC est du même côté de sa moyenne ;
  - E3 : seulement si BTC a cassé sa bande dans le même sens.

## Critères, fixés d'avance

- **Règles qui changent les trades** (B, C1-C4, E1-E3) : retenue pour une stratégie seulement si elle fait **mieux en R par trade sur 2024-2025, 2026 et n° 31-100**, sans perdre plus de 0,05 R sur 2020-2023, et si son portefeuille n'est pas moins bon sur 2026 ni sur les n° 31-100.
- **Ajouts de trades** (D1, D2, D3 ajouté au bot) : les trades ajoutés doivent avoir un R moyen **positif** sur 2024-2025, 2026 et n° 31-100, et le portefeuille avec eux doit être **meilleur** sur ces trois périodes.
- **Limite de sens** (A) : la pire baisse doit être **plus faible** sur 2024-2025, 2026 et n° 31-100, et le rapport résultat / pire baisse meilleur sur au moins 2 de ces 3 périodes.
- Contrôle : les sorties recalculées doivent être identiques à celles du moteur pour la ligne « bot ».
- Environ 50 essais au total : un succès isolé et de justesse peut être dû au hasard, il faudra le dire.

## Résultats

(à remplir après le lancement)
