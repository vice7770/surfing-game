#!/bin/zsh
# 3.8u (3.8q's controls.sh): the full reports of jobs-2.txt, one after another, each once there is room: my game processes
# (/38u/) plus its jobs at most 4 (the cap), and the machine's (node with --max-old-space-size) plus its jobs at most 7 (none
# started at 8 or more). From the worktree, so the baselines the report reads are the branch's.
# usage: [JOBS=2] zsh controls.sh <step> ...   steps: full-U2 full-U2d full-U1 full-U3
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38u
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/entry-pace
B='&cueLater=on&plantFloor=6&legTwist=braced'
all() { ps ax -o command | grep -E "(^|/)node .*max-old-space-size" | grep -v grep | wc -l | tr -d ' ' }
mine() { ps ax -o command | grep -E "(^|/)node .*max-old-space-size" | grep -v grep | grep -c '/38u/' | tr -d ' ' }
cap() { [ -f $A/caps ] && cut -d' ' -f1 $A/caps || echo 4 }
room() { until [ $(( $(mine) + $1 )) -le $(cap) ] && [ $(( $(all) + $1 )) -le 7 ]; do sleep 20; done }
JOBS=${JOBS:-2}
for step in "$@"; do
  arm=${step#full-}
  case $arm in U1) extra="$B&entryPace=sink-pace";; U2) extra="$B&entryPace=compress";; U3) extra="$B&entryPace=pace";; U2d) extra="$B&deckHollow=dry&entryPace=compress";; *) echo "unknown $step"; continue;; esac
  [ -s $A/$step/rides.jsonl ] && { echo "$step exists"; continue; }
  room $JOBS; echo "$step start $(date -u +%H:%M:%S) machine-wide $(all), mine $(mine): --mode full --jobs $JOBS --extra '$extra'"
  cd $W && node $A/rep/stability-report.mjs --mode full --jobs $JOBS --extra "$extra" --out $A/$step > $A/$step.out 2>&1
  echo "$step exit $? $(date -u +%H:%M:%S)"; tail -3 $A/$step.out
done
