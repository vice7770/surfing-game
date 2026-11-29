#!/bin/bash
# 3.6w: one full report with an arm (README §0.6), at most 4 of this round's processes: the runner is held to 1 first.
# usage: full.sh <name> <switches after &cueLater=on&plantFloor=6>
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
U=$S/36w; NAME=$1; EXTRA=$2
own() { pgrep -f '^([^ ]*/)?node --max-old-space-size=[^ ]* [^ ]*/36w/' | wc -l | tr -d ' '; }
all() { pgrep -f '^([^ ]*/)?node --max-old-space-size=' | wc -l | tr -d ' '; }
mkdir -p $U/full/$NAME; echo 1 > $U/own
until [ "$(own)" -le 1 ] && [ "$(all)" -le 5 ]; do sleep 10; done
echo "$(date -u +%H:%M:%S) start full $NAME (own $(own), all $(all))" >> $U/jobs.log
cd /Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/less-stick
date -u +%H:%M:%S > $U/full/$NAME.started
node $U/bin/stability-report.mjs --mode full --jobs 3 --ride-bundle $U/bin/probe.mjs --extra "&cueLater=on&plantFloor=6$EXTRA" --out $U/full/$NAME > $U/full/$NAME.out 2>&1; echo "exit $?" >> $U/full/$NAME.out
date -u +%H:%M:%S > $U/full/$NAME.ended
echo 4 > $U/own; echo "$(date -u +%H:%M:%S) full $NAME done" >> $U/jobs.log
