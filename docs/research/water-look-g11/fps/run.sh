#!/bin/zsh
# G11 phase 0e frame-rate runs (rule 16): G10's method (claude/look-g10 d59bfc12, fps/run.sh) on claude/foam-body
# a88d68e1 (his ride build's tree plus the band by crest and the notch fix), production (`vite build`), `vite preview` on
# 4182, his full address plus `&foamBody=band`.
# Usage: run.sh <name>   (A-r1, A-r2: Low/Medium/High/Ultra at the 60 cap; B-r1, B-r2: the screen's cap, High's values;
#                         A-off: the four presets with the band off, on this build;
#                         U-on-N / U-N-off: Ultra alone at the 60 cap, band on / off, the interleaved control)
set -e
W=<the foam-notch worktree at a88d68e1>
OUT=<this folder>/runs
FULL='canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half'
BAND='&foamBody=band'
name=$1
[[ $name == *-off ]] && BAND=''
URL="http://127.0.0.1:4182/?$FULL$BAND"
echo "== $name $(date -u +%H:%M:%S) load $(sysctl -n vm.loadavg) | $(pmset -g batt | tail -1) | band '${BAND}'"
ps -axo pid,etime,command | grep -Ei 'node .*(survey|bench|report|probe|film|stills)' | grep -v grep || true
cd "$W"
case $name in
  A-*) npm run --silent survey:fps -- "$OUT/$name.json" --presets=low,medium,high,ultra --spots=Canyon --swell=Big --rideSeconds=60 --width=1512 --height=982 --commit=a88d68e1 --url="$URL" ;;
  U-*) npm run --silent survey:fps -- "$OUT/$name.json" --presets=ultra --spots=Canyon --swell=Big --rideSeconds=60 --width=1512 --height=982 --commit=a88d68e1 --url="$URL" ;;
  B-*) npm run --silent survey:fps -- "$OUT/$name.json" --features --spot=Canyon --swell=Big --only="Display cap: screen" --rideSeconds=60 --width=1512 --height=982 --commit=a88d68e1 --url="$URL" ;;
esac
echo "== $name done $(date -u +%H:%M:%S) load $(sysctl -n vm.loadavg) | $(pmset -g batt | tail -1)"
