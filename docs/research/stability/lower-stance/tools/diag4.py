"""3.8a Q2: every balance fall's last second, by stance, and the same tS on the same wave standing tall.

For each balance fall (3.6j labels, cause balance) of tall / Compress / Crouch on the Big turns: the bar and its five
margins (capture mg, grip gr, knees kn, posture ps, flight fl), the test that ended it (ft), at t_fall - 1.0, -0.5,
-0.25, -0.1 s and the last attached frame; the least term at the last frame. Then medians of the physical state at
t_fall - 0.25 s and at the last frame, signed toward the steer:
  e  = CoM lean off the felt vertical (deg) = cPA/cH;  ed its rate (deg/s);  xi the capture point (m)
  cH = CoM height over the feet (m); along = cAl, the capture point along the board (m, + toward the nose)
  yd/hd achieved/held depth (m); kres = knees' strength left; load = feet's load (body weights)
  bank/roll/rail (deg); twT twist torque, aT ankle torque (N m)
Same-wave tall: for the deep falls on waves where tall does not fall by then, tall's state at the deep fall's tS.
"""
import math
import statistics as st
import sys
from collections import Counter, defaultdict

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set, load_labels

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
rides, summ, ctl = load_set(f'{S}/36z/big-three')
lab = load_labels(f'{S}/review36j/m/off/big/rides.jsonl')
D = 180 / math.pi
W = 73 * 9.81


def sfr(fr):
    return [x for x in fr if x.get('at') == 1 and x.get('ph') == 'standing']


def near(s, t):
    best = None
    for x in s:
        if x['tS'] <= t + 1e-9:
            best = x
    return best


def state(x, sign):
    cH = x.get('cH') or 0.5
    return dict(e=sign * D * (x.get('cPA') or 0) / cH, ed=sign * D * (x.get('cSA') or 0) / cH, xi=sign * (x.get('cA') or 0), cH=cH,
                along=x.get('cAl'), yd=x.get('yd'), hd=x.get('hd'), kres=x.get('kn'), load=(x.get('lL') or 0) / W,
                bank=sign * x.get('bank', 0), roll=sign * x.get('roll', 0), rail=sign * x.get('rail', 0), twT=sign * (x.get('twT') or 0),
                aT=sign * (x.get('aT') or 0), mg=x.get('mg'), res=x.get('res'))


out = defaultdict(list)
for (seed, script, wave), fr in rides.items():
    stance, _, way = script.partition(':')
    if stance not in ('none', 'compress', 'crouch') or way not in ('left', 'right'):
        continue
    L = lab.get((seed, script, wave))
    if not L or not L['fell'] or L['cause'] != 'balance':
        continue
    sign = 1 if way == 'left' else -1
    s = sfr(fr)
    off = [x for x in fr if x.get('at') == 0]
    last = s[-1]
    terms = {k: last.get(k) for k in ('mg', 'gr', 'kn', 'ps', 'fl') if last.get(k) is not None}
    least = min(terms, key=terms.get)
    course = []
    for dt in (1.0, 0.5, 0.25, 0.1):
        x = near(s, L['fellAt'] - dt)
        course.append(x.get('res') if x else None)
    tall = None
    if stance != 'none':
        tf = rides.get((seed, f'none:{way}', wave))
        tl = lab.get((seed, f'none:{way}', wave))
        if tf and tl and (not tl['fell'] or tl['fellAt'] > L['fellAt']):
            tx = near(sfr(tf), L['fellAt'] - 0.25)
            if tx:
                tall = state(tx, sign)
    out[stance].append(dict(seed=seed, wave=wave, way=way, fellAt=L['fellAt'], ft=off[0].get('ft') if off else None, least=least,
                            course=course + [last.get('res')], pre=state(near(s, L['fellAt'] - 0.25), sign), last=state(last, sign), tall=tall))

for stance in ('none', 'compress', 'crouch'):
    fs = out[stance]
    print(f'## {stance}: {len(fs)} balance falls')
    print('  test that ended it:', dict(Counter(f['ft'] for f in fs)), '; least term at the last frame:', dict(Counter(f['least'] for f in fs)))
    for i, lab_ in enumerate(('-1.0 s', '-0.5 s', '-0.25 s', '-0.1 s', 'last frame')):
        v = [f['course'][i] for f in fs if f['course'][i] is not None]
        print(f'  bar at {lab_}: median {st.median(v):.3f}, under 0.3 on {sum(1 for x in v if x < 0.3)} of {len(v)}')
    for tag in ('pre', 'last'):
        keys = ['e', 'ed', 'xi', 'cH', 'along', 'yd', 'hd', 'kres', 'load', 'bank', 'roll', 'rail', 'twT', 'aT']
        cells = []
        for k in keys:
            v = [f[tag][k] for f in fs if f[tag].get(k) is not None]
            cells.append(f'{k} {st.median(v):.3g}' if v else f'{k} -')
        print(f"  {'0.25 s before' if tag == 'pre' else 'last frame'}: " + ', '.join(cells))
    tl = [f for f in fs if f['tall']]
    if tl:
        keys = ['e', 'ed', 'xi', 'cH', 'yd', 'kres', 'load', 'bank', 'roll', 'rail', 'twT', 'aT']
        print(f'  same wave standing tall, same tS (0.25 s before the deep fall; tall not yet fallen), n {len(tl)}: ' +
              ', '.join(f"{k} {st.median([f['tall'][k] for f in tl if f['tall'].get(k) is not None]):.3g}" for k in keys))
    print()
