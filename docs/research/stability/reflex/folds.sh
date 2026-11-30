#!/bin/bash
# 3.7b's fold processes (README §0.4), one per seed and set of waves, through run.sh (the slot rule).
# usage: folds.sh A      fold A's six processes (the pilot: PILOT=4, then they wait for <scratch>/37b/fA/settings.json)
#        folds.sh BC     folds B and C together (GENS from <scratch>/37b/fA/settings.json)
H=$(cd "$(dirname "$0")" && pwd)
U=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/37b
CASES=$H/results/coordinator-cases.json
if [ "$1" = A ]; then
  D=fA; mkdir -p $U/$D/shared
  G='A=s1a+s1b+s1c+s2a+s2b+s2c'
  set -- "s1a 1 6,8 A" "s1b 1 5,13 A" "s1c 1 9,11 A" "s2a 2 5,15 A" "s2b 2 10,16 A" "s2c 2 6,12 A"
  EXTRA_ENV="PILOT=4 SETTINGS=$U/fA/settings.json LAMBDA=16 SIGMA=0.3"
else
  D=fBC; mkdir -p $U/$D/shared
  G='B=s1a+s1b+s3a+s3b;C=s2a+s2b+s3a+s3b'
  set -- "s1a 1 6,8,9 B" "s1b 1 5,11,13 B" "s2a 2 5,10,15 C" "s2b 2 6,12,16 C" "s3a 3 3,9,10 B,C" "s3b 3 6,7,13 B,C"
  S=$(python3 -c "import json;s=json.load(open('$U/fA/settings.json'));print(s['lambda'],s['sigma'],s['gens'])")
  read L SG GN <<< "$S"
  EXTRA_ENV="LAMBDA=$L SIGMA=$SG GENS=$GN"
fi
for spec in "$@"; do
  read me seed waves groups <<< "$spec"
  nohup bash $H/run.sh $D/$me MODE=fold SEED=$seed WAVES=$waves GROUPS=$groups CASES=$CASES SHARED_DIR=$U/$D/shared SHARED_GROUPS="$G" SHARED_ME=$me $EXTRA_ENV > /dev/null 2>&1 &
  sleep 9
done
