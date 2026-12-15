#!/bin/zsh
# W5 phase C: every number in this folder's `out/` (../REGISTRATION.md §2). Paths from the environment, none committed:
#   W5C  this phase's scratch folder (bin/, runs/<arm>/on/ from R1's queue, prof/<arm>/, logs/)
#   WT   this worktree
# R1 runs by carve-falls/tools/queue.py on jobs-r1.txt (its header). Then:
# usage: W5C=... WT=... zsh run.sh tracks <arm> | profiles <arm> <seed>... | a2 <arm> | headline | shape | takeoff
set -e
D=docs/research/water-physics/notes/w5-top-of-wave
case "$1" in
  tracks)   # the boards' tracks from the arm's own R1 rows (phase A's tracks.py)
        mkdir -p ${W5C:?W5C}/prof/$2; python3 -I ${WT:?WT}/$D/phase-a/tracks.py $W5C/runs/$2/on $W5C/prof/$2 ;;
  profiles) # R2: the arm's sea re-run along its own tracks (phase A's profile probe, built from the switch's commit)
        arm=$2; shift 2; cd ${W5C:?W5C}; S="$(sed -n 2p ${WT:?WT}/$D/out/search.txt)"
        [ $arm = off ] || S="$S&crestShape=$arm"
        for s in "$@"; do
          while [ $(pgrep -f "node --max-old-space-size" | wc -l) -ge 4 ]; do sleep 10; done
          ( SEARCH="$S" SEED=$s TRACKS=prof/$arm/tracks_s$s.json OUT=prof/$arm/prof_s$s.jsonl EVERY=6 nice -n 15 node --max-old-space-size=3000 bin/profile-probe-w5.mjs > logs/prof-${arm}_s$s.log 2>&1; echo "$arm seed $s exit $? at $(date -u +%H:%M:%S)" ) &
          sleep 2
        done
        wait ;;
  a2)       # phase A's speed budget on the arm's climb drives, its step dump
        python3 -I ${WT:?WT}/$D/phase-a/a2_budget.py ${W5C:?W5C}/runs/$2/on hisway:climb,hisway:climb1 0.5 --dump $W5C/steps-$2.jsonl > $WT/$D/phase-c/out/a2-budget-$2.txt ;;
  headline) python3 -I ${WT:?WT}/$D/phase-c/headline.py off=${W5C:?W5C}/steps-off.jsonl ref=$W5C/steps-ref.jsonl half=$W5C/steps-half.jsonl > $WT/$D/phase-c/out/headline.txt ;;
  shape)    python3 -I ${WT:?WT}/$D/phase-c/shape.py $WT/$D/phase-b/out/table-n96.json off=${W5C:?W5C}/prof/off ref=$W5C/prof/ref half=$W5C/prof/half 2 6 > $WT/$D/phase-c/out/shape.txt ;;
  takeoff)  python3 -I ${WT:?WT}/$D/phase-c/takeoff.py off=${W5C:?W5C}/runs/off/on ref=$W5C/runs/ref/on half=$W5C/runs/half/on > $WT/$D/phase-c/out/takeoff.txt ;;
  *) echo "usage: run.sh tracks <arm> | profiles <arm> <seed>... | a2 <arm> | headline | shape | takeoff"; exit 1 ;;
esac
