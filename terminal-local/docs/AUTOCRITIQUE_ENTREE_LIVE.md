# Autocritique de l’entrée pendant la bougie : 200 gagnants et 200 perdants

Suite de `ENTREE_INTRABOUGIE.md`, `FAUSSES_CASSURES.md` et `CONTEXTE_ENTREE_LIVE.md`. Script : `study/autocritique_entree_live.js`.

**Population :** stratégies du bot (★ 4h et ★ 1h, tous les filtres), entrée dès la 1re clôture 5 min au-delà de la bande (bougie provisoire), **seuls les trades entrés avant la clôture**. BTC + top 30 de chaque année, **2020-2025 uniquement**, frais OKX. **2026 et les cryptos n° 31 à 100 ne sont pas utilisés** (données 2026 même pas téléchargées).

**Boucle :** (1) tirage de 200 gagnants et 200 perdants par stratégie (graine fixe) = l’échantillon regardé ; (2) diagnostic de chaque trade ; (3) constats sur l’échantillon ; (4) chaque constat est revérifié sur **tous les autres trades 2020-2025 jamais regardés** (contrôle) et année par année ; (5) hypothèses. Aucune règle n’est testée en portefeuille ici.

## En bref

*(Partie écrite à la main après lecture des résultats ci-dessous. Le script la recopie telle quelle à chaque génération.)*

### Ce qui va et ce qui ne va pas

1. **Gagnants et perdants se ressemblent au moment d’entrer.** Sur 26 mesures (dépassement de la bande, heure, volume, achats agressifs, BTC, force de la bougie 5 min, etc.), presque aucune ne sépare les deux groupes : AUC entre 0,45 et 0,58. Le flux d’ordres (part des achats agressifs), le moment dans la bougie, la profondeur du dépassement, l’heure et le week-end n’apportent **rien**.
2. **Le vrai problème, ce sont les fausses cassures dans un mouvement déjà étendu.** En 4h, 45 % des entrées anticipées finissent revenues dans la bande à la clôture (−0,29 R en moyenne). Mais quand la crypto avait déjà pris **plus de 5 % dans le sens du trade sur 7 jours**, ces fausses cassures font −0,42 R (34 % de toutes les entrées). Quand le mouvement était encore frais (≤ 5 %), elles sont même légèrement **positives** (+0,12 R en 4h, +0,51 R en 1h).
3. **Le gain de l’entrée anticipée vient des bougies qui deviennent trop grandes.** Le bot les refuse à la clôture (anti-épuisement > 2,5 ATR). Quand on est déjà dedans, elles rapportent +0,71 R par trade en 4h (18 % des entrées) et +0,29 R en 1h. Le filtre anti-épuisement est juste pour entrer à la clôture, mais il n’a pas de sens pour une position déjà ouverte.
4. **Couper tôt les trades qui tournent mal ne marche pas, à cause de l’asymétrie des gains.**
   - Un gagnant rapporte en moyenne +2,8 R, un perdant coûte −1 R.
   - Même les gagnants reviennent souvent dans la bande avant la clôture : 60 % en 4h, 33 % en 1h.
   - Toutes les sorties anticipées font moins bien que la gestion actuelle : sortie dès qu’une clôture 5 min revient dans la bande, stop sur la bande, sortie à la clôture si non confirmé, et même sortie si la bougie laisse une mèche de rejet. En 4h, « sortie dès le retour dans la bande » fait −23 R au lieu de +361 R.
   - Pour être rentable, une règle de sortie devrait toucher au moins 3 à 4 perdants pour 1 gagnant sacrifié. Aucune ne s’en approche.
   - **La piste 1 de `CONTEXTE_ENTREE_LIVE.md` est donc à abandonner.**
5. **Diagnostic des perdants (4h)** :
   - fausse cassure sans départ : 31 % des entrées ;
   - refusée à la clôture pour une mèche ou une bougie trop grande, puis perdue : 18 % ;
   - confirmée puis perdue : 16 % ;
   - rejet éclair stoppé dans la bougie : 2 % seulement.

   Les perdants ne sont pas des accidents visibles dans les premières minutes : ils ressemblent aux gagnants jusqu’à la clôture.

### Hypothèses d’amélioration, par ordre d’intérêt

Les chiffres ci-dessous sont un tri **trade par trade**, sans portefeuille ni ré-entrée, sur 2020-2025. Aucune hypothèse n’est validée : elles restent à tester.

