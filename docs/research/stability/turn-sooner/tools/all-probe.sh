#!/bin/zsh
# 3.9w gate 0: the probe's tables (checkpoint 2) from the saved rows.
# usage: R39W=<scratch>/39w zsh tools/all-probe.sh   (from this folder's parent; after tools/all.sh)
set -e
W=${R39W:?R39W}
T=$(dirname $0)
O=$T/../out
mkdir -p $W/read-probe
python3 -I $T/climbread.py $W/runs/probe $W/read-probe on,d00,d06,d10 1,2,3,4,5 > /dev/null
python3 -I $T/probe.py $W/runs $W/runs/probe $W/read/turns.jsonl $W/read-probe/turns.jsonl $O/gate.json > $O/probe.md
python3 -I $T/p2why.py $W/runs/probe > $O/p2-why.md
ls -la $O
