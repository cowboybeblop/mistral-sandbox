# Passage complet sur tous les indicateurs du terminal — protocole (figé avant le premier lancement)

Écrit le 13 décembre 2026, avant tout calcul. Demande : vérifier si les indicateurs du terminal qui n'avaient pas servi dans les études des mouvements (4h : `MOUVEMENTS_1000.md` ; 15 min : `M15_OBSERVATION.md`) apportent quelque chose. On les prend **tous**, déjà testés compris, avec les réglages par défaut du terminal (`app/app_core.js`), sauf les dérivés (basis, positions ouvertes, ratio long/short), faute d'historique.

## Données

Bougies 15 min et 4h, top 30 de chaque année, **2020-2023 seulement** (2024-2026 et les n° 31-100 restent cachés).

## Ce qu'on mesure pour chaque indicateur

Chaque indicateur donne une ou plusieurs mesures, **orientées dans le sens s du trade envisagé** (achat s = +1, vente s = −1 : pour une vente, on prend le miroir), toutes calculées à la clôture de la bougie i, sans information future.

Deux contextes :

1. **Retournement** : bougies qui font un nouveau plus bas (s = +1) ou plus haut (s = −1) de 20 bougies, comme dans les études des mouvements.
2. **N'importe quand** : bougies tirées au hasard, dans les deux sens.

Pour chaque mesure et chaque contexte, on coupe en trois tiers et on compare le tiers haut au tiers bas. **Écart** = rendement moyen dans le sens s, de la clôture de i à la clôture de i + 64, en ATR de la bougie i − 1. **t hebdo** = t de la moyenne des écarts de chaque semaine (les cryptos bougent ensemble). Sont aussi publiées, à titre descriptif seulement, l'AUC « vrais départs contre faux départs » (mouvements ≥ 8 ATR, comme avant) et l'écart par année et par sens.

## Critère « l'indicateur ressort » (fixé d'avance)

Une mesure ressort, dans une unité de temps et un contexte, si **toutes** ces conditions tiennent :

- |t hebdo| ≥ 3. Il y aura environ 220 essais : à ce seuil, on attend environ 0,6 faux positif ;
- même signe de l'écart pour chacune des 4 années, et pour les achats comme pour les ventes ;
- |écart| ≥ coût médian d'un aller-retour au marché dans cette unité + 0,1 ATR.

Une mesure qui ressort ne devient pas pour autant une stratégie : elle fera l'objet d'une étude à part, avec son propre protocole (au plus 5 mesures), une sélection et une validation 2024-2025. Si rien ne ressort, l'étude s'arrête là.

Rapport : `SCAN_INDICATEURS.md` ; script : `study/scan_indicateurs.js`.
