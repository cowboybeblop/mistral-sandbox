# Repli sur la moyenne après un rejet de la bande haute, version « tout en Bollinger » (15 min) — protocole (figé avant le premier calcul)

Écrit le 14 décembre 2026, avant tout calcul, à la demande de l'utilisateur : refaire `REPLI_MOYENNE_15M.md` sans EMA, avec une tendance lue elle aussi sur Bollinger. Données, périodes, entrée, sorties, frais et critères : **identiques** à `REPLI_MOYENNE_15M_PROTOCOLE.md`. Seule la définition du « mouvement ascendant » change.

## Bandes utilisées

- **Bollinger courte 20 × 2** (15 min) : sert à la touche de la bande haute, au rejet et à l'entrée sur la moyenne (SMA 20), comme avant.
- **Bollinger longue 1040 × 2,9** (15 min) : même fenêtre d'environ 11 jours que le bot (65 bougies 4h = 1040 bougies 15 min).

## Mouvement ascendant (lu à la clôture de la bougie précédente)

- **Règle principale** : la clôture est au-dessus de la moyenne de la Bollinger longue, **et** cette moyenne monte (plus haute qu'il y a 24 h, soit 96 bougies).
- **Variante « moyenne courte qui monte »** : la moyenne 20 est plus haute qu'il y a 10 bougies (sans la Bollinger longue).
- **Variante « après une cassure du bot »** : une clôture au-dessus de la bande haute de la Bollinger longue a eu lieu dans les 24 dernières heures. C'est le signal d'achat du bot transposé en 15 min : on achète ensuite les replis.

## Rejet, entrée, sortie (inchangés)

- **Rejet** : le prix a touché la bande haute 20 × 2 dans les 20 dernières bougies, la clôture est revenue entre la moyenne et la bande haute, et la bande basse n'a pas été touchée depuis. Un seul trade par épisode.
- **Entrée** : ordre d'achat limite à la moyenne 20, exécution vérifiée en 5 min.
- **Sortie** : stop 1,5 ATR, objectif au plus haut du rejet, 8 h maximum. Pour information, une variante avec stop 2 ATR.
- **Frais OKX** : entrée et objectif 0,08 % (ordre limite), stop et sortie au bout de 8 h au marché (0,10 % + glissement).

## Témoins

- Repli à la moyenne avec la même tendance Bollinger, **sans rejet**.
- La règle **sans tendance**.
- Le résultat avant frais est donné pour chaque groupe.

## Critères (tous requis, appliqués à la règle principale)

- Sélection 2020-2023 :
  - R > 0 après frais, avec t ≥ 2 calculé sur les sommes par semaine ;
  - au moins 0,1 R de mieux que le témoin sans rejet ;
  - au moins 300 trades.
- Validation 2024-2025 : R > 0 avec t hebdo ≥ 2.
- Au moins 9 semestres positifs sur 12, et aucune crypto ne fait plus de 30 % du gain.

Une variante ne peut pas remplacer la règle principale après coup. Si l'une d'elles passe tous les critères alors que la règle principale échoue, ce sera signalé comme une piste. Elle devra alors être testée à part sur 2026, avec un nouveau protocole.
