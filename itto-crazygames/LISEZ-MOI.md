# 一刀 — paquet CrazyGames

| Fichier | Rôle |
|---|---|
| `itto-crazygames.zip` | **à envoyer** sur CrazyGames (`index.html` à la racine + `fonts/` + `lang/`) |
| `dist/` | le même contenu, décompressé |
| `covers/` | couvertures 1920×1080, 800×1200, 800×800 |
| `tools/build.py` | régénère `dist/index.html` depuis `tools/itto_45_002.source.html` |
| `tools/covers.js` | régénère les couvertures |
| `tools/i18n/` | traductions : `fr.txt` (catalogue source), `en.txt`, `es.txt`… (une langue = un fichier), `runtime.js` (moteur) |
| `tools/fonts_extra.py` | génère les sous-ensembles de polices cyrillique / latin étendu / japonais |

Pour une nouvelle version du jeu : remplacer `tools/itto_45_002.source.html`,
lancer `python3 tools/build.py`, puis refaire le zip (`cd dist && zip -qr ../itto-crazygames.zip index.html fonts lang`).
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
- **🌐 11 langues** : français, English, Español, Português (BR), Русский, Deutsch, Türkçe, Polski, Italiano,
  Bahasa Indonesia, 日本語. Langue choisie au premier lancement d'après `?lang=xx`, le choix mémorisé,
  la langue du joueur donnée par le SDK CrazyGames (`user.systemInfo.locale`), puis `navigator.languages`
  (repli : anglais). Le globe 🌐 (à côté du ♪) change de langue et recharge la partie (la sauvegarde est faite avant).
  Les traductions sont chargées à la demande (`dist/lang/xx.js`, ~30 Ko chacune) : le français n'en charge aucune.
  **Fonctionnement** : la phrase française est la clé ; `tools/i18n/runtime.js` intercepte l'affichage
  (`fillText`, `textContent`, `innerHTML`, `title`…) et remplace par la traduction ; les phrases à nombres
  (`{0}`) et les pluriels (`[0:|s]`, `[0:un|deux-quatre|cinq+]` en russe/polonais) sont gérés.
  Si une phrase manque dans une langue, c'est le français qui s'affiche (jamais de trou).
  **Ajouter ou corriger une langue** : éditer `tools/i18n/<code>.txt` (lignes `0001|texte`, mêmes numéros que `fr.txt`,
  ne pas renuméroter `fr.txt` — ajouter les nouvelles clés à la fin), puis `python3 tools/build.py` : le build
  vérifie les numéros, les `{n}` et les balises HTML. `?i18n=log` dans l'URL liste dans la console (`I18N_MISS`)
  les textes encore en français.
  **Polices** : les polices de base (Shippori Mincho / Zen Kaku Gothic New) n'ont ni cyrillique, ni latin étendu
  (polonais/turc), ni les kanji des traductions japonaises. `tools/fonts_extra.py` ajoute des sous-ensembles
  (`dist/fonts/x-*.woff2`) déclarés avec `unicode-range` : seule la langue qui en a besoin les télécharge
  (français : ~15 Ko, anglais/allemand/russe… : 20–30 Ko, japonais : ~410 Ko).
- **Phrases retirées ou corrigées** : suppression des phrases d'ambiance sans effet ni information (les « Tu reprends
  la route. », « Tu remontes au village. », « Tu descends aux champs. », « Te voilà devant … », « Tu es entré dans … »,
  « Quelque chose t'observe … », « Un sabre, une route, et personne pour t'attendre. », « Tes alliés tiennent la route
  pendant que tu marches. », « Tu ressors par le torii. La poussière, encore. », « Tu déroules le plan sur le piquet. »),
  des infobulles décoratives des 35 pièces d'apparence, et de la phrase répétée du teinturier. Corrigés :
  les libellés de la ferme qui affichaient `CH_pas`/`CH_terre`, le texte du brocanteur (« Vous… »/« Tu… » mélangés),
  trois accents manquants dans les dons, le pluriel de « point » dans le bandeau de la Voie.

## Non vérifié ici (à faire dans l'outil de test de CrazyGames)
- Le vrai SDK : mon environnement ne peut pas joindre `sdk.crazygames.com`. J'ai testé avec une maquette
  qui reproduit l'API (init, data, ad, game) : sauvegarde/rechargement, pub + pause, gameplayStart/Stop OK.
  Utilisez le **QA Tool / Preview** de CrazyGames avant de publier.
- Les traductions (hors français) ont été rédigées sans relecteur natif : quelques tournures peuvent sonner
  « traduites ». Les corrections se font directement dans `tools/i18n/<code>.txt`.
- Rendu des langues testé sur navigateur de bureau et en émulation mobile (portrait/paysage) ; pas sur vrais téléphones.
- CrazyGames ne traduit pas automatiquement les jeux à ma connaissance (non vérifié dans leur documentation) :
  la langue est à la charge du jeu, d'où le sélecteur et la détection de la langue du joueur.
- Réseau lent / vieux téléphones : la toile monte jusqu'à 3× la résolution (RES.max=3) ; à surveiller.

## Formulaire de soumission (suggestion)
- Titre : *Itto — Chronique d'une lame* · Catégorie : Idle / Clicker · Mobile : oui · Langues : fr, en, es, pt, ru, de, tr, pl, it, id, ja
- Description : « Un ronin, un sabre, une route d'encre. Frappe, forge ta lame, vaincs les gardiens
  et transmets ton sabre de génération en génération dans ce jeu de progression à l'encre de Chine. »
