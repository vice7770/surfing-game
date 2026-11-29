#!/bin/bash
# 3.6x Part 1 (README §0.4, amendment 2): every search after the pilot, by wave, two generator seeds per case; each process
# waits for a slot (run.sh: under 6 of this round's, under 8 machine-wide), rides to its wave, then waits there for
# <scratch>/36x/p1/settings.json ({lambda, sigma}: amendment 2), written only after the amendment is committed. usage: p1.sh
SET=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36x/p1/settings.json; H=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/turn-search/docs/research/stability/turn-search
G5=6.817599999999999
go() { nohup bash $H/run.sh "$@" > /dev/null 2>&1 & sleep 8; }
go p1/s1w5-a MODE=search SEED=1 WAVE=5 "SEARCHES=compress:left#1#$G5,compress:right#1#$G5,crouch:left#1#$G5,crouch:right#1#$G5" SETTINGS=$SET RIDES=400
go p1/s1w5-b MODE=search SEED=1 WAVE=5 "SEARCHES=compress:left#2#$G5,compress:right#2#$G5,crouch:left#2#$G5,crouch:right#2#$G5" SETTINGS=$SET RIDES=400
go p1/s3w6 MODE=search SEED=3 WAVE=6 "SEARCHES=compress:left#1#4.564,compress:left#2#4.564,compress:right#1#4.2304,compress:right#2#4.2304" SETTINGS=$SET RIDES=400
go p1/s2w6 MODE=search SEED=2 WAVE=6 "SEARCHES=compress:left#1#7.6728,compress:left#2#7.6728" SETTINGS=$SET RIDES=400
go p1/s2w10 MODE=search SEED=2 WAVE=10 "SEARCHES=compress:right#1#$G5,compress:right#2#$G5" SETTINGS=$SET RIDES=400
go p1/s1w11 MODE=search SEED=1 WAVE=11 "SEARCHES=compress:right#1#6.0776,compress:right#2#6.0776" SETTINGS=$SET RIDES=400
go p1/s3w3-b MODE=search SEED=3 WAVE=3 "SEARCHES=compress:left#2#6.4312000000000005" SETTINGS=$SET RIDES=400
