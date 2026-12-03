#!/bin/zsh
# 3.8v: every reader of the round, from the raw rows, into <scratch>/38v/out/ (README). usage: zsh read_all.sh [part ...]
# parts: ctl-b1 b1 ctl-m8 m8 ctl-r r ctl-w w ctl-b2 b2 h quick full
# The read folders (<scratch>/38v/read/<bench>/<arm>) link each arm to its rows: the reused references under ref/ (only after
# their control, ctl-*, shows them equal) and this round's runs under runs/.
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38v
T=${0:A:h}
O=$A/out
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/quick-lean
mkdir -p $O $A/read
link() { mkdir -p $A/read/$1; ln -sfn $2 $A/read/$1/$3 }
for part in ${@:-ctl-b1 b1}; do
  case $part in
  ctl-b1|ctl-b2)
    b=${part#ctl-}
    {
      print "== C5: Ad $b seed 1 = 3.8u's A0d"; SEEDS=1 python3 -I $T/same.py $A/runs/$b/Ad $A/ref/$b/Ad
      print "== C3: Rd $b seed 1 = Ad (no reversal on the bench)"; SEEDS=1 python3 -I $T/same.py $A/runs/$b/Rd $A/runs/$b/Ad
      print "== C3: PRd $b = Pd, every seed"; python3 -I $T/same.py $A/runs/$b/PRd $A/runs/$b/Pd
      print "== C2: Pd $b = Ad before tS 1.0, every seed"; python3 -I $T/same.py $A/runs/$b/Pd $A/ref/$b/Ad --before 1.0
      print "== C4: Pd $b = Ad on the tall, Crouch and straight rides and the twin"; python3 -I $T/same.py $A/runs/$b/Pd $A/ref/$b/Ad --scripts none:left,none:right,none:straight,crouch:left,crouch:right,crouch:straight,compress:straight,twin
      if [ $b = b1 ]; then
        SEEDS=1 python3 -I $T/compose_p.py $A/ref/b1/U3 $A/ref/b1/A0 $A/read/b1-Pc-s1 > /dev/null
        print "== C4: P b1 seed 1 = U3 on the Compress rides, A0 on the rest"; SEEDS=1 python3 -I $T/same.py $A/runs/b1/P $A/read/b1-Pc-s1
      fi
    } > $O/controls-$b.out 2>&1 ;;
  b1|b2)
    b=$part; rel=2.0; [ $b = b2 ] && rel=3.0
    zsh $T/label.sh $b > $O/label-$b.out 2>&1
    link $b $A/ref/$b/Ad Ad; link $b $A/runs/$b/Pd Pd; link $b $A/runs/$b/PRd PRd
    REL=$rel python3 -I $T/bench.py $A/read/$b Ad Pd PRd > $O/bench-$b.out 2>&1
    REL=$rel python3 -I $T/bench.py $A/read/$b Pd PRd > $O/bench-$b-PRd-vs-Pd.out 2>&1
    REL=$rel python3 -I $T/lost.py $A/read/$b Ad Pd > $O/lost-$b-Pd.out 2>&1
    REL=$rel python3 -I $T/sides.py $A/read/$b Ad Pd > $O/sides-$b.out 2>&1
    if [ $b = b1 ]; then
      python3 -I $T/compose_p.py $A/ref/b1/U3 $A/ref/b1/A0 $A/read/b1/Pc > /dev/null
      link b1 $A/ref/b1/A0 A0
      REL=2.0 python3 -I $T/bench.py $A/read/b1 A0 Pc > $O/bench-b1-P.out 2>&1
    fi ;;
  ctl-m8)
    {
      print "== C5: Ad m8 seed 1 = 3.8u's A0d"; GROUP=med SEEDS=1 python3 -I $T/same.py $A/runs/m8/Ad $A/ref/m8/Ad
      print "== C3: PRd m8 = Pd, every seed"; GROUP=med python3 -I $T/same.py $A/runs/m8/PRd $A/runs/m8/Pd
      print "== C2: Pd m8 = Ad before tS 1.0"; GROUP=med python3 -I $T/same.py $A/runs/m8/Pd $A/ref/m8/Ad --before 1.0
      print "== C4: Pd m8 = Ad on the unsteered his way and the twin"; GROUP=med python3 -I $T/same.py $A/runs/m8/Pd $A/ref/m8/Ad --scripts hisway,twin
    } > $O/controls-m8.out 2>&1 ;;
  m8)
    zsh $T/label.sh m8 > $O/label-m8.out 2>&1
    link m8 $A/ref/m8/Ad Ad; link m8 $A/runs/m8/Pd Pd; link m8 $A/runs/m8/PRd PRd; link m8 $A/ref/m8/A0 A0; link m8 $A/ref/m8/U3 U3
    python3 -I $T/hisway.py $A/read/m8 Ad Pd PRd > $O/hisway-m8.out 2>&1
    GROUP=med REL=2.0 python3 -I $T/bench.py $A/read/m8 Ad Pd > $O/bench-m8.out 2>&1
    python3 -I $T/u3read.py $A/read/m8 A0 U3 > $O/u3read.out 2>&1
    python3 -I $T/u3read.py $A/read/m8 Ad Pd > $O/u3read-Pd.out 2>&1 ;;
  ctl-r)
    {
      for b in b1 b2; do
        print "== C5: Ad r/$b seed 1 = 3.8o's dry"; SEEDS=1 python3 -I $T/same.py $A/runs/r/$b/Ad $A/ref/r/$b/Ad
        print "== C5: Rd r/$b seed 1 = 3.8t's Cd"; SEEDS=1 python3 -I $T/same.py $A/runs/r/$b/Rd $A/ref/r/$b/Rd
        print "== C4: Pd r/$b = Ad on tall and Crouch reversals and the twin"; python3 -I $T/same.py $A/runs/r/$b/Pd $A/ref/r/$b/Ad --scripts none:rev,none:revR,crouch:rev,crouch:revR,twin
        print "== C4: PRd r/$b = Ad on tall and Crouch reversals and the twin"; python3 -I $T/same.py $A/runs/r/$b/PRd $A/ref/r/$b/Ad --scripts none:rev,none:revR,crouch:rev,crouch:revR,twin
        print "== PRd r/$b = Pd on compress:left (a single turn)"; python3 -I $T/same.py $A/runs/r/$b/PRd $A/runs/r/$b/Pd --scripts compress:left
        print "== C2: Pd r/$b = Ad before tS 1.0"; python3 -I $T/same.py $A/runs/r/$b/Pd $A/ref/r/$b/Ad --before 1.0
      done
    } > $O/controls-r.out 2>&1 ;;
  r)
    for b tf in b1 1 b2 2; do
      python3 -I $T/rdesign.py $A/ref/r/$b/Rd $A/runs/r/$b/PRd $tf > $O/rev-$b-PRd-vs-Rd.out 2>&1
      python3 -I $T/rdesign.py $A/ref/r/$b/Ad $A/runs/r/$b/Pd $tf > $O/rev-$b-Pd-vs-Ad.out 2>&1
      python3 -I $T/rdesign.py $A/ref/r/$b/Ad $A/runs/r/$b/PRd $tf > $O/rev-$b-PRd-vs-Ad.out 2>&1
      python3 -I $T/rdesign.py $A/ref/r/$b/Ad $A/ref/r/$b/Rd $tf > $O/rev-$b-Rd-vs-Ad.out 2>&1
      for st in none compress crouch; do print "== $b $st: PRd against Rd"; python3 -I $T/rlost.py $A/ref/r/$b/Rd $A/runs/r/$b/PRd $tf $st; done > $O/rev-$b-lost.out 2>&1
    done ;;
  ctl-w)
    {
      for h in hw1 hw2; do
        print "== C5: Ad w/$h Medium seed 1 = 3.8s's A0d"; GROUP=med SEEDS=1 python3 -I $T/same.py $A/runs/w/$h/Ad $A/ref/w/$h/Ad
        print "== C5: Rd w/$h Medium seed 1 = 3.8t's Cd"; GROUP=med SEEDS=1 python3 -I $T/same.py $A/runs/w/$h/Rd $A/ref/w/$h/Rd
        print "== C2: Pd w/$h = Ad before tS 1.0 (Medium, Big)"; GROUP=med python3 -I $T/same.py $A/runs/w/$h/Pd $A/ref/w/$h/Ad --before 1.0; GROUP=big python3 -I $T/same.py $A/runs/w/$h/Pd $A/ref/w/$h/Ad --before 1.0
      done
    } > $O/controls-w.out 2>&1 ;;
  w)
    for g in med big; do
      for h tf in hw1 1 hw2 2; do
        python3 -I $T/hisway_rev.py $A/ref/w/$h/Rd $A/runs/w/$h/PRd $tf $g > $O/hwrev-$h-$g-PRd-vs-Rd.out 2>&1
        python3 -I $T/hisway_rev.py $A/ref/w/$h/Ad $A/runs/w/$h/Pd $tf $g > $O/hwrev-$h-$g-Pd-vs-Ad.out 2>&1
        python3 -I $T/hisway_rev.py $A/ref/w/$h/Ad $A/runs/w/$h/PRd $tf $g > $O/hwrev-$h-$g-PRd-vs-Ad.out 2>&1
      done
    done ;;
  h)  # The coordinator's ruling (REGISTRATION.md §9): P against A0 (braced) on held-out Big seeds 4-5, b1 and b2.
    {  # the report's job list holds seeds 1-3 only, so seeds 4-5 are labelled by ride.py's copy of its rule (label_py.py),
       # checked first against the report's own labels on seeds 1-3 (702 rides)
      for d in runs/b1/Pd runs/b2/Pd runs/b1/Ad ref/b1/A0 ref/b1/U3; do python3 -I $T/label_py.py $A/$d 1,2,3 --check; done
      for b in b1 b2; do for v in A0 P; do python3 -I $T/label_py.py $A/runs/h/$b/$v 4,5; done; done
    } > $O/label-h.out 2>&1
    {
      for b in b1 b2; do print "== C2: P h/$b = A0 before tS 1.0, seeds 4-5"; SEEDS=4,5 python3 -I $T/same.py $A/runs/h/$b/P $A/runs/h/$b/A0 --before 1.0
        print "== C4: P h/$b = A0 off Compress"; SEEDS=4,5 python3 -I $T/same.py $A/runs/h/$b/P $A/runs/h/$b/A0 --scripts none:left,none:right,none:straight,crouch:left,crouch:right,crouch:straight,compress:straight,twin; done
    } > $O/controls-h.out 2>&1
    REL=2.0 SEEDS=4,5 python3 -I $T/bench.py $A/runs/h/b1 A0 P > $O/held-b1-P.out 2>&1
    REL=3.0 SEEDS=4,5 python3 -I $T/bench.py $A/runs/h/b2 A0 P > $O/held-b2-P.out 2>&1 ;;
  full)
    cd $W && python3 -I $T/quickcmp.py $A/full-P docs/research/stability/baseline-full.json > $O/full-P-cmp.out 2>&1
    sed -n '/## Against the baseline/,$p' $A/full-P/report.md > $O/full-P-against-baseline.out 2>&1 ;;
  quick)
    cd $W && python3 -I $T/quickcmp.py $A/rep/quick-off docs/research/stability/baseline-quick.json > $O/quick-cmp.out 2>&1 ;;
  esac
done
