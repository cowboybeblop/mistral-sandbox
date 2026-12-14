#!/bin/bash
# Copie de référence : lancer depuis un dossier de travail contenant map.txt (produit par map.sh) et spot.txt ; les fichiers *.js de ce dossier doivent y être copiés.
# 1) metrics (positions ouvertes, ratios long/short, ratio acheteurs/vendeurs) 2) prime perp/index 1h 3) spot 15 min 2025-06 -> 2026-11 du top 30 2026
B=https://s3-ap-northeast-1.amazonaws.com/data.binance.vision; D=$(pwd); mkdir -p metrics premium spot15 z
dl() { f="$1"; u="$2"; [ -s "$f" ] || curl -sf --retry 3 -o "$f" "$u" || rm -f "$f"; }; export -f dl
# 3) spot 15 min 2026
node -e "const U=require('/home/user/mistral-sandbox/terminal-local/study/univers_top100.json');console.log(U['2026'].slice(0,30).join('\n'))" > top30_2026.txt
for s in $(cat top30_2026.txt); do for m in 2025-06 2025-07 2025-08 2025-09 2025-10 2025-11 2025-12 2026-01 2026-02 2026-03 2026-04 2026-05 2026-06 2026-07 2026-08 2026-09 2026-10 2026-11; do echo "z/$s-15m-$m.zip $B/data/spot/monthly/klines/$s/15m/$s-15m-$m.zip"; done; done | xargs -P 32 -L 1 bash -c 'dl $0 $1'
for s in $(cat top30_2026.txt); do ls z/$s-15m-*.zip >/dev/null 2>&1 || continue; for zz in $(ls z/$s-15m-*.zip | sort); do unzip -p $zz; done | node conv_klines.js > spot15/$s-15m.csv; rm -f z/$s-15m-*.zip; done
echo "spot15 fini $(ls spot15 | wc -l)"
# 2) prime 1h (mensuel 2020-01 -> 2026-11)
grep -v " - -" map.txt | while read s fs d; do for y in 2020 2021 2022 2023 2024 2025 2026; do for mm in 01 02 03 04 05 06 07 08 09 10 11 12; do [ "$y-$mm" \> "2026-11" ] && continue; echo "z/P-$fs-$y-$mm.zip $B/data/futures/um/monthly/premiumIndexKlines/$fs/1h/$fs-1h-$y-$mm.zip"; done; done; done | xargs -P 32 -L 1 bash -c 'dl $0 $1'
grep -v " - -" map.txt | while read s fs d; do ls z/P-$fs-*.zip >/dev/null 2>&1 || continue; for zz in $(ls z/P-$fs-*.zip | sort); do unzip -p $zz; done | node conv_klines.js > premium/$s-premium-1h.csv; rm -f z/P-$fs-*.zip; done
echo "prime finie $(ls premium | wc -l)"
# 1) metrics journaliers, crypto par crypto
grep -v " - -" map.txt | while read s fs d; do [ -s metrics/$s-metrics.csv ] && continue
  node -e "let d=new Date('$d'+'T00:00:00Z'),e=new Date('2026-11-30T00:00:00Z');const o=[];while(d<=e){const k=d.toISOString().slice(0,10);o.push('z/M-$fs-'+k+'.zip $B/data/futures/um/daily/metrics/$fs/$fs-metrics-'+k+'.zip');d=new Date(d.getTime()+864e5)}console.log(o.join('\n'))" | xargs -P 32 -L 1 bash -c 'dl $0 $1'
  for zz in $(ls z/M-$fs-*.zip 2>/dev/null | sort); do unzip -p $zz; done | node conv_metrics.js > metrics/$s-metrics.csv; rm -f z/M-$fs-*.zip; echo "metrics $s $(wc -l < metrics/$s-metrics.csv)"
done
echo "TOUT FINI"
