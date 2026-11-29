#!/bin/bash
# 3.6x's controls with the hook present and no plan (README §0, the brief's Q8): the quick report (--jobs 3) and the
# Canyon byte check together, then the full report (--jobs 3). Launched from this file so its shell does not carry the
# process string. A new game process only while fewer than 8 run machine-wide; this round's own counted by `/36x/`.
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
U=$S/36x; W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/turn-search
own() { pgrep -f '^([^ ]*/)?node --max-old-space-size=[^ ]* [^ ]*/36x/' | wc -l | tr -d ' '; }
all() { pgrep -f '^([^ ]*/)?node --max-old-space-size=' | wc -l | tr -d ' '; }
log() { echo "$(date -u +%H:%M:%S) $* (own $(own), all $(all))" >> $U/controls.log; }
cd $W
until [ "$(all)" -le 4 ] && [ "$(own)" -le 2 ]; do sleep 15; done
log "start quick + byte"
( node $U/bin/stability-report.mjs --mode quick --jobs 3 --out $U/quick > $U/quick.out 2>&1; echo "exit $?" >> $U/quick.out; date -u +%H:%M:%S > $U/quick/ended ) &
QUICK=$!
( node --max-old-space-size=3200 $U/byte/bench.mjs --spot canyon --steps 3600 --state $U/byte/state-fresh.bin > $U/byte/byte.out 2>&1; echo "exit $?" >> $U/byte/byte.out; date -u +%H:%M:%S > $U/byte/ended ) &
BYTE=$!
wait $BYTE; log "byte done"
wait $QUICK; log "quick done"
until [ "$(all)" -le 5 ] && [ "$(own)" -le 3 ]; do sleep 15; done
log "start full off"
date -u +%H:%M:%S > $U/full/off.started
node $U/bin/stability-report.mjs --mode full --jobs 3 --out $U/full/off > $U/full/off.out 2>&1; echo "exit $?" >> $U/full/off.out
date -u +%H:%M:%S > $U/full/off.ended
log "full off done"
