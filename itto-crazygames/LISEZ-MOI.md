# 一刀 — chronicle of a blade · paquet CrazyGames

| Chemin | Rôle |
|---|---|
| `itto-crazygames.zip` | **à envoyer** sur CrazyGames (tout à plat : `index.html`, les polices `*.woff2`, les langues `lang-xx.js` ; aucun dossier, car l'envoi peut aplatir les dossiers) |
| `dist/` | le même contenu, décompressé (ce que produit le build) |
| `src/` | **le code du jeu**, en fichiers thématiques : c'est ici qu'on modifie |
| `tools/build.py` | assemble `src/` → `dist/index.html` et `dist/lang-*.js` |
| `tools/fonts_extra.py` | régénère les sous-ensembles de polices des traductions |
| `tools/covers.js` | régénère les couvertures (`covers/`) |
| `archive/` | le fichier HTML d'origine, pour mémoire (le build ne s'en sert plus) |

## Construire

```
python3 tools/build.py                       # src/ → dist/
cd dist && zip -q ../itto-crazygames.zip index.html *.woff2 lang-*.js
```

Le build ne transforme pas le code : il recopie chaque fichier de `src/` à l'endroit où le gabarit
`src/index.html` écrit `@@include chemin`, injecte le catalogue de phrases, puis génère un paquet par
langue. Il s'arrête avec un message clair si une traduction est incohérente (numéro inconnu, `{n}`
absent de la clé, balises HTML différentes).

## Architecture

Le jeu est un seul script découpé en fichiers **dans l'ordre où ils s'exécutent** (l'ordre des
`@@include` de `src/index.html`). Toutes les déclarations de haut niveau partagent la même portée :
une fonction définie dans `figures/` est utilisable partout après.

```
src/
├── index.html         gabarit : <head>, HTML de l'interface, liste des inclusions
├── css/               polices · base · guide · crazygames · mobile-portrait · mobile-landscape
├── game/
│   ├── core/          canvas (toile, pinceaux) · save (sauvegarde) · state (état S, améliorations)
│   │                  loop (boucle 12 i/s, route) · start (branchements, reprise de partie)
│   ├── figures/       squelette, costumes, armes, gardiens, effets, archétypes, rendu au pinceau
│   ├── world/         décors : route, haltes, étapes, régions (rizières, col, bambous, camp, festival)
│   ├── enemies/       bestiaire dessiné
│   ├── combat/        frappes, arts du sanctuaire, équilibrage, troupe et ennemis, duel des gardiens
│   ├── audio/         sons, tambour, rythme des gardiens
│   ├── cinematics/    introduction, entrées de région, succession
│   ├── progress/      butin et lames, bestiaire, arbre et jauge de la Voie
│   ├── village/       village, déplacements, boutiques
│   ├── farm/          le champ (bassins, eau, riz)
│   └── ui/            interface HTML, didacticiel, réglages du son, atelier d'apparence
├── ui/guide.js        le panneau 導 GUIDE
├── platform/boot.js   CrazyGames : SDK, stockage, chargement, pubs, mise en page mobile, langues
└── i18n/              runtime.js (moteur) · en.txt (catalogue source) · fr.txt, de.txt… (traductions)
```

