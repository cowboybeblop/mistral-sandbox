# Test à l'aveugle : 100 touches de la bande basse en 15 min, coupées au moment du contact

Protocole figé avant la première image : `TEST_AVEUGLE_15M_PROTOCOLE.md`. Les 100 paris, avec leurs hypothèses écrites avant chaque révélation : `TEST_AVEUGLE_15M_PARIS.md`. Images : `test_aveugle_15m/coupe_NNN.jpg` (ce que j'ai vu) et `revele_NNN.jpg` (la suite, avec le trade). Notes prises au fil des lots : `test_aveugle_15m/lecons_en_cours.md`. Scripts : `study/test_aveugle_15m.js` (images, suite scellée) et `study/test_aveugle_reveal.js` (révélation par lots de 5, comptes).

## En bref

- **Scénario juste : 34 sur 100, soit 34 %.** Le hasard vaut 33 %. L'intervalle de confiance à 95 % va de 25 à 44 %, et la probabilité de faire au moins aussi bien en tirant au hasard est de 48 %. **Ma lecture des graphiques ne bat pas le hasard.** Elle fait même moins bien qu'une règle bête, « toujours annoncer la baisse », qui aurait eu 38 sur 100.
- **Trade gagnant : 43 sur 100.** Résultat moyen **−0,16 R** par trade après frais (−16,2 R au total). **Le même trade joué à l'envers aurait fait −0,18 R** : mes choix de sens ne valent pas mieux qu'une pièce. La différence entre −0,16 et 0 vient des frais.
- **Scénario juste ET trade gagnant : 29 sur 100**, sous les 33 % fixés comme seuil.
- **Apprendre au fil des images n'a pas aidé.** Scénario juste par quart : 10/25, 7/25, 12/25, puis 5/25. Chaque « leçon » tirée de 3 à 5 cas s'est effondrée sur les suivants. Exemples : « compression → baisse », « médian quand la bande monte vers le prix », « acheter plus bas », « baisse par défaut ».
- **Une seule observation résiste, sur très peu de cas.** Les **purges éclair** sont des chutes de plus de ~1,7 ATR en moins de 10 minutes, quand BTC ne chute pas en même temps. Elles ont fini en hausse 6 fois sur 9 (3 observées avant la règle, puis 3 hausses sur 6 paris). Les 6 trades associés ont fait +0,70 R en moyenne. C'est une **hypothèse à tester**, pas un résultat : 9 cas choisis à l'œil, dont un à une date dont je me souvenais (n° 68).

**Conclusion pour le bot 15 min.** À l'œil, avec tous les indicateurs du terminal sous les yeux, on ne sait pas dire ce que fera le prix après une touche de la bande basse. On le confirme maintenant de trois façons :
- les 103 080 touches de la série 1 (aucun indicateur ne prédit le gain) ;
- le test à l'aveugle de 2026 sur les mouvements 4h (17 sur 40) ;
- ce test (34 sur 100).

## Détail

| | Paris | Justes | Taux |
|---|---|---|---|
| Annoncé « baisse » | 64 | 23 | 36 % (la baisse arrive 38 % du temps) |
| Annoncé « médian » | 29 | 7 | **24 %**, pire que le hasard |
| Annoncé « hausse » | 7 | 4 | 57 % (presque toutes des purges éclair) |

Issues réelles sur les 100 cas (2024-2025) : baisse 38, hausse 33, médian 29. La calibration sur 2020-2023 donnait 34 / 36 / 31 : le hasard à 33 % était bien posé.

| Trades | Nombre | Gagnants | R moyen |
|---|---|---|---|
| Ventes au contact (stop +2 ATR, objectif −2,5 ATR en général) | 64 | 30 | −0,18 |
| Achats, surtout des ordres limites | 36 | 13 | −0,12 (7 jamais exécutés) |
| Témoin : achat au contact ±1,5 ATR | 100 | — | −0,37 |
| Témoin : chacun de mes trades à l'envers | 100 | — | −0,18 |

## Ce que j'ai appris en route, et pourquoi ça n'a pas tenu

1. **Au moment du contact, la bougie continue souvent à descendre** : l'achat témoin a été stoppé 10 fois sur 10 sur les deux premiers lots. Sur les 100 cas, la baisse n'est pourtant arrivée que 38 % du temps : ce n'était qu'une série.
2. **J'ai fortement surestimé le scénario médian**, surtout le week-end et quand les bandes sont étroites : 7 justes sur 29. Une compression ne dit pas que le prix va rester calme.
3. **Mes règles changeaient tous les 5 à 10 paris** (voir `lecons_en_cours.md`). C'est le symptôme classique : chercher un motif dans le bruit. C'est la leçon 11 du skill (« les yeux ne battent pas le hasard »), vérifiée une fois de plus.
4. **Risque de contamination signalé** : je reconnaissais certaines dates (19 avril 2024, 4 et 5 août 2024, 21 février 2025, 9 avril 2025, 22 mai 2025). J'ai parié sur le graphique et je l'ai écrit dans les hypothèses. Le seul pari où ce souvenir allait dans le sens de mon pari (n° 68) est juste. Le retirer ne change pas la conclusion (33/99).

## Suite possible

- **Tester l'hypothèse « purge éclair isolée → rachat » sur toutes les touches**, avec des données 1 minute et un protocole figé avant :
  - définition : corps ≥ 1,7 ATR en ≤ 10 minutes depuis l'ouverture de la bougie 15 min, BTC au-dessus de sa bande basse ;
  - trade : achat limite à −0,5 ATR, stop −2,5 ATR, objectif +2,5 ATR ;
  - périodes : sélection sur 2020-2023, validation sur 2024-2025 hors des 100 cas vus, test final sur 2026.
  
  C'est la seule piste qui sort de ce test. Le petit nombre de cas (9) peut l'expliquer à lui seul.
- Sinon, la conclusion de la série 1 tient : en 15 min, la touche de la bande basse ne donne pas d'avantage, ni aux indicateurs, ni à l'œil.
