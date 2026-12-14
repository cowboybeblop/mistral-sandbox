# Sorties évolutives : un TP et un SL qui bougent

Protocole écrit le 14/12/2026, **avant** le lancement de `study/sorties_evolutives.js`.

## Question

Le bot sort aujourd'hui de deux façons : un **stop fixe** posé à l'entrée (de l'autre côté de la bougie de cassure + 0,5 ATR en 4h, + 2 ATR en 1h), et une **sortie à la clôture qui repasse de l'autre côté de la moyenne des bandes**. Cette sortie est déjà un objectif qui bouge : la moyenne suit le prix. Le stop, lui, ne bouge jamais. Est-ce qu'un stop ou un objectif qui évolue pendant le trade ferait mieux ?

Déjà testé sur l'ancien système (docs/AUTOCRITIQUE_CASSURES.md) : point mort, stops suiveurs et encaissement partiel coupaient les gros gagnants, aucun ne faisait mieux. Ici on refait le test sur les deux stratégies actuelles du bot, avec toutes leurs règles.

## Règles

- Mêmes entrées que le bot (4h : 65 × 2,9, stop 0,5 ATR, 40 bougies max, première cassure 25 ; 1h : 260 × 2,9, stop 2 ATR, 160 bougies max, première cassure 100, volume ≥ 2×). Seule la sortie change.
- Variantes fixées d'avance :
  - A. base ;
  - B. stop au point mort dès +1 R ;
  - C. stop suiveur 3 ATR (depuis la meilleure clôture) dès +1,5 R ;
  - D. stop suiveur 2 ATR dès +1 R ;
  - E. stop qui suit la moyenne des bandes, touché en cours de bougie ;
  - F. moitié encaissée à +2 R, le reste comme la base ;
  - G. laisser courir : stop suiveur 3 ATR seul, sans sortie à la moyenne, durée max × 2 ;
  - H. sortie à la clôture d'une bougie d'épuisement (corps > 2,5 ATR dans le sens du trade).
- Dans une même bougie, le stop passe avant l'objectif : c'est le cas le plus défavorable. Le stop est mis à jour à la clôture, il ne sert qu'à partir de la bougie suivante.
- Frais OKX 0,1 % par côté + glissement (0,01 % top 10, 0,03 % n° 11-30, 0,05 % au-delà). Portefeuille 10 000 $, risque 0,75 %, 5 positions, levier 3, wallet saver 10 %.
- Périodes : 2020-2023, 2024-2025, 2026 (top 30), et n° 31-100 de 2024 à 2026.

## Critère, fixé d'avance

Une variante remplace la base seulement si elle fait **mieux en R par trade sur 2024-2025, 2026 et n° 31-100**, sans perdre plus de 0,05 R sur 2020-2023, **et** si son portefeuille n'est pas moins bon sur 2026 et n° 31-100. Sinon on garde la base. Avec 8 variantes et 2 stratégies, un gain de quelques centièmes de R peut être du hasard : on le dira.

## Résultats

(à remplir après le lancement)
