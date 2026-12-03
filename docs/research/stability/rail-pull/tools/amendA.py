"""3.8x amendment A: (A) the shared columns against the registered run and the why-rule at full resolution; (B) the pull's
rise; (C) the torque-held lab; (D) the rider moved forward. Usage: python3 amendA.py <scratch/38x>"""
import json, sys
S = sys.argv[1]
load = lambda p: [json.loads(l) for l in open(p)]
key = lambda x: (x['v'], x['rail'])
NEW = {'rollHold', 'riderZ', 'rise', 'trace', 'rollHeld', 'couple'}
print('## A. shared columns, amendment run vs registered run')
for arm in ('off', 'wet', 'free'):
    old = {key(x): x for x in load(f'{S}/lab/{arm}.jsonl')}
    same = 0; diff = []
    for x in load(f'{S}/labA/{arm}.jsonl'):
        o = old[key(x)]
        a = {k: v for k, v in x.items() if k not in NEW}; b = {k: v for k, v in o.items() if k not in NEW}
        if a.get('tail'): a['tail'] = {k: v for k, v in a['tail'].items()}
        (same := same + 1) if a == b else diff.append(key(x))
    print(arm, f'{same}/28 identical', diff)
print('\n## A. why lost (the registered rule on the per-frame trace): support if draft > 0.25 m or vertSum < 0.9 before |slip| 15 deg; else yaw (yaw rate ahead of path) or path')
for arm in ('off', 'wet', 'free'):
    for x in load(f'{S}/labA/{arm}.jsonl'):
        if not x['lost'] or x['v'] < 4: continue
        tr = x['trace']; t15 = next((p for p in tr if abs(p['slip']) >= 15), None)
        pre = [p for p in tr if t15 is None or p['t'] < t15['t']]
        deep = next((p for p in pre if p['draft'] > 0.25), None)
        tail = x['tail']
        if not tr:
            why = 'lost before the hold (the settle/ramp: see the debug trace)'
        elif deep is not None or tail['vertSum'] < 0.9:
            why = f"support (draft {deep['draft'] if deep else '-'} m at {deep['t'] if deep else '-'} s, before slip 15 at {t15['t'] if t15 else '-'} s)"
        else:
            last = pre[-15:] if len(pre) >= 15 else pre
            ya = sum(p['yaw'] for p in last) / max(1, len(last)); pa = sum(p['path'] for p in last) / max(1, len(last))
            ms = {g: tail[f'm_{g}'] for g in ('pressure', 'buoyancy', 'friction', 'fins', 'rails')}
            top = max(ms, key=lambda g: ms[g])  # + into the turn = slip-growing for nose-in
            why = f"{'yaw' if ya > pa else 'path'} (yaw {ya:.2f} vs path {pa:.2f} rad/s over the 0.25 s before slip 15 at {t15['t'] if t15 else '-'} s; largest into-turn moment: {top} {ms[top]:+.1f} N.m; tail moments {ms})"
        print(arm, x['v'], x['rail'], 'lost after', x['lostAfter'], 's:', why)
print('\n## B. the pull rise: G from the path turn rate at 0.1/0.25/0.5/1/2 s after the rail is reached, then steady G')
for arm in ('off', 'wet', 'free'):
    print('--', arm)
    for x in load(f'{S}/labA/{arm}.jsonl'):
        if x['v'] < 5: continue
        ri = ' '.join('-' if x['rise'][f'G{t}'] is None else f"{x['rise'][f'G{t}']:.2f}" for t in (0.1, 0.25, 0.5, 1, 2))
        print(x['v'], x['rail'], '|', ri, '|', 'lost' if x['lost'] else f"{x['G']:.3f}")
print('\n## C. torque-held roll: G (on the roll held), state, roll held, couple, v_buoy, v_wInert, g_buoy, g_press, g_fins; free vs off')
off = {key(x): x for x in load(f'{S}/labC/off.jsonl')}; fr = {key(x): x for x in load(f'{S}/labC/free.jsonl')}
def c(x):
    if x['lost']: return f"lost@{x['lostAfter']}"
    return f"G {x['G']:.3f} {x['state'][0]} roll {x['rollHeld']:.1f} cpl {x['couple']:+.0f} vB {x['v_buoyancy']:.3f} vWI {x['v_waterInertia']:.3f} gB {x['g_buoyancy']:.3f} gP {x['g_pressure']:.3f} gF {x['g_fins']:.3f} slip {x['skidDeg']:+.1f}"
for k in sorted(off):
    o, f = off[k], fr[k]
    gain = '' if o['lost'] or f['lost'] else f"  gain {f['G']-o['G']:+.3f} of gap {1-o['G']:.3f}"
    print(k, '| off', c(o), '\n        | free', c(f), gain)
print('\n## D. the rider moved forward (constraint hold): G or lost, pitch')
for z in ('-0.15', '0'):
    for arm in ('off', 'free'):
        print('--', arm, 'riderZ', z)
        for x in load(f'{S}/labD/{arm}{z}.jsonl'):
            print(x['v'], x['rail'], '|', f"lost@{x['lostAfter']}" if x['lost'] else f"G {x['G']:.3f} {x['state'][0]} pitch {x['pitch']:.1f} draft {x['draft']:.3f} slip {x['skidDeg']:+.1f} vB {x['v_buoyancy']:.3f} vWI {x['v_waterInertia']:.3f}")
