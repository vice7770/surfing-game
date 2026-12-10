#!/bin/zsh
# Tonight's frame-rate runs (scratch): G7's method on his ride build (a8cabeee, production, vite preview on 4179),
# his full address, `rippleKeep` off and on. Usage: run.sh <name>   (A-off-r1, A-on-r1, ..., BC-off-r1, BC-on-r1, ...)
set -e
W=<the ride build worktree>
OUT=<this folder>/runs
FULL='canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=on&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress'
name=$1
case $name in
  *-on-*) URL="http://localhost:4179/?$FULL&rippleKeep=on" ;;
  *) URL="http://localhost:4179/?$FULL" ;;
esac
echo "== $name $(date -u +%H:%M:%S) load $(sysctl -n vm.loadavg)"
ps -axo pid,etime,command | grep -Ei 'node .*(survey|bench|report|probe|film|stills)|39q|held-line|up-probe' | grep -v grep || true
cd "$W"
case $name in
  A-*) npm run --silent survey:fps -- "$OUT/$name.json" --features --spot=Canyon --swell=Big --only="Display cap: screen" --rideSeconds=60 --width=1512 --height=982 --commit=a8cabeee --url="$URL" ;;
  BC-*) npm run --silent survey:fps -- "$OUT/$name.json" --presets=high,ultra --spots=Canyon --swell=Big --rideSeconds=60 --width=1512 --height=982 --commit=a8cabeee --url="$URL" ;;
esac
echo "== $name done $(date -u +%H:%M:%S)"
