#!/bin/bash
# 3.6y Parts 1b and 1 (README §0.4, §0.5): one search process per wave, generator seed 1, lambda 16, sigma0 0.3, 400 rides,
# the complete restore; Part 1b's four first (commands only, `##cmd`), each carrying any new Part 1 case of its wave,
# then Part 1's other waves in the table's order. Each waits for a slot (run2.sh). Generated from results/cases.json.
H=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/plan-library/docs/research/stability/plan-library
go() { nohup bash $H/run2.sh "$@" > /dev/null 2>&1 & sleep 9; }
go p1/s1w5 MODE=search SEED=1 WAVE=5 "SEARCHES=compress:left#1#6.817599999999999##cmd,compress:right#1#6.817599999999999##cmd" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s2w6 MODE=search SEED=2 WAVE=6 "SEARCHES=compress:left#1#7.6728##cmd,compress:right#1#7.8136" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s2w10 MODE=search SEED=2 WAVE=10 "SEARCHES=compress:right#1#6.817599999999999##cmd,compress:left#1#6.817599999999999" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s3w6 MODE=search SEED=3 WAVE=6 "SEARCHES=compress:left#1#4.564##cmd,compress:right#1#4.2304##cmd" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s1w6 MODE=search SEED=1 WAVE=6 "SEARCHES=compress:left#1#7.865600000000001,compress:right#1#6.8728" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s1w8 MODE=search SEED=1 WAVE=8 "SEARCHES=compress:left#1#6.817599999999999,compress:right#1#6.817599999999999" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s1w9 MODE=search SEED=1 WAVE=9 "SEARCHES=compress:left#1#8.001600000000002,compress:right#1#7.897600000000001" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s1w11 MODE=search SEED=1 WAVE=11 "SEARCHES=compress:left#1#6.2064" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s1w13 MODE=search SEED=1 WAVE=13 "SEARCHES=compress:left#1#6.817599999999999,compress:right#1#6.817599999999999" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s2w5 MODE=search SEED=2 WAVE=5 "SEARCHES=compress:left#1#6.817599999999999,compress:right#1#6.817599999999999" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s2w12 MODE=search SEED=2 WAVE=12 "SEARCHES=compress:left#1#6.817599999999999,compress:right#1#6.817599999999999" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s2w15 MODE=search SEED=2 WAVE=15 "SEARCHES=compress:left#1#7.827200000000001,compress:right#1#7.604800000000001" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s2w16 MODE=search SEED=2 WAVE=16 "SEARCHES=compress:left#1#5.226400000000001,compress:right#1#5.3552" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s3w3 MODE=search SEED=3 WAVE=3 "SEARCHES=compress:right#1#5.6248000000000005" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s3w7 MODE=search SEED=3 WAVE=7 "SEARCHES=compress:left#1#8.132,compress:right#1#8.538400000000001" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s3w9 MODE=search SEED=3 WAVE=9 "SEARCHES=compress:left#1#6.394400000000001,compress:right#1#6.7623999999999995" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s3w10 MODE=search SEED=3 WAVE=10 "SEARCHES=compress:left#1#6.817599999999999,compress:right#1#6.817599999999999" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
go p1/s3w13 MODE=search SEED=3 WAVE=13 "SEARCHES=compress:left#1#6.817599999999999,compress:right#1#6.817599999999999" LAMBDA=16 SIGMA=0.3 RIDES=400 RESTORE=complete
