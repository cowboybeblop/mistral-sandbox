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

## Claude lance lui-même des enregistrements
1. Coche **serveur local** puis **autoriser Claude à enregistrer** (désactivé par défaut).
2. Claude lit `control.json` (adresse + token, régénéré à chaque démarrage du serveur) et envoie des commandes `curl` : `/record/start`, `/record/stop`, `/capture`.
3. Le serveur n'écoute que sur 127.0.0.1 et refuse tout nom d'hôte inconnu ; sans le token, rien ne s'exécute.
4. La vidéo est sauvegardée dans `RobloxCapture\videos\`. Pendant l'enregistrement, une image est ajoutée à `frames.json` toutes les 2 s (modifiable) pour que Claude puisse « voir » ce qui se passe.
Garde-fous : durée max 600 s, Claude ne peut arrêter que les enregistrements qu'il a lancés lui-même, et le bouton ■ de l'app l'arrête à tout moment (le bouton est entouré de bleu quand c'est Claude).

## Plusieurs agents sur plusieurs fenêtres (hub)
Bouton **🧩 Agents** (ou fenêtre « Hub ») : 1 canal = 1 fenêtre de jeu = 1 agent Claude. Jusqu'à plusieurs dizaines de canaux.
- **➕ Ajouter un canal** (ex : `agent-1`) : une nouvelle fenêtre s'ouvre, choisis-y la fenêtre Roblox à filmer.
- Chaque canal a **son dossier** `RobloxCapture\agents\<canal>` (images, vidéos, `CLAUDE.md`, `control.json`), **son token** et **sa zone de recadrage**.
- **▶ Agent** ouvre un terminal Claude Code déjà placé dans le dossier du canal (`lancer-<canal>.cmd`) ; **▶ Lancer tous les agents** en ouvre un par canal (`lancer-tous.cmd`).
- **Pas de chevauchement** :
  - une fenêtre déjà filmée par un canal est marquée 🔒 chez les autres (et jamais choisie automatiquement) ;
  - un canal ne peut avoir qu'**un seul agent à la fois** (réservation `claim`, libérée après 120 s sans activité, ou `release`) : un 2ᵉ agent reçoit 409 ;
  - le token d'un canal ne marche pas sur un autre ;
  - au plus N enregistrements simultanés sur tout le hub (réglable, 4 par défaut) pour ne pas saturer le PC.
- **Autonomie** : chaque agent lit son `README_CLAUDE.md`, réserve son canal, regarde, enregistre et capture seul, sans toucher aux autres.
- Un agent « chef » (optionnel) peut tourner à la racine `RobloxCapture` (`ORCHESTRATOR.md`) pour superviser en lecture seule.
- Liste en direct, sans token : `http://127.0.0.1:8787/channels`.

Conseil : avec beaucoup de canaux, baisse les FPS (15-30) et l'intervalle de capture auto (10 s et plus).
Tests : `npm test`.

## Claude choisit la zone filmée
`POST /c/<canal>/fullframe` écrit `full.jpg` (image entière, sans recadrage) ; Claude la lit, puis `POST /c/<canal>/crop?x=..&y=..&w=..&h=..` (fractions 0-1, ou `preset=studio|full`) règle la zone, et `POST /capture` permet de vérifier. Refusé pendant un enregistrement. `GET /status` donne la zone actuelle et la taille de la source.

## Ta propre instance, sans déranger Claude
Ouvre un **nouveau** cmd (sans fermer celui qui fait tourner l'instance de Claude) :
```
cd %USERPROFILE%\mistral-sandbox\roblox-capture
npm start -- --profile=perso
```
(ou double-clic sur `lancer-perso.cmd`). Le profil `perso` a ses propres réglages, son dossier `Images\RobloxCapture-perso`, et son port (8788, puis suivants si pris). L'instance de Claude garde ses dossiers, ses tokens et son port 8787. Lancer deux fois le même profil ramène simplement la fenêtre déjà ouverte.
