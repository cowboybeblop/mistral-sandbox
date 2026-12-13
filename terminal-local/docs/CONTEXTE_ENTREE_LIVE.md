# Contexte : entrer en direct pendant la bougie sans prendre les mauvais trades

But : reprendre ce chantier sans tout relire. Mis à jour le 13/12/2026 (après l’autocritique 200 gagnants / 200 perdants, `AUTOCRITIQUE_ENTREE_LIVE.md`).

## La question

Le bot (4h et 1h) entre à la **clôture** de la bougie qui casse la bande de Bollinger. Entrer **pendant la bougie**, dès que le prix passe la bande, donnerait 2 à 3 fois plus de trades, à un meilleur prix. Le problème à résoudre : **empêcher les mauvais trades que ça ajoute**, surtout les fausses cassures.

## Ce qu’on sait (chiffres)

Stratégie 4h, entrée dès la 1re clôture 5 min au-delà du seuil, juillet 2024 → nov. 2026 :

| Groupe | Trades | Gagnants | Moyenne | Total |
|---|---|---|---|---|
| Entrée à la clôture (référence) | 391 | 41 % | +0,40 R | +157 R |
| Mêmes signaux, entrés plus tôt (~1h30 avant, prix meilleur de 0,8 %) | 325 | 41 % | +0,59 R | +190 R |
| En plus, **bons** : refusés à la clôture parce que la bougie est devenue trop grande | 287 | 41 % | +0,44 R | +125 R |
| En plus, **mauvais** : fausses cassures, revenues dans la bande à la clôture | 447 | 22 % | −0,31 R | −140 R |

- **L’enjeu :** sans les fausses cassures, on aurait environ +315 R au lieu de +157 R, avec 2 fois plus de trades.
- **Sur 2020-2025, l’entrée tôt sans condition** fait déjà plus de R au total que la clôture (4h : +422 % contre +309 % ; 1h : +492 % contre +294 %). Mais la pire baisse est plus forte, et l’écart s’est inversé depuis 2023 : il y a plus de fausses cassures.
- **En 1h**, le filtre volume (×2) n’est presque jamais rempli avant la fin de l’heure. L’entrée tôt y gagne peu de temps.
- **Seul effet qui se répète :** après l’échec d’une cassure, le prix repart le plus souvent dans le sens de la cassure.

## Ce qui a déjà été essayé (ne pas refaire)

| Essai | Résultat | Doc |
|---|---|---|
| Entrée à 5, 10 ou 30 min au-delà de la bande, ou 1h | Moins bon que la clôture | `ENTREE_INTRABOUGIE.md` |
| Sortie **à la clôture** si la bougie revient dans la bande | Ne sauve pas : la perte est déjà faite, et de nouvelles fausses entrées suivent | `ENTREE_INTRABOUGIE.md` |
| 7 conditions au moment d’entrer (dépassement ≥ 0,5 ATR, volume, moitié de bougie, BTC, bougie 5 min forte, pic de volume, approche) | Aucune ne tient en 2026 | `FAUSSES_CASSURES.md` |
| Prendre la fausse cassure à l’envers | Perd chaque année | `FAUSSE_CASSURE_INVERSE.md` |
| Re-cassure du piège (ordre stop sur l’extrême) | 1h : petit plus en 2026, mais fragile | `PIEGE_RECASSE.md` |
| Retest après une bougie d’épuisement | 1h : excellent avant 2026, s’effondre en 2026 | `INVERSES_2_3.md`, `DIAGNOSTIC_2026.md` |
| Retournement quand le bot est stoppé | Perd chaque année | `INVERSES_2_3.md` |
| Sortie dès qu’une clôture 5 min revient dans la bande, ou stop sur la bande (ancienne piste 1) | Bien pire, trade par trade : 60 % des gagnants 4h repassent aussi dans la bande avant la clôture | `AUTOCRITIQUE_ENTREE_LIVE.md` |
| Sortie à la clôture si mèche de rejet, ou si le trade est à −0,5 R | Moins bien ou pareil : un gagnant vaut +2,8 R, couper coûte plus que ça ne sauve | `AUTOCRITIQUE_ENTREE_LIVE.md` |
| 26 mesures au moment d’entrer (flux d’ordres, heure, dépassement, BTC, etc.) | Presque rien ne sépare gagnants et perdants ; seule la tendance sur 7 jours tient bien | `AUTOCRITIQUE_ENTREE_LIVE.md` |

