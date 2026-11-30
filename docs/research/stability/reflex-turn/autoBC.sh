#!/bin/bash
# 3.7b stage 2's tail: once folds B and C's six processes are done, their reflexes (rx.py train), then their fresh rides
# queued through run.sh's slot rule (seed 2's six waves for B, seed 1's for C, control 4's replays), then the full report.
H=$(cd "$(dirname "$0")" && pwd)
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/37c
until [ "$(grep -l '"kind":"done"' $U/fBC/s*.jsonl 2>/dev/null | wc -l | tr -d ' ')" -ge 6 ]; do sleep 20; done
echo "$(date -u +%H:%M:%S) folds B and C done" >> $U/runs.log
F="$U/fBC/s1a.jsonl $U/fBC/s1b.jsonl $U/fBC/s2a.jsonl $U/fBC/s2b.jsonl $U/fBC/s3a.jsonl $U/fBC/s3b.jsonl"
python3 -I $H/rx.py train B $F > $U/fBC/train-B.txt 2>&1
python3 -I $H/rx.py train C $F > $U/fBC/train-C.txt 2>&1
bash $H/tests.sh B test
bash $H/tests.sh C test
bash $H/tests.sh B replay
bash $H/tests.sh C replay
sleep 60
bash $H/full.sh
