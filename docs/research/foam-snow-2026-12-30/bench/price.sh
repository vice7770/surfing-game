#!/bin/zsh
# price.sh: what `?foamLight=snow` costs the graphics chip, ms a picture. Alone on the machine, about 4 minutes; today, new without the swells and new in turns.
# High and Medium, each at a plain ride and at the breaking crest. It starts its own two pages (ports 5670 to 5682), side by side while they load, measures one after the other, and closes them.
# ONE=1 SECS=8: a dry run with the Medium page alone. Every wait ends by itself.
N=${N:?say the scratch folder in N}; F=$N/foamsnow; cd $F; OUT=$F/out/price${ONE:+-dry}.txt; S=${SECS:-20}; PIDS=()
echo "began $(date -u +%H:%M:%S)" > $OUT
start() { : > out/$1.log; node rig.mjs $1 $2 $3 $4 $5 > out/$1.run 2>&1 & PIDS+=($!); }
[ -z "$ONE" ] && start ph b2-121-s370n4 1150,1200 high 5670
start pm m2-121-s370n4 560,725 medium 5680
bye() { [ -z "$ONE" ] && curl -s -m 5 -X POST http://localhost:5671/quit > /dev/null; curl -s -m 5 -X POST http://localhost:5681/quit > /dev/null; wait $PIDS; echo "ended $(date -u +%H:%M:%S)" >> $OUT; cat $OUT; }
trap 'bye; exit 1' INT TERM
holds() { for i in {1..150}; do case "$(T=5 zsh ask.sh $1 held.js 2>/dev/null)" in holding*) return 0;; esac; sleep 1; done; echo "page $1 never held a step" >> $OUT; return 1; }
price() { # <page> <port> <label>
  T=20 zsh ask.sh $2 kinds.js > out/$1.kinds
  for i in {1..40}; do T=20 zsh do.sh $2 price-warm.js > out/$1.warm; grep -q "WARM\|FAILED" out/$1.warm && break; sleep 1; done
  grep -q WARM out/$1.warm || echo "$3 $(cat out/$1.kinds out/$1.warm)" >> $OUT
  T=$((S + 40)) zsh do.sh $2 price-game.js SECS=$S LABEL=$3 | sed 's/ || /\n   /g' | grep -v '^$' >> $OUT; }
both() { # <page> <port> <label>
  holds $2 || return; T=30 zsh ask.sh $2 lib.js > out/$1.lib
  price $1 $2 $3-ride; echo 'window.warming = window.warmed = false; return next();' | T=90 zsh ask.sh $2 > out/$1.next; price $1 $2 $3-crest; }
[ -z "$ONE" ] && both ph 5671 High
both pm 5681 Medium
bye
