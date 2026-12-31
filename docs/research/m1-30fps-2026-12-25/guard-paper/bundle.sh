#!/bin/zsh
# zsh bundle.sh <a working copy with node_modules> <out.mjs>: the guards, the limit, the hold and the step clock of that copy as one file for replay.mjs.
T=$(mktemp -d); for f in "PictureGuard, PICTURE_GUARD:pictureGuard" "SeaGuard:seaGuard" "StepClock:stepClock" "LockedFrameCap:frameLimit" "PictureHold:pictureHold"; do echo "export { ${f%%:*} } from '${1:A}/src/game/${f##*:}';"; done > $T/entry.ts
(cd $1 && node_modules/.bin/rolldown $T/entry.ts -o ${2:A} --format esm --platform node > /dev/null) && echo "${2:t} is ready"
