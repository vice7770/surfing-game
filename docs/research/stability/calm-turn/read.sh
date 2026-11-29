#!/bin/bash
# 3.6u: measure and read the screening (README §0.5, §0.6), from the worktree root. Off = 3.6j's off rows.
# usage: docs/research/stability/calm-turn/read.sh <scratch>/36u   (writes <scratch>/36u/scr/*.md; prints nothing else)
set -eu
U=$1; SCR=$(dirname "$U")
OFF=$SCR/36j/scr/off; T36=$SCR/36t/scr/deep; TWIN=$OFF/tw/tw-catch_twin.jsonl
H=docs/research/stability
for c in A B C; do bash $H/calm-turn/measure.sh $U/bin/stability-report.mjs $U/scr/$c $TWIN; done
python3 -I $H/deep-picture/screen.py --base $H/baseline-full.json --json $U/scr/screen.json off=$OFF A=$U/scr/A B=$U/scr/B C=$U/scr/C > $U/scr/screen.md
python3 -I $H/turn-first/line4.py $OFF A=$U/scr/A B=$U/scr/B C=$U/scr/C > $U/scr/line4.md
python3 -I $H/calm-turn/lines.py --base $H/baseline-full.json off=$OFF A=$U/scr/A B=$U/scr/B C=$U/scr/C > $U/scr/lines.md
python3 -I $H/calm-turn/steer.py off=$SCR/36s/scr/off:rad off36t=$SCR/36t/scr/off A=$U/scr/A B=$U/scr/B C=$U/scr/C deep36t=$T36 > $U/scr/steer.md
{
  echo '## A against off: straight, tall, Snap, the deep turns'; python3 -I $H/calm-turn/ident.py A=$U/scr/A off=$OFF --scripts compress:straight,crouch:straight,none:left,none:right,snap:left,snap:right,compress:left,compress:right,crouch:left,crouch:right,hisway:left,hisway:right,release0:left,release0:right
  echo; echo '## B against 3.6t (straight deep)'; python3 -I $H/calm-turn/ident.py B=$U/scr/B deep36t=$T36 --scripts compress:straight,crouch:straight
  echo; echo '## B against off (tall, Snap)'; python3 -I $H/calm-turn/ident.py B=$U/scr/B off=$OFF --scripts none:left,none:right,snap:left,snap:right
  echo; echo '## C against 3.6t (straight, the deep turns, his way, release0; and the test wave)'; python3 -I $H/calm-turn/ident.py C=$U/scr/C deep36t=$T36 --tw --scripts compress:straight,crouch:straight,compress:left,compress:right,crouch:left,crouch:right,hisway:left,hisway:right,release0:left,release0:right
  echo; echo '## C against off (tall, Snap)'; python3 -I $H/calm-turn/ident.py C=$U/scr/C off=$OFF --scripts none:left,none:right,snap:left,snap:right
} > $U/scr/ident.md
