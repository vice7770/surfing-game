#!/bin/zsh
# R0 (deep-turn): this round's control rows against 3.9z phase 2's, drive by drive, as text. The `lq` rows (LQTAP=on,
# read only) are new here and skipped; every other row must be equal.
# usage: R39V=<session scratch>/dt1 WT=<worktree> zsh r0.sh <seed> [<seed> ...]
OLD=$R39V/../39z/p2/runs
R0=$WT/docs/research/stability/rider-water/tools/r0.py
for s in $@; do
  if [ -s "$R39V/runs/C/on/big_s$s.jsonl" ]; then
    for d in climb climb1; do python3 -I $R0 "$OLD/C/on/big_s$s.jsonl" "$R39V/runs/C/on/big_s$s.jsonl" "hisway:$d" lq | sed "s/^/s$s C  /"; done
  fi
  if [ -s "$R39V/runs/T/on/T1/big_s$s.jsonl" ]; then
    for d in left right rev revR; do python3 -I $R0 "$OLD/T/on/T1/big_s$s.jsonl" "$R39V/runs/T/on/T1/big_s$s.jsonl" "hisway:$d" lq | sed "s/^/s$s T1 /"; done
    for d in left right; do python3 -I $R0 "$OLD/T/on/T2/big_s$s.jsonl" "$R39V/runs/T/on/T2/big_s$s.jsonl" "hisway:$d" lq | sed "s/^/s$s T2 /"; done
  fi
done
