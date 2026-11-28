#!/bin/bash
# 3.6m Part 1 item 5: the turn nudges. 3.6d's probe (rebuilt from this branch), Canyon Big seeds 1-3, PERIODS 12, HOLD 5,
# his address, knobs off; the scripts none|compress|crouch:left|right each with its 50 twins. One process per seed and
# stance (the riders read the water and never push it, so a script's rows do not depend on which others share its
# process); at most MAXJ of this runner's processes at once, and never more than 8 game processes machine-wide.
#   bash nudge-run.sh <probe bundle .mjs> <out dir> [MAXJ]
set -u
BUNDLE="$1"; OUT="$2"; MAXJ="${3:-8}"
mkdir -p "$OUT"
games() { ps -Ao command | grep -E "^node --max-old-space-size" | grep -v grep | wc -l | tr -d " "; }
JOBS=()
for SEED in 1 2 3; do for ST in none compress crouch; do JOBS+=("$SEED $ST"); done; done
for J in "${JOBS[@]}"; do
  set -- $J; SEED=$1; ST=$2
  F="$OUT/big_s${SEED}_${ST}.jsonl"
  if [ -f "$F" ] && grep -q '"kind":"done"' "$F"; then continue; fi
  while [ "$(jobs -rp | wc -l | tr -d ' ')" -ge "$MAXJ" ] || [ "$(games)" -ge 8 ]; do sleep 5; done
  ( start=$(date -u +%s)
    env MODE=organic SWELL=big PERIODS=12 SEED=$SEED SCRIPTS="$ST:left,$ST:right" TWINS="$ST:left,$ST:right" EXTRA='&cueLater=on&plantFloor=6' \
      HOLD=5 TURN_AT=1 TURN_FOR=1 KNOBS= OUT="$F" \
      node --max-old-space-size=3200 "$BUNDLE" > "${F%.jsonl}.log" 2>&1
    echo "seed $SEED $ST: exit $? in $(( $(date -u +%s) - start )) s, done $(date -u +%H:%M:%S)" >> "$OUT/status.txt" ) &
  sleep 2
done
wait
echo "all done $(date -u +%H:%M:%S)" >> "$OUT/status.txt"
