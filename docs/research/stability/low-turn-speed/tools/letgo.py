"""letgo.py TAG WAVES: hands `<stance> 0.5 <stick> <alone|both|over|eased> <nose> | none` against `| up` (`?letGo=up`), on the same wave in the same game: how far round the board is as the stick goes home, 0.5 s later and as the face arrives; the lean then; speed over the
ground and through the water 6, 3 and 1 m in front of the crest, and the lean there; the highest share of the wave after the furthest place; down within 0.8 s after the face arrives, before 6 m and before 3 m, by 4 and 5 s after the stand. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
NAN = np.nan
med = lambda x: np.nanmedian(x) if len(x) and (~np.isnan(x)).any() else NAN


def read(r, q):
    t = q['t']; m = q.marks(); f = m['far']; on = m['on']
    if on is None or f is None: return None
    out = q['stick'] > 0.05; k = on
    while k < len(t) and out[k]: k += 1
    fell = r['fell'] if r['fell'] is not None else 99.0; x = dict(fell=fell, far=q['ahead'][f]); nose = q.nose; lean = -q['bank']
    x['round0'] = nose[k] if k < len(t) else NAN; j = int(np.searchsorted(t, t[k] + 0.5)) if k < len(t) else len(t); x['round5'] = nose[j] if j < len(t) else NAN; x['lean5'] = lean[j] if j < len(t) else NAN; x['off'] = t[k] if k < len(t) else NAN
    for d in (6, 3, 1):
        i = next((n for n in range(f, len(t)) if q['ahead'][n] <= d), None)
        x['g%d' % d], x['w%d' % d], x['l%d' % d] = (NAN, NAN, NAN) if i is None else (q.ground[i], q.water[i], lean[i])
    up = np.degrees(np.arctan(-q['slopeZ'])); i = next((n for n in range(f, len(t)) if up[n] >= 12), None)
    x['face'] = NAN if i is None else t[i]; x['leanF'] = NAN if i is None else lean[i]; x['roundF'] = NAN if i is None else nose[i]; x['waterF'] = NAN if i is None else q.water[i]; x['groundF'] = NAN if i is None else q.ground[i]
    x['down8'] = NAN if i is None else float(fell - t[i] < 0.8); x['share'] = np.nanmax(q['face'][f:]) if i is not None else 0.0
    x['end'] = q['t'][-1]
    return x


def pairs(tag, waves, arm, want, over=None):
    """All pairs of one arm: list of (wave, name, none, up); each different pair once a wave."""
    L = []
    for w in waves:
        R = book.Run(tag, w); V = {}; seen = set()
        for r, q in R.each(arm):
            h, _, k = r['name'].partition(' | ')
            if want(h.split()): V[(h, k)] = read(r, q)
        for (h, k), a in V.items():
            if k != 'none' or a is None: continue
            b = V.get((h, 'up'))
            key = (h.split()[0], h.split()[2], h.split()[3], round(a['fell'], 3), round(a['far'], 3), round(a['share'], 3))
            if key in seen: continue
            seen.add(key); L.append((w, h, a, b))
    return L


def line(name, L):
    if not L: return
    A = {n: np.array([a[n] for _, _, a, _ in L], float) for n in L[0][2]}; two = [(a, b) for _, _, a, b in L if b is not None]
    B = {n: np.array([b[n] for _, b in two], float) for n in A} if two else None; n = len(L); c = lambda X, k: (~np.isnan(X[k])).sum()
    g = lambda k, f='%.0f': (f % med(A[k])) + ((' -> ' + f % med(B[k])) if B else ''); s = lambda F: '%d' % F(A) + (' -> %d' % F(B) if B else '')
    d = lambda k: ' (%+.1f)' % med(B[k] - A[k]) if B else ''
    print('%s: %d pairs' % (name, n))
    print('    turn: nose at the let-go %s, 0.5 s later %s%s, as the face comes %s; lean 0.5 s later %s, as the face comes %s; it comes at %s s' % (g('round0'), g('round5'), d('round5'), g('roundF'), g('lean5'), g('leanF'), g('face', '%.2f')))
    for k in (6, 3, 1): print('    %d m: %s of %d there | ground %s%s | water %s%s | lean %s' % (k, s(lambda X: c(X, 'g%d' % k)), n, g('g%d' % k), d('g%d' % k), g('w%d' % k), d('w%d' % k), g('l%d' % k)))
    print('    share %s%s | meets the face %s, down within 0.8 s %s | down before 6 m %s, before 3 m %s, by 4 s %s, by 5 s %s | up for %s s%s' % (g('share', '%.2f'), ' (%+.2f)' % med(B['share'] - A['share']) if B else '', s(lambda X: c(X, 'down8')), s(lambda X: np.nansum(X['down8'])),
        s(lambda X: (np.isnan(X['g6']) & (X['fell'] < 99)).sum()), s(lambda X: (np.isnan(X['g3']) & (X['fell'] < 99)).sum()), s(lambda X: (X['fell'] < 4).sum()), s(lambda X: (X['fell'] < 5).sum()), g('fell', '%.2f'), ' (%+.2f)' % med(B['fell'] - A['fell']) if B else ''))


if __name__ == '__main__':
    tag, waves = sys.argv[1], sys.argv[2].split(','); how = sys.argv[3] if len(sys.argv) > 3 else 'alone'
    for arm in ('today', 'new'):
        print('== %s, %s' % (arm, how))
        for end in ('-65', '-55', '-40', '-30', '-20', None):
            L = pairs(tag, waves, arm, lambda p: len(p) == 5 and p[3] == how and (end is None or p[4] == end)); line('let go at %s' % (end or 'any angle'), L)
        for w in waves if len(waves) > 1 else []: line('  ' + w, pairs(tag, [w], arm, lambda p: len(p) == 5 and p[3] == how))
