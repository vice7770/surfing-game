"""The light moment: the least load on the feet and how far out they press, 0.8 to 1.8 s after the stand, caught waves. python3 -I light.py <stance> files…"""
import json, re, sys, collections, statistics as st
S = sys.argv[1]
def caught(r):
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
B = collections.defaultdict(dict)
for f in sys.argv[2:]:
    s = int(re.search(r'(\d+)\.jsonl', f).group(1))
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or (p.get('stance') or 'R2') != S or p['t0'] != .2 or p.get('from', .2) != .2 or p.get('t1') or p.get('trim') or p.get('sticks'): continue
        B[(s, r['wave'], r['x'], p['dir'])].setdefault(r['face'], r)
Q = {k: v for k, v in B.items() if 'now' in v and caught(v['now'])}
arms = [a for a in ('now', 'low, path only', 'wetter', 'wetter, path only') if any(a in v for v in Q.values())]
Q = {k: v for k, v in Q.items() if all(a in v for a in arms)}
print(S, len(Q), 'turns')
q = lambda x, p: sorted(x)[min(len(x) - 1, int(p * len(x)))]
for a in arms:
    lo, at, ft, sh = [], [], [], []
    for k, v in Q.items():
        C = v[a]['climb']; W = [(c[15], i / 10, abs(c[14])) for i, c in enumerate(C) if .8 <= i / 10 <= 1.8 and (v[a]['end'] != 'fell' or v[a]['up'] - i / 10 > .15)]
        if len(W) < 4: continue
        m = min(W); lo.append(m[0]); at.append(m[1]); ft.append(max(w[2] for w in W)); sh.append(sum(w[2] >= .124 for w in W) / len(W))
    print(f"  {a:20s} n {len(lo):3d}  least load, quarter/middle/three quarters {q(lo,.25):.2f} {st.median(lo):.2f} {q(lo,.75):.2f} at {st.median(at):.1f} s | under 0.75: {sum(x<.75 for x in lo):3d} | feet furthest out {1000*st.median(ft):.0f} mm, at 124 mm or more in {sum(x>=.124 for x in ft)} turns, {100*st.mean(sh):.0f} % of the time")
