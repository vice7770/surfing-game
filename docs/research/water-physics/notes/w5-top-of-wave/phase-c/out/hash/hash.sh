#!/bin/zsh
# W5 phase C off-arm hash: the parent's bundle and the switch's, without the switch; the switch's with ref.
S=${0:A:h}
BASE='?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth'
mkdir -p $S/hash
SEARCH="$BASE" SEED=1 nice -n 15 node --max-old-space-size=3000 $S/bin/sea-hash-base.mjs > $S/hash/base-off.jsonl 2> $S/hash/base-off.err &
SEARCH="$BASE" SEED=1 nice -n 15 node --max-old-space-size=3000 $S/bin/sea-hash-new.mjs > $S/hash/new-off.jsonl 2> $S/hash/new-off.err &
SEARCH="$BASE&crestShape=ref" SEED=1 nice -n 15 node --max-old-space-size=3000 $S/bin/sea-hash-new.mjs > $S/hash/new-ref.jsonl 2> $S/hash/new-ref.err &
wait
echo done
