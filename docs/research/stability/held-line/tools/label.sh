#!/bin/zsh
# 3.9q phase 2: 3.9l's label.sh with this round's arms (A0 and `upTurn`'s R, S, C) and the scratch path from R39Q: the labels
# (the report's own cause rule, `stability-report.mjs --reuse`) on every finished variant folder, each with its own --extra
# (the report checks every variant's printed build against it). A folder is labelled once every seed file it holds is done.
# The report's bundle is the one the off control built (`<scratch>/rep/stability-report.mjs`, copied from `dist/scripts`).
# usage: R39Q=<scratch> [SEEDS="1 2 3"] zsh label.sh [bench ...]   (default p2/b1 p2/b2 p2/rb1 p2/rb2 p2/hw; seeds 4-5: label_py.py)
A=${R39Q:?R39Q}
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb'
# 3.9q phase 3: the rail-cap grid's C12, C16 and C20 (`&railCap` is the probe's own, not a game switch, so their build is A0's).
# 3.9q phase 5: F9, F11 and F13 likewise (`&railRows` is the probe's own).
# 3.9q phase 22: P2 and P1 ride the game's own `&facePicture=on|righting`; F0 (the off control) is A0's build.
extra_of() { case $1 in A0|C12|C16|C20|F9|F11|F13|F0) echo "$B";; P2) echo "$B&facePicture=on";; P1) echo "$B&facePicture=righting";; R) echo "$B&upTurn=rail";; S) echo "$B&upTurn=speed";; C) echo "$B&upTurn=ceiling";; *) echo "UNKNOWN-$1";; esac }
setopt nullglob
cd $A
mkdir -p out
SEEDS=(${=SEEDS:-1 2 3})
for bench in ${@:-p2/b1 p2/b2 p2/rb1 p2/rb2 p2/hw}; do
  for d in runs/$bench/*(/); do
    arm=${d:t}
    [ "${$(extra_of $arm)#UNKNOWN}" = "$(extra_of $arm)" ] || { echo "$d: unknown arm $arm"; continue; }
    n=0; for s in $SEEDS; do [ -s $d/big_s$s.jsonl ] && n=$((n + 1)); done; [ $n -gt 0 ] || continue
    done_n=0; for s in $SEEDS; do grep -q '"kind":"done"' $d/big_s$s.jsonl 2>/dev/null && done_n=$((done_n + 1)); done
    [ $done_n -eq $n ] || { echo "$d: $done_n of $n seeds done, not labelled"; continue; }
    [ -f $d/rides.jsonl ] || node $A/rep/stability-report.mjs --mode full --only big --reuse --out $A/$d --extra "$(extra_of $arm)" > out/label-${bench//\//-}-$arm.log 2>&1
    echo "$d: $(grep -c . $d/rides.jsonl 2>/dev/null) rides; $(grep -i 'refus\|exit' out/label-${bench//\//-}-$arm.log | tail -1)"
  done
done
