#!/bin/bash
# 3.6y: the full report before the hand-back (--jobs 3), with no plan (the brief's Q7.2).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
U=$S/36y; W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/plan-library
own() { pgrep -f '^([^ ]*/)?node --max-old-space-size=[^ ]* [^ ]*/36y/' | wc -l | tr -d ' '; }
all() { pgrep -f '^([^ ]*/)?node --max-old-space-size=' | wc -l | tr -d ' '; }
cd $W; mkdir -p $U/full
# The launchers' lock (run2.sh, run3.sh) is held from the check until the report's three rides have started, so the
# round never passes 6 of its own processes.
while true; do
  until [ "$(all)" -le 5 ] && [ "$(own)" -le 3 ]; do sleep 15; done
  until mkdir $U/.slot 2>/dev/null; do sleep 2; done
  if [ "$(all)" -le 5 ] && [ "$(own)" -le 3 ]; then break; fi
  rmdir $U/.slot
done
date -u +%H:%M:%S > $U/full/final.started
( node $U/bin/stability-report.mjs --mode full --jobs 3 --out $U/full/final > $U/full/final.out 2>&1; echo "exit $?" >> $U/full/final.out ) &
REP=$!
sleep 40; rmdir $U/.slot
wait $REP
date -u +%H:%M:%S > $U/full/final.ended
