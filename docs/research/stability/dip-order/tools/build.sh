#!/bin/zsh
# 3.8q: the bundles, from the worktree's committed state (run with a clean `src` and `scripts`): the dip probe (3.8l's
# pitch-probe.ts, unchanged), the stability report's two bundles (as `npm run report:stability` builds them), and the Canyon
# byte check's bench (prelude `?canyonWaves=true`, as 3.8c's controls). usage: zsh build.sh
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38q
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/dip-order
cd $W
[ -z "$(git status --porcelain -- src scripts docs/research/stability/pitch-ledger/pitch-probe.ts)" ] || { echo "src or scripts not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/rep $A/byte
$R docs/research/stability/pitch-ledger/pitch-probe.ts -o $A/bin/dip-probe.mjs --format esm --platform node > $A/logs/build-probe.log 2>&1 || exit 1
$R scripts/stability-ride.ts -o $A/rep/stability-ride.mjs --format esm --platform node > $A/logs/build-ride.log 2>&1 || exit 1
$R scripts/stability-report.ts -o $A/rep/stability-report.mjs --format esm --platform node > $A/logs/build-report.log 2>&1 || exit 1
$R scripts/m1-cpu-bench.ts -o $A/byte/raw.mjs --format esm --platform node > $A/logs/build-byte.log 2>&1 || exit 1
{ echo "globalThis.location = { search: '?canyonWaves=true' };"; cat $A/byte/raw.mjs; } > $A/byte/bench.mjs
for d in bin rep byte; do echo "built from $H at $(date -u +%H:%M:%S)" > $A/$d/built.txt; done
cat $A/bin/built.txt
