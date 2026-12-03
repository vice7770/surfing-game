#!/bin/zsh
# 3.8s: every reader output of the round, from the raw rows, into <scratch>/38s/out/ (README). usage: zsh read_all.sh [held|together|single|hisway|controls|quick ...]
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38s/runs
T=${0:A:h}
O=$S/38s/out
mkdir -p $O
parts=(${@:-held together single hisway controls quick})
for part in $parts; do
  case $part in
  held)  # 1. Held-out, Big seeds 4-5: V2 - A0, V2d - A0d, A0d - A0 (scale).
    for b tf in b1 1 b2 2; do
      SEEDS=4,5 python3 -I $T/design.py $A/h/$b/A0 $A/h/$b/V2 $tf > $O/held-$b-V2.out 2>&1
      SEEDS=4,5 python3 -I $T/design.py $A/h/$b/A0d $A/h/$b/V2d $tf > $O/held-$b-V2d.out 2>&1
      SEEDS=4,5 python3 -I $T/design.py $A/h/$b/A0 $A/h/$b/A0d $tf > $O/held-$b-A0d.out 2>&1
      for st in none compress crouch; do
        print "== $b $st: V2 against A0"; SEEDS=4,5 python3 -I $T/lost.py $A/h/$b/A0 $A/h/$b/V2 $tf $st
        print "== $b $st: V2d against A0d"; SEEDS=4,5 python3 -I $T/lost.py $A/h/$b/A0d $A/h/$b/V2d $tf $st
      done > $O/held-$b-lost.out 2>&1
    done ;;
  together)  # 2. V2d+D1 on the reversal bench, seeds 1-3, against V2d (3.8r's dry-sink-pace) and A0d (3.8o's dry).
    for b tf in b1 1 b2 2; do
      python3 -I $T/design.py $S/38r/runs/$b/dry-sink-pace $A/t/$b/V2dD1 $tf > $O/together-$b-vs-V2d.out 2>&1
      python3 -I $T/design.py $S/38o/runs/$b/dry $A/t/$b/V2dD1 $tf > $O/together-$b-vs-A0d.out 2>&1
      for st in none compress crouch; do
        print "== $b $st: V2d+D1 against V2d"; python3 -I $T/lost.py $S/38r/runs/$b/dry-sink-pace $A/t/$b/V2dD1 $tf $st
        print "== $b $st: V2d+D1 against A0d"; python3 -I $T/lost.py $S/38o/runs/$b/dry $A/t/$b/V2dD1 $tf $st
      done > $O/together-$b-lost.out 2>&1
    done
    python3 -I $T/d1fires.py $A/t/b1/V2dD1 1 $A/t/b2/V2dD1 2 > $O/together-d1fires.out 2>&1 ;;
  single)  # 3. 3.8q's b1 single turns: V2d+D1 and D1d against A0d; V2d+D1 against D1d row for row.
    python3 -I $T/single.py $A/s/b1/A0d $A/s/b1/V2dD1 > $O/single-V2dD1.out 2>&1
    python3 -I $T/single.py $A/s/b1/A0d $A/s/b1/D1d > $O/single-D1d.out 2>&1
    python3 -I $T/same.py $A/s/b1/V2dD1 $A/s/b1/D1d > $O/single-V2dD1-eq-D1d.out 2>&1 ;;
  hisway)  # 4. His way reversed, V2d - A0d, Medium and Big, the 1 s and 2 s sticks.
    for g in med big; do
      for hw tf in hw1 1 hw2 2; do
        python3 -I $T/hisway.py $A/w/$hw/A0d $A/w/$hw/V2d $tf $g > $O/hisway-$hw-$g.out 2>&1
      done
    done ;;
  controls)
    {
      print "== C3: V2 b1 seed 1 = 3.8r's"; SEEDS=1 python3 -I $T/same.py $A/t/b1/V2-ctl $S/38r/runs/b1/sink-pace
      print "== C3: V2d b1 seed 1 = 3.8r's"; SEEDS=1 python3 -I $T/same.py $A/t/b1/V2d-ctl $S/38r/runs/b1/dry-sink-pace
      print "== C3: V2d b2 seed 1 = 3.8r's"; SEEDS=1 python3 -I $T/same.py $A/t/b2/V2d-ctl $S/38r/runs/b2/dry-sink-pace
      print "== C2: D1 braced b1 seed 1 = 3.8q's D1-ctl"; SEEDS=1 python3 -I $T/same.py $A/s/b1/D1-ctl $S/38q/runs/b1/D1-ctl
      print "== C2: D1 braced b1 seed 1 = 3.8n's D1"; SEEDS=1 python3 -I $T/same.py $A/s/b1/D1-ctl $S/38q/runs/b1/D1
      for b in b1 b2; do
        for arm base in V2 A0 A0d A0 V2d A0d; do
          print "== prefix $b $arm = $base to t_rev, seeds 4-5"; SEEDS=4,5 python3 -I $T/same.py $A/h/$b/$arm $A/h/$b/$base --prefix
          print "== compress:left $b $arm = $base, seeds 4-5"; SEEDS=4,5 python3 -I $T/same.py $A/h/$b/$arm $A/h/$b/$base --scripts compress:left
        done
        print "== prefix $b V2d+D1 = V2d to t_rev (where D1 has not fired, it differs from the onset)"; python3 -I $T/same.py $A/t/$b/V2dD1 $S/38r/runs/$b/dry-sink-pace --prefix
      done
      for g in med big; do
        for hw in hw1 hw2; do
          print "== prefix $hw $g V2d = A0d to t_rev"; GROUP=$g SEEDS=1,2,3 python3 -I $T/same.py $A/w/$hw/V2d $A/w/$hw/A0d --prefix
        done
      done
    } > $O/controls.out 2>&1 ;;
  quick)
    python3 -I $T/quickcmp.py $S/38s/rep/quick-off docs/research/stability/baseline-quick.json > $O/quick-cmp.out 2>&1 ;;
  esac
done
