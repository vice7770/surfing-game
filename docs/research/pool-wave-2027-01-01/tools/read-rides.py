"""read-rides.py <ride.json>…: who is carried, how long, how fast, and what ends it, from pool-wave.mjs MODE=ride.
Carried: from the moment of standing until they fall, until the wave has left them (behind its crest, or ahead of it on flat water and slower than 3 m/s for a second), or the end of the ride."""
import json, sys, math
def q(v, p):
    v = sorted(x for x in v if x is not None and x == x)
    if not v: return float('nan')
    k = (len(v) - 1) * p; a = int(k); b = min(a + 1, len(v) - 1)
    return v[a] + (v[b] - v[a]) * (k - a)
each = 'each' in sys.argv
for f in [a for a in sys.argv[1:] if a.endswith('.json')]:
    d = json.load(open(f)); C = {k: i for i, k in enumerate(d['columns'])}; sea = d['sea']
    print(f"== {f.split('/')[-1]}: {sea['spot']} {sea['swell']} seed {sea['seed']} Hs {sea['hs']:.2f}; start {sea['start']}; missed (never lifted): {len(d['missed'])}; {sea['seconds']:.0f} s")
    hands = {}
    for r in d['rides']: hands.setdefault(r['hand'], []).append(r)
    for hand, rides in hands.items():
        stood = [r for r in rides if r['stand'] is not None]; out = []
        for r in stood:
            rows = [x for x in r['rows'] if x[C['t']] >= r['stand']]
            if not rows: continue
            end, why, slow = rows[-1][0], 'end of the count', 0
            for x in rows:
                ahead, face, go = x[C['ahead']], x[C['face']], math.hypot(x[C['vx']], x[C['vz']])
                if ahead is not None and ahead < -1.5: end, why = x[0], 'behind the wave'; break
                slow = slow + 1 if go < 3 else 0
                if slow >= 10: end, why = x[0] - 1, 'stopped ahead of it' if (face is None or face < 0.3) else 'too slow'; break
            if r['fell'] is not None and r['fell'] <= end + 0.35: end, why = r['fell'], 'fell: ' + str(r['cause'])
            ride = [x for x in rows if x[0] <= end]
            if not ride: ride = rows[:1]
            go = [math.hypot(x[C['vx']], x[C['vz']]) for x in ride]
            white = [x for x in ride if x[C['breaking']] is not None and x[C['breaking']] > 0.3]
            out.append({'wave': r['wave'], 'along': r['along'], 'late': r['late'], 'secs': end - r['stand'], 'why': why, 'go': q(go, .5), 'most': max(go), 'through': q([x[C['through']] for x in ride], .5), 'slope': q([x[C['slope']] for x in ride], .5), 'down': q([x[C['down']] for x in ride], .5),
                'face': q([x[C['face']] for x in ride], .5), 'height': q([x[C['height']] for x in ride], .5), 'crest': q([x[C['crest']] for x in ride], .5), 'white': len(white) / len(ride), 'dx': ride[-1][C['x']] - ride[0][C['x']], 'reserve': min(x[C['reserve']] for x in ride if x[C['reserve']] is not None)})
        why = {}
        for o in out: why[o['why']] = why.get(o['why'], 0) + 1
        m = lambda k, p=.5: q([o[k] for o in out], p)
        print(f"  {hand:9s} {len(stood)} of {len(rides)} stood; carried {m('secs'):.1f} s ({m('secs', 0):.1f} to {m('secs', 1):.1f}); ground {m('go'):.1f}, fastest {m('most'):.1f}, through the water {m('through'):.1f} m/s; crest {m('crest'):.1f}; water under them {m('slope'):.0f}°, along their way {m('down'):.0f}°; place on the face {m('face'):.2f} of {m('height'):.2f} m; in the white {100 * m('white'):.0f} %; along {m('dx'):.0f} m; ends: " + ', '.join(f'{k} {v}' for k, v in sorted(why.items(), key=lambda x: -x[1])))
        if each:
            for o in out: print('      ', {k: (round(v, 2) if isinstance(v, float) else v) for k, v in o.items()})
