#!/bin/zsh
# slot.sh <command...>: waits until fewer than 8 game programs run on the machine, then runs the command.
count() { ps -axo command | grep -E "^(nice -n [0-9]+ )?(node|/usr/local/bin/node) .*(max-old-space|toe[a-z-]*\.mjs|probe2?\.mjs|rise|sample)" | grep -v grep | wc -l; }
while (( $(count) >= ${MAX:-8} )); do perl -e 'select(undef,undef,undef,4)'; done
nice -n 5 "$@"
