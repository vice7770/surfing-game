"""3.9n: the stability side of K against T on one bench, from the labels (`rides.jsonl`), each ride counted once
(REGISTRATION.md §4).

usage: [SEEDS=1,2,3] python3 -I ksum.py <bench dir> <base> <arm> [--from 2.0]

Rides matched by id and the same standSea. Prints:
- the falls (every script) and the balance falls, base and arm, split by the time after the stand: < 1.0, 1.0-2.0, >= 2.0;
- S1's Compress turns (`compress:left|right|rev|revR`, `hisway:left|right|rev|revR`), balance falls, split the same way;
- CLAUDE.md's rule ride by ride: (a) lasted with the base, falls with the arm; (b) a balance fall 0.25 s or more sooner;
  (c) the lowest reserve (`lowest`) down by more than 0.10. Each ride once, with every condition it meets named; per stance;
- the gains the other way (fell with the base, lasts with the arm; the lowest reserve up by more than 0.10);
- with --from t: the same counts for the falls at or after t only (C-K2 failed: K is read from tS >= 2).
"""
import collections
import json
import os
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
bench, base, arm = sys.argv[1:4]
FROM = float(sys.argv[sys.argv.index('--from') + 1]) if '--from' in sys.argv else None
TURNS = ('compress:left', 'compress:right', 'compress:rev', 'compress:revR', 'hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR')


def load(v):
    out = {}
    for line in open(f'{bench}/{v}/rides.jsonl'):
        r = json.loads(line)
        if r.get('seed') in SEEDS and r.get('stood'):
            out[r['id']] = r
    return out


B, A = load(base), load(arm)
keys = [k for k in A if k in B and A[k]['standSea'] == B[k]['standSea']]
print(f'# {bench}: {arm} against {base}, seeds {SEEDS}: {len(keys)} matched rides (arm {len(A)}, base {len(B)} standing)')


def stance(k):
    s = k.split(':', 3)[3]
    return 'compress' if s.startswith('hisway') else s.split(':')[0]


def band(t):
    return '<1.0' if t < 1.0 else '1.0-2.0' if t < 2.0 else '>=2.0'


for label, sel in (('every script', lambda k: True), ('Compress turns (S1)', lambda k: k.split(':', 3)[3] in TURNS)):
    for V, name in ((B, base), (A, arm)):
        c = collections.Counter()
        n = 0
        for k in keys:
            if not sel(k):
                continue
            n += 1
            r = V[k]
            if r['fell']:
                c['falls ' + band(r['fellAt'])] += 1
                if r['cause'] == 'balance':
                    c['balance ' + band(r['fellAt'])] += 1
                    c['balance'] += 1
                c['falls'] += 1
        print(f'- {label}, {name} ({n} rides): falls {c["falls"]} (<1.0 {c["falls <1.0"]}, 1.0-2.0 {c["falls 1.0-2.0"]}, >=2.0 {c["falls >=2.0"]}); '
              f'balance {c["balance"]} (<1.0 {c["balance <1.0"]}, 1.0-2.0 {c["balance 1.0-2.0"]}, >=2.0 {c["balance >=2.0"]})')

rows = {}
gain = {}
for k in keys:
    a, b = A[k], B[k]
    if FROM is not None and a['fell'] and a['fellAt'] < FROM:
        continue
    why = []
    if not b['fell'] and not b['cut'] and a['fell']:
        why.append(f'lasted -> falls {a["fellAt"]:.2f} {a["cause"]}')
    if a['fell'] and b['fell'] and a['cause'] == 'balance' and a['fellAt'] <= b['fellAt'] - 0.25 + 1e-9:
        why.append(f'balance {b["fellAt"]:.2f} -> {a["fellAt"]:.2f}')
    if a['lowest'] is not None and b['lowest'] is not None and a['lowest'] < b['lowest'] - 0.10:
        why.append(f'lowest {b["lowest"]:.3f} -> {a["lowest"]:.3f}')
    if why:
        rows[k] = why
    g = []
    if b['fell'] and not a['fell'] and not a['cut']:
        g.append(f'fell {b["fellAt"]:.2f} {b["cause"]} -> lasts')
    if a['lowest'] is not None and b['lowest'] is not None and a['lowest'] > b['lowest'] + 0.10:
        g.append(f'lowest {b["lowest"]:.3f} -> {a["lowest"]:.3f}')
    if g:
        gain[k] = g
tag = '' if FROM is None else f' (arm falls before tS {FROM} set apart)'
per = collections.Counter(stance(k) for k in rows)
cond = collections.Counter(w.split(' ')[0] for v in rows.values() for w in v)
print(f'\n## CLAUDE.md regressions{tag}: {len(rows)} rides ({dict(per)}); conditions met {dict(cond)}')
for k in sorted(rows):
    print(f'  - {k}: ' + '; '.join(rows[k]))
gper = collections.Counter(stance(k) for k in gain)
print(f'\n## The other way: {len(gain)} rides ({dict(gper)})')
for k in sorted(gain):
    print(f'  - {k}: ' + '; '.join(gain[k]))
