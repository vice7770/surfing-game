#!/bin/zsh
# q.sh "<name> <env>" ...: screens, three at a time; a line in out/queue.txt as each ends
i=0
for a in "$@"; do i=$((i+1)); n=${a%% *}; (./run.sh $n ${=${a#* }}; echo "$(date -u +%H:%M:%S) $n" >> $OUTDIR/queue.txt) & (( i % 3 == 0 )) && wait; done; wait
