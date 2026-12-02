#!/bin/zsh
# 3.8j: the labels, the controls and the readers on the three benches; outputs to 38j/out/ (copied to the README's out/).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38j
T=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/dry-legs/docs/research/stability/dry-legs/tools
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
cd $A
mkdir -p out
extra_of() { case $1 in braced) echo "$B";; on) echo "$B&deckHollow=on";; dry) echo "$B&deckHollow=dry";; esac }
# Labels: the report's own cause rule on each arm's folder (each run's printed build checked against its --extra).
for bench in b2 b1 m8; do
  grp=big; [ $bench = m8 ] && grp=med
  for arm in braced on dry; do
    d=runs/$bench/$arm
    [ -f $d/${grp}_s3.jsonl ] || continue
    [ -f $d/rides.jsonl ] || node $A/bin/stability-report.mjs --mode full --only $grp --reuse --out $A/$d --extra "$(extra_of $arm)" > out/report-$bench-$arm.log 2>&1
  done
done
# C1: the switch off (the braced variant) against 3.8h's rows and labels; C3: M8's braced against 3.8f's; C4: the twins.
[ -f runs/b2/braced/rides.jsonl ] && { KINDS=f,o,w,b python3 -I $T/samerows.py runs/b2/braced $S/38h/runs/bl > out/samerows-b2.out 2>&1; python3 -I $T/samelabels.py runs/b2/braced $S/38h/runs/bl > out/samelabels-b2.out 2>&1; }
[ -f runs/b1/braced/rides.jsonl ] && { KINDS=f,o,w,b python3 -I $T/samerows.py runs/b1/braced $S/38h/runs/b1 > out/samerows-b1.out 2>&1; python3 -I $T/samelabels.py runs/b1/braced $S/38h/runs/b1 > out/samelabels-b1.out 2>&1; }
[ -f runs/m8/braced/rides.jsonl ] && python3 -I $T/samemed.py runs/m8/braced $S/38f/split/g1-braced > out/samemed.out 2>&1
python3 -I $T/twins.py runs/b2 runs/b1 runs/m8 > out/twins.out 2>&1
# The arms.
[ -f runs/b2/dry/rides.jsonl ] && REL=3.0 H_AT=3.0 LIST=1 python3 -I $T/arms.py runs/b2 > out/arms-b2.out 2>&1
[ -f runs/b1/dry/rides.jsonl ] && REL=2.0 H_AT=2.5 LIST=1 python3 -I $T/arms.py runs/b1 > out/arms-b1.out 2>&1
[ -f runs/m8/dry/rides.jsonl ] && GROUP=med python3 -I $T/arms.py runs/m8 > out/arms-m8.out 2>&1
echo "read-all done $(date -u +%H:%M:%S)"
