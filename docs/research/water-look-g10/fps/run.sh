#!/bin/zsh
# G10 frame-rate runs (rule 16): ripple-keep 3fd6fda7's method on claude/look-g10 05974c9a (tree = his ride build),
# production, vite preview on 4181, his full address (seeThrough=smooth, foamAlbedo=on, waterLight=half).
# Usage: run.sh <name>   (A-r1, A-r2: Low/Medium/High/Ultra at the 60 cap; B-r1, B-r2: the screen's cap, High's values)
set -e
W=<the G10 worktree at 05974c9a>
OUT=<this folder>/runs
FULL='canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half'
URL="http://127.0.0.1:4181/?$FULL"
name=$1
echo "== $name $(date -u +%H:%M:%S) load $(sysctl -n vm.loadavg) | $(pmset -g batt | tail -1)"
ps -axo pid,etime,command | grep -Ei 'node .*(survey|bench|report|probe|film|stills)' | grep -v grep || true
cd "$W"
case $name in
  A-*) npm run --silent survey:fps -- "$OUT/$name.json" --presets=low,medium,high,ultra --spots=Canyon --swell=Big --rideSeconds=60 --width=1512 --height=982 --commit=05974c9a --url="$URL" ;;
  B-*) npm run --silent survey:fps -- "$OUT/$name.json" --features --spot=Canyon --swell=Big --only="Display cap: screen" --rideSeconds=60 --width=1512 --height=982 --commit=05974c9a --url="$URL" ;;
esac
echo "== $name done $(date -u +%H:%M:%S) | $(pmset -g batt | tail -1)"
