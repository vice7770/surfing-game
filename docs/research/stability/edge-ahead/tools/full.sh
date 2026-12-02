#!/bin/zsh
# 3.8g (3.8e's): a full stability report with the report's bundles built from this round's code (38g/rep).
# usage: full.sh <name> <jobs> [extra switches after the base address] [mode, default full]
#   full.sh off 3            the switch-off control (the base '&cueLater=on&plantFloor=6', as the baseline)
#   full.sh E-M 3 '&legTwist=braced&leanMetres=moment&rollEdge=on'
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38g
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/edge-ahead
MODE=${4:-full}
stamp() { date -u +%H:%M:%S; }
cd $W
mkdir -p $A/$MODE-$1
echo "$(stamp) $MODE $1 start (jobs $2, extra '&cueLater=on&plantFloor=6$3')" | tee -a $A/full.log
node $A/rep/stability-report.mjs --mode $MODE --jobs $2 --extra "&cueLater=on&plantFloor=6$3" --out $A/$MODE-$1 --baseline $W/docs/research/stability/baseline-$MODE.json > $A/$MODE-$1.out 2>&1
rc=$?
echo "$(stamp) $MODE $1 exit $rc" | tee -a $A/full.log; touch $A/$MODE-$1.ended
