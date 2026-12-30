"""half.py TAG WAVES ARMS REGEX [start]: the book per half second from the stand on (or from the first way back within 9 m of the crest, `wall`), the middle over the rides whose name matches; also speed over the ground and through the water, place, lean."""
import os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
tag, waves, arms, rx = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(','), re.compile(sys.argv[4])
G = [g for g in book.GROUPS]
def row(label, B): print(label.ljust(22), ' '.join(('%.1f' % np.median(B[k])).rjust(8) for k in B))
for w in waves:
    R = book.Run(tag, w)
    for arm in arms:
        bins = {}
        for r, q in R.each(arm, lambda n: bool(rx.search(n))):
            b, _ = q.book(); g = book.grouped(b); t = q['t']
            for k in range(0, 14):
                i, j = np.searchsorted(t, k * 0.5), np.searchsorted(t, k * 0.5 + 0.5)
                if j >= len(t): break
                m = {'ground': q.ground[i], 'water': q.water[i], 'ahead': q['ahead'][i], 'height': q['face'][i], 'lean': abs(q['bank'][i:j]).max(), 'load': np.nanmean(q['load'][i:j]), 'nose': q.nose[i]}
                m.update({a: v[i:j].mean() for a, v in g.items()})
                e = bins.setdefault(k, {}); [e.setdefault(a, []).append(v) for a, v in m.items()]
        if not bins: continue
        print(f'{w} {arm} {rx.pattern}: km/h a second, the middle of the rides'); print(' ' * 22, ' '.join(k.rjust(8) for k in bins[0]))
        for k in sorted(bins): row(f'{k*0.5:.1f} s ({len(bins[k]["net"])})', bins[k])
