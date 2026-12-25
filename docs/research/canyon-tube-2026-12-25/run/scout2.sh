#!/bin/zsh
# scout2.sh NAME... : the scouts one after the other, each with its measures
R=${0:A:h}
for n in "$@"; do zsh $R/escouts.sh $n; d=$R/runs/${n}_scout_L11; G=($($R/py $R/last.py $d/track.json measure)); $R/py $R/analysis/plunge_measure.py $d 48 11 3.11 $G[1] $G[2] $G[3] | tr -d '\n' | sed 's/  */ /g'; echo; $R/py $R/analysis/periodic_library.py $d 11 48 0.14 0.4 3.11 $G[4] $G[5] | tail -1; done
