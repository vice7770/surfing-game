#!/bin/zsh
# crests.sh <tag> <seed> [waves]: where the crests and the foam are on a recorded sea (crests.ts, bundled to bin/crests.mjs). Run beside launch.py;
# SURFER_SCRATCH is the folder with the surfer track's recorded seas and its jobs file.
A=${0:A:h}
EXTRA=$(grep '^A|' $SURFER_SCRATCH/wt/felt-lean/docs/research/stability/felt-lean/jobs-p1.txt | head -1 | cut -d'|' -f6)
ADD=""; [[ $1 == steep* ]] && ADD="&canyonPocket=on"
SEA=$A/sea/$1_s$2; [[ $1 == today ]] && SEA=$SURFER_SCRATCH/rs/sea/big_s$2
mkdir -p $A/crests
SEARCH="?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep${EXTRA}${ADD}" SWELL=big SEED=$2 SEA=$SEA WAVES=$3 OUT=$A/crests/$1_s$2${3:+_w$3}.jsonl EVERY=${EVERY:-0.5} $A/slot.sh node --max-old-space-size=4000 $A/bin/crests.mjs
