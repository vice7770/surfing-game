#!/bin/zsh
# Round B: every table of out/, from the rows. Run from this folder.
# usage: DT1=<session scratch>/dt1 zsh all.sh
# The rows: DT1/../39z/p2/runs (3.9z phase 2's control, seeds 1 to 5), DT1/runs (this round's), DT1/../39v/runs/p2 (3.9v
# phase 2's off, on and early). `aim.ts` and `replay.ts` are bundled with rolldown first (their headers say how).
set -e
: ${DT1:?DT1}
O=../out
python3 -I recount.py old 1-5 > $O/recount-s1-5.txt
python3 -I lever.py old 1-5 --json $O/lever-s1-5.json > $O/lever-s1-5.txt
python3 -I ledger.py $O/lever-s1-5.json > $O/ledger-s1-5.txt
python3 -I leadup.py held old 1-5 > $O/leadup-held-s1-5.txt
python3 -I leadup.py all old 1-5 > $O/leadup-all-s1-5.txt
# the sign: chosen on seeds 1 to 5 (this writes sign-chosen.json: run it once, before seeds 6 to 10 are read)
[ -s $O/sign-chosen.json ] || python3 -I sign.py choose old $O/lever-s1-5.json $O/sign-chosen.json $O/leans-s1-5.jsonl > $O/sign-s1-5.txt
python3 -I stick.py $O/leans-s1-5.jsonl $O/sign-chosen.json > $O/stick-s1-5.txt
python3 -I after.py $O/sign-chosen.json old 1-5 > $O/after-s1-5.txt
python3 -I second.py $DT1/../39z/p2/runs 1,2,3,4,5 $O/sign-chosen.json > $O/second-s1-5.txt
python3 -I early39v.py $DT1/../39v/runs/p2 > $O/early-39v.txt
# this round's rows
if [ -s $DT1/runs/L/on/big_s5.jsonl ]; then
  python3 -I ledger.py $O/lever-s1-5.json --lq --set C > $O/ledger-lq.txt
  python3 -I estsign.py $O/sign-chosen.json 1-5 > $O/estsign-s1-5.txt
  python3 -I replay.py export $DT1/work/replay-in.json 1-5 > /dev/null
  node $DT1/bin/replay.mjs $DT1/work/replay-in.json > $DT1/work/replay-out.jsonl
  python3 -I replay.py table $DT1/work/replay-out.jsonl > $O/replay-s1-5.txt
  python3 -I letgo.py --sets L:3-5 > $O/letgo-L.txt
fi
if [ -s $DT1/runs/T/on/T2/big_s10.jsonl ]; then
  python3 -I sign.py test new $O/sign-chosen.json $O/leans-s6-10.jsonl > $O/sign-s6-10.txt
  python3 -I recount.py new 6-10 > $O/recount-s6-10.txt
  python3 -I second.py $DT1/runs 6,7,8,9,10 $O/sign-chosen.json > $O/second-s6-10.txt
  python3 -I stick.py $O/leans-s6-10.jsonl $O/sign-chosen.json > $O/stick-s6-10.txt
  python3 -I after.py $O/sign-chosen.json new 6-10 > $O/after-s6-10.txt
  python3 -I lever.py new 6-10 > $O/lever-s6-10.txt
  python3 -I ledger.py $O/lever-s1-5.json --src new --seeds 6-10 > $O/ledger-s6-10.txt
  python3 -I leadup.py held new 6-10 > $O/leadup-held-s6-10.txt
fi
