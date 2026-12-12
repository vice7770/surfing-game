#!/bin/zsh
# 3.9t gate A: the bundle, from the worktree's committed state (src, scripts and the probe clean), as `claude/held-line`'s
# `tools/build.sh p16y` built phase 16's hands' bundle. Paths from the environment: R39T (the round's scratch folder) and
# WT (the worktree).
#   bin/line-probe.mjs   gate A: this folder's `sline-probe.ts` (phase 16's hands inside the solve, and the line arms).
# usage: R39T=<scratch>/39t WT=<worktree> zsh build.sh
set -e
A=${R39T:?R39T}
cd ${WT:?WT}
D=docs/research/stability/line-design
[ -z "$(git status --porcelain -- src scripts $D/sline-probe.ts $D/rail-rows.ts $D/rail-rows-data.ts $D/am-tap.ts $D/body-measure.ts)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/logs
$R $D/sline-probe.ts -o $A/bin/line-probe.mjs --format esm --platform node > $A/logs/build-line-probe.log 2>&1 || { echo "build line-probe failed"; tail -5 $A/logs/build-line-probe.log; exit 1; }
echo "gate A bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-gateA.txt
cat $A/bin/built-gateA.txt
