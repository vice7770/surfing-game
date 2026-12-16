#!/bin/zsh
# l2.sh <out> <seeds> <arms> <names> : the line drive on the saved seas, at most three at once and never more than the machine's eight
S=${0:A:h:h}; cd $S; export SEA_TAG=${SEA_TAG:-today} SURF=$4
for s in ${(s:,:)2}; do (steep/slot.sh python3 -I steep/launch.py pol $s $1 steep/arms.json $3 U ${5:-line2}) & perl -e 'select(undef,undef,undef,5)'; done; wait; date -u
