#!/bin/zsh
# 3.8k: the labels, the controls and the readers; outputs to 38k/out/ (copied to the README's out/). usage: zsh read-all.sh
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38k
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/hips-release
T=$W/docs/research/stability/hips-release/tools
zsh $T/label.sh > $A/out/labels.out 2>&1
cd $A
# C1: the switch off (braced) and dry against 3.8h's and 3.8j's rows and labels.
for b in b1 b2 m8; do
  g=big; [ $b = m8 ] && g=med
  [ -f runs/$b/braced/rides.jsonl ] || continue
  { echo "== $b braced vs 3.8j braced"; GROUP=$g KINDS=f,o,w,b python3 -I $T/samerows.py runs/$b/braced $S/38j/runs/$b/braced; python3 -I $T/samelabels.py runs/$b/braced $S/38j/runs/$b/braced
    echo "== $b dry vs 3.8j dry"; GROUP=$g KINDS=f,o,w,b python3 -I $T/samerows.py runs/$b/dry $S/38j/runs/$b/dry; python3 -I $T/samelabels.py runs/$b/dry $S/38j/runs/$b/dry; } > out/c1-$b.out 2>&1
done
[ -f runs/b2/braced/rides.jsonl ] && { echo "== b2 braced vs 3.8h bl"; KINDS=f,o,w,b python3 -I $T/samerows.py runs/b2/braced $S/38h/runs/bl; python3 -I $T/samelabels.py runs/b2/braced $S/38h/runs/bl; } >> out/c1-b2.out 2>&1
[ -f runs/b1/braced/rides.jsonl ] && { echo "== b1 braced vs 3.8h b1"; KINDS=f,o,w,b python3 -I $T/samerows.py runs/b1/braced $S/38h/runs/b1; python3 -I $T/samelabels.py runs/b1/braced $S/38h/runs/b1; } >> out/c1-b1.out 2>&1
# C2: A1's deep turns on b2 against 3.8i's twdrop (exitTwist=2); A1's other rides against braced; the same on b1 against braced.
if [ -f runs/b2/hr/rides.jsonl ]; then
  { echo "== b2 hr deep turns vs 3.8i twdrop (f,o,w, common fields)"; python3 -I $T/same_deep.py runs/b2/hr $S/38i/runs/twdrop
    echo "== b2 hr tall and straight rides vs b2 braced (f,o,w,b)"; SCRIPTS=none:left,none:right,none:straight,compress:straight,crouch:straight,twin KINDS=f,o,w,b EXCLUDE=hT python3 -I $T/same_deep.py runs/b2/hr runs/b2/braced
    echo "== b2 hrdry tall and straight rides vs b2 dry (f,o,w,b)"; SCRIPTS=none:left,none:right,none:straight,compress:straight,crouch:straight,twin KINDS=f,o,w,b EXCLUDE=hT python3 -I $T/same_deep.py runs/b2/hrdry runs/b2/dry
    echo "== b1 hr tall and straight rides vs b1 braced"; SCRIPTS=none:left,none:right,none:straight,compress:straight,crouch:straight,twin KINDS=f,o,w,b EXCLUDE=hT python3 -I $T/same_deep.py runs/b1/hr runs/b1/braced
    echo "== b1 hrdry tall and straight rides vs b1 dry"; SCRIPTS=none:left,none:right,none:straight,compress:straight,crouch:straight,twin KINDS=f,o,w,b EXCLUDE=hT python3 -I $T/same_deep.py runs/b1/hrdry runs/b1/dry
    echo "== b2 hr deep turns before the release vs braced: see bench.py's H by REL"; } > out/c2.out 2>&1
fi
# C3: m8, the switch cannot act on his way.
{ echo "== m8 hr vs braced"; GROUP=med KINDS=f,o,w,b python3 -I $T/samerows.py runs/m8/hr runs/m8/braced; python3 -I $T/samelabels.py runs/m8/hr runs/m8/braced
  echo "== m8 hrdry vs dry"; GROUP=med KINDS=f,o,w,b python3 -I $T/samerows.py runs/m8/hrdry runs/m8/dry; python3 -I $T/samelabels.py runs/m8/hrdry runs/m8/dry; } > out/c3.out 2>&1
# The benches.
[ -f runs/b1/hrdry/rides.jsonl ] && REL=2.0 python3 -I $T/bench.py runs/b1 hr hrdry dry > out/bench-b1.out 2>&1
[ -f runs/b2/hrdry/rides.jsonl ] && REL=3.0 python3 -I $T/bench.py runs/b2 hr hrdry dry > out/bench-b2.out 2>&1
GROUP=med python3 -I $T/bench.py runs/m8 hr hrdry dry > out/bench-m8.out 2>&1
# The sensitivity (A1 with releaseFor 0.2 and 0.4): its folders sit beside the arms on b1 and b2.
[ -f runs/b1/hr04/rides.jsonl ] && REL=2.0 python3 -I $T/bench.py runs/b1 hr02 hr hr04 > out/sens-b1.out 2>&1
[ -f runs/b2/hr04/rides.jsonl ] && REL=3.0 python3 -I $T/bench.py runs/b2 hr02 hr hr04 > out/sens-b2.out 2>&1
# The full reports: against the braced baseline and the old normal; A1 against its prediction, A2 against 3.8j's dry.
for r in hr hrdry off; do
  [ -f full-$r/rides.jsonl ] || continue
  python3 -I $T/full.py full-$r/rides.jsonl $W/docs/research/stability/baseline-full.json $( [ $r = hrdry ] && echo $S/38j/full-dry/rides.jsonl || echo $S/38i/full-twdrop-vsbraced/rides.jsonl ) > out/full-$r-vsbraced.out 2>&1
  python3 -I $T/full.py full-$r/rides.jsonl $W/docs/research/stability/baseline-full-2026-11-25.json > out/full-$r-vsold.out 2>&1
done
for r in hr; do [ -f full-$r/rides.jsonl ] && python3 -I $T/pred_check.py full-$r/rides.jsonl $W/docs/research/stability/baseline-full.json $S/38i/full-twdrop-vsbraced/rides.jsonl > out/pred-check-hr.out 2>&1; done
[ -f full-hrdry/rides.jsonl ] && python3 -I $T/pred_check.py full-hrdry/rides.jsonl $S/38j/full-dry/rides.jsonl > out/pred-check-hrdry.out 2>&1
[ -f full-off/rides.jsonl ] && python3 -I $T/pred_check.py full-off/rides.jsonl $W/docs/research/stability/baseline-full.json > out/pred-check-off.out 2>&1
echo "read-all done $(date -u +%H:%M:%S)"
