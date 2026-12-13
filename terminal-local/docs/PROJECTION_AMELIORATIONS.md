# Améliorer la projection : mesures sur archives Binance (hors échantillon, après le 1er juillet 2024)

Prévision du mouvement à H bougies (en ATR). *Erreur* = erreur absolue moyenne / erreur de « prix inchangé » (100 % = aussi bien que ne rien prévoir). *Lien avec la bougie précédente* = corrélation entre la prévision et le corps de la dernière bougie. Généré par `study/projection_ameliorations.js`.

| Marché | H | Points | Lien réel ↔ dernière bougie | Méthode | Sens juste | Corrélation prévu ↔ réel | Lien prévision ↔ dernière bougie | Amplitude moyenne prévue (ATR) | Erreur vs « prix inchangé » |
|---|---|---|---|---|---|---|---|---|---|
| BTCUSDT-15m | 1 | 1199 | -0.03 | A. actuelle | 51.4 % | -0.032 | -0.08 | 0.07 | 101.0 % |
| BTCUSDT-15m | 1 | 1199 | -0.03 | B. actuelle + rétrécissement | NaN % | NaN | NaN | 0.00 | 100.0 % |
| BTCUSDT-15m | 1 | 1199 | -0.03 | C. multi-échelle, 200 voisins, 20 000 bougies | 49.7 % | 0.029 | 0.02 | 0.04 | 99.9 % |
| BTCUSDT-15m | 1 | 1199 | -0.03 | D. C + rétrécissement | 49.4 % | 0.000 | 0.03 | 0.01 | 100.0 % |
| BTCUSDT-15m | 5 | 1199 | -0.04 | A. actuelle | 49.6 % | -0.028 | -0.06 | 0.29 | 103.7 % |
| BTCUSDT-15m | 5 | 1199 | -0.04 | B. actuelle + rétrécissement | NaN % | NaN | NaN | 0.00 | 100.0 % |
| BTCUSDT-15m | 5 | 1199 | -0.04 | C. multi-échelle, 200 voisins, 20 000 bougies | 50.2 % | 0.001 | -0.03 | 0.14 | 100.6 % |
| BTCUSDT-15m | 5 | 1199 | -0.04 | D. C + rétrécissement | 49.8 % | -0.021 | 0.00 | 0.03 | 100.1 % |
| BTCUSDT-1h | 1 | 4199 | 0.04 | A. actuelle | 50.2 % | -0.017 | 0.06 | 0.07 | 101.7 % |
| BTCUSDT-1h | 1 | 4199 | 0.04 | B. actuelle + rétrécissement | 49.8 % | -0.017 | 0.04 | 0.00 | 100.0 % |
| BTCUSDT-1h | 1 | 4199 | 0.04 | C. multi-échelle, 200 voisins, 20 000 bougies | 49.0 % | -0.014 | 0.05 | 0.04 | 100.6 % |
| BTCUSDT-1h | 1 | 4199 | 0.04 | D. C + rétrécissement | 48.7 % | -0.041 | 0.04 | 0.00 | 100.0 % |
| BTCUSDT-1h | 5 | 4195 | 0.03 | A. actuelle | 50.7 % | -0.025 | -0.01 | 0.28 | 103.8 % |
| BTCUSDT-1h | 5 | 4195 | 0.03 | B. actuelle + rétrécissement | 48.8 % | -0.002 | -0.02 | 0.01 | 100.0 % |
| BTCUSDT-1h | 5 | 4195 | 0.03 | C. multi-échelle, 200 voisins, 20 000 bougies | 48.8 % | -0.032 | 0.04 | 0.12 | 100.9 % |
| BTCUSDT-1h | 5 | 4195 | 0.03 | D. C + rétrécissement | 47.0 % | -0.042 | 0.04 | 0.01 | 100.1 % |
| ETHUSDT-1h | 1 | 4199 | 0.06 | A. actuelle | 48.1 % | -0.031 | 0.09 | 0.07 | 101.9 % |
| ETHUSDT-1h | 1 | 4199 | 0.06 | B. actuelle + rétrécissement | 50.1 % | -0.014 | 0.09 | 0.00 | 100.0 % |
| ETHUSDT-1h | 1 | 4199 | 0.06 | C. multi-échelle, 200 voisins, 20 000 bougies | 48.7 % | 0.018 | 0.11 | 0.04 | 100.7 % |
| ETHUSDT-1h | 1 | 4199 | 0.06 | D. C + rétrécissement | 47.7 % | -0.008 | 0.08 | 0.01 | 100.1 % |
| ETHUSDT-1h | 5 | 4195 | 0.04 | A. actuelle | 49.9 % | 0.000 | 0.02 | 0.28 | 104.2 % |
| ETHUSDT-1h | 5 | 4195 | 0.04 | B. actuelle + rétrécissement | 51.0 % | 0.024 | 0.06 | 0.05 | 100.3 % |
| ETHUSDT-1h | 5 | 4195 | 0.04 | C. multi-échelle, 200 voisins, 20 000 bougies | 51.0 % | 0.038 | 0.12 | 0.14 | 100.8 % |
| ETHUSDT-1h | 5 | 4195 | 0.04 | D. C + rétrécissement | 51.3 % | 0.027 | 0.11 | 0.06 | 100.2 % |

## Le biais « bougie précédente » du calcul en direct (exports de l'onglet Prévisions, décembre 2026)

Dans les exports `previsions_BTCUSDT_15m/1h/4h.csv`, la clôture « moyenne » prévue valait à peu près **clôture précédente − 0,86 × corps de la bougie précédente** (15m ; −0,67 à −0,89 en 1h). Corrélation entre le mouvement prévu et la dernière bougie : −0,57 à −0,70. Le sens n'était juste que 44-45 % du temps, et l'erreur était deux fois celle de « prix inchangé » (15m : 138 $ contre 73 $).

**Cause** : la ligne moyenne d'une bougie était la moyenne de milliers de recalculs, chacun exprimé en prix à partir du prix du moment où il a été fait. Comme ces prix sont pris pendant toute la bougie précédente (et avant), la moyenne revient vers le milieu de cette bougie : c'est une moyenne mobile des prix passés, qui traîne derrière le marché. Le modèle d'analogues lui-même n'a pas ce biais : sur l'historique, sa prévision n'est presque pas liée à la dernière bougie (−0,08, tableau ci-dessus).

**Correctif (V9.2)** : option « Prévision à 1 bougie réancrée sur la dernière clôture » (Mode projection, cochée par défaut). Chaque bougie prévue = clôture réelle de la bougie précédente + mouvement moyen prévu pendant cette bougie. Test navigateur sur la même session : pente face à la dernière bougie −0,77 → +0,13 ; erreur / « prix inchangé » 2,57 → 1,28.

**Ce que le correctif ne fait pas** : il supprime une illusion, il ne crée pas de pouvoir prédictif. Le tableau ci-dessus montre que, sur l'historique, la prévision des analogues ne bat pas « prix inchangé » (erreur 101-104 %), et que le rétrécissement appris (B, D) ramène la prévision presque à zéro, ce qui donne exactement « prix inchangé ». Pistes : voir `SYNTHESE_RECHERCHE.md` (données de carnet et de flux enregistrées, frais réduits, multi-actifs).

Note sur la **prévision figée** : elle est calculée pendant les 30 dernières secondes de la bougie elle-même. Son erreur très faible (13 $ en 15m) vient de ce que la bougie est déjà presque terminée : c'est une estimation de fin de bougie, pas une prévision.
