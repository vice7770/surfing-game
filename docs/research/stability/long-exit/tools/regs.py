"""3.8i (3.8g's copy of 3.8d's, unchanged but this line): a full report's regressions, each marked as braced's (in 3.8a's switch-on full report too) or the arm's own, and
the rides that fall exactly 0.25 s sooner than the baseline (CLAUDE.md's "0.25 s or more" against the report's strict
"more than 0.25 s"). Line 4: balance falls by group, the arm against today (the baseline) and braced.

usage: regs.py <arm full dir> <braced full dir> <baseline-full.json>
"""
import json
import re
import sys
from collections import defaultdict

arm, braced, base_path = sys.argv[1:4]


def fails(d):
    return [l.strip() for l in open(f'{d}/report.md') if l.startswith('- FAIL ')]


def ride_of(line):
    return re.match(r'- FAIL (\S+): ', line).group(1)


A, B = fails(arm), fails(braced)
bids = {ride_of(l) for l in B}
print(f'# {arm}: {len(A)} regression lines on {len({ride_of(l) for l in A})} rides; braced {len(B)} on {len(bids)}\n')
for l in A:
    print(('braced\'s  ' if ride_of(l) in bids else 'NEW       ') + l[2:])
fixed = sorted(bids - {ride_of(l) for l in A})
print(f'\nbraced\'s regressions this arm no longer has: {len(fixed)}: {", ".join(fixed)}')

base = {r['id']: r for r in json.load(open(base_path))['rides']}
now = {json.loads(l)['id']: json.loads(l) for l in open(f'{arm}/rides.jsonl') if l.strip()}
br = {json.loads(l)['id']: json.loads(l) for l in open(f'{braced}/rides.jsonl') if l.strip()}
print('\nexactly 0.25 s sooner (|Δ − 0.25| < 0.009), any cause in the baseline, a balance fall now:')
for k, b in base.items():
    c = now.get(k)
    if c and b.get('fell') and c.get('fell') and c.get('cause') == 'balance' and abs((b['fellAt'] - c['fellAt']) - 0.25) < 0.009:
        print(f'  {k}: {c["fellAt"]:.2f} against {b["fellAt"]:.2f}')


def grp(r):
    s = r['script']
    g = r['group']
    return g + (' hisway' if s == 'hisway' else '')


cnt = defaultdict(lambda: [0, 0, 0])
for k, b in base.items():
    for i, src in enumerate((base, br, now)):
        r = src.get(k)
        if r and r.get('fell') and r.get('cause') == 'balance':
            cnt[grp(b)][i] += 1
            if grp(b).endswith('hisway'):
                cnt[b['group']][i] += 1
print('\nline 4, balance falls by group: today / braced / arm')
for g in sorted(cnt):
    t, b_, a = cnt[g]
    print(f'  {g}: {t} / {b_} / {a}' + ('  <- more than today' if a > t else ''))
big = defaultdict(lambda: [0, 0, 0])
for k, b in base.items():
    if b['group'] != 'big':
        continue
    st = b['script'].split(':')[0] if b['script'] != 'hisway' else 'hisway'
    for i, src in enumerate((base, br, now)):
        r = src.get(k)
        if r and r.get('fell') and r.get('cause') == 'balance':
            big[st][i] += 1
print('big by stance: ' + '; '.join(f'{s} {v[0]} / {v[1]} / {v[2]}' for s, v in sorted(big.items())))
