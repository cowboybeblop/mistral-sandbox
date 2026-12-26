# Guide du développeur

Pour jouer, rien à installer : ouvrir `page/tarot.html`. Pour modifier le bot :

## Installer

- **Rust** (rustup.rs), puis `rustup target add wasm32-unknown-unknown` pour la page. Aucune dépendance.
- **Python 3.11 ou plus** : `pip install -r entrainement/requirements.txt` (numpy, torch).
- **Node et Playwright**, seulement pour tester la page : `npm install playwright && npx playwright install chromium`.

Mesuré sous Linux avec Rust 1.97, Python 3.13, torch 2.16 et Node 22. Windows et Mac sont prévus, mais pas essayés.

## Construire et vérifier

    cd moteur && cargo build --release && cargo test --release
    cd ../entrainement
    python verifier.py modeles/final.pt          # le moteur Rust donne les mêmes réponses que PyTorch
    python publier.py modeles/final.pt modeles/eleve18.pt modeles/devin.pt modeles/v4.pt modeles/fr2.bin modeles/annonces.pt modeles/champion.bin
    ../page/tests/tout.sh                        # clique dans la page comme un joueur (environ 3 minutes)

## Où est quoi

| Pour changer | Regarder |
|---|---|
| les règles, la marque | `moteur/src/jeu.rs`, `cartes.rs` |
| la façon dont le bot réfléchit | `moteur/src/recherche.rs` (simulation), `solveur.rs` (alpha-bêta), `web.rs` (`banc_jouer` : quel bot fait quoi) |
| les mains qu'il imagine | `moteur/src/monde.rs`, `entrainement/devin.py` |
| ce que voit le réseau | `moteur/src/vue.rs`, `entrainement/reseau.py` : les deux vont ensemble |
| le bot à règles | `moteur/src/bots.rs` |
| les parties recopiées à la main | `moteur/src/libre.rs`, `page/atelier.js` |
| la page | `page/index.html` (jouer), `banc.js` (100 tables), `atelier.js` (choisir les cartes), `banc.css` |
| l'entraînement | `entrainement/entrainer.py`, puis `boucle.py` |

## Les réseaux (`entrainement/modeles/`)

| Fichier | Rôle |
|---|---|
| `final.pt` | premier instinct et son critique ; sert au Prof, et de point de départ avec `entrainer.py --reprise` |
| `eleve18.pt` | instinct de notre IA pour jouer la carte |
| `annonces.pt` | ses enchères, son écart, sa poignée |
| `devin.pt` | où sont les cartes cachées |
| `eleve.pt` | élève précédent, formé sur 9 plis |
| `v4.pt`, `fr2.bin`, `champion.bin` | les trois autres bots |

## Mesurer un changement

Un duel sur peu de donnes ne dit rien : l'écart type est de plus de 100 points par donne.

    python mesurer_banc.py poids modeles/final.pt modeles/eleve18.pt modeles/devin.pt modeles/v4.pt modeles/fr2.bin modeles/annonces.pt modeles/champion.bin POIDS
    ../moteur/target/release/banc POIDS 0125 12 390 7300000000000 40 > sortie.txt
    python mesurer_banc.py lire sortie.txt

`arene.py` et `penser.py` font les duels, `juger_mondes.py` compare des façons d'imaginer les mains, et
`maitres.py` compare aux humains du Tournoi des Maîtres. Le détail des résultats est dans `README.md`.
