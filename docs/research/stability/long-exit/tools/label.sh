#!/bin/zsh
# 3.8i: label a run's rides by the report's own cause rule (3.8h's way: `stability-report.mjs --mode full --only big --reuse`,
# the bundle built from this round's src), into <run dir>/rides.jsonl and report.md.  usage: label.sh <run dir> [extra]
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38i
RUN=$1
EXTRA=${2:-'&cueLater=on&plantFloor=6&flows=three&legTwist=braced'}
cd $RUN && node $S/bin/stability-report.mjs --mode full --only big --reuse --out $RUN --extra "$EXTRA" > $RUN/report.log 2>&1
echo "$RUN: $(wc -l < $RUN/rides.jsonl) rides labelled ($(tail -1 $RUN/report.log))"
