#!/bin/zsh
# 3.9n: 3.9l's label.sh with this round's arms (T, TT, Ks, Kp, Kt, KA0, KA1; A0 and A1 are 3.9j's folders, linked and
# already labelled) and the environment's name R39N. 3.9l: 3.9j's label.sh with the round's arms; the labels (the report's
# own cause rule, `stability-report.mjs --reuse`) on every finished variant folder, each with its own --extra (the report
# checks every variant's printed build against it, `kFrom` included). A folder is labelled once every seed file it holds is done.
# On a K arm handed over at pop, landing or stand, the twin stays on today's water, so a 'wave' label asks whether today's
# wave left (DESIGN.md §2 (C), risk 2); on Ks (kFrom=start) the twin is K's.
# usage: R39N=<scratch>/39n [SEEDS="1 2 3"] zsh label.sh [bench ...]   (default b1 b2 rb1 rb2 hw)
A=${R39N:?R39N}
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb'
RD='&reverseDip=sink-pace-compress'
K='&flowW=kinematic'
extra_of() { case $1 in A0|T) echo "$B";; A1) echo "$B$RD";; TT) echo "$B&kFrom=landing";; Ks) echo "$B$K&kFrom=start";; Kp) echo "$B$K&kFrom=pop";; Kt) echo "$B$K&kFrom=stand";; KA0) echo "$B$K&kFrom=landing";; KA1) echo "$B$RD$K&kFrom=landing";; *) echo "UNKNOWN-$1";; esac }
setopt nullglob
cd $A
mkdir -p out
SEEDS=(${=SEEDS:-1 2 3})
for bench in ${@:-b1 b2 rb1 rb2 hw}; do
  for d in runs/$bench/*(/); do
    arm=${d:t}
    [ "${$(extra_of $arm)#UNKNOWN}" = "$(extra_of $arm)" ] || { echo "$d: unknown arm $arm"; continue; }
    n=0; for s in $SEEDS; do [ -s $d/big_s$s.jsonl ] && n=$((n + 1)); done; [ $n -gt 0 ] || continue
    done_n=0; for s in $SEEDS; do grep -q '"kind":"done"' $d/big_s$s.jsonl 2>/dev/null && done_n=$((done_n + 1)); done
    [ $done_n -eq $n ] || { echo "$d: $done_n of $n seeds done, not labelled"; continue; }
    [ -f $d/rides.jsonl ] || node $A/rep/stability-report.mjs --mode full --only big --reuse --out $A/$d --extra "$(extra_of $arm)" > out/label-$bench-$arm.log 2>&1
    echo "$d: $(grep -c . $d/rides.jsonl 2>/dev/null) rides; $(grep -i 'refus\|exit' out/label-$bench-$arm.log | tail -1)"
  done
done
