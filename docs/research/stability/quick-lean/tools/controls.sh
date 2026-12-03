#!/bin/zsh
# 3.8v (3.8u's, paths moved to 38v; 3.8q's controls.sh): the full reports (jobs.txt's last line), one after another, each once there is room: my game processes
# (/38v/) plus its jobs at most 4 (the cap), and the machine's (node with --max-old-space-size) plus its jobs at most 7 (none
# started at 8 or more). From the worktree, so the baselines the report reads are the branch's.
# usage: [JOBS=2] zsh controls.sh <step> ...   steps: full-PRd full-Pd full-P
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad
A=$S/38v
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/quick-lean
B='&cueLater=on&plantFloor=6&legTwist=braced'
all() { ps ax -o command | grep -E "(^|/)node .*max-old-space-size" | grep -v grep | wc -l | tr -d ' ' }
mine() { ps ax -o command | grep -E "(^|/)node .*max-old-space-size" | grep -v grep | grep -c '/38v/' | tr -d ' ' }
cap() { [ -f $A/caps ] && cut -d' ' -f1 $A/caps || echo 4 }
room() { until [ $(( $(mine) + $1 )) -le $(cap) ] && [ $(( $(all) + $1 )) -le 7 ]; do sleep 20; done }
JOBS=${JOBS:-2}
for step in "$@"; do
  arm=${step#full-}
  case $arm in PRd) extra="$B&deckHollow=dry&entryPace=pace-compress&reverseDip=sink-pace-compress";; Pd) extra="$B&deckHollow=dry&entryPace=pace-compress";; P) extra="$B&entryPace=pace-compress";; *) echo "unknown $step"; continue;; esac
  [ -s $A/$step/rides.jsonl ] && { echo "$step exists"; continue; }
  room $JOBS; echo "$step start $(date -u +%H:%M:%S) machine-wide $(all), mine $(mine): --mode full --jobs $JOBS --extra '$extra'"
  cd $W && node $A/rep/stability-report.mjs --mode full --jobs $JOBS --extra "$extra" --out $A/$step > $A/$step.out 2>&1
  echo "$step exit $? $(date -u +%H:%M:%S)"; tail -3 $A/$step.out
done
