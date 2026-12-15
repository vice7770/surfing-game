#!/bin/zsh
# The tool's own checks, K1 to K3 (REGISTRATION.md §5) and K5 (amendment 1): the same seed twice, the pad's ride against the benches' way, and
# against the carve probe's `hisway`. One process after another. usage: zsh tools/checks.sh <folder> [seed=11] [periods=8]
set -e
F=${0:A:h:h}; ROOT=${F:h:h:h:h}; OUT=${1:A}; S=${2:-11}; P=${3:-8}
mkdir -p $OUT; cd $ROOT
R=./node_modules/.bin/rolldown
$R $F/move-probe.ts -o $OUT/move-probe.mjs --format esm --platform node > /dev/null
$R docs/research/stability/carve-falls/carve-probe.ts -o $OUT/carve-probe.mjs --format esm --platform node > /dev/null
export EXTRA="$(cat $F/address.txt)" SEED=$S PERIODS=$P
run() { nice -n 15 node --max-old-space-size=6000 $1; }
OUT_DIR=$OUT/one run $OUT/move-probe.mjs
OUT_DIR=$OUT/carve MODE=organic SWELL=big SCRIPTS=hisway,hisway:angle50:c VARIANTS='A=@1,8' run $OUT/carve-probe.mjs
OUT_DIR=$OUT/two run $OUT/move-probe.mjs
python3 -I $F/tools/checks.py $OUT $S | tee $OUT/checks.txt
