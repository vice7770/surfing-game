#!/bin/zsh
# 3.8g (3.8e's, extended): every reader of one arm's bench run, outputs to 38g/out/<arm>-*.out.
# usage: read-arm.sh <arm> <address after the base> <same lean, no key: run> <its address> <the same lean with 3.8e's keep: run> <its address>
#   e.g. read-arm.sh A-H '&leanMetres=height&rollEdge=ahead' H38d '&leanMetres=height' E-H-keep '&leanMetres=height&rollEdge=keep'
A=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38g
W=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/edge-ahead/docs/research/stability
T=$W/edge-ahead/tools; R=$W/lean-metres/review
B='&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
cd $A
EXTRA="$B$2" python3 -I $T/arms.py runs/$1 > out/$1-arms.out 2>&1
EXTRA="$B$2" REF=$A/runs/$3 REF_EXTRA="$B$4" python3 -I $T/arms.py runs/$1 > out/$1-arms-vs$3.out 2>&1
EXTRA="$B$2" REF=$A/runs/$5 REF_EXTRA="$B$6" python3 -I $T/arms.py runs/$1 > out/$1-arms-vs$5.out 2>&1
python3 -I $T/edge.py runs/$1 > out/$1-edge.out 2>&1
python3 -I $R/p15d.py runs/braced38a runs/$3 runs/$5 runs/$1 > out/$1-p15d.out 2>&1
python3 -I $R/p18d.py runs/braced38a runs/$3 runs/$5 runs/$1 > out/$1-p18d.out 2>&1
python3 -I $R/p16d.py runs/$1 runs/braced38a > out/$1-p16d.out 2>&1
python3 -I $R/p16d.py runs/$1 runs/$5 > out/$1-p16d-vs$5.out 2>&1
T1=2.5 python3 -I $T/three.py runs/$1 runs/$5 runs/braced38a > out/$1-three-vs$5.out 2>&1
T1=2.5 python3 -I $T/three.py runs/$1 runs/$3 runs/braced38a > out/$1-three-vs$3.out 2>&1
python3 -I $T/chain.py runs/$1 runs/$5 > out/$1-chain-vs$5.out 2>&1
echo "read $1 done $(date -u +%H:%M:%S)"
