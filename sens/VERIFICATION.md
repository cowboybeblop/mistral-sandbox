# Vérification complète (24 décembre 2026) : mon monde face à un homme réel

Méthode : relecture de tout le code, conversion en unités humaines (`python3 -m monde.humain`), test des directions
brouillées (`python3 -m monde.brouille`). 1 pas = 30 min, 1 bouchée = 100 g.
**[S]** = trouvé dans une source, **[C]** = calculé depuis l'USDA ou mesuré ici, **[G]** = connaissance générale, non sourcée.

## Un homme, un mois, rien que des fruits
- **Énergie :** 2400 kcal par jour [G] = **4,6 kg** du fruit médian, chaque jour [C]. Avec 3 kg, il manque 840 kcal par
  jour, soit environ 3 kg de graisse perdus en un mois [C, à 7700 kcal/kg].
- **Ventre :** 4,6 kg apportent 111 g de fibres et 415 g de sucre [C]. C'est le ventre qui limite, avant la faim : diarrhée, ballonnements [G].
- **Protéines :** 46 g par jour au mieux [C], pour environ 55 g nécessaires [G]. Il perd du muscle [S].
- **Eau :** 3,9 L dans ces fruits [C] : il a peu besoin de mare s'il mange assez.
- **Vitamine C :** 969 mg par jour [C]. Elle ne peut pas manquer. Sans aucun apport, le scorbut vient vers 90 jours [S].
- **Sel :** presque absent des fruits [G]. **Froid et pluie la nuit :** peuvent tuer bien avant la faim [G].
- **Comment il fait :** il repère de loin, retient les arbres et y retourne, juge la couleur, touche, goûte peu et attend,
  fait des repas, boit avant d'avoir soif, dort d'une traite la nuit [G]. Les Hadza marchent 6 à 11 km par jour [S].

## Mon monde face à lui
| | Homme réel | Mon monde [C] | Écart |
|---|---|---|---|
| Dépense | ~2400 kcal/j [G] | 120 à 171 kcal/j | ~15 fois trop faible |
| Nourriture | ~4,6 kg/j [C] | expert : ~170 g/j | ~27 fois trop faible |
| Mort de faim | 30 à 70 jours, avec eau [S] | 5,2 jours | bien trop rapide |
| Mort de soif | 3 à 7 jours [S] | 5,9 jours | correct |
| Premiers signes de scorbut | ~90 jours [S] | ~5,5 jours depuis une jauge à moitié | bien trop rapide |
| Durée d'une vie | un mois demandé | 10 jours | trop court |
| Une année | 365 jours | 10 jours | faux |
| Occupation | cherche une bonne partie du jour | l'expert dort **86 %** du temps | trop facile |
| Une case | 30 min de marche = ~2 km | il voit à 7 cases | incohérent |

## Trous, du plus grave au moins grave
1. **Le corps n'est pas celui d'un homme.** Faim et soif tuent presque aussi vite, donc rien à hiérarchiser. Pas de graisse, de protéines, de sel, de froid.
2. **Le temps est incohérent :** marcher 2 km, manger 100 g et goûter durent tous 30 minutes.
3. **La récompense voit à 0,7 jour** et la mort de faim met 5 jours : il ne peut pas l'anticiper. Rester à 0 d'énergie coûtait
   0,03 par pas, presque compensé par le +0,02 « d'être en vie ». (Trouvé par l'utilisateur.)
4. **Mordre dans le vide était gratuit.** (Trouvé par l'utilisateur.)
5. **La nature est un tirage au sort :** 57 espèces de tous les climats mélangées, une plante isolée par case. En vrai, une
   même espèce pousse en groupe et porte des dizaines de fruits : c'est ce qui rend la mémoire utile.
6. **Le score trompe :** dormir sans rien faire donne déjà 232 sur 480. L'échelle utile va de 232 à 480, pas de 0 à 480.
7. **Poison par bouchées de 100 g :** cela interdit la vraie stratégie humaine, goûter un tout petit bout puis attendre.

## Ce qui tient
- **L'agent se dirige bien.** Directions brouillées à chaque pas : 444 -> 314 (moyenne de 3 graines, toutes en baisse), le niveau
  d'un marcheur aveugle (328, qui sait pourtant reconnaître un bon fruit). La mesure « pas vers le fruit » était mauvaise :
  elle ne regarde que le fruit le plus proche. J'avais eu tort d'en conclure qu'il cherche à peine.
- Les 9 tests passent ; poison retardé, sens séparés, symétries et séparation connus / jamais vus sont justes.
- Les trois corrections et « douleur » n'allongent pas nettement la vie (2 graines) : rapiécer ne suffit pas.

## Ce qui ne vaut plus
Les classements des sens (v4, v5) sont vrais **dans ce monde-là** seulement. Ils ne disent rien d'un homme.
