#!/bin/zsh
# 3.8l: the Canyon byte check once fewer than 8 game processes run (one process, a fresh state, this branch's bundle).
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38l
count() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | wc -l | tr -d ' ' }
until [ $(count) -le 7 ]; do sleep 15; done
echo "byte check start $(date -u +%H:%M:%S) machine-wide $(count)"
rm -rf $A/byte/state && node --max-old-space-size=3200 $A/byte/bench.mjs --spot canyon --steps 3600 --state $A/byte/state > $A/byte/run.out 2>&1
echo "byte check exit $? $(date -u +%H:%M:%S)"; grep -E "spun up|hashes" $A/byte/run.out
