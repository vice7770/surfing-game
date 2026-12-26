#!/bin/zsh
# Who has the machine, who waits, and which heavy jobs sleep.
clean() { sed 's#/private/tmp[^ ]*/scratchpad/##g; s#/Users/vicentealmeida/Documents/ChatGPT/surfing-game/.claude/worktrees/##g; s#m1-30fps/docs/research/m1-30fps-2026-12-25/##g; s#docs/research/m1-30fps-2026-12-25/##g' | cut -c1-${1:-150}; }
date +%T
W=$(cat /tmp/breakline-quiet.lock.who 2>/dev/null); echo "HAS IT for $(( $(date +%s) - $(stat -f %B /tmp/breakline-quiet.lock 2>/dev/null || date +%s) )) s: $(ps -o command= -p ${W:-1} | clean 170)"
now=$(date +%s)
for t in $(ls /tmp/breakline-quiet.lock.queue 2>/dev/null); do m=$(stat -f %m /tmp/breakline-quiet.lock.queue/$t 2>/dev/null); [ -n "$m" ] && [ $((now - m)) -lt 15 ] || continue; p=${t##*-}; echo "waits $(( now - ${t%%-*} / 1000 )) s: $(ps -o command= -p $p 2>/dev/null | clean 150)"; done
ps -Ao pid,stat,time,etime,command | grep -E "quiet.mjs" | grep -v grep | while read -r pid stat time etime rest; do kid=$(pgrep -P $pid | head -1); [ -n "$kid" ] && echo "heavy, $etime old, $(ps -Ao pid,pgid,time | awk -v g=$kid '$2==g {split($3,a,":"); s+=a[1]*60+a[2]} END {printf "%d s of work", s}'), $(ps -o stat= -p $kid | cut -c1): $(echo $rest | clean 130)" || echo "heavy, not begun, $etime old: $(echo $rest | clean 130)"; done
