# Sources, où retrouver chaque idée, et licences

Les dépôts ont été clonés dans `/home/claude/repos/` (et `/home/claude/EasyVFX`) le 5 déc. 2026. Ce skill est une
**synthèse rédigée avec mes mots** ; les chiffres sont des faits relevés par les sources, pas du texte copié.

## Attribution (obligatoire)
Les notes du vault LihFolk sont sous **CC BY 4.0** : crédit « **LihFolk Vault V2** »
(https://github.com/lihfolk-cy/v2-vault), licence https://creativecommons.org/licenses/by/4.0/. Les chiffres de
ce skill tirés de ces notes (valeurs de combat, auras, escalade, lisibilité, hit-stop, trois horloges) lui sont
attribués. Les compétences `roblox-vfx` de roclicks et adnvli sont adaptées du travail de Roqer (MIT, TabooHarmony).

## Carte : idée → fichier source
| Idée | Où la relire |
|---|---|
| Couleur, valeur, bloom, couches, timing, durées | `zriptic_roclicks-skills/roblox-vfx/references/vfx-design.md` (copie : `adnvli_vfxskill/references/`) |
| Squelettes de couches, propriétés, budgets, boucle de vérification | `…/references/vfx-craft.md` |
| Projectiles, slashes, beams, trails, orbes, sceaux | `…/references/vfx-motion.md` |
| Textures et flipbooks dessinés | `…/references/vfx-textures.md`, `vfx-rendered-flipbooks.md` |
| Formes en mesh (croissants, anneaux, dômes) | `…/references/vfx-mesh-shapes.md` |
| Caméra, FOV, flou, impact frames, cratères | `…/references/vfx-camera-world.md` |
| Reproduire un clip de référence | `…/references/vfx-reference.md` et `…/scripts/clip_frames.py` |
| Module d'émission, build par étapes, capture | `…/templates/Emit.luau`, `Build.luau`, `Capture.luau`, `Shapes.luau` |
| Référence complète des ParticleEmitter, flipbooks, formes | `nonlooped_roblox-suite/roblox-vfx/references/` |
| Animation d'attaque (anatomie, hit-stop, marqueurs) | `lihfolk-cy_v2-vault/LihFolk Vault V2/08 Animation/03 Authoring/Combat Animation Craft.md` |
| Timing / espacement / frames | `…/08 Animation/03 Authoring/Timing Spacing and Frame Charts.md`, `Spec-Driven Move Authoring.md` |
| Combos, spins, finishers | `…/08 Animation/03 Authoring/Spin and Whole-Body Rotation Moves.md`, `…/07 Lighting VFX and Audio/Escalation and Grandeur Without Clutter.md` |
| VFX ↔ animation, trois horloges | `…/08 Animation/05 Systems/VFX Timing with Animation.md`, `Hit Reactions Stagger and Hit-Stop.md` |
| Ultimes, charges, caméra | `…/08 Animation/05 Systems/Cinematic Ultimates.md`, `Stance and Charge Moves.md`, `Camera Shake and Camera FX.md` |
| Auras, boucliers, statuts | `…/07 Lighting VFX and Audio/Auras, Shields and Status Effects.md` |
| Lisibilité et valeur | `…/07 Lighting VFX and Audio/VFX Readability and Value - Lessons from Blind Reviews.md` |
| Recettes de slash (croissant, anneau) | `…/07 Lighting VFX and Audio/Slash VFX Recipes - Crescent and Ring.md` |
| Format et pipeline d'animation | `lihfolk_assets/LihFolk Asset Pack/Animations/PIPELINE.md`, `CATALOG.csv`, `*.json`, `*.rbxmx` |
| Format d'animation par script, recettes | `adnvli_vfxskill/references/character-animation.md` |
| Preset d'aura (données) | `EasyVFX/src/Plugin/Shared/Presets.luau` (`power_aura`) |
| Méthode des auras en Parts, kit, détecteur de pièces | skill `roblox-modeles-3d` (`references/auras-vfx.md`, `scripts/`) |

## Notes que je n'ai PAS encore lues en entier (à lire pendant la pratique)
`Cinematic Ultimates`, `Stance and Charge Moves`, `Spin and Whole-Body Rotation Moves`, `Weapon Swing Design`,
`Human Swing Biomechanics`, `Blade Grip and Wrist Limits`, `Camera Shake and Camera FX`, `Slash VFX Recipes`,
`Mesh VFX Packs Built in Blender`, `Elemental VFX Kits`, `vfx-textures.md`, `vfx-mesh-shapes.md`,
`vfx-camera-world.md`, `vfx-reference.md`. Ce skill les mentionne ; il ne les résume pas encore.

## Licences, dépôt par dépôt (à respecter)
| Dépôt | Licence | Ce que cela change |
|---|---|---|
| `VuxSussy/EasyVFX` | MIT | réutilisable ; vérifier les licences des assets tiers dans `pack/cc0`, `meshes`, `textures` |
| `zriptic/roclicks-skills`, `adnvli/vfxskill`, `nonlooped/roblox-suite`, `TabooHarmony/roblox-brain`, `themwsama/Particle-UI-Module` | MIT | réutilisable avec la mention de licence |
| `S4US/Roqer` | AGPL-3.0 (dépôt) ; les skills seraient MIT d'après roclicks (`LICENSE-ROQER-SKILLS.txt`) | **ne pas copier de code** de l'application ; s'inspirer des idées ; vérifier avant toute reprise |
| `SyphoDev-yt/roblox-ai-skills` | licence gratuite maison | usage libre dans ses projets ; ne pas vendre ni mettre dans un bundle payant ; si partagé gratuitement, créditer la chaîne |
| `lihfolk-cy/v2-vault` (notes, scripts) | CC BY 4.0 | partager et adapter avec **crédit « LihFolk Vault V2 »** |
| LihFolk Asset Pack (animations, VFX, modèles) | tous droits réservés sauf usage en jeu | usage et modification dans ses jeux, y compris commerciaux, upload **privé** sur Roblox ; **interdit** de vendre, redistribuer ou repackager, même modifié ; `Dataset/vfx` = étude seulement |

**Conséquence pratique :** le zip de travail que je fournis est pour l'usage personnel de l'utilisateur. Il ne doit
pas être republié, ni mis dans une liste du Creator Store, ni vendu.

## Packs payants repérés (non téléchargés, non reproduits)
Packs d'auras, de VFX de combat et d'animations vendus sur BuiltByBit (prix de 1,99 $ à 30 $ environ). Ils servent
uniquement de **repères de ce que le marché propose**. Pas de copie, pas de contournement.
