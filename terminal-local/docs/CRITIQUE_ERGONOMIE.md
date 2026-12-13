# Critique ergonomique du terminal (point de vue trader pro)

Audit de `terminal-local/app` (V9), fait le 13/12/2026. Lecture du code (`index.html`, `style.css`, `app_*.js`, `nav.js`, `ui_float.js`, `app_keys.js`, `data.js`) et captures Chromium avec un faux Binance.

**Captures** : `/tmp/critique_ergo/` (1600×1000), `/tmp/critique_ergo/1366/` (portable 1366×768) et `/tmp/critique_ergo/1920/` (1920×1080).
- Fichiers `bot_*.png` : produits par `tests/ui_faux_binance.js`.
- Fichiers `0x_*.png` : visite de tous les onglets et panneaux.

**Limites** : le faux Binance ne simule que les bougies (REST + flux kline 1s). Carnet, trades, dérivés, options et macro ne reçoivent rien. Ces onglets sont donc jugés sur le code et sur leurs états vides ou d'erreur. Dans ma visite, le flux WebSocket est tombé à mi-parcours (artefact de mon script). Cela a montré comment l'interface se comporte quand la connexion est perdue.

---

## Verdict (5 lignes)

1. Le moteur est riche et honnête : analogues, validation hors échantillon, comparaison au hasard, journal détaillé du bot. Peu d'outils grand public en font autant.
2. L'interface est celle d'un laboratoire de recherche, pas d'un poste de trading. Par défaut, le graphique est saturé et illisible, et l'en-tête aligne 20 boutons sur deux lignes, même à 1920 px.
3. Il manque les réflexes de base d'un pro : alertes, watchlist ou recherche de symbole, outils de dessin, signal clair de données périmées.
4. Les chiffres et les heures sont incohérents : virgule ou point selon l'endroit, UTC partout sauf l'horloge du journal du bot, dates au format MM-JJ. Sur 8 h par jour, ce sont des erreurs de lecture garanties.
5. C'est utilisable aujourd'hui pour étudier et observer le bot sur un grand écran. Pour s'en servir en continu, il faut d'abord un sprint « hygiène » : défauts épurés, en-tête, hauteur, fraîcheur des données, formats. Ce sont surtout des efforts S/M.

## Points forts

- Thème sombre cohérent, de type TradingView. Chiffres en police à chasse fixe (`tabular-nums`) dans les tableaux.
- Navigation du graphique soignée (`nav.js`) :
  - zoom sous le curseur, Maj+molette pour défiler, double-clic pour recentrer ;
  - barre flottante Auto/Log/Plein écran ;
  - pas de vide à droite au-delà de 10 bougies.
- Raccourcis clavier existants et documentés (`?` / F1). Annuler/rétablir des réglages avec message (« Annulé : Fibonacci »).
- Fenêtres flottantes déplaçables, redimensionnables et réductibles, avec position mémorisée (`ui_float.js`). Largeur du dock réglable.
- Onglet Sources : vrai tableau de santé des API (état, latence, dernier appel, erreur). C'est rare et précieux.
- Bot :
  - le garde-fou et la comparaison au hasard sont expliqués en clair ;
  - « Effacer le journal » demande une confirmation en deux temps ;
  - la barre de position (stop → objectif) se lit d'un coup d'œil ;
  - le Web Worker garde la page fluide.
- Les replays (« Mouvements étudiés », « Fibos étudiés ») mettent la statistique dans le contexte du graphique. C'est une bonne idée.

---

## Problèmes

Effort : S = moins d'une demi-journée, M = 1 à 3 jours, L = plus d'une semaine.

### P1 : bloquant ou coûteux au quotidien

**P1-1. Graphique saturé par défaut**
- **Où** :
  - `app_core.js` `DEFAULTS` : 6 indicateurs dont le profil de volume, Fibonacci auto avec 4 jambes ;
  - `app_zones.js` `DEF` : FVG, OB, U, V et 5 familles de vagues actives, avec étiquettes ;
  - `app_proj.js` `DEF`.
