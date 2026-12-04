#!/bin/zsh
# 3.9d: 3.9b's copy. 3.9b (3.8z's, paths moved to 39d, the round's arms): the labels (the report's own cause rule) on every finished variant
# folder of the benches, each with its own --extra (the report checks every variant's printed build against it). A folder is
# labelled once every seed file it holds is done. usage: zsh label.sh [bench ...]   (default b1 b2 m8)
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/39d
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
# 3.9d: the round's arms; Bd is the best arm on dry legs (its address in <scratch>/39d/best, written after b1 is read).
BEST=$(cat $A/best 2>/dev/null)
extra_of() { case $1 in A0) echo "$B";; R1) echo "$B&carveRelease=r1";; R2) echo "$B&carveRelease=r2";; R3) echo "$B&carveRelease=r3";; Ad) echo "$B&deckHollow=dry";; Bd) echo "$B$BEST&deckHollow=dry";; *) echo "$B";; esac }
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
