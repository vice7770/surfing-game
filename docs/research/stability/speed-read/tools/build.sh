#!/bin/zsh
# 3.9a: the bundles, from the worktree's committed state (src, scripts and this round's probes clean): the game probe
# (`speed-probe.ts`) and the lab (`lab/speed-lab.ts`). usage: zsh build.sh   (3.8y's build.sh, paths moved)
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/39a
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/speed-read
D=docs/research/stability/speed-read
cd $W
[ -z "$(git status --porcelain -- src scripts $D/speed-probe.ts $D/lab docs/research/stability/rail-pull/lab)" ] || { echo "src, scripts or the probes not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/logs
$R $D/speed-probe.ts -o $A/bin/speed-probe.mjs --format esm --platform node > $A/logs/build-probe.log 2>&1 || { cat $A/logs/build-probe.log; exit 1; }
$R $D/lab/speed-lab.ts -o $A/bin/speed-lab.mjs --format esm --platform node > $A/logs/build-lab.log 2>&1 || { cat $A/logs/build-lab.log; exit 1; }
echo "built from $H at $(date -u +%H:%M:%S)" > $A/bin/built.txt
cat $A/bin/built.txt
