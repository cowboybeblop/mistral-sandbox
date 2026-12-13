<!-- ENBREF -->
## En bref

- **En 15 minutes, presque rien ne distingue un vrai départ d'un faux.** Parmi les nouveaux plus bas de 20 bougies, 8,9 % lancent une hausse ≥ 8 ATR (8,4 % pour les baisses). Les FVG, order blocks, Fibonacci, pivots, VWAP, profil de volume, Ichimoku, séances et contexte 1h / 4h ont des lifts de 0,8 à 1,2. Les deux indices les moins mauvais sont les mêmes qu'en 4h : la mèche de rejet (AUC 0,64) et une figure de chandelier dans le sens (lift 1,6-1,8).
- **Les frais pèsent lourd** : un aller-retour coûte 0,37 ATR 15 min en médiane. Les bougies fortes « continuent » en moyenne de +0,07 ATR, ce qui donne **−0,31 ATR après frais**. Un seul sous-groupe reste positif après frais : la bougie forte **dans la tendance 15 min ET 4h**, qui casse le plus haut de 20 et clôture au plus fort (+0,56 ATR, net +0,19, t 5,0, 3 344 cas). Le contexte 4h est le filtre le plus net de toute l'étude (+0,34 contre −0,22).
- **Vagues** : aucun motif confirmé ne bat son placebo de façon nette une fois les frais comptés. Le WXY semblait excellent (+0,94 ATR, t 8,8), mais c'était un **regard vers l'avenir du détecteur du terminal**. Une fois corrigé, il fait +0,11 ATR.
- **Focus ABCD** : avec les réglages du terminal, presque toute suite de 4 pivots est un « ABCD » (29 000 en 4 ans). Confirmé, il ne fait pas mieux que son placebo en 15 min (+0,05 ATR d'écart) ni en 4h (−0,09) ; en 1h, l'écart est de +0,26 (t 1,9). **Joué « à l'avance », avec un ordre limite sur D, il perd nettement** (−0,27 R en 15 min, −0,19 en 1h, −0,25 en 4h), **exactement comme un placebo où D est placé à une distance tirée au hasard.** Le rapport AB = CD n'a rien de spécial : placer D plus loin (1,25-1,6 × AB) perd un peu moins.
- **Triangles** : leur sortie ne fait pas mieux que le placebo en 15 min (+0,05), et le signe change d'une unité à l'autre (1h −0,55, 4h +0,68 sur 312 cas). C'est du bruit.
<!-- /ENBREF -->

<!-- M1 -->
### Boucle d'évaluation — moment 1

- **Hypothèse** : comme en 4h, certains indicateurs visuels (FVG, OB, Fibonacci, pivots, VWAP, profil de volume, contexte 1h / 4h) annoncent les départs de mouvement en 15 min.
- **Mesure et témoin** : 1000 + 1000 départs contre des faux départs (mêmes nouveaux extrêmes de 20 bougies, sans mouvement) et des bougies au hasard.
- **Critique** : un départ est par construction un extrême, donc tout ce qui dit « le prix est au plus bas » y est automatique (RSI, bandes, balayage). Seul l'écart avec les faux départs compte. Les lifts sont calculés sur 1000 cas : un lift de 1,1 n'est pas distinguable de 1.
- **Contre-épreuve** : les deux indices qui ressortent (mèche de rejet, figure de chandelier) ressortaient déjà en 4h, sur d'autres données : c'est cohérent. Mais en 4h, la règle de retournement construite dessus (R2) a perdu −0,10 R.
- **Verdict** : rien d'utilisable seul. Le chandelier dans le sens et le contexte 4h sont gardés pour une règle de retournement (P1), avec peu d'espoir à cause des frais.
<!-- /M1 -->

<!-- M2 -->
### Boucle d'évaluation — moment 2

- **Hypothèse** : les bougies fortes 15 min continuent, surtout dans la tendance.
- **Mesure** : +0,07 ATR en moyenne à +64 bougies, −0,31 ATR après frais. Dans la tendance 15 min ET 4h, avec cassure et clôture au plus fort : +0,56 ATR, net +0,19 (t 5,0).
- **Critique** : (1) c'est le meilleur sous-groupe parmi une vingtaine regardés, donc un essai multiple ; (2) la mesure à +64 bougies n'est pas un trade, puisqu'il n'y a ni stop ni sortie ; (3) l'année 2022 pèse beaucoup (+0,33 en moyenne contre environ 0 pour les autres années) ; (4) en 4h, la règle de bougie forte a réussi la sélection puis échoué en validation.
- **Contre-épreuve** : le filtre 4h agit dans le bon sens sur toutes les mesures (+0,34 contre −0,22), ce n'est pas un seul chiffre isolé ; et la bougie forte contre la double tendance fait −0,40 (symétrique).
- **Verdict** : **à tester en phase 2 (règle T1)**, avec un vrai stop et une vraie sortie.
<!-- /M2 -->

<!-- M3 -->
### Boucle d'évaluation — moment 3

- **Hypothèse** : les motifs de vagues du terminal annoncent la suite (reprise de tendance après ABC / WXY, retournement en D pour ABCD et harmoniques, correction après une impulsion, sortie de triangle).
- **Mesure et placebo** : mouvement à +4 / +16 / +64 bougies dans le sens annoncé, contre des fenêtres de pivots de même structure qui ne respectent pas les rapports.
- **Critique** : (1) **regard vers l'avenir trouvé et corrigé** dans `detectWXY` (`app/zones_calc.js`) : l'étiquette WXY n'était posée que si les 4 pivots suivants ne formaient pas une triple correction, donc seulement quand on savait déjà que la correction était finie. Résultat avant correction : +0,94 ATR (t 8,8) ; après : +0,11 (t 1,2). Le détecteur du terminal a été corrigé ensuite (il rend toujours la double correction dès que Y est confirmé, et la triple en plus) ; le test `tests/vagues_causalite.js` vérifie que plus aucun détecteur de vagues ne dépend des pivots suivants. (2) Les écarts restants sont plus petits que les frais (0,37 ATR). (3) Le Bat (+0,38 d'écart) est le meilleur de 4 harmoniques sur 735 cas, t 1,5 : typiquement un faux positif.
- **Verdict** : rien. Aucun motif ne paie les frais.
<!-- /M3 -->