- **Pourquoi ça gêne** : au premier lancement (capture `01_graphique.png`), les 200 dernières bougies sont recouvertes. On y trouve :
  - des bandes FVG et OB ;
  - le profil de volume ;
  - 4 jeux de niveaux Fibonacci avec leurs libellés ;
  - des étiquettes longues comme « Reprise en V (−7,4 ATR en 9, retour en 7) » qui se chevauchent.

  Autour du dernier prix, la zone que l'on regarde 95 % du temps, le texte est illisible. Le panneau Zones dit lui-même que ces détecteurs « n'ont montré aucun avantage net des frais », et pourtant ils sont tous actifs.
- **Correction** :
  - par défaut, n'afficher que les bougies, le volume et 2 EMA ; zones, vagues, V/U et Fibonacci désactivés ;
  - ajouter des préréglages en un clic : « Propre », « Structure », « Projection », « Bot » ;
  - étiquettes courtes (« V −7,4 ») avec le détail au survol, au plus 1 étiquette par type dans la zone visible ;
  - profil de volume limité à 15 % de la largeur et translucide sous les niveaux Fibonacci.
- **Effort** : S (défauts), M (préréglages et étiquettes).

**P1-2. En-tête surchargé, sur deux lignes, sans hiérarchie**
- **Où** : `index.html` `#top` (21 contrôles) et `style.css` `#top{flex-wrap:wrap}`.
- **Pourquoi ça gêne** :
  - 77 px de hauteur perdus, même à 1920 px (capture `1920/01_graphique.png`) ;
  - 4 paires de boutons redondantes « X / Masquer X » (indicateurs, Fibonacci, zones, prédiction) ;
  - les boutons propres au graphique restent visibles sur Options, Macro ou Sources, où ils n'ont aucun effet visible ;
  - « Mouvements étudiés » et « Fibos étudiés » (outils d'étude) ont le même poids visuel que le choix du timeframe ;
  - le prix, l'information la plus importante, est relégué au bord droit et passe à la ligne selon la largeur.
- **Correction** :
  - une seule ligne : symbole, marché, timeframes, prix et variation, état ;
  - une barre d'outils verticale à gauche du graphique, comme TradingView : indicateurs, Fibonacci, zones, projection, chaque bouton avec son œil de masquage intégré (clic = panneau, clic sur l'œil = masquer) ;
  - « Études » (mouvements, Fibos) et CSV dans un menu « ⋯ » ;
  - commandes propres au graphique masquées hors des onglets Graphique et Trade fictif.
- **Effort** : M.

**P1-3. Sur portable, l'axe du temps et le dernier volet sortent de l'écran**
- **Où** : `app_core.js` `rebuild()` : `#chart.style.minHeight = max(560, 420 + nSub*150)` ; `.chartCol{overflow-y:auto}`.
- **Pourquoi ça gêne** :
  - à 1366×768 avec 3 volets (RSI, MACD, Delta), le graphique fait 870 px pour 658 px disponibles (capture `1366/01_graphique.png`) ;
  - l'axe du temps et le volet Delta sont invisibles, il faut faire défiler la colonne ;
  - la barre de navigation flotte sur le MACD ;
  - chaque nouvel oscillateur aggrave le problème.

  Sur un poste de trading, le graphique doit toujours tenir dans l'écran.
- **Correction** :
  - hauteur = hauteur disponible (`height:100%`, pas de `min-height` calculée) ;
  - volets répartis par `setStretchFactor` : volet principal ≥ 55 %, oscillateurs compressibles ;
  - possibilité de replier un volet (double-clic sur son étiquette).
- **Effort** : S.

**P1-4. Aucune alerte**
- **Où** : nulle part. Aucune occurrence de `Notification`, `Audio` ou `alert` dans le code applicatif.
- **Pourquoi ça gêne** : un pro ne regarde pas l'écran en continu. Aujourd'hui, rien ne le prévient quand :
  - le prix franchit un niveau ;
  - le bot ouvre ou ferme une position, ou que son stop est déplacé ;
  - un gros trade ou une liquidation passe le seuil ;
  - le flux tombe.

  Le bot tourne « à l'aveugle » dès qu'on change d'onglet du navigateur.
