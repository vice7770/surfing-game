"""phase.py TAG WAVES ARMS REGEX: the book by the phases of the low turn, km/h lost or won in each (not a second): stand to stick, stick to the furthest point in front of the crest, from there to 6 m, 6 m to 3 m; one line a wave and game, the middle over its rides."""
import os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
tag, waves, arms, rx = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(','), re.compile(sys.argv[4])
KEYS = list(book.GROUPS)
print('wave, game, phase | n | s | km/h through the water at its begin and end | won or lost by: ' + ', '.join(KEYS))
for w in waves:
    R = book.Run(tag, w)
    for arm in arms:
        A = {}
        for r, q in R.each(arm, lambda n: bool(rx.search(n))):
            m = q.marks(); b, _ = q.book(); g = book.grouped(b); t = q['t']; dt = np.diff(t)
            if m['on'] is None or m['far'] is None: continue
            six = next((i for i in range(m['far'], len(t)) if q['ahead'][i] <= 6), None)
            for name, i, j in (('stand to stick', 0, m['on']), ('stick to furthest', m['on'], m['far']), ('furthest to 6 m', m['far'], six), ('6 m to 3 m', six, m['back'])):
                if i is None or j is None or j - i < 3: continue
                A.setdefault(name, []).append([t[j] - t[i], q.water[i], q.water[j]] + [float((g[k][i:j] * dt[i:j]).sum()) for k in KEYS])
        for name, v in A.items():
            v = np.median(np.array(v), 0); print(f'{w} {arm} {name} | {len(A[name])} | {v[0]:.2f} | {v[1]:.0f} {v[2]:.0f} | ' + ', '.join(f'{k} {x:+.1f}' for k, x in zip(KEYS, v[3:])))
