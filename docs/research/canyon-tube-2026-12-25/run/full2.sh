#!/bin/zsh
# full2.sh NAME HEIGHT LEVEL TSWITCH TEND XWIN0 XWIN1 : level 11 to TSWITCH, then LEVEL to TEND inside the window, then the measures. Resumes from its last state.
R=${0:A:h}; n=$1; L=$3; P1=$R/runs/${n}_p1_L11; P2=$R/runs/${n}_p2_L$L; A=$R/analysis
[ -x $P1/canyon_${n}_p1 ] || $R/py $R/setup2.py $n 11 p1 $2 $4 $4 0.025
[ -x $P2/canyon_${n}_p2 ] || $R/py $R/setup2.py $n $L p2 $2 $4 $5 0.025 $6 $7
[ -f $P1/done ] || (cd $P1 && ./canyon_${n}_p1 >> out.log 2>> err.log < /dev/null); [ -f $P1/done ] || { echo "$n: the first part failed"; exit 1; }
[ -f $P2/restart ] || cp $P1/final $P2/restart
[ -f $P2/done ] || (cd $P2 && ./canyon_${n}_p2 >> out.log 2>> err.log < /dev/null); [ -f $P2/done ] || { echo "$n: the fine part failed"; exit 1; }
echo "$n level $L: $(cat $P1/done) then $(cat $P2/done)"
$R/py $A/crest_track.py $P1 --init 0 8 > $P1/track.log 2>&1; I=($($R/py $R/last.py $P1/track.json)); $R/py $A/crest_track.py $P2 --init $I > $P2/track.log 2>&1; $R/py $R/say.py $P2 | head -1
G=($($R/py $R/last.py $P2/track.json measure)); $R/py $A/plunge_measure.py $P2 48 $L 3.11 $G[1] $G[2] $G[3] | tr -d '\n' | sed 's/  */ /g'; echo
$R/py $A/periodic_library.py $P2 $L 48 0.14 0.4 3.11 $G[4] $G[5] | tail -3
