#!/bin/zsh
# 3.9k part 5: every table in out/, from the runs under <scratch>/39k5/runs.
# usage: SCRATCH=<scratch> zsh make-out.sh [sea ...]   (seas as T/2 K/2 ...; default: the six registered)
A=$SCRATCH/39k5
D=$SCRATCH/wt/climb-hold/docs/research/stability/climb-hold
T=$D/tools
O=$D/out
F=$A/runs/flat
H=$A/runs/h2
SEAS=("$@")
[ ${#SEAS} -eq 0 ] && SEAS=(T/2 K/2 K/3 T/1 T/3 K/1)
mkdir -p $O $A/an
py() { python3 -I "$@"; }
# The controls.
SCRATCH=$SCRATCH py $T/controls.py flat > $O/controls-flat.txt
SCRATCH=$SCRATCH py $T/controls.py canyon $SEAS > $O/controls-canyon.txt
[ -f $A/runs/head/off-T.jsonl ] && py $T/same.py "C-head, the head's flat off-T (bundle: $(cat $A/head/built.txt)) against the registered off-T" $A/runs/head/off-T.jsonl $F/off-T.jsonl > $O/controls-head.txt
# Flat: every climb, the lines, the angle sweep, the states.
for w in T K; do
  py $T/climbs.py --json $A/an/flat-$w.json off=$F/off-$w.jsonl world=$F/world-$w.jsonl water=$F/water-$w.jsonl rail=$F/rail-$w.jsonl > $O/climbs-flat-$w.txt
done
args=()
for d in 4 6 10 12 14 16 20; do args+=("water$d=$F/deg-$d.jsonl" "rail$d=$F/rail-deg-$d.jsonl"); done
py $T/climbs.py --json $A/an/flat-sweep.json "${args[@]}" > $O/climbs-flat-sweep.txt
py $T/lines.py "flat T"=$A/an/flat-T.json "flat K"=$A/an/flat-K.json > $O/lines-flat.txt
py $T/sweep.py $A/an/flat-T.json $A/an/flat-sweep.json > $O/sweep-flat.txt
py $T/states.py "flat, off"=$F/off-T.jsonl "flat, water"=$F/water-T.jsonl > $O/states-flat.txt
# The Canyon: every climb per sea, the lines, the states, the holds.
largs=(); targs=("flat"=$A/an/flat-T.json); hargs=("flat"=$F/off-T.jsonl); offs=()
jsons=($A/an/flat-T.json $A/an/flat-sweep.json)
for sea in $SEAS; do
  w=${sea%/*}; s=${sea#*/}
  py $T/climbs.py --json $A/an/canyon-$w-s$s.json off=$H/$w/off/big_s$s.jsonl world=$H/$w/world/big_s$s.jsonl water=$H/$w/water/big_s$s.jsonl rail=$H/$w/rail/big_s$s.jsonl > $O/climbs-canyon-$w-s$s.txt
  largs+=("$w s$s"=$A/an/canyon-$w-s$s.json)
  targs+=("$w s$s"=$A/an/canyon-$w-s$s.json)
  hargs+=("$w s$s"=$H/$w/off/big_s$s.jsonl)
  offs+=($H/$w/off/big_s$s.jsonl)
  jsons+=($A/an/canyon-$w-s$s.json)
  py $T/states.py "$w seed $s, off"=$H/$w/off/big_s$s.jsonl > $O/states-canyon-$w-s$s.txt
done
py $T/lines.py "${largs[@]}" > $O/lines-canyon.txt
py $T/today.py "${targs[@]}" > $O/today.txt
py $T/peaks.py "${jsons[@]}" > $O/peaks.txt
py $T/separates.py "${jsons[@]}" > $O/separates.txt
py $T/holds.py "${hargs[@]}" > $O/holds.txt
py $T/ledger.py $F/off-T.jsonl $F/water-T.jsonl "${offs[@]}" > $O/ledger.txt
py $T/lift.py $F/off-T.jsonl $F/water-T.jsonl "${offs[@]}" > $O/lift.txt
# The five traced re-falls and five climbs that hold, step by step.
{
  py $T/trace.py $F/off-T.jsonl standing5:reel 1 0.1
  py $T/trace.py $F/off-T.jsonl standing5:both 1 0.1
  py $T/trace.py $H/T/off/big_s2.jsonl none:straight/w9 1 0.1
  py $T/trace.py $H/K/off/big_s2.jsonl none:straight/w12 1 0.1
  py $T/trace.py $H/K/off/big_s3.jsonl none:straight/w10 1 0.1
} > $O/traces-refalls.txt
{
  py $T/trace.py $F/off-T.jsonl standing5:swim 1 0.1
  py $T/trace.py $F/off-T.jsonl prone-fling4:swim 1 0.1
  py $T/trace.py $F/water-T.jsonl standing5:both 1 0.1
  py $T/trace.py $H/K/off/big_s2.jsonl none:straight/w11 1 0.1
  py $T/trace.py $H/T/off/big_s1.jsonl none:straight/w6 1 0.1
  py $T/trace.py $H/T/off/big_s1.jsonl none:straight/w13 1 0.1
} > $O/traces-holds.txt
# K seed 3, wave 10: the later releases (the next wave's white water).
py $T/window.py $H/K/off/big_s3.jsonl none:straight/w10 14.8 18.0 0.1 > $O/window-K-s3-w10-later.txt
ls $O | wc -l
