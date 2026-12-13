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

