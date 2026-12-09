# 一刀 — paquet CrazyGames

| Fichier | Rôle |
|---|---|
| `itto-crazygames.zip` | **à envoyer** sur CrazyGames (1 Mo ; `index.html` à la racine + `fonts/`) |
| `dist/` | le même contenu, décompressé |
| `covers/` | couvertures 1920×1080, 800×1200, 800×800 |
| `tools/build.py` | régénère `dist/index.html` depuis `tools/itto_45_002.source.html` |
| `tools/covers.js` | régénère les couvertures |

Pour une nouvelle version du jeu : remplacer `tools/itto_45_002.source.html`,
lancer `python3 tools/build.py`, puis refaire le zip (`cd dist && zip -r ../itto-crazygames.zip index.html fonts`).
Le build échoue exprès si un des motifs patchés a disparu du source.

## Ce que le build change par rapport à votre fichier
- **Polices** Google (appels externes interdits) → sous-ensembles woff2 embarqués (270 Ko).
- **SDK CrazyGames v3** : `init`, `loadingStart/Stop`, `gameplayStart/Stop` (route/village/champ = jeu ;
  titre, cinématiques, atelier, pub, onglet masqué = arrêt), `happytime` à chaque succession,
  pub *midgame* aux coupures naturelles (arrivée au village, fin de cinématique de zone) avec
  garde-fou ≥ 150 s après le lancement et ≥ 4 min entre deux pubs ; jeu et son en pause pendant la pub.
- **Sauvegarde** : via `SDK.data` (sync cloud si connecté), repli `localStorage`. Un compte « Ronin »
  est créé d'office : plus besoin de la barre de comptes (cachée, comme téléchargement/import de code).
- **Retirés** : mode admin (hash, Ctrl+Maj+A, triple-clic), capture vidéo, plein écran maison (CrazyGames a le sien).
- **Mise en page** : plus de page qui défile ; la scène occupe toute la hauteur disponible, bestiaire
  et lignée deviennent des panneaux (boutons BESTIAIRE / LIGNÉE), le son passe en pastille ♪ en haut à droite.
  Sur mobile portrait : HUD sombre « encre », grand sceau FRAPPER sous le pouce (vibration à chaque coup), bouton d'action collé en bas au village. Portrait : scène plein écran zoomée sur le combat (caméra qui suit le personnage au village), HUD en haut, sceau FRAPPER en bas. 10 mon de départ pour une partie neuve. Paysage téléphone : scène plein cadre, HUD et gros bouton FRAPPER posés dessus. Portrait : les cinématiques passent en plein écran, couchées d'un quart de tour. Testé en 1280×720, 1024×576, 390×844, 360×740, 320×568 et 800×380 (paysage).
- **Bouton 導 GUIDE** (ou touche `G`) : panneau en 5 onglets — **Automatisation** (dégâts auto/s, meilleur rapport
  prix/dégâts, Bannière, puits, rizières, lignée ; avertit que les alliés se dispersent à la succession),
  **Acheter** (tout ce que vendent forge, auberge, armurerie, ferme, avec « manque X 銭 »), **Prochaines étapes**
  (prochain achat par boutique, région, gardien, temple), **Où aller**, **Les bases**. Se met à jour en direct. Le bouton clignote tant qu'il n'a pas été ouvert.
- **Portrait, panneaux peints sur la toile** (forge/auberge/armurerie, arbre de la Voie, plan du champ) : la scène passe en plein écran couchée d'un quart de tour pour rester lisible et cliquable (✕ en bas à droite, ou la touche Échap). Un bouton **道 VOIE** (avec le nombre de points à poser) remplace le médaillon quand la scène est zoomée.
- **術 Arts du sanctuaire** (nouveau lieu du village, à gauche de la forge) : cinq améliorations d'automatisation *événementielles*, peintes à l'encre dans le style du jeu — **矢 Pluie de flèches** (8 s, une rangée d'archers sur la crête), **龍 Souffle du dragon** (15 s, un dragon d'encre souffle sa flamme), **雷 Foudre de Raijin** (12 s, le dieu bat ses tambours, trois éclairs), **風 Lames du tengu** (10 s, un tengu plonge et tranche), **月 Lune écarlate** (30 s, les âmes reviennent mordre). Chacune vaut un pourcentage de ta puissance (dégâts auto + 3 frappes/s) par rang, se déclenche dès qu'un ennemi est rejoint, se transmet à l'héritier, se tait pendant les passages de gardien. Une pastille par art (cooldown en anneau) s'affiche sur la scène. Code : `tools/rituels.js`, injecté par le build (le source d'origine n'est pas modifié). Le guide les décrit.
- **Correctif** : le trait de lignée « Souffle long » (alliés ×1,12) n'était lu nulle part dans le jeu d'origine ; il agit désormais.
- Audit du code : voir `AUDIT.md`.

## Non vérifié ici (à faire dans l'outil de test de CrazyGames)
- Le vrai SDK : mon environnement ne peut pas joindre `sdk.crazygames.com`. J'ai testé avec une maquette
  qui reproduit l'API (init, data, ad, game) : sauvegarde/rechargement, pub + pause, gameplayStart/Stop OK.
  Utilisez le **QA Tool / Preview** de CrazyGames avant de publier.
- Le jeu est **100 % en français**. Les joueurs CrazyGames sont surtout anglophones : prévoir une
  version EN si vous visez de bons chiffres (c'est un chantier de traduction, pas de build).
- Réseau lent / vieux téléphones : la toile monte jusqu'à 3× la résolution (RES.max=3) ; à surveiller.

## Formulaire de soumission (suggestion)
- Titre : *Itto — Chronique d'une lame* · Catégorie : Idle / Clicker · Mobile : oui · Langue : français
- Description : « Un ronin, un sabre, une route d'encre. Frappe, forge ta lame, vaincs les gardiens
  et transmets ton sabre de génération en génération dans ce jeu de progression à l'encre de Chine. »
