#!/bin/bash
# 3.6q: the twin runs (README §0.2 and §0.9). 3.6d's probe with 3.6q's additions (`rail-probe.ts`), Canyon Big, PERIODS
# 12, HOLD 5, TURN_AT 1, TURN_FOR 1, his address (EXTRA '&cueLater=on&plantFloor=6' on the probe's OWNER), knobs off;
# open twins only; one process per seed and stance, the scripts <stance>:left, <stance>:right and <stance>:long, each with
# its twins at every scale of δ in SCALES. At most MAXJ of this runner's processes at once, each started only while
# fewer than 8 game processes run machine-wide (counted with ps).
#   bash run.sh <probe bundle .mjs> <out dir> <scales, e.g. 1,0.5,0.25> <MAXJ> <seed:stance> …
set -u
BUNDLE="$1"; OUT="$2"; SCALES="$3"; MAXJ="$4"; shift 4
mkdir -p "$OUT"
games() { ps -Ao command | grep -E "^(/usr/local/bin/)?node --max-old-space-size" | grep -v grep | wc -l | tr -d " "; }
for J in "$@"; do
  SEED="${J%%:*}"; ST="${J##*:}"
  F="$OUT/big_s${SEED}_${ST}.jsonl"
  if [ -f "$F" ] && grep -q '"kind":"done"' "$F"; then continue; fi
  while [ "$(jobs -rp | wc -l | tr -d ' ')" -ge "$MAXJ" ] || [ "$(games)" -ge 8 ]; do sleep 5; done
  echo "seed $SEED $ST: start $(date -u +%H:%M:%S) with $(games) game processes running" >> "$OUT/status.txt"
  ( start=$(date -u +%s)
    env MODE=organic SWELL=big PERIODS=12 SEED=$SEED SCRIPTS="$ST:left,$ST:right,$ST:long" TWINS="$ST:left,$ST:right,$ST:long" \
      EXTRA='&cueLater=on&plantFloor=6' HOLD=5 TURN_AT=1 TURN_FOR=1 KNOBS= DELTA_SCALES="$SCALES" MODES=open OUT="$F" \
      node --max-old-space-size=3200 "$BUNDLE" > "${F%.jsonl}.log" 2>&1
    echo "seed $SEED $ST: exit $? in $(( $(date -u +%s) - start )) s, done $(date -u +%H:%M:%S)" >> "$OUT/status.txt" ) &
  sleep 3
done
wait
echo "all done $(date -u +%H:%M:%S)" >> "$OUT/status.txt"
