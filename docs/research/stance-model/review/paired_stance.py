# Coordinator's recount: each deep stance against standing tall on the same wave and side (the stability report's rides).
import sys, json, statistics as st
for path in sys.argv[1:]:
    R = [json.loads(l) for l in open(path) if l.strip()]
    by = {}
    for r in R:
        if r['group'] != 'big' or ':' not in r['script']: continue
        stance, side = r['script'].split(':')[:2]
        if side not in ('left', 'right'): continue
        by[(r['seed'], r['wave'], side, stance)] = r
    keys = sorted({k[:3] for k in by})
    print('==', '/'.join(path.split('/')[-2:]), 'turns', len(keys))
    med = lambda v: round(st.median(v), 2) if v else None
    for s in ('compress', 'crouch', 'snap'):
        for f in ('course05', 'course10', 'yawPeak'):
            p = [(by[k + ('none',)][f], by[k + (s,)][f]) for k in keys if by.get(k + ('none',)) and by.get(k + (s,)) and by[k + ('none',)].get(f) is not None and by[k + (s,)].get(f) is not None]
            if not p: continue
            d = [b - a for a, b in p]; a_, b_ = [a for a, _ in p], [b for _, b in p]
            ratio = [b / a for a, b in p if abs(a) > 1]
            print(' ', s, f, 'n', len(p), '| tall', med(a_), s, med(b_), '| paired diff', med(d), '| less than tall on', sum(x < 0 for x in d), '| paired ratio', med(ratio))
    # only pairs where neither ride had fallen 2.0 s after the stand + 1.0 s
    print('  speed at the stand: one wave, one stand, so the same in every stance' if len({(k[0], k[1]) for k in keys}) else '')
