#!/bin/zsh
# R0 (REGISTRATION.md §8): `way:compress:<drive>`'s rows against the saved `hisway:<drive>` rows, as text and in file order,
# once the script's name is put back. The turns and the climbs against 3.9z phase 2's, the straight ride against 3.9x's (and,
# on seed 1, `none:straight`). Kinds only one side was asked to write are left out of that comparison by name.
# usage: R39V=<session scratch>/st1 WT=<worktree> zsh r0.sh <seed> [<seed> ...]
P=$WT/docs/research/stability/stance-table/tools/r0.py
Z=$R39V/../39z/p2/runs
X=$R39V/../39x/runs/on
N=$R39V/runs
for s in $@; do
  f=big_s$s.jsonl
  if [ -s $Z/T/on/T1/$f ]; then
    for d in left right rev revR; do python3 -I $P $Z/T/on/T1/$f $N/T1/$f hisway:$d way:compress:$d | sed "s/^/s$s T1 /"; done
    for d in left right; do python3 -I $P $Z/T/on/T2/$f $N/T2/$f hisway:$d way:compress:$d | sed "s/^/s$s T2 /"; done
    for d in climb climb1; do python3 -I $P $Z/C/on/$f $N/C/$f hisway:$d way:compress:$d | sed "s/^/s$s C  /"; done
  fi
  python3 -I $P $X/$f $N/S/$f hisway way:compress:straight sx,cp | sed "s/^/s$s S  /"
  if [ -s $N/X/$f ]; then python3 -I $P $X/$f $N/X/$f none:straight none:straight sx,cp | sed "s/^/s$s X  /"; fi
done
exit 0
