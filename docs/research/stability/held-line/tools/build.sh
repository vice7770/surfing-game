#!/bin/zsh
# 3.9q: the bundles, from the worktree's committed state (src, scripts and the round's probes clean). Paths from the
# environment: R39Q (the round's scratch folder) and WT (the worktree).
#   bin/held-probe.mjs    1b: 3.9j's bot probe with the read-only tap (held-probe.ts)
#   bin/sline-probe.mjs   1a: 3.9j's bench probe with the S-line drive (sline-probe.ts)
# usage: R39Q=<scratch>/39q WT=<worktree> zsh build.sh
set -e
A=${R39Q:?R39Q}
cd ${WT:?WT}
D=docs/research/stability
[ -z "$(git status --porcelain -- src scripts $D/held-line/held-probe.ts $D/held-line/sline-probe.ts docs/research/canyon-bar-break/hold)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/logs
$R $D/held-line/held-probe.ts -o $A/bin/held-probe.mjs --format esm --platform node > $A/logs/build-held-probe.log 2>&1
$R $D/held-line/sline-probe.ts -o $A/bin/sline-probe.mjs --format esm --platform node > $A/logs/build-sline-probe.log 2>&1
echo "built from $H at $(date -u +%H:%M:%S)" > $A/bin/built.txt
cat $A/bin/built.txt
