#!/bin/zsh
# 3.9h: the bundles, from the worktree's committed state (src, scripts and the round's probes clean). Paths from the
# environment: R39H (the round's scratch folder) and WT (the worktree).
#   bin/climb-probe.mjs   the S-line and bench probe with the climb drive (climb-probe.ts)
#   bin/climb-held.mjs    the bot probe with the climb riders (climb-held.ts)
# usage: R39H=<scratch>/39h WT=<worktree> zsh build.sh [tag]
#   With a tag, the bundles are written as bin/climb-probe-<tag>.mjs and bin/climb-held-<tag>.mjs, so earlier jobs keep
#   the bundle they were registered with.
set -e
A=${R39H:?R39H}
cd ${WT:?WT}
D=docs/research/stability
[ -z "$(git status --porcelain -- src scripts $D/climb-back/climb-probe.ts $D/climb-back/climb-held.ts $D/held-line docs/research/canyon-bar-break/hold)" ] || { echo "src, scripts or the probes are not clean"; git status --porcelain -- src scripts $D; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
T=${1:+-$1}
mkdir -p $A/bin $A/logs
$R $D/climb-back/climb-probe.ts -o $A/bin/climb-probe$T.mjs --format esm --platform node > $A/logs/build-climb-probe$T.log 2>&1 || { echo "build climb-probe failed"; tail -5 $A/logs/build-climb-probe$T.log; exit 1; }
$R $D/climb-back/climb-held.ts -o $A/bin/climb-held$T.mjs --format esm --platform node > $A/logs/build-climb-held$T.log 2>&1 || { echo "build climb-held failed"; tail -5 $A/logs/build-climb-held$T.log; exit 1; }
echo "bundles${T} built from $H at $(date -u +%Y-%m-%dT%H:%M:%SZ)" > $A/bin/built$T.txt
cat $A/bin/built$T.txt
