#!/bin/zsh
# The stance table's probe, bundled from the worktree's committed state (src, scripts and the probe files clean), as
# `../carve-falls/tools/build.sh` builds its own.
# (Until the let-go test the base was c885add4; b4a0dd21 is Vicente's build with ?bothHeld, merged.)
# usage: R39V=<session scratch>/st1 WT=<worktree> zsh build.sh
set -e
A=${R39V:?R39V}
cd ${WT:?WT}
D=docs/research/stability
F=$D/carve-falls
[ -z "$(git status --porcelain -- src scripts $D/stance-table/stance-probe.ts $F/rail-rows.ts $F/rail-rows-data.ts $F/am-tap.ts $F/body-measure.ts)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
[ -z "$(git diff --stat b4a0dd21 HEAD -- src scripts)" ] || { echo "src or scripts differ from b4a0dd21"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
mkdir -p $A/bin $A/logs
./node_modules/.bin/rolldown $D/stance-table/stance-probe.ts -o $A/bin/${NAME:-stance-probe}.mjs --format esm --platform node > $A/logs/build.log 2>&1 || { echo "build failed"; tail -5 $A/logs/build.log; exit 1; }
echo "${NAME:-stance-probe} bundle built from $H at $(date -u +%H:%M:%S)" | tee -a $A/bin/built.txt
