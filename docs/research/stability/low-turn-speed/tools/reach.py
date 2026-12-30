"""reach.py TAG WAVES [full|part|all]: hands `<hand> | <change>` against `| none`, same wave and game: lean and pull 1.0 and 1.5 s after the stick goes out (the pull is the turning of the way over the ground times the speed, over 0.3 s), how far the way has come round after 1.5 s,
the furthest place, speed over the ground 6 and 3 m in front of the crest on the way back, the highest share of the wave after the furthest place, and the falls (by 3 s and by 4 s after the stand). Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book


def read(r, q):
    t = q['t']; f = q.marks()['far']; fell = min(r['fell'] or 9, 9)
    if len(t) < 40 or not (q['stick'] > .5).any(): return None
    on = t[np.argmax(q['stick'] > .5)]; way = np.degrees(np.unwrap(np.arctan2(-q['vz'], -q['vx']))); g = q.ground / 3.6; x = dict(fell=fell)
    for s, T in (('1', 1.0), ('15', 1.5)):
        i = int(np.searchsorted(t, on + T)); a, b = i - 9, i + 9
        ok = b < len(t) and fell > t[min(b, len(t) - 1)]
        x['lean' + s] = abs(q['bank'][i]) if ok else np.nan; x['pull' + s] = np.radians(way[b] - way[a]) / (t[b] - t[a]) * g[a:b].mean() / 9.81 if ok else np.nan
    j = int(np.searchsorted(t, on)); i = int(np.searchsorted(t, on + 1.5)); x['round'] = way[i] - way[j] if i < len(t) else np.nan
    six = None if f is None else next((k for k in range(f, len(t)) if q['ahead'][k] <= 6), None); three = None if f is None else next((k for k in range(f, len(t)) if q['ahead'][k] <= 3), None)
    x.update(far=np.nan if f is None else q['ahead'][f], six=np.nan if six is None else q.ground[six], wall=np.nan if three is None else q.ground[three], share=np.nan if f is None or six is None else np.nanmax(q['face'][f:]), press=np.nanmax(-q['copx'][(t > on + .5) & (t < on + 1.6)]) * 1000 if ((t > on + .5) & (t < on + 1.6)).any() else np.nan)
    return x


if __name__ == '__main__':
    tag, waves = sys.argv[1], sys.argv[2].split(','); which = sys.argv[3] if len(sys.argv) > 3 else 'all'; ALL = {}
    for w in waves:
        R = book.Run(tag, w)
        for arm in R.head['arms']:
            V = {}
            for r, q in R.each(arm):
                h, _, k = r['name'].partition(' | '); amp = h.split()[2]
                if which == 'full' and amp != '1' or which == 'part' and amp == '1': continue
                x = read(r, q)
                if x: V[(h, k)] = x
            for k in dict.fromkeys(k for _, k in V):
                H = [h for h, s in V if s == k and (h, 'none') in V]
                A = {n: np.array([V[(h, k)][n] for h in H]) for n in V[(H[0], k)]}; B = {n: np.array([V[(h, 'none')][n] for h in H]) for n in A}; ALL.setdefault((arm, k), []).append((w, A, B))
    med = lambda x: np.nanmedian(x) if (~np.isnan(x)).any() else np.nan
    for (arm, k), L in ALL.items():
        for w, A, B in L + ([('all', *[{n: np.concatenate([l[j][n] for l in L]) for n in L[0][1]} for j in (1, 2)])] if len(L) > 1 else []):
            n = len(A['fell']); d = lambda m: med(A[m] - B[m])
            print('%-5s %-9s %-4s n %2d | 1.0 s: lean %2.0f (%+.0f) pull %.2f (%+.2f) | 1.5 s: %2.0f (%+.0f) %.2f (%+.2f) round %3.0f (%+.0f) press %3.0f | furthest %4.1f (%+.1f) | 6 m: %2d back (%2d) %+.1f km/h | 3 m: %2d (%2d) %+.1f | share %.2f (%+.2f) | down by 3 s %2d (%2d), 4 s %2d (%2d), %+.2f s' % (
                arm, k, w, n, med(A['lean1']), d('lean1'), med(A['pull1']), d('pull1'), med(A['lean15']), d('lean15'), med(A['pull15']), d('pull15'), med(A['round']), d('round'), med(A['press']), med(A['far']), d('far'), (~np.isnan(A['six'])).sum(), (~np.isnan(B['six'])).sum(), d('six'),
                (~np.isnan(A['wall'])).sum(), (~np.isnan(B['wall'])).sum(), d('wall'), med(A['share']), d('share'), (A['fell'] < 3).sum(), (B['fell'] < 3).sum(), (A['fell'] < 4).sum(), (B['fell'] < 4).sum(), med(A['fell'] - B['fell'])))
