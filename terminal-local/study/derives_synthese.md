<!-- selection -->
## En bref

- **Aucune mesure ne ressort** au critère fixé d'avance, dans aucun des deux contextes. La phase 2 n'est pas lancée, et la validation 2024-2025 ainsi que le test final restent intacts.
- **Le plus proche, dans le contexte « n'importe quand » : la variation sur 24 h du ratio long/short de tous les comptes, lue à l'envers.** Quand la foule s'est déplacée vers le sens du trade dans les dernières 24 h, le prix fait moins bien sur les 2,7 jours suivants (−0,11 ATR) que quand elle s'est déplacée contre lui (+0,12 ATR). L'écart vaut −0,23 ATR, avec le même signe en 2022 et 2023 et pour les achats comme pour les ventes. Seul le t hebdo (−2,9) manque le seuil de 3. C'est un effet **à contre-courant de la foule**, mais petit : le côté favorable ne gagne qu'environ +0,04 ATR par trade une fois les frais payés (0,08 ATR).
- **Aux signaux du bot 4h, la foule va dans le même sens que pour le financement (F3)**, mais il y a trop peu de trades pour conclure (environ 80 par tiers sur 2 ans) :
  - quand la prime perpétuel/spot est anormalement haute dans le sens du trade, les cassures font +0,07 R, contre +1,10 R quand elle est basse (t mensuel −1,6, même signe chaque année et dans les deux sens) ;
  - idem avec le niveau de la prime (+0,08 R contre +0,84 R) et le financement (+0,10 R contre +0,60 R).
  Ce sont trois façons de mesurer la même chose : **la foule déjà placée du côté du trade**.
- **Pour la 1h**, il y a trop peu de trades (152) pour former des tiers. **Les ratios des gros traders** ne couvrent que 59 % des cas sur 2022-2023.
- **Limite principale** : ces données ne commencent qu'en décembre 2021. La sélection ne couvre donc que 2 ans, alors qu'il avait fallu environ 7 ans de trades pour voir l'effet du financement sur le bot.
<!-- /selection -->

<!-- validation -->
## En bref

- **4h : F4 échoue.** Le rendement est un peu meilleur (+99 % contre +90 %), mais la pire baisse aussi (22 % contre 20 %), et le MAR baisse (1,83 contre 1,91). Les trades à prime haute font même +0,43 R : l'effet vu en 2022-2023 (+0,07 R) ne se retrouve pas.
- **1h : F4 passe.** MAR 0,87 contre 0,74, pire baisse 19 % contre 17 % (2 points autorisés). La gradation attendue est là : +0,36 R quand la prime est basse, +0,31 au milieu, −0,02 quand elle est haute.
- **F3 (le financement) fait mieux que F4 dans les deux cas** : MAR 2,35 en 4h, 1,14 en 1h. La prime n'apporte rien de plus que le financement, qu'on suit déjà en direct.
<!-- /validation -->

<!-- final -->
## En bref

- **1h : F4 passe le test final à la lettre, sur les deux ensembles**, mais de peu :
  - **top 30 2026** : MAR 9,82 contre 9,66 (+67 % contre +62 %), pire baisse 7 % contre 6 % ;
  - **n° 31-100 2024-2026** : MAR 0,41 contre 0,29 (+30 % contre +24 %), pire baisse 22 % contre 26 %.
- **Mais le mécanisme ne se voit plus.** En 2026, les trades à prime haute font +0,57 R (11 trades seulement), comme ceux à prime basse (+0,62). Sur les n° 31-100, c'est même l'inverse : +0,20 R quand la prime est haute, +0,08 quand elle est basse. Le gain du portefeuille vient donc surtout du hasard de la taille des positions, pas d'un effet de la prime : sur ces deux ensembles, la règle passe sans que sa raison d'être tienne.
- **4h : jugée seulement pour information** (déjà rejetée en validation). Elle échoue encore : MAR 9,34 contre 9,71 en 2026, et 0,42 contre 0,60 sur les n° 31-100.
- **F3 reste la meilleure façon de mesurer la foule** : en 2026, MAR 10,73 en 4h et 9,59 en 1h. Elle n'est pas calculable sur les n° 31-100 (pas de fichier de financement pour ces cryptos).
- **Verdict** : F4 en 1h est « retenue de justesse », comme F3 en 4h l'avait été. Elle ne mérite au mieux qu'un suivi en direct fictif, à côté de « 1h foule ». Je ne recommande pas de l'adopter.
<!-- /final -->
