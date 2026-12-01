#!/bin/zsh
# 3.8d: a full stability report with the report's bundles from this round's registration commit (38d/rep).
# usage: full.sh <name> <jobs> [extra switches after the base address]
#   full.sh off 3            the switch-off control (the base '&cueLater=on&plantFloor=6', as the baseline)
#   full.sh M 3 '&legTwist=braced&leanMetres=moment'
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38d
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/lean-metres
stamp() { date -u +%H:%M:%S; }
cd $W
mkdir -p $A/full-$1
echo "$(stamp) full $1 start (jobs $2, extra '&cueLater=on&plantFloor=6$3')" | tee -a $A/full.log
node $A/rep/stability-report.mjs --mode full --jobs $2 --extra "&cueLater=on&plantFloor=6$3" --out $A/full-$1 --baseline $W/docs/research/stability/baseline-full.json > $A/full-$1.out 2>&1
rc=$?  # 3.8d: read before $(stamp) runs; the runs of this round logged stamp's 0, the report's own last line is the exit
echo "$(stamp) full $1 exit $rc" | tee -a $A/full.log; touch $A/full-$1.ended
