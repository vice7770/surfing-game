#!/bin/zsh
# 3.8q (3.8n's): the controls and full reports, one after another, each once there is room: my game processes (/38q/) plus its
# jobs at most 4 and the machine's (node with --max-old-space-size) plus its jobs at most 7 (none started at 8 or more): the
# coordinator's caps from about 03:45 UTC (the wave track idle; the surfer track may use all 8). The queue started before that
# keeps its own caps (3 of mine, the track's 6). From the worktree, so the baselines the report reads are the branch's.
# usage: [JOBS=n] zsh controls.sh <step> ...   steps: byte quick-off full-E1 full-E2 full-E3
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38q
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/dip-order
B='&cueLater=on&plantFloor=6&legTwist=braced'
all() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | wc -l | tr -d ' ' }
mine() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | grep -c '/38q/' | tr -d ' ' }
surfer() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | grep -cE '/scratchpad/38[pq]/' | tr -d ' ' }
room() { until [ $(( $(mine) + $1 )) -le 4 ] && [ $(( $(all) + $1 )) -le 7 ]; do sleep 20; done }
JOBS=${JOBS:-1}
for step in "$@"; do
  case $step in
    byte)
      room 1; echo "byte start $(date -u +%H:%M:%S) machine-wide $(all), mine $(mine), surfer $(surfer)"
      rm -rf $A/byte/state && node --max-old-space-size=3200 $A/byte/bench.mjs --spot canyon --steps 3600 --state $A/byte/state > $A/byte/run.out 2>&1
      echo "byte exit $? $(date -u +%H:%M:%S)"; grep -E "spun up|hashes" $A/byte/run.out;;
    quick-off|full-off|full-E1|full-E2|full-E3)
      mode=${step%%-*}; arm=${step#*-}
      extra=$B; case $arm in E1) extra="$B&turnDip=sink-rail";; E2) extra="$B&turnDip=sink-half";; E3) extra="$B&turnDip=on-fast";; esac
      room $JOBS; echo "$step start $(date -u +%H:%M:%S) machine-wide $(all), mine $(mine), surfer $(surfer): --mode $mode --jobs $JOBS --extra '$extra'"
      cd $W && node $A/rep/stability-report.mjs --mode $mode --jobs $JOBS --extra "$extra" --out $A/$step > $A/$step.out 2>&1
      echo "$step exit $? $(date -u +%H:%M:%S)"; tail -3 $A/$step.out;;
  esac
done
