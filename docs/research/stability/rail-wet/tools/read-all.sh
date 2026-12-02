#!/bin/zsh
# 3.8m: the labels, the controls and the readers on the three benches; outputs to 38m/out/ (copied to the README's out/).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38m
T=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/rail-wet/docs/research/stability/rail-wet/tools
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/rail-wet
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
mkdir -p $A/out
extra_of() { case $1 in A0) echo "$B";; A1) echo "$B&railWet=on";; A2) echo "$B&railWet=on&railPlant=wet";; A3) echo "$B&railWet=on&railPlant=wet&deckHollow=dry";; esac }
# Labels: the report's own cause rule on each arm's folder (only a finished run: all three seeds closed with their done rows).
for bench in b2 b1 m8; do
  grp=big; [ $bench = m8 ] && grp=med
  for arm in A0 A1 A2 A3; do
    d=$A/runs/$bench/$arm
    [ $(cat $d/${grp}_s1.jsonl $d/${grp}_s2.jsonl $d/${grp}_s3.jsonl 2>/dev/null | grep -c '"kind":"done"') -eq 3 ] || continue
    [ -f $d/rides.jsonl ] || (cd $W && node $A/rep/stability-report.mjs --mode full --only $grp --reuse --out $d --extra "$(extra_of $arm)" > $A/out/report-$bench-$arm.log 2>&1)
  done
done
# C: A0 against 3.8l's braced rows (f, o, w, b), row for row.
for bench in b2 b1; do [ -f $A/runs/$bench/A0/rides.jsonl ] && KINDS=f,o,w,b python3 -I $T/samerows.py $A/runs/$bench/A0 $S/38l/runs/$bench/braced > $A/out/samerows-$bench.out 2>&1; done
[ -f $A/runs/m8/A0/rides.jsonl ] && GROUP=med KINDS=f,o,w,b python3 -I $T/samerows.py $A/runs/m8/A0 $S/38l/runs/m8/braced > $A/out/samerows-m8.out 2>&1
# The arms.
for bench in b2 b1 m8; do [ -f $A/runs/$bench/A0/rides.jsonl ] && python3 -I $T/arms.py $A/runs/$bench > $A/out/arms-$bench.out 2>&1; done
echo "read-all done $(date -u +%H:%M:%S)"
