"""3.8f: split a grouped probe file into the stability report's layout, one directory per (group, variant, nudge), so
the report's own code labels it (REGISTRATION §2.2). Long-hold rows are cut at the 5 s marker (h5): f rows up to the
marker's frame, and a fall after it is a lasting ride at 5 s.
usage: python3 -I split.py <runs/<group>> <out root>    -> <out root>/<group>-<variant>[-e|-l]/{med,big}_s<seed>.jsonl"""
import json
import os
import sys
from collections import defaultdict

src, root = sys.argv[1], sys.argv[2]
group = os.path.basename(src.rstrip('/'))
TWIN_OF = {'bd05': 'braced', 'bd1': 'braced'}
for name in sorted(os.listdir(src)):
    if not name.endswith('.jsonl'):
        continue
    rows = [json.loads(l) for l in open(os.path.join(src, name))]
    if not any(r['kind'] == 'done' for r in rows):
        print('skip (not done):', name)
        continue
    control = next(r for r in rows if r['kind'] == 'control')
    built = next(r for r in rows if r['kind'] == 'built')
    variants = {r['name']: r for r in rows if r['kind'] == 'variant'}
    weights = {r['variant']: r for r in rows if r['kind'] == 'weights'}
    h5 = {(r['script'], r['wave']): r['t'] for r in rows if r['kind'] == 'h5'}
    out = defaultdict(list)  # key: (variant, nudge) -> rows
    def key(script):
        v, s = script.split('/', 1)
        s = s.rstrip('^')
        nudge = '-e' if s.endswith('~e') else '-l' if s.endswith('~l') else ''
        return v, nudge, s.split('~')[0]
    for r in rows:
        k = r['kind']
        if k in ('f', 'o', 'stand', 'summary') and r.get('script'):
            v, nudge, base = key(r['script'])
            if base == 'twin':
                continue
            if k == 'f' and (r['script'], r['wave']) in h5 and r['t'] > h5[(r['script'], r['wave'])] + 1e-9:
                continue
            if k == 'o':
                continue
            rr = dict(r, script=base)
            if k == 'summary' and r['fell'] is not None and (r['script'], r['wave']) in h5 and r['fell'] > h5[(r['script'], r['wave'])] + 1e-9:
                rr.update(fell=None, fellAfterStand=None, cause=None, fellLong=r['fellAfterStand'])
            out[(v, nudge)].append(rr)
    twins = defaultdict(list)
    for r in rows:
        if r['kind'] == 'tw':
            twins[r['script'].split('/')[0]].append(dict(r, script='twin'))
    for (v, nudge), rs in out.items():
        d = os.path.join(root, f'{group}-{v}{nudge}')
        os.makedirs(d, exist_ok=True)
        tw = twins.get(v) or twins.get(TWIN_OF.get(v, v)) or twins.get('today')
        head = [dict(control, search=variants[v]['search'], variant=v, nudge=nudge), dict(built, switches=variants[v]['switches'])]
        if v in weights:
            head.append(weights[v])
        done = next(r for r in rows if r['kind'] == 'done')
        with open(os.path.join(d, name), 'w') as f:
            for r in head + tw + rs + [done]:
                f.write(json.dumps(r) + '\n')
    print(name, 'variants', sorted(set(out)))
