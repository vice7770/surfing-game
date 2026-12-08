#!/bin/zsh
# 3.9i (3.9g's build.sh, paths moved to 39i and prone-probe): the speed probe and the stability report, built from this worktree's committed state.
# usage: zsh build.sh
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/39i
W=$S/wt/prone-probe
cd $W
[ -z "$(git status --porcelain -- src scripts docs/research/stability/speed-read/speed-probe.ts)" ] || { echo "src, scripts or the probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/rep $A/logs
$R docs/research/stability/speed-read/speed-probe.ts -o $A/bin/speed-probe.mjs --format esm --platform node > $A/logs/build-probe.log 2>&1 || { cat $A/logs/build-probe.log; exit 1; }
$R scripts/stability-ride.ts -o $A/rep/stability-ride.mjs --format esm --platform node > $A/logs/build-ride.log 2>&1 || { cat $A/logs/build-ride.log; exit 1; }
$R scripts/stability-report.ts -o $A/rep/stability-report.mjs --format esm --platform node > $A/logs/build-report.log 2>&1 || { cat $A/logs/build-report.log; exit 1; }
for d in bin rep; do echo "built from $H at $(date -u +%H:%M:%S)" > $A/$d/built.txt; done
cat $A/bin/built.txt
