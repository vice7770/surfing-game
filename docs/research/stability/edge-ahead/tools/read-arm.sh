#!/bin/zsh
# 3.8g (3.8e's): every reader of one arm's bench run, outputs to 38g/out/<arm>-*.out.
# usage: read-arm.sh <arm> <address after the base>   e.g. read-arm.sh E-M '&leanMetres=moment&rollEdge=on'
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38g
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/edge-ahead/docs/research/stability
T=$W/edge-ahead/tools; R=$W/lean-metres/review
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
cd $A
EXTRA="$B$2" python3 -I $T/arms.py runs/$1 > out/$1-arms.out 2>&1
EXTRA="$B$2" REF=$A/runs/M38d REF_EXTRA="$B&leanMetres=moment" python3 -I $T/arms.py runs/$1 > out/$1-arms-vsM.out 2>&1
python3 -I $T/edge.py runs/$1 > out/$1-edge.out 2>&1
python3 -I $R/p15d.py runs/braced38a runs/M38d runs/$1 > out/$1-p15d.out 2>&1
python3 -I $R/p18d.py runs/braced38a runs/M38d runs/$1 > out/$1-p18d.out 2>&1
python3 -I $R/p16d.py runs/$1 runs/braced38a > out/$1-p16d.out 2>&1
python3 -I $R/p16d.py runs/$1 runs/M38d > out/$1-p16d-vsM.out 2>&1
WINS=1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0 python3 -I $T/mech.py runs/$1 runs/braced38a > out/$1-mech.out 2>&1
WINS=1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0 python3 -I $T/mech.py runs/$1 runs/M38d > out/$1-mech-vsM.out 2>&1
echo "read $1 done $(date -u +%H:%M:%S)"
