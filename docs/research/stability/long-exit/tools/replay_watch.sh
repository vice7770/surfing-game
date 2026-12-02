#!/bin/zsh
# 3.8i part 2: as each remaining wave's search ends, write its replay plans (part2.py search) and launch its fresh replay
# (p2run.py, one job; it waits for a slot), as a job of this shell; exits once every replay has ended (wait).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38i
T=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/long-exit/docs/research/stability/long-exit/tools
typeset -A seed wave
seed=(s1w11 1 s2w6 2 s3w6 3 s3w7 3); wave=(s1w11 11 s2w6 6 s3w6 6 s3w7 7)
left=(s1w11 s2w6 s3w6 s3w7)
while (( ${#left} )); do
  for w in $left; do
    if grep -q '"kind":"done"' $S/p2/$w.jsonl 2>/dev/null; then
      python3 -I $T/part2.py search $S/p2 > $S/out/part2-search-at-$w.out 2>&1
      echo "replay-$w|MODE=replay;SEED=${seed[$w]};WAVE=${wave[$w]};PLANS=$S/p2/replay-$w.plans.json;EXIT_STEP=0.2" > $S/jobs-replay-$w.txt
      cp $S/p2/replay-$w.plans.json $S/out/replay-$w.plans.json
      python3 -I $S/tools/p2run.py $S/jobs-replay-$w.txt 6 8 > $S/p2run-replay-$w.log 2>&1 &
      echo "$(date -u +%H:%M:%S) launched replay-$w"
      left=(${left:#$w})
    fi
  done
  sleep 15
done
echo "$(date -u +%H:%M:%S) all replays launched"
wait
echo "$(date -u +%H:%M:%S) all replays ended"
