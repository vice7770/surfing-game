#!/bin/bash
# 3.7b's controls at the start (README §0.6, the brief's Q7.2): the quick report (--jobs 3) and the Canyon byte check
# together, from this round's bundles (byte-identical to 3.7a's). A start only while this round has at most 2 processes and
# the machine at most 4 (so the report's 3 and the byte check's 1 stay within 6 and 8).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
U=$S/37b; W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/reflex
own() { pgrep -f '^([^ ]*/)?node --max-old-space-size=[^ ]* [^ ]*/37b/' | wc -l | tr -d ' '; }
all() { pgrep -f '^([^ ]*/)?node --max-old-space-size=' | wc -l | tr -d ' '; }
log() { echo "$(date -u +%H:%M:%S) $* (own $(own), all $(all))" >> $U/controls.log; }
cd $W
until mkdir $U/.slot 2>/dev/null; do sleep 2; done
until [ "$(all)" -le 4 ] && [ "$(own)" -le 2 ]; do sleep 15; done
log "start quick + byte"
( node $U/bin/stability-report.mjs --mode quick --jobs 3 --out $U/quick > $U/quick.out 2>&1; echo "exit $?" >> $U/quick.out; date -u +%H:%M:%S > $U/quick/ended ) &
QUICK=$!
( rm -f $U/byte/state-fresh.bin; node --max-old-space-size=3200 $U/byte/bench.mjs --spot canyon --steps 3600 --state $U/byte/state-fresh.bin > $U/byte/byte.out 2>&1; echo "exit $?" >> $U/byte/byte.out; date -u +%H:%M:%S > $U/byte/ended ) &
BYTE=$!
sleep 20; rmdir $U/.slot
wait $BYTE; log "byte done"
wait $QUICK; log "quick done"
