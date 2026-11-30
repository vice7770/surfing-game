#!/bin/bash
# 3.7b (beside, README §0.6): the test wave's four Compress turns (catch and ride, left and right), 3.6y's test-wave drive
# and timing, with fold A's reflex (<scratch>/37c/fA/best-A.json) on that turn's script. Labelled afterwards by the
# report's own `measure` (`calm-turn/measure.sh`, 3.6j's test-wave twin). usage: tw.sh
H=$(cd "$(dirname "$0")" && pwd)
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/37c
mkdir -p $U/tw
python3 -c "import json;b=json.load(open('$U/fA/best-A.json'));json.dump({'x':b['x'],'scales':b['scales'],'scripts':['compress:left','compress:right']},open('$U/tw/reflex-A.json','w'))"
for ts in catch:left catch:right ride:left ride:right; do
  tw=${ts%:*}; side=${ts#*:}
  nohup bash $H/run.sh tw/tw-${tw}_compress_${side} MODE=tw TW=$tw SCRIPT=compress:$side HOLD=5 TURN_AT=1 TURN_FOR=1 REFLEX=$U/tw/reflex-A.json > /dev/null 2>&1 &
  sleep 9
done
