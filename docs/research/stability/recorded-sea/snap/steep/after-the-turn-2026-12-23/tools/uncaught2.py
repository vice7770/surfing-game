"""How the surfers on waves that were never caught do, today and with the cure (push on): python3 -I uncaught2.py <arm a> <arm b> prefix:least …"""
import json, sys, os, statistics as st
a, b = sys.argv[1:3]; A, B = [], []
def rd(pre, arm):
    R = {}
    for f in sorted(os.listdir('runs')):
        import re
        m = re.fullmatch(pre + arm + r'([ab])(\d+)\.jsonl', f)
        if not m or not os.path.exists(f'logs/{f[:-6]}.log') or '\nfinished' not in open(f'logs/{f[:-6]}.log').read(): continue
        for l in open('runs/' + f):
            r = json.loads(l); p = r.get('plan')
            if r['kind'] == 'approach' and p and r['end'] != 'cut off' and 'climb' in r: R[(m[2], r['wave'], r['x'], p['dir'])] = r
    return R
for s in sys.argv[3:]:
    pre, least = s.split(':'); X, Y = rd(pre, a), rd(pre, b)
    for k in X.keys() & Y.keys():
        c = X[k]['climb'][min(2, len(X[k]['climb']) - 1)]
        if not (c[2] >= float(least) and (c[6] or 0) >= 1 and c[19] < .5): A.append(min(X[k]['up'], 12)); B.append(min(Y[k]['up'], 12))
print(len(A), 'rides on waves not caught, mean', round(st.mean(A), 2), '->', round(st.mean(B), 2), 'up after 2.5 s', sum(v > 2.5 for v in A), '->', sum(v > 2.5 for v in B))