| # | Hypothèse | Ce qui la soutient | Risque |
|---|---|---|---|
| **H1** | **Fraîcheur du mouvement** : entrer tôt seulement si la crypto a fait **≤ 5 % dans le sens du trade sur 7 jours** ; sinon, attendre la clôture comme le bot. | 4h : 1211 trades à +0,37 R (bot : 686 trades à +0,30 R), total +449 R contre +204 R. Mieux que le bot **6 années sur 6** et dans les deux groupes. 1h : 489 trades à +0,54 R (bot : +0,49 R), 5 années sur 6. Tient sur les trades jamais regardés : 4h +245 R contre +86 R pour le bot. | Le seuil de 5 % a été choisi après avoir vu l’échantillon (tiers à 6,7 % en 1h). 5 % ne veut pas dire la même chose pour BTC et pour PEPE. |
| H1b | Même règle **pour le bot à la clôture** : ne pas prendre une cassure après plus de 5 % sur 7 jours. | Parmi les trades confirmés à la clôture : +0,78 R contre +0,41 R en 4h, +1,64 R contre +0,26 R en 1h. | La 1re autocritique avait trouvé que le filtre « entrée en retard » aidait à peine. À vérifier avec le moteur complet. |
| H1c | Version qui tient compte de la volatilité : mouvement sur 7 jours mesuré **en ATR** plutôt qu’en %. | Rend la règle comparable entre cryptos calmes et nerveuses. | Nouvelle mesure, aucun chiffre encore. |
| H2 | **Volume déjà là (4h)** : entrer tôt seulement si la bougie a déjà fait **≥ 1,5 fois le volume d’une bougie moyenne**. | Mieux que le bot 6 années sur 6, avec la même moyenne par trade (+0,29 R) et deux fois plus de trades. Le constat tient 6 années sur 6. | Ne fait pas mieux que l’entrée tôt sans condition (3/6). En 1h, le filtre volume ×2 l’impose déjà : aucun effet. |
| H3 | **Stop plus large pour l’entrée anticipée**, par exemple au moins 2 ATR en 4h, au lieu de resserrer. | Les trades au stop le plus éloigné gagnent plus : 5 années sur 6 en 4h. Le stop sur la bande est une catastrophe (−534 R sur le contrôle 4h). | Lié à la taille de la bougie : c’est peut-être le même effet que le point 3. |
| H4 | **Entrée en deux temps** : moitié tôt, moitié à la clôture si elle confirme. À combiner avec H1. | Seule, c’est un mélange des deux : +282 R en 4h, entre le bot (+204 R) et l’entrée tôt (+361 R). | N’améliore la moyenne que si les entrées anticipées sont déjà bonnes, d’où l’intérêt de la combiner avec H1. |
| — | **À abandonner** : sortie dès le retour dans la bande, stop sur la bande, sortie si non confirmé, sortie sur mèche, filtres flux d’ordres / heure / dépassement / BTC. | Voir sections 5 et 6, et `FAUSSES_CASSURES.md`. | — |

### Résultat du test des hypothèses

Toutes les hypothèses ont été testées en portefeuille, puis sur les cryptos n° 31 à 100 : **aucune ne passe le test final.** Voir `TEST_HYPOTHESES_ENTREE_LIVE.md`. Le filtre de fraîcheur ramène l’entrée anticipée au niveau du bot, mais pas au-dessus.

### Pour la suite (proposition faite avant le test)

1. **Figer avant tout test :**
   - H1 avec deux seuils, 5 % et 10 % ;
   - H1c avec un seuil rond en ATR ;
   - H1 + H2, et H1 + H4.
2. **Mesurer en portefeuille sur 2020-2025** (5 positions, levier 3, risque 0,75 %) avec les garde-fous :
   - au moins 9 semestres positifs sur 12 ;
   - aucune crypto ne fait plus de 30 % du gain ;
   - pas plus fragile que le bot quand on retire les 5 % meilleurs trades ;
   - les deux groupes positifs.
3. **Test final :**
   - les cryptos **n° 31 à 100**, jamais utilisées ici ;
   - puis le direct fictif.

   2026 n’a pas été touché : ses données n’ont même pas été téléchargées pour cette étude.

**Limites :**
- Les chiffres sont trade par trade : pas de limite à 5 positions, pas de ré-entrée après une sortie. L’étude précédente a montré que plus de trades peut faire **moins bien** en portefeuille, à cause des places occupées et de la pire baisse.
- 26 mesures × 2 stratégies : 2 ou 3 constats peuvent sortir par hasard. Seuls ceux qui tiennent sur le contrôle et d’une année à l’autre sont retenus.
- L’échantillon contient autant de gagnants que de perdants : ses totaux de R ne sont pas représentatifs. Il faut lire les colonnes « contrôle » et « par année ».


## Stratégie 4h

Population : **2644 trades entrés tôt** en 2020-2025 (29 % gagnants, moyenne **+0.14 R**, total +361 R). Échantillon : 200 gagnants (moyenne +2.84 R) + 200 perdants (moyenne -0.99 R). Contrôle : 2244 trades.

### 1. Diagnostic des 400 trades

