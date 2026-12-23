"""When to press and let go of R2 around a turn begun 1.0 s after the stand, L2 held from 0.2 s: python3 -I pressread.py files…"""
import json, sys, collections, statistics as st
A = collections.defaultdict(dict)
for f in sys.argv[1:]:
    for l in open(f):
        if '"approach"' not in l: continue
        try: r = json.loads(l)
        except Exception: continue
        p = r.get('plan')
        if not p or 'climb' not in r or r.get('end') == 'cut off' or r.get('up') is None: continue
        sp = p['presses']; name = 'L2 alone' if not sp else (f"R2 {sp[0][0]} to {sp[0][1]}" if sp[0][1] < 50 else f"R2 from {sp[0][0]} on")
        A[(f.split('/')[-1], r['wave'], r['x'], p['dir'])][name] = r
T = (1.5, 2.5, 4, 5)
def caught(v):
    r = v.get('L2 alone') or next(iter(v.values()))
    return len(r['climb']) > 2 and r['climb'][2][2] >= 7 and r['climb'][2][6] >= 1
S = {k: v for k, v in A.items() if caught(v) and 'L2 alone' in v}
names = ['L2 alone'] + sorted({a for v in S.values() for a in v if a != 'L2 alone'}, key=lambda a: ('on' in a, float(a.split()[-1]) if 'on' not in a else float(a.split()[2])))
print(len(S), 'turns of', len({k[:3] for k in S}), 'surfers on', len({k[:2] for k in S}), 'waves')
at = lambda r, t, c: r['climb'][round(t * 10)][c] if len(r['climb']) > round(t * 10) else None
for a in names:
    P = {k: v for k, v in S.items() if a in v}
    s = [k for k, v in P.items() if v[a]['up'] >= 4 > v['L2 alone']['up']]; l = [k for k, v in P.items() if v['L2 alone']['up'] >= 4 > v[a]['up']]
    turn = []
    for t in (2.0, 2.5, 3.0):
        d = [abs(at(v[a], t, 0)) - abs(at(v['L2 alone'], t, 0)) for v in P.values() if v[a]['up'] > t and v['L2 alone']['up'] > t and at(v[a], t, 0) is not None and at(v['L2 alone'], t, 0) is not None]
        turn.append(f"{st.median(d):+.1f}" if d else '-')
    least = [min(x[15] for x in v[a]['climb'][11:20]) for v in P.values() if len(v[a]['climb']) > 20]
    print(f"  {a:18s} n {len(P)} up at 1.5/2.5/4/5 s " + '/'.join(str(sum(v[a]['up'] >= t for v in P.values())) for t in T) + f" | at 4 s against L2 alone +{len(s)} on {len({k[:2] for k in s})} waves, -{len(l)} on {len({k[:2] for k in l})} | nose at 2/2.5/3 s " + '/'.join(turn) + f" | least push 1.1 to 2 s {st.median(least):.2f}" if least else '')
