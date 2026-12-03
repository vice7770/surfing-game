#!/bin/zsh
# 3.8y: the bundles, from the worktree's committed state (src, scripts and this round's probes clean): the game probe
# (`place-probe.ts`) and the lab (`lab/place-lab.ts`). usage: zsh build.sh
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38y
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/rider-place
D=docs/research/stability/rider-place
cd $W
[ -z "$(git status --porcelain -- src scripts $D/place-probe.ts $D/lab docs/research/stability/rail-pull/lab)" ] || { echo "src, scripts or the probes not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/logs
$R $D/place-probe.ts -o $A/bin/place-probe.mjs --format esm --platform node > $A/logs/build-probe.log 2>&1 || { cat $A/logs/build-probe.log; exit 1; }
$R $D/lab/place-lab.ts -o $A/bin/place-lab.mjs --format esm --platform node > $A/logs/build-lab.log 2>&1 || { cat $A/logs/build-lab.log; exit 1; }
echo "built from $H at $(date -u +%H:%M:%S)" > $A/bin/built.txt
cat $A/bin/built.txt