### Faire un patch
1. Trouver le fichier par thème (prix d'une amélioration : `game/core/state.js` ; une halte :
   `game/world/stations.js` ; le texte d'un bouton : `src/index.html`).
2. Modifier, lancer `python3 tools/build.py`, puis ouvrir `dist/` via un petit serveur
   (`cd dist && python3 -m http.server`) : en `file://` le navigateur bloque les paquets de langue.
3. Une nouvelle phrase affichée doit entrer au catalogue (voir plus bas), sinon elle reste en anglais
   dans les autres langues. Avec `?i18n=log` dans l'URL, `I18N_MISS` (console) liste ce qui manque.

Les identifiants et les commentaires du code sont restés en français ; seuls les textes affichés
sont en anglais.

## Langues

L'**anglais est la langue native** : chaque phrase affichée est écrite en anglais dans le code et sert
de clé. Les 10 autres langues (français, español, português, русский, Deutsch, Türkçe, polski,
italiano, Bahasa Indonesia, 日本語) sont des paquets chargés à la demande (`dist/lang-xx.js`).

- **Phrase fixe** : écrite telle quelle dans le code (`note("Your blade is intact.")`). Le moteur
  intercepte l'affichage (`fillText`, `textContent`, `innerHTML`, `title`…) et la remplace.
- **Phrase variable** : `I18N.T("You sell {0} gilded [0:blade|blades] for {1} 銭.", n, prix)`.
  `{0}` est une valeur ; `[0:un|plusieurs]` un pluriel selon la valeur n° 0 (règles propres à chaque
  langue, trois formes en russe et polonais) ; `[0?oui|non]` dépend de la présence d'une valeur.
- **Catalogue** : `src/i18n/en.txt`, une ligne `0123|texte exact du code`. Les traductions reprennent
  les mêmes numéros dans `src/i18n/<code>.txt`. Nouvelle phrase : ajouter une ligne en fin de `en.txt`
  avec un numéro neuf, puis la traduire ailleurs (non traduite, elle s'affiche en anglais). Ne jamais
  renuméroter.
- **Ajouter une langue** : créer `src/i18n/<code>.txt`, ajouter le code et son nom à `LANGS` dans
  `src/i18n/runtime.js` (et sa règle de pluriel à `pidx` si elle diffère de l'anglais), relancer `fonts_extra.py` si l'alphabet change.
- **Choix de la langue** : `?lang=xx`, sinon le choix mémorisé, la langue donnée par le SDK
  CrazyGames, `navigator.languages`, et à défaut l'anglais. Le globe 🌐 change de langue (la partie est
  enregistrée puis la page rechargée).
- **Polices** : les polices de base n'ont ni cyrillique, ni latin étendu, ni les kanji des traductions
  japonaises. `python3 tools/fonts_extra.py <dossier des paquets fontsource>` régénère
  `dist/x-*.woff2` et `src/css/fonts-extra.css` ; seule la langue qui en a besoin les télécharge.

## Plateforme CrazyGames (`src/platform/boot.js`)
- **SDK v3** : `init`, `loadingStart/Stop`, `gameplayStart/Stop`, `happytime` à chaque succession.
- **Son coupé par CrazyGames** (`game.settings.muteAudio` et `addSettingsChangeListener`) : effets et
  tambours des gardiens se taisent, sans toucher au réglage du joueur.
- **Pubs** *midgame* aux coupures naturelles (arrivée au village, fin de cinématique de région), au plus
  tôt 150 s après le lancement et 4 min entre deux pubs ; jeu et son en pause pendant la pub.
- **Sauvegarde** : `SDK.data` (suivie d'un appareil à l'autre si le joueur est connecté à CrazyGames),
  sinon `localStorage`. Enregistrement automatique et à la fermeture de l'onglet. Le format n'a pas
  changé : les anciennes parties se rechargent (bestiaire compris, voir `BEST_FR` dans `game/core/save.js`).
- **Mise en page** : en portrait mobile, scène plein écran avec HUD posé dessus, grand sceau FRAPPER
  sous le pouce, cinématiques et panneaux peints couchés d'un quart de tour.

## Pubs récompensées, monde sans fin, classement
**Actuellement coupées** : `PUBS_RECOMPENSES=false` en tête de `src/game/core/state.js` (la monétisation
est désactivée en Basic Launch). Le passer à `true` pour le Full Launch rallume les offres de début et de
fin de vie, les pièces de prix de l'atelier et la ligne du guide ; rien d'autre à changer.

Toutes les pubs passent par `pubRecompense(ok,ko)` (`src/platform/boot.js`) : `SDK.ad.requestAd("rewarded")`,
le jeu et le son sont en pause pendant la pub. Hors CrazyGames (pas de SDK) la récompense est donnée
directement, pour tester. Le panneau des offres est dans `src/game/ui/offers.js` + `src/css/offers.css`.

- **Début de vie** (`offreDebut`) : une bénédiction au choix (×1,5 attaque, +100 garde, +3 points de
  Voie, pour cette vie) et/ou repartir au début d'une terre déjà franchie (record ≥ début de la terre).
- **Fin de vie** (`offreFin`) : se relever (garde pleine + bouclier qui absorbe tout sur l'étape en
  cours, une fois par vie, seulement en cas de mort) ou ×2 l'or gagné pendant cette vie.
- **Pièces de prix** : une par emplacement de l'atelier (`pub:1` dans `src/game/ui/workshop.js`),
  dessins dans `src/game/figures/premium.js`.
- **Monde sans fin** (`src/game/world/endless.js`) après l'étape 165 : tuiles de 5 étapes tirées parmi
  les 6 terres (jamais deux fois la même), ennemis de toutes les terres, un maître toutes les 10 étapes
  (boss seul, ×2,5 PV). En plus de la croissance normale (×1,36 PV/étape) : +1,2 % PV et +0,8 % dégâts
  par étape au-delà de 165. Constantes `EXTRA_*` en tête du fichier.
- **Classement** (ennemis tués, `S.tuesTotal`) : envoyé à chaque fin de vie et tous les 100 ennemis
  via `scoreClassement`. **Inactif** tant que `LB_CLE` est vide : CrazyGames fournit (jeux invités)
  une clé et la méthode de chiffrement du score ; la brancher dans `lbChiffrer` (`boot.js`).

## Retiré lors de la refonte
Mode admin et réglages d'équilibrage, comptes multiples cachés et import/export de code, capture
vidéo, plein écran maison (CrazyGames fournit le sien), planche de poses, ancien moteur de figures,
et une vingtaine de déclarations jamais utilisées. Rien de tout cela n'était accessible au joueur.

## Non vérifié ici (à faire dans l'outil de test de CrazyGames)
- Le vrai SDK : testé avec une maquette de l'API. Utilisez le **QA Tool / Preview** de CrazyGames.
- Les traductions n'ont pas eu de relecteur natif ; les corriger dans `src/i18n/<code>.txt`.
- Rendu testé sur navigateur de bureau et en émulation mobile, pas sur de vrais téléphones.

## Formulaire de soumission (suggestion)
- Titre : *Itto — Chronicle of a Blade* · Catégorie : Idle / Clicker · Mobile : oui ·
  Langues : en, fr, es, pt, ru, de, tr, pl, it, id, ja
- Description : « A ronin, a sword, a road of ink. Strike, forge your blade, defeat the guardians and
  hand your sword down from generation to generation in this ink-wash progression game. »