| Type | Échantillon | Moyenne (R) | Part dans toute la population 2020-2025 | Détail |
|---|---|---|---|---|
| G1 confirmé à la clôture — gros gain | 15 | +9.16 | 3 % (moy. +6.79) | ≥ 3 R 15 |
| G2 confirmé à la clôture — gain < 3 R | 42 | +1.16 | 6 % (moy. +1.37) |  |
| G3 refusé à la clôture | 82 | +2.62 | 11 % (moy. +2.71) | bougie trop grande 60, mèche 15, pas franche 4, volume extrême 2, contre EMA 200 1 |
| G4 gagnant malgré une fausse cassure à la clôture | 61 | +2.73 | 8 % (moy. +2.84) |  |
| P1 rejet éclair : revenu dans la bande en ≤ 15 min puis stoppé dans la bougie | 6 | -1.06 | 2 % (moy. -1.07) |  |
| P2 stoppé dans la bougie d’entrée | 2 | -1.08 | 1 % (moy. -1.06) |  |
| P3 fausse cassure après un départ ≥ 0,5 R | 5 | -1.06 | 2 % (moy. -1.03) |  |
| P4 fausse cassure sans départ | 96 | -1.01 | 31 % (moy. -1.01) | < 0,5 R 96 |
| P5 refusé à la clôture | 51 | -1.01 | 18 % (moy. -0.99) | bougie trop grande 24, mèche 23, volume extrême 3, pas franche 1 |
| P6 confirmé — ≥ 1 R atteint puis rendu | 17 | -0.71 | 7 % (moy. -0.93) |  |
| P7 confirmé à la clôture puis perdu sans jamais décoller | 23 | -1.05 | 9 % (moy. -1.03) |  |

### 2. Trajectoire après l’entrée (échantillon)

| Mesure | 200 gagnants | 200 perdants | Contrôle gagnants | Contrôle perdants |
|---|---|---|---|---|
| Stoppé dans la bougie d’entrée | 0 % | 4 % | 0 % | 6 % |
| Clôture de la bougie revenue dans la bande (fausse cassure) | 31 % | 55 % | 28 % | 51 % |
| Bougie confirmée à la clôture (tous filtres) | 28 % | 20 % | 34 % | 24 % |
| Une clôture 5 min revient dans la bande provisoire avant la clôture | 60 % | 75 % | 61 % | 74 % |
| … dans les 15 premières minutes | 40 % | 50 % | 41 % | 49 % |
| Une clôture 5 min revient sous le niveau de bande vu à l’entrée | 63 % | 78 % | 65 % | 77 % |
| MFE 15 premières min ≥ 0,5 R | 14 % | 6 % | 12 % | 8 % |
| MAE 15 premières min ≥ 0,5 R | 2 % | 1 % | 1 % | 3 % |
| À la clôture de la bougie : trade ≥ 0 R | 56 % | 35 % | 57 % | 36 % |
| À la clôture de la bougie : trade ≤ −0,5 R | 4 % | 12 % | 3 % | 17 % |
| MFE totale ≥ 1 R | 95 % | 34 % | 97 % | 35 % |
| MFE totale ≥ 2 R | 82 % | 14 % | 81 % | 13 % |

Médianes, gagnants / perdants : MFE dans la bougie d’entrée +0.29 / +0.19 R ; MAE dans la bougie +0.18 / +0.28 R ; position à la clôture +0.04 / -0.12 R.

### 3. Ce qu’on savait au moment d’entrer : qu’est-ce qui sépare gagnants et perdants ?

AUC = probabilité qu’un gagnant tiré au hasard ait une valeur plus haute qu’un perdant (0,50 = aucune séparation ; > 0,55 ou < 0,45 = un début de signal). Tiers calculés sur l’échantillon, puis appliqués tels quels au contrôle. « Moy. R » = moyenne par trade de tous les trades du tiers.

