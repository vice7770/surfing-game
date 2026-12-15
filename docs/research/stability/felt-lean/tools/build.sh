#!/bin/zsh
# The felt-lean round: this round's probe bundle (`../felt-probe.ts`) from the worktree's committed state.
# Paths from the environment: R39V (the round's scratch folder) and WT (the worktree).
# usage: R39V=<session scratch>/fl1 WT=<worktree> zsh build.sh     -> bin/felt-probe.mjs
set -e
A=${R39V:?R39V}
cd ${WT:?WT}
D=docs/research/stability/felt-lean
C=docs/research/stability/carve-falls
[ -z "$(git status --porcelain -- src scripts $D/felt-probe.ts $C/rail-rows.ts $C/rail-rows-data.ts $C/am-tap.ts $C/body-measure.ts)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
mkdir -p $A/bin $A/logs
./node_modules/.bin/rolldown $D/felt-probe.ts -o $A/bin/felt-probe.mjs --format esm --platform node > $A/logs/build-felt-probe.log 2>&1 || { echo "the build failed"; tail -5 $A/logs/build-felt-probe.log; exit 1; }
echo "felt-probe bundle built from $H at $(date -u +%H:%M:%S), sha256 $(shasum -a 256 $A/bin/felt-probe.mjs | cut -c1-16)" > $A/bin/built-felt-probe.txt
cat $A/bin/built-felt-probe.txt
