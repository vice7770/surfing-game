#!/bin/zsh
# 3.8h: every control and reader on the two runs, outputs to 38h/out/ (copied to the README's out/ folder).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38h
T=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/after-turn/docs/research/stability/after-turn/tools
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
cd $A
# The controls: rows and labels.
python3 -I $T/samerows.py runs/bl runs/braced-long38d > out/samerows-bl.out 2>&1
python3 -I $T/samerows.py runs/b1 runs/braced38a > out/samerows-b1.out 2>&1
for r in bl b1; do
  [ -f runs/$r/rides.jsonl ] || (cd runs/$r && node $A/bin/stability-report.mjs --mode full --only big --reuse --out $A/runs/$r --extra "$B" > $A/out/report-$r.log 2>&1)
done
python3 -I $T/samelabels.py runs/bl runs/braced-long38d > out/samelabels-bl.out 2>&1
python3 -I $T/samelabels.py runs/b1 runs/braced38a > out/samelabels-b1.out 2>&1
# A, B and C.
REL=3.0 CLOSE=1 LIST=1 python3 -I $T/budget.py runs/bl > out/budget-bl.out 2>&1
REL=2.0 CLOSE=1 LIST=1 python3 -I $T/budget.py runs/b1 > out/budget-b1.out 2>&1
REL=3.0 LIST=1 python3 -I $T/slow.py runs/bl > out/slow-bl.out 2>&1
REL=2.0 LIST=1 python3 -I $T/slow.py runs/b1 > out/slow-b1.out 2>&1
REL=3.0 python3 -I $T/picture.py runs/bl > out/picture-bl.out 2>&1
REL=2.0 python3 -I $T/picture.py runs/b1 > out/picture-b1.out 2>&1
LIST=1 python3 -I $T/route.py runs/bl runs/b1 > out/route.out 2>&1
REL=3.0 python3 -I $T/release.py runs/bl > out/release-bl.out 2>&1
REL=2.0 python3 -I $T/release.py runs/b1 > out/release-b1.out 2>&1
REL=3.0 python3 -I $T/timeline.py runs/bl > out/timeline-bl.out 2>&1
REL=2.0 python3 -I $T/timeline.py runs/b1 > out/timeline-b1.out 2>&1
echo "read-all done $(date -u +%H:%M:%S)"
