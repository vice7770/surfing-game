#!/bin/zsh
# G11 phase 0e, the follow-on at the coordinator's word (21:36 UTC): B-r2, then Ultra alone interleaved band on, off, off, on
# (U-on-1, U-1-off, U-2-off, U-on-2) in place of the full A-off, with Defender's CPU sampled at each run's start and end.

G=<a scratch folder holding run0e.sh (run.sh with real paths) and the log>
cd $G
while kill -0 <B-r1's run.sh pid> 2>/dev/null; do sleep 5; done
defender() { echo "-- defender $1 $(date -u +%H:%M:%S): $(ps -axo %cpu,comm | grep -Ei 'wdav|dlp_agent|Defender' | grep -v grep | awk '{s+=$1; n=$NF; sub(/.*\//,"",n); printf "%s %s%%, ", n, $1} END {printf "total %.1f%%", s}')"; }
for r in B-r2 U-on-1 U-1-off U-2-off U-on-2; do
  defender start
  ./run.sh $r || echo "== $r FAILED $(date -u +%H:%M:%S)"
  defender end
done
echo all-done
