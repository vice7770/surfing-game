#!/bin/bash
# 3.6s: measure every screening config with the benchmark's report (measure.sh), then read lines 2-4 (screen.py),
# line 3's heading part (3.6j's line4.py, unchanged) and the off identity (same.py). Run from the worktree.
# usage: read.sh <scratch 36s dir> <config> ...   (the first config is the control, off)
set -eu
S=$1; shift
TWIN=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36j/scr/off/tw/tw-catch_twin.jsonl
for c in "$@"; do [ -e "$S/scr/$c/rides.jsonl" ] || bash docs/research/stability/slip-aim/measure.sh "$S/bin/stability-report.mjs" "$S/scr/$c" "$TWIN"; done
args=(); for c in "$@"; do args+=("$c=$S/scr/$c"); done
python3 -I docs/research/stability/slip-aim/screen.py --baseline docs/research/stability/baseline-full.json --json "$S/scr/screen.json" "${args[@]}" > "$S/scr/screen.md"
largs=(); for c in "${@:2}"; do largs+=("$c=$S/scr/$c"); done
python3 -I docs/research/stability/turn-first/line4.py "$S/scr/$1" "${largs[@]}" > "$S/scr/line4.md"
