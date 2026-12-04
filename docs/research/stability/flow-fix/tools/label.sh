#!/bin/zsh
# 3.9g (3.9c's label.sh, paths moved to 39g, the arms D (3.9c's, linked) and K): the labels (the report's own cause rule) on every finished
# variant folder of the benches, each with its own --extra (the report checks every variant's printed build against it).
# usage: zsh label.sh [bench ...]   (default b1 b2 m8; folders under <scratch>/39c/runs/<bench>/<arm>). A folder is labelled
# once every seed file it holds (of 1-3) is done. Seeds 4-5 are labelled by label_py.py.
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/39g
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
extra_of() { case $1 in D) echo "$B&deckHollow=dry";; K) echo "$B&deckHollow=dry&flowW=kinematic";; esac }
setopt nullglob
cd $A
mkdir -p out
for bench in ${@:-b1 b2 m8}; do
  for d in runs/$bench/*; do
    arm=${d:t}
    grp=big; [ $bench = m8 ] && grp=med
    n=0; for s in 1 2 3; do [ -s $d/${grp}_s$s.jsonl ] && n=$((n + 1)); done; [ $n -gt 0 ] || continue
    done_n=0; for s in 1 2 3; do grep -q '"kind":"done"' $d/${grp}_s$s.jsonl 2>/dev/null && done_n=$((done_n + 1)); done
    [ $done_n -eq $n ] || { echo "$d: $done_n of $n seeds done, not labelled"; continue; }
    [ -f $d/rides.jsonl ] || node $A/rep/stability-report.mjs --mode full --only $grp --reuse --out $A/$d --extra "$(extra_of $arm)" > out/label-$bench-$arm.log 2>&1
    echo "$d: $(grep -c . $d/rides.jsonl 2>/dev/null) rides; $(grep -i 'refus\|exit' out/label-$bench-$arm.log | tail -1)"
  done
done
