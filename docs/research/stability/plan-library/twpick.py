#!/usr/bin/env python3
"""3.6y Part 3's test wave (README §0.7): each of its four Compress turns takes the kept plan of its nearest case among
the 36 (the registered 24 features, z-scored with the 36's means and deviations from part3.json), from its own no-plan
sense row (<scratch>/36y/tw/off/). Writes <scratch>/36y/tw/plans/<tw>_<side>.json ({script: values}).

    python3 -I twpick.py <scratch>
"""
import json, math, os, sys
S = sys.argv[1]; U = f'{S}/36y'
P = json.load(open(f'{U}/part3.json')); L = json.load(open(f'{U}/library.json'))['library']
F, mu, sd = P['features'], P['z']['mean'], P['z']['sd']
C = {c['id']: c for c in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results/cases.json')))['cases']}
def feats(o):
    f = {f'sense[{k}]': v for k, v in enumerate(o['sense'])}
    for k in ('speed', 'depth', 'rail', 'tilt', 'face'): f[k] = o[k]
    for k, v in enumerate(o['est']): f[f'est[{k}]'] = v
    return [(f[k] - mu[k]) / sd[k] for k in F]
Z = {}
for c in C:
    s, w, sc = c.split(':')[1][1:], c.split(':')[2][1:], c.split(':', 3)[3]
    for l in open(f'{U}/matrix/s{s}w{w}.jsonl'):
        if l.startswith('{"kind":"sense"') and '"rid"' not in l:
            o = json.loads(l)
            if o['script'] == sc: Z[c] = feats(o)
os.makedirs(f'{U}/tw/plans', exist_ok=True)
for tw in ('catch', 'ride'):
    for side in ('left', 'right'):
        o = [json.loads(l) for l in open(f'{U}/tw/off/tw-{tw}_compress_{side}.jsonl') if l.startswith('{"kind":"sense"')][0]
        z = feats(o)
        cands = [c for c in L if L[c]['kept']]
        best = min(cands, key=lambda c: (math.dist(z, Z[c]), C[c]['n']))
        json.dump({f'compress:{side}': L[best]['values']}, open(f'{U}/tw/plans/{tw}_{side}.json', 'w'))
        print(f'tw-{tw}:compress:{side}: tick tS {o["tS"]:.4f}; nearest kept case #{C[best]["n"]} {best} at {math.dist(z, Z[best]):.2f} '
              f'(nearest of all 36: {min(Z, key=lambda c: (math.dist(z, Z[c]), C[c]["n"]))})')