| Mesure | Médiane G / P | AUC échantillon | AUC contrôle | Tiers bas : moy. R éch. / contrôle | Tiers milieu | Tiers haut | Tient ? |
|---|---|---|---|---|---|---|---|
| Dépassement de la bande à l’entrée (ATR) | +0.12 / +0.10 | 0.53 | 0.51 | +0.91 / -0.01 | +0.69 / -0.03 | +1.17 / +0.02 | — |
| Part de la bougie écoulée | +0.52 / +0.52 | 0.52 | 0.53 | +0.93 / -0.06 | +1.14 / +0.08 | +0.69 / -0.01 | — |
| Volume déjà fait / bougie moyenne | +1.29 / +1.15 | 0.56 | 0.55 | +0.76 / -0.07 | +1.09 / -0.10 | +0.92 / +0.18 | **oui** |
| Achats agressifs dans le sens du trade depuis l’ouverture | +0.55 / +0.54 | 0.51 | 0.49 | +0.46 / -0.06 | +1.37 / +0.06 | +0.94 / -0.00 | — |
| Achats agressifs dans le sens, 20 dernières min | +0.57 / +0.58 | 0.49 | 0.50 | +0.86 / +0.02 | +0.93 / -0.11 | +0.98 / +0.10 | — |
| Achats agressifs dans le sens, 6 bougies d’avant | +0.51 / +0.51 | 0.51 | 0.52 | +1.38 / -0.03 | +0.69 / -0.02 | +0.70 / +0.04 | — |
| BTC depuis l’ouverture, dans le sens du trade (%) | +1.11 / +0.67 | 0.56 | 0.58 | +0.90 / +0.04 | +1.06 / -0.09 | +0.72 / -0.01 | **oui** |
| BTC dans ses bandes, dans le sens du trade | +0.53 / +0.57 | 0.51 | 0.50 | +1.09 / -0.01 | +0.81 / +0.01 | +0.77 / -0.04 | — |
| Clôture de la bougie 5 min dans son range | +0.88 / +0.88 | 0.50 | 0.51 | +0.87 / -0.04 | +0.72 / +0.08 | +1.17 / -0.05 | — |
| Pic de volume 5 min | +2.47 / +2.09 | 0.55 | 0.51 | +0.53 / +0.05 | +1.32 / +0.01 | +0.91 / -0.05 | — |
| Distance à la bande à la clôture précédente (ATR) | +0.88 / +0.72 | 0.58 | 0.56 | +0.69 / +0.06 | +1.16 / -0.10 | +0.93 / +0.02 | **oui** |
| Taille de la bougie provisoire (ATR) | +1.63 / +1.47 | 0.59 | 0.58 | +0.67 / -0.13 | +1.30 / +0.14 | +0.79 / -0.00 | **oui** |
| Mèche contre le trade (part du range) | +0.04 / +0.04 | 0.53 | 0.48 | +1.03 / +0.01 | +0.83 / +0.17 | +0.90 / -0.19 | — |
| Chemin depuis l’ouverture (ATR) | +1.29 / +1.15 | 0.58 | 0.56 | +0.48 / +0.07 | +1.58 / -0.14 | +0.72 / +0.04 | **oui** |
| Distance du stop (ATR) | +2.02 / +1.87 | 0.58 | 0.58 | +0.53 / -0.14 | +1.43 / +0.12 | +0.81 / +0.01 | **oui** |
| Distance du stop (%) | +5.54 / +5.31 | 0.52 | 0.54 | +1.22 / +0.09 | +1.19 / -0.10 | +0.36 / -0.00 | — |
| Au-delà du plus haut/bas de 100 bougies (ATR) | +0.48 / +0.30 | 0.57 | 0.55 | +0.75 / -0.05 | +0.73 / +0.05 | +1.28 / -0.00 | **oui** |
| Mèches au-delà de la bande avant | +0.00 / +0.00 | 0.46 | 0.46 | +0.98 / +0.05 | +0.96 / -0.14 | +0.61 / +0.03 | — |
| Largeur des bandes (rang sur 250 bougies) | +0.18 / +0.23 | 0.46 | 0.48 | +1.25 / +0.03 | +1.01 / +0.08 | +0.49 / -0.11 | — |
| Volatilité / sa moyenne 100 bougies | +0.96 / +0.94 | 0.54 | 0.53 | +1.03 / -0.05 | +1.06 / +0.09 | +0.68 / -0.05 | — |
| Distance à l’EMA 200 (ATR) | +4.65 / +4.28 | 0.53 | 0.53 | +0.88 / -0.11 | +0.83 / -0.04 | +1.05 / +0.16 | — |
| Tendance 7 jours dans le sens du trade (%) | +7.52 / +8.52 | 0.45 | 0.46 | +1.19 / +0.36 | +1.10 / -0.20 | +0.48 / -0.12 | — |
| Élan des 15 dernières min (ATR) | +0.52 / +0.44 | 0.56 | 0.51 | +0.43 / +0.03 | +1.13 / +0.05 | +1.21 / -0.08 | non (contrôle) |
| Heure UTC | +13.00 / +14.00 | 0.50 | 0.52 | +0.62 / -0.15 | +1.70 / +0.09 | +0.54 / +0.11 | — |
| Week-end | +0.00 / +0.00 | 0.48 | 0.49 | +0.93 / -0.05 | — / — | +0.91 / +0.19 | — |
| Rang de la crypto | +15.00 / +16.00 | 0.47 | 0.50 | +0.96 / +0.02 | +0.81 / -0.05 | +1.00 / +0.03 | — |

### 4. Les constats qui tiennent sur le contrôle : stables d’une année à l’autre ?

Écart de moyenne par trade entre le **meilleur** et le **pire** tiers (seuils de l’échantillon), sur toute la population, année par année. Positif = le constat va dans le bon sens cette année-là.

