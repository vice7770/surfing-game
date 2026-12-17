"""quickturn.py: the quicker lean of `?leanIn=quick` (twice the pace in Compress, one and a half times in Crouch, the old pace standing tall) against the game of 2026-12-17, ride for ride.

The rides: <R><set>_<h|c>/<arm>/<drive>/big_s<sea>.jsonl, h the straight, held wave, c as recorded; seas 101 on are Medium, 201 on Practice.
Now: qa_none (the stick 1 s after the stand), qc_none (1.5 s), qb_none (the line drive U and the pump P), qd_none (the seas never seen). The built switch: lg1 (1 s) and lg15 (1.5 s).
Prints the totals by set and by drive, the nose, the falls by when they come, and the balance bar at the start of a turn."""
import json, glob, os, sys
from statistics import median
R = sys.argv[1] if len(sys.argv) > 1 else ''
def load(pat, keep):
    o = {}
    for f in glob.glob(R + pat):
        s = f[len(R):].split('/')[0][-1] + f.split('_s')[-1][:-6]
        for l in open(f):
            if not keep and not l.startswith('{"kind":"summary"'): continue
            d = json.loads(l); k = (s, d.get('script'), d.get('wave'))
            if d['kind'] == 'ride': o.setdefault(k, {})['r'] = {x: d[x] for x in ('q', 'v', 'h', 'st')}
            elif d['kind'] == 'summary' and d.get('stand') is not None: o.setdefault(k, {})['f'] = d.get('fellAfterStand') if d.get('fell') is not None else 99
    return {k: v for k, v in o.items() if 'f' in v and ('r' in v or not keep)}
SETS = {'seen, 1 s': ('qa', 1), 'seen, 1.5 s': ('qc', 1.5), 'seen, line and pump': ('qb', 1), 'unseen': ('qd', 1)}
DRIVES = ('T1', 'T2', 'C', 'K', 'N', 'U', 'P')
W = []   # set, drive, sea, time of the stick, now, quick
for name, (P, T) in SETS.items():
    for g in DRIVES:
        if P == 'qa' and g == 'U': continue   # ridden for the choice of the second condition only
        turn = g in ('T1', 'T2', 'C', 'K')
        A = load(f'{P}_none?/foot0/{g}/big_s*.jsonl', turn)
        B = A if g == 'N' else load(f'{"lg15" if T == 1.5 else "lg1"}_?/lean0/{g}/big_s*.jsonl', turn)
        for k in A: W.append((name, g, k, T, A[k], B.get(k)))
def row(n, L):
    miss = sum(x[5] is None for x in L); L = [(x[4]['f'], x[5]['f']) for x in L if x[5] is not None]
    if L: print(f'{n}: {len(L)} rides | up after 8 s {sum(a > 8 for a, b in L)} -> {sum(b > 8 for a, b in L)} (lost {sum(b <= 8 < a for a, b in L)}, won {sum(a <= 8 < b for a, b in L)}) | down by 2 s {sum(a <= 2 for a, b in L)} -> {sum(b <= 2 for a, b in L)}, by 5 s {sum(a <= 5 for a, b in L)} -> {sum(b <= 5 for a, b in L)}' + (f' | not ridden {miss}' if miss else ''))
sea = lambda x: int(x[2][0][1:])
big = [x for x in W if sea(x) < 100]
for n in SETS:
    if n != 'unseen': row(n, [x for x in W if x[0] == n])
row('unseen Big', [x for x in big if x[0] == 'unseen']); row('Medium', [x for x in W if 100 <= sea(x) < 200]); row('Practice', [x for x in W if sea(x) >= 200]); row('all', W)
NAMES = dict(T1='Compress, 1 s', T2='Compress, 2 s', C='Compress, climbs', K='Crouch, 1 s', N='standing tall', U='line drive', P='pump')
print('by drive, every sea / Big / unseen Big')
for g in DRIVES:
    for n, L in ((NAMES[g], W), ('   Big', big), ('   unseen Big', [x for x in big if x[0] == 'unseen'])): row(n, [x for x in L if x[1] == g])
