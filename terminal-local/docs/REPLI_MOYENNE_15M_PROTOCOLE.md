# Repli sur la moyenne de Bollinger après un rejet de la bande haute, en tendance haussière (15 min) — protocole (figé avant le premier calcul)

Écrit le 14 décembre 2026, avant tout calcul. L'idée vient de l'utilisateur : « si on est en mouvement ascendant et que l'on détecte un rejet de la bande du haut, on long quand le prix revient proche de la bande du milieu ».

## Données et périodes

- Bougies 5 min Binance spot, avec des bougies 15 min et 4h fabriquées à partir d'elles. Top 30 de chaque année et BTC.
- **Sélection : 2020-2023.** **Validation : 2024-2025.** **Test final : 2026**, une seule fois, avec des données à télécharger seulement si les deux premières étapes passent.

## La règle (calculable sur le moment)

Bollinger 20 × 2 sur la clôture 15 min. Toutes les conditions sont lues à la **clôture de la bougie 15 min précédente** (k − 1) :

1. **Mouvement ascendant** : clôture au-dessus de l'EMA 200 (15 min), et EMA 50 au-dessus de l'EMA 200.
2. **Rejet de la bande haute** : le plus haut d'une des 20 dernières bougies (5 h) a touché la bande haute, et le prix est redescendu depuis. Concrètement, la dernière clôture est sous la bande haute et au-dessus de la moyenne. Le plus haut atteint depuis cette touche est noté **H**.
3. Pas de touche de la bande basse depuis la touche de la bande haute.
4. **Un seul trade par épisode** : une fois l'achat exécuté, il faut une nouvelle touche de la bande haute pour en faire un autre.

**Entrée** : ordre d'achat limite placé à la moyenne (SMA 20) de la bougie k − 1, valable pendant la bougie k.
- On vérifie l'exécution sur les 3 bougies 5 min de la bougie k : l'ordre est exécuté si un plus bas passe **sous** ce niveau.
- Prix d'exécution : le niveau de l'ordre, ou l'ouverture de la bougie 5 min si elle est déjà plus basse.
- Si l'ordre n'est pas exécuté, on recommence à la bougie suivante avec la nouvelle moyenne, tant que les conditions tiennent.

**Sortie (règle principale)** :
- stop 1,5 ATR sous le prix d'entrée (ATR 14 de la bougie k − 1) ;
- objectif au plus haut **H** du rejet, c'est-à-dire un retour au sommet ;
- sortie au marché au bout de 8 h (32 bougies 15 min).

Le suivi se fait en 5 min : la bougie 5 min de l'exécution compte pour le stop seulement (hypothèse prudente), puis les suivantes pour le stop et l'objectif. Si le stop et l'objectif tombent dans la même bougie, on compte le stop.

**Frais OKX** : entrée et objectif en ordre limite, 0,08 % ; stop et sortie au bout de 8 h au marché, 0,10 % + glissement (0,01 % pour le top 10, 0,03 % pour les n° 11-30). R = gain net ÷ (entrée − stop).

## Témoins

- **Repli sur la moyenne en tendance sans rejet préalable** : mêmes conditions 1, 3 et 4, sans exiger de touche de la bande haute. Ce témoin mesure ce que le « rejet » apporte.
- **Même règle sans le filtre de tendance** : il mesure ce que la tendance apporte.
- Le résultat **avant frais** est donné pour chaque groupe.

## Variantes (pour information, elles ne servent pas à choisir)

- Rejet visible : la bougie de touche ferme à l'intérieur de la bande avec une mèche haute ≥ 40 %.
- Tendance 4h en plus : la 4h est au-dessus de son EMA 200.
- Autres sorties : stop 1 ATR ou 2 ATR ; objectif fixe à 1 R ou 2 R ; objectif à la bande haute du moment de l'entrée.

## Critères de réussite (tous requis)

- Sélection 2020-2023 :
  - R moyen > 0 après frais, avec t ≥ 2 calculé sur les sommes par semaine ;
  - au moins 0,1 R de mieux que le témoin « repli sans rejet » ;
  - au moins 300 trades.
- Validation 2024-2025 : R moyen > 0 avec t hebdo ≥ 2.
- Sur 2020-2025 : au moins 9 semestres positifs sur 12, et aucune crypto ne fait plus de 30 % du gain.

Si un critère échoue, la règle est rejetée, sans retouche.
