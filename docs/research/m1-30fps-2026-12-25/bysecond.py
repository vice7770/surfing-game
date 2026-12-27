# The parts of each pair of steps, second by second of the sea: python3 bysecond.py <from> <to> <file.json>
import json, sys
lo, hi, f = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
d = json.load(open(f)); rows = [p for p in d['rows'] if lo <= p[5] <= hi]
print('row fields', len(rows[0]), rows[0], d.get('fields'))
t0, t1 = rows[0][10], rows[-1][10]
e = [d['diary'][i:i + 3] for i in range(0, len(d['diary']), 3)]
pairs, now = [], None
for what, t, steps in e:
    if what == 0: now = dict(begin=t, steps=steps, sent=[], back=[]); pairs.append(now)
    elif now is None: continue
    elif what == 1: now['sent'].append(t)
    elif what == 2: now['back'].append(t)
    elif what == 3: now['end'] = t
pairs = [p for p in pairs if 'end' in p and t0 <= p['begin'] <= t1 and p['steps'] == 2 and len(p['sent']) == 2]
import bisect
clock = [p[10] for p in rows]; sea = [p[5] for p in rows]
def at(t): return sea[min(len(sea) - 1, bisect.bisect_left(clock, t))]
sec = {}
for i, p in enumerate(pairs):
    first = next((t for t in p['back'] if t < p['sent'][0]), None) or p['begin']; second = next((t for t in p['back'] if t > p['sent'][0]), None)
    if second is None: continue
    nxt = pairs[i + 1]['begin'] if i + 1 < len(pairs) else p['end']
    s = int(at(p['begin'])); sec.setdefault(s, []).append((first - p['begin'], p['sent'][0] - first, second - p['sent'][0], p['sent'][1] - second, p['end'] - p['sent'][1], nxt - p['end']))
pics = {}
for p in rows: pics.setdefault(int(p[5]), []).append(p)
print('sea s   pairs  wait1  body1  wait2  body2   rest    gap |  cycle | pictures/s   sea   real')
for s in sorted(sec):
    v = sec[s]; m = [sum(c) / len(v) for c in zip(*v)]; q = pics.get(s, [])
    if len(q) > 1:
        dt = (q[-1][0] - q[0][0]) / 1000 / (len(q) - 1) * len(q); fps = len(q) / dt; pace = 1 / dt if dt else 0
    else: fps = pace = 0
    print(f'{s:5d} {len(v):6d} ' + ' '.join(f'{x:6.1f}' for x in m) + f' | {sum(m):6.1f} | {fps:7.1f} {min(1, pace):7.2f} {fps * min(1, pace):6.1f}')
