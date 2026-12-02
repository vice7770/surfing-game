#!/bin/zsh
# 3.8f: label every split directory by the stability report's own code (this round's bundle, --reuse, no comparison).
# usage: label.sh <split root>
setopt NULL_GLOB
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38f
for d in $1/*/; do
  d=${d%/}
  for sea in med big:s3; do
    f=${sea%%:*}
    files=($d/${f}_s*.jsonl); (( ${#files} )) || continue
    node $A/bin/stability-report.mjs --mode full --only $sea --reuse --out $d --extra '&cueLater=on&plantFloor=6&flows=three' > $d/label-$f.out 2>&1
    cp $d/rides.jsonl $d/rides-$f.jsonl
  done
  cat $d/rides-*.jsonl | grep -v "^$" > $d/rides.jsonl
  echo "$d: $(wc -l < $d/rides.jsonl) rides"
done
