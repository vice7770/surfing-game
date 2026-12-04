#!/bin/zsh
# 3.9f (3.9c's build.sh, paths moved): 3.9a's speed probe, unchanged, built from this worktree's committed state.
# usage: zsh build.sh
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/39f
W=$S/wt/speed-budget
cd $W
[ -z "$(git status --porcelain -- src scripts docs/research/stability/speed-read/speed-probe.ts)" ] || { echo "src, scripts or the probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
mkdir -p $A/bin $A/logs
./node_modules/.bin/rolldown docs/research/stability/speed-read/speed-probe.ts -o $A/bin/speed-probe.mjs --format esm --platform node > $A/logs/build-probe.log 2>&1 || { cat $A/logs/build-probe.log; exit 1; }
echo "built from $H at $(date -u +%H:%M:%S)" > $A/bin/built.txt
cat $A/bin/built.txt
