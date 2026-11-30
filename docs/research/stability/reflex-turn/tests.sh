#!/bin/bash
# 3.7b's fresh rides (README §0.5, §0.7 control 4), through run.sh (the slot rule).
# usage: tests.sh <fold> test      the fold's reflex on its test seed's 6 waves (Compress left, right and straight with it)
#        tests.sh <fold> replay    control 4: the fold's reflex fresh on one training wave (A: s2 w5, B: s3 w3, C: s2 w5)
# The reflex is <scratch>/37c/f<A|BC>/best-<fold>.json (rx.py train).
H=$(cd "$(dirname "$0")" && pwd)
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/37c
F=$1; WHAT=$2
case $F in A) D=fA;; *) D=fBC;; esac
BEST=$U/$D/best-$F.json
mkdir -p $U/test$F
if [ "$WHAT" = test ]; then
  case $F in A) SEED=3; WS="3 6 7 9 10 13";; B) SEED=2; WS="5 6 10 12 15 16";; C) SEED=1; WS="5 6 8 9 11 13";; esac
  SCRIPTS='["compress:left","compress:right","compress:straight"]'; NAME=s
else
  case $F in A) SEED=2; WS=5;; B) SEED=3; WS=3;; C) SEED=2; WS=5;; esac
  SCRIPTS='["compress:left","compress:right"]'; NAME=replay-s
fi
python3 -c "import json;b=json.load(open('$BEST'));json.dump([{'tag':'$F','x':b['x'],'scales':b['scales'],'scripts':$SCRIPTS}],open('$U/test$F/reflexes-$WHAT.json','w'))"
for w in $WS; do
  nohup bash $H/run.sh test$F/$NAME${SEED}w$w MODE=fold FRESH=on SEED=$SEED WAVES=$w REFLEXES=$U/test$F/reflexes-$WHAT.json CASES=$H/results/coordinator-cases.json > /dev/null 2>&1 &
  sleep 9
done
