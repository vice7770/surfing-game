#!/bin/zsh
# 3.9k part 7 (part 5's build, paths moved): the probe bundle, built from this worktree's committed state (src, scripts and the probe clean).
# bin/ holds the queue's organic jobs; rep/ the cmd jobs' copy (counted by the queue's reservation, not twice).
# usage: SCRATCH=<scratch> zsh build.sh
A=$SCRATCH/39k7
W=$SCRATCH/wt/climb-under
cd $W
[ -z "$(git status --porcelain -- src scripts docs/research/stability/speed-read/speed-probe.ts)" ] || { echo "src, scripts or the probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/rep $A/logs $A/runs
$R docs/research/stability/speed-read/speed-probe.ts -o $A/bin/speed-probe.mjs --format esm --platform node > $A/logs/build-probe.log 2>&1 || { cat $A/logs/build-probe.log; exit 1; }
cp $A/bin/speed-probe.mjs $A/rep/speed-probe.mjs
for d in bin rep; do echo "built from $H at $(date -u +%H:%M:%S)" > $A/$d/built.txt; done
cat $A/bin/built.txt
