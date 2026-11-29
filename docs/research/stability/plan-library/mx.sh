#!/bin/bash
# 3.6y Part 2 (README §0.6): the matrix, one MODE=matrix process per wave given as s<seed>w<wave> arguments, each riding
# <scratch>/36y/matrix/s<seed>w<wave>.plans.json (library.py) on both sides with the two no-plan controls; run2.sh's slots.
H=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/plan-library/docs/research/stability/plan-library
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36y
for sw in "$@"; do
  s=${sw#s}; s=${s%w*}; w=${sw#*w}
  nohup bash $H/run3.sh matrix/$sw MODE=matrix SEED=$s WAVE=$w PLANS=$U/matrix/$sw.plans.json > /dev/null 2>&1 &
  sleep 9
done
