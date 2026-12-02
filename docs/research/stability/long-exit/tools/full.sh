#!/bin/zsh
# 3.8i (3.8g's full.sh, paths moved to 38i): a full stability report with the report's bundles built from this round's src
# (38i/rep2: 9a35efe9, the final src; REP=rep for 38777cca's), or with RIDE=<bundle> (the exit probe, for an arm's knob or option) and the arm's env (KNOBS=..., EXIT_...).
# usage: [RIDE=<bundle>] [KNOBS=...] [EXIT_TRIM_FILE=...] full.sh <name> <jobs> [extra switches after '&cueLater=on&plantFloor=6'] [mode]
#   full.sh off 3                                      the switch-off control (the base, as the baseline)
#   RIDE=<38i>/bin/exit-probe-v2.mjs KNOBS=exitPace=4 PROBE=off full.sh pace4 3 '&legTwist=braced'
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38i
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/long-exit
MODE=${4:-full}
stamp() { date -u +%H:%M:%S; }
cd $W
mkdir -p $A/$MODE-$1
RB=()
[ -n "$RIDE" ] && RB=(--ride-bundle $RIDE)
echo "$(stamp) $MODE $1 start (jobs $2, extra '&cueLater=on&plantFloor=6$3', ride bundle ${RIDE:-the report's own}, KNOBS '${KNOBS:-}', EXIT_TRIM_FILE '${EXIT_TRIM_FILE:-}', PROBE '${PROBE:-}')" | tee -a $A/full.log
node $A/${REP:-rep2}/stability-report.mjs --mode $MODE --jobs $2 --extra "&cueLater=on&plantFloor=6$3" --out $A/$MODE-$1 --baseline $W/docs/research/stability/baseline-$MODE.json $RB > $A/$MODE-$1.out 2>&1
rc=$?
echo "$(stamp) $MODE $1 exit $rc" | tee -a $A/full.log; touch $A/$MODE-$1.ended
