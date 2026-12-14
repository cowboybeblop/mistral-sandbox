# Test à l'aveugle n° 2 : hausse ou baisse, sans « médian » — protocole (figé avant de voir la moindre image)

Écrit le 14 décembre 2026. Suite de `TEST_AVEUGLE_15M.md`, à la demande : refaire la prédiction sans l'option « médian ». **Le hasard vaut donc 50 %.**

## Les images

- **100 nouvelles touches**, 2024-2025, top 30 de chaque année, premières touches. Même fabrication que le test n° 1 : image coupée à la minute du contact, bougie en cours provisoire, tous les indicateurs à cet instant.
- Tirage au hasard (graine 20261216) : 50 par année, au plus 3 par crypto. **Sont exclus** les cas à moins de 3 jours d'un des 100 cas du test n° 1 sur la même crypto, pour ne pas revoir une scène dont je connais la suite. Traitement dans l'ordre chronologique, par lots de 5.

## Le score

- Référence : le prix de contact P0. Unité : l'ATR 14 de la dernière bougie 15 min close. Suivi en 1 minute sur **24 h**.
- **Hausse** : P0 + 2,5 ATR est atteint avant P0 − 2,5 ATR. **Baisse** : l'inverse.
- Si aucun des deux n'est atteint en 24 h (cas rare), c'est le signe de la variation à 24 h qui tranche.
- Le hasard vaut 50 % ; avec 100 paris, il faut environ 60 % pour être au-dessus du hasard à 95 %. Le rapport donnera aussi la fréquence réelle de la baisse, et le score de « toujours annoncer l'issue la plus fréquente ».

## Le trade

- Obligatoire, **dans le sens du scénario annoncé**.
- Entrée au marché au contact, ou ordre limite valable 2 h. Stop et objectif libres, en ATR depuis P0.
- Sortie au marché au bout de **24 h** au plus, pour que le trade ait le même horizon que le scénario (leçon du test n° 1).
- Frais OKX identiques au test n° 1. Résultat en R.
- Témoins : le même trade à l'envers, et un achat au contact avec stop et objectif à 2,5 ATR.

## Ce qui est permis

- Réutiliser toutes les images déjà révélées (séries 1 et 2, et les lots précédents de ce test).
- Utiliser les résultats des études déjà faites, dont le test de l'hypothèse « purge éclair », mené avant ce test (`PURGE_ECLAIR_15M_PROTOCOLE.md`).
- Aucun script ne propose de pari. Les paris sont écrits avec leurs hypothèses avant chaque révélation, et ne sont jamais modifiés.
- Une date reconnue est signalée dans les hypothèses.
