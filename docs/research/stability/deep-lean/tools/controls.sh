#!/bin/zsh
# 3.8c controls: the switch-off full report (and so the quick report's 26 test-wave rides), then the byte check.
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/38c
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/deep-lean
stamp() { date -u +%H:%M:%S; }
cd $W
echo "$(stamp) controls start (bundles in $A/rep from 774891b9)"
mkdir -p $A/full-off
node $A/rep/stability-report.mjs --mode full --jobs 3 --out $A/full-off --baseline $W/docs/research/stability/baseline-full.json > $A/full-off.out 2>&1
echo "$(stamp) full off exit $?"; touch $A/full-off.ended
echo "$(stamp) byte start"
./node_modules/.bin/rolldown scripts/m1-cpu-bench.ts -o $A/raw-bench.mjs --format esm --platform node >/dev/null 2>&1
{ echo "globalThis.location = { search: '?canyonWaves=true' };"; cat $A/raw-bench.mjs; } > $A/bench.mjs
rm -f $A/state-byte.bin
node --max-old-space-size=3200 $A/bench.mjs --spot canyon --steps 3600 --state $A/state-byte.bin > $A/byte.txt 2>&1
echo "$(stamp) byte exit $?"
touch $A/controls.ended
