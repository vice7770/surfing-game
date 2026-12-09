#!/bin/zsh
# 3.9m (3.9i's build.sh, paths moved to 39m and board-volume): the speed probe, the turn-ride probe, the statics and the
# stability report (its ride through knobs-env), built from this worktree's committed state. R39M is the round's scratch folder.
# usage: R39M=<scratch>/39m W=<scratch>/wt/board-volume zsh build.sh
A=${R39M:?set R39M}
cd ${W:?set W}
[ -z "$(git status --porcelain -- src scripts docs/research/stability/speed-read/speed-probe.ts docs/research/stability/board-volume/tools)" ] || { echo "src, scripts, the probe or the tools not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/rep $A/logs
$R docs/research/stability/speed-read/speed-probe.ts -o $A/bin/speed-probe.mjs --format esm --platform node > $A/logs/build-probe.log 2>&1 || { cat $A/logs/build-probe.log; exit 1; }
$R docs/research/stability/turn-round/turn-ride.ts -o $A/bin/turn-ride.mjs --format esm --platform node > $A/logs/build-turn.log 2>&1 || { cat $A/logs/build-turn.log; exit 1; }
$R docs/research/stability/board-volume/tools/statics.ts -o $A/bin/statics.mjs --format esm --platform node > $A/logs/build-statics.log 2>&1 || { cat $A/logs/build-statics.log; exit 1; }
$R docs/research/stability/board-volume/tools/stability-ride-knobs.ts -o $A/rep/stability-ride.mjs --format esm --platform node > $A/logs/build-ride.log 2>&1 || { cat $A/logs/build-ride.log; exit 1; }
$R scripts/stability-report.ts -o $A/rep/stability-report.mjs --format esm --platform node > $A/logs/build-report.log 2>&1 || { cat $A/logs/build-report.log; exit 1; }
for d in bin rep; do echo "built from $H at $(date -u +%H:%M:%S)" > $A/$d/built.txt; done
cat $A/bin/built.txt