| Mesure | Bon côté | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années dans le bon sens |
|---|---|---|---|---|---|---|---|---|
| Distance du stop (ATR) | haut (> +2.18) | +0.16 | +0.61 | +0.11 | +0.21 | -0.17 | +0.15 | 5/6 |
| BTC depuis l’ouverture, dans le sens du trade (%) | haut (> +1.51) | +0.09 | -0.45 | +0.53 | -0.01 | -0.19 | -0.22 | 2/6 |
| Taille de la bougie provisoire (ATR) | haut (> +1.76) | +0.12 | +0.28 | +0.05 | +0.28 | -0.17 | +0.26 | 5/6 |
| Distance à la bande à la clôture précédente (ATR) | haut (> +1.06) | +0.09 | +0.12 | +0.04 | -0.05 | -0.84 | +0.91 | 4/6 |
| Chemin depuis l’ouverture (ATR) | haut (> +1.45) | +0.34 | +0.02 | +0.01 | +0.07 | -0.90 | +0.62 | 5/6 |
| Au-delà du plus haut/bas de 100 bougies (ATR) | haut (> +0.64) | +0.49 | +0.39 | -0.10 | -0.13 | -0.13 | +0.02 | 3/6 |
| Volume déjà fait / bougie moyenne | haut (> +1.51) | +0.40 | +0.03 | +0.04 | +0.23 | +0.19 | +0.63 | 6/6 |

### 5. Premier chiffrage des pistes de gestion (trade par trade)

Mêmes signaux, R en unités de risque, **sans portefeuille et sans ré-entrée** : c’est un tri, pas un test. Total R sur les 200 gagnants, les 200 perdants, le contrôle, puis toute la population par année.

| Variante | 200 gagnants | 200 perdants | Échantillon | Contrôle | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > entrée tôt |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Entrée tôt, gestion actuelle | +568 | -199 | +369 | -8 | +122 | +87 | +69 | -18 | -10 | +110 | — |
| Bot actuel : entrée à la clôture seulement (0 si pas confirmé) | +152 | -35 | +118 | +86 | +26 | +40 | +45 | +35 | -14 | +73 | 1/6 |
| Entrée tôt + sortie à la clôture si non confirmé | +201 | -70 | +131 | -67 | -28 | +7 | +27 | +15 | -29 | +71 | 1/6 |
| Entrée tôt + sortie dès une clôture 5 min revenue dans la bande | +165 | -77 | +87 | -111 | +59 | +23 | -23 | -23 | -41 | -18 | 0/6 |
| Entrée tôt + sortie dès une clôture 5 min sous le niveau de bande vu à l’entrée | +150 | -73 | +77 | -104 | +68 | +28 | -35 | -21 | -39 | -28 | 0/6 |
| Entrée tôt, stop sur la bande − 0,25 ATR | +481 | -252 | +229 | -534 | +238 | -168 | -160 | +11 | -251 | +25 | 2/6 |
| Moitié tôt + moitié à la clôture si confirmé | +360 | -117 | +243 | +39 | +74 | +63 | +57 | +9 | -12 | +91 | 1/6 |

### 6. Deuxième tour : règles tirées du diagnostic

Seuils ronds fixés avant ce calcul. Toujours trade par trade (sans portefeuille ni ré-entrée), sur **toute** la population 2020-2025. « E » = filtre à l’entrée (sinon on attend la clôture comme le bot) ; « M » = gestion à la clôture de la bougie d’entrée. Comparaison avec l’entrée tôt sans règle.

| Règle | Trades | Moy. R | Total R | Contrôle seul | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > entrée tôt | Années > bot (clôture) | BTC + top 10 | n° 11-30 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Entrée tôt, gestion actuelle | 2644 | +0.14 | +361 | -8 | +122 | +87 | +69 | -18 | -10 | +110 | — | 5/6 | +144 | +217 |
| Bot actuel (clôture seulement) | 686 | +0.30 | +204 | +86 | +26 | +40 | +45 | +35 | -14 | +73 | 1/6 | — | +53 | +151 |
| M1 à la clôture : sortie si refus « mèche » | 2644 | +0.12 | +324 | -32 | +102 | +71 | +51 | -10 | +9 | +101 | 2/6 | 5/6 | +129 | +195 |
| M2 à la clôture : sortie si refus « mèche » ou fausse cassure | 2644 | +0.06 | +158 | -77 | +28 | +64 | +22 | +13 | -41 | +73 | 1/6 | 3/6 | +18 | +140 |
| M3 à la clôture : sortie si le trade est à −0,5 R ou pire | 2644 | +0.13 | +356 | +15 | +113 | +79 | +69 | -13 | -2 | +110 | 3/6 | 5/6 | +142 | +214 |
| E1 tôt seulement si volume déjà ≥ 1,5 bougie moyenne (sinon clôture) | 1272 | +0.29 | +372 | +153 | +90 | +46 | +60 | +39 | +23 | +114 | 3/6 | 6/6 | +134 | +238 ✓ |
| E2 tôt seulement si tendance 7 j dans le sens ≤ 5 % (sinon clôture) | 1211 | +0.37 | +449 | +245 | +109 | +44 | +72 | +44 | +84 | +96 | 3/6 | 6/6 | +151 ✓ | +298 ✓ |
| E3 tôt seulement si bougie provisoire ≥ 1,5 ATR (sinon clôture) | 1756 | +0.21 | +377 | +104 | +94 | +101 | +66 | +23 | -35 | +128 | 3/6 | 4/6 | +80 | +297 ✓ |

