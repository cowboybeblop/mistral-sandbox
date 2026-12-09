# Audit du code — Itto (v45_002)

Méthode : ESLint (no-undef, redéclarations, variables mortes), recoupement des `id` DOM, de l'arbre de voie,
des drapeaux `AMEL`, des clés de `S` ; puis tests Playwright qui pilotent le jeu (achats des 15 améliorations
dans les 3 boutiques, ferme, 6 régions, tous les modes d'écran, succession, sauvegarde + rechargement,
mises en page 320–1280 px et paysage). **0 erreur JavaScript** au cours des tests.

## Tout est bien connecté
- Chaque `id` lu par le JS existe dans le HTML.
- Les 12 nœuds de l'arbre et tous les drapeaux d'amélioration (`dc, mc, red, soin, dp, mg, pv, pvm`) sont consommés.
- Les achats modifient bien dégâts/s (0 → 1790), dégâts par frappe, garde max ; l'usure et la reforge fonctionnent.
- Les gardiens tués le restent ; la succession donne l'honneur, remet à zéro la bourse d'alliés (à la fin de la cinématique) et conserve la lame.
- Sauvegarde : écriture, rechargement, passage par `SDK.data` : OK.

## Bug réel trouvé et corrigé (dans le build)
- **Trait « Souffle long » (alliés ×1,12) jamais appliqué** : `cumul("mp")` n'était lu nulle part. `dps()` le prend maintenant en compte (vérifié : ×1,120).

## À connaître (non modifié)
- **Voie 4 / 5** : un commentaire du source parle de succession « dès la quatrième » étape ; le temple exige en fait `gainRetraite() ≥ 1`, soit voie ≥ 5. Mourir donne déjà de l'honneur dès la voie 4.
- **6e région (la nuit du festival)** : aucun gardien (`GARDIENS` n'a pas d'entrée) ; la région se termine sans boss.
- **Rizières** : aucun but au-delà de vendre les gerbes — voulu.
- **Alliés et Bannière** (col. 1) sont remis à 0 à chaque succession ; la bourse, elle, passe à l'héritier. Le guide l'explique.
- `alerte`, `appelDit`, `avert70` sont utilisés mais absents de l'état initial de `S` : non restaurés au rechargement, sans conséquence (un avertissement peut se redire).
- Mode admin : `agirAdmin` utilise `e` non défini (4 `no-undef`) ; sans effet car l'admin est désactivé dans le build.
- 5 `no-func-assign` (`forme`, `ligne`, `tache`, `guerrier`, `dessinerEtre`) : enveloppes volontaires.
- ~44 variables/fonctions mortes (`teteProfil`, `abriHalte`, `etalHalte`, `musPhase`, `TICK`, `HALTES_ZONE`, `etpBoss`, `NG_HAUT/NG_BAS`, `RETOUR_CH`, `CH_LARG`, `FROID`, `R_BRUME`, `NOTO`, `TYPES`…) : inoffensives.

## Non testé
Le vrai SDK CrazyGames et de vrais téléphones (voir `LISEZ-MOI.md`).
