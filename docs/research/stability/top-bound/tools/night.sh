#!/bin/zsh
# night.sh [seas at a time, 4] [folder outside the repository] [bundle only: "build"]: twelve waves nobody has ridden (Medium 11 and 12, Big 11 and 12, the first three of each at the reef), 120 hands from three places on each (`night.ts`).
# From the repository's root, with node_modules there. A sea is one process at a time of up to 3 GB, some 3 GB of tape on the disk that goes away with it. What it says: <folder>/<sea>.jsonl; the reading: night.py <folder>.
setopt err_exit; R=${0:A:h:h}; ROOT=${R:h:h:h:h}; cd $ROOT; AT=${1:-4}; O=${2:-${TMPDIR:-/tmp}/top-night}; mkdir -p $O
node_modules/.bin/rolldown $R/tools/night.ts -o $O/night.mjs --format esm --platform node --inlineDynamicImports > $O/build.log 2>&1; [[ $3 == build ]] && exit 0
print -l medium:11 big:11 medium:12 big:12 | xargs -P $AT -I{} zsh -c 'x={}; s=${x%%:*}; n=${x##*:}; f='$O'/$s$n.jsonl; tail -1 $f 2>/dev/null | grep -q done && exit 0; ADDRESS='$R'/found/address-1231.txt SET='$R'/found/movements-two.json KEYS='$ROOT'/scripts/stability-ride.ts SWELL=$s SEED=$n OUT=$f nice -n 10 node '$O'/night.mjs; echo "$s $n ended $(date -u +%H:%M) UTC: $(tail -1 $f | cut -c1-160)"'
