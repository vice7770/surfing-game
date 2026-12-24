#!/bin/zsh
# ride.sh <M|B><sea><o|n>: one run: Medium or Big, the sea's number, the older straight map or the new one (`canyonLine=reef`).
# Build first, from the repository's root: npx rolldown docs/research/stability/first-turn-new-waves/turn.ts -o dist/turn.mjs --format esm --platform node
# address-o.txt and address-n.txt beside this file: the owner's address of 16 to 23 December and the one since then. A run takes 5 to 15 minutes and about 2.5 GB.
D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../../../.." && pwd)"; n=$1; OUTDIR=${RIDES:-$D/out}; mkdir -p $OUTDIR
case $n in M*) swell=medium;; B*) swell=big;; *) exit 2;; esac
sea=${n#[MB]}; sea=${sea%[on]}; address=$D/address-${n: -1}.txt
SIDES=along,straight,late,less,sole,r2-1+told
ADDRESS=$address SWELL=$swell SEED=$sea PERIODS=11 STARTS=today,@-6:0,@6:0,@0:10 \
ARMS=along,straight,check,late,less,sole,crouch,crouchstraight,tall,tallstraight,none-0.2,none-0.5,r2-0.2,r2-0.5,l2-0.2,l2-0.5,l2-1,l2-straight,none-0.2+told,none-0.5+told,none-1+told,none-straight+told,r2-0.2+told,r2-0.5+told,r2-1+told,r2-straight+told,l2-0.2+told,l2-0.5+told,l2-1+told,l2-straight+told \
SIDE=$SIDES/$SIDES/along,straight KEYS=$D/keys.txt OUT=$OUTDIR/$n.jsonl node --max-old-space-size=2500 $R/dist/turn.mjs
