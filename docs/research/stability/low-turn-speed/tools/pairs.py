"""pairs.py TAG WAVES [ARM]: hands named `<hand> | <change>` against the same hand `| none` on the same wave in the same game: speed 6 and 3 m in front of the crest on the way back, the board's nose-up angle on the water, the deepest lean,
the highest share of the wave after the furthest point, and when they fall. Env BOOK_RUNS. A ride that never comes back to 6 m counts as 0 km/h there in `all`, and is left out of `both`."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book


def noseUp(q):
    qx, qy, qz, qw = [q[k] for k in ('qx', 'qy', 'qz', 'qw')]; n = len(qx)
    nose = np.stack([-2 * (qx * qz + qw * qy), -2 * (qy * qz - qw * qx), -(1 - 2 * (qx * qx + qy * qy))], 1); up = np.stack([-q['slopeX'], np.ones(n), -q['slopeZ']], 1); up /= np.linalg.norm(up, axis=1)[:, None]
    return -np.degrees(np.arcsin(np.clip((nose * up).sum(1), -1, 1)))


def read(r, q):
    m = q.marks(); f = m['far']; t = q['t']; fell = min(r['fell'] or 9, 9)
    if f is None or len(t) < 40: return None
    six = next((i for i in range(f, len(t)) if q['ahead'][i] <= 6), None); b = m['back']; T = noseUp(q); slow = (np.arange(len(t)) > f) & (q.water < 8.5 * 3.6) & (abs(q['rail']) < 35)
    return dict(six=np.nan if six is None else q.ground[six], six_w=np.nan if six is None else q.water[six], wall=np.nan if b is None else q.ground[b], wall_w=np.nan if b is None else q.water[b], nose=np.median(T[slow]) if slow.sum() > 5 else np.nan,
                share=np.nanmax(q['face'][f:]), fell=fell, lean=np.nanmax(abs(q['bank'][(t > .6) & (t < 2.2)])) if ((t > .6) & (t < 2.2)).any() else np.nan, far=q['ahead'][f], cop=np.median(q['copz'][slow]) * 1000 if slow.sum() > 5 else np.nan)


if __name__ == '__main__':
    tag, waves = sys.argv[1], sys.argv[2].split(','); only = sys.argv[3] if len(sys.argv) > 3 else None
    ALL = {}
    for w in waves:
        R = book.Run(tag, w)
        for arm in R.head['arms']:
            if only and arm != only: continue
            V = {}
            for r, q in R.each(arm):
                h, _, k = r['name'].partition(' | '); x = read(r, q)
                if x: V[(h, k)] = x
            sets = list(dict.fromkeys(k for _, k in V))
            print(w, arm)
            for k in sets:
                H = [h for h, s in V if s == k and (h, 'none') in V]
                if not H: continue
                A = {n: np.array([V[(h, k)][n] for h in H]) for n in V[(H[0], k)]}; B = {n: np.array([V[(h, 'none')][n] for h in H]) for n in A}; ALL.setdefault((arm, k), []).append((w, A, B))
                d = lambda n: np.nanmedian(A[n] - B[n]) if (~np.isnan(A[n] - B[n])).any() else np.nan
                print('   %-14s n %d | furthest %+.1f lean %+.0f | nose-up %4.1f (%+.1f) weight %+4.0f mm | 6 m: %d of %d back (none %d), both %+.1f km/h | 3 m: %d (none %d), both %+.1f | share %.2f (%+.2f) | falls %.2f s (%+.2f), sooner by 0.25 s: %d, later %d' % (
                    k, len(H), d('far'), d('lean'), np.nanmedian(A['nose']), d('nose'), d('cop'), (~np.isnan(A['six'])).sum(), len(H), (~np.isnan(B['six'])).sum(), d('six'), (~np.isnan(A['wall'])).sum(), (~np.isnan(B['wall'])).sum(), d('wall'),
                    np.nanmedian(A['share']), d('share'), np.median(A['fell']), d('fell'), (A['fell'] - B['fell'] < -.25).sum(), (A['fell'] - B['fell'] > .25).sum()))
    print('over the waves: the middle of the waves'' middles')
    for (arm, k), L in ALL.items():
        g = lambda n: np.nanmedian([np.nanmedian(A[n] - B[n]) if (~np.isnan(A[n] - B[n])).any() else np.nan for _, A, B in L])
        print('   %-5s %-14s waves %d | 6 m %+.1f km/h | 3 m %+.1f | reach 3 m %d (none %d) | share %+.2f | falls %+.2f s, sooner %d later %d of %d' % (arm, k, len(L), g('six'), g('wall'), sum((~np.isnan(A['wall'])).sum() for _, A, _ in L), sum((~np.isnan(B['wall'])).sum() for _, _, B in L), g('share'), g('fell'),
              sum((A['fell'] - B['fell'] < -.25).sum() for _, A, B in L), sum((A['fell'] - B['fell'] > .25).sum() for _, A, B in L), sum(len(A['fell']) for _, A, _ in L)))