## Pistes pas encore testées (par ordre d’intérêt)

Détail et chiffres : `AUTOCRITIQUE_ENTREE_LIVE.md`. Les chiffres viennent d’un tri trade par trade sur 2020-2025, pas encore d’un portefeuille.

1. **H1 fraîcheur du mouvement :** entrer tôt seulement si la crypto a fait ≤ 5 % dans le sens du trade sur 7 jours ; sinon, attendre la clôture.
   - 4h : +0,37 R par trade contre +0,30 R pour le bot, total +449 R contre +204 R, mieux 6 années sur 6.
   - Variantes à figer avant le test : 10 %, puis le même mouvement mesuré en ATR (H1c).
   - La même règle pourrait aussi améliorer le bot à la clôture (H1b).
2. **H2 volume déjà là (4h) :** entrer tôt seulement si le volume de la bougie atteint déjà 1,5 fois une bougie moyenne.
3. **H3 stop plus large** pour l’entrée anticipée (au moins 2 ATR en 4h) plutôt que plus serré.
4. **Entrée en deux temps ou taille réduite**, combinée avec H1 : une moitié tôt, l’autre moitié à la clôture si elle confirme.
5. Un score qui combine plusieurs mesures, en dernier recours : gros risque d’apprentissage par cœur.

## Contraintes et méthode

- **Garde-fous :**
  - règles et seuils ronds fixés avant le test ;
  - sélection sur 2020-2025 ;
  - au moins 9 semestres positifs sur 12 ;
  - aucune crypto ne fait plus de 30 % du gain ;
  - pas plus fragile que le bot quand on retire ses 5 % meilleurs trades ;
  - les deux groupes (top 10, n° 11 à 30) positifs.
- **2026 n’est plus un test propre pour ce sujet** : il a déjà été regardé pour plusieurs variantes d’entrée pendant la bougie. Test final à utiliser à la place :
  - les cryptos **n° 31 à 100**, jamais utilisées pour ce sujet ;
  - et le **direct fictif** à partir de décembre 2026.
- **Infrastructure :** le bot actuel passe une fois par heure (GitHub Actions, souvent avec du retard). Entrer vraiment pendant la bougie demande un programme **allumé en permanence** qui suit les prix en direct (connexion temps réel Binance ou OKX), sur un serveur ou un ordinateur. GitHub Actions ne suffit pas.
- **Ventes (shorts) :** sur OKX spot, seuls les achats sont possibles. Les ventes demandent du margin ou des futures, avec d’autres frais et un coût de financement.

## Avis sur la priorité

C’est **la piste de recherche la plus prometteuse** : l’enjeu est d’environ +150 R sur 2,5 ans en 4h, et on garde le rythme. Ce n’est pourtant **pas la première chose à faire** :
1. d’abord s’assurer que le bot fictif tourne bien toutes les heures et le comparer au backtest pendant quelques semaines ;
2. ensuite tester H1 en portefeuille (2020-2025, garde-fous), puis sur les cryptos n° 31 à 100 ;
3. ne construire l’outil temps réel que si une règle passe tous les garde-fous.

## Pour reprendre

- **Données :**
  - bougies 4h et 1h : CSV Binance utilisés par toutes les études ;
  - bougies 5 min : `bash study/telecharger_5m.sh <dossier> 2020-01 2026-11 BTCUSDT ETHUSDT ...` (environ 3 Go pour 103 cryptos) ;
  - univers par année : `study/univers_top100.json`.
- **Scripts de départ :**
  - `study/entree_intrabougie.js` : bandes et filtres recalculés toutes les 5 min avec la bougie provisoire. Sa variante « clôture » redonne exactement les trades du moteur.
  - `study/fausses_cassures.js` : cadre complet avec hypothèses, sélection et test final.
  - `study/robustesse_pistes.js` : mesures de solidité.
