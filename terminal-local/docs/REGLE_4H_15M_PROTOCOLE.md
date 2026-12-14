# Règle « suivre la 4h » sur les touches de la bande basse en 15 min — protocole (figé avant le premier calcul)

Écrit le 14 décembre 2026, avant tout calcul. La règle vient du test à l'aveugle n° 2 (`TEST_AVEUGLE_15M_BINAIRE.md`). Appliquée aux cas 41 à 100, elle a donné le bon sens 33 fois sur 60 et −0,07 R par trade. Ces 60 cas ne prouvent rien : on teste la règle sur toutes les touches.

## Données et périodes

- Bougies 5 min Binance spot. Les bougies 15 min et 4h sont fabriquées à partir des 5 min. Top 30 de chaque année et BTC.
- **Sélection : 2020-2023.** **Validation : 2024-2025**, sans les 200 cas des deux tests à l'aveugle (même crypto, à moins de 3 jours). **Test final : 2026**, une seule fois, et seulement si les deux premières étapes passent.

## L'événement

- **Première touche** de la bande basse 20 × 2 en 15 min : aucune touche sur les 10 bougies d'avant. Même définition que dans les études précédentes.
- **Prix de contact x\*** : la bande basse recalculée avec le prix du moment. Le contact a lieu dans l'une des 3 bougies 5 min de la bougie 15 min.
- **Sens donné par la règle** : on regarde la dernière bougie 4h **close** au moment du contact. Si sa clôture est au-dessus de l'EMA 200 (sur la 4h), on achète ; sinon, on vend. Rien n'est lu dans la bougie 4h en cours.

## Le trade (fixé, sans réglage)

- Entrée au marché au prix x\*.
- Stop et objectif à ±2,5 ATR de x\*. L'ATR est l'ATR 14 de la dernière bougie 15 min close.
- Sortie au marché au bout de 24 h si ni le stop ni l'objectif n'a été touché.
- Le suivi se fait en bougies 5 min, à partir de la bougie qui suit celle du contact. Si le stop et l'objectif tombent dans la même bougie, on compte le stop.
- Frais OKX :
  - entrée, stop et sortie au bout de 24 h : 0,10 % + glissement (0,01 % pour le top 10, 0,03 % pour les n° 11-30) ;
  - objectif : 0,08 % (ordre limite).
- Résultat exprimé en R = gain net ÷ 2,5 ATR.
- Les ventes sont comptées comme si elles étaient possibles (futures). Sur OKX spot, seuls les achats le sont : on regarde donc aussi les achats seuls.

## Témoins

- **Sens tiré à pile ou face**, avec une graine fixe.
- **Toujours acheter** et **toujours vendre**.
- **La règle inversée.**

## Critères de réussite (tous requis)

- Sélection 2020-2023 :
  - R moyen > 0, avec t ≥ 2 calculé sur les sommes par semaine ;
  - au moins 0,1 R de mieux que le meilleur des témoins « toujours acheter » et « toujours vendre » ;
  - les achats et les ventes sont chacun positifs ;
  - au moins 300 trades.
- Validation 2024-2025 : R moyen > 0, avec t hebdo ≥ 2.
- Sur 2020-2025 : au moins 9 semestres positifs sur 12, et aucune crypto ne fait plus de 30 % du gain.
- Pour information, sans servir à choisir quoi que ce soit : les variantes 1h (au lieu de 4h) et EMA 50 (au lieu de 200), et un objectif à ±1,5 ATR.

Si un critère échoue, la règle est rejetée, sans retouche.
