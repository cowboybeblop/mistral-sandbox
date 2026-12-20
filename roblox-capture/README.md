# Roblox Capture

App PC (Electron) : aperçu en direct de ta fenêtre Roblox, enregistrement vidéo (.webm) et capture d'écran (.png).

## Lancer (Windows)
1. Installer Node.js : https://nodejs.org
2. Dans ce dossier :
   ```
   npm install
   npm start
   ```
Roblox est sélectionné automatiquement s'il est ouvert (bouton ↻ pour actualiser).

## Créer un .exe portable
```
npm run build
```
(le .exe sort dans `dist/`)

Astuce : si la fenêtre Roblox apparaît noire, lance Roblox en mode « fenêtré » ou capture l'écran entier.

## Mode Claude (barre bleue)
- **Capture auto** : enregistre la zone de jeu toutes les 2-60 s (option : seulement si l'image change).
- **Message + F9** : écris une note puis Entrée (ou F9 depuis le jeu) : image + ta note sont envoyées à Claude.
- Tout est dans `Images\RobloxCapture` : `latest.jpg`, `frames.json` (index + notes), `README_CLAUDE.md` (mode d'emploi pour Claude).
- **Serveur local** (option) : `http://127.0.0.1:8787/latest.jpg` et `/frames.json`, accessible seulement depuis ton PC.
- Pour que Claude voie ton jeu : lance Claude Code sur ton PC dans ce dossier et dis « regarde latest.jpg et frames.json ».
