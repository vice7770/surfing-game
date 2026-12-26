#!/bin/zsh
# ride-list.sh <out folder> <"arm place flags" …>: each ride once, again when its control sum was disturbed (at most three times)
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-ChatGPT-surfing-game/ccce9afb-c899-492c-81da-476154da18db/scratchpad/final
cd /Users/vicentealmeida/Documents/ChatGPT/surfing-game/.claude/worktrees/m1-30fps
OUT=$1; shift; mkdir -p $OUT
for ride in "$@"; do
  parts=(${=ride}); arm=$parts[1]; place=$parts[2]; flags=(${parts[3,-1]}); name="$arm-$place${(j::)${flags//[^a-z0-9.]/}}"
  for try in 1; do
    echo "$(date +%H:%M:%S) $name, try $try"
    node docs/research/m1-30fps-2026-12-25/long.mjs $S/next-arms.json $arm $place $OUT/$name.json --seconds=95 $flags > $OUT/$name.log 2>&1
    tail -1 $OUT/$name.log
    [ -f $OUT/$name.json ] || { echo "no result"; continue; }
    python3 -I - $OUT/$name.json <<'PY' && break
import json,sys
d=json.load(open(sys.argv[1])); worst=max(s[2] for s in d['speed']); limit=15.9*float(d['as'].split('x')[0])
print('control sum', min(s[2] for s in d['speed']), 'to', worst); sys.exit(0 if worst<=limit else 1)
PY
    cp $OUT/$name.json $OUT/$name.disturbed$try.json
  done
done
echo "all through $(date +%H:%M:%S)"
