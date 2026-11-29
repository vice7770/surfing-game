#!/bin/bash
# 3.6y: run2.sh with the bundle chosen by BIN=<file> among the assignments (default <scratch>/36y/bin/search.mjs); otherwise run2.sh: one search or replay process (README §0.9), started only while this round has fewer than 6 game processes and
# the machine fewer than 8 (counted with `node --max-old-space-size=`; this round's by `/36y/` in the command).
# 3.6y: run2.sh with the bundle chosen by BIN=<file> among the assignments (default <scratch>/36y/bin/search.mjs); otherwise run2.sh: run.sh with a lock around the slot check and the start (so two waiting launches cannot both take one slot).
# usage: run2.sh <out name> <env assignments...>      e.g. run.sh p1/s3w3-pilot MODE=search SEED=3 WAVE=3 SEARCHES=... LAMBDA=16 SIGMA=0.3 RIDES=400
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
U=$S/36y; NAME=$1; shift
BIN=$U/bin/search.mjs; for a in "$@"; do case $a in BIN=*) BIN=${a#BIN=};; esac; done
own() { pgrep -f '^([^ ]*/)?node --max-old-space-size=[^ ]* [^ ]*/36y/' | wc -l | tr -d ' '; }
all() { pgrep -f '^([^ ]*/)?node --max-old-space-size=' | wc -l | tr -d ' '; }
mkdir -p "$(dirname "$U/$NAME")"
# a random pause so two starts in the same second do not both see the same free slot
sleep $((RANDOM % 7))
until mkdir $U/.slot 2>/dev/null; do sleep 2; done
until [ "$(own)" -lt 6 ] && [ "$(all)" -lt 8 ]; do sleep 10; done
echo "$(date -u +%H:%M:%S) start $NAME (own $(own), all $(all)) $*" >> $U/runs.log
cd $U
env "$@" OUT="$U/$NAME.jsonl" node --max-old-space-size=3200 $BIN > "$U/$NAME.log" 2>&1 &
PID=$!
sleep 4; rmdir $U/.slot
wait $PID
echo "exit $?" >> "$U/$NAME.log"
echo "$(date -u +%H:%M:%S) done $NAME ($(tail -1 $U/$NAME.log))" >> $U/runs.log
