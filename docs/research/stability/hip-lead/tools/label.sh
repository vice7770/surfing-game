#!/bin/zsh
# 3.9l: 3.9j's label.sh with this round's arms (E1 and its sweep cells E1-<torque>-<ms>, A0, A1, A2, A12 = A1+A2); 3.9j: 3.9e's label.sh with the round's arms and the scratch path from the environment: the labels (the report's own cause
# rule, `stability-report.mjs --reuse`) on every finished variant folder, each with its own --extra (the report checks every
# variant's printed build against it). A folder is labelled once every seed file it holds is done.
# usage: R39L=<scratch> [SEEDS="1 2 3"] zsh label.sh [bench ...]   (default b1 b2 rb1 rb2 hw e1 e2 ehw; held-out: SEEDS="4 5")
A=${R39L:?R39L}
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb'
RD='&reverseDip=sink-pace-compress'
extra_of() { case $1 in A0) echo "$B";; A1) echo "$B$RD";; A2) echo "$B&entryPace=pace-compress";; A12) echo "$B$RD&entryPace=pace-compress";; A1E1g) echo "$B$RD&hipLead=compress";; E1*) echo "$B&hipLead=compress";; *) echo "UNKNOWN-$1";; esac }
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
