#!/bin/zsh
# 3.8z (3.8v's, paths moved to 38z): the bundles, from the worktree's committed state (src, scripts and the probe clean): the
# carve probe (`carve-probe.ts`), the stability report's two bundles (as `npm run report:stability` builds them), and the
# Canyon byte check's bench (prelude `?canyonWaves=true`). usage: [BIN=bin2 REP=rep2] zsh build.sh
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38z
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/carve-forward
D=docs/research/stability/carve-forward
cd $W
[ -z "$(git status --porcelain -- src scripts $D/carve-probe.ts)" ] || { echo "src, scripts or the probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
BIN=${BIN:-bin}; REP=${REP:-rep}
mkdir -p $A/$BIN $A/$REP $A/byte $A/logs
$R $D/carve-probe.ts -o $A/$BIN/carve-probe.mjs --format esm --platform node > $A/logs/build-probe.log 2>&1 || { cat $A/logs/build-probe.log; exit 1; }
$R scripts/stability-ride.ts -o $A/$REP/stability-ride.mjs --format esm --platform node > $A/logs/build-ride.log 2>&1 || exit 1
$R scripts/stability-report.ts -o $A/$REP/stability-report.mjs --format esm --platform node > $A/logs/build-report.log 2>&1 || exit 1
# The byte check's bench only with the first build (amendment A's rebuild, BIN=bin2 REP=rep2, leaves it).
if [ $BIN = bin ]; then
  $R scripts/m1-cpu-bench.ts -o $A/byte/raw.mjs --format esm --platform node > $A/logs/build-byte.log 2>&1 || exit 1
  { echo "globalThis.location = { search: '?canyonWaves=true' };"; cat $A/byte/raw.mjs; } > $A/byte/bench.mjs
fi
for d in $BIN $REP; do echo "built from $H at $(date -u +%H:%M:%S)" > $A/$d/built.txt; done
cat $A/$BIN/built.txt
