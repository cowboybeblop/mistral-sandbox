# Pourquoi le « retest après épuisement » (1h) s’effondre en 2026

Règle : `INVERSES_2_3.md`, A2. Sur 2020-2025 : +0,55 R par trade, positive 6 années sur 6. Test 2026 : −0,26 R par trade (108 trades). Scripts : `study/diagnostic_retest_2026.js` et `study/robustesse_pistes.js`.

## Ce n’est pas le garde-fou

Le garde-fou ne change pas le résultat : il **montre** l’échec. Si on avait mis le bot en direct avec cette règle, il aurait vécu 2026 tel quel.

## Ce n’est pas un bug

Le même code, sur les mêmes données 2026, donne +0,73 R par trade au bot 1h actuel. Les données 5 min de 2025-2026, dont les dates sont stockées en microsecondes, sont bien converties.

## Ce n’est pas le hasard seul

Si la règle valait vraiment +0,55 R, tirer 108 trades à −0,26 R en moyenne n’arriverait que **0,7 % du temps**. Avant 2026, aucun bloc de 108 trades consécutifs n’a été négatif : le pire était +0,03 R.

## Les vraies causes

1. **Le gain reposait sur de rares très gros trades.**
   - L’écart-type est de 4,5 R par trade, contre 3,4 pour le bot.
   - 72 % des trades finissent au stop (−1,08 R).
   - Les trades sortis à la durée maximale font +5,2 R en moyenne.
   - En 2026, ces gros trades sont plus rares (19 % des trades au lieu de 26 %) et plus petits (+3,2 R au lieu de +5,2 R).
2. **La règle était déjà instable par semestre.** 4 semestres sur 12 étaient négatifs avant 2026. Le critère « années » cachait cette instabilité. 2026 : 1er semestre −0,62 R, 2e semestre +0,10 R.
3. **BTC et ETH se sont retournés.** Avant 2026 : +2,00 R par trade, et BTC à lui seul rapportait 72 R sur 414 R. En 2026 : −1,15 R.
4. **Les nouvelles cryptos du top 30 de 2026** (AT, XPL, ASTER, GIGGLE, LUNA, etc.) jamais vues avant : 23 trades, −0,85 R par trade. Sur les cryptos déjà connues, 2026 fait −0,10 R.

## Ce qu’on en apprend sur nos garde-fous

« Positive 5 années sur 6 » était trop facile. Sur 2020-2025, trois mesures de solidité supplémentaires, comparées au bot actuel :

| 1h | Semestres > 0 | Moyenne sans les 5 % meilleurs trades | Part de la meilleure crypto dans le gain | 2026 |
|---|---|---|---|---|
| Bot actuel | **11/12** | −0,06 R | 23 % | +0,73 R |
| Retest A2 | 9/12 | −0,16 R | 17 % | −0,26 R |
| Re-cassure du piège (3 bougies) | 8/12 | −0,11 R | **41 %** | +0,08 R |

Pour toutes ces stratégies de cassure, le gain vient des 5 % meilleurs trades : sans eux, la moyenne est légèrement négative, y compris pour le bot. C’est normal pour une stratégie de tendance. Le bot reste cependant le plus régulier. **Nouveaux garde-fous proposés pour la suite :**
- au moins 9 semestres positifs sur 12 ;
- aucune crypto ne fait plus de 30 % du gain ;
- pas plus fragile que le bot quand on retire les 5 % meilleurs trades.

Avec ces règles, **la re-cassure du piège en 1h n’aurait pas été retenue** : seulement 8 semestres sur 12, et une crypto qui fait 41 % du gain.

**Erreur de méthode à signaler :** en mesurant cette solidité, le script a aussi affiché le résultat 2026 des règles 4h non retenues. Re-cassure du piège : +0,31 et +0,36 R. Retest : +0,22 R. Ces règles ne peuvent donc plus servir de test « propre » sur 2026. Il faudra les juger sur la suite, en direct.

## Mise à jour du 14/12/2026 : ce que la suite a confirmé

- **Les nouveaux garde-fous sont devenus la règle** dans toutes les études suivantes, et dans le skill `createur-strategie-crypto`. Une correction : « pas plus fragile que le bot sans les 5 % meilleurs trades » se mesure **par rapport au bot**, pas en absolu. Le bot lui-même fait −0,14 R sans ses 5 % meilleurs trades en 4h.
- **Le même scénario s'est répété plusieurs fois** : bon sur le passé, puis effondrement ou évaporation en 2024-2026.
  - momentum entre cryptos : +2 250 % en 2020-2023, −71 % en 2024-2025 ;
  - fraîcheur de la cassure : inversée en 2026 ;
  - bougie forte dans la tendance : ventes à −0,63 R en validation ;
  - « près du haut de la jambe » : +0,25 R en 2020, +0,06 R en 2026, autant que le hasard ;
  - hybrides 15 min et 1h : bons en sélection, faibles ensuite.
  Le diagnostic ci-dessus vaut donc au-delà du retest : **les gros trades rares qui portent une règle changent de régime**.
- **Deux causes techniques s'ajoutent à la liste des pièges** :
  - **le t gonflé** par les cryptos qui bougent ensemble : on le calcule désormais sur des sommes par semaine. Un « t 5 » est ainsi tombé à −0,7 ;
  - **le bug de frais du moteur**, corrigé : les frais étaient comptés deux fois.
- **Ce qui a tenu reste rare** : la cassure de Bollinger elle-même (4h +65 %, 1h +62 % en 2026) et, de justesse, la taille selon le financement des perpétuels (F3, 4h).
