#!/bin/bash
# 3.7a (3.6y's run3.sh, its paths only): one probe process, started only while this round has fewer than 6 game processes
# and the machine fewer than 8 (counted with `node --max-old-space-size=`; this round's by `/36la/` in the command), with a
# lock around the slot check and the start. The bundle is BIN=<file> among the assignments (default <scratch>/36la/bin/search.mjs).
# usage: run.sh <out name> <env assignments...>
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
U=$S/36la; NAME=$1; shift
BIN=$U/bin/search.mjs; for a in "$@"; do case $a in BIN=*) BIN=${a#BIN=};; esac; done
own() { pgrep -f '^([^ ]*/)?node --max-old-space-size=[^ ]* [^ ]*/36la/' | wc -l | tr -d ' '; }
all() { pgrep -f '^([^ ]*/)?node --max-old-space-size=' | wc -l | tr -d ' '; }
mkdir -p "$(dirname "$U/$NAME")"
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
