#!/bin/zsh
# The bench's two bundles, from the committed probe. `late-probe.mjs`: this branch's `src`. `today-probe.mjs`: the same probe on
# Vicente's build's `src` (b4a0dd21, without the switch's code), for L3's first half.
# usage: R39V=<session scratch>/lp1 WT=<worktree> zsh build.sh
set -e
A=${R39V:?R39V}
cd ${WT:?WT}
D=docs/research/stability
F=$D/carve-falls
[ -z "$(git status --porcelain -- src scripts $D/late-press/late-probe.ts $F)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
mkdir -p $A/bin $A/logs $A/today
rm -rf $A/today/src $A/today/scripts $A/today/docs
git archive b4a0dd21 src scripts package.json tsconfig.json | tar -x -C $A/today
git archive HEAD $D/late-press/late-probe.ts $F | tar -x -C $A/today
ln -sfn $WT/node_modules $A/today/node_modules
for x in "${WT}:late" "${A}/today:today"; do
  cd ${x%:*}
  $WT/node_modules/.bin/rolldown $D/late-press/late-probe.ts -o $A/bin/${x##*:}-probe.mjs --format esm --platform node > $A/logs/build-${x##*:}.log 2>&1 || { echo "build failed"; tail -5 $A/logs/build-${x##*:}.log; exit 1; }
done
cd $WT
echo "built from $(git rev-parse --short=8 HEAD) (today's src: b4a0dd21) at $(date -u +%H:%M:%S)" | tee $A/bin/built.txt
