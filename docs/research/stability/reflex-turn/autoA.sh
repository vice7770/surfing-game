#!/bin/bash
# 3.7b stage 1's tail: once fold A's six processes are done, its reflex (rx.py train), then its fresh rides queued through
# run.sh's slot rule: the 6 test waves of seed 3, control 4's replay (s2 w5) and the test wave's four turns (beside).
H=$(cd "$(dirname "$0")" && pwd)
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/37c
until [ "$(grep -l '"kind":"done"' $U/fA/s*.jsonl 2>/dev/null | wc -l | tr -d ' ')" -ge 6 ]; do sleep 20; done
echo "$(date -u +%H:%M:%S) fold A done" >> $U/runs.log
python3 -I $H/rx.py train A $U/fA/s1a.jsonl $U/fA/s1b.jsonl $U/fA/s1c.jsonl $U/fA/s2a.jsonl $U/fA/s2b.jsonl $U/fA/s2c.jsonl > $U/fA/train-A.txt 2>&1
bash $H/tests.sh A test
bash $H/tests.sh A replay
bash $H/tw.sh
