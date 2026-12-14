#!/bin/bash
# associe chaque crypto spot à son perpétuel USDⓈ-M (même nom, ou préfixe 1000) et donne le 1er jour de « metrics » disponible
B=https://s3-ap-northeast-1.amazonaws.com/data.binance.vision
f() { s=$1; for fs in $s 1000$s 1000000$s; do k=$(curl -s --retry 3 "$B/?prefix=data/futures/um/daily/metrics/$fs/&max-keys=1" | grep -o '<Key>[^<]*' | head -1 | sed 's/<Key>//'); if [ -n "$k" ]; then d=$(echo $k | grep -o '[0-9]\{4\}-[0-9]\{2\}-[0-9]\{2\}'); echo "$s $fs $d"; return; fi; done; echo "$s - -"; }
export -f f; export B
xargs -P 24 -I{} bash -c 'f {}' < spot.txt | sort > map.txt
