# Test à l'aveugle n° 2 : hausse ou baisse, sans « médian » (100 nouvelles touches, 2024-2025)

Protocole figé avant la première image : `TEST_AVEUGLE_15M_BINAIRE_PROTOCOLE.md`. Les 100 paris et leurs hypothèses : `TEST_AVEUGLE_15M_BINAIRE_PARIS.md`. Images : `test_aveugle_15m_binaire/coupe_NNN.jpg` (avant) et `revele_NNN.jpg` (après). Notes au fil des lots : `test_aveugle_15m_binaire/lecons_en_cours.md`. Juste avant ce test, l'hypothèse « purge éclair » a été testée et rejetée (`PURGE_ECLAIR_15M.md`).

## En bref

- **Scénario juste : 50 sur 100, soit exactement le hasard** (50 %). L'intervalle de confiance à 95 % va de 40 à 60 %. Annoncer « baisse » à chaque fois aurait fait mieux : 58 sur 100, car la baisse est sortie 58 fois.
- **Trades : 47 gagnants sur 100, −0,20 R en moyenne** après frais (−20 R au total). Le même trade joué à l'envers aurait fait −0,14 R. Mes choix de sens n'apportent rien ; les frais font la perte.
- **Trois façons de décider, aucune ne bat nettement le hasard :**

| Méthode (fixée d'avance pour chaque bloc) | Paris | Justes | R moyen |
|---|---|---|---|
| Lecture libre + tendance 15 min (n° 1-20) | 20 | 10 (50 %) | −0,33 |
| « Hausse par défaut » (n° 21-40) | 20 | 7 (35 %) | −0,46 |
| **Suivre la 4h : hausse si la 4h est au-dessus de son EMA 200, baisse sinon** (n° 41-100) | 60 | **33 (55 %)** | **−0,07** |

- **La seule piste, faible : suivre la 4h.** C'est la seule méthode au-dessus de 50 % (33/60), et elle perd presque rien après frais (−0,07 R). Mais 33 sur 60 arrive au hasard une fois sur quatre environ : ce n'est **pas une preuve**. Elle a l'avantage d'être une règle calculable, donc testable sur les ~50 000 touches de 2024-2025 et les ~100 000 de 2020-2023 en quelques minutes.

## Ce que montrent les deux tests à l'aveugle ensemble

| | Test n° 1 (3 issues) | Test n° 2 (2 issues) |
|---|---|---|
| Hasard | 33 % | 50 % |
| Mon score | 34 % | 50 % |
| Règle bête « toujours l'issue la plus fréquente » | 38 % (baisse) | 58 % (baisse) |
| R moyen de mes trades | −0,16 | −0,20 |
| Mes trades à l'envers | −0,18 | −0,14 |

Sur 200 situations, avec tous les indicateurs du terminal sous les yeux, ma lecture fait exactement le hasard, deux fois. Les règles que je tirais de 5 à 20 cas changeaient sans cesse et n'ont jamais tenu. Ce résultat confirme la leçon 11 du skill et l'ancien test à l'aveugle en 4h (17/40).

## Limites

- 100 paris ne permettent de détecter qu'un écart d'environ 10 points avec le hasard.
- Dates reconnues et signalées dans les hypothèses : n° 12-13 (avril 2024), 28 (5 août 2024), 51 (février 2025), 92 (10 octobre 2025). La règle 4h ou d'exception donnait le même pari ; les retirer ne change pas la conclusion (48/95).
- Plusieurs cas tombent à la même heure (lots de début 2025, n° 51-60) : ils comptent comme un seul pari sur le marché.

## Suite proposée

Tester **« suivre la 4h » comme règle chiffrée** sur toutes les premières touches : direction = sens de la 4h par rapport à son EMA 200, trade ±2,5 ATR sur 24 h, frais OKX. Sélection sur 2020-2023, validation sur 2024-2025 (sans ces 100 cas), avec un protocole figé avant. C'est la seule chose qui sort de ces 200 images. Rien ne garantit qu'elle tienne, car le filtre EMA 200 est déjà dans le bot 4h et n'a jamais suffi en 15 min (`STRATEGIE_15M.md`).
