# Deux Bollinger : celles de Binance (20 × 2) et les nôtres

Protocole écrit le 15/12/2026, **avant** le lancement de `study/deux_bollinger.js`.

## Idée (de l'utilisateur)

Utiliser ensemble les bandes de Binance (20 × 2, le réglage par défaut des graphiques) et les nôtres (65 × 2,9 en 4h et en 1h expérimentale, 260 × 2,9 en 1h). Par exemple : quand la bande Binance est cassée, le prix va-t-il jusqu'à la nôtre ? Ou s'en servir pour améliorer l'entrée et la sortie de notre stratégie.

Ce que le bot fait déjà avec la 20 × 2 : la « cassure franche » exige que la clôture de cassure soit au moins 0,3 ATR au-delà de la bande 20 × 2.

## Tests fixés d'avance

Stratégies du bot : 4h, 1h, 1h expérimentale (sans la règle BTC, pour comparer avec les études précédentes). Frais OKX compris. Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3. Périodes : 2020-2023, 2024-2025, 2026 (top 30), n° 31-100 de 2024 à 2026.

- **N. Nouvelle stratégie « de la bande Binance à la nôtre »** : entrée à la 1re clôture au-delà de la bande 20 × 2, dans le sens de l'EMA 200, alors que le prix est encore à au moins 0,5 ATR de notre bande. Objectif : toucher notre bande (ordre limite au niveau de notre bande à la clôture précédente). 20 bougies au plus. Une position à la fois par crypto.
  - N1 : stop à la moyenne 20 au moment de l'entrée ;
  - N2 : stop à 1,5 ATR.
  On mesure aussi la part des trades qui atteignent notre bande.
- **U. Notre cassure, filtrée selon la 20 × 2** :
  - U1 : départ net, aucune clôture au-delà de la 20 × 2 dans les 10 bougies avant ;
  - U2 : le prix « marchait » déjà le long de la 20 × 2, au moins 3 clôtures au-delà sur les 10 bougies avant ;
  - U3 : la bande 20 × 2 s'écarte, largeur en hausse sur 5 bougies.
- **S. Sorties sur la 20 × 2** :
  - S1 : sortie à la clôture de l'autre côté de la moyenne 20 au lieu de notre moyenne ;
  - S2 : moyenne 20 seulement une fois le trade à +1 R, sinon notre moyenne ;
  - S3 : sortie à la 1re clôture qui rentre dans la bande 20 × 2.
  Le stop et la durée maximale du bot restent.

## Critères, fixés d'avance

- **N (nouvelle stratégie)** : R moyen positif sur les 4 périodes, t hebdo d'au moins 2 sur 2020-2023, et portefeuille positif sur 2024-2025, 2026 et n° 31-100. Sinon, rejetée.
- **U et S (améliorations du bot)** : retenue pour une stratégie seulement si elle fait **mieux en R par trade sur 2024-2025, 2026 et n° 31-100**, sans perdre plus de 0,05 R sur 2020-2023, et si son portefeuille n'est pas moins bon sur 2026 ni sur les n° 31-100.
- Contrôle : les sorties recalculées doivent être identiques à celles du moteur pour la ligne « bot ».
- Environ 24 essais : un succès isolé et de justesse peut être dû au hasard.

## Résultats

(à remplir après le lancement)
