#!/bin/zsh
# 3.9k part 6: the harness bundle, built from this worktree's committed state (src, scripts and the harness clean).
# usage: SCRATCH=<scratch> zsh build.sh
A=$SCRATCH/39k6
W=$SCRATCH/wt/duck-far
cd $W
[ -z "$(git status --porcelain -- src scripts docs/research/stability/duck-far/duck-far.ts)" ] || { echo "src, scripts or the harness not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/logs $A/runs
$R docs/research/stability/duck-far/duck-far.ts -o $A/bin/duck-far.mjs --format esm --platform node > $A/logs/build.log 2>&1 || { cat $A/logs/build.log; exit 1; }
echo "built from $H at $(date -u +%H:%M:%S)" > $A/bin/built.txt
cat $A/bin/built.txt
