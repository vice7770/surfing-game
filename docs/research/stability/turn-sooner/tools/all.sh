#!/bin/zsh
# 3.9w gate 0: every table of checkpoint 1 from the saved rows (the probe's are added when it runs).
# usage: R39W=<scratch>/39w R39V=<scratch>/39v zsh tools/all.sh   (from this folder's parent)
set -e
W=${R39W:?R39W}
V=${R39V:?R39V}
T=$(dirname $0)
O=$T/../out
mkdir -p $O $W/read
# 3.9h's reader, unchanged: the climbs of both arms (its tables, with the scratch path replaced by <scratch>).
python3 -I $T/climbread.py $W/runs $W/read off,on 1,2,3,4,5 | sed "s|$W|<scratch>/39w|g" > $O/climb-tables.md
# the replay three ways, the line and the decision (and the picture's JSON)
python3 -I $T/dose.py $W/read/turns.jsonl $O/gate.json on,off > $O/gate.md
# 3.9h's replay, unchanged, on each arm (its own tables)
{ python3 -I $T/replay.py $W/read/turns.jsonl on; echo; python3 -I $T/replay.py $W/read/turns.jsonl off; } > $O/replay-39h.md
# R0 and R1
python3 -I $T/controls.py $W/runs $V/runs/p2 > $O/controls.txt
ls -la $O
