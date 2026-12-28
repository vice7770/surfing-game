#!/bin/zsh
# crew.sh <job>: one search with two helpers when there is room for three (after 40 minutes with what room there is), its rides read afterwards; every process ends by itself at the queue's end. O: the bench folder, Q: the folder with room.sh
cd $O; J=$1; P=$O/into11.mjs; END=$(cat night.end); export INTOJOB=$O/$J.json OUT=$O/$J.jsonl; mkdir -p pipes; h=()
others() { LOOK=1 zsh $Q/room.sh | sed -E 's/pages ([0-9]*) of 5, rides ([0-9]*) of 4, Blender ([0-9]*).*tests ([0-9]*),.*/\1 \2 \3 \4/' | awk '{print $1+$2+$3+$4}'; }
began=$(date +%s); while :; do T=$(others); [[ ! -e $Q/quiet-now ]] && { (( T <= 5 )) && break; (( $(date +%s) - began > 2400 && T <= 7 )) && break; }; (( $(date +%s) > END - 600 )) && { echo "$J: no room until the end"; exit 9; }; sleep 15; done
H=$(( T <= 5 ? 2 : 7 - T )); echo "$J: $T others, $((H+1)) processes, $(date -u +%T)"; LEFT=$(( END - $(date +%s) ))
if (( H > 0 )); then export CREW=$O/pipes/$J CREWS=$H; for i in {1..$H}; do for e in to from; do [[ -p $CREW.$i.$e ]] || mkfifo $CREW.$i.$e; done; ( HELPER=$i exec perl -e 'alarm shift @ARGV; exec @ARGV' $LEFT nice -n 5 node $P > $J.h$i.log 2>&1 ) & h+=($!); done; fi
( exec perl -e 'alarm shift @ARGV; exec @ARGV' $LEFT nice -n 5 node $P > $J.log 2>&1 ); r=$?; sleep 1; for p in $h; do kill $p 2>/dev/null; kill -CONT $p 2>/dev/null; done; echo "$J ended with $r, $(date -u +%T)"; tail -1 $J.log | cut -c1-200
n=$(grep -c '"spec"' $J.jsonl); (( n > 0 )) && TENTHS=1 PAST=1 FROM=-0.5 TO=1.5 EVERY=0.1 OUT= perl -e 'alarm shift @ARGV; exec @ARGV' 600 nice -n 5 node $O/physics14.mjs $J=$J.jsonl:$((n-1)) > $J.phys 2>&1; true
