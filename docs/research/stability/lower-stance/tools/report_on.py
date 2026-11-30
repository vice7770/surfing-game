"""3.8a: the switch-on full report against the baseline: groups, rule 9's line 4, every regression with its ride's facts.

usage: report_on.py <run dir> <baseline-full.json>
"""
import json
import sys
from collections import defaultdict

run, base_path = sys.argv[1:3]
now = {json.loads(l)['id']: json.loads(l) for l in open(f'{run}/rides.jsonl') if l.strip()}
base = {r['id']: r for r in json.load(open(base_path))['rides']}


def group_of(r):
    s = r['script']
    if r['group'] in ('tw-catch', 'tw-ride'):
        st = 'hisway' if s == 'hisway' else s.split(':')[0]
        return f"{r['group']} {st}"
    if s == 'hisway':
        return f"{r['group']} hisway"
    return f"{r['group']} {s.split(':')[0]}"


cnt = defaultdict(lambda: [0, 0, 0, 0])  # balance now, balance base, lasts now, lasts base
for k, b in base.items():
    c = now.get(k)
    g = group_of(b)
    cnt[g][1] += 1 if b['fell'] and b['cause'] == 'balance' else 0
    cnt[g][3] += 1 if b['stood'] and not b['fell'] and not b['cut'] else 0
    if c:
        cnt[g][0] += 1 if c['fell'] and c['cause'] == 'balance' else 0
        cnt[g][2] += 1 if c['stood'] and not c['fell'] and not c['cut'] else 0
print('| group | balance falls now / baseline | lasting now / baseline |')
print('| --- | --- | --- |')
worse = []
for g in sorted(cnt):
    a, b, c, d = cnt[g]
    print(f'| {g} | {a} / {b} | {c} / {d} |')
    if a > b:
        worse.append(g)
print(f'\nline 4 on the fine groups (no group more balance falls than today): {"PASS" if not worse else "miss: " + ", ".join(worse)}')
coarse = defaultdict(lambda: [0, 0])
for g, v in cnt.items():
    coarse[g.split(' ')[0]][0] += v[0]
    coarse[g.split(' ')[0]][1] += v[1]
print('report groups (balance now / baseline):', {g: tuple(v) for g, v in sorted(coarse.items())},
      '-> line 4 on the report groups:', 'PASS' if all(v[0] <= v[1] for v in coarse.values()) else 'miss')
txt = open(f'{run}/report.md').read()
i = txt.find('**Regressions:')
print('\n' + txt[i:i + 6000] if i >= 0 else 'no comparison')
