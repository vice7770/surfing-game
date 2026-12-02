"""Coordinator's check of 3.8j's speed gain: dry (and on) against braced on the 2 s turn, vS (o row) and vW (f row) at REL+0.5
and REL+1.5, paired over rides up at that time in both: mean and median; S rides (braced's slow-end group) and every turn
up at the release."""
import json, collections, statistics as st
exec(open('r38j.py').read().split("print('== 1.")[0])
def loadf(arm):
    F = collections.defaultdict(list)
    for s in (1, 2, 3):
        for l in open(f'{R}/b2/{arm}/big_s{s}.jsonl'):
            if l.startswith('{"kind":"f"'):
                x = json.loads(l)
                if 'rid' not in x: F[f'big:s{s}:w{x["wave"]}:{x["script"]}'].append(x)
    return F
rel = 3.0
LB, KB = load('b2', 'braced'); OB = KB['o']; FB = loadf('braced')
Sg = []
for k, rs in OB.items():
    r = LB.get(k)
    if not r or not turn(k) or not up(r, rel) or ':s1:w9:' in k: continue
    e = next((x for x in rs if x['tS'] > rel + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt']) and x['vS'] < 4), None)
    if e and bal(r) and r['fellAt'] > e['tS']: Sg.append(k)
allturns = [k for k in LB if turn(k) and up(LB[k], rel)]
for arm in ('on', 'dry'):
    L, K = load('b2', arm); O = K['o']; F = loadf(arm)
    for name, keys in (('S', Sg), ('every turn', allturns)):
        for t in (rel + 0.5, rel + 1.5):
            dv, dw = [], []
            for k in keys:
                if k in L and up(L[k], t) and up(LB[k], t):
                    a, b = at(OB.get(k, []), t), at(O.get(k, []), t)
                    if a and b: dv.append(b['vS'] - a['vS'])
                    fa, fb = at(FB.get(k, []), t), at(F.get(k, []), t)
                    if fa and fb: dw.append(fb['vW'] - fa['vW'])
            if dv: print(f'{arm:4s} {name:10s} t {t}: vS mean {st.mean(dv):+.2f} median {st.median(dv):+.2f} (n {len(dv)}) | vW mean {st.mean(dw):+.2f} median {st.median(dw):+.2f} (n {len(dw)})')
