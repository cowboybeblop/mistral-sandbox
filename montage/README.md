# Montage (Claude + toi)

Logiciel de montage simple : tu le pilotes à la souris, Claude le pilote en ligne de commande, **sur le même projet**.
La fenêtre se met à jour toute seule quand Claude modifie le projet (message jaune en bas).

## Installer / lancer (Windows)
```
cd %USERPROFILE%\mistral-sandbox\montage
npm install
npm start
```
(`npm install` télécharge Electron et ffmpeg, une seule fois.) Ensuite : double-clic sur `lancer-montage.cmd`.

## Dans la fenêtre
- **➕ Ajouter des vidéos** : tes enregistrements sont dans `Images\RobloxCapture` (le .webm est converti en mp4 propre).
- Clique un clip dans la frise pour le sélectionner ; clique la règle pour placer la tête de lecture ; **Espace** = lecture.
- **✂ Couper ici** (touche S), **🗑** (Suppr), **◀ ▶** pour réordonner, panneau de droite : début/fin, vitesse, volume, texte.
- **Transition d'entrée** (panneau de droite) : choisis le type et la durée ; elle relie le clip précédent au clip sélectionné. Les deux clips se chevauchent
  dans la frise (zone hachurée). Dans l'aperçu c'est une coupe, **l'export fait le vrai fondu**. Fondus noir entrée/sortie par clip dans « Clip sélectionné ».
- **↶ ↷** (Ctrl+Z / Ctrl+Y) : annuler / rétablir, y compris ce que Claude a fait.
- **⬇ Exporter MP4** : Brouillon (rapide), Standard ou Haute qualité.
- Flèches ←/→ : image par image (Maj = 1 s). L'aperçu du texte est approximatif ; l'export est fidèle.

## Pour Claude
Lance Claude Code dans ce dossier (`claude`) : `CLAUDE.md` est chargé automatiquement.
Exemple : « ouvre ma dernière capture, retire les passages où il ne se passe rien, ajoute le titre "Boss final" au début et exporte ».
Commandes : `node cli.js help`. Tout répond en JSON ; `sheet` et `snapshot` produisent des images que Claude peut lire.

## Notes techniques
- Moteur : ffmpeg. Le texte utilise `drawtext` si ton ffmpeg l'a, sinon les sous-titres ASS (choix automatique).
- Tests : `npm test` (génère de vraies vidéos, monte, exporte, vérifie durée, son, texte).
