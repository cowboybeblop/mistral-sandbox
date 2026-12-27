# archiver.sh numero [dossier lames-eclipse du depot] : garde la version en cours (v4/) : sources, place Roblox, video 720p avec le son
S=$(cd "$(dirname "$0")" && pwd); D=${2:-$S}/versions/version-$1; mkdir -p "$D"; cd "$S/v4"
~/.cargo/bin/lune run exporter && ~/.cargo/bin/lune run assembler "$D/place.rbxl" && python3 son.py || exit 1
n=$(python3 -c "import json;print(len(json.load(open('d/jeu.json'))))"); m=$((n/2)); rm -rf h; (W=1280 node rendre.js h jeu 0 $m & W=1280 node rendre.js h jeu $m $n & wait)
ffmpeg -y -loglevel error -framerate 30 -i h/%04d.jpg -i son.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -b:a 160k "$D/video.mp4"
cp Decor.luau EclipseClient.client.luau EclipseTimeline.luau Images.luau Reglages.luau assembler.luau commun.luau encoder.py exporter.luau page.html planches.py rendre.js simuler_client.luau son.py tester.luau "$D/"; ls -la "$D"
