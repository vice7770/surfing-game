#!/bin/bash
# 3.6x Part 2, phase A (README §0.14): the two shared searches in lockstep, one process per wave; λ and σ₀ from the
# settings file (amendment 3). Group L = s1 w5, s2 w6, s3 w6 (compress:left, generator seed 1); group R = s1 w5,
# s2 w10, s3 w6 (compress:right, seed 2). Only if Part 1 is "possible in Compress".
S=/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad
SET=$S/36x/p1/settings.json; H=/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/turn-search/docs/research/stability/turn-search
G5=6.817599999999999; GR='L=s1w5+s2w6+s3w6;R=s1w5+s2w10+s3w6'; SD=$S/36x/p2/shared
mkdir -p $SD
go() { nohup bash $H/run2.sh "$@" > /dev/null 2>&1 & sleep 8; }
go p2/s1w5 MODE=search SEED=1 WAVE=5 "SEARCHES=compress:left#1#$G5#L,compress:right#2#$G5#R" SETTINGS=$SET RIDES=400 RESTORE=complete SHARED_DIR=$SD SHARED_ME=s1w5 "SHARED_GROUPS=$GR"
go p2/s3w6 MODE=search SEED=3 WAVE=6 "SEARCHES=compress:left#1#4.564#L,compress:right#2#4.2304#R" SETTINGS=$SET RIDES=400 RESTORE=complete SHARED_DIR=$SD SHARED_ME=s3w6 "SHARED_GROUPS=$GR"
go p2/s2w6 MODE=search SEED=2 WAVE=6 "SEARCHES=compress:left#1#7.6728#L" SETTINGS=$SET RIDES=400 RESTORE=complete SHARED_DIR=$SD SHARED_ME=s2w6 "SHARED_GROUPS=$GR"
go p2/s2w10 MODE=search SEED=2 WAVE=10 "SEARCHES=compress:right#2#$G5#R" SETTINGS=$SET RIDES=400 RESTORE=complete SHARED_DIR=$SD SHARED_ME=s2w10 "SHARED_GROUPS=$GR"
