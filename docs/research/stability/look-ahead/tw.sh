#!/bin/bash
# 3.7a Q6 (README §0.5): the test wave's four Compress turns (catch and ride, left and right), 3.6y's test-wave drive and
# timing, with this round's probe. usage: tw.sh senses | plans [turns...]
#   senses: no plan, SENSE=on AHEAD=on, into <scratch>/36la/tw/off/;
#   plans:  each turn with its C-B pick, <scratch>/36la/tw/plans/<tw>_<side>.json ({script: values}), into tw/on/.
H=$(cd "$(dirname "$0")" && pwd)
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36la
MODE_=$1; shift
TURNS=${*:-"catch:left catch:right ride:left ride:right"}
for ts in $TURNS; do
  tw=${ts%:*}; side=${ts#*:}; s=compress:$side
  n=tw-${tw}_compress_${side}
  if [ "$MODE_" = senses ]; then nohup bash $H/run.sh tw/off/$n MODE=tw TW=$tw SCRIPT=$s HOLD=5 TURN_AT=1 TURN_FOR=1 SENSE=on AHEAD=on > /dev/null 2>&1 &
  else nohup bash $H/run.sh tw/on/$n MODE=tw TW=$tw SCRIPT=$s HOLD=5 TURN_AT=1 TURN_FOR=1 SENSE=on AHEAD=on PLANS=$U/tw/plans/${tw}_${side}.json > /dev/null 2>&1 &
  fi
  sleep 9
done
