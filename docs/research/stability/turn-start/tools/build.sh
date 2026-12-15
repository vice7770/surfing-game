#!/bin/zsh
# Round T: the probe's bundle, from the worktree's committed state (src, scripts and the probe files clean).
# usage: R39V=<scratch>/ts1 WT=<worktree> zsh build.sh [tag]   ->  <scratch>/ts1/bin/turn-probe[-tag].mjs
set -e
A=${R39V:?R39V}
cd ${WT:?WT}
D=docs/research/stability
[ -z "$(git status --porcelain -- src scripts $D/turn-start/turn-probe.ts $D/carve-falls/rail-rows.ts $D/carve-falls/rail-rows-data.ts $D/carve-falls/am-tap.ts $D/carve-falls/body-measure.ts)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
mkdir -p $A/bin $A/logs
OUT=turn-probe; [ -n "$1" ] && OUT=turn-probe-$1
./node_modules/.bin/rolldown $D/turn-start/turn-probe.ts -o $A/bin/$OUT.mjs --format esm --platform node > $A/logs/build-$OUT.log 2>&1 || { echo "build $OUT failed"; tail -5 $A/logs/build-$OUT.log; exit 1; }
echo "$OUT bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-$OUT.txt
cat $A/bin/built-$OUT.txt
