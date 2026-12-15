#!/bin/zsh
# LET-GO.md §6: R0 (the merged build, `bothHeld` absent, against the saved rows) and R0b (Compress at the new address against the old).
# usage: R39V=<session scratch>/st1 WT=<worktree> zsh letgo_r0.sh r0 | r0b <seed> ... | r1 <seed>
P=$WT/docs/research/stability/stance-table/tools/r0.py
N=$R39V/runs/r0b
O=$R39V/runs
Z=$R39V/../39z/p2/runs
X=$R39V/../39x/runs/on
f=big_s1.jsonl
case $1 in
r0)
  for d in left right rev revR; do python3 -I $P $Z/T/on/T1/$f $N/T1/$f hisway:$d way:compress:$d; done
  for d in left right; do python3 -I $P $Z/T/on/T2/$f $N/T2/$f hisway:$d way:compress:$d; done
  for d in climb climb1; do python3 -I $P $Z/C/on/$f $N/C/$f hisway:$d way:compress:$d; done
  python3 -I $P $X/$f $N/S/$f hisway way:compress:straight sx,cp
  for d in left right rev revR; do python3 -I $P $O/T1/$f $N/T1/$f way:medium:$d way:medium:$d; done
  for d in left right; do python3 -I $P $O/T2/$f $N/T2/$f way:medium:$d way:medium:$d; done;;
r0b) for s in ${@:2}; do for d in left right; do python3 -I $P $O/T1/big_s$s.jsonl $O/L/big_s$s.jsonl way:compress:$d lg:r2:$d k | sed "s/^/s$s /"; done; done;;
r1) for d in left right rev revR; do python3 -I $P $O/L/big_s$2.jsonl $O/L/big_s$2.jsonl lg:r2:$d lg:both:$d k | sed "s/^/s$2 /"; done;;
esac
exit 0
