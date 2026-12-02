#!/bin/zsh
# 3.8j: run the stability report (this round's bundles) once at least JOBS slots are free machine-wide (fewer than 9 - JOBS
# game processes), from the worktree (so the baselines it reads are the branch's).
# usage: zsh report-when-free.sh <jobs> <mode> <extra> <out dir>
JOBS=$1; MODE=$2; EXTRA=$3; OUT=$4
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/dry-legs
count() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | wc -l | tr -d ' ' }
# Not before this round's own probe queue has started all its jobs (WAIT_STARTS 'start' lines in its log), so the two never
# race each other for the same slots.
QLOG=$S/38j/queue-main.log
until [ $(grep -c ' start ' $QLOG 2>/dev/null || echo 0) -ge ${WAIT_STARTS:-0} ] && [ $(count) -le $((8 - JOBS)) ]; do sleep 15; done
echo "start $(date -u +%H:%M:%S) machine-wide $(count): --mode $MODE --jobs $JOBS --extra '$EXTRA' --out $OUT"
cd $W && node $S/38j/rep/stability-report.mjs --mode $MODE --jobs $JOBS --extra "$EXTRA" --out $OUT
echo "exit $? $(date -u +%H:%M:%S)"
