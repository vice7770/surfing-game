"""The load under the feet while the knees fold and the stick is over: Compress against Crouch, the same surfers on the same caught waves.
python3 -I fold.py files…"""
import json, re, sys, collections, statistics as st
def caught(r):
    c = r['climb'][min(2, len(r['climb']) - 1)]
    return c[2] >= 7 and (c[6] or 0) >= 1 and c[19] < .5
P = collections.defaultdict(dict)
for f in sys.argv[1:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off' or r['face'] != 'now' or r['plan'].get('stance') == 'tall' or not caught(r): continue
        P[(f, r['wave'], r['x'], r['plan']['dir'])][r['plan'].get('stance') or 'R2'] = r
Q = [v for v in P.values() if len(v) == 2]
for t in range(3, 13):
    a = [(v['R2']['climb'][t], v['L2']['climb'][t]) for v in Q if min(len(v['R2']['climb']), len(v['L2']['climb'])) > t]
    m = lambda i, j: st.median(abs(x[i][j]) for x in a)
    print(f"{t / 10:.1f} s after the stand: load Compress {st.median(x[0][15] for x in a):.2f}, Crouch {st.median(x[1][15] for x in a):.2f} body weights; feet {1000 * m(0, 14):.0f} and {1000 * m(1, 14):.0f} mm out ({len(a)} pairs)")
