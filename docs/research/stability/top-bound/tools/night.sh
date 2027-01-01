#!/bin/zsh
# night.sh <folder> [seas at a time, 2]: twelve waves nobody has ridden (the first three of Medium 11 and 12 and of Big 11 and 12, at the reef), 120 hands from three places on each (`night.ts`, README "New waves, for another computer").
# It writes only into <folder>, a new one outside the repository. A sea is one process at a time, about 1 GB of memory (never more than 3), and up to 4 GB on the disk while it runs. Stop it: Ctrl-C, or `touch <folder>/stop` (then no further sea begins). Begin again: the same command; what was done stays done.
# What comes back: <folder>/top-night.jsonl.gz, written when all four seas are through.
[[ -n $1 ]] || { echo "night.sh <folder> [seas at a time, 2]"; exit 1 }
R=${0:A:h:h}; ROOT=${R:h:h:h:h}; mkdir -p $1 || exit 1; O=${1:A}; AT=${2:-2}; [[ $O == $ROOT* ]] && { echo "a folder outside the repository, please"; exit 1 }
cd $ROOT; node_modules/.bin/rolldown $R/tools/night.ts -o $O/night.mjs --format esm --platform node --inlineDynamicImports > $O/build.log 2>&1 || { tail -5 $O/build.log; exit 1 }; [[ $3 == build ]] && exit 0
trap 'pkill -TERM -f "$O/night.mjs"; exit 1' INT TERM; rm -f $O/stop
one() { [[ -f $O/stop ]] && return; local s=$1 n=$2 f=$O/$1$2.jsonl; [[ -f $f ]] || ADDRESS=$R/found/address-1231.txt SET=$R/found/movements-two.json KEYS=$ROOT/scripts/stability-ride.ts TRIES=${TRIES:-8} SWELL=$s SEED=$n OUT=$f nice -n 10 node $O/night.mjs; [[ -f $f ]] && echo "$(date +%H:%M) $s $n is through" || echo "$(date +%H:%M) $s $n stopped: $(head -1 $f.work/stopped.txt 2>/dev/null)" }
lane() { local x; for x in $@; do one ${x%%:*} ${x##*:}; done }
seas=(medium:11 big:11 medium:12 big:12); for k in {1..$AT}; do lane $(for i in {1..4}; do (( (i-1) % AT == k-1 )) && echo $seas[$i]; done) & done; wait
set -- $O/{medium,big}{11,12}.jsonl; for f in $@; do [[ -f $f ]] || { echo "not all through yet; the same command goes on"; exit 2 }; done; cat $@ | gzip -9 > $O/top-night.jsonl.gz; echo "done: $O/top-night.jsonl.gz"
