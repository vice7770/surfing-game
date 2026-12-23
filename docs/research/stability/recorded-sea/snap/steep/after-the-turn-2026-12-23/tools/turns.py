"""When the best rides turn: python3 -I turns.py files…   each push of the stick (0.4 s and more), the state it starts in and what it does. Up the wave = away from the beach on the way the surfer travels."""
import json, sys, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
D, U, H = [], [], []
for f in sys.argv[1:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or not caught(r): continue
        c = r['climb']; n = len(c)
        if r['up'] < 7: continue
        # the way of travel: the side the nose is on, over the ride
        i = 0; last = n if r['end'] != 'fell' else n - 15
        while i < last:
            s = c[i][7]; j = i
            while j < n and (c[j][7] > 0) == (s > 0) and (c[j][7] < 0) == (s < 0): j += 1
            if s != 0 and j - i >= 4 and i >= 10:
                side = 1 if c[i][0] >= 0 else -1            # which side of straight in the nose is on now
                e = min(n - 1, j + 5)
                rec = (abs(c[i][0]), c[i][2], c[i][6], abs(c[i][5]), (j - i) / 10, abs(c[e][0]) if c[e][0] * side > 0 else -abs(c[e][0]), c[e][2], c[e][6])
                (U if s * side > 0 else D).append(rec)
            i = j
def q(a): a = sorted(a); return f"{a[len(a)//4]:5.1f} {a[len(a)//2]:5.1f} {a[3*len(a)//4]:5.1f}"
for name, A in (('turns back down', D), ('turns further up', U)):
    print(name, len(A)); 
    if not A: continue
    for k, t in enumerate(('nose from straight in, deg', 'speed, m/s', 'ahead of the crest, m', 'slope, deg', 'stick held, s', 'nose half a second after', 'speed then', 'ahead then')): print(f"   {t:28s} quarter {q([a[k] for a in A])}")
