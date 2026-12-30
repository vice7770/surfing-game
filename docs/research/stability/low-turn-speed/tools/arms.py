"""arms.py TAG WAVES [ARM1 ARM2]: the same hand on the same wave in two games (default `today` and `new`, the turning rule): the furthest place, speed over the ground 6 and 3 m in front of the crest on the way back, the highest share of the wave
after the furthest place, and the falls: before 6 m, before 3 m, by 3 s and by 4 s after the stand. Hands with a change behind ` | ` count only as `| none`. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book


def read(r, q):
    m = q.marks(); f = m['far']; t = q['t']
    if m['on'] is None or f is None: return None
    six = next((k for k in range(f, len(t)) if q['ahead'][k] <= 6), None); three = next((k for k in range(f, len(t)) if q['ahead'][k] <= 3), None); fell = min(r['fell'] or 99, 99); n = np.nan
    return dict(far=q['ahead'][f], six=n if six is None else q.ground[six], wall=n if three is None else q.ground[three], when=n if six is None else t[six], share=n if six is None else np.nanmax(q['face'][f:]), before6=six is None and fell < 99, before3=three is None and fell < 99, by3=fell < 3, by4=fell < 4)


if __name__ == '__main__':
    tag, waves = sys.argv[1], sys.argv[2].split(','); one, two = sys.argv[3:5] if len(sys.argv) > 4 else ('today', 'new'); med = lambda x: np.nanmedian(x) if (~np.isnan(x)).any() else np.nan
    for part in ('1', '0.75'):
        print('full stick' if part == '1' else 'three quarters of the stick'); D = []
        for w in waves:
            R = book.Run(tag, w); V = {}
            for r, q in R.each():
                h, _, k = r['name'].partition(' | ')
                if k not in ('', 'none') or not h[:1] in 'CLM' or len(h.split()) < 3 or h.split()[2] != part: continue
                x = read(r, q)
                if x: V[(r['arm'], h)] = x
            H = [h for a, h in V if a == one and (two, h) in V]
            if not H: continue
            A = {n: np.array([float(V[(one, h)][n]) for h in H]) for n in V[(one, H[0])]}; B = {n: np.array([float(V[(two, h)][n]) for h in H]) for n in A}; d = lambda n: med(B[n] - A[n]); D.append([d('six'), d('wall')])
            print('  %s, %2d hands | furthest %4.1f -> %4.1f m | at 6 m %2d -> %2d back, %2.0f -> %2.0f km/h, the same hand %+.1f, %+.2f s | at 3 m %2d -> %2d, %2.0f -> %2.0f, %+.1f | share %.2f -> %.2f | falls before 6 m %2d -> %2d, before 3 m %2d -> %2d, by 3 s %2d -> %2d, by 4 s %2d -> %2d' % (
                w, len(H), med(A['far']), med(B['far']), (~np.isnan(A['six'])).sum(), (~np.isnan(B['six'])).sum(), med(A['six']), med(B['six']), d('six'), d('when'), (~np.isnan(A['wall'])).sum(), (~np.isnan(B['wall'])).sum(), med(A['wall']), med(B['wall']), d('wall'),
                med(A['share']), med(B['share']), A['before6'].sum(), B['before6'].sum(), A['before3'].sum(), B['before3'].sum(), A['by3'].sum(), B['by3'].sum(), A['by4'].sum(), B['by4'].sum()))
        D = np.array(D); print('  the middle of the waves: 6 m %+.1f, 3 m %+.1f km/h' % (med(D[:, 0]), med(D[:, 1])))
