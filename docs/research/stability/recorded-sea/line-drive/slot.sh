#!/bin/zsh
# slot.sh <command...>: waits until fewer than MAX (8) game programs run on the machine, then runs the command.
# Counted: every node process on an .mjs, but not the page servers, the film receiver or the stability report's own starter (its rides are counted).
count() { ps -axo command | grep -E "^(nice -n [0-9]+ )?(node|/usr/local/bin/node) .*\.mjs" | grep -vE "grep|vite|receiver|stability-report\.mjs|Codex/artifact|mcp" | wc -l; }
if [[ "$1" == "--count" ]]; then count; exit; fi
while (( $(count) >= ${MAX:-8} )); do perl -e 'select(undef,undef,undef,4)'; done
nice -n 5 "$@"
