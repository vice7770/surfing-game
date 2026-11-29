#!/bin/bash
# 3.6y Part 3's test wave (README §0.7): its four Compress turns (catch and ride, left and right), 3.6w's test-wave drive
# (3.6x's copy), the bench's timing, with search2.mjs (the sense row in the test-wave drive). usage: tw.sh senses | plans
#   senses: no plan, SENSE=on, into <scratch>/36y/tw/off/;
#   plans:  each turn with its own chosen plan, <scratch>/36y/tw/plans/<tw>_<side>.json ({script: values}), into tw/on/.
H=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/plan-library/docs/research/stability/plan-library
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36y
for tw in catch ride; do for s in compress:left compress:right; do
  n=tw-${tw}_${s/:/_}
  if [ "$1" = senses ]; then nohup bash $H/run3.sh tw/off/$n BIN=$U/bin/search2.mjs MODE=tw TW=$tw SCRIPT=$s HOLD=5 TURN_AT=1 TURN_FOR=1 SENSE=on > /dev/null 2>&1 &
  else nohup bash $H/run3.sh tw/on/$n BIN=$U/bin/search2.mjs MODE=tw TW=$tw SCRIPT=$s HOLD=5 TURN_AT=1 TURN_FOR=1 SENSE=on PLANS=$U/tw/plans/${tw}_${s#compress:}.json > /dev/null 2>&1 &
  fi
  sleep 9
done; done
