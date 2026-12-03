#!/bin/zsh
# 3.8z: every reader of the round, from the raw rows, into <scratch>/38z/out/ (README). usage: zsh read_all.sh [part ...]
# parts: ctl-b1 b1 ctl-b2 b2 ctl-m8 m8 r h quick byte
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38z
T=${0:A:h}
O=$A/out
BAND=$S/38y/lab/band-off.json
ARMS=(F10 F15 B FA)
mkdir -p $O
for part in "$@"; do
  case $part in
  ctl-b1|ctl-b2|ctl-m8)
    b=${part#ctl-}; g=big; [ $b = m8 ] && g=med
    {
      for a in $ARMS; do print "== C2/C3: $a = A0 up to its gate"; GROUP=$g python3 -I $T/gatesame.py $A/runs/$b/$a $A/runs/$b/A0; done
      print "== C2/C3: Bd = Ad up to its gate"; GROUP=$g python3 -I $T/gatesame.py $A/runs/$b/Bd $A/runs/$b/Ad
      for a in $ARMS Bd; do base=A0; [ $a = Bd ] && base=Ad; print "== C2: $a = $base before tS 1.0"; GROUP=$g python3 -I $T/same.py $A/runs/$b/$a $A/runs/$b/$base --before 1.0 --kinds f,o,w,b,r,p; done
      for a in F10 F15 B; do print "== C3: $a = A0 on the rides it does not act in"; GROUP=$g python3 -I $T/same.py $A/runs/$b/$a $A/runs/$b/A0 --scripts none:left,none:right,none:straight,crouch:left,crouch:right,crouch:straight,compress:straight,hisway,twin; done
      if [ $b = b1 ]; then print "== C4: A0 b1 = 3.8y's A0 (Compress turns and the twin, every seed)"; python3 -I $T/same.py $A/runs/b1/A0 $S/38y/runs/b1/A0 --scripts compress:left,compress:right,twin --kinds f,o,w,b,r,p; fi
      if [ $b = m8 ]; then print "== C4: A0 m8 = 3.8y's A0 (his way steered and the twin, every seed)"; GROUP=med python3 -I $T/same.py $A/runs/m8/A0 $S/38y/runs/m8/A0 --scripts hisway:left,hisway:right,twin --kinds f,o,w,b,r,p; fi
    } > $O/controls-$b.out 2>&1 ;;
  b1|b2)
    b=$part; rel=2.0; [ $b = b2 ] && rel=3.0
    zsh $T/label.sh $b > $O/label-$b.out 2>&1
    { REL=$rel python3 -I $T/bench.py $A/runs/$b A0 $ARMS; print; print '#### Bd against Ad'; REL=$rel python3 -I $T/bench.py $A/runs/$b Ad Bd; } > $O/bench-$b.out 2>&1
    { for a in $ARMS; do print "### $a"; python3 -I $T/lost.py $A/runs/$b A0 $a; done; print "### Bd vs Ad"; python3 -I $T/lost.py $A/runs/$b Ad Bd; } > $O/lost-$b.out 2>&1
    { REL=$rel BAND=$BAND python3 -I $T/carve.py $A/runs/$b A0 $ARMS; print; print '#### Bd against Ad'; REL=$rel BAND=$BAND python3 -I $T/carve.py $A/runs/$b Ad Bd; } > $O/carve-$b.out 2>&1 ;;
  m8)
    zsh $T/label.sh m8 > $O/label-m8.out 2>&1
    { python3 -I $T/hisway.py $A/runs/m8 A0 $ARMS; print; print '#### Bd against Ad'; python3 -I $T/hisway.py $A/runs/m8 Ad Bd; } > $O/hisway-m8.out 2>&1
    { GROUP=med BAND=$BAND python3 -I $T/carve.py $A/runs/m8 A0 $ARMS; print; print '#### Bd against Ad'; GROUP=med BAND=$BAND python3 -I $T/carve.py $A/runs/m8 Ad Bd; } > $O/carve-m8.out 2>&1 ;;
  r)
    for b in b1 b2; do
      tf=1; [ $b = b2 ] && tf=2
      {
        for a in $ARMS S15 Bd; do base=A0; [ $a = Bd ] && base=Ad; print "### $a against $base"; python3 -I $T/rdesign.py $A/runs/r/$b/$base $A/runs/r/$b/$a $tf; print "#### rides changed"; python3 -I $T/rlost.py $A/runs/r/$b/$base $A/runs/r/$b/$a $tf compress; done
        for a in $ARMS S15; do print "== C2: $a = A0 before tS 1.0"; python3 -I $T/same.py $A/runs/r/$b/$a $A/runs/r/$b/A0 --before 1.0; done
      } > $O/rev-$b.out 2>&1
    done ;;
  h)
    for b in b1 b2; do
      rel=2.0; [ $b = b2 ] && rel=3.0
      for d in $A/runs/h/$b/*(/); do [ -f $d/rides.jsonl ] || python3 -I $T/label_py.py $d 4,5 > /dev/null; done
      arms=(${(f)"$(cd $A/runs/h/$b && ls -d *(/) | grep -v -e '^A0$' -e '^Ad$')"})
      { for a in $arms; do base=A0; [ $a = Bd ] && base=Ad; print "### $a against $base"; SEEDS=4,5 REL=$rel python3 -I $T/bench.py $A/runs/h/$b $base $a; print; SEEDS=4,5 python3 -I $T/lost.py $A/runs/h/$b $base $a; done; } > $O/held-$b.out 2>&1
    done ;;
  quick)
    python3 -I $T/quickcmp.py $A/rep/quick-off ${0:A:h:h:h}/baseline-quick.json > $O/quick-cmp.out 2>&1 ;;
  byte)
    tail -3 $A/byte/run.out > $O/byte-check.out ;;
  esac
done
