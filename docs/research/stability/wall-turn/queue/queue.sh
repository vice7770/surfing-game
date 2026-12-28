#!/bin/zsh
# queue.sh: the whole queue (LINE.md, "The queue for the whole night"): three beginnings, their landing, two long searches; a ride that stands gets its ten neighbours, the rule for Compress on, and the running sea.
#   env O=<bench folder with joined/, sea/G and the built programs> Q=<folder with room.sh> ADDRESS=<file with the game's address> END=<epoch s> zsh queue.sh
# While Q/quiet-now lies there every process of the queue stands still. Once an hour, and at the end, the told rides go into rides/found.jsonl and that file is pushed.
D=${0:A:h}; W=${D:h}; cd $O; echo $END > night.end; export O Q ADDRESS SWELL=big SEED=2; left() { echo $(( ($(cat night.end) - $(date +%s)) / 60 )); }
bench() { env KEEPWAVE=23 SEA=$O/sea/G WHO=$O/sea/G.who.json "$@"; }
save() { [[ $(python3 $D/pick.py found) == changed ]] || return 0; ( cd $W && git add rides/found.jsonl && git commit -q -m "Wall turn: the queue's finds so far

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" -- rides/found.jsonl && git push -q origin claude/wall-turn && echo "saved $(date -u +%T), $(wc -l < rides/found.jsonl | tr -d ' ') rides" ); }
( while :; do for i in {1..720}; do sleep 5; kill -0 $$ 2>/dev/null || exit; if [[ -e $Q/quiet-now ]]; then pkill -STOP -f "^node $O/"; else pkill -CONT -f "^node $O/"; fi; done; save; done ) & watch=$!
go() { local m=$(left); (( m > 10 )) || { echo "$1: left out, the time is over"; return; }; bench zsh $Q/when-room.sh $m zsh $D/crew.sh $1 < /dev/null; }
stands() { local f=$(python3 $D/pick.py stands); [[ -n $f && $f != "$(cat night.took 2>/dev/null)" ]] || { echo "no (new) ride stands"; return; }; echo $f > night.took; echo "stands: ${f:t}"
  bench perl -e 'alarm shift @ARGV; exec @ARGV' 900 nice -n 5 node $O/near.mjs $f > night.near.log 2>&1; tail -1 night.near.log; bench env LETGO=0 MORE=0 perl -e 'alarm shift @ARGV; exec @ARGV' 300 nice -n 5 node $O/faster10.mjs $f > night.rule.log 2>&1
  for push in 0 1; do m=$(left); (( m > 15 )) || break; KIND=ride zsh $Q/when-room.sh $m env NODE_OPTIONS=--max-old-space-size=3600 MYWAVE=6 HAND='f-0-56-b>6.38-l-50' AFTER=8.8 FOR=4.8 PUSH=$push TAKE=$f KEEP=$O/sea/T FILM=$O/night.film$push.json perl -e 'alarm shift @ARGV; exec @ARGV' $(( m < 50 ? m * 60 - 120 : 3000 )) nice -n 5 node $O/chainKeep8.mjs > night.take$push.log 2>&1; done; tail -n 3 night.take0.log night.take1.log; }
rm -f night.took; python3 $D/jobs.py; for j in M-a2 M-a3 M-mix; do go $j; done
python3 $D/pick.py turns > night.next; cat night.next; while read -r j; do go $j; done < night.next; stands
LAST=$(( $(cat night.end) - 2700 )); python3 $D/pick.py long 0 $(( ($(date +%s) + LAST) / 2 )); go J1-long; stands; python3 $D/pick.py long 1 $LAST; go J2-long; stands
kill $watch; pkill -CONT -f "^node $O/"; save; echo "the queue is over, $(date -u +%T)"
