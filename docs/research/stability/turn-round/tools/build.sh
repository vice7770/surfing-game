#!/bin/zsh
# 3.9j: the bundles, from the worktree's committed state (src, scripts and the round's probes clean). Paths from the
# environment: R39J (the round's scratch folder) and WT (the worktree). Phase 2 only.
#   bin/turn-ride.mjs    the bench probe with the tap (turn-ride.ts = hold-tap.ts + exit-probe.ts)
#   bin/exit-probe.mjs   the bench probe alone (K3, the tap check)
#   bin/entry-merged.mjs 3.8u's entry probe from this tree (K1)
#   bin/entry-base.mjs   3.8u's entry probe from the base tree fc29f773 (K1), via git archive into <scratch>/base-tree
#   bin/bot-probe.mjs    the extended bot probe (part C)
#   rep/stability-ride.mjs, rep/stability-report.mjs   as `npm run report:stability` builds them
# usage: R39J=<scratch> WT=<worktree> zsh build.sh
set -e
A=${R39J:?R39J}
cd ${WT:?WT}
D=docs/research/stability
[ -z "$(git status --porcelain -- src scripts $D/turn-round $D/exit-early/exit-probe.ts $D/entry-pace/entry-probe.ts docs/research/canyon-bar-break/hold)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/rep $A/logs
$R $D/turn-round/turn-ride.ts -o $A/bin/turn-ride.mjs --format esm --platform node > $A/logs/build-turn-ride.log 2>&1
$R $D/exit-early/exit-probe.ts -o $A/bin/exit-probe.mjs --format esm --platform node > $A/logs/build-exit-probe.log 2>&1
$R $D/entry-pace/entry-probe.ts -o $A/bin/entry-merged.mjs --format esm --platform node > $A/logs/build-entry-merged.log 2>&1
$R $D/turn-round/bot-probe.ts -o $A/bin/bot-probe.mjs --format esm --platform node > $A/logs/build-bot-probe.log 2>&1
$R scripts/stability-ride.ts -o $A/rep/stability-ride.mjs --format esm --platform node > $A/logs/build-ride.log 2>&1
$R scripts/stability-report.ts -o $A/rep/stability-report.mjs --format esm --platform node > $A/logs/build-report.log 2>&1
# The base tree (the brief's base, before the port): its own entry probe, for K1.
rm -rf $A/base-tree && mkdir -p $A/base-tree
git archive fc29f773 src scripts docs/research/stability/entry-pace package.json tsconfig.json | tar -x -C $A/base-tree
ln -sfn $PWD/node_modules $A/base-tree/node_modules
( cd $A/base-tree && ./node_modules/.bin/rolldown docs/research/stability/entry-pace/entry-probe.ts -o $A/bin/entry-base.mjs --format esm --platform node ) > $A/logs/build-entry-base.log 2>&1
for d in bin rep; do echo "built from $H at $(date -u +%H:%M:%S); entry-base from fc29f773" > $A/$d/built.txt; done
cat $A/bin/built.txt