## Stratégie 1h

Population : **1162 trades entrés tôt** en 2020-2025 (32 % gagnants, moyenne **+0.21 R**, total +243 R). Échantillon : 200 gagnants (moyenne +2.81 R) + 200 perdants (moyenne -0.99 R). Contrôle : 762 trades.

### 1. Diagnostic des 400 trades

| Type | Échantillon | Moyenne (R) | Part dans toute la population 2020-2025 | Détail |
|---|---|---|---|---|
| G1 confirmé à la clôture — gros gain | 20 | +9.11 | 3 % (moy. +7.94) | ≥ 3 R 20 |
| G2 confirmé à la clôture — gain < 3 R | 46 | +1.48 | 7 % (moy. +1.41) |  |
| G3 refusé à la clôture | 94 | +2.37 | 15 % (moy. +2.43) | bougie trop grande 56, mèche 24, volume extrême 12, pas franche 2 |
| G4 gagnant malgré une fausse cassure à la clôture | 40 | +2.25 | 8 % (moy. +2.36) |  |
| P4 fausse cassure sans départ | 65 | -1.00 | 21 % (moy. -0.98) | < 0,5 R 65 |
| P5 refusé à la clôture | 83 | -0.95 | 28 % (moy. -0.97) | bougie trop grande 38, mèche 31, pas franche 11, volume extrême 3 |
| P6 confirmé — ≥ 1 R atteint puis rendu | 17 | -1.04 | 6 % (moy. -0.92) |  |
| P7 confirmé à la clôture puis perdu sans jamais décoller | 35 | -1.03 | 12 % (moy. -1.01) |  |

### 2. Trajectoire après l’entrée (échantillon)

| Mesure | 200 gagnants | 200 perdants | Contrôle gagnants | Contrôle perdants |
|---|---|---|---|---|
| Stoppé dans la bougie d’entrée | 0 % | 0 % | 0 % | 0 % |
| Clôture de la bougie revenue dans la bande (fausse cassure) | 20 % | 33 % | 29 % | 32 % |
| Bougie confirmée à la clôture (tous filtres) | 33 % | 26 % | 26 % | 27 % |
| Une clôture 5 min revient dans la bande provisoire avant la clôture | 33 % | 42 % | 36 % | 43 % |
| … dans les 15 premières minutes | 28 % | 34 % | 33 % | 37 % |
| Une clôture 5 min revient sous le niveau de bande vu à l’entrée | 33 % | 43 % | 38 % | 44 % |
| MFE 15 premières min ≥ 0,5 R | 6 % | 3 % | 7 % | 5 % |
| MAE 15 premières min ≥ 0,5 R | 1 % | 2 % | 1 % | 2 % |
| À la clôture de la bougie : trade ≥ 0 R | 56 % | 39 % | 45 % | 38 % |
| À la clôture de la bougie : trade ≤ −0,5 R | 0 % | 1 % | 1 % | 1 % |
| MFE totale ≥ 1 R | 98 % | 34 % | 99 % | 36 % |
| MFE totale ≥ 2 R | 78 % | 12 % | 80 % | 11 % |

Médianes, gagnants / perdants : MFE dans la bougie d’entrée +0.11 / +0.10 R ; MAE dans la bougie +0.10 / +0.15 R ; position à la clôture +0.01 / -0.05 R.

### 3. Ce qu’on savait au moment d’entrer : qu’est-ce qui sépare gagnants et perdants ?

AUC = probabilité qu’un gagnant tiré au hasard ait une valeur plus haute qu’un perdant (0,50 = aucune séparation ; > 0,55 ou < 0,45 = un début de signal). Tiers calculés sur l’échantillon, puis appliqués tels quels au contrôle. « Moy. R » = moyenne par trade de tous les trades du tiers.

