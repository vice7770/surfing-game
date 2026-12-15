#!/bin/zsh
# Round T: every table of phase 1 from the raw rows, into <out dir>.
# usage: zsh all.sh <session scratch> <seeds a-b> <out dir>
# Seeds without a finished file are left out, and each table's head names the seeds it found.
# <session scratch> holds ts1/runs (this round's rows) and 39z/p2/runs (3.9z phase 2's Compress rows).
set -e
S=$1; SPAN=$2; OUT=$3
T=${0:a:h}
C=$S/ts1/cache
mkdir -p $OUT
python3 -I $T/controls.py $S/ts1/runs $S/39z/p2/runs $SPAN $C > $OUT/controls.md
OLD="$S/39z/p2/runs/T/on/T1/big_s{s}.jsonl"
NEW="$S/ts1/runs/S/on/big_s{s}.jsonl"
{
  python3 -I $T/budget.py "$OLD" 1-5 $C hisway:left hisway:right P "Compress, Vicente's way (3.9z phase 2's rows)"
  python3 -I $T/budget.py "$NEW" $SPAN $C compress:left compress:right P "Compress"
  python3 -I $T/budget.py "$NEW" $SPAN $C none:left none:right P "Standing tall"
  python3 -I $T/budget.py "$NEW" $SPAN $C crouch:left crouch:right P "The crouch, full pull"
  python3 -I $T/budget.py "$NEW" $SPAN $C snap:left snap:right P "Snap"
} > $OUT/budget-press.md
{
  python3 -I $T/budget.py "$OLD" 1-5 $C hisway:revR hisway:rev R "Compress, Vicente's way, the stick thrown across (3.9z phase 2's rows)"
  python3 -I $T/budget.py "$NEW" $SPAN $C none:revR none:rev R "Standing tall, the stick thrown across"
} > $OUT/budget-reversal.md
{
  python3 -I $T/step.py "$S/39z/p2/runs/T/on/T2/big_s{s}.jsonl" 1-5 $C hisway:left,hisway:right "Compress, Vicente's way, the 2 s stick (3.9z phase 2's rows)"
  python3 -I $T/step.py "$NEW" $SPAN $C none:left,none:right "Standing tall, the 1 s stick"
} > $OUT/step.md
python3 -I $T/probes.py $S/ts1/runs P $SPAN $C > $OUT/probes-press.md
python3 -I $T/probes.py $S/ts1/runs V $SPAN $C > $OUT/probes-reversal.md
python3 -I $T/probes.py $S/ts1/runs L $SPAN $C > $OUT/probes-late-press.md
python3 -I $T/probes.py $S/ts1/runs LR $SPAN $C > $OUT/probes-late-reversal.md
python3 -I $T/probes.py $S/ts1/runs LT $SPAN $C > $OUT/probes-late-tall.md
python3 -I $T/summary.py $OUT/probes-press.md $OUT/probes-late-press.md $OUT/probes-late-tall.md $OUT/probes-reversal.md $OUT/probes-late-reversal.md > $OUT/probes-summary.md
echo "tables written to $OUT"
