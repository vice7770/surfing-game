#!/bin/bash
# 3.6y: after Part 1's 18 search processes are done, the library (library.py) and the matrix's 18 processes (mx.sh),
# s3 w3 first (its cost read from its own rows); the rest queue behind it on run3.sh's slots.
H=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/plan-library/docs/research/stability/plan-library
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad; U=$S/36y
until [ $(grep -c "done p1/" $U/runs.log) -ge 18 ]; do sleep 30; done
python3 -I $H/library.py $S $H/results/cases.json > $U/library.md 2>&1
echo "$(date -u +%H:%M:%S) library written" >> $U/runs.log
bash $H/mx.sh s3w3
sleep 30
bash $H/mx.sh s1w5 s1w6 s1w8 s1w9 s1w11 s1w13 s2w5 s2w6 s2w10 s2w12 s2w15 s2w16 s3w6 s3w7 s3w9 s3w10 s3w13
