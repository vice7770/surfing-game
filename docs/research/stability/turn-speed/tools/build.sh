#!/bin/zsh
# 3.9u phase 1: the probe's bundle, from the worktree's committed state (src, scripts and the probe files clean), as
# 3.9t's `tools/build.sh` built its own. Paths from the environment: R39U (the round's scratch folder) and WT (the worktree).
#   bin/turn-probe.mjs   this folder's `turn-probe.ts` (3.9h's climb probe, his address of today reaching the rider whole).
#   bin/turn-probe-<tag>.mjs  the same file under another name (a later commit's bundle beside the first).
# usage: R39U=<scratch>/39u WT=<worktree> zsh build.sh [tag]
set -e
A=${R39U:?R39U}
cd ${WT:?WT}
D=docs/research/stability/turn-speed
[ -z "$(git status --porcelain -- src scripts $D/turn-probe.ts $D/rail-rows.ts $D/rail-rows-data.ts $D/am-tap.ts $D/body-measure.ts)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/logs
OUT=turn-probe; [ -n "$1" ] && OUT=turn-probe-$1
$R $D/turn-probe.ts -o $A/bin/$OUT.mjs --format esm --platform node > $A/logs/build-$OUT.log 2>&1 || { echo "build $OUT failed"; tail -5 $A/logs/build-$OUT.log; exit 1; }
echo "$OUT bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-$OUT.txt
cat $A/bin/built-$OUT.txt
