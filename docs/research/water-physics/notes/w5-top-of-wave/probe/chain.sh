#!/bin/zsh
# Runs the profile probe for the given seeds one after another (one core), after the running seed-4 job ends.
cd "$(dirname "$0")/.."
while pgrep -f "profile-probe.mjs" >/dev/null; do sleep 5; done
for s in "$@"; do
  SEARCH="$(sed -n 2p out/search.txt)" SEED=$s TRACKS=out/tracks_s$s.json OUT=out/prof_s$s.jsonl EVERY=6 nice -n 10 node --max-old-space-size=3000 probe/profile-probe.mjs > out/prof_s$s.log 2>&1
done
