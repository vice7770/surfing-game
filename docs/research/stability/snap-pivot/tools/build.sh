#!/bin/zsh
# 3.9s: the round's bundles, from the worktree's committed state (src, scripts and the round's probes clean). Paths
# from the environment: R39S (the round's scratch folder) and WT (the worktree).
#   bin/snap-probe<-tag>.mjs   flat water (snap-probe.ts, MODE=flat)
#   bin/snap-face<-tag>.mjs    the face (snap-face.ts)
#   bin/climb-probe<-tag>.mjs  the first climbs (climb-probe.ts, MODE=organic)
# usage: R39S=<scratch>/39s WT=<worktree> zsh build.sh [tag]
#   With a tag the bundles keep the tag in their names, so earlier jobs keep the bundle they were run with.
set -e
A=${R39S:?R39S}
cd ${WT:?WT}
D=docs/research/stability
P=$D/snap-pivot
[ -z "$(git status --porcelain -- src scripts $P/snap-probe.ts $P/snap-face.ts $P/snap-tap.ts $P/climb-probe.ts $P/entry-law.ts $D/held-line docs/research/canyon-bar-break/hold)" ] || { echo "src, scripts or the probes are not clean"; git status --porcelain -- src scripts $P; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
T=${1:+-$1}
mkdir -p $A/bin $A/logs
for b in snap-probe snap-face climb-probe; do
  $R $P/$b.ts -o $A/bin/$b$T.mjs --format esm --platform node > $A/logs/build-$b$T.log 2>&1 || { echo "build $b failed"; tail -5 $A/logs/build-$b$T.log; exit 1; }
done
echo "bundles${T} built from $H at $(date -u +%Y-%m-%dT%H:%M:%SZ)" > $A/bin/built$T.txt
shasum -a 256 $A/bin/snap-probe$T.mjs $A/bin/snap-face$T.mjs $A/bin/climb-probe$T.mjs | sed "s|$A|<scratch>/39s|" >> $A/bin/built$T.txt
cat $A/bin/built$T.txt
