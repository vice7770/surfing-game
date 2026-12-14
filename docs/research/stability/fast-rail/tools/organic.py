"""3.9v phase 2: the full report's Canyon rides, switch off against on, ride by ride, beside the baseline.

python3 -I organic.py <off out dir> <on out dir> <baseline-full.json>

For each ride (big and med, seeds 1-3, every script that stood): the baseline's, off's and on's fall time and lowest
reserve (as the report measures them: the least `res` of the standing frames to the fall or the hold), the first frame
where on leaves off (tS and vW there), and the most vW each reached. Then the rides that the report's rules would call a
regression for on against the baseline, and for off.
"""
import json
import sys
from collections import defaultdict

off_dir, on_dir, base_path = sys.argv[1:4]
HOLD, LATER, DROP = 5, 0.25, 0.1


def load(path):
    summ, frames = {}, defaultdict(list)
    for line in open(path):
        if line.startswith('{"kind":"summary"'):
            d = json.loads(line)
            if d.get('script') != 'twin':
                summ[(d['script'], d['wave'])] = d
        elif line.startswith('{"kind":"f"'):
            d = json.loads(line)
            frames[(d['script'], d['wave'])].append((line, d))
    return summ, frames


def ride(s, fr):
    if s is None or s.get('stand') is None:
        return None
    fell = s.get('fellAfterStand')
    standing = [d for _, d in fr if isinstance(d.get('res'), (int, float))]
    return {'fell': fell, 'sep': s.get('cause'), 'lowest': round(min(d['res'] for d in standing), 4) if standing else None,
            'vWmax': max((d.get('vW') or 0) for _, d in fr) if fr else None}


base = {r['id']: r for r in json.load(open(base_path))['rides']}
rows = []
for group, seeds in [('big', [1, 2, 3]), ('med', [1, 2, 3])]:
    for seed in seeds:
        so, fo = load(f'{off_dir}/{group}_s{seed}.jsonl')
        sn, fn = load(f'{on_dir}/{group}_s{seed}.jsonl')
        for key in sorted(set(so) | set(sn), key=lambda k: (k[1], k[0])):
            o, n = ride(so.get(key), fo.get(key, [])), ride(sn.get(key), fn.get(key, []))
            if o is None and n is None:
                continue
            a, b = fo.get(key, []), fn.get(key, [])
            first = next((i for i in range(min(len(a), len(b))) if a[i][0] != b[i][0]), None)
            if first is None and len(a) != len(b):
                first = min(len(a), len(b))
            rid = f'{group}:s{seed}:w{key[1]}:{key[0]}'
            rows.append({'id': rid, 'base': base.get(rid), 'off': o, 'on': n,
                         'leaves': None if first is None else {'tS': (a[first][1] if first < len(a) else b[first][1]).get('tS'),
                                                               'vW': (a[first][1] if first < len(a) else b[first][1]).get('vW')}})


def regressions(cur, b):
    out = []
    if b is None or cur is None:
        return out
    lasted = b['stood'] and not b['fell'] and not b['cut']
    if lasted and cur['fell'] is not None:
        out.append(f"lasted 5 s in the baseline, now falls at +{cur['fell']:.2f} s ({cur['sep']})")
    if b['lowest'] is not None and cur['lowest'] is not None and cur['lowest'] < b['lowest'] - DROP:
        out.append(f"lowest reserve {cur['lowest']:.3f}, baseline {b['lowest']:.3f}")
    if b['fell'] and cur['fell'] is not None and cur['fell'] < b['fellAt'] - LATER:
        out.append(f"falls sooner, +{cur['fell']:.2f} s against +{b['fellAt']:.2f} s ({cur['sep']}; the report's cause may differ)")
    return out


changed = [r for r in rows if r['leaves'] is not None]
print(f'{len(rows)} Canyon rides; on leaves off in {len(changed)}; in the others every frame is equal')
for r in changed:
    print(json.dumps({'id': r['id'], 'leaves': r['leaves'], 'off': r['off'], 'on': r['on'],
                      'base': None if r['base'] is None else {k: r['base'][k] for k in ('fell', 'fellAt', 'cause', 'lowest')}}))
print('the slowest first departure: vW', min((r['leaves']['vW'] for r in changed if r['leaves']['vW'] is not None), default=None))
for which in ('off', 'on'):
    regs = [(r['id'], x) for r in rows for x in regressions(r[which], r['base'])]
    print(f'{which}: {len(regs)} by the rules against the baseline')
    for rid, x in regs:
        print(f'  {rid}: {x}')
