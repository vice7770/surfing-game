"""hulls.py TAG WAVES PAIRS: the same hands on two hulls (arms `old:new,old:new`), stick let go alone (`<stance> 0.5 <stick> alone <angle> | none`): how fast surfer and crest come together at the face (`meet.py`), how deep the tail lies under the water from there on (the most, cm, over 0.6 s),
the speed through the water at the highest place, how far up the wave the nose points at most from the face on and the speed there, the share of the wave, 3 m and 1 m reached with the speed there, the pull 0.5 to 1.5 s after the stick, how far round 1.5 s after it, how long the bottom is wet at the deepest lean, and the falls. TAG may be `TAG1+TAG2`.
Middles are over the pairs that have the number on both hulls, how many in brackets; the counts are over all pairs. Different pairs once a wave. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book, meet
NAN = np.nan; med = meet.med
def one(r, q):
    x = meet.meets(r, q)
    if x is None: return None
    t = q['t']; m = q.marks(); on = m['on']; x['far'] = m['far'] is not None and q['ahead'][m['far']] or NAN
    turn = np.radians(np.gradient(q.nose) / np.gradient(t)) * q.ground / 3.6 / 9.81; a = (t > t[on] + 0.5) & (t < t[on] + 1.5); x['pull'] = turn[a].mean() if a.any() and t[-1] >= t[on] + 1.5 else NAN; x['inturn'] = x['fell'] <= t[on] + 2.0
    k = int(np.searchsorted(t, t[on] + 1.5)); x['round'] = q.nose[k] - q.nose[on] if k < len(t) else NAN; x['v15'] = q.water[k] if k < len(t) else NAN
    lean = -q['bank']; b = (t > t[on]) & (t < t[on] + 2.0); b &= lean > (lean[b].max() - 5 if b.any() else 0); x['mid'], x['rail'] = (np.nanmedian(q['wetMid'][b]), np.nanmedian(q['wetIn'][b])) if b.any() else (NAN, NAN)
    if 'at' in x:
        i = int(np.searchsorted(t, x['at'])); j = int(np.searchsorted(t, x['at'] + 0.6)); x['tail'] = 100 * np.nanmax(q['tailUnder'][i:j + 1]); h = i + int(np.nanargmax(q['face'][i:])); x['top'] = q.water[h]; x['slow'] = np.nanmin(q.water[i:j + 1]); u = i + int(np.nanargmax(q.nose[i:])); x['up'], x['gup'], x['wup'] = q.nose[u], q.ground[u], q.water[u]; x['down20'] = x['fell'] <= x['at'] + 2
        n = np.where(q['ahead'][i:] <= 1)[0]; x['g1'] = q.ground[i + int(n[0])] if len(n) else NAN
    else: x['g1'] = NAN
    return x
P = [p.split(':') for p in sys.argv[3].split(',')]; waves = sys.argv[2].split(','); X = {}
for tag in sys.argv[1].split('+'):
    for w in waves:
        try: R = book.Run(tag, w)
        except FileNotFoundError: continue
        for r, q in R.each():
            h, _, k = r['name'].partition(' | ')
            if h.split()[3] == 'alone' and k == 'none': X[(w, r['arm'], h)] = one(r, q)
def line(name, A):
    if not A: return
    c = lambda s, f: '%d -> %d' % tuple(sum(bool(f(p[i])) for p in A) for i in (0, 1)); both = lambda k: [p for p in A if np.isfinite(p[0].get(k, NAN)) and np.isfinite(p[1].get(k, NAN))]; v = lambda k, f='%.0f': (f + ' -> ' + f) % tuple(med([p[i][k] for p in both(k)]) for i in (0, 1)) + ' [%d]' % len(both(k)); ok = lambda k: (lambda x: not np.isnan(x.get(k, NAN)))
    print('%-22s %3d pairs | together %s m/s | tail %s cm | slowest %s, at the highest place %s km/h; nose furthest up %s deg, there %s ground %s water | share %s | 3 m %s at %s km/h (all rides of each hull %.0f -> %.0f ground, %.0f -> %.0f water), 1 m %s | down within 0.8 s of the face %s, 2 s %s (of %s that meet it); within 2 s of the stick %s; by 2 s after the stand %s, 3 s %s, 5 s %s | turn: %s g, %s deg round, %s km/h after 1.5 s, wet %s to %s' % (name, len(A), v('clo', '%.1f'), v('tail'), v('slow'), v('top'), v('up'), v('gup'), v('wup'), v('share', '%.2f'), c(0, ok('g3')), v('g3'), *[med([p[i].get(k, NAN) for p in A]) for k in ('g3', 'w3') for i in (0, 1)], c(0, ok('g1')),
        c(0, lambda x: x.get('down8')), c(0, lambda x: x.get('down20')), c(0, lambda x: 'at' in x), c(0, lambda x: x['inturn']), c(0, lambda x: x['fell'] < 2), c(0, lambda x: x['fell'] < 3), c(0, lambda x: x['down5']), v('pull', '%.2f'), v('round'), v('v15'), v('mid', '%.2f'), v('rail', '%.2f')))
for a, b in P:
    print('== %s -> %s' % (a, b)); L = []
    for w in waves:
        seen = set()
        for (z, arm, h), x in X.items():
            y = X.get((w, b, h))
            if z != w or arm != a or x is None or y is None: continue
            key = (h.split()[0], round(x['fell'], 3), round(x.get('clo', 0), 3), round(x['go'], 3))
            if key in seen: continue
            seen.add(key); L.append((w, h, x, y))
    for w in waves: line(w, [(x, y) for z, h, x, y in L if z == w])
    for s, nm in (('b', 'Big'), ('m', 'Medium')):
        for st, sn in (('C', 'Crouch'), ('L', 'Low'), ('M', 'Mid')): line('%s %s' % (nm, sn), [(x, y) for w, h, x, y in L if w[0] == s and h[0] == st])
        line(nm + ' all', [(x, y) for w, h, x, y in L if w[0] == s])
        for e in (-65, -55, -40, -30, -20): line('%s let go %d' % (nm, e), [(x, y) for w, h, x, y in L if w[0] == s and int(h.split()[4]) == e])
    line('all', [(x, y) for w, h, x, y in L])
    d = lambda x: min(x['fell'], x['end'])
    for nm, f in (('fall 0.25 s or more sooner', lambda x, y: y['fell'] < 90 and d(y) <= d(x) - 0.25), ('fall 0.25 s or more later, or not any more', lambda x, y: x['fell'] < 90 and d(y) >= d(x) + 0.25)):
        A = [(w, h, x, y) for w, h, x, y in L if f(x, y)]; print('  %s: %d of %d |' % (nm, len(A), len(L)), ', '.join('%s %s %.1f to %s' % (w, h.replace('0.5 ', '').replace('alone ', ''), d(x), '%.1f' % y['fell'] if y['fell'] < 90 else 'the end') for w, h, x, y in A) if 'sooner' in nm else '')
