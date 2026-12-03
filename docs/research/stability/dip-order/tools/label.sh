#!/bin/zsh
# 3.8q (3.8n's): the labels (the report's own cause rule) on every finished arm folder of the benches, each with its own
# --extra; the report checks every variant's printed build against it. runs/{b1,b2,m8}/{braced,D1,D2} link 3.8n's labelled folders (read only, skipped).
# usage: zsh label.sh
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38q
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
extra_of() { case $1 in braced|braced-ctl) echo "$B";; D1|D1-ctl) echo "$B&turnDip=on";; D2|D2-ctl) echo "$B&turnDip=sink";; E1) echo "$B&turnDip=sink-rail";; E2) echo "$B&turnDip=sink-half";; E3) echo "$B&turnDip=on-fast";; esac }
setopt nullglob
cd $A
mkdir -p out
for d in runs/b1/* runs/b2/* runs/m8/*; do
  [ -L $d ] && continue
  arm=${d:t}; bench=${${d:h}:t}
  grp=big; [ $bench = m8 ] && grp=med
  n=3; case $arm in *-ctl) n=1;; esac
  [ $(cat $d/${grp}_s1.jsonl $d/${grp}_s2.jsonl $d/${grp}_s3.jsonl 2>/dev/null | grep -c '"kind":"done"') -eq $n ] || continue
  [ -f $d/rides.jsonl ] || node $A/rep/stability-report.mjs --mode full --only $grp --reuse --out $A/$d --extra "$(extra_of $arm)" > out/label-$bench-$arm.log 2>&1
  echo "$d: $(grep -c . $d/rides.jsonl 2>/dev/null) rides; $(grep -i 'refus\|exit' out/label-$bench-$arm.log | tail -1)"
done
