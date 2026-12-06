---
name: roblox-auras-animations-theorie
description: Socle théorique pour concevoir des auras (effets persistants sur un personnage) et des animations d'attaque (R15, KeyframeSequence, VFX synchronisés) dans Roblox. Contient les principes mesurés de couleur, de valeur, de luminosité, de couches, de timing, l'anatomie d'une attaque (anticipation, frappe, récupération), le format des fichiers d'animation, les budgets de performance et les checklists qualité. Utiliser ce skill dès qu'il s'agit de réfléchir, planifier, critiquer ou expliquer une aura, un VFX de combat, une animation d'attaque ou de dash, un ultime, un éveil ou une transformation, même si l'utilisateur dit seulement « fais-moi une aura », « une attaque style anime », « pourquoi mon effet est moche » ou « analyse cette animation ». C'est un skill de THÉORIE, qui explique le pourquoi et fixe les repères chiffrés. Pour fabriquer des modèles de Parts ou contrôler les pièces détachées, il se combine avec le skill roblox-modeles-3d.
---

# Auras et animations d'attaque Roblox : la théorie

Ce skill est la **première étape** d'un apprentissage en trois temps :
1. **Théorie** (ce skill) : comprendre comment les effets et animations de qualité sont construits.
2. **Pratique** (skill suivant) : créer des auras et animations de zéro, avec retour de l'utilisateur.
3. **Reproduction** (skill encore après) : reproduire des références trouvées sur le web.

Les retours de l'utilisateur pendant les étapes 2 et 3 s'écrivent dans `LESSONS.md` : ce fichier **gagne sur
tout le reste** quand il contredit une référence.

**État actuel** : trois exercices de pratique ont été faits, tous livrés en `.rbxlx` :
- un atelier original (15/20) ;
- un sabreur inspiré de Maître Yi Calligraphe (18/20) ;
- des coups de poing de base de MMO, inspirés de Sett.

`LESSONS.md` contient les retours et `references/methodes-eprouvees.md` les méthodes qui ont marché.

## Comment lire ce skill
Les chiffres viennent de sources dont la fiabilité diffère. Chaque référence les étiquette ainsi :
- **(mesuré)** : relevé sur des effets ou clips publiés, ou sur une production réelle ;
- **(vérifié)** : testé dans Studio par l'auteur de la source ;
- **(règle)** : pratique courante, à ajuster à l'œil ;
- **(à vérifier)** : affirmation d'une source que je n'ai pas encore testée moi-même. À confirmer en pratique.

## Les idées à retenir avant tout (sept de lecture, trois de pratique)
1. **Une identité, ce n'est pas une couleur.** Une aura ou une attaque se reconnaît à sa **forme**, son
   **mouvement** et son **rythme**. La couleur vient après. (réf. SIX, `auras.md`)
2. **Palette fermée.** Environ cinq couleurs, rien en dehors. Une étincelle orange dans un effet violet passe pour
   une erreur. (mesuré, `vfx-principes.md`)
3. **La valeur avant la teinte.** Le clair ne se lit que sur du plus sombre : toujours une couche d'encre foncée
   saturée, un corps de couleur, un cœur blanc **fin** (jamais un disque blanc plein). (mesuré)
4. **L'intensité ne fait que descendre.** On tire l'effet une fois, les éléments meurent à des moments différents,
   et l'ordre de disparition crée la progression. Rien ne se rallume à la fin. (mesuré)
5. **Le personnage doit rester lisible.** Une aura n'est jamais un voile qui teinte ou cache le corps. Bord et
   mouvement autour du corps, pas dessus. (règle, confirmé par trois sources)
6. **Chaque répétition est plus grande, plus vive et visiblement différente.** Et chaque couche ajoutée en
   remplace ou en réduit une autre : on perd des points à empiler. (mesuré : 8,1 puis 7,7 sur un test aveugle)
7. **L'effet suit le marqueur de l'animation, pas une minuterie.** Le serveur décide, les clients dessinent.
   (règle, confirmé par quatre sources)

Et trois idées apprises en pratique (`LESSONS.md`) :
8. **La traînée et la touche sont calculées depuis le mouvement.** On échantillonne le clip (60 Hz) avec la même
   FK et la même IK que le corps : l'arc dessiné et la zone de coup ne peuvent plus être décalés de l'animation.
9. **Un combo est une phrase.** Des temps courts, une respiration, UN temps fort. Le temps fort a une tenue
   d'élan, un arrêt sur image 7 à 8 fois celui d'un jab, un court ralenti, une fin de geste tenue et des effets qui
   restent. Sinon le rythme est monotone.
10. **Le poids vient du temps et de la cible**, surtout pour les coups qu'on répète : arrêt sur image, réaction
    propre à chaque coup (ressort amorti), recul, états qui durent (à terre, à genou). Les effets restent fins et
    jamais en aplat.

