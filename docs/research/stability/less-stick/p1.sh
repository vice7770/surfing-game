#!/bin/bash
# 3.6w: measure and read Part 1 (README §0.5, §0.6), from the worktree root. Writes <36w>/p1/{ident.md,part1.md,part1.json}.
# usage: docs/research/stability/less-stick/p1.sh <scratch>/36w [ident|read]   (ident: the identity control only)
set -eu
U=$1; WHAT=${2:-read}; SCR=$(dirname "$U"); H=docs/research/stability
SIX=compress:left,compress:right,crouch:left,crouch:right,hisway:left,hisway:right
ALL=$SIX,compress@0.75:left,compress@0.75:right,crouch@0.75:left,crouch@0.75:right,hisway@0.75:left,hisway@0.75:right,compress@0.5:left,compress@0.5:right,crouch@0.5:left,crouch@0.5:right,hisway@0.5:left,hisway@0.5:right
I="python3 -I $H/calm-turn/ident.py"
if [ "$WHAT" = ident ]; then
  {
    echo '## The identity control at L = 1.0: this round off against 3.6j off'; $I off=$U/p1/off off36j=$SCR/36j/scr/off --scripts $SIX
    echo; echo '## C against 3.6u C'; $I C=$U/p1/C C36u=$SCR/36u/scr/C --scripts $SIX
    echo; echo '## B against 3.6u B'; $I B=$U/p1/B B36u=$SCR/36u/scr/B --scripts $SIX
    echo; echo "## B' (Part 1) against B' (the screening), L = 1.0"; $I Bp=$U/p1/Bp Bpscr=$U/scr/Bp --scripts $SIX
    echo; echo "## beside: B' against B (this round), every length: where the share's end first acts"; $I Bp=$U/p1/Bp B=$U/p1/B --scripts $ALL
  } > $U/p1/ident.md
  exit 0
fi
for c in off C B Bp; do node $U/bin/stability-report.mjs --mode full --reuse --only big --out $U/p1/$c > $U/p1/$c/report-big.out 2>&1 || true; done
python3 -I $H/less-stick/part1.py --json $U/p1/part1.json off=$U/p1/off C=$U/p1/C B=$U/p1/B Bp=$U/p1/Bp > $U/p1/part1.md