<!-- M4 -->
### Boucle d'évaluation — moment 4 (focus ABCD et triangles)

- **Hypothèse** : l'ABCD annonce un retournement en D, d'autant plus sur les unités longues ; et le niveau D (AB = CD) est un bon endroit pour un ordre limite.
- **Mesures** : (a) confirmé : 15 min +0,05 d'écart avec le placebo, 1h +0,26 (t 1,9), 4h −0,09 ; (b) en devenir, ordre limite en D : −0,27 / −0,19 / −0,25 R, avec 69-74 % de stops, comme le placebo de rapport (écart 0,00 à 0,01) ; plus D est loin, moins on perd (−0,34 R à 0,6-0,75 × AB, −0,19 R à 1,4-1,6 × AB), sans que 1,0 se distingue.
- **Critique** : (1) avec une tolérance de 10 % et deux définitions acceptées (CD = AB, ou CD = 1,272-1,618 × BC), le détecteur reconnaît un ABCD dans environ 40 % des suites de 4 pivots : le motif n'est pas sélectif. (2) Le stop à 0,272 × AB est serré : un dépassement normal de D le touche. Un stop plus large réduirait le taux de stops, mais aussi le R gagné. (3) L'écart 1h n'est pas confirmé en 4h, ce qui ressemble à du bruit. (4) L'ordre limite « attrape » surtout les mouvements qui continuent (sélection adverse) : le prix ne dépasse D que s'il pousse fort.
- **Contre-épreuve** : le placebo de rapport, construit exactement comme l'ABCD mais avec un D tiré au hasard, fait la même chose. Le motif n'apporte rien au-delà de la distance parcourue.
- **Verdict** : l'ABCD en lui-même n'a pas d'avantage. On garde deux tests ciblés pour la phase 2, parce que c'est le focus demandé et que l'idée a un sens : l'ABCD comme **fin d'une correction contre la tendance 4h**, confirmé (A1) ou en ordre limite (A2). Triangles : rien.
<!-- /M4 -->

<!-- M5 -->
### Boucle d'évaluation — moment 5 (galeries)

- **ABCD** (`galerie_m15/m15_abcd_1.jpg`) : les « ABCD » trouvés sont surtout des zigzags ordinaires dans un range. Après D, le prix repart dans le sens du retournement à peu près une fois sur deux (ATOM +8,4 ATR, mais BNB −2,7 et APE −5,9). Visuellement, rien ne sépare les bons des mauvais.
- **Triangles** (`galerie_m15/m15_triangles_1.jpg`) : ce sont des ranges dont les sorties échouent aussi souvent qu'elles réussissent (ETH sortie baissière suivie d'une forte hausse, BCH sortie baissière suivie d'un rebond).
- **Mouvements et bougies fortes** : comme en 4h, beaucoup de mouvements naissent d'une mèche de capitulation, ou d'une bougie forte qui casse un range dans le sens de la tendance de fond.
- **Critique** : une galerie de 8-16 cas ne prouve rien (en 4h, le test à l'aveugle a donné 17/40). Elle sert seulement à vérifier que les détecteurs voient ce qu'on croit qu'ils voient.
<!-- /M5 -->
