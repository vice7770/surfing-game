"""Of 100 surfers that push the water, how many are still up as time goes, today and with the cure: python3 -I curve2.py <prefix:least speed> …   (puR:7 puL:7 pmR:3.5 pmT:3.5 pmL:3.5)"""
import json, sys, glob, re, collections, statistics as st
def rd(prefix, arm):
    D = {}
    for f in glob.glob(f'runs/{prefix}{arm}[ab]*.jsonl'):
        m = re.fullmatch(rf'runs/{prefix}{arm}([ab])(\d+)\.jsonl', f)
        if not m or not re.search(r'^finished', open(f'logs/{prefix}{arm}{m[1]}{m[2]}.log').read(), re.M): continue
        for l in open(f):
            r = json.loads(l); p = r.get('plan')
            if r['kind'] == 'approach' and p and r['end'] != 'cut off' and 'climb' in r: D[(prefix, m[2], m[1], r['wave'], r['x'], p['dir'])] = r
    return D
up = lambda r, t: r['end'] != 'fell' or r['up'] >= t
A, B = {}, {}
arms = ('now', 'up')
if '|' in sys.argv[1]: arms = sys.argv.pop(1).split('|')
for a in sys.argv[1:]:
    pre, least = a.split(':'); X, Y = rd(pre, arms[0]), rd(pre, arms[1])
    ks = [k for k in X if k in Y and (lambda c: c[2] >= float(least) and (c[6] or 0) >= 1 and c[19] < .5)(X[k]['climb'][min(2, len(X[k]['climb']) - 1)])]
    m = lambda D: st.mean(min(D[k]['up'], 12) for k in ks); g = [(min(X[k]['up'], 12), min(Y[k]['up'], 12)) for k in ks]
    print(f"{pre}: {len(ks)} rides, {len({(k[1], k[3]) for k in ks})} waves, {len({k[1] for k in ks})} seas, mean {m(X):.2f} -> {m(Y):.2f}, longer {sum(b > a + .3 for a, b in g)}, shorter {sum(b < a - .3 for a, b in g)}")
    for k in ks: A[k], B[k] = X[k], Y[k]
T = range(13); n = len(A); g = [(min(A[k]['up'], 12), min(B[k]['up'], 12)) for k in A]
print('all', n, 'rides', len({(k[0][:2], k[1], k[3]) for k in A}), 'waves; mean', round(st.mean(a for a, b in g), 2), '->', round(st.mean(b for a, b in g), 2), 'longer', sum(b > a + .3 for a, b in g), 'shorter', sum(b < a - .3 for a, b in g))
print('s    ', *[f'{t:4d}' for t in T]); print('today', *[f"{100 * sum(up(r, min(t, 11.9)) for r in A.values()) / n:4.0f}" for t in T]); print('cure ', *[f"{100 * sum(up(r, min(t, 11.9)) for r in B.values()) / n:4.0f}" for t in T])
