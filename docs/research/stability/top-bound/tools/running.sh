#!/bin/zsh
# running.sh <address file> <out folder> [arrival-1 arrival-2 …]: rides the found turns one after another in the game's own running sea and says how each came out.
# From the project's root. The address file holds the game's address after the `?`. SHIFTS, OFFS and CLOCK as in running.ts. About two minutes for a start and ten seconds for each shift.
setopt nonomatch; H=${0:A:h}; A=${1:A}; O=${2:A}; shift 2; mkdir -p "$O/seas"
[[ -f $O/running.mjs ]] || node_modules/.bin/rolldown "$H/running.ts" -o "$O/running.mjs" --format esm --platform node > /dev/null || exit 1
(( $# )) || set -- arrival-1 arrival-2 arrival-5 arrival-6 arrival-8 arrival-9 arrival-9b
for n in "$@"; do
  ADDRESS="$A" TURN="$H/../found/turns/$n.json" OUT="$O/$n${TAG:-}" SEAS="$O/seas" node --max-old-space-size=6000 "$O/running.mjs" || echo "$n did not run"
done
