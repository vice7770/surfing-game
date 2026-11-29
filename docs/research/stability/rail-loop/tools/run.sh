#!/bin/bash
# 3.6v: the closed twins on the rail (README §0.2). The probe `loop-probe.ts` (3.6q's `rail-probe.ts` with KICK_TIMES and
# `deepPicture` in RIDER_KEYS), Canyon Big, PERIODS 12, HOLD 5, TURN_AT 1, TURN_FOR 1, his address with
# '&cueLater=on&plantFloor=6' (and '&deepPicture=on' for the build `deep`), knobs off; closed twins only at δ × ¼,
# kicked at tS 1.0, 1.4, 1.6, 1.8 and 2.2 s; one process per build and seed, the eight scripts below, each with its twins.
# At most MAXJ of this runner's processes at once, each started only while fewer than 8 game processes run machine-wide
# (counted with ps).
#   bash run.sh <probe bundle .mjs> <out dir> <MAXJ> <build:seed> …     (build = off | deep)
set -u
BUNDLE="$1"; OUT="$2"; MAXJ="$3"; shift 3
mkdir -p "$OUT"
SCR="compress:left,compress:right,crouch:left,crouch:right,none:left,none:right,compress:straight,crouch:straight"
games() { ps -Ao command | grep -E "^(/usr/local/bin/)?node --max-old-space-size" | grep -v grep | wc -l | tr -d " "; }
for J in "$@"; do
  B="${J%%:*}"; SEED="${J##*:}"
  F="$OUT/${B}_s${SEED}.jsonl"
  if [ -f "$F" ] && grep -q '"kind":"done"' "$F"; then continue; fi
  if [ "$B" = deep ]; then X='&cueLater=on&plantFloor=6&deepPicture=on'; else X='&cueLater=on&plantFloor=6'; fi
  while [ "$(jobs -rp | wc -l | tr -d ' ')" -ge "$MAXJ" ] || [ "$(games)" -ge 8 ]; do sleep 10; done
  echo "$B seed $SEED: start $(date -u +%H:%M:%S) with $(games) game processes running" >> "$OUT/status.txt"
  ( start=$(date -u +%s)
    env MODE=organic SWELL=big PERIODS=12 SEED=$SEED SCRIPTS="$SCR" TWINS="$SCR" EXTRA="$X" HOLD=5 TURN_AT=1 TURN_FOR=1 \
      KNOBS= DELTA_SCALES=0.25 MODES=closed KICK_TIMES=1,1.4,1.6,1.8,2.2 OUT="$F" \
      node --max-old-space-size=3200 "$BUNDLE" > "${F%.jsonl}.log" 2>&1
    echo "$B seed $SEED: exit $? in $(( $(date -u +%s) - start )) s, done $(date -u +%H:%M:%S)" >> "$OUT/status.txt" ) &
  sleep 5
done
wait
echo "all done $(date -u +%H:%M:%S)" >> "$OUT/status.txt"