- **Correction** :
  - un petit moteur d'alertes : prix au-dessus ou en dessous, % de variation sur N bougies, événements du bot (entrée, sortie, stop déplacé), déconnexion de plus de 5 s ;
  - sorties : Notification API, son court, titre d'onglet clignotant ;
  - liste des alertes dans le dock, persistée.

  La ligne horizontale de P1/manquant-3 doit pouvoir devenir une alerte d'un clic droit.
- **Effort** : M.

**P1-5. Données périmées et erreurs non signalées là où on les lit**
- **Où** :
  - `app_core.js` `startLive` / `renderTicker` ;
  - `data.js` : le chien de garde ne relance la connexion qu'après 20 s de silence ;
  - `app_tabs.js` `derTab`, `bookTab`.
- **Pourquoi ça gêne** :
  - quand le flux tombe (capture `09_survol.png`), le prix d'en-tête garde son style normal. Seul un petit badge « reconnexion… » change. En 1s, 20 s sans données passent inaperçues ;
  - dans Dérivés (capture `02_deriv.png`), les cartes affichent « — » et les graphiques sont vides, sans aucun message. Pour savoir pourquoi, il faut aller dans Sources, qui indique 17 sources sur 19 en échec ;
  - pendant ce temps, l'en-tête affiche « connecté » en vert ;
  - le carnet reste en « Carnet en synchronisation… » sans délai ni erreur (`02_book.png`).

  On risque de décider sur un prix figé.
- **Correction** :
  - âge du dernier tick à côté du prix (« 0,4 s ») ;
  - prix grisé et barré, plus un bandeau orange, au-delà de 3 × la durée de la bougie (minimum 3 s) ;
  - dans chaque carte ou graphique sans données, le message de la source (« Binance openInterestHist : HTTP 404, voir Sources ») ;
  - badge global « Sources 2/19 » cliquable, au lieu de « connecté » ;
  - chien de garde à 5 s en 1s/1m.
- **Effort** : S/M.

**P1-6. Chiffres et heures incohérents**
- **Où** :
  - axe des prix Lightweight Charts sans `priceFormatter` : « 55003.07 » alors que l'en-tête affiche « 55 003,1 » ;
  - `fmt.pct` dans `app_core.js` utilise `toFixed` : légende « (+0.08 %) » ;
  - `app_tabs.js` utilise `toFixed` : « 0.12 pb », « mark … funding 0.0100 % » ;
  - bot : « −0,016 % » (virgule) à côté de « −1.19 ATR » (point), « 4.0/s », « 62 % » en carte et « 61,7 % » dans le texte ;
  - heures : graphique et tableaux en UTC (`toISOString`), mais journal de position du bot en heure locale (`clock()` = `toLocaleTimeString`) ;
  - dates « 12-13 03:03 » au format MM-JJ, contre-intuitif en français.
- **Pourquoi ça gêne** : en hiver, l'heure de Paris a 1 h d'écart avec l'UTC (2 h en été). Le journal du bot et le graphique ne coïncident donc pas pour un utilisateur en France. Rapprocher un trade et une bougie devient une source d'erreur. Le mélange point/virgule ralentit la lecture et casse les copier-coller dans un tableur.
- **Correction** :
  - un seul module de format (`fmt`) utilisé partout, y compris dans le `priceFormatter` du graphique et dans le bot ;
  - un réglage « Fuseau : UTC / local » appliqué au graphique, aux tableaux et aux journaux, avec le fuseau toujours écrit (« 03:03 UTC ») ;
  - dates au format JJ/MM ou ISO complet ;
  - le même arrondi pour une même grandeur partout.
- **Effort** : S/M.

### P2 : gênant, à corriger rapidement

**P2-1. Étiquettes de volets empilées au premier affichage**
- **Où** : `app_core.js` `buildLabels` / `layoutLabels`.
- **Pourquoi** : au chargement, les noms RSI, MACD et Delta sont tous dessinés en haut à gauche, par-dessus la légende OHLC (texte « DAlta1a:2sss… » sur `01_graphique.png` et `1920/01_graphique.png`). Ils ne se placent correctement qu'après une interaction. La première impression est celle d'un affichage cassé.
- **Correction** : appeler `layoutLabels()` après le premier rendu (`requestAnimationFrame` + `ResizeObserver` sur chaque volet), ou ancrer les étiquettes dans le DOM de chaque volet (`pane.getHTMLElement()`).
- **Effort** : S.

