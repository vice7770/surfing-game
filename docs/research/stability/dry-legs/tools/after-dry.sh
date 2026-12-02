#!/bin/zsh
# 3.8j: after the dry full report ends (its slots free again): the Canyon byte check (one process, a fresh state, this
# branch's bundle), then the switch-off full report (the default build, braced) against the branch's baseline.
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38j
T=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/dry-legs/docs/research/stability/dry-legs/tools
count() { ps ax -o command | grep -E "node .*max-old-space-size" | grep -v grep | wc -l | tr -d ' ' }
until grep -q '^exit ' $A/full-dry.log 2>/dev/null; do sleep 15; done
until [ $(count) -le 7 ]; do sleep 15; done
echo "byte check start $(date -u +%H:%M:%S) machine-wide $(count)"
rm -rf $A/byte/state && node --max-old-space-size=3200 $A/byte/bench.mjs --spot canyon --steps 3600 --state $A/byte/state > $A/byte/run.out 2>&1
echo "byte check exit $? $(date -u +%H:%M:%S)"; grep -E "spun up|hashes" $A/byte/run.out
WAIT_STARTS=0 zsh $T/report-when-free.sh 2 full '&cueLater=on&plantFloor=6&legTwist=braced' $A/full-off
