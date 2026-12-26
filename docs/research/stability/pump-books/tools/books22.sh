#!/bin/zsh
# books22.sh <name> <list> <program> <swell> <seed> <only>: the energy books (order 23). With waves named in <only>, the ride ends when the last of them is ridden to its end; the rest of the sea holds nothing.
T=<scratch>/turn6; cd $T; [[ $2 == smoke ]] && exec zsh $T/smoke22r.sh; [[ $2 == rule ]] && exec zsh $T/rule22.sh $4 $5; A=$(sed -n 's/^ARMS=//p' books/$2.txt); M=$(sed -n 's/^MORE=//p' books/$2.txt); echo "starts $(date -u +%H:%M:%S)"
env ADDRESS=$T/address-1225.txt KEYS=$T/keys-54.txt SWELL=$4 SEED=$5 PERIODS=11 ${6:+ONLY=$6} RIDE=10 CAP=10 ROWS=10 BOOKS=1 STARTS=today ARMS=$A MORE=$M OUT=$T/books/$1.part nice -n 10 node --max-old-space-size=2800 dist/$3.mjs > books/$1.log 2>&1 &
p=$!; trap "kill $p 2>/dev/null; exit 1" TERM INT HUP
if [[ -n $6 ]]; then last=${6##*,}; n=$(( $(print -r -- $A | tr -cd , | wc -c) + 1 ))
  while kill -0 $p 2>/dev/null; do sleep 4; (( $(grep -c "\"kind\":\"end\",\"wave\":$last," books/$1.part 2>/dev/null) >= n )) && { sleep 2; kill $p; wait $p; print '{"kind":"done","cut":true}' >> books/$1.part; mv books/$1.part books/$1.jsonl; echo "ends $(date -u +%H:%M:%S), all $n on wave $last"; exit 0; }; done
fi
wait $p; code=$?; tail -1 books/$1.part | grep -q '"kind":"done"' && mv books/$1.part books/$1.jsonl
echo "ends $(date -u +%H:%M:%S) exit $code"
