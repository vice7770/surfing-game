#!/bin/zsh
# run.sh <name> [VAR=value ...]: one screen, output out/<name>.jsonl and frames out/<name>.bin
n=$1; shift
env "$@" OUT=$OUTDIR/$n.jsonl FRAMES=$OUTDIR/$n.bin nice -n 10 node --max-old-space-size=2500 $OUTDIR/screen.mjs > $OUTDIR/$n.log 2>&1
