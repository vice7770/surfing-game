#!/bin/zsh
# W5 phase A: every number in this folder's `out/`, from 3.9w's `on` rows (read only) and re-runs of the bench's sea.
# Paths from the environment, none committed:
#   ROWS  3.9w's `on` rows (big_s1.jsonl .. big_s5.jsonl), read only
#   W5B   this round's scratch folder (bin/, out/ with the tracks and the probe's rows, logs/)
#   WT    this worktree
# usage: ROWS=... W5B=... WT=... zsh run.sh a2|build|tracks|profiles <seed>...|a1|a3
set -e
D=docs/research/water-physics/notes/w5-top-of-wave/phase-a
case "$1" in
  a2)   # the speed budget at the top (A2) and its detail; light, reads the rows only
        python3 -I $WT/$D/a2_budget.py ${ROWS:?ROWS} hisway:climb,hisway:climb1 0.5 --dump ${W5B:?W5B}/steps.jsonl > $WT/$D/out/a2-budget.txt
        python3 -I $WT/$D/a2_more.py $W5B/steps.jsonl > $WT/$D/out/a2-detail.txt ;;
  build) # the profile probe's bundle, from the worktree (src as committed)
        cd ${WT:?WT}; mkdir -p ${W5B:?W5B}/bin ${W5B}/logs
        ./node_modules/.bin/rolldown $D/profile-probe.ts -o $W5B/bin/profile-probe.mjs --format esm --platform node > $W5B/logs/build.log 2>&1
        echo "profile-probe bundle built from $(git rev-parse --short=8 HEAD) at $(date -u +%H:%M:%S)" ;;
  tracks) # the boards' tracks, rebuilt from the rows (identical to the advisor's `tracks_s*.json`)
        mkdir -p ${W5B:?W5B}/out; python3 -I $WT/$D/tracks.py ${ROWS:?ROWS} $W5B/out ;;
  profiles) # re-run the sea for the given seeds, at most 4 at a time, nice 15 (about 15-25 min each)
        shift; cd ${W5B:?W5B}; S="$(sed -n 2p $WT/$D/../out/search.txt)"
        for s in "$@"; do
          while [ $(pgrep -f "node --max-old-space-size=3000 bin/profile-probe.mjs" | wc -l) -ge 4 ]; do sleep 10; done
          ( SEARCH="$S" SEED=$s TRACKS=out/tracks_s$s.json OUT=out/prof_s$s.jsonl EVERY=6 nice -n 15 node --max-old-space-size=3000 bin/profile-probe.mjs > logs/prof_s$s.log 2>&1; echo "seed $s exit $? at $(date -u +%H:%M:%S)" ) &
        done
        wait ;;
  a1)   python3 -I $WT/$D/a1_profile.py ${W5B:?W5B}/out 2 6 > $WT/$D/out/a1-profile-2-6s.txt
        python3 -I $WT/$D/a1_profile.py $W5B/out 0.5 8 > $WT/$D/out/a1-profile-0.5-8s.txt ;;
  a3)   python3 -I $WT/$D/a3_reference.py > $WT/$D/out/a3-reference.txt
        python3 -I $WT/$D/a3_chord.py ${W5B:?W5B}/out 2 6 > $WT/$D/out/a3-chord-2-6s.txt
        python3 -I $WT/$D/a3_chord.py $W5B/out 0.5 8 > $WT/$D/out/a3-chord-0.5-8s.txt ;;
  *) echo "usage: run.sh a2|build|tracks|profiles <seed>...|a1|a3"; exit 1 ;;
esac
