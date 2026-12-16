# waves.py free.jsonl=held.jsonl ... : the start peak's line wave by wave, for the waves both runs count (first seen within 0.5 s of each
# other), with the design's reader (read.py): off the line, the tilt, the steepest 15 m (each wave's worst reading from its first foam
# until its crest is 50 m from the waterline) and the -x end's lead at 90 / 70 / 50 m from the beach. One line a wave, then the medians,
# and the line read at fixed places of the crest (90, 70 and 50 m out), which do not move with a wave's first foam.
import sys, statistics as st
from read import analyse, PEAKS
P = PEAKS['start']
f = lambda v: ('%.1f' % v) if v is not None and v == v else '-'
for arg in sys.argv[1:]:
    a, b = arg.split('=')
    A = [d for d in analyse(a, 'start', P, False)[1] if 'off' in d]
    B = [d for d in analyse(b, 'start', P, False)[1] if 'off' in d]
    pairs, used = [], set()
    for d in A:
        near = [e for e in B if abs(e['t0'] - d['t0']) <= 0.5 and id(e) not in used]
        if near:
            e = min(near, key=lambda e: abs(e['t0'] - d['t0'])); used.add(id(e)); pairs.append((d, e))
    print(a.split('/')[-1], '->', b.split('/')[-1], '| waves both count:', len(pairs), 'of', len(A), 'and', len(B))
    for d, e in pairs:
        print('   first seen %5.1f s | off the line %s -> %s m | tilt %s -> %s | steepest 15 m %s -> %s | end ahead at 90 / 70 / 50 m: %s / %s / %s -> %s / %s / %s' % (
            d['t0'], f(d['off']), f(e['off']), f(d['tilt']), f(e['tilt']), f(d['loc']), f(e['loc']),
            f(d.get('lead90')), f(d.get('lead70')), f(d.get('lead50')), f(e.get('lead90')), f(e.get('lead70')), f(e.get('lead50'))))
    # The same, read where the crest at the tip is 90, 70 and 50 m from the beach (the same places on both runs, whatever each wave's first foam).
    for name in ('off', 'tilt'):
        row = []
        for z in ('90', '70', '50'):
            a_ = [abs(p[0][name + z]) for p in pairs if p[0].get(name + z) is not None and p[1].get(name + z) is not None]
            b_ = [abs(p[1][name + z]) for p in pairs if p[0].get(name + z) is not None and p[1].get(name + z) is not None]
            row.append('%s m out: %.1f -> %.1f (%d waves)' % (z, st.median(a_), st.median(b_), len(a_)) if a_ else '%s m out: -' % z)
        print('   %s with the crest at the tip %s' % ('off the line, m,' if name == 'off' else 'tilt, deg,', '; '.join(row)))
    med = lambda k, side: st.median([p[side][k] for p in pairs if p[side].get(k) is not None]) if any(p[side].get(k) is not None for p in pairs) else float('nan')
    print('   medians: off the line %.1f -> %.1f m | tilt %.1f -> %.1f | steepest 15 m %.1f -> %.1f | end ahead at 90 / 70 / 50 m: %.1f / %.1f / %.1f -> %.1f / %.1f / %.1f' % (
        med('off', 0), med('off', 1), med('tilt', 0), med('tilt', 1), med('loc', 0), med('loc', 1), med('lead90', 0), med('lead70', 0), med('lead50', 0), med('lead90', 1), med('lead70', 1), med('lead50', 1)))
