#!/bin/zsh
# build.sh <out folder>: the recorder, the reader and the rider in one file each, from the worktree's root. Only in the recorder's bundle the wall's gate reads SEAWARD (14 m as it ships).
set -e; O=$1; T=docs/research/gentle-reef-2026-12-30/tools; mkdir -p $O
for f in record look ride; do node_modules/.bin/rolldown $T/$f.ts -o $O/$f.mjs -p node -f esm > $O/$f.log 2>&1; done
grep -c 'seaward: 14' $O/record.mjs
sed -i '' 's/seaward: 14/seaward: Number(process.env.SEAWARD ?? 14)/' $O/record.mjs
grep -n 'seaward: Number' $O/record.mjs
