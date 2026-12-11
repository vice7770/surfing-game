#!/bin/zsh
# 3.9r phase 1: every table, control and the picture from the runs. usage: phase1.sh <runs folder> <3.9q's sl folder> <out folder>
set -e
T=${0:A:h}; R=$1; Q=$2; O=$3
mkdir -p $O
cp $T/../out/d4.md $T/../out/d4.jsonl $O/ 2>/dev/null || true
cd $R/flat
python3 -I $T/snapread.py flat d1 A0/d1.jsonl A1/d1.jsonl --out $O
python3 -I $T/snapread.py flat d1b A0/d1b.jsonl A1/d1b.jsonl --out $O
for x in x x2 x3; do python3 -I $T/snapread.py flat $x A0/$x.jsonl --out $O; done
grep '"file": "A0/' $O/d1-snaps.jsonl > $O/d1A0-snaps.jsonl
grep '"file": "A0/' $O/d1b-snaps.jsonl > $O/d1bA0-snaps.jsonl
cd $R
python3 -I $T/snapread.py face d2 d2/*.sn.jsonl --out $O
cd $R/d3
python3 -I $T/snapread.py catch d3 A0/big_s*.jsonl A1/big_s*.jsonl --out $O
python3 -I $T/snapsum.py pace "D1 (flat water, the press at 0.6 s), A0 (A1's rows are the same)" bin,mode,stick,hold $O/d1A0-snaps.jsonl > $O/d1-pace.md
python3 -I $T/snapsum.py pace "D1b (flat water, the press at 1.0 s), A0 (A1's rows are the same)" bin,mode,stick,hold $O/d1bA0-snaps.jsonl > $O/d1b-pace.md
python3 -I $T/snapsum.py pace "The what-ifs (flat water, A0, probe-only)" whatif,V,hold,side $O/x-snaps.jsonl $O/x2-snaps.jsonl $O/x3-snaps.jsonl > $O/x-pace.md
python3 -I $T/snapsum.py pace "D2 (the face, held start), by water, arm, bot and speed at the press" water,arm,name,bin $O/d2-snaps.jsonl > $O/d2-pace.md
python3 -I $T/snapsum.py pace "D2, by water, arm and bot" water,arm,name $O/d2-snaps.jsonl >> $O/d2-pace.md
python3 -I $T/snapsum.py pace "D3 (from a real catch), by arm, script and speed at the press" arm,name,bin $O/d3-snaps.jsonl > $O/d3-pace.md
python3 -I $T/snapsum.py pace "D3, by arm and script" arm,name $O/d3-snaps.jsonl >> $O/d3-pace.md
python3 -I $T/chain.py $R/flat/A0/d1.jsonl d1:v8:L:h1:s1:his d1:v10:L:h1:s1:his d1:v12:L:h1:s1:his d1:v10:L:h0.6:s1:his d1:v10:L:h1:s0.5:his d1:v10:L:h1:s1:carve > $O/d1-chain.md
{ python3 -I $T/controls.py $R; python3 -I $T/controls2.py catch $R/d3 $Q ${=SEEDS:-1 2 3 4 5}; for f in $R/d2/*-A0-*.sn.jsonl; do a1=${f/-A0-/-A1-}; if [ -f $a1 ]; then python3 -I $T/controls2.py face $f $a1; else python3 -I $T/controls2.py face $f; fi; done } > $O/controls.md 2>&1
python3 -I $T/digest.py $O $O/picture.json > $O/predictions.md
python3 -I $T/picture.py $O/snap-today.svg "Today's Snap against the clip's quarter turn" $O/picture.json
sips -s format png $O/snap-today.svg --out $O/snap-today.png > /dev/null 2>&1
echo done
