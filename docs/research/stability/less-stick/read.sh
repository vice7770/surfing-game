#!/bin/bash
# 3.6w: measure and read Part 2's screening (README §0.5, §0.6), from the worktree root. Off = 3.6j's off rows; B = 3.6u's
# rows, beside. usage: docs/research/stability/less-stick/read.sh <scratch>/36w [ident|read]
set -eu
U=$1; WHAT=${2:-read}; SCR=$(dirname "$U")
OFF=$SCR/36j/scr/off; B=$SCR/36u/scr/B; TWIN=$OFF/tw/tw-catch_twin.jsonl; H=docs/research/stability
I="python3 -I $H/calm-turn/ident.py"
if [ "$WHAT" = ident ]; then
  bash $H/calm-turn/measure.sh $U/bin/stability-report.mjs $U/scr/Bp $TWIN
  {
    echo "## B' against B (3.6u): the straight deep rides"; $I Bp=$U/scr/Bp B=$B --scripts compress:straight,crouch:straight
    echo; echo "## B' against off (3.6j): standing tall and Snap"; $I --ignore eOn Bp=$U/scr/Bp off=$OFF --scripts none:left,none:right,snap:left,snap:right
    echo; echo "## beside: B' against B, the deep turns, his way, release0 and the test wave (where the share's end first acts)"; $I Bp=$U/scr/Bp B=$B --tw --scripts compress:left,compress:right,crouch:left,crouch:right,hisway:left,hisway:right,release0:left,release0:right
  } > $U/scr/ident.md
  exit 0
fi
python3 -I $H/deep-picture/screen.py --base $H/baseline-full.json --json $U/scr/screen.json off=$OFF B=$B Bp=$U/scr/Bp > $U/scr/screen.md
python3 -I $H/turn-first/line4.py $OFF B=$B Bp=$U/scr/Bp > $U/scr/line4.md
python3 -I $H/calm-turn/lines.py --base $H/baseline-full.json off=$OFF B=$B Bp=$U/scr/Bp > $U/scr/lines.md
python3 -I $H/calm-turn/steer.py off=$SCR/36s/scr/off:rad off36t=$SCR/36t/scr/off B=$B Bp=$U/scr/Bp > $U/scr/steer.md
