#!/bin/zsh
# 3.8c: the fix's full report, ?legTwist=braced&ankleLever=on.
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/38c
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/deep-lean
stamp() { date -u +%H:%M:%S; }
cd $W
echo "$(stamp) full on start"
mkdir -p $A/full-on
node $A/rep/stability-report.mjs --mode full --jobs 3 --extra "&cueLater=on&plantFloor=6&legTwist=braced&ankleLever=on" --out $A/full-on --baseline $W/docs/research/stability/baseline-full.json > $A/full-on.out 2>&1
echo "$(stamp) full on exit $?"; touch $A/full-on.ended