**P2-2. L'encadré Fibonacci masque la zone utile**
- **Où** : `#fibbox` (`style.css`), opaque, en haut à droite.
- **Pourquoi** : il couvre les 60 à 80 dernières bougies et le haut de l'échelle des prix, là où le prix évolue.
- **Correction** : réduit par défaut (une ligne : « Fib ↓ 11 % · proche 0 ») et déplié au survol, ou intégré dans l'onglet « Infos » du dock.
- **Effort** : S.

**P2-3. Panneau Indicateurs peu utilisable**
- **Où** : `buildIndPanel` dans `app_core.js` ; capture `03_panneau_indicateurs.png`.
- **Pourquoi** :
  - paramètres cryptiques (`p`, `m`, `rp`, `sp`, `k`, `d`, `f`, `s`, `g`, `bins`, `va`, `skipDoji`) ;
  - « EMA / EMA / EMA » sans leur période dans le nom ;
  - pas de liste « actifs » en tête ;
  - « Tout activer » allume environ 50 indicateurs sans confirmation ;
  - boutons de l'en-tête tronqués (« Tout désa… ») ;
  - pas de couleur ni d'épaisseur réglables.
- **Correction** :
  - section « Actifs (6) » en tête, avec réglage et suppression en ligne ;
  - libellés explicites (« Période », « Multiplicateur ») ;
  - « EMA 20 », « EMA 50 » ;
  - supprimer « Tout activer », ou le confirmer ;
  - choix de couleur par série.
- **Effort** : M.

**P2-4. Fibonacci manuel global à tous les symboles**
- **Où** : `S.fib.manual` n'est pas indexé par symbole ni par timeframe (`currentLegs`).
- **Pourquoi** : une jambe A/B posée sur BTC à 55 000 réapparaît sur ETH, hors échelle ou à un endroit absurde.
- **Correction** : stocker les dessins manuels par `symbole:marché`, et par timeframe si on le souhaite.
- **Effort** : S.

**P2-5. Choix du symbole limité**
- **Où** : `init()` dans `app_core.js`, liste en dur de 5 paires. Les autres symboles ne passent que par l'URL (`?symbol=`) ou par les `.bat` qui ouvrent N onglets.
- **Pourquoi** : changer de marché est l'action la plus fréquente après le timeframe.
- **Correction** : liste déroulante avec recherche, alimentée par `exchangeInfo` (Spot/Perp), symboles favoris et récents, raccourci (taper « ETH » sur le graphique ouvre la recherche, comme sur TradingView).
- **Effort** : M.

**P2-6. Réglages du bot en bloc qui décale la page**
- **Où** : `#btCfg` (`index.html`), affiché au-dessus des indicateurs clés ; capture `bot_reglages.png`.
- **Pourquoi** :
  - l'ouverture pousse le graphique et la position de 350 px vers le bas ;
  - la colonne « Politique manuelle » reste affichée (grisée) en mode optimisé ;
  - on ne sait pas quel réglage exige un redémarrage, hormis la mention « (pris en compte au démarrage) » en petit ;
  - capital « 10000 » sans séparateur de milliers.
- **Correction** :
  - tiroir latéral ou fenêtre flottante comme les autres panneaux ;
  - « Politique manuelle » masquée si la politique est optimisée ;
  - badge « redémarrage requis » sur le bouton Démarrer quand un réglage de calcul a changé ;
  - champs formatés.
- **Effort** : S/M.

