#!/bin/zsh
# The full stability reports of both arms side by side, one game process each (REGISTRATION.md §10).
# usage: R39V=<session scratch>/ss1 WT=<worktree> nice -n 15 zsh reports.sh
cd $WT
for a in moment height; do
  mkdir -p $R39V/runs/stab/$a
  node $R39V/bin/stability-report.mjs --mode full --jobs 1 --out $R39V/runs/stab/$a --ride-bundle $R39V/bin/stability-ride.mjs \
    --extra "&cueLater=on&plantFloor=6&legTwist=braced&fastRail=on&leanMetres=$a" > $R39V/logs/stab-$a.log 2>&1 &
done
wait