turned = lambda h, i0, t, s: s * ((h[i0 + round(t * 60)] - h[i0] + 180) % 360 - 180) if i0 + round(t * 60) < len(h) and h[i0 + round(t * 60)] is not None else None
def nose(L, n, times):
    X = {}
    for _, g, k, T, a, b in L:
        if b is None or min(a['f'], b['f']) <= T + 2: continue
        i0 = round(T * 60)
        for w, d in (('now', a), ('quick', b)):
            s = 1 if (d['r']['st'][i0 + 3] or 1) > 0 else -1
            for t in times:
                q = turned(d['r']['h'], i0, t, s)
                if q is not None: X.setdefault((w, t), []).append(q)
    if X: print(n, len(X[('now', times[0])]), 'turns, the nose round, now -> quick:', ', '.join(f'{t} s {median(X[("now", t)]):.0f} -> {median(X[("quick", t)]):.0f}' for t in times))
print('the nose, both still up two seconds after the stick')
for g in ('T1', 'T2', 'C', 'K'):
    nose([x for x in big if x[1] == g], f'{NAMES[g]}, Big:', (.6, 1, 1.5)); nose([x for x in big if x[1] == g and x[0] == 'unseen'], f'{NAMES[g]}, unseen Big:', (.6, 1, 1.5) if g != 'T2' else (.6, 1, 1.5, 1.95))
print('the balance bar in the first 0.6 s of a turn on Big, both still up two seconds after the stick')
for g in ('T1', 'T2', 'K'):
    for w in (4, 5):
        q = [[v for v in x[w]['r']['q'][round(x[3] * 60):round(x[3] * 60) + 36] if v is not None] for x in big if x[1] == g and x[5] is not None and min(x[4]['f'], x[5]['f']) > x[3] + 2]
        red = [sum(v < .3 for v in s) / 60 for s in q if min(s) < .3]
        print(f'{NAMES[g]}, {"now" if w == 4 else "quick"}: red in {len(red)} of {len(q)} turns, for {median(red) if red else 0:.2f} s (at most {max(red) if red else 0:.2f}); the lowest, median {median(min(s) for s in q):.2f}')
print('down within 2.5 s of the stick, of those up when it goes over')
for g in ('T1', 'T2', 'C', 'K'):
    L = [x for x in W if x[1] == g and x[5] is not None and x[4]['f'] > x[3]]
    new = [x for x in L if x[5]['f'] <= x[3] + 2.5 < x[4]['f']]; gone = [x for x in L if x[4]['f'] <= x[3] + 2.5 < x[5]['f']]
    print(f'{NAMES[g]}: {len(new)} more, {len(gone)} fewer of {len(L)}', [(x[2][0], x[2][1].split(':')[-1], x[2][2], f'{x[4]["r"]["v"][round(x[3] * 60)]:.1f} m/s', f'{x[4]["f"]:.1f} -> {x[5]["f"]:.1f} s') for x in new])
print('down between 2 and 5 s after the stand')
new = [x for x in W if x[5] is not None and 2 < x[5]['f'] <= 5 < x[4]['f']]; gone = [x for x in W if x[5] is not None and 2 < x[4]['f'] <= 5 < x[5]['f']]
near = [x for x in new if x[4]['f'] <= 8]; print(len(new), 'more,', len(gone), 'fewer; of the new ones', len(near), 'fall today as well, later by (median)', round(median(x[4]['f'] - x[5]['f'] for x in near), 2) if near else None, 's')
by = []
for x in near:
    if 'r' not in x[4] or 'r' not in x[5]: continue
    i0, t = round(x[3] * 60), x[5]['f'] - x[3] - .15; i = i0 + round(t * 60); s = 1 if (x[4]['r']['st'][i0 + 3] or 1) > 0 else -1
    a, b = turned(x[4]['r']['h'], i0, t, s), turned(x[5]['r']['h'], i0, t, s)
    if a is not None and b is not None: by.append((b - a, x[4]['r']['v'][i], x[5]['r']['v'][i]))
if by: print(f'0.15 s before they fall ({len(by)} turns): {median(d for d, _, _ in by):.0f} deg further round, {median(v for _, _, v in by):.1f} m/s in place of {median(v for _, v, _ in by):.1f}')
for n, lo in (('Compress, 2 s', 'T2'), ('the other drives', None)):
    print('  ', n, sum((x[1] == 'T2') == (lo == 'T2') for x in new), 'more')
slow = [x for x in W if x[5] is not None and sea(x) >= 200]
print('Practice: half a second or more sooner', sum(min(x[4]['f'], 8) - min(x[5]['f'], 8) >= .5 for x in slow), 'later', sum(min(x[5]['f'], 8) - min(x[4]['f'], 8) >= .5 for x in slow), 'of', len(slow))
