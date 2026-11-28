#!/bin/bash
# 3.6q (README §0.12): after the pilot's three processes exit 0, the pilot is read once by the committed reader
# (`pilot.mjs`, with the identity control), its registered rule picks the δ scale, and — only if the identity holds and
# the rule chose a setting — the fitting runs (seeds 2–3) and the held-out runs (seeds 8–9) are queued at that scale.
# At most 4 of this round's game processes at once (every `36q/bin/rail-probe.mjs`), each started only while fewer than
# 8 game processes run machine-wide. Nothing here reads a fitting or held-out row.
#   bash auto.sh <scratch>/36q
set -u
Q="$1"; BIN="$Q/bin"; M="$(dirname "$Q")/36m/nudge"
games() { ps -Ao command | grep -E "node --max-old-space-size" | grep -v grep | wc -l | tr -d " "; }
mine() { ps -Ao command | grep -E "36q/bin/rail-probe.mjs" | grep -v grep | wc -l | tr -d " "; }
log() { echo "$(date -u +%H:%M:%S) $*" >> "$Q/auto.txt"; }
log "waiting for the pilot"
while [ "$(grep -c 'exit' "$Q/pilot/status.txt")" -lt 3 ]; do sleep 30; done
if [ "$(grep -c 'exit 0 ' "$Q/pilot/status.txt")" -lt 3 ]; then log "a pilot process did not exit 0: stop"; exit 1; fi
log "the pilot read starts"
node --max-old-space-size=8000 "$BIN/pilot.mjs" "$Q/pilot" "$Q/pilot/pilot" --identity "$M" > "$Q/pilot/pilot.log" 2>&1
SC=$(python3 -I -c "import json,sys; j=json.load(open(sys.argv[1])); c=j.get('chosen'); i=j.get('identity',{}); print(c[0] if c and i.get('pass') else 'stop')" "$Q/pilot/pilot.json")
log "the pilot read done: scale $SC ($(python3 -I -c "import json,sys; j=json.load(open(sys.argv[1])); print(j.get('label'), j.get('chosen'), j.get('identity'))" "$Q/pilot/pilot.json"))"
if [ "$SC" = "stop" ]; then log "stop: no runs queued"; exit 0; fi
mkdir -p "$Q/fit" "$Q/heldout"
for J in 2:crouch 2:none 3:compress 3:crouch 3:none 8:compress 8:crouch 8:none 9:compress 9:crouch 9:none; do
  SEED="${J%%:*}"; ST="${J##*:}"
  if [ "$SEED" -ge 8 ]; then OUT="$Q/heldout"; else OUT="$Q/fit"; fi
  F="$OUT/big_s${SEED}_${ST}.jsonl"
  while [ "$(mine)" -ge 4 ] || [ "$(games)" -ge 8 ]; do sleep 10; done
  log "seed $SEED $ST: start at scale $SC with $(games) game processes running ($(mine) of mine)"
  ( start=$(date -u +%s)
    env MODE=organic SWELL=big PERIODS=12 SEED=$SEED SCRIPTS="$ST:left,$ST:right,$ST:long" TWINS="$ST:left,$ST:right,$ST:long" \
      EXTRA='&cueLater=on&plantFloor=6' HOLD=5 TURN_AT=1 TURN_FOR=1 KNOBS= DELTA_SCALES="$SC" MODES=open OUT="$F" \
      node --max-old-space-size=3200 "$BIN/rail-probe.mjs" > "${F%.jsonl}.log" 2>&1
    echo "seed $SEED $ST: exit $? in $(( $(date -u +%s) - start )) s, done $(date -u +%H:%M:%S)" >> "$OUT/status.txt" ) &
  sleep 15
done
wait
log "all runs done"
