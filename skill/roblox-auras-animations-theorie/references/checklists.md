# Checklists qualité et boucle d'autocritique

À passer **avant** de montrer un résultat, puis à reprendre après chaque retour de l'utilisateur. Chaque case vient
d'une règle des références ; le numéro de section renvoie au fichier qui l'explique.

## A. Tout effet visuel
- [ ] Le rôle est nommé (base, ultime, aura, buff, pickup) et la taille est choisie pour la distance de vue. (vfx §1)
- [ ] Une palette fermée d'environ cinq couleurs, rien en dehors. (vfx §2)
- [ ] À chaque image : encre sombre saturée (pas grise) + corps de couleur + cœur blanc **fin** + au plus un accent.
      (vfx §3)
- [ ] Le blanc n'est jamais un disque plein ; pas trois lueurs additives superposées. (vfx §3)
- [ ] `Brightness` choisi en regardant le `BloomEffect` du lieu. (vfx §4)
- [ ] Chaque couche a une orientation voulue ; les sprites plats ont `Speed` 0,001. (vfx §5)
- [ ] Les couches meurent à des moments différents ; l'intensité ne remonte pas. (vfx §6)
- [ ] Pas de couches simultanées sans raison : cause et effet décalés de 0,025-0,05 s. (vfx §6)
- [ ] Les durées sont courtes (flash 0,03-0,15 s, croissants 0,15-0,4 s, fumée 1-3 s). (vfx §6)
- [ ] Aucune texture intégrée laissée comme décor final (bouche-trous). (vfx §8)
- [ ] Trails et Beams ont une texture (bande verticale). (vfx §8-9)
- [ ] Vérifié **à la distance et à la hauteur de caméra du jeu**, pas seulement en gros plan. (vfx §1, §9)
- [ ] Budget : émetteurs comptés, pas d'overdraw massif, pas de propriétés modifiées à chaque image. (vfx §10)

## B. Aura
- [ ] Identité = une forme + un mouvement + un rythme (pas juste une couleur). (auras §3)
- [ ] Construite petite d'abord, puis moyenne, puis grande, chaque couche vérifiée. (auras §2)
- [ ] Vue **de face ET de dos** ; cape, ailes, couronne vérifiées de dos. (auras §2)
- [ ] Le corps reste lisible : pas de nappe translucide dessus, `Highlight` en contour seulement. (auras §1, §4)
- [ ] Éléments au sol très transparents (≈ 0,45-0,7) ; éléments verticaux qui s'effacent vers le haut. (auras §2)
- [ ] Persistant : débit faible (3-8/s par couche), ≈ 15 particules vivantes, Attachments (pas de soudures). (auras §1,
      §4, §6)
- [ ] Un curseur d'intensité 0-1 pilote tout ; les paliers n'ajoutent pas de couches. (auras §5)
- [ ] Sommeil au-delà de 160 studs, réveil en dessous de 136 ; rien au-delà de ≈ 140 studs pour un kit client.
      (auras §1, §6)
- [ ] Nettoyage en une liste ; état répliqué par attributs pour les arrivants tardifs. (auras §6)
- [ ] Mains : particules ≥ 0,9, ZOffset 1, débit ≥ 15/s. (auras §11)
- [ ] Néon : teintes plus profondes que la palette finale. (auras §11)
- [ ] Au plus **un** élément d'environnement croissant ; chaque couche ajoutée en réduit une autre. (auras §8)
- [ ] Galerie des variantes côte à côte : chacune se reconnaît de loin. (auras §2)
- [ ] Modèle de Parts : détecteur de pièces détachées passé (skill `roblox-modeles-3d`) ; flottants voulus marqués
      `Flottant = true`.

## C. Animation d'attaque
- [ ] Le tableau de frames est écrit : démarrage / frappe / récupération / annulation. (anim §2)
- [ ] Quelque chose bouge dès la frame 0-1 ; anticipation 2-6 frames (léger) ou 6-15 (lourd). (anim §3)
- [ ] La direction du coup est évidente dès l'anticipation. (anim §3)
- [ ] La frappe dure 1-3 frames avec intermédiaires denses (0,035-0,045 s) ; arrive à pleine vitesse. (anim §4-5)
- [ ] Les grands arcs ont une clé au milieu ; aucune rotation de 175° ou plus entre deux clés. (anim §5, §13)
- [ ] Silhouette lisible de face, trois quarts et profil. (anim §6)
- [ ] Pieds plantés ne glissent pas ; racine pas plus bas que `y = -1` à l'échelle 1 ; pas de pied dans le sol.
      (anim §6)
- [ ] `Hit` sur la frame exacte du contact ; `TrailOn`/`TrailOff` autour ; fenêtre d'annulation marquée. (anim §7, §9)
- [ ] Trail seulement si l'arc fait moins de ≈ 120° ; sinon croissant dessiné ; `Trail:Clear()` avant d'activer.
      (anim §4)
- [ ] Hit-stop prévu **à l'exécution** (30-60 ms léger, 80-150 ms lourd), jamais cuit dans le clip. (anim §8)
- [ ] La dernière pose est proche du repos de la classe (≤ 75° par articulation de bras). (anim §9)
- [ ] Boucle : première frame répétée à la fin. Pas de mouvement de racine dans le clip. (anim §13)
- [ ] Combo / répétitions : chaque temps plus grand, plus rapide, différent ; finisher bras haut, tranchant en avant,
      sur la frame de contact. (anim §10)

## D. Synchronisation VFX ↔ animation
- [ ] Les effets sur le corps suivent les marqueurs (temps de piste). (anim §11)
- [ ] Les effets programmés à l'avance utilisent l'horloge murale et un **jeton d'annulation**. (anim §11)
- [ ] Les temps programmés sont divisés par la vitesse de lecture. (anim §7, §11)
- [ ] Le serveur décide et valide, les clients dessinent ; le dégât n'attend jamais un effet. (SKILL.md)
- [ ] Une seule piste écoutée par marqueur (pas de double tir). (anim §7)

## E. Boucle d'autocritique (à répéter jusqu'à ce qu'il n'y ait plus de défaut visible)
1. **Regarder** : vue d'ensemble, puis chaque partie de près, sous plusieurs angles (dos compris), puis à la distance
   de jeu, puis en mouvement.
2. **Lister ce qui est faible** par catégorie : lisibilité, couleur, proportions, ce qui masque le joueur, ce qui ne
   se voit pas, timing.
3. **Corriger une chose à la fois**, recapturer, comparer avant/après.
4. **Mesurer** : images/s, nombre d'émetteurs, de pièces, de particules vivantes ; prévoir une version mobile.
5. **Retirer avant d'ajouter** : tout ajout doit en supprimer ou en réduire un autre.
6. **Demander le regard de l'utilisateur** à pleine vitesse, puis **écrire ses retours dans `LESSONS.md`**.

## F. Honnêteté sur ce qui a été vérifié
À la fin d'un travail, dire clairement : ce qui a été **vu** (capture, planche de poses), ce qui a été **calculé** ou
**lu**, et ce qui reste **non testé** (par exemple un `.rbxmx` jamais importé dans Studio, un effet jamais regardé en
Play). Ne jamais présenter un résultat non vu comme vérifié.