| Mesure | Médiane G / P | AUC échantillon | AUC contrôle | Tiers bas : moy. R éch. / contrôle | Tiers milieu | Tiers haut | Tient ? |
|---|---|---|---|---|---|---|---|
| Dépassement de la bande à l’entrée (ATR) | +0.36 / +0.38 | 0.48 | 0.50 | +1.21 / -0.25 | +0.95 / -0.10 | +0.58 / -0.14 | — |
| Part de la bougie écoulée | +0.67 / +0.67 | 0.51 | 0.53 | +0.59 / -0.26 | +1.44 / -0.03 | +0.94 / -0.10 | — |
| Volume déjà fait / bougie moyenne | +2.35 / +2.35 | 0.52 | 0.45 | +0.66 / -0.07 | +0.80 / -0.01 | +1.27 / -0.40 | — |
| Achats agressifs dans le sens du trade depuis l’ouverture | +0.56 / +0.55 | 0.53 | 0.51 | +0.45 / -0.25 | +1.12 / -0.10 | +1.17 / -0.14 | — |
| Achats agressifs dans le sens, 20 dernières min | +0.55 / +0.56 | 0.50 | 0.52 | +0.85 / -0.18 | +0.59 / -0.18 | +1.29 / -0.12 | — |
| Achats agressifs dans le sens, 6 bougies d’avant | +0.53 / +0.52 | 0.54 | 0.48 | +0.74 / -0.24 | +1.26 / -0.02 | +0.74 / -0.23 | — |
| BTC depuis l’ouverture, dans le sens du trade (%) | +0.49 / +0.39 | 0.54 | 0.57 | +0.87 / -0.33 | +1.37 / +0.11 | +0.42 / -0.16 | — |
| BTC dans ses bandes, dans le sens du trade | +0.50 / +0.56 | 0.46 | 0.52 | +1.43 / -0.31 | +0.57 / -0.10 | +0.66 / -0.06 | — |
| Clôture de la bougie 5 min dans son range | +0.81 / +0.80 | 0.49 | 0.50 | +0.86 / -0.23 | +1.12 / -0.04 | +0.76 / -0.21 | — |
| Pic de volume 5 min | +1.83 / +1.79 | 0.51 | 0.51 | +1.07 / -0.09 | +0.75 / -0.16 | +0.92 / -0.23 | — |
| Distance à la bande à la clôture précédente (ATR) | +1.02 / +0.87 | 0.56 | 0.53 | +0.52 / -0.13 | +0.75 / -0.26 | +1.47 / -0.07 | non (contrôle) |
| Taille de la bougie provisoire (ATR) | +2.01 / +1.95 | 0.55 | 0.54 | +0.68 / -0.16 | +1.00 / -0.12 | +1.07 / -0.20 | — |
| Mèche contre le trade (part du range) | +0.10 / +0.11 | 0.48 | 0.48 | +0.95 / -0.13 | +0.60 / -0.01 | +1.19 / -0.33 | — |
| Chemin depuis l’ouverture (ATR) | +1.57 / +1.49 | 0.54 | 0.53 | +0.64 / -0.33 | +1.30 / -0.02 | +0.80 / -0.09 | — |
| Distance du stop (ATR) | +3.77 / +3.68 | 0.55 | 0.54 | +0.68 / -0.19 | +1.34 / -0.11 | +0.71 / -0.17 | **oui** |
| Distance du stop (%) | +6.44 / +5.97 | 0.52 | 0.46 | +1.51 / +0.09 | +0.89 / -0.26 | +0.33 / -0.32 | — |
| Au-delà du plus haut/bas de 100 bougies (ATR) | +1.04 / +0.96 | 0.53 | 0.53 | +1.14 / -0.22 | +0.65 / -0.10 | +0.95 / -0.14 | — |
| Mèches au-delà de la bande avant | +0.00 / +0.00 | 0.45 | 0.51 | +1.07 / -0.22 | +0.95 / -0.19 | +0.24 / +0.10 | non (contrôle) |
| Largeur des bandes (rang sur 250 bougies) | +0.20 / +0.25 | 0.48 | 0.49 | +1.29 / -0.16 | +0.86 / -0.12 | +0.59 / -0.20 | — |
| Volatilité / sa moyenne 100 bougies | +1.20 / +1.16 | 0.53 | 0.52 | +0.94 / -0.11 | +1.17 / -0.11 | +0.63 / -0.25 | — |
| Distance à l’EMA 200 (ATR) | +6.33 / +6.30 | 0.49 | 0.48 | +1.35 / -0.06 | +0.76 / -0.34 | +0.62 / -0.08 | — |
| Tendance 7 jours dans le sens du trade (%) | +8.73 / +10.64 | 0.44 | 0.42 | +1.50 / +0.19 | +0.82 / -0.41 | +0.41 / -0.23 | **oui** |
| Élan des 15 dernières min (ATR) | +0.85 / +0.78 | 0.53 | 0.55 | +1.46 / -0.14 | +0.30 / -0.13 | +0.97 / -0.20 | — |
| Heure UTC | +13.00 / +13.00 | 0.49 | 0.51 | +0.62 / -0.14 | +1.15 / -0.18 | +0.95 / -0.16 | — |
| Week-end | +0.00 / +0.00 | 0.49 | 0.50 | +0.76 / -0.19 | — / — | +1.39 / -0.03 | — |
| Rang de la crypto | +15.00 / +16.00 | 0.50 | 0.45 | +0.91 / +0.16 | +0.82 / -0.38 | +1.05 / -0.26 | — |

