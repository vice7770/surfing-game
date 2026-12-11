#!/bin/zsh
# 3.9k part 4: the bundles, built from this worktree's committed state (the probe, the duck report's copy, the duck probe).
# bin/ holds the queue's organic jobs; rep/ the cmd jobs' copies (counted by the queue's reservation, not twice).
# usage: SCRATCH=<scratch> zsh build.sh
A=$SCRATCH/39k4
W=$SCRATCH/wt/ocean-states
cd $W
[ -z "$(git status --porcelain -- src scripts docs/research/stability/speed-read/speed-probe.ts docs/research/stability/ocean-states/duck-ocean.ts)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/rep $A/logs
$R docs/research/stability/speed-read/speed-probe.ts -o $A/bin/speed-probe.mjs --format esm --platform node > $A/logs/build-probe.log 2>&1 || { cat $A/logs/build-probe.log; exit 1; }
cp $A/bin/speed-probe.mjs $A/rep/speed-probe.mjs
$R docs/research/stability/ocean-states/duck-ocean.ts -o $A/rep/duck-ocean.mjs --format esm --platform node > $A/logs/build-duck.log 2>&1 || { cat $A/logs/build-duck.log; exit 1; }
$R docs/research/duck-two-body-2026-10-31/duck-probe.ts -o $A/rep/duck-probe.mjs --format esm --platform node > $A/logs/build-duckprobe.log 2>&1 || { cat $A/logs/build-duckprobe.log; exit 1; }
for d in bin rep; do echo "built from $H at $(date -u +%H:%M:%S)" > $A/$d/built.txt; done
cat $A/bin/built.txt
