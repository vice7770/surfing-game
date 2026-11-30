#!/bin/zsh
# 3.8a controls: the full stability report with the switch off and on (3 jobs each, 6 game processes), then the byte check.
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/38a
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/lower-stance
SW=${1:-chain}
stamp() { date -u +%H:%M:%S; }
cd $W
echo "$(stamp) full off + full on ($SW) start"
mkdir -p $A/full-off $A/full-on
node $A/rep/stability-report.mjs --mode full --jobs 3 --out $A/full-off --baseline $W/docs/research/stability/baseline-full.json > $A/full-off.out 2>&1 &
P1=$!
node $A/rep/stability-report.mjs --mode full --jobs 3 --extra "&cueLater=on&plantFloor=6&legTwist=$SW" --out $A/full-on --baseline $W/docs/research/stability/baseline-full.json > $A/full-on.out 2>&1 &
P2=$!
wait $P1; echo "$(stamp) full off exit $?"
wait $P2; echo "$(stamp) full on exit $?"
echo "$(stamp) byte start"
./node_modules/.bin/rolldown scripts/m1-cpu-bench.ts -o $A/raw-bench.mjs --format esm --platform node >/dev/null 2>&1
{ echo "globalThis.location = { search: '?canyonWaves=true' };"; cat $A/raw-bench.mjs; } > $A/bench.mjs
rm -f $A/state-byte.bin
node --max-old-space-size=3200 $A/bench.mjs --spot canyon --steps 3600 --state $A/state-byte.bin > $A/byte.txt 2>&1; echo "$(stamp) byte exit $?"
grep -i "hash\|spun\|grid" $A/byte.txt | head
echo "$(stamp) all done"
touch $A/controls.ended
