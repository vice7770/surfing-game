#!/bin/bash
# 3.6x Part 2, phase B (README §0.14): the shared plans ridden on Canyon Big seeds 1-3 (compress:left|right and the twin,
# all waves, 3.6w's organic drive) and the test wave's four Compress turns, each process under run.sh's rule; then the
# report's own labels (measure.sh, 3.6u's) and the read (part2.py).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
U=$S/36x; H=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/turn-search/docs/research/stability/turn-search
P=$U/p2/plans.json; mkdir -p $U/p2/ride
for seed in 1 2 3; do bash $H/run2.sh p2/ride/big_s$seed MODE=organic SWELL=big SEED=$seed PERIODS=12 SCRIPTS=compress:left,compress:right,twin HOLD=5 TURN_AT=1 TURN_FOR=1 PLANS=$P & sleep 9; done
for tw in catch ride; do for s in compress:left compress:right; do bash $H/run2.sh p2/ride/tw-${tw}_${s/:/_} MODE=tw TW=$tw SCRIPT=$s HOLD=5 TURN_AT=1 TURN_FOR=1 PLANS=$P & sleep 9; done; done
wait
cd /Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/turn-search
bash docs/research/stability/calm-turn/measure.sh $U/bin/stability-report.mjs $U/p2/ride $S/36j/scr/off/tw/tw-catch_twin.jsonl
python3 -I $H/part2.py $S $U/p2/ride --json $U/p2/part2.json > $U/p2/part2.md
echo "$(date -u +%H:%M:%S) p2b done" >> $U/runs.log
