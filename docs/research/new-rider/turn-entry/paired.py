"""Paired A2 − A0 (same seed, wave, script) on b1 Compress turns: body lean, rail, heading and M toward the steer."""
import json, sys, collections, statistics as st
def load(v):
    R = collections.defaultdict(dict)
    for s in (1, 2, 3):
        for l in open(f'{sys.argv[1]}/{v}/big_s{s}.jsonl'):
            d = json.loads(l)
            if d['kind'] != 'o' or not d['script'].startswith('compress:') or d['script'].endswith('straight'): continue
            R[(s, d['wave'], d['script'])][round(d['tS'] * 60)] = d
    return R
a0, a2 = load('A0'), load('A2')
for dt in (18, 30, 45, 60):
    out = collections.defaultdict(list)
    for k in a0:
        if k not in a2: continue
        s = 1 if k[2].endswith('left') else -1
        if 60 + dt not in a0[k] or 60 + dt not in a2[k] or 60 not in a0[k] or 60 not in a2[k]: continue
        for f, sg in (('bank', 1), ('rail', 1), ('rRider', -1)):
            out[f].append(sg * s * (a2[k][60 + dt][f] - a0[k][60 + dt][f]))
        h = lambda R: s * (((R[60 + dt]['hdg'] - R[60]['hdg']) + 180) % 360 - 180)
        out['H'].append(h(a2[k]) - h(a0[k]))
    print(f'+{dt/60:.2f} s', {f: f'{st.median(v):+.1f} ({sum(x > 0 for x in v)}/{len(v)} up)' for f, v in out.items()})
