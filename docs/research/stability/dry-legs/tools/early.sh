#!/bin/zsh
# 3.8j: an early look at one finished seed (copied to 38j/early/, labelled there by the report's own code), before the whole run.
# usage: zsh early.sh <seed>
SEED=$1
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38j
T=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/dry-legs/docs/research/stability/dry-legs/tools
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
for bench in b2 b1; do for arm in braced on dry; do
  extra=$B; [ $arm = on ] && extra="$B&deckHollow=on"; [ $arm = dry ] && extra="$B&deckHollow=dry"
  d=$A/early/s$SEED/$bench/$arm; mkdir -p $d; cp $A/runs/$bench/$arm/big_s$SEED.jsonl $d/
  (cd $d && node $A/bin/stability-report.mjs --mode full --only big:s$SEED --reuse --out $d --extra "$extra" > $d/report.log 2>&1)
done; done
cd $A
KINDS=f,o,w,b SEEDS=$SEED python3 -I $T/samerows.py early/s$SEED/b2/braced $S/38h/runs/bl
KINDS=f,o,w,b SEEDS=$SEED python3 -I $T/samerows.py early/s$SEED/b1/braced $S/38h/runs/b1
