#!/bin/bash
# Télécharge les bougies 5 min Binance (archives mensuelles spot) et les convertit en CSV « temps,o,h,l,c,v » (temps en secondes).
# Usage : bash study/telecharger_5m.sh <dossier de sortie> <AAAA-MM début> <AAAA-MM fin> SYMBOLE1 SYMBOLE2 ...
# Exemple : bash study/telecharger_5m.sh /tmp/m5 2020-01 2026-11 BTCUSDT ETHUSDT SOLUSDT
set -e
OUT=$1; D0=$2; D1=$3; shift 3; mkdir -p "$OUT/zip"
BASE=https://s3-ap-northeast-1.amazonaws.com/data.binance.vision/data/spot/monthly/klines
for s in "$@"; do
  y=${D0%-*}; m=$((10#${D0#*-}))
  while [ "$y-$(printf %02d $m)" \< "$D1" ] || [ "$y-$(printf %02d $m)" = "$D1" ]; do
    ym=$y-$(printf %02d $m); echo "$s $ym"
    m=$((m+1)); [ $m -gt 12 ] && { m=1; y=$((y+1)); }
  done
done | xargs -P 24 -L 1 bash -c 'f="'"$OUT"'/zip/$0-5m-$1.zip"; [ -s "$f" ] || curl -sf -o "$f" "'"$BASE"'/$0/5m/$0-5m-$1.zip" || rm -f "$f"'
for s in "$@"; do
  ls "$OUT"/zip/$s-5m-*.zip >/dev/null 2>&1 || continue
  for z in $(ls "$OUT"/zip/$s-5m-*.zip | sort); do unzip -p "$z"; done | awk -F, '{t=$1; if (t>1e14) t=int(t/1e6); else t=int(t/1000); print t","$2","$3","$4","$5","$6}' > "$OUT/$s-5m.csv"
done
rm -rf "$OUT/zip"
