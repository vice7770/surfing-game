#!/bin/bash
# 3.6y Part 3's confirmation (README §0.7): every primary pick replayed fresh (MODE=replay, one process per wave, the
# picked plans with their cases' scripts, <scratch>/36y/confirm/s<seed>w<wave>.plans.json from matrix.py read).
H=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/plan-library/docs/research/stability/plan-library
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36y
for p in $U/confirm/s*w*.plans.json; do
  sw=$(basename $p .plans.json); s=${sw#s}; s=${s%w*}; w=${sw#*w}
  nohup bash $H/run3.sh confirm/$sw MODE=replay SEED=$s WAVE=$w PLANS=$p > /dev/null 2>&1 &
  sleep 9
done
