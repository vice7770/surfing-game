"""3.8l what-if reader: an arm's rides against the base arm's on the same seeds, paired by (seed, script, wave) where both
stood. vS (the o row's speed through the water along the heading) at REL + 0.5 and REL + 1.5 (the frame nearest), and
on the straight scripts at tS 3.0; H the heading change toward the steer from tS 1.0 to tS 2.5 (1 s turn) or 3.0 (2 s
turn), from the o row's hdg (world, deg; + toward the steer: left scripts +, right scripts −); balance falls by stance
(summary: fellAfterStand within the hold, cause balance). Medians of the paired differences, with the count higher.
usage: python3 -I whatif.py <arm dir> <base dir> <H at tS>"""
import json, os, statistics as st, sys
def load(folder):
    rides = {}; rel = None; hold = None
    for name in sorted(os.listdir(folder)):
        if not name.endswith('.jsonl') or '_s' not in name: continue
        for line in open(os.path.join(folder, name)):
            d = json.loads(line); k = d['kind']
            if k == 'control': rel = 1 + d['turnFor']; hold = d['hold']; seed = d['seed']
            elif k == 'o':
                rides.setdefault((seed, d['script'], d['wave']), {'o': [], 'fell': None, 'cause': None})['o'].append(d)
            elif k == 'summary' and d.get('stand') is not None:
                r = rides.setdefault((seed, d['script'], d['wave']), {'o': [], 'fell': None, 'cause': None})
                r['fell'] = d['fellAfterStand']; r['cause'] = d['cause']
    return rides, rel, hold
def at(o, t):
    best = min(o, key=lambda d: abs(d['tS'] - t)) if o else None
    return best if best and abs(best['tS'] - t) < 0.05 else None
arm, rel, hold = load(sys.argv[1]); base, _, _ = load(sys.argv[2]); H_AT = float(sys.argv[3])
def stance(s): return s.split(':')[0]
def side(s): return 1 if s.endswith(':left') else -1 if s.endswith(':right') else 0
out = {}
for key in sorted(set(arm) & set(base)):
    a, b = arm[key], base[key]
    if not a['o'] or not b['o']: continue
    s = key[1]
    for name, t in (('REL+0.5', rel + 0.5), ('REL+1.5', rel + 1.5), ('straight 3.0', 3.0)):
        if (name == 'straight 3.0') != (side(s) == 0): continue
        x, y = at(a['o'], t), at(b['o'], t)
        if x and y: out.setdefault(name, []).append(x['vS'] - y['vS'])
    if side(s):
        def H(r):
            p, q = at(r['o'], 1.0), at(r['o'], H_AT)
            return side(s) * (q['hdg'] - p['hdg']) if p and q else None
        ha, hb = H(a), H(b)
        if ha is not None and hb is not None: out.setdefault(f'H by {H_AT} ({stance(s)})', []).append(ha - hb)
for name, xs in out.items():
    print(f'{name:22s} pairs {len(xs):3d}  median {st.median(xs):+6.3f}  mean {st.mean(xs):+6.3f}  higher on {sum(1 for x in xs if x > 0)}')
def falls(rides):
    c = {}
    for (seed, s, w), r in rides.items():
        if r['fell'] is not None and r['cause'] == 'balance' and r['fell'] <= hold: c[stance(s)] = c.get(stance(s), 0) + 1
    return c
print('balance falls by stance (arm / base):', {k: (falls(arm).get(k, 0), falls(base).get(k, 0)) for k in ('none', 'compress', 'crouch')})
print('rides stood (arm / base):', sum(1 for r in arm.values() if r['o']), sum(1 for r in base.values() if r['o']))
