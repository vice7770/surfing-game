#!/bin/zsh
# 3.8p: every reader output of the round, from the raw rows, into <scratch>/38p/out/ (README §14).
# usage: zsh read_all.sh [main|dry|std|all]
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
T=${0:a:h}
O=$A/38p/out
mkdir -p $O
what=${1:-all}
if [[ $what == main || $what == all ]]; then
  for b in b1 b2; do
    tf=1; [[ $b == b2 ]] && tf=2
    for arm in hips feet pace; do
      python3 -I $T/design.py $A/38o/runs/$b/braced $A/38p/runs/$b/$arm $tf > $O/design-$b-$arm.out 2>&1
      SECTION=ledger python3 -I $T/reverse.py $A/38p/runs/$b/$arm > $O/ledger-$b-$arm.out 2>&1
    done
  done
fi
if [[ $what == dry || $what == all ]]; then
  for b in b1 b2; do
    tf=1; [[ $b == b2 ]] && tf=2
    for arm in hips feet pace; do
      python3 -I $T/design.py $A/38o/runs/$b/dry $A/38p/runs/$b/dry-$arm $tf > $O/design-$b-dry-$arm.out 2>&1
    done
  done
fi
if [[ $what == std || $what == all ]]; then
  {
    for b in b1 b2; do
      echo "== $b: boardFirst=pace against 3.8l braced, every f o w b row, every script"
      python3 -I $T/same.py $A/38p/runs/std/$b/pace $A/38l/runs/$b/braced
    done
    echo "== m8: boardFirst=pace against 3.8l braced"
    GROUP=med python3 -I $T/same.py $A/38p/runs/std/m8/pace $A/38l/runs/m8/braced
  } > $O/std-identity.out 2>&1
fi
