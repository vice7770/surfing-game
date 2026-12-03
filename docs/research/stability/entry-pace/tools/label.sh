#!/bin/zsh
# 3.8u (3.8q's): the labels (the report's own cause rule) on every finished variant folder of the benches, each with its own
# --extra (the report checks every variant's printed build against it). A folder is labelled once all its seeds are done.
# usage: zsh label.sh [bench ...]   (default b1 b2 m8; SEEDS="4 5" for the held-out folders, bench h1)
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38u
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
extra_of() { case $1 in A0) echo "$B";; A0d) echo "$B&deckHollow=dry";; U1|E2ctl) echo "$B&entryPace=sink-pace";; U2) echo "$B&entryPace=compress";; U3) echo "$B&entryPace=pace";; U2d) echo "$B&deckHollow=dry&entryPace=compress";; U1d) echo "$B&deckHollow=dry&entryPace=sink-pace";; esac }
setopt nullglob
cd $A
mkdir -p out
SEEDS=(${=SEEDS:-1 2 3})
for bench in ${@:-b1 b2 m8}; do
  for d in runs/$bench/*; do
    arm=${d:t}
    grp=big; [ $bench = m8 ] && grp=med
    n=${#SEEDS}; [ $arm = E2ctl ] && n=1
    done_n=0; for s in $SEEDS; do grep -q '"kind":"done"' $d/${grp}_s$s.jsonl 2>/dev/null && done_n=$((done_n + 1)); done
    [ $done_n -eq $n ] || { echo "$d: $done_n of $n seeds done, not labelled"; continue; }
    [ -f $d/rides.jsonl ] || node $A/rep/stability-report.mjs --mode full --only $grp --reuse --out $A/$d --extra "$(extra_of $arm)" > out/label-$bench-$arm.log 2>&1
    echo "$d: $(grep -c . $d/rides.jsonl 2>/dev/null) rides; $(grep -i 'refus\|exit' out/label-$bench-$arm.log | tail -1)"
  done
done