**P2-7. Bot couplé au symbole et au timeframe du graphique**
- **Où** : `app_bot.js` (vérifications `S.sym !== R.sym`) ; `moveChart()` dans `app_core.js` (le même graphique est déplacé dans l'onglet).
- **Pourquoi** :
  - si l'on regarde ETH pendant que le bot gère BTC, le suivi du prix bascule sur REST ;
  - les lignes entrée/stop/objectif et les marqueurs disparaissent ;
  - le seul rappel est une puce « BTCUSDT 1s · spot » peu visible ;
  - indicateurs et zones sont communs aux deux vues : nettoyer le graphique du bot nettoie aussi l'analyse.
- **Correction** :
  - marché du bot verrouillé et affiché en évidence (bandeau « Bot actif : BTCUSDT 1s, position longue ») dans tous les onglets ;
  - avertissement en cas de changement de symbole avec une position ouverte ;
  - à terme, un mini-graphique dédié au bot, indépendant du graphique d'analyse.
- **Effort** : M.

**P2-8. Bot en onglet d'arrière-plan**
- **Où** : `startLoop()` dans `app_bot.js`, `setInterval(tick, 400)` dans la page.
- **Pourquoi** : Chrome ralentit les minuteries des onglets cachés (au plus une par seconde, et beaucoup moins avec le ralentissement intensif après 5 min). Les stops et objectifs seraient alors vérifiés en retard, et le journal perdrait la précision promise (« 400 ms »).
- **Correction** :
  - mesurer ce retard (onglet caché 10 min, journaliser l'écart entre ticks) ;
  - si le retard se confirme, déplacer la vérification stop/objectif dans le Worker, qui reçoit directement le flux ;
  - afficher « contrôle ralenti (onglet en arrière-plan) » dans le journal.
- **Effort** : M.

**P2-9. Lisibilité des indicateurs clés et cartes du bot**
- **Où** : `.bt-kpi small` avec `text-overflow:ellipsis` ; tableau Experts ; capture `bot_direct.png`.
- **Pourquoi** :
  - textes tronqués (« gain moyen par trade, en risque… », « des traders au hasard battus · p… », « Qualité h1… h5 ») ;
  - noms d'experts sur deux lignes ;
  - « Contre le hasard 62 % » n'est pas coloré alors que le seuil de validation est 95 % ;
  - tailles de 9 à 10,5 px.
- **Correction** :
  - sous-titres courts et texte complet au survol ;
  - valeurs colorées par rapport à leur seuil (rouge sous 95 %) ;
  - taille minimale de 11 px ;
  - colonne Expert plus large ou noms abrégés.
- **Effort** : S.

**P2-10. Onglet Prévisions vide sans guidage**
- **Où** : `app_prev.js` ; capture `02_prev.png`.
- **Pourquoi** : deux graphiques vides de 340 px, avec pour seule aide une ligne grise : « Ouvre Mode projection puis clique Calcul en direct ». L'action se fait dans un autre onglet, dans un panneau flottant.
- **Correction** : un état vide centré avec un bouton « Démarrer le calcul en direct » qui appelle `PROJ.startCalc()`. Les graphiques ne sont affichés qu'une fois des données présentes.
- **Effort** : S.

**P2-11. Coût CPU du direct**
- **Où** : `liveUpdate()` dans `app_core.js`. Toutes les 400 ms : `makeX()` recopie 7 tableaux sur tout l'historique (jusqu'à 30 000 bougies), et chaque indicateur actif est recalculé en entier pour n'en garder que le dernier point. S'y ajoutent le bot, la projection et les zones.
- **Pourquoi** : avec le profil « Top 5 en 1s » (5 onglets) ou 8 h d'affilée, on chauffe le portable et on dégrade la réactivité.
- **Correction** :
  - calcul incrémental (EMA, RSI et MACD se mettent à jour en O(1)) ;
  - recalcul complet seulement à la clôture ;
  - `makeX()` mis en cache par version de bougies ;
  - pas de rendu des onglets invisibles.
- **Effort** : M.

**P2-12. Accessibilité minimale absente**
- **Où** : global. Environ 5 attributs `aria-*` dans tout le code.
- **Pourquoi** :
  - le sens est porté uniquement par le rouge et le vert (tape, côté du trade, deltas), ce qui exclut environ 8 % des hommes daltoniens ;
  - les onglets ne sont pas un `tablist` ;
  - les infobulles ne sont que des `title` (délai d'une seconde, invisibles au clavier) ;
  - beaucoup de texte entre 9 et 11 px.
- **Correction** :
  - flèches ▲▼ ou signes partout où une couleur porte un sens (déjà fait dans Mouvements, à généraliser) ;
  - option de palette daltonienne (bleu/orange) ;
  - `role="tablist"` et `aria-selected` ;
  - réglage de taille de police global.
- **Effort** : M.

### P3 : finitions

**P3-1. Mini-graphiques en 1s**
- **Où** : `app_tabs.js` `mini()`.
- **Pourquoi** : l'axe affiche « 03:02 03:02 03:02 » (secondes masquées), illisible (`02_flow.png`).
- **Correction** : `secondsVisible` selon le timeframe.
- **Effort** : S.

**P3-2. Barre de navigation flottante**
- **Où** : `nav.js`.
- **Pourquoi** : centrée en bas, elle couvre le dernier volet (Delta). À 35 % d'opacité, elle gêne la lecture sans être vraiment discrète.
- **Correction** : l'ancrer dans le coin bas gauche du volet principal, ou l'afficher seulement au survol du bas du graphique.
- **Effort** : S.

**P3-3. Mise en page du panneau Projection**
- **Où** : panneau Projection.
- **Pourquoi** : les cases passent à la ligne de façon ambiguë (« ABCD ☐ / WXY » : la case de WXY se retrouve après ABCD), et un long paragraphe d'aide est toujours visible (`05_panneau_projection.png`).
- **Correction** : grille à 2 colonnes, une case par ligne, aide derrière une icône « ? ».
- **Effort** : S.

**P3-4. Dock « Infos » en Spot**
- **Où** : `dockRender`.
- **Pourquoi** : 10 lignes perp (mark, funding, OI…) vides (« — »).
- **Correction** : masquer les lignes sans objet selon le marché.
- **Effort** : S.

**P3-5. Onglets**
- **Où** : `#tabs`.
- **Pourquoi** : Prévisions et Trade fictif, les deux onglets propres à ce terminal, sont en dernier. Dérivés et Options restent mis en avant en Spot 1s. Aucun raccourci (Alt+1…9).
- **Correction** : réordonner (Graphique, Trade fictif, Prévisions, Carnet, Flux, Dérivés…) et ajouter Alt+chiffre.
- **Effort** : S.

**P3-6. Échelle du RSI**
- **Où** : volet RSI.
- **Pourquoi** : l'axe va de 0 à 120 au lieu de 0 à 100.
- **Correction** : `scaleMargins` à 0, ou fournir les niveaux min/max exacts.
- **Effort** : S.

**P3-7. Identité de la page**
- **Où** : `index.html` (`<title>`, `.brand`).
- **Pourquoi** : « bot-env » et « simulation de l'environnement du bot » sont des noms de développement, déroutants.
- **Correction** : « Terminal · BTCUSDT 1s ». Le titre dynamique avec le prix est déjà bien.
- **Effort** : S.

**P3-8. Aide clavier incomplète**
- **Où** : `app_keys.js`.
- **Pourquoi** : rien pour les onglets, le symbole, le bot (achat, vente, clôture), le masquage des calques ni la capture d'écran. La fenêtre d'aide est stylée en ligne, hors thème.
- **Correction** : compléter, et ajouter une palette de commandes (Ctrl+K).
- **Effort** : S/M.

**P3-9. Seuil des gros trades**
- **Où** : `#bigUsd`.
- **Pourquoi** : le seuil est fixe en dollars (250 000 $), quel que soit le symbole, et il n'est pas mémorisé.
- **Correction** : seuil par symbole, persisté, avec valeur par défaut relative au volume médian.
- **Effort** : S.

---

## Fonctionnalités manquantes, par valeur pour un trader

1. **Alertes** (prix, indicateur, événements du bot, connexion), avec notification et son. Référence : alertes TradingView, alertes Binance.
2. **Watchlist et recherche de symbole** : prix, variation 24 h et volume de N paires dans le dock, clic pour changer le graphique, tri par volume ou variation. Remplacerait l'ouverture de 5 à 100 onglets par `.bat`. Référence : watchlist TradingView, liste de marchés Binance.
3. **Outils de dessin de base**, persistés par symbole : ligne horizontale (convertible en alerte), ligne de tendance, rectangle, texte, règle prix/temps/%. Seul le Fibonacci existe aujourd'hui. Référence : barre de dessin TradingView.
4. **Outil position longue/courte** : entrée, stop, objectif, R:R, taille selon le risque en %. Le bot calcule déjà tout cela ; il manque l'outil manuel sur le graphique. Référence : outil « Long/Short Position » de TradingView.
5. **Dispositions et multi-écrans** :
   - grille 2×2 de graphiques (timeframes ou symboles différents) ;
   - détacher le carnet, le flux ou le bot dans une fenêtre séparée (`window.open`) pour un 2e écran ;
   - dispositions nommées et sauvegardées.

   Référence : dispositions TradingView, espaces de travail ATAS.
6. **Carte de liquidité superposée au graphique et carnet cliquable** : la carte actuelle est isolée, limitée à 15 min et à une bande de ±0,12 %, sans axe du temps commun avec le graphique. Référence : Bookmap, échelle de prix ATAS/Sierra.
7. **Footprint et clusters** (volume acheteur/vendeur par prix et par bougie). Les données d'agresseur existent déjà (`tbv`, flux de trades). Référence : ATAS, Exocharts.
8. **Journal de trading complet** : notes et tags par trade, capture automatique du graphique à l'entrée, statistiques par setup, heure et jour, export CSV (aujourd'hui JSON seulement). Référence : Tradervue, TraderSync.
9. **Replay de marché générique** (bougie par bougie, vitesse réglable, à partir de n'importe quelle date). Le mode projection en a la base avec « Dévoiler +1/+5 ». Référence : Bar Replay de TradingView.
10. **Profils de réglages** nommés, avec export et import. Aujourd'hui, une seule clé `btcterm` dans le navigateur, perdue si on change de port ou de navigateur. Référence : modèles d'indicateurs TradingView.
11. **Fuseau horaire et sessions** : séparateurs de jour et de session (Asie, Europe, US), ouverture quotidienne, VWAP de session. Référence : réglages de fuseau TradingView.
12. **Comparaison superposée** de symboles en %, sur le graphique (l'onglet Corrélations ne fait que des chiffres). Référence : « Comparer » de TradingView.
13. **Palette de commandes** (Ctrl+K), thème clair et taille de police réglable.

---

## Les 10 changements à faire en premier

| # | Changement | Réf. | Effort |
|---|---|---|---|
| 1 | Défauts épurés (bougies, volume, 2 EMA ; zones, vagues et Fibonacci désactivés) et préréglages d'affichage en un clic ; étiquettes de zones courtes | P1-1 | S/M |
| 2 | En-tête sur une ligne : bascules « œil » fusionnées dans une barre d'outils verticale, études dans un menu « ⋯ », commandes propres au graphique masquées sur les autres onglets | P1-2 | M |
| 3 | Graphique toujours à la hauteur de la fenêtre (axe du temps visible à 1366×768), volets compressibles et repliables | P1-3 | S |
| 4 | Fraîcheur des données : âge du tick, prix grisé si périmé, erreurs affichées dans chaque carte, badge « Sources n/19 », chien de garde à 5 s | P1-5 | S/M |
| 5 | Moteur d'alertes (prix, bot, connexion) avec notification, son et titre clignotant | P1-4 | M |
| 6 | Un seul format de nombres (axe des prix inclus) et un fuseau choisi appliqué partout, journal du bot compris | P1-6 | S/M |
| 7 | Étiquettes de volets placées dès le premier affichage, encadré Fibonacci réduit par défaut, Fibonacci manuel stocké par symbole | P2-1, P2-2, P2-4 | S |
| 8 | Recherche de symbole (`exchangeInfo`) et watchlist minimale dans le dock | P2-5, manquant 2 | M |
| 9 | Bot : réglages en tiroir, marché verrouillé et visible dans tous les onglets, avertissement si changement de symbole en position, indicateurs clés non tronqués et colorés selon leur seuil | P2-6, P2-7, P2-9 | M |
| 10 | Ligne horizontale, tendance et rectangle persistés par symbole, la ligne horizontale servant aussi d'alerte | manquant 3 | M |
