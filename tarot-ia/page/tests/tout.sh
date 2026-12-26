#!/bin/bash
# Lance tous les tests de la page (page/tarot.html déjà fabriquée), trois à la fois.
# Il faut Node et Playwright :  npm install playwright && npx playwright install chromium
cd "$(dirname "$0")"
sortie=$(printf '%s\n' "refaire.js tel 0 2" "refaire.js pc 2 1 connu" "refaire.js tel 1 2 poignee" "refaire.js pc 3 3" "refaire.js pc 0 4" \
  "forcer.js 79" "forcer.js 80" "forcer.js 81" "forcer.js 82" "passer.js" "reference.js" "champion.js" "banc_tel.js 0" "banc_pc.js" |
  xargs -P 3 -I{} bash -c 'r=$(node {} 2>&1); if [ $? = 0 ]; then echo "ok     {}"; else echo "ÉCHEC  {}"; echo "$r" | tail -n 15; fi')
echo "$sortie"
! grep -q "^ÉCHEC" <<< "$sortie"
