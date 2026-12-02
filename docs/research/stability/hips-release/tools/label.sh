#!/bin/zsh
# 3.8k: the labels (the report's own cause rule) on every finished arm folder of the benches, each with its own --extra; the
# report checks every variant's printed build against it. usage: zsh label.sh
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38k
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
extra_of() { case $1 in braced) echo "$B";; hr|hr02|hr04) echo "$B&hipsRelease=on";; hrdry) echo "$B&hipsRelease=on&deckHollow=dry";; dry) echo "$B&deckHollow=dry";; esac }
cd $A
mkdir -p out
for d in runs/b1/* runs/b2/* runs/m8/*; do
  arm=${d:t}; bench=${${d:h}:t}
  grp=big; [ $bench = m8 ] && grp=med
  [ $(cat $d/${grp}_s1.jsonl $d/${grp}_s2.jsonl $d/${grp}_s3.jsonl 2>/dev/null | grep -c '"kind":"done"') -eq 3 ] || continue
  [ -f $d/rides.jsonl ] || node $A/rep/stability-report.mjs --mode full --only $grp --reuse --out $A/$d --extra "$(extra_of $arm)" > out/label-$bench-$arm.log 2>&1
  echo "$d: $(grep -c . $d/rides.jsonl 2>/dev/null) rides; $(grep -i 'refus\|exit' out/label-$bench-$arm.log | tail -1)"
done
