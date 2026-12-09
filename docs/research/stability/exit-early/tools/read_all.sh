#!/bin/zsh
# 3.9e (3.9d's, the round's arms and readers): every reader of the round, from the raw rows, into <scratch>/39e/out/.
# The eased benches (b1 b2 m8) hold X0 X1 X2 and, linked from 3.9d (same water: C3 there), A0 on the step, read for reference.
# The step bench (s1) holds X1 X2 and, linked from 3.9d's b1, A0 R1 R3.
# usage: zsh read_all.sh [part ...]   parts: ctl b1 b2 m8 s1 h quick byte
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/39e
T=${0:A:h}
O=$A/out
BAND=$S/38y/lab/band-off.json
ARMS=(X1 X2)
mkdir -p $O
for b in b1 b2 m8; do [ -e $A/runs/$b/A0 ] || { mkdir -p $A/runs/$b; ln -s $S/39d/runs/$b/A0 $A/runs/$b/A0; }; done
for a in A0 R1 R3; do [ -e $A/runs/s1/$a ] || { mkdir -p $A/runs/s1; ln -s $S/39d/runs/b1/$a $A/runs/s1/$a; }; done
for part in "$@"; do
  case $part in
  ctl)
    {
      for b in b1 b2 m8; do
        g=big; [ $b = m8 ] && g=med
        print "== C2 ($b): X0 (eased) against 3.9d's A0 (step), where it first differs (the ease starts at tS 1.85, b2 2.85)"; GROUP=$g python3 -I $T/firstdiff.py $A/runs/$b/X0 $A/runs/$b/A0
        print "== C2 ($b): X1 against X0, where it first differs"; GROUP=$g python3 -I $T/firstdiff.py $A/runs/$b/X1 $A/runs/$b/X0
        print "== C2 ($b): X2 against 3.9b's F10 (step), where it first differs"; GROUP=$g python3 -I $T/firstdiff.py $A/runs/$b/X2 $S/39b/runs/$b/F10
      done
      print "== the step check: X1 = 3.9d's R3, row for row (s1; f,o,w,b,r,p)"; python3 -I $T/same.py $A/runs/s1/X1 $A/runs/s1/R3 --kinds f,o,w,b,r,p
      print "== the step check: X2 = 3.9d's R1, row for row (s1; f,o,w,b,r,p)"; python3 -I $T/same.py $A/runs/s1/X2 $A/runs/s1/R1 --kinds f,o,w,b,r,p
    } > $O/controls.out 2>&1 ;;
  b1|b2)
    b=$part; rel=2.0; [ $b = b2 ] && rel=3.0
    zsh $T/label.sh $b > $O/label-$b.out 2>&1
    { REL=$rel python3 -I $T/bench.py $A/runs/$b X0 $ARMS; print; print '#### against A0 (the step), for reference'; REL=$rel python3 -I $T/bench.py $A/runs/$b A0 X0 $ARMS; } > $O/bench-$b.out 2>&1
    { for a in $ARMS; do print "### $a vs X0"; python3 -I $T/lost.py $A/runs/$b X0 $a; done; print "### X0 vs A0"; python3 -I $T/lost.py $A/runs/$b A0 X0; } > $O/lost-$b.out 2>&1
    { REL=$rel BAND=$BAND python3 -I $T/stance.py $A/runs/$b X0 $ARMS; print; REL=$rel BAND=$BAND python3 -I $T/stance.py $A/runs/$b A0 X0; } > $O/stance-$b.out 2>&1
    { for a in $ARMS; do EASE=0.3 REL=$rel python3 -I $T/exit.py $A/runs/$b/X0 $A/runs/$b/$a $a; print; done; EASE=0.3 REL=$rel python3 -I $T/exit.py $A/runs/$b/A0 $A/runs/$b/X0 'X0 (eased) vs A0 (step)'; } > $O/exit-$b.out 2>&1 ;;
  m8)
    zsh $T/label.sh m8 > $O/label-m8.out 2>&1
    { python3 -I $T/hisway.py $A/runs/m8 X0 $ARMS; print; print '#### against A0 (the step), for reference'; python3 -I $T/hisway.py $A/runs/m8 A0 X0 $ARMS; } > $O/hisway-m8.out 2>&1
    { GROUP=med REL=2.0 python3 -I $T/bench.py $A/runs/m8 X0 $ARMS; } > $O/bench-m8.out 2>&1
    { GROUP=med BAND=$BAND python3 -I $T/stance.py $A/runs/m8 X0 $ARMS; print; GROUP=med BAND=$BAND python3 -I $T/stance.py $A/runs/m8 A0 X0; } > $O/stance-m8.out 2>&1
    { for a in $ARMS; do EASE=0.3 GROUP=med REL=2.0 python3 -I $T/exit.py $A/runs/m8/X0 $A/runs/m8/$a $a; print; done; } > $O/exit-m8.out 2>&1 ;;
  s1)
    zsh $T/label.sh s1 > $O/label-s1.out 2>&1
    { python3 -I $T/bench.py $A/runs/s1 A0 $ARMS R3 R1; } > $O/bench-s1.out 2>&1 ;;
  h)
    for b in b1 b2; do
      rel=2.0; [ $b = b2 ] && rel=3.0
      for d in $A/runs/h/$b/*(/); do [ -f $d/rides.jsonl ] || python3 -I $T/label_py.py $d 4,5 > /dev/null; done
      arms=(${(f)"$(cd $A/runs/h/$b && ls -d *(/) | grep -v -e '^X0')"})
      { for a in $arms; do x0=X0; [ $a = X2 ] && [ -d $A/runs/h/$b/X0b ] && x0=X0b; print "### $a against $x0"; SEEDS=4,5 REL=$rel python3 -I $T/bench.py $A/runs/h/$b $x0 $a; print; SEEDS=4,5 python3 -I $T/lost.py $A/runs/h/$b $x0 $a; done; } > $O/held-$b.out 2>&1
    done ;;
  quick)
    python3 -I $T/quickcmp.py $A/rep/quick-off ${0:A:h:h:h}/baseline-quick.json > $O/quick-cmp.out 2>&1 ;;
  byte)
    tail -3 $A/byte/run.out > $O/byte-check.out ;;
  esac
done
