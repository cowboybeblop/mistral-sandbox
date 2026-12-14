# Purge éclair sur la bande basse en 15 min — protocole (figé avant le premier calcul)

Écrit le 14 décembre 2026, avant tout calcul. Hypothèse issue du test à l'aveugle (`TEST_AVEUGLE_15M.md`). Quand le prix tombe très vite sur la bande basse, sans que BTC chute en même temps, il repart à la hausse : 6 cas sur 9, et +0,70 R sur les 6 trades. Ces 9 cas ont été choisis à l'œil : rien n'est prouvé.

## Données

- Bougies 5 min Binance spot ; bougies 15 min fabriquées à partir des 5 min. Top 30 de chaque année (`study/univers_top100.json`) et BTC.
- **Sélection (première vérification) : 2020-2023.**
- **Validation : 2024-2025**, sans les 100 cas du test à l'aveugle (même crypto, à moins de 3 jours).
- **Test final (plus tard, une seule fois, seulement si les deux passent) : 2026.**

## L'événement (calculable sur le moment)

Une bougie 15 min i, crypto dans le top 30 de l'année :
1. **Première touche** : aucune des 10 bougies 15 min précédentes n'a touché sa bande basse 20 × 2 (bandes à la clôture).
2. **Prix de contact x\*** : la bande basse recalculée avec le prix du moment (19 clôtures précédentes et x\* lui-même), comme dans le test à l'aveugle.
3. **Purge éclair** : le contact se produit dans les **10 premières minutes** de la bougie (une des deux premières bougies 5 min a un plus bas ≤ x\*). La chute depuis l'ouverture de la bougie, ouverture − x\*, est **≥ 1,7 ATR** (ATR 14 de la dernière bougie 15 min close).
4. **BTC calme** : la dernière bougie 15 min close de BTC n'a pas touché sa bande basse. Ne s'applique pas à BTC lui-même.

## Le trade (fixé, sans réglage)

- Achat limite à x\* − 0,5 ATR, valable 2 h. Il est exécuté si un plus bas 5 min passe sous ce niveau ; un niveau atteint dans la bougie 5 min du contact compte (le prix doit traverser x\* avant).
- Stop à x\* − 2,5 ATR, objectif à x\* + 2,5 ATR, sortie au bout de 8 h après le contact. Suivi en 5 min ; si le stop et l'objectif tombent dans la même bougie 5 min, le stop est compté.
- Frais OKX : entrée et objectif en ordre limite 0,08 % ; stop et sortie à 8 h au marché, 0,10 % + glissement (0,01 % top 10, 0,03 % n° 11-30). R = gain net ÷ (entrée − stop).
- En plus, comme dans le test : le scénario sur 4 h (±2,5 ATR autour de x\*) et la part de « hausse ».

## Témoins

- **Mêmes trades sur toutes les autres premières touches** (contact à n'importe quel moment, sans purge éclair).
- **Purges éclair quand BTC chute aussi** (condition 4 non remplie).

## Critères de réussite (tous requis)

- Sélection 2020-2023 :
  - R moyen > 0 après frais, avec un **t ≥ 2 calculé sur les sommes par semaine** ;
  - au moins 0,1 R de mieux que le témoin « autres touches » ;
  - au moins 200 trades exécutés.
- Validation 2024-2025 : R moyen > 0 avec t hebdo ≥ 2.
- Aucune crypto ne fait plus de 30 % du gain ; au moins 9 semestres positifs sur 12 entre 2020 et 2025.
- Les variantes voisines vont dans le même sens. Elles sont données pour information et ne servent pas à choisir : seuil de chute 1,5 / 2,0 ATR, fenêtre 5 / 15 minutes.

Si un critère échoue, l'hypothèse est rejetée, sans retouche.
