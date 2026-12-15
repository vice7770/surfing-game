#!/bin/zsh
# Round B: this round's own probe bundle (`../carve-probe-dt.ts`, the shared bench's copy with the read-only key LQALL),
# from the worktree's committed state. Paths from the environment: R39V (the round's scratch folder) and WT (the worktree).
# usage: R39V=<session scratch>/dt1 WT=<worktree> zsh build.sh [tag]     -> bin/carve-probe-dt[-tag].mjs
set -e
A=${R39V:?R39V}
cd ${WT:?WT}
D=docs/research/stability/deep-turn
C=docs/research/stability/carve-falls
[ -z "$(git status --porcelain -- src scripts $D/carve-probe-dt.ts $C/rail-rows.ts $C/rail-rows-data.ts $C/am-tap.ts $C/body-measure.ts)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/logs
OUT=carve-probe-dt; [ -n "$1" ] && OUT=carve-probe-dt-$1
$R $D/carve-probe-dt.ts -o $A/bin/$OUT.mjs --format esm --platform node > $A/logs/build-$OUT.log 2>&1 || { echo "build $OUT failed"; tail -5 $A/logs/build-$OUT.log; exit 1; }
echo "$OUT bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-$OUT.txt
cat $A/bin/built-$OUT.txt
