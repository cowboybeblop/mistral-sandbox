# duel.sh essai mon_gif vrai : ordre tire au sort, cle notee a part (ne jamais la montrer au juge)
if [ $((RANDOM%2)) = 0 ]; then A=cles/$2.gif; B=img/$3.gif; k="A=moi($2) B=vrai($3)"; else A=img/$3.gif; B=cles/$2.gif; k="A=vrai($3) B=moi($2)"; fi
python3 essai.py $1 A=$A B=$B; echo "$1 : $k" >> cles/cles.txt; echo "$1 : $k"
