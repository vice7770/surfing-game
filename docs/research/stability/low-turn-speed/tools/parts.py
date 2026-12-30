"""parts.py TAG WAVES: what each force takes or gives in all, km/h through the water, from the stick until 3 m from the crest (or the nearest place), the middle over the different rides of each stance (the first letter of the hand's name). Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
ALL = ('slope', 'flow', 'pressure', 'skin', 'fins', 'rails', 'hand', 'arms', 'trunk', 'shins', 'legs', 'net')
for w in sys.argv[2].split(','):
    R = book.Run(sys.argv[1], w)
    for arm in ('today', 'new'):
        for stance in 'CLM':
            V = {}
            for r, q in R.each(arm):
                if not r['name'].startswith(stance + ' ') or (' | ' in r['name'] and not r['name'].endswith('| none')): continue
                m = q.marks()
                if m['on'] is None or m['far'] is None: continue
                e = m['back'] if m['back'] is not None else m['far'] + int(np.nanargmin(q['ahead'][m['far']:]))
                b = q.book(); g = book.grouped(b[0] if isinstance(b, tuple) else b)
                V[round(float(q['t'][e]), 3), round(float(q.water[e]), 2)] = [g[k][m['on']:e].sum() / 60 for k in ALL]
            if V: print(w, arm, stance, 'n', len(V), ' '.join('%s %+.1f' % z for z in zip(ALL, np.median(np.array(list(V.values())), 0))))
