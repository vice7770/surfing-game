"""Coordinator's own check of 3.8e's chain: on the deep turns where the edge acted while the stick was held (edOn=1 before
tS 2.0), the lag from the cut (edC first > 5 deg) to the board (|roll_arm - roll_ref| toward the steer first > 2 deg) and to
the body (bank), paired with the same ride without the edge. Also the roll difference at tS 2.0 (the release) and 2.2."""
import json, sys, statistics as st
A, B = sys.argv[1], sys.argv[2]
def rows(d):
    R = {}
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            x = json.loads(l)
            if 'rid' in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
            R.setdefault((s, x['wave'], x['script']), {})[round(x['tS'], 4)] = x
    return R
a, b = rows(A), rows(B)
lagR, lagB, r20, r22, cut20, n = [], [], [], [], [], 0
for k, ra in a.items():
    if k not in b: continue
    g = 1 if k[2].endswith('left') else -1
    ts = sorted(t for t in ra if t in b[k])
    if not any(ra[t].get('edOn') == 1 and t < 2.0 for t in ts): continue
    n += 1
    tc = next((t for t in ts if (ra[t].get('edC') or 0) > 5), None)
    if tc is None: continue
    tr = next((t for t in ts if t >= tc and g * (b[k][t]['roll'] - ra[t]['roll']) > 2), None)
    tb = next((t for t in ts if t >= tc and g * (b[k][t]['bank'] - ra[t]['bank']) > 2), None)
    if tr is not None: lagR.append(tr - tc)
    if tb is not None: lagB.append(tb - tc)
    cut20.append(tc)
    for t, L in ((2.0, r20), (2.2, r22)):
        tt = min(ts, key=lambda x: abs(x - t))
        if abs(tt - t) < 0.01: L.append(g * (ra[tt]['roll'] - b[k][tt]['roll']))
q = lambda xs: f'median {st.median(xs):+.2f} (n {len(xs)}; q10-q90 {sorted(xs)[len(xs)//10]:+.2f} to {sorted(xs)[(9*len(xs))//10]:+.2f})' if xs else '-'
print(f'{A.split("/")[-1]} vs {B.split("/")[-1]}: acted before 2.0 on {n}; cut > 5 deg first at tS {q(cut20)}')
print(f'  lag cut -> board roll 2 deg lower: {q(lagR)} s;  -> body bank 2 deg lower: {q(lagB)} s')
print(f'  roll arm - ref toward the steer at tS 2.0: {q(r20)} deg; at 2.2: {q(r22)} deg')
