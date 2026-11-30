#!/bin/bash
# 3.7a Q2 (README §0.2): the `ahead` rows. One MODE=matrix process per wave with no plan (PLANS = []), so it rides only the
# two no-plan controls (compress:left, compress:right) on the fresh sea from the wave's placement, with SENSE=on and
# AHEAD=on, into <scratch>/36la/ahead/s<seed>w<wave>.jsonl. usage: ahead.sh s<seed>w<wave> ...
H=$(cd "$(dirname "$0")" && pwd)
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36la
[ -e $U/none.plans.json ] || echo '[]' > $U/none.plans.json
for sw in "$@"; do
  s=${sw#s}; s=${s%w*}; w=${sw#*w}
  nohup bash $H/run.sh ahead/$sw MODE=matrix SEED=$s WAVE=$w PLANS=$U/none.plans.json SENSE=on AHEAD=on > /dev/null 2>&1 &
  sleep 9
done
