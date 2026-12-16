"""pulsecount.py <seas> <t> <label=base root/arm,pump root/arm>...: rides up at the let-go in both the ride with the pulse and the same ride without; who falls within 1.2 s of it"""
import json, sys, statistics as st
seas, t0 = sys.argv[1].split(','), float(sys.argv[2])
def load(p):
    R = {}
    for s in seas:
        try: f = open(f'{p}/V/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in f:
            d = json.loads(l)
            if d.get('kind') == 'ride' and 'cm' in d and d['script'].endswith('n5-60-20'): R[(s, d['wave'], d['script'])] = d
    return R
for a in sys.argv[3:]:
    n, p = a.split('='); A, B = map(load, p.split(',')); i = int(t0 * 60)
    K = [k for k in sorted(set(A) & set(B)) if len(A[k]['v']) > i + 2 and len(B[k]['v']) > i + 2]
    gone = lambda d: len(d['v']) < (t0 + 1.2) * 60
    print(f"{n:6s} up at the let-go {len(K):2d} | down within 1.2 s: without the pulse {sum(gone(A[k]) for k in K)}, with it {sum(gone(B[k]) for k in K)} | body's lean then {st.median(abs(B[k]['b'][i]) for k in K):.0f} deg, speed {st.median(B[k]['v'][i] for k in K):.1f} m/s")
