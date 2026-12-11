"""3.9k part 5: the lines L1-L3 per fall and arm, from climbs.py's --json files.

usage: python3 -I lines.py <sea label>=<climbs.json> ...
Each json holds the labels off, world, water, rail (those present) for one sea or the flat run.

L1   no rider off within 2 s of a lie that followed a climb; L1b no capsize (the deck's normal past 60 degrees).
L2   the first lie no more than 0.5 s later than off's; on off's re-fall cases the lie that holds comes sooner.
L3   every fall that ends lying on the board with the switch off does so with it on; no rescue, snapped leash or lost board.
"""
import json
import sys

ARMS = ('world', 'water', 'rail')


def f(v):
    return '   -' if v is None else f'{v:.2f}'


total = {arm: {'falls': 0, 'L1': 0, 'L1b': 0, 'L2a': 0, 'L2b': 0, 'L2bn': 0, 'L3': 0} for arm in ARMS}
worst = {arm: (None, None) for arm in ARMS}
for arg in sys.argv[1:]:
    sea, path = arg.split('=', 1)
    data = json.load(open(path))
    off = data['off']
    print(f'## {sea}')
    for fall, o in off.items():
        if not o['climbs']:
            continue
        print(f"  {fall:22s} off: first lie {f(o['firstLie'])}, held {f(o['lieHeld'])}, re-falls {o['reFalls2s']}, capsizes {o['capsizes']}")
        for arm in ARMS:
            if arm not in data:
                continue
            a = data[arm].get(fall)
            if a is None:
                print(f'      {arm:5s} MISSING')
                continue
            s = a['summary']
            l1 = a['reFalls2s'] == 0
            l1b = a['capsizes'] == 0
            late = None if a['firstLie'] is None or o['firstLie'] is None else a['firstLie'] - o['firstLie']
            l2a = late is not None and late <= 0.5 + 1e-9
            refall = o['reFalls2s'] > 0
            l2b = (not refall) or (a['lieHeld'] is not None and o['lieHeld'] is not None and a['lieHeld'] < o['lieHeld'] - 1e-9) or (a['lieHeld'] is not None and o['lieHeld'] is None)
            l3 = (o['lieHeld'] is None or a['lieHeld'] is not None) and not s.get('snapped') and s.get('rescue') is None and s.get('out') is None
            t = total[arm]
            t['falls'] += 1
            t['L1'] += l1
            t['L1b'] += l1b
            t['L2a'] += l2a
            t['L3'] += l3
            if refall:
                t['L2bn'] += 1
                t['L2b'] += l2b
            if late is not None and (worst[arm][0] is None or late > worst[arm][0]):
                worst[arm] = (late, f'{sea} {fall}')
            mark = lambda ok: 'pass' if ok else 'FAIL'
            print(f"      {arm:5s} first lie {f(a['firstLie'])} ({'' if late is None else f'{late:+.2f}'}), held {f(a['lieHeld'])}, climbs {len(a['climbs'])}, re-falls {a['reFalls2s']}, capsizes {a['capsizes']} | "
                  f"L1 {mark(l1)} L1b {mark(l1b)} L2 first {mark(l2a)}{'' if not refall else ' sooner ' + mark(l2b)} L3 {mark(l3)}")
print('## totals')
for arm in ARMS:
    t = total[arm]
    if not t['falls']:
        continue
    print(f"  {arm:5s} falls {t['falls']}: L1 {t['L1']}/{t['falls']}, L1b {t['L1b']}/{t['falls']}, L2 first lie {t['L2a']}/{t['falls']} (latest {'' if worst[arm][0] is None else f'{worst[arm][0]:+.2f}'} s, {worst[arm][1]}), "
          f"L2 sooner {t['L2b']}/{t['L2bn']}, L3 {t['L3']}/{t['falls']}")
