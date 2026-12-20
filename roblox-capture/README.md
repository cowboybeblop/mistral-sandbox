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
