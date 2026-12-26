# In which stretches is the sea late, and what makes a hand-over long there: python3 worst.py <file> [seconds a stretch]
import json, sys, bisect
d = json.load(open(sys.argv[1])); width = float(sys.argv[2]) if len(sys.argv) > 2 else 3
rows = d['rows']; e = [d['diary'][i:i + 3] for i in range(0, len(d['diary']), 3)]
pairs, now = [], None
for what, t, steps in e:
    if what == 0: now = dict(begin=t, steps=steps, sent=[], back=[]); pairs.append(now)
    elif now is None: continue
    elif what in (1, 2): now['sent' if what == 1 else 'back'].append(t)
    else: now['end'] = t
pairs = [p for p in pairs if 'end' in p and len(p['sent']) == 2]
begins = [p[10] for p in rows]; mean = lambda v: sum(v) / len(v) if v else float('nan')
print(d['arm'], '  every number a mean, ms'); print('sea s      sea  pict/s  stands  size | hand-over = wait 1 + bodies + wait 2 + bodies + rest | gap | page  picture on the card')
lo = 171
while lo < min(225, rows[-1][5]):
    r = [p for p in rows if lo <= p[5] < lo + width]
    if len(r) > 10:
        ps = [p for p in pairs if r[0][10] <= p['begin'] <= r[-1][10]]
        A = [next((t for t in p['back'] if t < p['sent'][0]), p['begin']) - p['begin'] for p in ps]
        b1 = [p['sent'][0] - p['begin'] - a for p, a in zip(ps, A)]
        B = [next((t for t in p['back'] if t > p['sent'][0]), p['sent'][0]) for p in ps]
        w2 = [b - p['sent'][0] for p, b in zip(ps, B)]; b2 = [p['sent'][1] - b for p, b in zip(ps, B)]; rest = [p['end'] - p['sent'][1] for p in ps]
        gap = [b['begin'] - a['end'] for a, b in zip(ps, ps[1:])]
        wall = (r[-1][0] - r[0][0]) / 1000
        print(f"{lo:.0f}-{lo+width:.0f}   {(r[-1][5]-r[0][5])/wall:5.2f}  {(len(r)-1)/wall:5.1f}  {100*mean([p[9] for p in r]):4.0f} % {mean([p[8] for p in r]):5.0f} | {mean([p['end']-p['begin'] for p in ps]):6.1f} = {mean(A):5.1f} + {mean(b1):5.1f} + {mean(w2):5.1f} + {mean(b2):5.1f} + {mean(rest):4.1f} | {mean(gap):4.1f} | {mean([p[2] for p in r]):5.1f} {mean([p[13]-p[12] for p in r if p[13] and p[12]]):6.1f}")
    lo += width
