# test.sh nom : rend la vue du joueur et fabrique le GIF 400x400 que voient les juges (ref/cles/nom.gif)
rm -rf f; n=$(python3 -c "import json;print(len(json.load(open('d/jeu.json'))))"); a=$((n/3)); b=$((2*n/3))
(for q in "0 $a" "$a $b" "$b $n"; do set -- $q; W=854 timeout 100 node rendre.js f jeu $1 $2 & done; wait)
ffmpeg -y -loglevel error -framerate 30 -i f/%04d.jpg -vf "fps=26,crop=ih:ih,scale=400:400:flags=lanczos,split[a][b];[a]palettegen=max_colors=200[p];[b][p]paletteuse=dither=bayer:bayer_scale=3" ../ref/cles/$1.gif
