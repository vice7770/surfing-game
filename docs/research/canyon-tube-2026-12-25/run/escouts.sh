#!/bin/zsh
R=${0:A:h}
for n in "$@"; do d=$R/runs/${n}_scout_L11; [ -f $d/done ] || (cd $d && ./canyon_${n}_scout >> out.log 2>> err.log < /dev/null); echo "$n $(cat $d/done 2>/dev/null || echo failed)"; $R/py $R/analysis/crest_track.py $d --init 0 8 > $d/track.log 2>&1; $R/py $R/say.py $d; done
