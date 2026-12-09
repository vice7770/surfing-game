#!/bin/zsh
# 3.9d (3.9b's, the round's arms and readers): every reader of the round, from the raw rows, into <scratch>/39d/out/ (README).
# 3.9b's F10 (and Ad) rows are read in place, linked as runs/<bench>/F10 (C3 proves A0's water the same).
# usage: zsh read_all.sh [part ...]   parts: ctl-b1 b1 ctl-b2 b2 ctl-m8 m8 dry r h quick byte
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/39d
T=${0:A:h}
O=$A/out
BAND=$S/38y/lab/band-off.json
ARMS=(R1 R2 R3)
mkdir -p $O
for b in b1 b2 m8; do [ -e $A/runs/$b/F10 ] || { mkdir -p $A/runs/$b; ln -s $S/39b/runs/$b/F10 $A/runs/$b/F10; }; done
for part in "$@"; do
  case $part in
  ctl-b1|ctl-b2|ctl-m8)
    b=${part#ctl-}; g=big; [ $b = m8 ] && g=med
    {
      for a in R2 R3; do print "== C2: $a against A0, where it first differs"; GROUP=$g python3 -I $T/firstdiff.py $A/runs/$b/$a $A/runs/$b/A0; done
      print "== C2: R1 against 3.9b's F10, where it first differs"; GROUP=$g python3 -I $T/firstdiff.py $A/runs/$b/R1 $A/runs/$b/F10
      sc=compress:left,compress:right,twin; k=f,o,w,b,r,p
      [ $b = m8 ] && sc=hisway:left,hisway:right,twin
      [ $b = b2 ] && k=f,o,w,b,r
      print "== C3: A0 $b = 3.9b's A0 (every script; f,o,w,b,r)"; GROUP=$g python3 -I $T/same.py $A/runs/$b/A0 $S/39b/runs/$b/A0 --kinds f,o,w,b,r
      print "== C3: A0 $b = 3.9b's A0 ($sc; $k)"; GROUP=$g python3 -I $T/same.py $A/runs/$b/A0 $S/39b/runs/$b/A0 --scripts $sc --kinds $k
    } > $O/controls-$b.out 2>&1 ;;
  b1|b2)
    b=$part; rel=2.0; [ $b = b2 ] && rel=3.0
    zsh $T/label.sh $b > $O/label-$b.out 2>&1
    { REL=$rel python3 -I $T/bench.py $A/runs/$b A0 $ARMS F10; print; print '#### R1 against 3.9b F10'; REL=$rel python3 -I $T/bench.py $A/runs/$b F10 R1; } > $O/bench-$b.out 2>&1
    { for a in $ARMS; do print "### $a"; python3 -I $T/lost.py $A/runs/$b A0 $a; done; print "### R1 vs F10"; python3 -I $T/lost.py $A/runs/$b F10 R1; } > $O/lost-$b.out 2>&1
    { REL=$rel BAND=$BAND python3 -I $T/stance.py $A/runs/$b A0 $ARMS F10; } > $O/stance-$b.out 2>&1
    { for a in $ARMS F10; do REL=$rel python3 -I $T/exit.py $A/runs/$b/A0 $A/runs/$b/$a $a; print; done; REL=$rel python3 -I $T/exit.py $A/runs/$b/F10 $A/runs/$b/R1 'R1 vs F10'; } > $O/exit-$b.out 2>&1 ;;
  m8)
    zsh $T/label.sh m8 > $O/label-m8.out 2>&1
    { python3 -I $T/hisway.py $A/runs/m8 A0 $ARMS F10; print; print '#### R1 against 3.9b F10'; python3 -I $T/hisway.py $A/runs/m8 F10 R1; } > $O/hisway-m8.out 2>&1
    { GROUP=med REL=2.0 python3 -I $T/bench.py $A/runs/m8 A0 $ARMS F10; } > $O/bench-m8.out 2>&1
    { GROUP=med BAND=$BAND python3 -I $T/stance.py $A/runs/m8 A0 $ARMS F10; } > $O/stance-m8.out 2>&1
    { for a in $ARMS F10; do GROUP=med REL=2.0 python3 -I $T/exit.py $A/runs/m8/A0 $A/runs/m8/$a $a; print; done; GROUP=med REL=2.0 python3 -I $T/exit.py $A/runs/m8/F10 $A/runs/m8/R1 'R1 vs F10'; } > $O/exit-m8.out 2>&1 ;;
  dry)
    zsh $T/label.sh b1d > $O/label-b1d.out 2>&1
    { python3 -I $T/bench.py $A/runs/b1d A0 Ad Bd; print; print '#### Bd against Ad'; python3 -I $T/bench.py $A/runs/b1d Ad Bd; } > $O/bench-b1d.out 2>&1
    { python3 -I $T/lost.py $A/runs/b1d A0 Bd; print '### Bd vs Ad'; python3 -I $T/lost.py $A/runs/b1d Ad Bd; } > $O/lost-b1d.out 2>&1
    { python3 -I $T/exit.py $A/runs/b1d/Ad $A/runs/b1d/Bd 'Bd vs Ad'; } > $O/exit-b1d.out 2>&1
    { print "== C3: Ad = 3.9b's Ad (f,o,w,b,r)"; python3 -I $T/same.py $A/runs/b1d/Ad $S/39b/runs/b1/Ad --kinds f,o,w,b,r; print "== C3: A0 = 3.9b's A0"; python3 -I $T/same.py $A/runs/b1d/A0 $S/39b/runs/b1/A0 --kinds f,o,w,b,r; print "== C2: Bd against Ad"; python3 -I $T/firstdiff.py $A/runs/b1d/Bd $A/runs/b1d/Ad; } > $O/controls-b1d.out 2>&1 ;;
  r)
    for b in b1 b2; do
      tf=1; [ $b = b2 ] && tf=2
      {
        for a in $ARMS; do print "### $a against A0"; python3 -I $T/rdesign.py $A/runs/r/$b/A0 $A/runs/r/$b/$a $tf; print "#### rides changed"; python3 -I $T/rlost.py $A/runs/r/$b/A0 $A/runs/r/$b/$a $tf compress; done
        if [ -d $A/runs/r/$b/Bdr ]; then
          print "### Bdr against Adr (3.8t's ride)"; python3 -I $T/rdesign.py $A/runs/r/$b/Adr $A/runs/r/$b/Bdr $tf; print "#### rides changed"; python3 -I $T/rlost.py $A/runs/r/$b/Adr $A/runs/r/$b/Bdr $tf compress
          print "== C3: Adr = 3.9b's Adr"; python3 -I $T/same.py $A/runs/r/$b/Adr $S/39b/runs/r/$b/Adr --kinds f,o,w,b,r
          print "== C2: Bdr against Adr"; python3 -I $T/firstdiff.py $A/runs/r/$b/Bdr $A/runs/r/$b/Adr
        fi
        for a in R2 R3; do print "== C2: $a against A0"; python3 -I $T/firstdiff.py $A/runs/r/$b/$a $A/runs/r/$b/A0; done
        print "== C2: R1 against 3.9b's F10"; python3 -I $T/firstdiff.py $A/runs/r/$b/R1 $S/39b/runs/r/$b/F10
        print "== C3: A0 = 3.9b's reversal A0"; python3 -I $T/same.py $A/runs/r/$b/A0 $S/39b/runs/r/$b/A0 --kinds f,o,w,b,r
        print "### R1 against 3.9b's F10"; python3 -I $T/rdesign.py $S/39b/runs/r/$b/F10 $A/runs/r/$b/R1 $tf
      } > $O/rev-$b.out 2>&1
    done ;;
  h)
    for b in b1 b2; do
      rel=2.0; [ $b = b2 ] && rel=3.0
      for d in $A/runs/h/$b/*(/); do [ -f $d/rides.jsonl ] || python3 -I $T/label_py.py $d 4,5 > /dev/null; done
      arms=(${(f)"$(cd $A/runs/h/$b && ls -d *(/) | grep -v -e '^A0$')"})
      { for a in $arms; do print "### $a against A0"; SEEDS=4,5 REL=$rel python3 -I $T/bench.py $A/runs/h/$b A0 $a; print; SEEDS=4,5 python3 -I $T/lost.py $A/runs/h/$b A0 $a; done; } > $O/held-$b.out 2>&1
    done ;;
  quick)
    python3 -I $T/quickcmp.py $A/rep/quick-off ${0:A:h:h:h}/baseline-quick.json > $O/quick-cmp.out 2>&1 ;;
  byte)
    tail -3 $A/byte/run.out > $O/byte-check.out ;;
  esac
done
