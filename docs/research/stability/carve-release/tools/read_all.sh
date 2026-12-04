#!/bin/zsh
# 3.9d: 3.9b's copy. 3.9b (3.8z's, the round's arms and readers): every reader of the round, from the raw rows, into <scratch>/39d/out/ (README).
# usage: zsh read_all.sh [part ...]   parts: ctl-b1 b1 ctl-b2 b2 ctl-m8 m8 r h quick byte
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/39d
T=${0:A:h}
O=$A/out
BAND=$S/38y/lab/band-off.json
ARMS=(F5 F10 F15 F10d)
mkdir -p $O
for part in "$@"; do
  case $part in
  ctl-b1|ctl-b2|ctl-m8)
    b=${part#ctl-}; g=big; [ $b = m8 ] && g=med
    {
      for a in F5 F10 F15 F10d; do print "== C2: $a against A0, where it first differs"; GROUP=$g python3 -I $T/firstdiff.py $A/runs/$b/$a $A/runs/$b/A0; done
      print "== C2: F10d against Ad"; GROUP=$g python3 -I $T/firstdiff.py $A/runs/$b/F10d $A/runs/$b/Ad
      print "== C2: Ad against A0"; GROUP=$g python3 -I $T/firstdiff.py $A/runs/$b/Ad $A/runs/$b/A0
      sc=compress:left,compress:right,twin; k=f,o,w,b,r,p
      [ $b = m8 ] && sc=hisway:left,hisway:right,twin
      [ $b = b2 ] && k=f,o,w,b,r
      print "== C3: A0 $b = 3.8z's A0 ($sc; $k)"; GROUP=$g python3 -I $T/same.py $A/runs/$b/A0 $S/38z/runs/$b/A0 --scripts $sc --kinds $k
      print "== C3: Ad $b = 3.8z's Ad ($sc; $k)"; GROUP=$g python3 -I $T/same.py $A/runs/$b/Ad $S/38z/runs/$b/Ad --scripts $sc --kinds $k
    } > $O/controls-$b.out 2>&1 ;;
  b1|b2)
    b=$part; rel=2.0; [ $b = b2 ] && rel=3.0
    zsh $T/label.sh $b > $O/label-$b.out 2>&1
    { REL=$rel python3 -I $T/bench.py $A/runs/$b A0 $ARMS; print; print '#### F10d against Ad'; REL=$rel python3 -I $T/bench.py $A/runs/$b Ad F10d; } > $O/bench-$b.out 2>&1
    { for a in $ARMS; do print "### $a"; python3 -I $T/lost.py $A/runs/$b A0 $a; done; print "### F10d vs Ad"; python3 -I $T/lost.py $A/runs/$b Ad F10d; } > $O/lost-$b.out 2>&1
    { REL=$rel BAND=$BAND python3 -I $T/stance.py $A/runs/$b A0 $ARMS Ad; print; print '#### F10d against Ad'; REL=$rel BAND=$BAND python3 -I $T/stance.py $A/runs/$b Ad F10d; } > $O/stance-$b.out 2>&1 ;;
  m8)
    zsh $T/label.sh m8 > $O/label-m8.out 2>&1
    { python3 -I $T/hisway.py $A/runs/m8 A0 $ARMS; print; print '#### F10d against Ad'; python3 -I $T/hisway.py $A/runs/m8 Ad F10d; } > $O/hisway-m8.out 2>&1
    { GROUP=med REL=2.0 python3 -I $T/bench.py $A/runs/m8 A0 $ARMS; } > $O/bench-m8.out 2>&1
    { GROUP=med BAND=$BAND python3 -I $T/stance.py $A/runs/m8 A0 $ARMS Ad; print; print '#### F10d against Ad'; GROUP=med BAND=$BAND python3 -I $T/stance.py $A/runs/m8 Ad F10d; } > $O/stance-m8.out 2>&1 ;;
  r)
    for b in b1 b2; do
      tf=1; [ $b = b2 ] && tf=2
      {
        for a in F5 F10 F15 F10dr; do base=A0; [ $a = F10dr ] && base=Adr; print "### $a against $base"; python3 -I $T/rdesign.py $A/runs/r/$b/$base $A/runs/r/$b/$a $tf; print "#### rides changed"; python3 -I $T/rlost.py $A/runs/r/$b/$base $A/runs/r/$b/$a $tf compress; done
        print "### Adr against A0 (the dry legs and the reverse dip, for scale)"; python3 -I $T/rdesign.py $A/runs/r/$b/A0 $A/runs/r/$b/Adr $tf
        for a in F5 F10 F15 F10dr; do base=A0; [ $a = F10dr ] && base=Adr; print "== C2: $a against $base"; python3 -I $T/firstdiff.py $A/runs/r/$b/$a $A/runs/r/$b/$base; done
        print "== C3: A0 = 3.8z's reversal A0"; python3 -I $T/same.py $A/runs/r/$b/A0 $S/38z/runs/r/$b/A0 --kinds f,o,w,b,r
        print "== C3: Adr = 3.8t's Cd"; python3 -I $T/same.py $A/runs/r/$b/Adr $S/38t/runs/r/$b/Cd --scripts compress:rev,compress:revR --kinds f,o,w,b,r
      } > $O/rev-$b.out 2>&1
    done ;;
  h)
    for b in b1 b2; do
      rel=2.0; [ $b = b2 ] && rel=3.0
      for d in $A/runs/h/$b/*(/); do [ -f $d/rides.jsonl ] || python3 -I $T/label_py.py $d 4,5 > /dev/null; done
      arms=(${(f)"$(cd $A/runs/h/$b && ls -d *(/) | grep -v -e '^A0$' -e '^Ad$')"})
      { for a in $arms; do base=A0; print "### $a against $base"; SEEDS=4,5 REL=$rel python3 -I $T/bench.py $A/runs/h/$b $base $a; print; SEEDS=4,5 python3 -I $T/lost.py $A/runs/h/$b $base $a; done; } > $O/held-$b.out 2>&1
    done ;;
  quick)
    python3 -I $T/quickcmp.py $A/rep/quick-off ${0:A:h:h:h}/baseline-quick.json > $O/quick-cmp.out 2>&1 ;;
  byte)
    tail -3 $A/byte/run.out > $O/byte-check.out ;;
  esac
done
