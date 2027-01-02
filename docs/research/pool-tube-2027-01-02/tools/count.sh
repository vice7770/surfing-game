#!/bin/zsh
# The count of the record's section 4 on this working copy's own wave: 18 waiting places x 7 hands = 126 rides, in six parts, AT of them at a time (2).
#   zsh docs/research/pool-tube-2027-01-02/tools/count.sh <folder for the rides> [stick|keys]
# stick: the seven hands of the record. keys: seven hands at the game's own keyboard (section 10). ONE=1 rides one place with one hand, to see that it runs.
# The switches are those of the owner's page of 2 January 2027 with the new tube on (switches.txt). One part takes 2 to 4 minutes on an M1.
H=${0:A:h}; ROOT=$(git -C $H rev-parse --show-toplevel); O=${1:?a folder for the rides}; kind=${2:-stick}; mkdir -p $O; O=${O:A}; cd $ROOT; zmodload zsh/parameter
TREE=$ROOT BENCH=$ROOT IN=$H/rides-entry.ts TO=$O/rides.mjs node_modules/.bin/rolldown -c $H/rides.config.mjs || exit 1
node --check $O/rides.mjs || exit 1
hands=counted; typeset -a more; more=()
if [[ $kind == keys ]]; then
  hands='press1:crouch#press,press1_20_60_0.2:crouch#press,press1_30_55_0.15:crouch#press,play0-40-4-15:crouch#hold,pace0-40-6-3:crouch#hold,line0.8-35-4:crouch#hold,surf0.2-45-5:crouch#hold'; more=(CREST=1)
fi
ride() { nice env ADDRESS=$H/switches.txt MODE=ride SPOT=pool WAVES=peeling SWELL=big WHEN=0-12 HOLD=20 HANDS=$hands FROM=$1 ALONG=$2 OUT=$3.json $more node $O/rides.mjs > $3.txt 2>&1; echo "$(date -u +%H:%M:%S) ${3:t}: $(tail -1 $3.txt | cut -c1-120)"; }
if [[ -n $ONE ]]; then hands=${hands%%,*}; [[ $hands == counted ]] && hands=line-l2; ride 26 0 $O/$kind-1; python3 $H/count.py $O/$kind-1.json | head -2; exit; fi
part=0
for along in 0 6 -6; do for from in 34,30,26 22,18,14; do
  part=$((part + 1)); [[ -s $O/$kind-$part.json ]] && continue
  while true; do typeset -a busy; busy=(${(M)jobstates:#running*}); (( ${#busy} >= ${AT:-2} )) || break; sleep 1; done
  ride $from $along $O/$kind-$part &
done; done
wait; cp $H/count.py $O/; python3 $O/count.py $kind | tee $O/$kind.read
