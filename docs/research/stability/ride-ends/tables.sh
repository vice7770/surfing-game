#!/bin/zsh
# tables.sh: every table of the study. Run in the folder with the readers and the pickles (load21.py, flat21.py, score21.mjs make them); RIDES = the folder with the stored rides.
# The inputs, once:
#   python3 load21.py next11.pickle next11; ONLY=n python3 load21.py out.pickle out; python3 load21.py out18.pickle out18; python3 load21.py later.pickle later
#   python3 flat21.py all21
#   HOLD=2 node score21.mjs next11 score2-next11.jsonl; HOLD=3 node score21.mjs next11 score3-next11.jsonl
#   HANDS=less,along,late,tall,none-0.2,none-0.5,straight,tallstraight node score21.mjs out score2-out.jsonl
#   node score21.mjs out18 score2-out18.jsonl; node score21.mjs later score2-later.jsonl
# class21.py is the count, save21.py writes rides.json.
export PYTHONDONTWRITEBYTECODE=1
r() { local n=$1; shift; print -r -- "######## $n: $*"; nice -n 10 "$@" 2>&1; print; }
r 01-classes-new       python3 class21.py next11.pickle score2-next11.jsonl score3-next11.jsonl new
r 02-classes-today     python3 class21.py next11.pickle score2-next11.jsonl score3-next11.jsonl today
r 03-inside            python3 more21.py
r 04-no-way-out        python3 noway21.py
r 05-slow-apart        python3 inside21.py
r 06-end-speed         python3 endspeed21.py
r 07-speed-needed      python3 speed21.py
r 08-line-held         python3 hold21.py next11.pickle
r 09-more-sets         python3 more-sets.py
r 10-thresholds        python3 firm21.py
r 11-by-wave           python3 wave21.py out18.pickle r2-0.2,l2-0.2+path,p3i-0.2+path 8
r 12-crest-speed-new   python3 crest21.py next11.pickle
r 13-crest-speed-later python3 crest21.py later.pickle
r 14-eight-seconds     python3 crest18.py
r 15-smaller-angle     python3 less21.py
r 16-stand             python3 start21.py
r 17-stick             node stick21.mjs
r 18-first-turn        python3 firstturn21.py
r 19-dip               python3 dip21.py
r 20-moment            python3 moment21.py
r 21-push              python3 push21.py
r 22-checks            python3 last21.py
r 25-push-lost         python3 hump21.py
r 26-each-second       python3 pershare21.py
r 27-let-go            python3 letgo21.py $RIDES/new15
r 23-older-hands       python3 classout.py
r 24-rule-tried        node calib21b.mjs
