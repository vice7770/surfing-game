#!/bin/bash
# 3.6q (README §0.12): once the fitting runs (Big seeds 2–3, the six processes, the seed-2 Compress one at all three
# scales) have exited 0, compute — without reading them — the known-plant control, the three stances' rail fits, the
# game's slip and the design check, into <scratch>/36q/{known,fitq,slip,design}. They are read in the README's order:
# the control first, then the fits, then the design check; the held-out read is not run here.
#   bash auto2.sh <scratch>/36q <worktree>
set -u
Q="$1"; WT="$2"; BIN="$Q/bin"; R1="$WT/docs/research/stability/physical-refit/results/fit"
log() { echo "$(date -u +%H:%M:%S) $*" >> "$Q/auto2.txt"; }
log "waiting for the fitting runs"
while [ ! -f "$Q/pilot/pilot.json" ] || [ "$(grep -c 'exit' "$Q/fit/status.txt" 2>/dev/null)" -lt 6 ]; do sleep 30; done
if [ "$(grep -c 'exit 0 ' "$Q/fit/status.txt")" -lt 6 ]; then log "a fitting run did not exit 0: stop"; exit 1; fi
read SC W < <(python3 -I -c "import json,sys; j=json.load(open(sys.argv[1])); c=j['chosen']; print(c[0], c[1])" "$Q/pilot/pilot.json")
log "scale $SC, W $W"
mkdir -p "$Q/known" "$Q/fitq" "$Q/slip" "$Q/design"
for ST in compress crouch none; do
  L=$(python3 -I -c "print({'compress':'Compress','crouch':'tuck','none':'tall'}['$ST'])")
  FILES="$Q/pilot/big_s1_$ST.jsonl $Q/fit/big_s2_$ST.jsonl $Q/fit/big_s3_$ST.jsonl"
  ( node --max-old-space-size=8000 "$BIN/known.mjs" "$L" "$SC" "$W" "$R1" "$Q/known" $FILES > "$Q/known/known-$L.log" 2>&1; log "known $L exit $?"
    node --max-old-space-size=8000 "$BIN/fit.mjs" "$L" "$SC" "$W" "$R1" "$Q/fitq" $FILES > "$Q/fitq/fit-$L.log" 2>&1; log "fit $L exit $?" ) &
done
node --max-old-space-size=8000 "$BIN/slip.mjs" "$Q/slip/slip" $Q/pilot/big_s1_*.jsonl $Q/fit/big_s2_*.jsonl $Q/fit/big_s3_*.jsonl > "$Q/slip/slip.log" 2>&1; log "slip exit $?"
wait
RAIL_FIT_DIR="$Q/fitq" node --max-old-space-size=8000 "$BIN/designs.mjs" "$Q/design/designs-Q" > "$Q/design/designs.log" 2>&1; log "designs exit $?"
RAIL_FIT_DIR="$Q/fitq" node --max-old-space-size=8000 "$BIN/gate.mjs" "$(dirname "$Q")/36l/cand.json" "$Q/slip/slip.json" "$Q/design/gate-Q" > "$Q/design/gate.log" 2>&1; log "gate exit $?"
log "done"
