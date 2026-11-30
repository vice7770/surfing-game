#!/bin/bash
# 3.7a's full report before the hand-back (README §0.6, control 2): --mode full --jobs 3, started while this round has at
# most 3 processes and the machine at most 5, holding run.sh's lock while it starts (so the round stays within 6).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
U=$S/36la; W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/look-ahead
own() { pgrep -f '^([^ ]*/)?node --max-old-space-size=[^ ]* [^ ]*/36la/' | wc -l | tr -d ' '; }
all() { pgrep -f '^([^ ]*/)?node --max-old-space-size=' | wc -l | tr -d ' '; }
log() { echo "$(date -u +%H:%M:%S) $* (own $(own), all $(all))" >> $U/controls.log; }
cd $W
until mkdir $U/.slot 2>/dev/null; do sleep 2; done
until [ "$(own)" -le 3 ] && [ "$(all)" -le 5 ]; do sleep 15; done
log "start full"
mkdir -p $U/full
( node $U/bin/stability-report.mjs --mode full --jobs 3 --out $U/full/final > $U/full/final.out 2>&1; echo "exit $?" >> $U/full/final.out; date -u +%H:%M:%S > $U/full/ended ) &
F=$!
sleep 30; rmdir $U/.slot
wait $F; log "full done"
