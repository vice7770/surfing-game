#!/bin/zsh
# 3.8r: every reader output of the round, from the raw rows, into <scratch>/38r/out/ (README).
# usage: zsh read_all.sh [main|dry|std|controls|all]
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
T=${0:a:h}
O=$A/38r/out
mkdir -p $O
what=${1:-all}
ARMS=(sink sink-pace up-pace)
if [[ $what == main || $what == all ]]; then
  for b in b1 b2; do
    tf=1; [[ $b == b2 ]] && tf=2
    for arm in $ARMS; do
      python3 -I $T/design.py $A/38o/runs/$b/braced $A/38r/runs/$b/$arm $tf > $O/design-$b-$arm.out 2>&1
      SECTION=ledger python3 -I $T/reverse.py $A/38r/runs/$b/$arm > $O/ledger-$b-$arm.out 2>&1
    done
  done
  for b in b1 b2; do
    tf=1; [[ $b == b2 ]] && tf=2
    python3 -I $T/falltimes.py $tf $A/38o/runs/$b/braced $A/38r/runs/$b/sink $A/38r/runs/$b/sink-pace $A/38r/runs/$b/up-pace
  done > $O/falltimes.out 2>&1
fi
if [[ $what == dry || $what == all ]]; then
  for b in b1 b2; do
    tf=1; [[ $b == b2 ]] && tf=2
    for arm in $ARMS; do
      python3 -I $T/design.py $A/38o/runs/$b/dry $A/38r/runs/$b/dry-$arm $tf > $O/design-$b-dry-$arm.out 2>&1
    done
  done
fi
if [[ $what == controls || $what == all ]]; then
  {
    for b in b1 b2; do
      echo "== C1 $b: the switch off (seed 1) against 3.8o braced, every f o w b r row, every script"
      SEEDS=1 python3 -I $T/same.py $A/38r/runs/$b/braced $A/38o/runs/$b/braced
    done
  } > $O/controls-c1.out 2>&1
  {
    for b in b1 b2; do
      for arm in $ARMS; do
        echo "== C2 $b $arm: reversal rides to t_rev against 3.8o braced"
        python3 -I $T/same.py $A/38r/runs/$b/$arm $A/38o/runs/$b/braced --prefix
        echo "== C2 $b $arm: compress:left whole against 3.8o braced"
        python3 -I $T/same.py $A/38r/runs/$b/$arm $A/38o/runs/$b/braced --scripts compress:left
        if [[ -d $A/38r/runs/$b/dry-$arm ]]; then
          echo "== C2 $b dry-$arm: reversal rides to t_rev against 3.8o dry"
          python3 -I $T/same.py $A/38r/runs/$b/dry-$arm $A/38o/runs/$b/dry --prefix
          echo "== C2 $b dry-$arm: compress:left whole against 3.8o dry"
          python3 -I $T/same.py $A/38r/runs/$b/dry-$arm $A/38o/runs/$b/dry --scripts compress:left
        fi
      done
    done
  } > $O/controls-c2.out 2>&1
fi
if [[ $what == std || $what == all ]]; then
  {
    for arm in sink-pace up-pace; do
      for b in b1 b2; do
        echo "== $b: $arm against 3.8l braced, every f o w b row, every script"
        python3 -I $T/same.py $A/38r/runs/std/$b/$arm $A/38l/runs/$b/braced
        echo "== $b: 3.8l braced against $arm (the other way: every reference row has its twin)"
        python3 -I $T/same.py $A/38l/runs/$b/braced $A/38r/runs/std/$b/$arm --scripts none:left,none:right,compress:left,compress:right,crouch:left,crouch:right,none:straight,compress:straight,crouch:straight
      done
      echo "== m8: $arm against 3.8l braced"
      GROUP=med python3 -I $T/same.py $A/38r/runs/std/m8/$arm $A/38l/runs/m8/braced
      echo "== m8: 3.8l braced against $arm (the other way)"
      GROUP=med python3 -I $T/same.py $A/38l/runs/m8/braced $A/38r/runs/std/m8/$arm --scripts hisway
    done
  } > $O/std-identity.out 2>&1
fi
