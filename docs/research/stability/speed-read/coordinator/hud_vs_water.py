"""Coordinator's read (light, saved rows only): on his way of riding (3.8u's m8, braced, Medium seeds 1-3; and b1 Big Compress
turns), the HUD's number (ground speed vG x 3.6) against the speed through the water (vW), at the stand and at fixed times after
the stand (tS), from the f rows. Medians over rides up at that time."""
import json, collections, statistics as st
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38u/runs'
def read(bench, arm, sea, keep):
    R = collections.defaultdict(list)
    for s in (1, 2, 3):
        for l in open(f'{S}/{bench}/{arm}/{sea}_s{s}.jsonl'):
            if not l.startswith('{"kind":"f"'): continue
            x = json.loads(l)
            if 'rid' in x or not keep(x['script']): continue
            R[(s, x['wave'], x['script'])].append(x)
    for k in R: R[k].sort(key=lambda x: x['tS'])
    return R
def at(rs, t):
    r = min(rs, key=lambda x: abs(x['tS'] - t)); return r if abs(r['tS'] - t) < 0.02 else None
for nm, bench, sea, keep in (('m8 his way (steered and not)', 'm8', 'med', lambda s: s.startswith('hisway')),
                             ('b1 Compress turns', 'b1', 'big', lambda s: s.startswith('compress:'))):
    R = read(bench, 'A0', sea, keep)
    print(f'== {nm}: {len(R)} rides (3.8u A0, braced)')
    print('   tS   n   HUD km/h (vG*3.6)   through water km/h (vW*3.6)   HUD - water (km/h)   HUD/water')
    for t in (0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0):
        rows = [at(rs, t) for rs in R.values()]
        rows = [r for r in rows if r is not None]
        if len(rows) < 3: continue
        g = [r['vG'] * 3.6 for r in rows]; w = [r['vW'] * 3.6 for r in rows]
        d = [a - b for a, b in zip(g, w)]; q = [a / b for a, b in zip(g, w) if b > 0.5]
        print(f'  {t:4.1f} {len(rows):3d}   {st.median(g):6.1f}   {st.median(w):6.1f}   {st.median(d):+6.1f} ({min(d):+.1f}..{max(d):+.1f})   {st.median(q):.2f}')