### 4. Les constats qui tiennent sur le contrôle : stables d’une année à l’autre ?

Écart de moyenne par trade entre le **meilleur** et le **pire** tiers (seuils de l’échantillon), sur toute la population, année par année. Positif = le constat va dans le bon sens cette année-là.

| Mesure | Bon côté | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années dans le bon sens |
|---|---|---|---|---|---|---|---|---|
| Tendance 7 jours dans le sens du trade (%) | bas (≤ +6.74) | +0.05 | +0.22 | +1.94 | +0.59 | +0.97 | +0.49 | 6/6 |
| Distance du stop (ATR) | haut (> +3.89) | -0.47 | +0.31 | +0.17 | +0.50 | -0.22 | +0.09 | 4/6 |

### 5. Premier chiffrage des pistes de gestion (trade par trade)

Mêmes signaux, R en unités de risque, **sans portefeuille et sans ré-entrée** : c’est un tri, pas un test. Total R sur les 200 gagnants, les 200 perdants, le contrôle, puis toute la population par année.

| Variante | 200 gagnants | 200 perdants | Échantillon | Contrôle | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > entrée tôt |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Entrée tôt, gestion actuelle | +563 | -198 | +365 | -121 | +41 | +3 | +92 | +66 | +7 | +34 | — |
| Bot actuel : entrée à la clôture seulement (0 si pas confirmé) | +237 | -54 | +184 | -27 | +22 | +3 | +80 | +15 | +4 | +33 | 1/6 |
| Entrée tôt + sortie à la clôture si non confirmé | +251 | -73 | +178 | -66 | +17 | -7 | +75 | +6 | -2 | +23 | 0/6 |
| Entrée tôt + sortie dès une clôture 5 min revenue dans la bande | +370 | -132 | +239 | -80 | +29 | +22 | +87 | +36 | -8 | -6 | 1/6 |
| Entrée tôt + sortie dès une clôture 5 min sous le niveau de bande vu à l’entrée | +370 | -131 | +239 | -81 | +29 | +23 | +87 | +35 | -9 | -7 | 1/6 |
| Entrée tôt, stop sur la bande − 0,25 ATR | +409 | -263 | +146 | -360 | +2 | -112 | +45 | +22 | -77 | -94 | 0/6 |
| Moitié tôt + moitié à la clôture si confirmé | +400 | -126 | +274 | -74 | +31 | +3 | +86 | +40 | +5 | +33 | 1/6 |

### 6. Deuxième tour : règles tirées du diagnostic

Seuils ronds fixés avant ce calcul. Toujours trade par trade (sans portefeuille ni ré-entrée), sur **toute** la population 2020-2025. « E » = filtre à l’entrée (sinon on attend la clôture comme le bot) ; « M » = gestion à la clôture de la bougie d’entrée. Comparaison avec l’entrée tôt sans règle.

| Règle | Trades | Moy. R | Total R | Contrôle seul | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | Années > entrée tôt | Années > bot (clôture) | BTC + top 10 | n° 11-30 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Entrée tôt, gestion actuelle | 1162 | +0.21 | +243 | -121 | +41 | +3 | +92 | +66 | +7 | +34 | — | 5/6 | +132 | +112 |
| Bot actuel (clôture seulement) | 320 | +0.49 | +156 | -27 | +22 | +3 | +80 | +15 | +4 | +33 | 1/6 | — | +76 | +81 |
| M1 à la clôture : sortie si refus « mèche » | 1162 | +0.18 | +206 | -129 | +40 | -25 | +88 | +75 | +6 | +22 | 1/6 | 4/6 | +134 ✓ | +72 |
| M2 à la clôture : sortie si refus « mèche » ou fausse cassure | 1162 | +0.13 | +149 | -132 | +24 | -11 | +86 | +39 | -5 | +16 | 0/6 | 3/6 | +121 | +28 |
| M3 à la clôture : sortie si le trade est à −0,5 R ou pire | 1162 | +0.21 | +244 | -121 | +41 | +3 | +92 | +64 | +8 | +35 | 5/6 | 5/6 | +129 | +114 ✓ |
| E1 tôt seulement si volume déjà ≥ 1,5 bougie moyenne (sinon clôture) | 1162 | +0.21 | +243 | -121 | +41 | +3 | +92 | +66 | +7 | +34 | 0/6 | 5/6 | +132 | +112 |
| E2 tôt seulement si tendance 7 j dans le sens ≤ 5 % (sinon clôture) | 489 | +0.54 | +263 | +16 | +48 | +5 | +86 | +65 | +32 | +27 | 3/6 | 5/6 | +126 | +137 ✓ |
| E3 tôt seulement si bougie provisoire ≥ 1,5 ATR (sinon clôture) | 1019 | +0.28 | +287 | -73 | +49 | +14 | +107 | +83 | -3 | +37 | 5/6 | 5/6 | +129 | +158 ✓ |

