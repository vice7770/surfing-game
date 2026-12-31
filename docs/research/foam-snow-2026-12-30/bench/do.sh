#!/bin/zsh
# do.sh <port+1> <file.js> [NAME=value …]: the file with its words filled in, in the held page
P=$1; J=$(cat $N/foamsnow/$2); shift 2
for w in "$@"; do J=${J//${w%%=*}/${w#*=}}; done
echo "$J" | zsh $N/foamsnow/ask.sh $P
