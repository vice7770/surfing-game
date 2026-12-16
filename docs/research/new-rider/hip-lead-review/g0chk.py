"""Coordinator's own paired read of 3.9l's sweep (b1, seed 1, Compress left/right turns, stick at tS 1.0 = frame 60): each
cell - A0, the heading change toward the steer at +0.3/+0.5/+0.75 s and the wrong-way minimum through +0.5 s (min over the
frames of the heading change toward the steer). A turn counts at a sample only if f.ph is standing on every frame from the
stick to that sample in BOTH arms. usage: g0chk.py <runs/sw dir> <cell> [<cell> ...]"""
import json, os, sys, statistics as st, collections
root = sys.argv[1]
def load(v):
    O = collections.defaultdict(dict); F = collections.defaultdict(dict)
    for l in open(os.path.join(root, v, 'big_s1.jsonl')):
        if '"compress:left"' not in l and '"compress:right"' not in l: continue
        r = json.loads(l)
        if r.get('kind') not in ('o', 'f') or 'wave' not in r or 'tS' not in r: continue
        k = (r['wave'], r['script']); i = round(r['tS'] * 60)
        (O if r['kind'] == 'o' else F)[k][i] = r
    return O, F
def wrap(a):
    while a > 180: a -= 360
    while a < -180: a += 360
    return a
def turn(arm, k, last):
    O, F = arm
    if any((F[k].get(i) or {}).get('ph') != 'standing' for i in range(60, last + 1)): return None
    sg = 1 if k[1].endswith('left') else -1
    h0 = O[k].get(60, {}).get('hdg')
    if h0 is None: return None
    return [sg * wrap(O[k][i]['hdg'] - h0) if O[k].get(i) else None for i in range(60, last + 1)]
A0 = load('A0')
for cell in sys.argv[2:]:
    E = load(cell); out = []
    for name, dt in (('H(+0.3)', 18), ('H(+0.5)', 30), ('H(+0.75)', 45)):
        d = []
        for k in A0[0]:
            a, e = turn(A0, k, 60 + dt), turn(E, k, 60 + dt)
            if a and e and a[-1] is not None and e[-1] is not None: d.append(e[-1] - a[-1])
        out.append(f"{name} {st.median(d):+.1f} ({sum(x > 0 for x in d)}/{len(d)})" if d else f"{name} -")
    d = []
    for k in A0[0]:
        a, e = turn(A0, k, 90), turn(E, k, 90)
        if a and e and None not in a and None not in e: d.append(min(e) - min(a))
    out.append(f"wrong-way min {st.median(d):+.1f} (n {len(d)})" if d else "wrong-way min -")
    print(f"{cell}: " + '; '.join(out))
