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
    # Only a finished run (all three seeds' files closed with their done rows).
    [ $(cat $d/${grp}_s1.jsonl $d/${grp}_s2.jsonl $d/${grp}_s3.jsonl 2>/dev/null | grep -c '"kind":"done"') -eq 3 ] || continue
    [ -f $d/rides.jsonl ] || node $A/bin/stability-report.mjs --mode full --only $grp --reuse --out $A/$d --extra "$(extra_of $arm)" > out/report-$bench-$arm.log 2>&1
  done
done
# C1: the switch off (the braced variant) against 3.8h's rows and labels; C3: M8's braced against 3.8f's; C4: the twins.
[ -f runs/b2/braced/rides.jsonl ] && { KINDS=f,o,w,b python3 -I $T/samerows.py runs/b2/braced $S/38h/runs/bl > out/samerows-b2.out 2>&1; python3 -I $T/samelabels.py runs/b2/braced $S/38h/runs/bl > out/samelabels-b2.out 2>&1; }
[ -f runs/b1/braced/rides.jsonl ] && { KINDS=f,o,w,b python3 -I $T/samerows.py runs/b1/braced $S/38h/runs/b1 > out/samerows-b1.out 2>&1; python3 -I $T/samelabels.py runs/b1/braced $S/38h/runs/b1 > out/samelabels-b1.out 2>&1; }
[ -f runs/m8/braced/rides.jsonl ] && python3 -I $T/samemed.py runs/m8/braced $S/38f/split/g1-braced > out/samemed.out 2>&1
python3 -I $T/twins.py runs/b2 runs/b1 runs/m8 > out/twins.out 2>&1
# C2: today's `on` (the base bundle, B2 seed 1) against the on variant, row for row on the base probe's fields.
[ -f runs/c2/base/big_s1.jsonl ] && SEEDS=1 KINDS=f,o,w,b python3 -I $T/samerows.py runs/b2/on runs/c2/base > out/samerows-c2.out 2>&1
# Where each arm leaves a leg wet, and why.
for bench in b2 b1; do for arm in on dry; do
  rel=3.0; [ $bench = b1 ] && rel=2.0
  [ -f runs/$bench/$arm/rides.jsonl ] && REL=$rel python3 -I $T/why.py runs/$bench/$arm > out/why-$bench-$arm.out 2>&1
done; done
for arm in on dry; do [ -f runs/m8/$arm/rides.jsonl ] && GROUP=med python3 -I $T/why.py runs/m8/$arm > out/why-m8-$arm.out 2>&1; done
# The arms.
[ -f runs/b2/dry/rides.jsonl ] && REL=3.0 H_AT=3.0 LIST=1 python3 -I $T/arms.py runs/b2 > out/arms-b2.out 2>&1
[ -f runs/b1/dry/rides.jsonl ] && REL=2.0 H_AT=2.5 LIST=1 python3 -I $T/arms.py runs/b1 > out/arms-b1.out 2>&1
[ -f runs/m8/dry/rides.jsonl ] && GROUP=med python3 -I $T/arms.py runs/m8 > out/arms-m8.out 2>&1
# The full report for dry: rule 9's lines 3 and 4 against braced (the new baseline when the branch carries it, else 3.8a's
# braced full report) and the old normal (2026-11-25).
O=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/dry-legs
if [ -f full-dry/rides.jsonl ]; then
  BR=$O/38a/full-on/rides.jsonl; BRL="braced (3.8a's full report)"
  grep -q 'legTwist=braced' $W/docs/research/stability/baseline-full.json 2>/dev/null && { BR=$W/docs/research/stability/baseline-full.json; BRL="braced (the new baseline)"; }
  python3 -I $T/lines.py full-dry/rides.jsonl $BR "$BRL" $W/docs/research/stability/baseline-full-2026-11-25.json "the old normal (2026-11-25)" > out/lines-full-dry.out 2>&1
fi
echo "read-all done $(date -u +%H:%M:%S)"
