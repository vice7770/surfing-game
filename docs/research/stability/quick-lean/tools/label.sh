#!/bin/zsh
# 3.8v (3.8u's, paths moved to 38v; 3.8q's): the labels (the report's own cause rule) on every finished variant folder of the benches, each with its own
# --extra (the report checks every variant's printed build against it). A folder is labelled once all its seeds are done.
# usage: zsh label.sh [bench ...]   (default b1 b2 m8; SEEDS="4 5" for the held-out folders, benches h1 h2). A folder is labelled
# once every seed file it holds is done (the control arms Ad, Rd, P ride seed 1 only).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38v
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
extra_of() { case $1 in Ad) echo "$B&deckHollow=dry";; Pd) echo "$B&deckHollow=dry&entryPace=pace-compress";; Rd) echo "$B&deckHollow=dry&reverseDip=sink-pace-compress";; PRd) echo "$B&deckHollow=dry&entryPace=pace-compress&reverseDip=sink-pace-compress";; P) echo "$B&entryPace=pace-compress";; A0) echo "$B";; esac }
setopt nullglob
cd $A
mkdir -p out
SEEDS=(${=SEEDS:-1 2 3})
for bench in ${@:-b1 b2 m8}; do
  for d in runs/$bench/*; do
    arm=${d:t}
    grp=big; [ $bench = m8 ] && grp=med
    n=0; for s in $SEEDS; do [ -s $d/${grp}_s$s.jsonl ] && n=$((n + 1)); done; [ $n -gt 0 ] || continue
    done_n=0; for s in $SEEDS; do grep -q '"kind":"done"' $d/${grp}_s$s.jsonl 2>/dev/null && done_n=$((done_n + 1)); done
    [ $done_n -eq $n ] || { echo "$d: $done_n of $n seeds done, not labelled"; continue; }
    [ -f $d/rides.jsonl ] || node $A/rep/stability-report.mjs --mode full --only $grp --reuse --out $A/$d --extra "$(extra_of $arm)" > out/label-$bench-$arm.log 2>&1
    echo "$d: $(grep -c . $d/rides.jsonl 2>/dev/null) rides; $(grep -i 'refus\|exit' out/label-$bench-$arm.log | tail -1)"
  done
done