## Index des références (charger ce dont la tâche a besoin)
| Fichier | À lire quand |
|---|---|
| `references/vfx-principes.md` | **Toujours** : but de l'effet, couleur, valeur, luminosité et bloom, couches, orientation des sprites, durées, courbe d'intensité |
| `references/auras.md` | Toute aura, bouclier, statut, charge, éveil : recettes, couches « petite puis grande », budgets, pièges |
| `references/animation-attaques.md` | Toute animation d'attaque, dash, combo, ultime : anatomie, frames, easing, marqueurs, hit-stop, trails |
| `references/formats-et-pipeline.md` | Lire, produire ou importer un `.rbxmx` d'animation, un flipbook, un preset ; publier ; priorités |
| `references/methodes-eprouvees.md` | **Toute pratique** : contrôle sans Studio, rig maison, IK des poings, **lame dirigée (épée, dagues)**, traversée / pas de l'ombre, traînée échantillonnée, portée, réactions, enchaînements, phrasé du rythme, effets sans aplat |
| `references/checklists.md` | Avant de montrer un résultat : checklists VFX, aura, animation et boucle d'autocritique |
| `references/auto-evaluation.md` | S'entraîner : questions-réponses pour vérifier que la théorie est acquise |
| `references/sources-et-licences.md` | Où retrouver chaque idée dans les dépôts, et ce qu'on a le droit de réutiliser |
| `LESSONS.md` | **Toujours en premier** dès qu'il contient des retours de l'utilisateur |

## Deux familles de méthodes, à arbitrer
Les sources se divisent en deux écoles, et elles ne s'opposent pas : elles se complètent.

| | Géométrie (Parts, adornments, meshes) | Particules (ParticleEmitter, Beam, Trail) |
|---|---|---|
| Source | Skill `roblox-modeles-3d` (auras SIX) | `roblox-vfx` (roclicks, adnvli), vault LihFolk |
| Fort pour | Sceaux au sol, couronnes, halos, orbites, ailes, formes signature qu'on veut **nettes** | Énergie, fumée, feu, étincelles, impacts, tout ce qui est **vaporeux ou bref** |
| Coût | Nombre de pièces (≈ 1 400 pièces pour 6 auras pleines mesurées à 60 i/s) | Nombre d'émetteurs et surface couverte (overdraw) |
| Danger | Pièces détachées, masque le joueur | Particules cachées dans la main, effets plats |

**Règle d'arbitrage :** la **silhouette signature** (sceau, couronne, aile, forme géante) en géométrie ;
**l'énergie qui bouge dessus** en particules. Ne jamais faire de la fumée ou du feu avec des boules de Parts.

## Déroulé de réflexion pour une demande d'aura
1. **Nommer le rôle** : aura de base permanente, aura rare, éveil, charge d'ultime, statut. Cela fixe taille, durée,
   densité. Une aura permanente est petite, steady et économe ; un éveil est mis en scène.
2. **Fixer l'identité** : une forme, un mouvement, un rythme (exemples dans `auras.md`).
3. **Choisir la palette** (≈ 5 couleurs) et la répartition de valeur (encre / corps / cœur / accent).
4. **Planifier les couches** par taille : petite (au corps), moyenne (orbites), grande (sol et forme géante).
5. **Décider ce qui est persistant** (débit faible, attaché au corps) et ce qui est ponctuel (éveil, changement
   d'état).
6. **Budgéter** (particules vivantes, émetteurs, pièces, distance de sommeil).
7. **Prévoir la vérification** (angles, lumière de test, distance de jeu) avant de construire.

## Déroulé de réflexion pour une demande d'animation d'attaque
1. **Nommer le coup** : léger, lourd, finisher, dash, projectile, ultime. Cela fixe la durée et les frames.
2. **Écrire le tableau de frames** (démarrage, frappe, récupération, fenêtre d'annulation) **avant** les poses.
3. **Poser les clés** : silhouette lisible, direction du coup évidente dès l'anticipation.
4. **Choisir l'espacement** (easing) segment par segment : lent pour l'anticipation, très rapide pour la frappe.
5. **Placer les marqueurs** : `Hit`, `TrailOn`/`TrailOff`, `ComboWindow`, marqueurs d'effets.
6. **Synchroniser les VFX** sur les marqueurs et prévoir le hit-stop à l'exécution. La traînée et la touche sont
   calculées depuis le clip échantillonné (`methodes-eprouvees.md` §5).
7. **Écrire la phrase du combo** : où sont les temps courts, où respire-t-on, quel est LE temps fort. Les tenues
   et les paliers d'arrêt sur image sont fixés là (`methodes-eprouvees.md` §9).
8. **Vérifier** : planches de poses, trajectoire du point qui frappe, journal des touches et des écarts, rendu de
   profil, pieds au sol, boucle.

## Limites honnêtes de ce skill
- Au départ, c'était une **synthèse de lecture**. Trois exercices de pratique ont depuis été faits et notés par
  l'utilisateur, mais **toujours hors Studio** : simulateur d'API, planches de poses et rendus de contrôle. Le vrai
  rendu (bloom, lumière, images par seconde, ressenti du rythme) n'a pas encore été vu. Les points **(à vérifier)**
  restants sont listés dans `LESSONS.md`.
- Les réglages « style anime » (impact frames, lignes de vitesse, ultimes) sont en partie **ma synthèse** à partir de
  principes généraux et de packs observés : c'est signalé dans les références. Ils seront testés et corrigés avec
  tes retours.
- Les sources utilisent des outils (MCP Studio, Blender, scripts Python) que je n'ai pas tous dans cet environnement.
  Les **principes** se transposent ; les **outils**, non.

## Crédits
Beaucoup de chiffres viennent des notes du vault **LihFolk Vault V2** (CC BY 4.0, https://github.com/lihfolk-cy/v2-vault),
des skills `roblox-vfx` de roclicks et adnvli (MIT, adaptés de Roqer), de `roblox-suite` de nonlooped (MIT), d'EasyVFX
(MIT) et de ton skill `roblox-modeles-3d`. Détail et licences : `references/sources-et-licences.md`.
