#!/bin/bash
# 3.6w's launcher (README §0.4): the controls and the probes within the machine rule (at most 4 of this round's game
# processes at once, counted machine-wide by `/36w/` in the command; a new one only while fewer than 8 run in all).
# Launched from this file so its shell does not carry the process string. Writes <scratch>/36w/{quick,byte,full/off,scr,p1}.
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
U=$S/36w; W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/less-stick; H=$W/docs/research/stability/less-stick
own() { pgrep -f '^([^ ]*/)?node --max-old-space-size=[^ ]* [^ ]*/36w/' | wc -l | tr -d ' '; }
all() { pgrep -f '^([^ ]*/)?node --max-old-space-size=' | wc -l | tr -d ' '; }
log() { echo "$(date -u +%H:%M:%S) $* (own $(own), all $(all))" >> $U/jobs.log; }
B="&deepPicture=on&deepScope=stance&slipShare=third"
mkdir -p $U/quick $U/byte $U/full/off $U/scr $U/p1
echo 0 > $U/own
cd $W
# The probes' queue: the screening's B′ first, then Part 1's four arms (README §0.4); the runner's cap read from $U/own.
python3 -I $H/run.py --bundle $U/bin/probe.mjs --root $U --tw --own 4 --own-file $U/own --cap 8 \
  "screen:scr/Bp=${B}&slipEnd=release" "part1:p1/Bp=${B}&slipEnd=release" "part1:p1/B=${B}" "part1:p1/C=&deepPicture=on&deepScope=stance" "part1:p1/off=" \
  > $U/run.log 2>&1 &
RUN=$!
# The controls with every switch off: the quick report (3) and the Canyon byte check (1).
until [ "$(all)" -le 4 ]; do sleep 15; done
log "start quick + byte"
node $U/bin/stability-report.mjs --mode quick --jobs 3 --out $U/quick > $U/quick.out 2>&1 && echo "exit 0" >> $U/quick.out || echo "exit $?" >> $U/quick.out &
QUICK=$!
( node --max-old-space-size=3200 $U/byte/bench.mjs --spot canyon --steps 3600 --state $U/byte/state-fresh.bin > $U/byte/byte.out 2>&1; echo "exit $?" >> $U/byte/byte.out; date -u +%H:%M:%S > $U/byte/ended ) &
BYTE=$!
wait $BYTE; log "byte done"; echo 1 > $U/own
wait $QUICK; log "quick done"
# The switch-off full report (3) once the runner holds at most 1.
until [ "$(own)" -le 1 ] && [ "$(all)" -le 5 ]; do sleep 10; done
log "start full off"
date -u +%H:%M:%S > $U/full/off.started
node $U/bin/stability-report.mjs --mode full --jobs 3 --out $U/full/off > $U/full/off.out 2>&1; echo "exit $?" >> $U/full/off.out
date -u +%H:%M:%S > $U/full/off.ended
log "full off done"; echo 4 > $U/own
wait $RUN; log "probes done"
