"""3.9l part 2: the flick (REGISTRATION.md §8), per bench, each arm against its base arm, on the rides where E1 acts:
the Compress rides with a steer onset at tS 1.0 (`compress:left|right|rev|revR`, `hisway:left|right|rev|revR`), matched
(same seed, wave, script, standSea). Side: +1 for `left`/`rev`, -1 for `right`/`revR` (the first steer). Tick 60 = tS 1.0.
- **wrong-way min:** min over ticks 61 ... 90 of H = side * wrap(o.hdg - o.hdg(tS 1.0)), on rides standing through +0.5 s
  in both; paired median (arm - base), the arm's and the base's medians;
- **wrong-way time:** the first tick after 60 at which H is back to >= 0 after it went below 0 (0 if it never went below);
  s after the stick; rides standing until then in both; 'not back by +1.0 s' (or fallen first) counted apart; paired median;
- **peak wrong-way yaw:** min over ticks 61 ... 90 of side * f.yaw (deg/s), paired median.
usage: [SEEDS=1,2,3] python3 -I flick.py <bench dir> <base> <arm>"""
import json, os, sys, statistics as st, collections
SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
bench, base, arm = sys.argv[1:4]
OK = ('compress:left', 'compress:right', 'compress:rev', 'compress:revR', 'hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR')
W = lambda d: (d + 180) % 360 - 180
def load(v):
    O = collections.defaultdict(dict); F = collections.defaultdict(dict); sea = {}
    for s in SEEDS:
        p = f'{bench}/{v}/big_s{s}.jsonl'
        if not os.path.exists(p): continue
        for l in open(p):
            if l.startswith('{"kind":"o"') or l.startswith('{"kind":"f"'):
                if not any(f'"{x}"' in l for x in OK): continue
                r = json.loads(l)
                (O if r['kind'] == 'o' else F)[(s, r['wave'], r['script'])][round(r['tS'] * 60)] = r
            elif l.startswith('{"kind":"summary"'):
                r = json.loads(l)
                if r['script'] in OK: sea[(s, r['wave'], r['script'])] = r.get('standSea')
    return O, F, sea
def side(k): return 1 if k[2].endswith(':left') or k[2].endswith(':rev') else -1
def stand(F, k, a, b): return all(F[k].get(i) is not None and F[k][i]['ph'] == 'standing' for i in range(a, b + 1))
def m(V, k):
    O, F, _ = V; s = side(k); out = {}
    if 60 not in O[k] or not stand(F, k, 60, 60): return out
    h0 = O[k][60]['hdg']
    H = lambda i: s * W(O[k][i]['hdg'] - h0)
    if stand(F, k, 60, 90) and all(i in O[k] for i in range(61, 91)):
        out['min'] = min(H(i) for i in range(61, 91)); out['yaw'] = min(s * F[k][i]['yaw'] for i in range(61, 91))
    went = False; back = None
    for i in range(61, 121):
        if i not in O[k] or not stand(F, k, i, i): break
        h = H(i)
        if h < 0: went = True
        elif went: back = (i - 60) / 60; break
    if back is None and not went and stand(F, k, 60, 61): back = 0.0
    out['back'] = back
    return out
A, B = load(arm), load(base)
keys = [k for k in A[2] if k in B[2] and A[2][k] is not None and A[2][k] == B[2][k]]
pm, py, pb, am, bm, ab, bb = [], [], [], [], [], [], []; na = nb = 0
for k in keys:
    a, b = m(A, k), m(B, k)
    if 'min' in a and 'min' in b: pm.append(a['min'] - b['min']); py.append(a['yaw'] - b['yaw']); am.append(a['min']); bm.append(b['min'])
    if a.get('back') is None: na += 1
    if b.get('back') is None: nb += 1
    if a.get('back') is not None and b.get('back') is not None: pb.append(a['back'] - b['back']); ab.append(a['back']); bb.append(b['back'])
md = lambda x: f'{st.median(x):+.2f}' if x else '-'
print(f'{bench}: {arm} against {base}, {len(keys)} matched rides with an onset')
print(f'  wrong-way min (deg): arm {md(am)}, base {md(bm)}, paired {md(pm)} ({sum(x < 0 for x in pm)} deeper / {len(pm)})')
print(f'  peak wrong-way yaw (deg/s): paired {md(py)} ({sum(x < 0 for x in py)} deeper / {len(py)})')
print(f'  wrong-way time (s): arm {md(ab)}, base {md(bb)}, paired {md(pb)} ({sum(x > 0 for x in pb)} longer / {len(pb)}); not back by +1.0 s or fallen first: arm {na}, base {nb}')
