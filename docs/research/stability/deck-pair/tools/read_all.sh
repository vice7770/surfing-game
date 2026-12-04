#!/bin/zsh
# 3.9c (3.8v's read_all.sh, re-cut): every reader of the round, from the raw rows, into <scratch>/39c/out/ (copied to the
# branch's out/ for the README). usage: zsh read_all.sh [part ...]
# parts: ctl-b1 b1 ctl-m8 m8 ctl-r r ctl-b2 b2 forces h ctl-h ctl-full full
# Read folders: <scratch>/39c/read/<bench>/<arm> (labelled rows: the reused references, linked only after their control, and
# this round's runs) and <scratch>/39c/reads/<bench>/<arm> (the `s` rows: A0 = 3.9a's N after C1).
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/39c
T=${0:A:h}
O=$A/out
W=$S/wt/deck-pair
mkdir -p $O $A/read $A/reads $A/ref
link() { mkdir -p $1; ln -sfn $2 $1/$3 }
for part in ${@:-ctl-b1}; do
  case $part in
  ctl-b1)
    {
      print "== C1: A0 b1 seed 1 = 3.8u's A0 (every stance; f o w b r)"; SEEDS=1 python3 -I $T/same.py $A/runs/b1/A0 $S/38u/runs/b1/A0
      print "== C1: A0 b1 seed 1 = 3.9a's N on its scripts (f o w b r s)"; SEEDS=1 python3 -I $T/same.py $A/runs/b1/A0 $S/39a/runs/b1/N --scripts compress:left,compress:right,twin,compress:straight,none:straight,hisway --kinds f,o,w,b,r,s
      print "== C2: D b1 = 3.8u's A0d, every seed"; python3 -I $T/same.py $A/runs/b1/D $S/38u/runs/b1/A0d
      print "== C3: D b1 = A0 before tS 1.0 (seed 1)"; SEEDS=1 python3 -I $T/same.py $A/runs/b1/D $A/runs/b1/A0 --before 1.0
      print "== C3: DH b1 = A0 before tS 1.0 (seed 1)"; SEEDS=1 python3 -I $T/same.py $A/runs/b1/DH $A/runs/b1/A0 --before 1.0
      print "== C3: D b1 before the stand (s rows), seeds 1-3 against 3.9a's N"; SEEDS=1,2,3 python3 -I $T/prestand.py $S/39a/runs/b1/N $A/runs/b1/D
      print "== C3: DH b1 before the stand (s rows), seeds 1-3 against 3.9a's N"; SEEDS=1,2,3 python3 -I $T/prestand.py $S/39a/runs/b1/N $A/runs/b1/DH
    } > $O/controls-b1.out 2>&1 ;;
  b1|b2)
    b=$part; rel=2.0; [ $b = b2 ] && rel=3.0
    zsh $T/label.sh $b > $O/label-$b.out 2>&1
    link $A/read/$b $S/38u/runs/$b/A0 A0
    if [ $b = b1 ]; then link $A/read/$b $A/runs/$b/D D; else link $A/read/$b $S/38u/runs/$b/A0d D; fi
    link $A/read/$b $A/runs/$b/DH DH
    ALL=1 REL=$rel python3 -I $T/bench.py $A/read/$b A0 D DH > $O/bench-$b.out 2>&1
    ALL=1 REL=$rel python3 -I $T/bench.py $A/read/$b D DH > $O/bench-$b-DH-vs-D.out 2>&1
    REL=$rel python3 -I $T/lost.py $A/read/$b A0 D > $O/lost-$b-D.out 2>&1
    REL=$rel python3 -I $T/lost.py $A/read/$b A0 DH > $O/lost-$b-DH.out 2>&1
    REL=$rel python3 -I $T/roll.py $A/read/$b A0 D DH > $O/roll-$b.out 2>&1
    GROUP=big python3 -I $T/rule5.py $A/read/$b compress A0 D DH > $O/rule5-$b.out 2>&1 ;;
  ctl-m8)
    {
      print "== C1: A0 m8 seed 1 = 3.9a's N (f o w b r s)"; GROUP=med SEEDS=1 python3 -I $T/same.py $A/runs/m8/A0 $S/39a/runs/m8/N --kinds f,o,w,b,r,s
      print "== C2: D m8 = 3.8u's A0d on its scripts, every seed"; GROUP=med python3 -I $T/same.py $A/runs/m8/D $S/38u/runs/m8/A0d --scripts hisway:left,hisway:right,hisway,twin
      print "== C3: D m8 before the stand (s rows), seeds 1-3 against 3.9a's N"; GROUP=med SEEDS=1,2,3 python3 -I $T/prestand.py $S/39a/runs/m8/N $A/runs/m8/D
      print "== C3: DH m8 before the stand (s rows), seeds 1-3 against 3.9a's N"; GROUP=med SEEDS=1,2,3 python3 -I $T/prestand.py $S/39a/runs/m8/N $A/runs/m8/DH
    } > $O/controls-m8.out 2>&1 ;;
  m8)
    # A0 = 3.9a's N (after C1), labelled in a folder of mine linking its rows.
    mkdir -p $A/runs/m8/A0ref; for s in 1 2 3; do ln -sfn $S/39a/runs/m8/N/med_s$s.jsonl $A/runs/m8/A0ref/med_s$s.jsonl; done
    [ -f $A/runs/m8/A0ref/rides.jsonl ] || node $A/rep/stability-report.mjs --mode full --only med --reuse --out $A/runs/m8/A0ref --extra '&cueLater=on&plantFloor=6&flows=three&legTwist=braced' > $O/label-m8-A0ref.log 2>&1
    zsh $T/label.sh m8 > $O/label-m8.out 2>&1
    link $A/read/m8 $A/runs/m8/A0ref A0; link $A/read/m8 $A/runs/m8/D D; link $A/read/m8 $A/runs/m8/DH DH
    GROUP=med python3 -I $T/rule5.py $A/read/m8 hisway A0 D DH > $O/rule5-m8.out 2>&1
    GROUP=med python3 -I $T/rule5.py $A/read/m8 hisway D DH > $O/rule5-m8-DH-vs-D.out 2>&1
    ALL=1 GROUP=med REL=2.0 python3 -I $T/bench.py $A/read/m8 A0 D DH > $O/bench-m8.out 2>&1 ;;
  ctl-r)
    {
      for b in b1 b2; do
        print "== C1: A0 r/$b seed 1 = 3.8o's braced"; SEEDS=1 python3 -I $T/same.py $A/runs/r/$b/A0 $S/38o/runs/$b/braced --scripts compress:rev,compress:revR,compress:left,twin
        print "== C2: D r/$b seed 1 = 3.8o's dry"; SEEDS=1 python3 -I $T/same.py $A/runs/r/$b/D $S/38o/runs/$b/dry --scripts compress:rev,compress:revR,compress:left,twin
      done
    } > $O/controls-r.out 2>&1 ;;
  r)
    for b tf in b1 1 b2 2; do
      link $A/read/r/$b $S/38o/runs/$b/braced A0; link $A/read/r/$b $S/38o/runs/$b/dry D; link $A/read/r/$b $A/runs/r/$b/DH DH
      python3 -I $T/rdesign.py $A/read/r/$b/A0 $A/read/r/$b/D $tf > $O/rev-$b-D-vs-A0.out 2>&1
      python3 -I $T/rdesign.py $A/read/r/$b/A0 $A/read/r/$b/DH $tf > $O/rev-$b-DH-vs-A0.out 2>&1
      python3 -I $T/rdesign.py $A/read/r/$b/D $A/read/r/$b/DH $tf > $O/rev-$b-DH-vs-D.out 2>&1
      { print "== $b compress: DH against A0"; python3 -I $T/rlost.py $A/read/r/$b/A0 $A/read/r/$b/DH $tf compress; print "== $b compress: D against A0"; python3 -I $T/rlost.py $A/read/r/$b/A0 $A/read/r/$b/D $tf compress; } > $O/rev-$b-lost.out 2>&1
    done ;;
  ctl-b2)
    {
      print "== C1: A0 b2 seed 1 = 3.8u's A0"; SEEDS=1 python3 -I $T/same.py $A/runs/b2/A0 $S/38u/runs/b2/A0
      print "== C2: D b2 seed 1 = 3.8u's A0d"; SEEDS=1 python3 -I $T/same.py $A/runs/b2/D $S/38u/runs/b2/A0d
      print "== C3: DH b2 = A0 before tS 1.0 (seed 1)"; SEEDS=1 python3 -I $T/same.py $A/runs/b2/DH $A/runs/b2/A0 --before 1.0
    } > $O/controls-b2.out 2>&1 ;;
  forces)
    link $A/reads/b1 $S/39a/runs/b1/N A0; link $A/reads/b1 $A/runs/b1/D D; link $A/reads/b1 $A/runs/b1/DH DH
    link $A/reads/m8 $S/39a/runs/m8/N A0; link $A/reads/m8 $A/runs/m8/D D; link $A/reads/m8 $A/runs/m8/DH DH
    python3 -I $T/forces.py b1 m8 > $O/forces.out 2>&1
    python3 -I $T/speeds.py b1 m8 > $O/speeds.out 2>&1 ;;
  h)
    {
      for d in runs/b1/D runs/b1/DH; do python3 -I $T/label_py.py $A/$d 1,2,3 --check; done
      for b in b1 b2; do for v in $A/runs/h/$b/*(N/); do python3 -I $T/label_py.py $v 4,5; done; done
    } > $O/label-h.out 2>&1
    for b rel in b1 2.0 b2 3.0; do
      link $A/read/h/$b $S/38v/runs/h/$b/A0 A0
      for v in D DH; do [ -d $A/runs/h/$b/$v ] && link $A/read/h/$b $A/runs/h/$b/$v $v; done
      arms=(); for v in D DH; do [ -d $A/runs/h/$b/$v ] && arms+=$v; done
      [ ${#arms} -gt 0 ] && ALL=1 REL=$rel SEEDS=4,5 python3 -I $T/bench.py $A/read/h/$b A0 $arms > $O/held-$b.out 2>&1
    done ;;
  ctl-h)
    { for b in b1 b2; do print "== C6: A0 h/$b seed 4 = 3.8v's held-out A0"; SEEDS=4 python3 -I $T/same.py $A/runs/h/$b/A0 $S/38v/runs/h/$b/A0; done } > $O/controls-h.out 2>&1 ;;
  ctl-full)
    {
      print "== (a) D's report job big:s1 = 3.8j's full-dry big_s1 (f, tw, stand, summary in order)"; python3 -I $T/samerep.py raw $A/ctl-D-big/big_s1.jsonl $S/38j/full-dry/big_s1.jsonl
      print "== (b) D's quick report = 3.8j's full-dry on the test-wave rides"; python3 -I $T/samerep.py rides $A/quick-D/rides.jsonl $S/38j/full-dry/rides.jsonl tw-
    } > $O/controls-full.out 2>&1 ;;
  full)
    cd $W && python3 -I $T/quickcmp.py $A/full-DH docs/research/stability/baseline-full.json > $O/full-DH-cmp.out 2>&1
    sed -n '/## Against the baseline/,$p' $A/full-DH/report.md > $O/full-DH-against-baseline.out 2>&1
    sed -n '/## Against the baseline/,$p' $S/38j/full-dry/report.md > $O/full-D-against-baseline.out 2>&1
    python3 -I $T/samerep.py rides $A/full-DH/rides.jsonl $S/38j/full-dry/rides.jsonl '' > $O/full-DH-vs-D.out 2>&1 ;;
  esac
done
