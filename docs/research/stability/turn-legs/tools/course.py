"""course.py <A> <B> <hands,hands,...> <from s> <to s> <file.jsonl> ...: the middle surfer of each kind of hands every 0.1 s after the stand, A | B, over the pairs in which both still stand at that moment: the push under the feet in body weights, the legs'
fold in cm, the lean in deg, how much of their reach the feet have left (`rawMargin`), and how many of the pairs have it below 0.02."""
import json, os, re, sys
from collections import defaultdict
from statistics import median
A, B, HANDS = sys.argv[1:4]; T0, T1 = map(float, sys.argv[4:6]); F = defaultdict(dict)
for f in sys.argv[6:]:
    sea = re.match(r'[a-z]+_s\d+', os.path.basename(f))[0]
    for l in open(f):
        if not l.startswith('{"kind":"f"'): continue
        d = json.loads(l); s, w, h, a = d['script'].split(':'); t = round(d['tS'] * 60)
        if a in (A, B) and h in HANDS.split(',') and d['at'] and 'ld' in d and t % 6 == 0 and T0 - .01 <= d['tS'] <= T1 + .01: F[h, a][sea, d['wave'], s, w, t] = (d['ld'], 100 * d['fd'], abs(d['b']), d['rm'])
for h in HANDS.split(','):
    print(f'\n{h}: {A} | {B}\n t     pairs         push         fold         lean         left      at the edge')
    a, b = F[h, A], F[h, B]
    for t in range(round(T0 * 60), round(T1 * 60) + 1, 6):
        K = [k for k in a if k[4] == t and k in b]
        if not K: continue
        m = lambda i, d: f'{median(a[k][i] for k in K):.{d}f}|{median(b[k][i] for k in K):.{d}f}'
        print(f"{t / 60:4.1f} {len(K):6d} {m(0, 2):>12s} {m(1, 1):>12s} {m(2, 1):>12s} {m(3, 2):>12s} {sum(a[k][3] < .02 for k in K):6d}|{sum(b[k][3] < .02 for k in K)}")
