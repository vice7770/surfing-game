#!/bin/zsh
# 3.9u phase 1: every table of the checkpoint, from the saved rows. usage: R39U=<scratch>/39u zsh all.sh (from this folder's parent)
set -e
A=${R39U:?R39U}
T=$(dirname $0)
O=$T/../out
mkdir -p $O
for c in line clock turns budget cost place polar back falls angle; do
  python3 -I $T/p1.py $c > $O/p1-$c.md
done
python3 -I $T/same.py hisway:sline T1 TA > $O/p1-control-sline.txt || true
ls -la $O
