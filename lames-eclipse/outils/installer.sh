#!/bin/bash
# bash installer.sh /dossier/de/travail [numero de version, 9 par defaut]
# Remet en place tout l'atelier : outils, vraies attaques de reference (retelechargees), images d'entrainement des juges, sources de la version.
# REFS=/dossier/deja/plein evite de retelecharger les 148 GIF (380 Mo).
set -e
O=$(cd "$(dirname "$0")" && pwd); S=$(realpath -m "$1"); N=${2:-9}
mkdir -p "$S"/{ref/cles,juge/entrainement,juge/essais,v4/planches,v4/d,rendu,versions}
cp "$O"/{essai.py,planches_juge.py,gros.py,telecharger.py,index.json,references.txt,duel.sh,juger.sh} "$S/ref/"
sed "s#@S@#$S#g" "$O/consignes.md" > "$S/juge/consignes.md"; cp "$O/archiver.sh" "$S/"
cp "$O"/../versions/version-$N/*.{luau,py,html,js} "$S/v4/"; cp "$O"/{pl.sh,test.sh,fonds.py} "$S/v4/"
(cd "$S/rendu"; [ -d node_modules/three ] || { npm init -y >/dev/null; npm i three@0.170 >/dev/null 2>&1; }); ln -sfn "$S/rendu/node_modules" "$S/v4/node_modules"
python3 -c 'import lz4.block,PIL,numpy' 2>/dev/null || pip install -q lz4 pillow numpy
[ -x ~/.cargo/bin/lune ] || cargo install lune --version 0.11.2 --locked   # plusieurs minutes
(cd "$S/ref"; if [ -n "$REFS" ]; then ln -sfn "$REFS" img; else python3 telecharger.py < references.txt | grep -v '^200' || true; fi; echo "references : $(ls img | grep -c gif) / $(wc -l < references.txt)"; python3 planches_juge.py)
(cd "$S/v4"; python3 planches.py; python3 encoder.py >/dev/null; python3 fonds.py; ~/.cargo/bin/lune run exporter)
echo "pret : $S"
