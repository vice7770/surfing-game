#!/bin/zsh
# 3.8n: the controls and full reports, one after another, each once there is room: my game processes (paths with /38n/) plus
# its jobs at most 4, and machine-wide (node processes with --max-old-space-size) plus its jobs at most 7. From the worktree,
# so the baselines the report reads are the branch's. usage: zsh controls.sh <step> ...   steps: byte quick-off full-off full-D2 full-D1 full-D3
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38n
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/turn-dip
B='&cueLater=on&plantFloor=6&legTwist=braced'
all() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | wc -l | tr -d ' ' }
mine() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | grep -c '/38n/' | tr -d ' ' }
surfer() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | grep -cE '/scratchpad/38[no]/' | tr -d ' ' }
# The coordinator's caps (2026-12-03, about 00:40 UTC): mine at most 4; the surfer track (38n and 38o) at most 6; machine-wide at most 7 (stricter than its 8).
room() { until [ $(( $(mine) + $1 )) -le 4 ] && [ $(( $(surfer) + $1 )) -le 6 ] && [ $(( $(all) + $1 )) -le 7 ]; do sleep 20; done }
JOBS=${JOBS:-2}
for step in "$@"; do
  case $step in
    byte)
      room 1; echo "byte start $(date -u +%H:%M:%S) machine-wide $(all), mine $(mine)"
      rm -rf $A/byte/state && node --max-old-space-size=3200 $A/byte/bench.mjs --spot canyon --steps 3600 --state $A/byte/state > $A/byte/run.out 2>&1
      echo "byte exit $? $(date -u +%H:%M:%S)"; grep -E "spun up|hashes" $A/byte/run.out;;
    quick-off|full-off|full-D1|full-D2|full-D3)
      mode=${step%%-*}; arm=${step#*-}
      extra=$B; case $arm in D1) extra="$B&turnDip=on";; D2) extra="$B&turnDip=sink";; D3) extra="$B&turnDip=sink-lean";; esac
      room $JOBS; echo "$step start $(date -u +%H:%M:%S) machine-wide $(all), mine $(mine): --mode $mode --jobs $JOBS --extra '$extra'"
      cd $W && node $A/rep/stability-report.mjs --mode $mode --jobs $JOBS --extra "$extra" --out $A/$step > $A/$step.out 2>&1
      echo "$step exit $? $(date -u +%H:%M:%S)"; tail -3 $A/$step.out;;
  esac
done
