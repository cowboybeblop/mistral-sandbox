# Suite du passage complet sur les indicateurs : backtest des 2 mesures qui ressortent — protocole (figé avant le premier lancement)

Écrit le 13 décembre 2026, après `SCAN_INDICATEURS.md` et avant tout backtest. Méthode : skill `createur-strategie-crypto`.

## Les deux règles

Notation : s = +1 achat, −1 vente ; ATR(14) de l'unité de temps ; entrée à la clôture de la bougie signal ; frais OKX taker 0,1 % + glissement par côté ; une seule position par crypto et par règle. **Sortie commune** : stop suiveur sur le plus bas (plus haut) des 20 dernières bougies, qui ne fait que se resserrer et est touché en cours de bougie ; sortie forcée après 64 bougies (horizon de la mesure).

| Règle | Unité | Signal à la clôture de i | Stop initial |
|---|---|---|---|
| **H1 — Retournement avec Hull MA qui tourne** | 15 min | nouveau plus bas (plus haut) de 20 bougies contre s, et pente de la HMA 21 sur 3 bougies, orientée, s × (HMA[i] − HMA[i−3]) / ATR[i] ≥ **seuil S15** | extrême de la bougie ∓ 0,5 ATR |
| **H2 — Continuation près de l'extrémité de la jambe** | 4h | le retracement de la dernière jambe ZigZag (4 ATR) confirmée dans le sens s, (B − plus bas de i) / (B − A), passe **sous le seuil S4** à la bougie i alors qu'il était au-dessus à i − 1 (le prix revient près de B ou le dépasse) | clôture ∓ 2 ATR |

**Seuils** : S15 = limite du tiers haut de la mesure parmi les nouveaux extrêmes de 20 bougies 2020-2023 ; S4 = limite du tiers bas de la mesure parmi toutes les bougies 2020-2023 (comme dans le passage complet). Ils sont calculés par le script de sélection sur 2020-2023, publiés, puis **figés** pour la validation et le test final.

**Réglages voisins** (plateau seulement) : H1 : stop suiveur 10 bougies ; stop 1 ATR ; seuil = médiane. H2 : stop 3 ATR ; stop suiveur 10 bougies ; seuil = médiane.

## Témoin au hasard

H1 : un nouvel extrême de 20 bougies tiré au hasard dans la même crypto, la même année et le même sens, sans condition sur la HMA (mesure l'apport du filtre). H2 : une bougie tirée au hasard dans la même crypto, la même année et le même sens. Même stop en ATR et même sortie.

## Critères

- **Sélection (2020-2023, top 30)** : ≥ 300 trades ; R moyen > 0 avec **t ≥ 2 calculé sur les sommes de R par semaine** ; ≥ 0,1 R au-dessus du témoin ; portefeuille (10 000 $, risque 0,75 %, 5 positions, levier 3) positif avec pire baisse ≤ 30 % ; ≥ 6 semestres positifs sur 8 ; aucune crypto > 30 % du gain ; sans les 5 % meilleurs trades, pas plus fragile que la cassure de Bollinger 4h du bot ; achats et ventes positifs séparément ; réglages voisins positifs.
- **Validation (2024-2025, top 30, une fois)** : R moyen > 0, chaque année ≥ 0, portefeuille positif avec pire baisse ≤ 30 %. Pour H1 (15 min), le résultat **sans BTC, ETH, BNB, DOGE, SOL et XRP** (déjà vus en 15 min sur 2023-2026 par `STRATEGIE_15M.md`) doit aussi être > 0.
- **Test final (une fois)** : R moyen > 0 sur le top 30 2026 et sur les cryptos n° 31-100 2024-2026.

Information seulement : part des trades en commun avec la cassure de Bollinger 4h du bot, et portefeuille commun (8 places).

Rapports : `SCAN_SUITE_SELECTION.md`, puis `SCAN_SUITE_VALIDATION.md` et `SCAN_SUITE_FINAL.md` si une règle passe.

## Ajout du 13 décembre 2026 — après la sélection, avant toute validation (repêchage annoncé)

Sélection 2020-2023 (`SCAN_SUITE_SELECTION.md`) : H1 perd nettement (−0,44 R) et est abandonnée. **H2, réglage par défaut, échoue à un seul critère** : sans ses 5 % meilleurs trades, elle fait −0,20 R contre −0,14 R pour la cassure de Bollinger. Tous les autres critères tiennent (+0,20 R, t hebdo 3,1, témoin +0,06, 8 semestres positifs sur 8, achats et ventes positifs), et ses 3 voisins sont positifs. Le voisin **« H2 · stop 3 ATR » remplit tous les critères** (+0,16 R, t hebdo 3,4, pire baisse 15 %, MAR 2,19).

Ce protocole réservait les voisins à la vérification du plateau : selon la lettre, **aucune règle n'est retenue**, et ce verdict reste publié. Comme pour l'étude des mouvements, on lance quand même **une seule** validation, sur « H2 · stop 3 ATR », annoncée comme **repêchage** : c'est un choix fait après avoir vu la sélection (1 réglage parmi 4). La validation 2024-2025 et le test final, jamais regardés, restent les seuls juges, avec les critères écrits plus haut et sans aucune retouche. Seuils figés : `SCAN_SUITE_SEUILS.json` (S4 = 0,367).

Point à surveiller, noté avant la validation : une partie des signaux de H2 naît au changement de jambe (quand le ZigZag confirme un nouveau sommet, le retracement est recalculé sur une jambe plus grande et peut passer sous le seuil d'un coup). C'est causal (aucune information future), mais cela fait de H2 en partie une entrée « au début d'un repli » plutôt qu'« au retour près du sommet ».
