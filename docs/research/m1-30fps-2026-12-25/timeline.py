# What happens when, in each hand-over of two steps and each picture (rides made after 18:10 with the worker's diary): python3 timeline.py <from> <to> <file.json …>
import json, sys, bisect
lo, hi = float(sys.argv[1]), float(sys.argv[2])
def show(v): 
    v = sorted(x for x in v if x is not None)
    return f'{sum(v)/len(v):6.1f} {v[len(v)//2]:6.1f} {v[int(.9*len(v))]:6.1f}  ({len(v)})' if v else '-'
for f in sys.argv[3:]:
    d = json.load(open(f)); rows = [p for p in d['rows'] if lo <= p[5] <= hi]
    if not d.get('diary') or not rows or len(rows[0]) < 14: print(f, 'has no diary'); continue
    t0, t1 = rows[0][10], rows[-1][10]
    e = [d['diary'][i:i + 3] for i in range(0, len(d['diary']), 3)]
    pairs, now = [], None
    for what, t, steps in e:
        if what == 0: now = dict(begin=t, steps=steps, sent=[], back=[]); pairs.append(now)
        elif now is None: continue
        elif what == 1: now['sent'].append(t)
        elif what == 2: now['back'].append(t)
        elif what == 3: now['end'] = t
    pairs = [p for p in pairs if 'end' in p and t0 <= p['begin'] <= t1]
    two = [p for p in pairs if p['steps'] == 2 and len(p['sent']) == 2]
    print(f"== {d['arm']} {d.get('page') or ''}: {len(rows)} pictures, {len(pairs)} hand-overs, {len(two)} of two steps; sea {(rows[-1][5]-rows[0][5])/((rows[-1][0]-rows[0][0])/1000):.3f}")
    print('                                                     mean   half  90 %')
    B = [p for p in two]
    print('hand-over: message to answer                       ', show([p['end'] - p['begin'] for p in B]))
    # The first water was sent in the pair before; its coming back inside this pair is a wait.
    first = [next((t for t in p['back'] if t < p['sent'][0]), None) for p in B]
    print('  the first water comes back after                  ', show([(t - p['begin']) if t else 0 for p, t in zip(B, first)]))
    print('  the bodies, until the second water is with the card', show([p['sent'][0] - (t or p['begin']) for p, t in zip(B, first)]))
    second = [next((t for t in p['back'] if t > p['sent'][0]), None) for p in B]
    print('  the second water comes back after                 ', show([(t - p['sent'][0]) if t else None for p, t in zip(B, second)]))
    print('  the bodies, until the next water is with the card ', show([(p['sent'][1] - t) if t else None for p, t in zip(B, second)]))
    print('  the rest, until the answer                        ', show([p['end'] - p['sent'][1] for p in B]))
    # Between a pair's answer and the next pair's message.
    print('from an answer to the next hand-over                ', show([b['begin'] - a['end'] for a, b in zip(pairs, pairs[1:])]))
    big = [(p[10], p[11], p[12], p[13]) for p in rows if p[11] and p[12] and p[13]]
    print('picture: begin to the big pass                      ', show([b - a for a, b, c, g in big]))
    print('  the big pass on the page                          ', show([c - b for a, b, c, g in big]))
    print('  from its end until the card has finished it       ', show([g - c for a, b, c, g in big]))
    # Does the second water go to the card before or after this picture's big pass?
    starts = [b for a, b, c, g in big]; ends = [c for a, b, c, g in big]; done = [g for a, b, c, g in big]
    behind = free = 0; waitb = []; waitf = []
    for p, t in zip(B, second):
        if not t: continue
        i = bisect.bisect_right(ends, p['sent'][0]) - 1
        if i >= 0 and done[i] > p['sent'][0]: behind += 1; waitb.append(t - p['sent'][0])
        else: free += 1; waitf.append(t - p['sent'][0])
    print(f'the second water goes behind an unfinished picture in {behind} of {behind + free}: back after', show(waitb), '; else after', show(waitf))
    why = {}
    for p in rows: k = p[14] if len(p) > 14 else 'as today'; why[k] = why.get(k, 0) + 1
    print('the big pass was sent:', why)
