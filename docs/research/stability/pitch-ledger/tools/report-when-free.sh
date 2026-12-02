#!/bin/zsh
# 3.8l (3.8j's): the stability report from this round's bundles once JOBS slots are free machine-wide, from the worktree
# (so the baselines it reads are the branch's). usage: zsh report-when-free.sh <jobs> <mode> <extra> <out dir>
JOBS=$1; MODE=$2; EXTRA=$3; OUT=$4
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/pitch-ledger
count() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | wc -l | tr -d ' ' }
until [ $(count) -le $((8 - JOBS)) ]; do sleep 15; done
echo "start $(date -u +%H:%M:%S) machine-wide $(count): --mode $MODE --jobs $JOBS --extra '$EXTRA' --out $OUT"
cd $W && node $S/38l/${REP:-rep}/stability-report.mjs --mode $MODE --jobs $JOBS --extra "$EXTRA" --out $OUT
echo "exit $? $(date -u +%H:%M:%S)"
