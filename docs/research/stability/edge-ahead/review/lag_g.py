"""Coordinator's own check of 3.8g's chain (from my lag_e.py): on the deep turns where the arm's edge acted before tS 2.0
(edOn=1), the first-on time, the cut's first > 5 deg, the lag from that cut to the board's roll and the body's bank 2 deg
lower than the reference's same ride, and the roll and moment (M = -side qRid) differences at tS 2.0 and 2.2, toward the steer."""
import json, sys, statistics as st
A, B = sys.argv[1], sys.argv[2]
def rows(d):
    R, Wm = {}, {}
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not (l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
            x = json.loads(l)
            if 'rid' in x: continue
            p = x['script'].split(':')
            if len(p) != 2 or p[0] not in ('compress', 'crouch') or p[1] not in ('left', 'right'): continue
            (R if x['kind'] == 'o' else Wm).setdefault((s, x['wave'], x['script']), {})[round(x['tS'], 4)] = x
    return R, Wm
(a, aw), (b, bw) = rows(A), rows(B)
on, c5, lagR, lagB, d = [], [], [], [], {('roll', 2.0): [], ('roll', 2.2): [], ('M', 2.0): [], ('M', 2.2): []}
n = 0
for k, ra in a.items():
    if k not in b: continue
    g = 1 if k[2].endswith('left') else -1
    ts = sorted(t for t in ra if t in b[k])
    first = next((t for t in ts if ra[t].get('edOn') == 1), None)
    if first is None or first >= 2.0: continue
    n += 1; on.append(first)
    tc = next((t for t in ts if (ra[t].get('edC') or 0) > 5), None)
    if tc is not None:
        c5.append(tc)
        tr = next((t for t in ts if t >= tc and g * (b[k][t]['roll'] - ra[t]['roll']) > 2), None)
        tb = next((t for t in ts if t >= tc and g * (b[k][t]['bank'] - ra[t]['bank']) > 2), None)
        if tr is not None: lagR.append(tr - tc)
        if tb is not None: lagB.append(tb - tc)
    for t in (2.0, 2.2):
        tt = min(ts, key=lambda x: abs(x - t))
        if abs(tt - t) < 0.01:
            d[('roll', t)].append(g * (ra[tt]['roll'] - b[k][tt]['roll']))
            if tt in aw.get(k, {}) and tt in bw.get(k, {}): d[('M', t)].append(-g * (aw[k][tt]['qRid'] - bw[k][tt]['qRid']))
q = lambda xs: f'median {st.median(xs):+.2f} (n {len(xs)}; q10-q90 {sorted(xs)[len(xs)//10]:+.2f} to {sorted(xs)[(9*len(xs))//10]:+.2f})' if xs else '-'
print(f'{A.split("/")[-1]} vs {B.split("/")[-1]}: acted before 2.0 on {n}; first on at tS {q(on)}; cut > 5 deg first at tS {q(c5)}')
print(f'  lag cut -> board roll 2 deg lower: {q(lagR)} s;  -> body bank 2 deg lower: {q(lagB)} s')
for (v, t), xs in d.items(): print(f'  {v} arm - ref at tS {t}: {q(xs)}')
