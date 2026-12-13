#!/bin/zsh
# 3.9v: every table of the interim checkpoint and of amendment 2 (G12), from the saved rows.
# usage: R39U=<scratch>/39u R39V=<scratch>/39v zsh tools/all.sh   (from this folder's parent)
set -e
U=${R39U:?R39U}
V=${R39V:?R39V}
T=$(dirname $0)
O=$T/../out
mkdir -p $O $V/cache
export CACHE=$V/cache
python3 -I $T/sort.py $U/runs/p1 > $O/sort.txt
python3 -I $T/arms.py $V/runs/p1 A0 K125 K150 KY C Bp > $O/arms.md
python3 -I $T/knees.py $V/runs/p1 A0 K125 K150 KY > $O/knees.md
{
  echo "A0 (this bundle, today's ride) against 3.9u's rows, by seed and stick:"
  for s in 1 2 3 4 5; do
    echo "T1 s$s: $(python3 -I $T/same.py $V/runs/p1/A0/T1/big_s$s.jsonl $U/runs/p1/T1/big_s$s.jsonl hisway,hisway:left,hisway:right,hisway:rev,hisway:revR | head -1)"
    echo "T2 s$s: $(python3 -I $T/same.py $V/runs/p1/A0/T2/big_s$s.jsonl $U/runs/p1/T2/big_s$s.jsonl | head -1)"
  done
  echo
  echo "The short addresses (seed 5): Cl against C, Bl against Bp:"
  for v in T1 T2; do
    echo "Cl $v: $(python3 -I $T/same.py $V/runs/p1/Cl/$v/big_s5.jsonl $V/runs/p1/C/$v/big_s5.jsonl | head -1)"
    echo "Bl $v: $(python3 -I $T/same.py $V/runs/p1/Bl/$v/big_s5.jsonl $V/runs/p1/Bp/$v/big_s5.jsonl | head -1)"
  done
} > $O/controls.txt
# Amendment 2 (REGISTRATION.md): G12 and G12b, with line 3 as the coordinator clarified it.
LINE3=stand python3 -I $T/arms.py $V/runs/p1 A0 G12 G12b > $O/g12-arms.md
{
  python3 -I $T/under.py $V/runs/p1 A0 G12 10.5
  python3 -I $T/under.py $V/runs/p1 A0 G12b 11.0
  echo
  python3 -I $T/rows-record.py $V/runs/p1 G12 G12b
} > $O/g12-controls.txt
python3 -I $T/crossing.py $V/runs/p1 A0 G12 10.5 > $O/g12-crossing.md
python3 -I $T/crossing.py $V/runs/p1 A0 G12b 11.0 > $O/g12b-crossing.md
{ python3 -I $T/bands.py $V/runs/p1 A0 G12; python3 -I $T/bands.py $V/runs/p1 A0 G12b; } > $O/g12-bands.md
ls -la $O
