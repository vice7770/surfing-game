#!/bin/zsh
# W5 phase B: the stream-function table. Usage: run-table.sh <N> <outdir> [steps]  (cells: H/d 0.45-0.75 by 0.05,
# d 2-4.5 m by 0.5, T 10-16 s by 2; three at a time at nice 15). One file per cell; gather.py builds the table.
N=${1:-96}; OUT=${2:-out/n96}; STEPS=${3:-24}
mkdir -p "$OUT"
for hd in 0.45 0.50 0.55 0.60 0.65 0.70 0.75; do for d in 2 2.5 3 3.5 4 4.5; do for T in 10 12 14 16; do
  H=$(python3 -c "print(round($hd*$d, 4))"); f="$OUT/d${d}_hd${hd}_T${T}.txt"
  [[ -s "$f" ]] || echo "$d $H $T $f"
done; done; done | xargs -P 3 -n 4 zsh -c 'nice -n 15 node streamfn.mjs $0 $1 $2 '"$N $STEPS"' > $3 2>&1'
