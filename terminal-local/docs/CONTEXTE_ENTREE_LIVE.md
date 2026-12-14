# Contexte : entrer en direct pendant la bougie sans prendre les mauvais trades

But : reprendre ce chantier sans tout relire. Mis à jour le 14/12/2026, après l'autocritique 200 gagnants / 200 perdants (`AUTOCRITIQUE_ENTREE_LIVE.md`) et les études en 15 min (`M15_*.md`). **État : chantier en pause.** Aucune façon d'entrer plus tôt ou plus souvent n'a tenu sur des données jamais vues.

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
- **Sur 2020-2025, l’entrée tôt sans condition** fait déjà plus de R au total que la clôture (4h : +422 % contre +309 % ; 1h : +492 % contre +294 %, chiffres d'avant la correction du bug de frais, qui sous-estimait tout de la même façon). Mais la pire baisse est plus forte, et l’écart s’est inversé depuis 2023 : il y a plus de fausses cassures.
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
| H1 fraîcheur (≤ 5 % ou ≤ 10 % sur 7 jours, ou en ATR), H1b, H2 volume, H3 stop large, H4 deux temps | Bonnes sur le top 30 en 1h, mais **toutes échouent au test final** (n° 31-100) : plus de R, mais pire baisse plus forte, et moins bien en 2026 | `TEST_HYPOTHESES_ENTREE_LIVE.md` |
| 26 mesures au moment d’entrer (flux d’ordres, heure, dépassement, BTC, etc.) | Presque rien ne sépare gagnants et perdants ; seule la tendance sur 7 jours tient bien | `AUTOCRITIQUE_ENTREE_LIVE.md` |
| Entrer en 15 min avec la même cassure (54 puis 1 470 réglages : période, multiplicateur, stop, sorties, levier) | Les petites périodes perdent toutes (frais) ; seules les très grandes (= la 4h) gagnent, et le réglage choisi échoue à la vérification | `M15_BOT_EXPERIMENTAL.md`, `M15_GRILLE.md` |
| « Hybride » : entrée sur une cassure rapide (15 min ou 1h), sortie sur l'enveloppe lente de 11 jours | Bonne sur 2020-2023, s'efface ensuite ; la 1h actuelle fait bien mieux | `M15_HYBRIDE.md`, `H1_HYBRIDE.md` |
| Inverser les règles d'entrée perdantes | Elles perdent à cause des frais, pas du sens : l'inverse perd deux fois | `INVERSION.md` |

## Pistes restantes

Toutes les pistes de la liste précédente ont été testées : voir `AUTOCRITIQUE_ENTREE_LIVE.md` et `TEST_HYPOTHESES_ENTREE_LIVE.md`.

1. **Seule piste encore vivante : H4 en 1h**, non ajoutée au bot fictif (elle demande d'entrer pendant la bougie, donc un programme allumé en permanence). Elle reste à suivre en **direct fictif** si cet outil est construit un jour. Le principe : moitié du risque tôt si la crypto a fait ≤ 5 % sur 7 jours, l’autre moitié à la clôture si la bougie confirme. Sur les cryptos n° 31 à 100 : un peu mieux que le bot sur 2020-2025, moins bien en 2026.
2. Les données 2020-2026 du top 100 sont maintenant toutes utilisées pour ce sujet. Toute nouvelle variante ne pourra être jugée qu’en direct.
3. Un score qui combine plusieurs mesures : déconseillé, car gagnants et perdants se ressemblent trop au moment d’entrer (`AUTOCRITIQUE_ENTREE_LIVE.md`).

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
- **Infrastructure :** le bot passe désormais toutes les 15 minutes sur GitHub Actions, en se relançant lui-même, car le planificateur de GitHub ne se déclenche pas sur ce dépôt. Mais il ne voit que des bougies clôturées. Entrer vraiment pendant la bougie demande un programme **allumé en permanence** qui suit les prix en direct (connexion temps réel Binance ou OKX), sur un serveur ou un ordinateur. GitHub Actions ne suffit pas.
- **Ventes (shorts) :** sur OKX spot, seuls les achats sont possibles. Les ventes demandent du margin ou des futures, avec d’autres frais et un coût de financement.

## Avis sur la priorité

C’était **la piste de recherche la plus prometteuse** (avant les tests du 13/12/2026, qui n’ont rien validé) : l’enjeu est d’environ +150 R sur 2,5 ans en 4h, et on garde le rythme. Ce n’est pourtant **pas la première chose à faire** :
1. d’abord laisser tourner le bot fictif (toutes les 15 minutes, c'est fait) et le comparer au backtest pendant quelques semaines ;
2. H1 et ses variantes sont testées : aucune ne passe (`TEST_HYPOTHESES_ENTREE_LIVE.md`) ; au mieux, suivre H4 en 1h en direct fictif ;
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

## Ce que les études de décembre ont ajouté (résumé)

- **La force de la stratégie, c'est la fenêtre d'environ 11 jours et la clôture.** Lire la même cassure en bougies plus fines (1h, 15 min) n'ajoute rien quand la fenêtre est la même, et perd quand elle est plus courte.
- **Les frais décident de tout en dessous de 1h** : un aller-retour coûte environ 0,37 ATR en 15 min, plus que l'avantage de toutes les règles testées.
- **Le seul ajout qui a tenu en 2026 ne concerne pas l'entrée**, mais la taille de position selon le financement des perpétuels (variante « 4h foule » du bot).
