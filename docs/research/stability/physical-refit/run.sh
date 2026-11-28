#!/bin/bash
# 3.6n's held-out twin runs (README §0.5): 3.6e's run.sh for one seed (6 or 7), 3.6d's probe bundle unchanged, the
# three straight stances with their 50 twins each, knobs off. One process per call; the caller starts each only while
# fewer than 8 game processes run machine-wide.
#   bash run.sh <probe bundle .mjs> <out dir> <seed>
set -u
BUNDLE="$1"; OUT="$2"; SEED="$3"
mkdir -p "$OUT"
TW='compress:straight,none:straight,crouch:straight'
start=$(date -u +%s)
echo "seed $SEED: start $(date -u +%H:%M:%S)" >> "$OUT/status.txt"
env MODE=organic SWELL=big PERIODS=12 SEED=$SEED SCRIPTS=$TW TWINS=$TW EXTRA='&cueLater=on&plantFloor=6' \
  HOLD=5 TURN_AT=1 TURN_FOR=1 KNOBS= OUT="$OUT/big_s$SEED.jsonl" \
  node --max-old-space-size=3200 "$BUNDLE" > "$OUT/big_s$SEED.log" 2>&1
echo "seed $SEED: exit $? in $(( $(date -u +%s) - start )) s, done $(date -u +%H:%M:%S)" >> "$OUT/status.txt"
